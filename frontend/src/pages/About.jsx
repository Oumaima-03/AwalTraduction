import { motion } from "framer-motion";
import {
  FiTarget,
  FiCpu,
  FiTrendingUp,
  FiMic,
  FiVolume2,
  FiRefreshCw,
  FiArrowUpRight,
} from "react-icons/fi";
import { useLanguage } from "../context/LanguageContext";

function About() {
  const { t } = useLanguage();

  const perspectives = [
    { key: "perspective1", icon: FiMic },
    { key: "perspective2", icon: FiVolume2 },
    { key: "perspective3", icon: FiRefreshCw },
    { key: "perspective4", icon: FiArrowUpRight },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-10"
      >
        <h2 className="text-3xl font-bold text-accent dark:text-dark-accent mb-4">
          {t("aboutTitle")}
        </h2>
        <p className="text-gray-sec dark:text-gray-400 text-lg max-w-2xl mx-auto leading-relaxed">
          {t("aboutDesc")}
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
        {/* Objective */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="bg-white dark:bg-dark-card rounded-xl shadow-md p-6 border border-gray-100 dark:border-gray-700"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-accent/10 dark:bg-dark-accent/20 flex items-center justify-center">
              <FiTarget className="w-5 h-5 text-accent dark:text-dark-accent" />
            </div>
            <h3 className="text-lg font-semibold text-text-main dark:text-gray-100">
              {t("aboutObjective")}
            </h3>
          </div>
          <p className="text-gray-sec dark:text-gray-400 leading-relaxed">
            {t("aboutObjectiveDesc")}
          </p>
        </motion.div>

        {/* Technology */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="bg-white dark:bg-dark-card rounded-xl shadow-md p-6 border border-gray-100 dark:border-gray-700"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-accent/10 dark:bg-dark-accent/20 flex items-center justify-center">
              <FiCpu className="w-5 h-5 text-accent dark:text-dark-accent" />
            </div>
            <h3 className="text-lg font-semibold text-text-main dark:text-gray-100">
              {t("aboutTech")}
            </h3>
          </div>
          <p className="text-gray-sec dark:text-gray-400 leading-relaxed">
            {t("aboutTechDesc")}
          </p>
        </motion.div>
      </div>

      {/* Perspectives */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="bg-white dark:bg-dark-card rounded-xl shadow-md p-8 border border-gray-100 dark:border-gray-700"
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-full bg-accent/10 dark:bg-dark-accent/20 flex items-center justify-center">
            <FiTrendingUp className="w-5 h-5 text-accent dark:text-dark-accent" />
          </div>
          <h3 className="text-lg font-semibold text-text-main dark:text-gray-100">
            {t("perspectives")}
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {perspectives.map((p, i) => {
            const Icon = p.icon;
            return (
              <motion.div
                key={p.key}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.4 + i * 0.1 }}
                className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg"
              >
                <Icon className="w-5 h-5 text-accent dark:text-dark-accent flex-shrink-0" />
                <span className="text-sm text-text-main dark:text-gray-200">
                  {t(p.key)}
                </span>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* SNRT Logo */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.6 }}
        className="mt-10 text-center"
      >
        <img
          src="/snrt_logo.png"
          alt="SNRT Logo"
          className="h-16 mx-auto opacity-60"
        />
      </motion.div>
    </div>
  );
}

export default About;
