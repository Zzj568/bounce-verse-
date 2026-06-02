import { normalizeDuration, normalizePixelNumber } from "../utils/math.js";
import { applyPartnerMarqueeConfig } from "../modules/partner-marquee.js";

const carouselDurationProperties = {
  default: "--brand-carousel-duration",
  slow: "--brand-carousel-duration-slow",
  fast: "--brand-carousel-duration-fast",
};

const siteHeaderSizeDefaults = {
  desktop: {
    top: 18,
    side: 24,
    minHeight: 76,
    gap: 20,
    paddingY: 8,
    paddingXStart: 18,
    paddingXEnd: 14,
    brandColumnMin: 132,
    accountColumnMin: 240,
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
    accountColumnMin: 132,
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
    accountColumnMin: 118,
    brandWidth: 78,
    brandHeight: 48,
    contactWidth: 118,
    contactHeight: 38,
    contactRadius: 12,
    contactFontSize: 12,
  },
};

const siteHeaderSizeProperties = {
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

let siteHeaderSizeConfig = siteHeaderSizeDefaults;

function mergeSiteHeaderSizeConfig(sizeConfig) {
  const next = Object.fromEntries(
    Object.entries(siteHeaderSizeDefaults).map(([key, preset]) => [
      key,
      { ...preset },
    ])
  );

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

function applySiteHeaderConfig(config) {
  siteHeaderSizeConfig = mergeSiteHeaderSizeConfig(config?.siteHeader?.size);
  applySiteHeaderSize();
}

function applyBrandCarouselConfig(config) {
  const carouselConfig = config?.brandCarousel;
  const speeds = carouselConfig?.speedSeconds;
  const imageBlueBorderEnabled = carouselConfig?.imageBlueBorderEnabled;

  if (typeof imageBlueBorderEnabled === "boolean") {
    document.documentElement.classList.toggle(
      "brand-carousel-blue-border-off",
      !imageBlueBorderEnabled
    );
  }

  if (speeds) {
    Object.entries(carouselDurationProperties).forEach(([key, property]) => {
      const duration = normalizeDuration(speeds[key]);

      if (duration) {
        document.documentElement.style.setProperty(property, duration);
      }
    });
  }
}

function applyBrandConfig(config) {
  const logo = config?.brand?.logo;

  if (!logo || typeof logo.src !== "string") {
    return;
  }

  document.querySelectorAll(".brand-logo").forEach((image) => {
    image.src = logo.src;

    if (typeof logo.alt === "string") {
      image.alt = logo.alt;
    }
  });
}

export function applyPublicConfig(config) {
  applyBrandConfig(config);
  applySiteHeaderConfig(config);
  applyBrandCarouselConfig(config);
  applyPartnerMarqueeConfig(config);
}

window.addEventListener("resize", applySiteHeaderSize);
