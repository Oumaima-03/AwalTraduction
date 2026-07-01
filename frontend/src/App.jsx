import { Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Instructions from "./pages/Instructions";
import About from "./pages/About";
import { useLanguage } from "./context/LanguageContext";

function App() {
  const { lang } = useLanguage();

  return (
    <div
      className="min-h-screen flex flex-col"
      dir={lang === "ar" ? "rtl" : "ltr"}
    >
      <Header />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/instructions" element={<Instructions />} />
          <Route path="/about" element={<About />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;
