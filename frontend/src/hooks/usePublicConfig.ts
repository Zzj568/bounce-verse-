import { useEffect, useState } from "react";
import type { PublicConfig } from "../types";
import { clamp, normalizeDuration, normalizePixelNumber, normalizeScale } from "../lib/math.js";

type NumericPreset = Record<string, number>;
type NumericPresetMap = Record<string, NumericPreset>;

const carouselDurationProperties = {
  default: "--brand-carousel-duration",
  slow: "--brand-carousel-duration-slow",
  fast: "--brand-carousel-duration-fast",
};

const siteHeaderSizeDefaults: NumericPresetMap = {
  desktop: {
    top: 18,
    side: 24,
    minHeight: 76,
    gap: 20,
    paddingY: 8,
    paddingXStart: 18,
    paddingXEnd: 14,
    brandColumnMin: 132,
    accountColumnMin: 304,
    brandWidth: 118,
    brandHeight: 60,
    contactWidth: 174,
    contactHeight: 50,
    contactRadius: 16,
    contactFontSize: 14,
  },
  tablet: {
    top: 10,
    side: 10,
    minHeight: 62,
    gap: 10,
    paddingY: 8,
    paddingXStart: 10,
    paddingXEnd: 10,
    brandColumnMin: 90,
    accountColumnMin: 220,
    brandWidth: 90,
    brandHeight: 54,
    contactWidth: 132,
    contactHeight: 40,
    contactRadius: 14,
    contactFontSize: 12,
  },
  phone: {
    top: 8,
    side: 10,
    minHeight: 58,
    gap: 8,
    paddingY: 8,
    paddingXStart: 8,
    paddingXEnd: 8,
    brandColumnMin: 78,
    accountColumnMin: 198,
    brandWidth: 78,
    brandHeight: 48,
    contactWidth: 118,
    contactHeight: 38,
    contactRadius: 12,
    contactFontSize: 12,
  },
};

const siteHeaderSizeProperties: Record<string, string> = {
  top: "--site-header-top",
  side: "--site-header-side",
  minHeight: "--site-header-min-height",
  gap: "--site-header-gap",
  paddingY: "--site-header-padding-y",
  paddingXStart: "--site-header-padding-x-start",
  paddingXEnd: "--site-header-padding-x-end",
  brandColumnMin: "--site-header-brand-column-min",
  accountColumnMin: "--site-header-account-column-min",
  brandWidth: "--site-brand-width",
  brandHeight: "--site-brand-height",
  contactWidth: "--header-contact-width",
  contactHeight: "--header-contact-height",
  contactRadius: "--header-contact-radius",
  contactFontSize: "--header-contact-font-size",
};

const partnerLogoSizePresets: NumericPresetMap = {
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

const partnerLogoProperties: Record<string, string> = {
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

let siteHeaderSizeConfig: NumericPresetMap = siteHeaderSizeDefaults;
let partnerLogoSizeScale = 1;

function mergeSiteHeaderSizeConfig(sizeConfig?: NumericPresetMap) {
  const next = Object.fromEntries(
    Object.entries(siteHeaderSizeDefaults).map(([key, preset]) => [
      key,
      { ...preset },
    ])
  ) as NumericPresetMap;

  if (!sizeConfig || typeof sizeConfig !== "object") {
    return next;
  }

  Object.keys(next).forEach((breakpoint) => {
    const preset = sizeConfig[breakpoint];

    if (!preset || typeof preset !== "object") {
      return;
    }

    Object.keys(siteHeaderSizeProperties).forEach((key) => {
      const value = normalizePixelNumber(preset[key]);

      if (value !== null) {
        next[breakpoint][key] = value;
      }
    });
  });

  return next;
}

function getSiteHeaderSizePreset() {
  if (window.innerWidth <= 360) {
    return siteHeaderSizeConfig.phone;
  }

  if (window.innerWidth <= 820) {
    return siteHeaderSizeConfig.tablet;
  }

  return siteHeaderSizeConfig.desktop;
}

function applySiteHeaderSize() {
  const preset = getSiteHeaderSizePreset();

  Object.entries(siteHeaderSizeProperties).forEach(([key, property]) => {
    document.documentElement.style.setProperty(property, `${preset[key]}px`);
  });
}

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
  const scale = clamp(partnerLogoSizeScale, 0.55, 1.6);

  document.querySelectorAll<HTMLElement>(".partner-marquee").forEach((marquee) => {
    Object.entries(partnerLogoProperties).forEach(([key, property]) => {
      marquee.style.setProperty(property, `${preset[key] * scale}px`);
    });
  });
}

function applyPublicConfig(config: PublicConfig) {
  const imageBlueBorderEnabled = config.brandCarousel?.imageBlueBorderEnabled;

  if (typeof imageBlueBorderEnabled === "boolean") {
    document.documentElement.classList.toggle(
      "brand-carousel-blue-border-off",
      !imageBlueBorderEnabled
    );
  }

  Object.entries(carouselDurationProperties).forEach(([key, property]) => {
    const duration = normalizeDuration(config.brandCarousel?.speedSeconds?.[key]);

    if (duration) {
      document.documentElement.style.setProperty(property, duration);
    }
  });

  siteHeaderSizeConfig = mergeSiteHeaderSizeConfig(config.siteHeader?.size);

  const normalizedScale = normalizeScale(config.partnerMarquee?.logoSizeScale);
  if (normalizedScale) {
    partnerLogoSizeScale = normalizedScale;
  }

  applySiteHeaderSize();
  applyPartnerLogoSize();
}

export function usePublicConfig() {
  const [publicConfig, setPublicConfig] = useState<PublicConfig | null>(null);

  useEffect(() => {
    let active = true;

    fetch("/api/config", { cache: "no-store" })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Config request failed");
        }

        return response.json() as Promise<PublicConfig>;
      })
      .then((config) => {
        if (!active) {
          return;
        }

        setPublicConfig(config);
        applyPublicConfig(config);
      })
      .catch(() => {
        // CSS and component defaults keep the page usable without config.
      });

    window.addEventListener("resize", applySiteHeaderSize);
    window.addEventListener("resize", applyPartnerLogoSize);

    return () => {
      active = false;
      window.removeEventListener("resize", applySiteHeaderSize);
      window.removeEventListener("resize", applyPartnerLogoSize);
    };
  }, []);

  return publicConfig;
}
