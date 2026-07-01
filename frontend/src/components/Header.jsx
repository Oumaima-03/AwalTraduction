import { Link, useLocation } from "react-router-dom";
import { FiSun, FiMoon } from "react-icons/fi";
import { HiOutlineLanguage } from "react-icons/hi2";
import { useTheme } from "../context/ThemeContext";
import { useLanguage } from "../context/LanguageContext";

function Header() {
  const { isDark, toggleTheme } = useTheme();
  const { lang, toggleLang, t } = useLanguage();
  const location = useLocation();

  const navLinks = [
    { path: "/", label: t("home") },
    { path: "/instructions", label: t("instructions") },
    { path: "/about", label: t("about") },
  ];

  return (
    <header className="bg-white dark:bg-dark-card shadow-sm sticky top-0 z-50 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo + Name */}
          <Link to="/" className="flex items-center gap-3">
            <img
              src="/snrt_logo.png"
              alt="SNRT Logo"
              className="h-10 w-auto"
            />
            <div>
              <h1 className="text-xl font-bold text-accent dark:text-dark-accent">
                AwalTraduction
              </h1>
            </div>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`text-sm font-medium transition-colors hover:text-accent dark:hover:text-dark-accent ${
                  location.pathname === link.path
                    ? "text-accent dark:text-dark-accent border-b-2 border-accent dark:border-dark-accent pb-1"
                    : "text-gray-sec dark:text-gray-400"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Controls */}
          <div className="flex items-center gap-3">
            <button
              onClick={toggleLang}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium bg-gray-100 dark:bg-gray-700 text-gray-sec dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
              title="Switch language"
            >
              <HiOutlineLanguage className="w-4 h-4" />
              {lang === "fr" ? "AR" : "FR"}
            </button>
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-sec dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
              title="Toggle theme"
            >
              {isDark ? (
                <FiSun className="w-5 h-5" />
              ) : (
                <FiMoon className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile navigation */}
        <nav className="md:hidden flex items-center gap-4 pb-3 overflow-x-auto">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`text-sm font-medium whitespace-nowrap transition-colors hover:text-accent dark:hover:text-dark-accent ${
                location.pathname === link.path
                  ? "text-accent dark:text-dark-accent"
                  : "text-gray-sec dark:text-gray-400"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

export default Header;
