import { useLanguage } from "../context/LanguageContext";

function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="bg-white dark:bg-dark-card border-t border-gray-200 dark:border-gray-700 py-6 mt-auto transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 text-center">
        <p className="text-sm text-gray-sec dark:text-gray-400">
          {t("footerText")}
        </p>
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
          &copy; {new Date().getFullYear()} AwalTraduction &mdash; SNRT
        </p>
      </div>
    </footer>
  );
}

export default Footer;
