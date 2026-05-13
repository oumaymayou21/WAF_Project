import sqlite3
import os
import time
import urllib.parse # pour la normalisation de la requete http
from datetime import datetime

# Le chemin vers la base de données SQLite
DB_PATH = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'database', 'protection_web.db')
 
# Stockage des requêtes par IP
request_history = {}

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn
def normalize_input(data):
    if not data:
        return ""

    # Décoder URL encoding (%3C → <)
    try:
        data = urllib.parse.unquote(urllib.parse.unquote(data))
    except:
        pass

    # Mettre en minuscule
    data = data.lower()

    # Supprimer espaces multiples
    data = " ".join(data.split())

    return data
def detect_xss(inspection_data):
    """
    Détection XSS basée sur des signatures simples mais efficaces.
    Retourne (True, raison) si XSS détecté.
    """

    xss_patterns = [
        "<script",
        "</script",
        "javascript:",
        "onerror=",
        "onload=",
        "onclick=",
        "alert(",
        "document.cookie",
        "eval(",
        "iframe",
        "srcdoc="
    ]

    for pattern in xss_patterns:
        if pattern in inspection_data:
            return True, f"XSS détecté : motif suspect '{pattern}'"

    return False, ""
def detect_sqli(inspection_data):
    """
    Détection SQL Injection basique
    """

    sqli_patterns = [
        " or 1=1",
        " or '1'='1",
        "union select",
        "drop table",
        "insert into",
        "delete from",
        "--",
        "' or ",
        "\" or ",
        "sleep(",
        "benchmark("
    ]

    for pattern in sqli_patterns:
        if pattern in inspection_data:
            return True, f"SQL Injection détectée : motif '{pattern}'"

    return False, ""
def check_rate_limit(ip_address):
    """
    Limite: 10 requêtes en 10 secondes
    """

    current_time = time.time()

    if ip_address not in request_history:
        request_history[ip_address] = []

    # garder seulement les requêtes récentes (10 sec)
    request_history[ip_address] = [
        t for t in request_history[ip_address]
        if current_time - t < 10
    ]

    # ajouter la requête actuelle
    request_history[ip_address].append(current_time)

    # vérifier limite
    if len(request_history[ip_address]) > 10:
        return True, "Rate limit dépassé (trop de requêtes)"

    return False, ""

class WAFEngine:
    """Moteur de décision du Pare-feu (WAF)"""
    
    @staticmethod
    def check_request(request_data):

        """
        Vérifie si une requête doit être bloquée ou autorisée en fonction des règles.
        Retourne (is_allowed, reason)
        """
        
        ip_address = request_data.get("ip", "")
        path = request_data.get("path", "")
        user_agent = request_data.get("user_agent", "")
        query = request_data.get("query", "")
        body = request_data.get("body", "")

        # Rate Limiting
        rate_limited, rate_reason = check_rate_limit(ip_address)
        if rate_limited:
           return False, rate_reason
       
        # Zone complète d'inspection HTTP
        # Récupérer headers et cookies
        headers = request_data.get("headers", {})
        cookies = request_data.get("cookies", {})

        # Transformer headers/cookies en texte analysable
        headers_str = " ".join([f"{k}:{v}" for k, v in headers.items()])
        cookies_str = " ".join([f"{k}:{v}" for k, v in cookies.items()])

        # Zone complète d'inspection HTTP
        raw_data = f"{path} {query} {body} {user_agent} {headers_str} {cookies_str}"        
        inspection_data = normalize_input(raw_data)

        # Détection XSS
        xss_detected, xss_reason = detect_xss(inspection_data)
        if xss_detected:
            return False, xss_reason
        # Détection SQL Injection
        sqli_detected, sqli_reason = detect_sqli(inspection_data)
        if sqli_detected:
           return False, sqli_reason

        conn = get_db_connection()
        cursor = conn.cursor()
        
        # Récupérer toutes les règles de blocage (blacklist)
        cursor.execute("SELECT type, value FROM rules WHERE action = 'block'")
        rules = cursor.fetchall()
        
        conn.close()
        
        if user_agent is None:
            user_agent = ""

        # Evaluer chaque règle par rapport à la requête actuelle
        for rule in rules:
            rule_type = rule['type']
            rule_value = rule['value']
            
            if rule_type == 'ip' and rule_value == ip_address:
                return False, f"IP Bloquée par la règle ({rule_value})"
                
            elif rule_type == 'path' and path.startswith(rule_value):
                return False, f"Chemin interdit par la règle ({rule_value})"
                
            elif rule_type == 'user_agent' and rule_value.lower() in user_agent.lower():
                return False, f"User-Agent suspect bloqué ({rule_value})"
                
        # Si aucune règle ne correspond, on autorise
        return True, "Autorisé"

    @staticmethod
    def log_access(ip_address, method, path, user_agent, status_code, action_taken, reason):
        """Enregistre la tentative d'accès dans la base de données."""
        try:
            conn = get_db_connection()
            cursor = conn.cursor()
            
            cursor.execute('''
                INSERT INTO access_logs 
                (ip_address, method, path, user_agent, status_code, action_taken, reason)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            ''', (ip_address, method, path, user_agent, status_code, action_taken, reason))
            
            conn.commit()
            conn.close()
            return True
        except Exception as e:
            print(f"Erreur lors de la journalisation : {e}")
            return False

# ----- FONCTIONS POUR L'API D'ADMINISTRATION -----

def get_all_rules():
    conn = get_db_connection()
    rules = conn.execute("SELECT * FROM rules ORDER BY id DESC").fetchall()
    conn.close()
    return [dict(rule) for rule in rules]

def add_new_rule(type, value, action, description):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        "INSERT INTO rules (type, value, action, description) VALUES (?, ?, ?, ?)",
        (type, value, action, description)
    )
    conn.commit()
    new_id = cursor.lastrowid
    conn.close()
    return new_id

def delete_rule_by_id(rule_id):
    conn = get_db_connection()
    conn.execute("DELETE FROM rules WHERE id = ?", (rule_id,))
    conn.commit()
    conn.close()
    return True

def get_recent_logs(limit=50):
    conn = get_db_connection()
    logs = conn.execute("SELECT * FROM access_logs ORDER BY timestamp DESC LIMIT ?", (limit,)).fetchall()
    conn.close()
    return [dict(log) for log in logs]

def get_dashboard_stats():
    conn = get_db_connection()
    
    # Total des règles
    rules_count = conn.execute("SELECT COUNT(*) FROM rules").fetchone()[0]
    
    # Total des requêtes enregistrées
    total_requests = conn.execute("SELECT COUNT(*) FROM access_logs").fetchone()[0]
    
    # Total bloquées
    blocked_requests = conn.execute("SELECT COUNT(*) FROM access_logs WHERE action_taken = 'blocked'").fetchone()[0]
    
    # Dernières attaques (Exemple simple)
    recent_blocks = conn.execute("SELECT * FROM access_logs WHERE action_taken = 'blocked' ORDER BY timestamp DESC LIMIT 5").fetchall()
    
    conn.close()
    
    return {
        "total_rules": rules_count,
        "total_requests": total_requests,
        "blocked_requests": blocked_requests,
        "recent_blocks": [dict(b) for b in recent_blocks]
    }
