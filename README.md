# Bangalore Home Price Predictor

Application web qui estime le prix d'un bien immobilier à Bangalore (Inde) à partir de sa surface, du nombre de chambres, de salles de bain et du quartier, à l'aide d'un modèle de régression linéaire entraîné sur des données immobilières réelles.

**Démo en ligne :** https://bangalore-home-price-predictor-anfw.onrender.com

> Le tier gratuit de Render met le serveur en pause après une période d'inactivité. La première requête après une pause peut prendre 30 à 50 secondes.

## Architecture

Le projet est organisé en trois parties :

```
model/    notebook Jupyter d'entraînement du modèle (scikit-learn)
server/   API Flask qui charge le modèle et expose les endpoints de prédiction
client/   interface web (HTML/CSS/JS) qui consomme l'API
```

En production, l'API Flask sert directement les fichiers du dossier `client/` — un seul service à déployer, pas besoin d'héberger le frontend séparément.

## Stack technique

- **Modèle** : scikit-learn (régression linéaire), pandas, numpy
- **API** : Flask + Gunicorn
- **Frontend** : HTML / CSS / JavaScript vanilla (aucune dépendance)
- **Déploiement** : Render

## Lancer le projet en local

Prérequis : Python 3.11+

```bash
cd server
pip install -r requirements.txt
python server.py
```

Le serveur démarre sur `http://127.0.0.1:5000` et sert à la fois l'API et l'interface web.

## Endpoints de l'API

| Méthode | Route | Description | Paramètres |
|---|---|---|---|
| `GET` | `/get_location_names` | Liste des quartiers disponibles | — |
| `POST` | `/predict_home_price` | Estime le prix d'un bien | `total_sqft`, `bhk`, `bath`, `location` (form-data) |

Exemple de réponse de `/predict_home_price` :

```json
{ "estimated_price": 83.5 }
```

(prix exprimé en lakhs de roupies, l'unité utilisée dans le jeu de données d'origine)

## Déploiement

Le projet est déployé sur [Render](https://render.com) en tant que Web Service :

- **Root Directory** : `BHP/server`
- **Build Command** : `pip install -r requirements.txt`
- **Start Command** : `gunicorn server:app`
