import { useEffect, useState } from "react";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import {
  About,
  Brands,
  Contact,
  Creators,
  Partners,
  Services,
  TopCreators,
  VideoShowcase,
} from "./components/PageSections";
import { useHashNavigation } from "./hooks/useHashNavigation";
import { usePublicConfig } from "./hooks/usePublicConfig";
import {
  defaultSiteCopy,
  languageMetas,
  loadSiteCopy,
  normalizeLanguageCode,
  type LanguageCode,
  type SiteCopy,
} from "./i18n";

const fallbackLogo = {
  src: "/static/images/brand/bounceverse-logo.png",
  alt: "Bounce Verse",
};

const languageStorageKey = "bounceverse-language";
const defaultLanguage: LanguageCode = "en-GB";

function getStoredLanguage(): LanguageCode {
  try {
    const normalizedLanguage = normalizeLanguageCode(window.localStorage.getItem(languageStorageKey));
    return normalizedLanguage ?? defaultLanguage;
  } catch {
    return defaultLanguage;
  }
}

export function App() {
  const publicConfig = usePublicConfig();
  useHashNavigation();
  const [language, setLanguage] = useState<LanguageCode>(getStoredLanguage);
  const [copy, setCopy] = useState<SiteCopy>(defaultSiteCopy);
  const logo = publicConfig?.brand?.logo ?? fallbackLogo;

  useEffect(() => {
    let isActive = true;

    document.documentElement.lang = languageMetas[language].htmlLang;

    loadSiteCopy(language).then((nextCopy) => {
      if (isActive) {
        setCopy(nextCopy);
      }
    });

    try {
      window.localStorage.setItem(languageStorageKey, language);
    } catch {
      // localStorage 不可用时，页面仍然可以正常切换语言。
    }

    return () => {
      isActive = false;
    };
  }, [language]);

  return (
    <>
      <Header logo={logo} language={language} copy={copy.header} onLanguageChange={setLanguage} />
      <main className="page-shell">
        <Hero copy={copy.hero} />
        <About copy={copy.about} />
        <Partners copy={copy.partners} />
        <Services copy={copy.services} />
        <Creators copy={copy.creators} />
        <TopCreators copy={copy.topCreators} />
        <Brands copy={copy.brands} />
        <VideoShowcase copy={copy.video} />
        <Contact copy={copy.contact} />
      </main>
      <Footer logo={logo} copy={copy.footer} />
    </>
  );
}
