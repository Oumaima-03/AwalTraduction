import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiThumbsUp, FiThumbsDown, FiSend } from "react-icons/fi";
import { useLanguage } from "../context/LanguageContext";

function FeedbackSection() {
  const { t } = useLanguage();
  const [feedback, setFeedback] = useState(null);
  const [remark, setRemark] = useState("");
  const [sent, setSent] = useState(false);

  const handleFeedback = (type) => {
    setFeedback(type);
    if (type === "useful") {
      sendFeedback(type, "");
    }
  };

  const sendFeedback = async (type, remarkText) => {
    try {
      await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: type || feedback, remark: remarkText || remark }),
      });
    } catch {
      // Silently fail for feedback
    }
    setSent(true);
    setTimeout(() => {
      setSent(false);
      setFeedback(null);
      setRemark("");
    }, 3000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-6 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl"
    >
      <AnimatePresence mode="wait">
        {sent ? (
          <motion.p
            key="sent"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-center text-sm text-green-600 dark:text-green-400 font-medium"
          >
            {t("feedbackSent")}
          </motion.p>
        ) : (
          <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <p className="text-sm text-gray-sec dark:text-gray-400 mb-3 text-center">
              {t("feedbackQuestion")}
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => handleFeedback("useful")}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  feedback === "useful"
                    ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                    : "bg-white dark:bg-gray-700 text-gray-sec dark:text-gray-300 hover:bg-green-50 dark:hover:bg-green-900/20"
                } border border-gray-200 dark:border-gray-600`}
              >
                <FiThumbsUp className="w-4 h-4" />
                {t("useful")}
              </button>
              <button
                onClick={() => handleFeedback("improve")}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  feedback === "improve"
                    ? "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400"
                    : "bg-white dark:bg-gray-700 text-gray-sec dark:text-gray-300 hover:bg-orange-50 dark:hover:bg-orange-900/20"
                } border border-gray-200 dark:border-gray-600`}
              >
                <FiThumbsDown className="w-4 h-4" />
                {t("toImprove")}
              </button>
            </div>

            {feedback === "improve" && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="mt-3"
              >
                <div className="flex gap-2">
                  <textarea
                    value={remark}
                    onChange={(e) => setRemark(e.target.value)}
                    placeholder={t("remarkPlaceholder")}
                    className="flex-1 p-2 text-sm border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-text-main dark:text-gray-100 resize-none focus:outline-none focus:ring-2 focus:ring-accent dark:focus:ring-dark-accent"
                    rows={2}
                  />
                  <button
                    onClick={() => sendFeedback(null, "")}
                    className="self-end p-2 rounded-lg bg-accent dark:bg-dark-accent text-white hover:bg-accent-dark transition-colors"
                  >
                    <FiSend className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default FeedbackSection;
