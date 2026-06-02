import { requestPublicConfig } from "./api/public-config.js";
import { applyPublicConfig } from "./config/apply-config.js";
import { initHeroCanvas } from "./modules/hero-canvas.js";
import { setupContactForm } from "./modules/contact-form.js";
import { setupPartnerMarquee } from "./modules/partner-marquee.js";

const canvas = document.getElementById("effect-canvas");
const heroSection = document.getElementById("home");
const resetButton = document.getElementById("reset-button");
const fullscreenButton = document.getElementById("fullscreen-button");
const contactForm = document.getElementById("contact-form");
const formStatus = document.getElementById("form-status");
const aboutSection = document.getElementById("about");

setupPartnerMarquee();
setupContactForm(contactForm, formStatus);
initHeroCanvas({
  canvas,
  heroSection,
  resetButton,
  fullscreenButton,
  aboutSection,
});

requestPublicConfig()
  .then(applyPublicConfig)
  .catch(() => {
    // HTML and CSS defaults keep the page usable if the config endpoint is unavailable.
  });
