import type { BrandLogo } from "../types";
import { languageOptions, navItemIds, type LanguageCode, type NavItemId, type SiteCopy } from "../i18n";

type HeaderProps = {
  logo: BrandLogo;
  language: LanguageCode;
  copy: SiteCopy["header"];
  onLanguageChange: (language: LanguageCode) => void;
};

const navHrefs: Record<NavItemId, string> = {
  home: "#home",
  videos: "#videos",
  creators: "#creators",
  brands: "#brands",
  services: "#services",
  about: "#about",
};

export function Header({ logo, language, copy, onLanguageChange }: HeaderProps) {
  const activeLanguage = languageOptions.find((option) => option.code === language);

  return (
    <header className="site-header">
      <a className="brand" href="#home" aria-label={copy.brandAriaLabel}>
        <img className="brand-logo" src={logo.src} alt={logo.alt ?? "Bounce Verse"} />
      </a>

      <nav className="primary-nav" aria-label={copy.primaryNavAriaLabel}>
        {navItemIds.map((id) => (
          <a href={navHrefs[id]} key={id}>{copy.nav[id]}</a>
        ))}
      </nav>

      <nav className="account-nav" aria-label={copy.accountNavAriaLabel}>
        <div className="language-switcher">
          <select
            className="language-select"
            aria-label={copy.languageSwitcherLabel}
            title={activeLanguage?.label}
            value={language}
            onChange={(event) => onLanguageChange(event.currentTarget.value as LanguageCode)}
          >
            {languageOptions.map((option) => (
              <option value={option.code} key={option.code}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <a className="header-contact-cta" href="#contact">{copy.contact}</a>
      </nav>
    </header>
  );
}
