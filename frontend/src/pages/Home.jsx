import { useState } from "react";
import { motion } from "framer-motion";
import {
  FiCopy,
  FiCheck,
  FiTrash2,
  FiArrowRight,
  FiArrowLeft,
} from "react-icons/fi";
import { HiOutlineLanguage } from "react-icons/hi2";
import LoadingDots from "../components/LoadingDots";
import ConfidenceBar from "../components/ConfidenceBar";
import FeedbackSection from "../components/FeedbackSection";
import { useLanguage } from "../context/LanguageContext";

const QUICK_EXAMPLES = [
  { text: "\u2D30\u2D63\u2D53\u2D4D", meaning: "Bonjour / \u0645\u0631\u062D\u0628\u0627" },
  { text: "\u2D5C\u2D30\u2D4F\u2D4E\u2D4E\u2D49\u2D54\u2D5C", meaning: "Merci / \u0634\u0643\u0631\u0627" },
  { text: "\u2D4E\u2D30\u2D4F\u2D49 \u2D5C\u2D4D\u2D4D\u2D49\u2D37", meaning: "Comment allez-vous? / \u0643\u064A\u0641 \u062D\u0627\u0644\u0643\u061F" },
];

function Home() {
  const { lang, t } = useLanguage();
  const isRtl = lang === "ar";

  const [inputText, setInputText] = useState("");
  const [targetLang, setTargetLang] = useState("ar");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const containsTifinagh = (text) => {
    const tifinaghRange = /[\u2D30-\u2D7F]/;
    return tifinaghRange.test(text);
  };

  const handleTranslate = async () => {
    const trimmed = inputText.trim();
    if (!trimmed) {
      setError(t("errorEmpty"));
      return;
    }
    if (!containsTifinagh(trimmed)) {
      setError(t("warningNotTifinagh"));
      return;
    }
    setError("");
    setLoading(true);
    setResult(null);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 60000);

    try {
      const response = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: trimmed, target: targetLang }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || t("errorServer"));
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      clearTimeout(timeoutId);
      if (err.name === "AbortError") {
        setError(t("errorTimeout"));
      } else {
        setError(err.message || t("errorServer"));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setInputText("");
    setResult(null);
    setError("");
  };

  const handleCopy = () => {
    if (result) {
      navigator.clipboard.writeText(result.translation);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleExample = (text) => {
    setInputText(text);
    setResult(null);
    setError("");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-10"
      >
        <h1 className="text-3xl sm:text-4xl font-bold text-accent dark:text-dark-accent mb-3">
          AwalTraduction
        </h1>
        <p className="text-gray-sec dark:text-gray-400 text-lg max-w-2xl mx-auto">
          {t("subtitle")}
        </p>
      </motion.div>

      {/* Main Translation Area */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Section */}
        <motion.div
          initial={{ opacity: 0, x: isRtl ? 30 : -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-white dark:bg-dark-card rounded-2xl shadow-lg p-6 border border-gray-100 dark:border-gray-700"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-semibold text-accent dark:text-dark-accent uppercase tracking-wider flex items-center gap-2">
              <span className="tifinagh-text text-lg">{"\u2D5C\u2D49\u2D3C\u2D49\u2D4F\u2D30\u2D56"}</span>
              Tifinagh
            </span>
          </div>

          <textarea
            value={inputText}
            onChange={(e) => {
              setInputText(e.target.value);
              setError("");
            }}
            placeholder={t("inputPlaceholder")}
            className="w-full h-40 p-4 text-lg tifinagh-text bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-accent dark:focus:ring-dark-accent text-text-main dark:text-gray-100 placeholder-gray-400"
            dir="ltr"
          />

          {/* Character count */}
          <div className="flex items-center justify-between mt-2">
            <span className="text-xs text-gray-400">
              {inputText.length} {t("characters")}
            </span>
          </div>

          {/* Quick examples */}
          <div className="mt-4">
            <p className="text-xs font-medium text-gray-sec dark:text-gray-400 mb-2">
              {t("quickExamples")}
            </p>
            <div className="flex flex-wrap gap-2">
              {QUICK_EXAMPLES.map((ex, i) => (
                <button
                  key={i}
                  onClick={() => handleExample(ex.text)}
                  className="px-3 py-1.5 text-sm bg-gray-100 dark:bg-gray-700 text-text-main dark:text-gray-200 rounded-lg hover:bg-accent/10 dark:hover:bg-dark-accent/20 transition-colors border border-gray-200 dark:border-gray-600"
                  title={ex.meaning}
                >
                  <span className="tifinagh-text">{ex.text}</span>
                </button>
              ))}
            </div>
          </div>

          {error && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-3 text-sm text-red-500"
            >
              {error}
            </motion.p>
          )}
        </motion.div>

        {/* Output Section */}
        <motion.div
          initial={{ opacity: 0, x: isRtl ? -30 : 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-white dark:bg-dark-card rounded-2xl shadow-lg p-6 border border-gray-100 dark:border-gray-700"
        >
          {/* Target language selector */}
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-semibold text-accent dark:text-dark-accent uppercase tracking-wider flex items-center gap-2">
              <HiOutlineLanguage className="w-5 h-5" />
              {t("targetLang")}
            </span>
            <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-0.5">
              <button
                onClick={() => { setTargetLang("ar"); setResult(null); }}
                className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${
                  targetLang === "ar"
                    ? "bg-accent dark:bg-dark-accent text-white shadow-sm"
                    : "text-gray-sec dark:text-gray-400 hover:text-text-main dark:hover:text-gray-200"
                }`}
              >
                {t("arabic")}
              </button>
              <button
                onClick={() => { setTargetLang("fr"); setResult(null); }}
                className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${
                  targetLang === "fr"
                    ? "bg-accent dark:bg-dark-accent text-white shadow-sm"
                    : "text-gray-sec dark:text-gray-400 hover:text-text-main dark:hover:text-gray-200"
                }`}
              >
                {t("french")}
              </button>
            </div>
          </div>

          {/* Translation output */}
          <div className="w-full h-40 p-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-xl overflow-y-auto">
            {loading ? (
              <div className="flex flex-col items-center justify-center h-full">
                <LoadingDots />
                <p className="text-sm text-gray-sec dark:text-gray-400 mt-2">
                  {t("translating")}
                </p>
              </div>
            ) : result ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
              >
                <p
                  className={`text-lg ${
                    targetLang === "ar"
                      ? "arabic-text font-arabic"
                      : "font-sans"
                  } text-text-main dark:text-gray-100`}
                  dir={targetLang === "ar" ? "rtl" : "ltr"}
                >
                  {result.translation}
                </p>
                {result.intermediate && targetLang === "fr" && (
                  <p className="mt-3 text-sm text-gray-sec dark:text-gray-400 arabic-text" dir="rtl">
                    {t("intermediate")}: {result.intermediate}
                  </p>
                )}
              </motion.div>
            ) : (
              <p className="text-gray-400 dark:text-gray-500 text-center mt-12">
                {t("translation")}
              </p>
            )}
          </div>

          {/* Copy button */}
          {result && (
            <div className="flex justify-end mt-2">
              <button
                onClick={handleCopy}
                className="flex items-center gap-1 px-3 py-1.5 text-sm text-gray-sec dark:text-gray-400 hover:text-accent dark:hover:text-dark-accent transition-colors"
              >
                {copied ? (
                  <>
                    <FiCheck className="w-4 h-4 text-green-500" />
                    {t("copied")}
                  </>
                ) : (
                  <>
                    <FiCopy className="w-4 h-4" />
                    {t("copy")}
                  </>
                )}
              </button>
            </div>
          )}

          {/* Confidence */}
          {result && <ConfidenceBar value={result.confidence} />}
        </motion.div>
      </div>

      {/* Action Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="flex items-center justify-center gap-4 mt-8"
      >
        <button
          onClick={handleTranslate}
          disabled={loading}
          className="flex items-center gap-2 px-8 py-3 bg-accent dark:bg-dark-accent text-white font-semibold rounded-xl shadow-lg hover:bg-accent-dark dark:hover:bg-accent transition-all hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed text-lg"
        >
          {isRtl ? <FiArrowLeft className="w-5 h-5" /> : <FiArrowRight className="w-5 h-5" />}
          {t("translate")}
        </button>
        <button
          onClick={handleClear}
          className="flex items-center gap-2 px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-sec dark:text-gray-300 font-medium rounded-xl hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
        >
          <FiTrash2 className="w-4 h-4" />
          {t("clear")}
        </button>
      </motion.div>

      {/* Feedback */}
      {result && <FeedbackSection />}
    </div>
  );
}

export default Home;
