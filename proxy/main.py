from flask import Flask, request, jsonify, Response
from flask_cors import CORS
import requests
import engine

app = Flask(__name__)
# Autoriser les requêtes CORS pour le panel d'administration React
CORS(app)

# Configuration de la cible (L'Application Test)
# Par défaut sur la même machine pour le développement.
# Dans la VM finale, changez ceci pour l'IP de la VM (ex: "http://192.168.1.50:5000")
TARGET_URL = "http://172.30.1.106:5000"  #192.168.1.127

@app.route('/api/waf/rules', methods=['GET'])
def api_get_rules():
    """API: Récupérer toutes les règles"""
    return jsonify({"rules": engine.get_all_rules()})

@app.route('/api/waf/rules', methods=['POST'])
def api_add_rule():
    """API: Ajouter une nouvelle règle"""
    data = request.json
    rule_id = engine.add_new_rule(
        data.get('type'), 
        data.get('value'), 
        data.get('action', 'block'), 
        data.get('description', '')
    )
    return jsonify({"status": "success", "id": rule_id})

@app.route('/api/waf/rules/<int:rule_id>', methods=['DELETE'])
def api_delete_rule(rule_id):
    """API: Supprimer une règle"""
    engine.delete_rule_by_id(rule_id)
    return jsonify({"status": "success"})

@app.route('/api/waf/logs', methods=['GET'])
def api_get_logs():
    """API: Récupérer les journaux d'accès"""
    limit = request.args.get('limit', 50, type=int)
    return jsonify({"logs": engine.get_recent_logs(limit)})

@app.route('/api/waf/stats', methods=['GET'])
def api_get_stats():
    """API: Récupérer les statistiques pour le dashboard"""
    return jsonify(engine.get_dashboard_stats())


# ----- MOTEUR WAF (REVERSE PROXY) -----

@app.route('/', defaults={'path': ''}, methods=['GET', 'POST', 'PUT', 'DELETE', 'PATCH'])
@app.route('/<path:path>', methods=['GET', 'POST', 'PUT', 'DELETE', 'PATCH'])
def proxy(path):
    """
    Intercepte TOUTES les requêtes ne commençant pas par /api/waf/
    """
    # 1. Extraire les informations de la requête
    client_ip = request.remote_addr
    method = request.method

    # Informations URL
    full_path = f"/{path}"
    query_string = request.query_string.decode("utf-8")

    # Informations HTTP
    user_agent = request.headers.get("User-Agent", "")
    headers = dict(request.headers)
    body = request.get_data(as_text=True)
    cookies = dict(request.cookies)

    # Objet complet envoyé au moteur WAF
    request_data = {
        "ip": client_ip,
        "method": method,
        "path": full_path,
        "query": query_string,
        "headers": headers,
        "user_agent": user_agent,
        "body": body,
        "cookies": cookies
    }

    # 2. Vérification WAF améliorée
    is_allowed, reason = engine.WAFEngine.check_request(request_data)
    if not is_allowed:
        # C'est une attaque ou une requête non autorisée
        print(f"[!] WAF BLOCKED: {client_ip} -> {full_path} | Raison: {reason}")
        engine.WAFEngine.log_access(client_ip, method, full_path, user_agent, 403, 'blocked', reason)
        return jsonify({
            "error": "Access Denied",
            "message": "Your request has been blocked by the Web Application Firewall.",
            "reason": reason
        }), 403
        
    # 3. Transfert de la requête (Forward) car elle est autorisée
    try:
        url = f"{TARGET_URL}{full_path}"
        # On transfère les headers, les données et les paramètres
        resp = requests.request(
            method=method,
            url=url,
            headers={key: value for (key, value) in request.headers if key != 'Host'},
            data=request.get_data(),
            cookies=request.cookies,
            allow_redirects=False,
            params=request.args
        )
        
        # Enregistrer le succès (facultatif, mais bien pour les stats)
        engine.WAFEngine.log_access(client_ip, method, full_path, user_agent, resp.status_code, 'allowed', 'Autorisé')
        
        # Retourner la réponse au client
        excluded_headers = ['content-encoding', 'content-length', 'transfer-encoding', 'connection']
        headers = [(name, value) for (name, value) in resp.raw.headers.items()
                   if name.lower() not in excluded_headers]
                   
        response = Response(resp.content, resp.status_code, headers)
        return response
        
    except requests.exceptions.ConnectionError:
        return jsonify({"error": "Bad Gateway", "message": "L'Application Cible est injoignable."}), 502

if __name__ == '__main__':
    print("==================================================")
    print("🛡️ Démarrage du Proxy WAF sur le port 8080")
    print("==================================================")
    app.run(host='0.0.0.0', port=8080, debug=True)
