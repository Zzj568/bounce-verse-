import { normalizeScale } from "../utils/math.js";

const partnerLogoSizePresets = {
  desktop: {
    width: 176,
    height: 60,
    paddingX: 18,
    fontSize: 22,
    serifFontSize: 18,
    ordinaryFontSize: 24,
    oppoFontSize: 30,
    subwayFontSize: 22,
    smallFontSize: 16,
  },
  tablet: {
    width: 154,
    height: 52,
    paddingX: 12,
    fontSize: 19,
    serifFontSize: 15,
    ordinaryFontSize: 20,
    oppoFontSize: 26,
    subwayFontSize: 20,
    smallFontSize: 14,
  },
  phone: {
    width: 138,
    height: 50,
    paddingX: 12,
    fontSize: 17,
    serifFontSize: 13,
    ordinaryFontSize: 18,
    oppoFontSize: 24,
    subwayFontSize: 18,
    smallFontSize: 13,
  },
};

let partnerLogoSizeScale = 1;

function getPartnerLogoSizePreset() {
  if (window.innerWidth <= 520) {
    return partnerLogoSizePresets.phone;
  }

  if (window.innerWidth <= 820) {
    return partnerLogoSizePresets.tablet;
  }

  return partnerLogoSizePresets.desktop;
}

function applyPartnerLogoSize() {
  const preset = getPartnerLogoSizePreset();
  const scale = partnerLogoSizeScale;
  const logoProperties = {
    width: "--partner-logo-width",
    height: "--partner-logo-height",
    paddingX: "--partner-logo-padding-x",
    fontSize: "--partner-logo-font-size",
    serifFontSize: "--partner-logo-serif-font-size",
    ordinaryFontSize: "--partner-logo-ordinary-font-size",
    oppoFontSize: "--partner-logo-oppo-font-size",
    subwayFontSize: "--partner-logo-subway-font-size",
    smallFontSize: "--partner-logo-small-font-size",
  };

  document.querySelectorAll(".partner-marquee").forEach((marquee) => {
    Object.entries(logoProperties).forEach(([key, property]) => {
      marquee.style.setProperty(property, `${preset[key] * scale}px`);
    });
  });
}

export function applyPartnerMarqueeConfig(config) {
  const sizeScale = normalizeScale(config?.partnerMarquee?.logoSizeScale);

  if (sizeScale) {
    partnerLogoSizeScale = sizeScale;
  }

  applyPartnerLogoSize();
}

export function setupPartnerMarquee() {
  document.querySelectorAll(".partner-marquee-track").forEach((track) => {
    if (track.dataset.marqueeReady === "true") {
      return;
    }

    Array.from(track.children).forEach((item) => {
      const clone = item.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      track.appendChild(clone);
    });

    track.dataset.marqueeReady = "true";
    track.closest(".partner-marquee")?.classList.add("is-ready");
  });

  applyPartnerLogoSize();
}

window.addEventListener("resize", applyPartnerLogoSize);
