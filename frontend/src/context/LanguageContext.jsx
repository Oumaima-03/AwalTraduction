import { createContext, useContext, useState } from "react";

const LanguageContext = createContext();

const translations = {
  fr: {
    home: "Accueil",
    instructions: "Instructions",
    about: "A propos du projet",
    subtitle: "Plateforme intelligente de traduction Tamazight - Arabe - Francais",
    inputPlaceholder: "Entrez votre texte en Tifinagh...",
    targetLang: "Langue cible",
    arabic: "Arabe",
    french: "Francais",
    translate: "Traduire",
    clear: "Effacer",
    copy: "Copier",
    copied: "Copie !",
    confidence: "Confiance",
    translating: "Traduction en cours...",
    translation: "Traduction",
    characters: "caracteres",
    quickExamples: "Exemples rapides",
    feedbackQuestion: "Cette traduction vous a-t-elle ete utile ?",
    useful: "Utile",
    toImprove: "A ameliorer",
    remarkPlaceholder: "Votre remarque...",
    sendFeedback: "Envoyer",
    feedbackSent: "Merci pour votre retour !",
    instructionsTitle: "Comment utiliser AwalTraduction",
    step1: "Saisissez votre texte en Tifinagh dans la zone de saisie",
    step2: "Choisissez la langue cible (Arabe ou Francais)",
    step3: "Cliquez sur le bouton Traduire",
    step4: "La traduction s'affiche automatiquement avec le score de confiance",
    aboutTitle: "A propos du projet",
    aboutDesc: "AwalTraduction est un systeme intelligent de traduction automatique developpe dans le cadre d'un projet academique realise avec la SNRT (Societe Nationale de Radiodiffusion et de Television).",
    aboutObjective: "Objectif",
    aboutObjectiveDesc: "Developper une plateforme de traduction automatique du Tamazight (Tifinagh) vers l'Arabe et le Francais, en utilisant des techniques avancees de traitement automatique des langues.",
    aboutTech: "Technologie",
    aboutTechDesc: "Le systeme repose sur le modele NLLB-200 de Meta, fine-tune specifiquement pour la traduction Tifinagh vers Arabe. La traduction vers le francais utilise un pipeline pivot passant par l'arabe.",
    perspectives: "Perspectives",
    perspective1: "Audio vers texte (reconnaissance vocale Amazigh)",
    perspective2: "Audio vers audio (traduction vocale)",
    perspective3: "Amelioration continue du modele",
    perspective4: "Evolution future vers une application avancee",
    footerText: "Developpe dans le cadre d'un projet de traduction automatique intelligent a la SNRT",
    intermediate: "Traduction intermediaire (Arabe)",
    errorEmpty: "Veuillez entrer du texte en Tifinagh",
    errorServer: "Erreur de connexion au serveur",
    errorTimeout: "Le serveur met trop de temps a repondre. Veuillez reessayer.",
    warningNotTifinagh: "Attention : le texte ne semble pas contenir de caracteres Tifinagh.",
  },
  ar: {
    home: "\u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629",
    instructions: "\u062a\u0639\u0644\u064a\u0645\u0627\u062a",
    about: "\u062d\u0648\u0644 \u0627\u0644\u0645\u0634\u0631\u0648\u0639",
    subtitle: "\u0645\u0646\u0635\u0629 \u0630\u0643\u064a\u0629 \u0644\u0644\u062a\u0631\u062c\u0645\u0629 \u0645\u0646 \u0627\u0644\u0623\u0645\u0627\u0632\u064a\u063a\u064a\u0629 \u0625\u0644\u0649 \u0627\u0644\u0639\u0631\u0628\u064a\u0629 \u0648\u0627\u0644\u0641\u0631\u0646\u0633\u064a\u0629",
    inputPlaceholder: "\u0623\u062f\u062e\u0644 \u0627\u0644\u0646\u0635 \u0628\u062d\u0631\u0648\u0641 \u062a\u064a\u0641\u064a\u0646\u0627\u063a...",
    targetLang: "\u0627\u0644\u0644\u063a\u0629 \u0627\u0644\u0647\u062f\u0641",
    arabic: "\u0627\u0644\u0639\u0631\u0628\u064a\u0629",
    french: "\u0627\u0644\u0641\u0631\u0646\u0633\u064a\u0629",
    translate: "\u062a\u0631\u062c\u0645",
    clear: "\u0645\u0633\u062d",
    copy: "\u0646\u0633\u062e",
    copied: "\u062a\u0645 \u0627\u0644\u0646\u0633\u062e!",
    confidence: "\u0627\u0644\u062b\u0642\u0629",
    translating: "\u062c\u0627\u0631\u064a \u0627\u0644\u062a\u0631\u062c\u0645\u0629...",
    translation: "\u0627\u0644\u062a\u0631\u062c\u0645\u0629",
    characters: "\u062d\u0631\u0648\u0641",
    quickExamples: "\u0623\u0645\u062b\u0644\u0629 \u0633\u0631\u064a\u0639\u0629",
    feedbackQuestion: "\u0647\u0644 \u0643\u0627\u0646\u062a \u0647\u0630\u0647 \u0627\u0644\u062a\u0631\u062c\u0645\u0629 \u0645\u0641\u064a\u062f\u0629\u061f",
    useful: "\u0645\u0641\u064a\u062f\u0629",
    toImprove: "\u064a\u0645\u0643\u0646 \u062a\u062d\u0633\u064a\u0646\u0647\u0627",
    remarkPlaceholder: "\u0645\u0644\u0627\u062d\u0638\u0627\u062a\u0643...",
    sendFeedback: "\u0625\u0631\u0633\u0627\u0644",
    feedbackSent: "\u0634\u0643\u0631\u0627 \u0639\u0644\u0649 \u0645\u0644\u0627\u062d\u0638\u0627\u062a\u0643!",
    instructionsTitle: "\u0643\u064a\u0641 \u062a\u0633\u062a\u062e\u062f\u0645 AwalTraduction",
    step1: "\u0623\u062f\u062e\u0644 \u0627\u0644\u0646\u0635 \u0628\u062d\u0631\u0648\u0641 \u062a\u064a\u0641\u064a\u0646\u0627\u063a \u0641\u064a \u0645\u0646\u0637\u0642\u0629 \u0627\u0644\u0625\u062f\u062e\u0627\u0644",
    step2: "\u0627\u062e\u062a\u0631 \u0627\u0644\u0644\u063a\u0629 \u0627\u0644\u0647\u062f\u0641 (\u0627\u0644\u0639\u0631\u0628\u064a\u0629 \u0623\u0648 \u0627\u0644\u0641\u0631\u0646\u0633\u064a\u0629)",
    step3: "\u0627\u0646\u0642\u0631 \u0639\u0644\u0649 \u0632\u0631 \u062a\u0631\u062c\u0645",
    step4: "\u062a\u0638\u0647\u0631 \u0627\u0644\u062a\u0631\u062c\u0645\u0629 \u062a\u0644\u0642\u0627\u0626\u064a\u0627 \u0645\u0639 \u0646\u0633\u0628\u0629 \u0627\u0644\u062b\u0642\u0629",
    aboutTitle: "\u062d\u0648\u0644 \u0627\u0644\u0645\u0634\u0631\u0648\u0639",
    aboutDesc: "AwalTraduction \u0647\u0648 \u0646\u0638\u0627\u0645 \u0630\u0643\u064a \u0644\u0644\u062a\u0631\u062c\u0645\u0629 \u0627\u0644\u0622\u0644\u064a\u0629 \u062a\u0645 \u062a\u0637\u0648\u064a\u0631\u0647 \u0641\u064a \u0625\u0637\u0627\u0631 \u0645\u0634\u0631\u0648\u0639 \u0623\u0643\u0627\u062f\u064a\u0645\u064a \u0628\u0627\u0644\u062a\u0639\u0627\u0648\u0646 \u0645\u0639 \u0627\u0644\u0634\u0631\u0643\u0629 \u0627\u0644\u0648\u0637\u0646\u064a\u0629 \u0644\u0644\u0625\u0630\u0627\u0639\u0629 \u0648\u0627\u0644\u062a\u0644\u0641\u0632\u0629 (SNRT).",
    aboutObjective: "\u0627\u0644\u0647\u062f\u0641",
    aboutObjectiveDesc: "\u062a\u0637\u0648\u064a\u0631 \u0645\u0646\u0635\u0629 \u062a\u0631\u062c\u0645\u0629 \u0622\u0644\u064a\u0629 \u0645\u0646 \u0627\u0644\u0623\u0645\u0627\u0632\u064a\u063a\u064a\u0629 (\u062a\u064a\u0641\u064a\u0646\u0627\u063a) \u0625\u0644\u0649 \u0627\u0644\u0639\u0631\u0628\u064a\u0629 \u0648\u0627\u0644\u0641\u0631\u0646\u0633\u064a\u0629 \u0628\u0627\u0633\u062a\u062e\u062f\u0627\u0645 \u062a\u0642\u0646\u064a\u0627\u062a \u0645\u062a\u0642\u062f\u0645\u0629 \u0641\u064a \u0645\u0639\u0627\u0644\u062c\u0629 \u0627\u0644\u0644\u063a\u0627\u062a \u0627\u0644\u0637\u0628\u064a\u0639\u064a\u0629.",
    aboutTech: "\u0627\u0644\u062a\u0643\u0646\u0648\u0644\u0648\u062c\u064a\u0627",
    aboutTechDesc: "\u064a\u0639\u062a\u0645\u062f \u0627\u0644\u0646\u0638\u0627\u0645 \u0639\u0644\u0649 \u0646\u0645\u0648\u0630\u062c NLLB-200 \u0645\u0646 Meta\u060c \u0627\u0644\u0645\u0639\u062f\u0651\u0644 \u062e\u0635\u064a\u0635\u0627 \u0644\u0644\u062a\u0631\u062c\u0645\u0629 \u0645\u0646 \u062a\u064a\u0641\u064a\u0646\u0627\u063a \u0625\u0644\u0649 \u0627\u0644\u0639\u0631\u0628\u064a\u0629. \u0627\u0644\u062a\u0631\u062c\u0645\u0629 \u0625\u0644\u0649 \u0627\u0644\u0641\u0631\u0646\u0633\u064a\u0629 \u062a\u0645\u0631 \u0639\u0628\u0631 \u0627\u0644\u0639\u0631\u0628\u064a\u0629 \u0643\u0644\u063a\u0629 \u0648\u0633\u064a\u0637\u0629.",
    perspectives: "\u0622\u0641\u0627\u0642",
    perspective1: "\u062a\u062d\u0648\u064a\u0644 \u0627\u0644\u0635\u0648\u062a \u0625\u0644\u0649 \u0646\u0635 (\u0627\u0644\u062a\u0639\u0631\u0641 \u0639\u0644\u0649 \u0627\u0644\u0643\u0644\u0627\u0645 \u0627\u0644\u0623\u0645\u0627\u0632\u064a\u063a\u064a)",
    perspective2: "\u062a\u0631\u062c\u0645\u0629 \u0635\u0648\u062a\u064a\u0629 (\u0635\u0648\u062a \u0625\u0644\u0649 \u0635\u0648\u062a)",
    perspective3: "\u062a\u062d\u0633\u064a\u0646 \u0645\u0633\u062a\u0645\u0631 \u0644\u0644\u0646\u0645\u0648\u0630\u062c",
    perspective4: "\u062a\u0637\u0648\u064a\u0631 \u0645\u0633\u062a\u0642\u0628\u0644\u064a \u0646\u062d\u0648 \u062a\u0637\u0628\u064a\u0642 \u0645\u062a\u0642\u062f\u0645",
    footerText: "\u062a\u0645 \u0627\u0644\u062a\u0637\u0648\u064a\u0631 \u0641\u064a \u0625\u0637\u0627\u0631 \u0645\u0634\u0631\u0648\u0639 \u062a\u0631\u062c\u0645\u0629 \u0622\u0644\u064a\u0629 \u0630\u0643\u064a\u0629 \u0628\u0627\u0644\u0634\u0631\u0643\u0629 \u0627\u0644\u0648\u0637\u0646\u064a\u0629 \u0644\u0644\u0625\u0630\u0627\u0639\u0629 \u0648\u0627\u0644\u062a\u0644\u0641\u0632\u0629",
    intermediate: "\u0627\u0644\u062a\u0631\u062c\u0645\u0629 \u0627\u0644\u0648\u0633\u064a\u0637\u0629 (\u0627\u0644\u0639\u0631\u0628\u064a\u0629)",
    errorEmpty: "\u064a\u0631\u062c\u0649 \u0625\u062f\u062e\u0627\u0644 \u0646\u0635 \u0628\u062a\u064a\u0641\u064a\u0646\u0627\u063a",
    errorServer: "\u062e\u0637\u0623 \u0641\u064a \u0627\u0644\u0627\u062a\u0635\u0627\u0644 \u0628\u0627\u0644\u062e\u0627\u062f\u0645",
    errorTimeout: "\u0627\u0644\u062e\u0627\u062f\u0645 \u064a\u0633\u062a\u063a\u0631\u0642 \u0648\u0642\u062a\u0627 \u0637\u0648\u064a\u0644\u0627. \u064a\u0631\u062c\u0649 \u0627\u0644\u0645\u062d\u0627\u0648\u0644\u0629 \u0645\u0631\u0629 \u0623\u062e\u0631\u0649.",
    warningNotTifinagh: "\u062a\u0646\u0628\u064a\u0647: \u0627\u0644\u0646\u0635 \u0644\u0627 \u064a\u062d\u062a\u0648\u064a \u0639\u0644\u0649 \u0623\u062d\u0631\u0641 \u062a\u064a\u0641\u064a\u0646\u0627\u063a.",
  },
};

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState("fr");

  const toggleLang = () => setLang((prev) => (prev === "fr" ? "ar" : "fr"));

  const t = (key) => translations[lang][key] || key;

  return (
    <LanguageContext.Provider value={{ lang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);
