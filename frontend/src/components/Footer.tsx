import type { BrandLogo } from "../types";
import {
  footerLegalLinkIds,
  footerQuickLinkIds,
  type FooterLegalLinkId,
  type FooterQuickLinkId,
  type SiteCopy,
} from "../i18n";

type FooterProps = {
  logo: BrandLogo;
  copy: SiteCopy["footer"];
};

const quickLinkHrefs: Record<FooterQuickLinkId, string> = {
  home: "#home",
  creators: "#creators",
  about: "#about",
  brands: "#brands",
  services: "#services",
  contact: "#contact",
};

const legalLinkHrefs: Record<FooterLegalLinkId, string> = {
  privacy: "#contact",
  terms: "#contact",
  cookies: "#contact",
};

export function Footer({ logo, copy }: FooterProps) {
  return (
    <footer className="site-footer">
      <div className="footer-brand">
        <div className="footer-logo-lockup">
          <img className="brand-logo footer-logo" src={logo.src} alt={logo.alt ?? "Bounce Verse"} />
          <strong>BounceVerse</strong>
        </div>
        <p>{copy.tagline}</p>
      </div>
      <nav className="footer-quick-links" aria-label={copy.quickLinksAriaLabel}>
        <h2>{copy.quickLinksTitle}</h2>
        <div>
          {footerQuickLinkIds.map((id) => (
            <a href={quickLinkHrefs[id]} key={id}>{copy.quickLinks[id]}</a>
          ))}
        </div>
      </nav>
      <nav aria-label={copy.legalAriaLabel}>
        <h2>{copy.legalTitle}</h2>
        {footerLegalLinkIds.map((id) => (
          <a href={legalLinkHrefs[id]} key={id}>{copy.legalLinks[id]}</a>
        ))}
      </nav>
      <div className="footer-social">
        <h2>{copy.socialTitle}</h2>
        <div className="social-row" aria-label={copy.socialAriaLabel}>
          <a className="social-link instagram image-icon" href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer" aria-label={copy.socialLabels.instagram}>
            <img src="/static/images/social-icons/instagram.jpg" alt="" aria-hidden="true" />
          </a>
          <a className="social-link twitter image-icon" href="https://x.com/" target="_blank" rel="noopener noreferrer" aria-label={copy.socialLabels.x}>
            <img src="/static/images/social-icons/x.jpg" alt="" aria-hidden="true" />
          </a>
          <a className="social-link linkedin image-icon" href="https://www.linkedin.com/" target="_blank" rel="noopener noreferrer" aria-label={copy.socialLabels.linkedin}>
            <img src="/static/images/social-icons/linkedin.jpg" alt="" aria-hidden="true" />
          </a>
          <a className="social-link youtube image-icon" href="https://www.youtube.com/" target="_blank" rel="noopener noreferrer" aria-label={copy.socialLabels.youtube}>
            <img src="/static/images/social-icons/youtube.jpg" alt="" aria-hidden="true" />
          </a>
          <a className="social-link tiktok image-icon" href="https://www.tiktok.com/" target="_blank" rel="noopener noreferrer" aria-label={copy.socialLabels.tiktok}>
            <img src="/static/images/social-icons/tiktok.jpg" alt="" aria-hidden="true" />
          </a>
        </div>
      </div>
      <p className="copyright">{copy.copyright}</p>
    </footer>
  );
}
