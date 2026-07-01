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

## Installation et execution

### Prerequis

- Python 3.9+
- Node.js 18+
- npm

### 1. Cloner le depot

```bash
git clone https://github.com/Oumaima-03/AwalTraduction.git
cd AwalTraduction
```

### 2. Configurer le token Hugging Face

```bash
cp .env.example .env
# Editer .env et ajouter votre token HF_TOKEN
```

### 3. Backend (Flask)

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Linux/Mac
# venv\Scripts\activate   # Windows
pip install -r requirements.txt
python app.py
```

Le serveur demarre sur `http://localhost:5000`

### 4. Frontend (React)

Dans un autre terminal :

```bash
cd frontend
npm install
npm run dev
```

L'application est accessible sur `http://localhost:3000`

## Technologies

- **Frontend** : React.js, Tailwind CSS, Framer Motion, React Icons, React Router
- **Backend** : Python, Flask, Flask-CORS
- **IA** : Transformers (Hugging Face), PyTorch, SentencePiece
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
