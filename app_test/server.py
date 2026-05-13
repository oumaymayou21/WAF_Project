from flask import Flask, jsonify, request, render_template_string
import logging

app = Flask(__name__)

# Désactiver les logs par défaut de werkzeug
log = logging.getLogger('werkzeug')
log.setLevel(logging.ERROR)

HTML_TEMPLATE = """
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Enterprise Portal</title>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;800&display=swap');
        
        body {
            margin: 0;
            padding: 0;
            font-family: 'Inter', sans-serif;
            background-color: #09090b;
            color: #f4f4f5;
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
            overflow: hidden;
            position: relative;
        }

        /* Glowing background blobs */
        .blob-1 { position: absolute; top: -10%; left: -10%; width: 50vw; height: 50vw; background: rgba(59, 130, 246, 0.15); border-radius: 50%; filter: blur(100px); z-index: -1; }
        .blob-2 { position: absolute; bottom: -10%; right: -5%; width: 40vw; height: 40vw; background: rgba(168, 85, 247, 0.1); border-radius: 50%; filter: blur(100px); z-index: -1; }

        .glass-container {
            background: rgba(24, 24, 27, 0.6);
            backdrop-filter: blur(16px);
            border: 1px solid rgba(255, 255, 255, 0.05);
            border-radius: 24px;
            padding: 3rem;
            width: 100%;
            max-width: 500px;
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
            text-align: center;
            animation: fadeIn 0.8s ease-out;
        }

        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }

        h1 { margin-top: 0; font-weight: 800; font-size: 2.5rem; background: linear-gradient(to right, #ffffff, #a1a1aa); -webkit-background-clip: text; color: transparent; }
        p { color: #a1a1aa; line-height: 1.6; margin-bottom: 2rem; }

        .btn {
            display: inline-block;
            background: linear-gradient(135deg, #2563eb, #4f46e5);
            color: white;
            text-decoration: none;
            padding: 0.8rem 2rem;
            border-radius: 12px;
            font-weight: 600;
            transition: all 0.3s ease;
            border: 1px solid rgba(255,255,255,0.1);
            cursor: pointer;
            width: calc(100% - 4rem);
            margin-bottom: 1rem;
        }

        .btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 10px 15px -3px rgba(37, 99, 235, 0.4);
        }

        .btn-outline {
            background: transparent;
            border: 1px solid rgba(255, 255, 255, 0.2);
            color: #f4f4f5;
        }
        
        .btn-outline:hover { background: rgba(255, 255, 255, 0.05); box-shadow: none; }

        .badge { display: inline-block; background: rgba(16, 185, 129, 0.1); color: #34d399; padding: 0.3rem 0.8rem; border-radius: 20px; font-size: 0.75rem; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 1rem; }
    </style>
</head>
<body>
    <div class="blob-1"></div>
    <div class="blob-2"></div>

    <div class="glass-container">
        <div class="badge">Protected by WAF</div>
        <h1>Enterprise Portal</h1>
        <p>Bienvenue sur l'application interne confidentielle. Toutes vos actions sont sous la surveillance du pare-feu.</p>
        
        <div style="display: flex; flex-direction: column; gap: 10px;">
            <a href="/login" class="btn">Connexion Employé</a>
            <a href="/admin" class="btn btn-outline">Espace Administrateur (Secret)</a>
            <a href="/api/data" class="btn btn-outline">Voir l'API Données</a>
        </div>
    </div>
</body>
</html>
"""

@app.route('/')
def index():
    return render_template_string(HTML_TEMPLATE)

@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        return jsonify({"message": "Tentative de connexion enregistrée", "status": "success"})
    return render_template_string(HTML_TEMPLATE.replace("Enterprise Portal", "Portail de Connexion").replace("Bienvenue sur l'application interne confidentielle. Toutes vos actions sont sous la surveillance du pare-feu.", "Veuillez entrer vos identifiants réseau. ⚠️ Accès strictement surveillé ⚠️"))

@app.route('/admin')
def admin():
    return jsonify({
        "message": "Espace Administrateur Sensible",
        "status": "success",
        "secret_data": "Ceci est une donnée confidentielle"
    })

@app.route('/api/data')
def api_data():
    return jsonify({
        "data": [1, 2, 3, 4, 5],
        "status": "success"
    })

if __name__ == '__main__':
    print("--------------------------------------------------")
    print("🚀 Démarrage de l'Application Test (AVEC UI) sur le port 5000")
    print("--------------------------------------------------")
    app.run(host='0.0.0.0', port=5000)
