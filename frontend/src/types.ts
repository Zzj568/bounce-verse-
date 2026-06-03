export type BrandLogo = {
  src: string;
  alt?: string;
};

export type SiteHeaderSizePreset = Record<string, number>;

export type PublicConfig = {
  brand?: {
    name?: string;
    logo?: BrandLogo;
  };
  brandCarousel?: {
    speedSeconds?: Record<string, number | string>;
    imageBlueBorderEnabled?: boolean;
  };
  partnerMarquee?: {
    logoSizeScale?: number | string;
  };
  siteHeader?: {
    size?: Record<string, SiteHeaderSizePreset>;
  };
};
