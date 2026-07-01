import { motion } from "framer-motion";
import { FiEdit3, FiGlobe, FiMousePointer, FiCheckCircle } from "react-icons/fi";
import { useLanguage } from "../context/LanguageContext";

const STEP_ICONS = [FiEdit3, FiGlobe, FiMousePointer, FiCheckCircle];

function Instructions() {
  const { t } = useLanguage();

  const steps = [
    { key: "step1", icon: STEP_ICONS[0] },
    { key: "step2", icon: STEP_ICONS[1] },
    { key: "step3", icon: STEP_ICONS[2] },
    { key: "step4", icon: STEP_ICONS[3] },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h2 className="text-3xl font-bold text-accent dark:text-dark-accent text-center mb-10">
          {t("instructionsTitle")}
        </h2>
      </motion.div>

      <div className="space-y-6">
        {steps.map((step, index) => {
          const Icon = step.icon;
          return (
            <motion.div
              key={step.key}
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              className="flex items-start gap-4 bg-white dark:bg-dark-card rounded-xl shadow-md p-6 border border-gray-100 dark:border-gray-700"
            >
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-accent/10 dark:bg-dark-accent/20 flex items-center justify-center">
                <Icon className="w-6 h-6 text-accent dark:text-dark-accent" />
              </div>
              <div>
                <span className="inline-block px-2.5 py-0.5 text-xs font-bold bg-accent dark:bg-dark-accent text-white rounded-full mb-2">
                  {index + 1}
                </span>
                <p className="text-text-main dark:text-gray-200 text-base">
                  {t(step.key)}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Visual pipeline illustration */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
        className="mt-12 bg-white dark:bg-dark-card rounded-xl shadow-md p-8 border border-gray-100 dark:border-gray-700"
      >
        <h3 className="text-lg font-semibold text-accent dark:text-dark-accent mb-6 text-center">
          Pipeline
        </h3>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 text-center">
          <div className="px-4 py-3 bg-accent/10 dark:bg-dark-accent/20 rounded-lg">
            <p className="tifinagh-text text-lg">{"\u2D5C\u2D49\u2D3C\u2D49\u2D4F\u2D30\u2D56"}</p>
            <p className="text-xs text-gray-sec dark:text-gray-400 mt-1">Tifinagh</p>
          </div>
          <span className="text-accent dark:text-dark-accent text-2xl">&rarr;</span>
          <div className="px-4 py-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <p className="arabic-text text-lg">{"\u0627\u0644\u0639\u0631\u0628\u064A\u0629"}</p>
            <p className="text-xs text-gray-sec dark:text-gray-400 mt-1">Arabe</p>
          </div>
          <span className="text-accent dark:text-dark-accent text-2xl">&rarr;</span>
          <div className="px-4 py-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <p className="text-lg">Fran&ccedil;ais</p>
            <p className="text-xs text-gray-sec dark:text-gray-400 mt-1">French</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default Instructions;
