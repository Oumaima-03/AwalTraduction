# AwalTraduction

Plateforme intelligente de traduction automatique Tamazight (Tifinagh) vers Arabe et Francais, developpee dans le cadre d'un projet academique avec la SNRT.

## Architecture

```
Frontend (React + Tailwind CSS + Framer Motion)
        |
    API REST (Flask)
        |
    HF Inference API
        |
Modele NLLB fine-tune (Tifinagh -> Arabe)
        |
Modele NLLB original (Arabe -> Francais)
```

Les modeles sont executes sur les serveurs Hugging Face via l'API d'inference.
Aucun telechargement local de modeles n'est necessaire.

### Pipeline de traduction

- **Vers l'Arabe** : Tifinagh -> Modele fine-tune -> Arabe
- **Vers le Francais** : Tifinagh -> Modele fine-tune -> Arabe -> NLLB original -> Francais

## Structure du projet

```
AwalTraduction/
├── backend/
│   ├── app.py                  # Serveur Flask + logique de traduction
│   ├── requirements.txt        # Dependances Python
│   └── static/
│       └── snrt_logo.png
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── index.html
│   ├── public/
│   │   └── snrt_logo.png
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── index.css
│       ├── components/
│       │   ├── Header.jsx      # En-tete avec navigation
│       │   ├── Footer.jsx      # Pied de page
│       │   ├── LoadingDots.jsx  # Animation de chargement
│       │   ├── ConfidenceBar.jsx # Barre de confiance
│       │   └── FeedbackSection.jsx # Section avis utilisateur
│       ├── pages/
│       │   ├── Home.jsx        # Page d'accueil (traduction)
│       │   ├── Instructions.jsx # Page instructions
│       │   └── About.jsx       # Page a propos
│       └── context/
│           ├── ThemeContext.jsx # Gestion mode clair/sombre
│           └── LanguageContext.jsx # Gestion FR/AR
├── .env.example
├── .gitignore
└── README.md
```

## Mode d'inference

L'application utilise l'**API d'inference Hugging Face** pour la traduction. Aucun telechargement local de modeles (~5 GB) n'est necessaire.

| Modele | Role | Taille sur HF |
|---|---|---|
| `Oumaima03/nllb-zgh-arb-V2` (fine-tune) | Tifinagh -> Arabe | ~2.46 GB |
| `facebook/nllb-200-distilled-600M` (base) | Arabe -> Francais | ~2.48 GB |

## Installation et execution

### Prerequis

- Python 3.9+
- Node.js 18+
- npm
- Un token Hugging Face (gratuit sur [huggingface.co/settings/tokens](https://huggingface.co/settings/tokens))

### 1. Cloner le depot

```bash
git clone https://github.com/Oumaima-03/AwalTraduction.git
cd AwalTraduction
```

### 2. Configurer le token Hugging Face

```bash
cd backend
cp ../.env.example .env
# Editer .env et ajouter votre token : HF_TOKEN=hf_votre_token
```

> **Important** : ne jamais exposer le token dans le code source ou les commits.

### 3. Backend (Flask)

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Linux/Mac
# venv\Scripts\activate   # Windows
pip install -r requirements.txt
python app.py
```

Le serveur demarre immediatement sur `http://localhost:5000` (pas de telechargement de modeles).

> **Note** : la premiere requete peut prendre 30-60s si le modele est en cold start sur les serveurs HF. Les requetes suivantes sont rapides (~2-5s).

### 4. Frontend (React)

Dans un autre terminal :

```bash
cd frontend
npm install
npm run dev
```

L'application est accessible sur `http://localhost:3000`

### Variables d'environnement

| Variable | Description | Requis |
|---|---|---|
| `HF_TOKEN` | Token Hugging Face pour l'API d'inference | Oui |
| `HF_API_URL` | Endpoint API personnalise (si DNS bloque) | Non |

### Endpoints utilises (fallback automatique)

Le backend essaie automatiquement plusieurs endpoints dans l'ordre :

1. `HF_API_URL` (si configure dans `.env`)
2. `https://router.huggingface.co/hf-inference/models`
3. `https://api-inference.huggingface.co/models`
4. `https://api-inference.hf.co/models`
5. `huggingface_hub.InferenceClient` (fallback Python)

Si `api-inference.huggingface.co` est inaccessible (DNS), le backend bascule automatiquement sur un endpoint alternatif.

## Technologies

- **Frontend** : React.js, Tailwind CSS, Framer Motion, React Icons, React Router
- **Backend** : Python, Flask, Flask-CORS, python-dotenv, requests, huggingface_hub
- **IA** : Hugging Face Inference API (pas de telechargement local)
- **Modeles** :
  - Fine-tune : [Oumaima03/nllb-zgh-arb-V2](https://huggingface.co/Oumaima03/nllb-zgh-arb-V2)
  - Base NLLB : [facebook/nllb-200-distilled-600M](https://huggingface.co/facebook/nllb-200-distilled-600M)

## Fonctionnalites

- Traduction Tifinagh vers Arabe (modele fine-tune)
- Traduction Tifinagh vers Francais (pipeline pivot via Arabe)
- Score de confiance avec barre visuelle
- Exemples rapides pre-remplis
- Systeme d'avis utilisateur
- Mode clair / sombre
- Interface bilingue FR / AR
- Design responsive
- Animations fluides (Framer Motion)

---

Developpe dans le cadre d'un projet de traduction automatique intelligent a la SNRT.
