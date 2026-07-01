import { useLanguage } from "../context/LanguageContext";

function ConfidenceBar({ value }) {
  const { t } = useLanguage();

  const getColor = (v) => {
    if (v >= 80) return "bg-green-500";
    if (v >= 60) return "bg-yellow-500";
    return "bg-orange-500";
  };

  return (
    <div className="mt-4">
      <div className="flex items-center justify-between mb-1">
        <span className="text-sm font-medium text-gray-sec dark:text-gray-400">
          {t("confidence")}
        </span>
        <span className="text-sm font-semibold text-accent dark:text-dark-accent">
          {value}%
        </span>
      </div>
      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
        <div
          className={`h-2.5 rounded-full confidence-bar ${getColor(value)}`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

export default ConfidenceBar;
