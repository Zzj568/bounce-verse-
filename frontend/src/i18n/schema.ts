export const languageCodes = ["en-GB", "zh-CN", "de-DE", "fr-FR", "ms-MY", "id-ID"] as const;

export type LanguageCode = (typeof languageCodes)[number];

export type LanguageMeta = {
  code: LanguageCode;
  htmlLang: string;
  label: string;
  fallback: LanguageCode;
};

export const navItemIds = ["home", "videos", "creators", "brands", "services", "about"] as const;
export const heroStatIds = ["creators", "gmv", "views", "partners"] as const;
export const aboutFactIds = ["events", "engagement", "campaigns", "partnerships"] as const;
export const serviceCardIds = ["creatorManagement", "brandCollaboration", "contentProduction"] as const;
export const topCreatorIds = ["alexChen", "miaDavis", "liamPatel", "sofiaRodriguez"] as const;
export const brandStripIds = ["tiktokShopPartner", "affiliateGrowth", "creatorNetwork"] as const;
export const brandImageIds = [
  "watchSet",
  "homeDecor",
  "skincareSet",
  "smartWatch",
  "creatorTech",
  "kitchenBlender",
  "beautyKit",
  "fitnessMat",
  "airFryer",
  "cameraKit",
  "yogaSet",
  "jewelrySet",
  "fashionLook",
  "luxuryBag",
  "sunglasses",
] as const;
export const showcaseVideoIds = ["epicGaming", "morningRoutine", "techSetup", "streetwear", "pastaRecipe", "baliTravel"] as const;
export const contactItemIds = ["email", "phone", "address"] as const;
export const subjectOptionIds = ["creatorPartnership", "brandCampaign", "servicesInquiry"] as const;
export const footerQuickLinkIds = ["home", "creators", "about", "brands", "services", "contact"] as const;
export const footerLegalLinkIds = ["privacy", "terms", "cookies"] as const;

export type NavItemId = (typeof navItemIds)[number];
export type HeroStatId = (typeof heroStatIds)[number];
export type AboutFactId = (typeof aboutFactIds)[number];
export type ServiceCardId = (typeof serviceCardIds)[number];
export type TopCreatorId = (typeof topCreatorIds)[number];
export type BrandStripId = (typeof brandStripIds)[number];
export type BrandImageId = (typeof brandImageIds)[number];
export type ShowcaseVideoId = (typeof showcaseVideoIds)[number];
export type ContactItemId = (typeof contactItemIds)[number];
export type SubjectOptionId = (typeof subjectOptionIds)[number];
export type FooterQuickLinkId = (typeof footerQuickLinkIds)[number];
export type FooterLegalLinkId = (typeof footerLegalLinkIds)[number];

export type SiteCopy = {
  header: {
    brandAriaLabel: string;
    primaryNavAriaLabel: string;
    accountNavAriaLabel: string;
    languageSwitcherLabel: string;
    languageOptionAriaLabel: string;
    nav: Record<NavItemId, string>;
    contact: string;
  };
  hero: {
    ariaLabel: string;
    resetLabel: string;
    fullscreenLabel: string;
    metricsLabel: string;
    stats: Record<HeroStatId, string>;
  };
  about: {
    kicker: string;
    title: string;
    body: string;
    facts: Record<AboutFactId, string>;
    missionTitle: string;
    missionBody: string;
  };
  partners: {
    title: string;
    ariaLabel: string;
  };
  services: {
    kicker: string;
    title: string;
    learnMore: string;
    cards: Record<ServiceCardId, {
      title: string;
      body: string;
    }>;
  };
  creators: {
    kicker: string;
    title: string;
    body: string;
    primaryCta: string;
    secondaryCta: string;
  };
  topCreators: {
    headingPrefix: string;
    headingHighlight: string;
    subtitle: string;
    profilesAriaLabel: string;
    platformStatsLabel: string;
    viewsLabel: string;
    earnedLabel: string;
    cta: string;
    cards: Record<TopCreatorId, {
      name: string;
      imageAlt: string;
      category: string;
    }>;
    testimonial: {
      videoAlt: string;
      playLabel: string;
      quote: string;
      name: string;
      followersLabel: string;
      starsLabel: string;
    };
  };
  brands: {
    kicker: string;
    title: string;
    body: string;
    strip: Record<BrandStripId, string>;
    carouselAriaLabel: string;
    imageAlts: Record<BrandImageId, string>;
  };
  video: {
    title: string;
    subtitle: string;
    cta: string;
    featuredAriaLabel: string;
    previousLabel: string;
    nextLabel: string;
    cards: Record<ShowcaseVideoId, {
      titleLines: [string, string];
      imageAlt: string;
    }>;
  };
  contact: {
    heading: string;
    body: string;
    infoTitleLine1: string;
    infoTitleLine2: string;
    infoTitleHighlight: string;
    infoBody: string;
    contactItems: Record<ContactItemId, {
      title: string;
      value: string;
    }>;
    form: {
      nameLabel: string;
      namePlaceholder: string;
      emailLabel: string;
      emailPlaceholder: string;
      companyLabel: string;
      companyPlaceholder: string;
      subjectLabel: string;
      subjectPlaceholder: string;
      subjectOptions: Record<SubjectOptionId, string>;
      messageLabel: string;
      messagePlaceholder: string;
      submit: string;
      status: string;
    };
  };
  footer: {
    tagline: string;
    quickLinksAriaLabel: string;
    quickLinksTitle: string;
    quickLinks: Record<FooterQuickLinkId, string>;
    legalAriaLabel: string;
    legalTitle: string;
    legalLinks: Record<FooterLegalLinkId, string>;
    socialTitle: string;
    socialAriaLabel: string;
    socialLabels: {
      instagram: string;
      x: string;
      linkedin: string;
      youtube: string;
      tiktok: string;
    };
    copyright: string;
  };
};

export type DeepPartial<T> = {
  [Key in keyof T]?: T[Key] extends Array<infer Value>
    ? Array<DeepPartial<Value>>
    : T[Key] extends object
      ? DeepPartial<T[Key]>
      : T[Key];
};

export type LocaleCopy = DeepPartial<SiteCopy>;
