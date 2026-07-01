# AwalTraduction

Plateforme intelligente de traduction automatique Tamazight (Tifinagh) vers Arabe et Francais, developpee dans le cadre d'un projet academique avec la SNRT.

## Architecture

```
Frontend (React + Tailwind CSS + Framer Motion)
        |
    API REST (Flask)
        |
Modele NLLB fine-tune (Tifinagh -> Arabe)
        |
Modele NLLB original (Arabe -> Francais)
```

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

## Taille des modeles

| Modele | Fichier principal | Taille |
|---|---|---|
| `Oumaima03/nllb-zgh-arb-V2` (fine-tune) | `model.safetensors` | ~2.46 GB |
| `facebook/nllb-200-distilled-600M` (base) | `pytorch_model.bin` | ~2.48 GB |
| **Total** | | **~4.98 GB** |

Les modeles sont telecharges automatiquement depuis Hugging Face au premier lancement et mis en cache dans `~/.cache/huggingface/hub/`. Les lancements suivants utilisent le cache local sans re-telechargement.

## Installation et execution

### Prerequis

- Python 3.9+
- Node.js 18+
- npm
- ~5 GB d'espace disque pour les modeles
- ~4 GB de RAM minimum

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

Le premier lancement telecharge les modeles (~5 GB, peut prendre 5-15 min selon la connexion). Le serveur demarre sur `http://localhost:5000` une fois les modeles charges.

**En cas de timeout pendant le telechargement** : le script utilise `resume_download=True` et reessaie automatiquement 3 fois. Si le probleme persiste, `hf-xet` (inclus dans requirements.txt) accelere les telechargements.

### 4. Frontend (React)

Dans un autre terminal :

```bash
cd frontend
npm install
npm run dev
```

L'application est accessible sur `http://localhost:3000`

### Variables d'environnement optionnelles

| Variable | Description | Defaut |
|---|---|---|
| `HF_TOKEN` | Token Hugging Face (requis si modele prive) | `None` |
| `HF_CACHE_DIR` | Repertoire de cache des modeles | `~/.cache/huggingface/hub` |

## Technologies

- **Frontend** : React.js, Tailwind CSS, Framer Motion, React Icons, React Router
- **Backend** : Python, Flask, Flask-CORS, python-dotenv
- **IA** : Transformers (Hugging Face), PyTorch, SentencePiece, hf-xet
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
