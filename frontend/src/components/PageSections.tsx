import { Fragment, useState, type FormEvent } from "react";
import {
  aboutFactIds,
  brandStripIds,
  serviceCardIds,
  subjectOptionIds,
  type AboutFactId,
  type ServiceCardId,
  type ShowcaseVideoId,
  type SiteCopy,
  type TopCreatorId,
} from "../i18n";

const partnerLogos = [
  { className: "partner-logo partner-logo-eventbrite", label: <>eventbrite</> },
  { className: "partner-logo partner-logo-olivia", label: <>OLIVIA BURTON</> },
  { className: "partner-logo partner-logo-ordinary", label: <>The Ordinary.</> },
  { className: "partner-logo partner-logo-lancome", label: <>LANC&Ocirc;ME</> },
  { className: "partner-logo partner-logo-oppo", label: <>oppo</> },
  { className: "partner-logo partner-logo-subway", label: <>SUBWAY</> },
  { className: "partner-logo", label: <>ASOS</> },
  { className: "partner-logo partner-logo-small", label: <>Charlotte Tilbury</> },
  { className: "partner-logo", label: <>Gymshark</> },
  { className: "partner-logo", label: <>Dyson</> },
  { className: "partner-logo", label: <>Boohoo</> },
  { className: "partner-logo", label: <>Samsung</> },
  { className: "partner-logo partner-logo-small", label: <>PrettyLittleThing</> },
  { className: "partner-logo partner-logo-small", label: <>Holland &amp; Barrett</> },
  { className: "partner-logo", label: <>Morphe</> },
  { className: "partner-logo", label: <>H&amp;M</> },
  { className: "partner-logo", label: <>ZARA</> },
  { className: "partner-logo", label: <>Nike</> },
  { className: "partner-logo", label: <>Adidas</> },
  { className: "partner-logo", label: <>Amazon</> },
  { className: "partner-logo partner-logo-small", label: <>Lookfantastic</> },
  { className: "partner-logo", label: <>Boots</> },
  { className: "partner-logo", label: <>Sephora</> },
  { className: "partner-logo partner-logo-small", label: <>Urban Decay</> },
  { className: "partner-logo", label: <>CeraVe</> },
  { className: "partner-logo", label: <>Revlon</> },
  { className: "partner-logo", label: <>L'Or&eacute;al</> },
  { className: "partner-logo", label: <>Maybelline</> },
  { className: "partner-logo", label: <>Deliveroo</> },
  { className: "partner-logo", label: <>TikTok Shop</> },
];

const aboutFactValues: Record<AboutFactId, string> = {
  events: "58",
  engagement: "50%",
  campaigns: "700+",
  partnerships: "40+",
};

const serviceCardChrome: Record<ServiceCardId, { icon: string; className: string }> = {
  creatorManagement: { icon: "+", className: "magenta" },
  brandCollaboration: { icon: "\u25c6", className: "blue" },
  contentProduction: { icon: "\u25a0", className: "lime" },
};

const socialIcons = {
  tiktok: "/static/images/social-icons/tiktok.jpg",
  instagram: "/static/images/social-icons/instagram.jpg",
  youtube: "/static/images/social-icons/youtube.jpg",
};

const topCreatorProfiles = [
  {
    id: "alexChen" as TopCreatorId,
    avatar: "/static/images/creator-showcase/alex-chen.png",
    views: "500K+",
    earned: "\u00a310K+",
    platforms: [
      { src: socialIcons.tiktok, alt: "TikTok", value: "250K" },
      { src: socialIcons.instagram, alt: "Instagram", value: "100K" },
      { src: socialIcons.youtube, alt: "YouTube", value: "50K" },
    ],
  },
  {
    id: "miaDavis" as TopCreatorId,
    avatar: "/static/images/creator-showcase/mia-davis.png",
    views: "1.2M+",
    earned: "\u00a325K+",
    platforms: [
      { src: socialIcons.tiktok, alt: "TikTok", value: "500K" },
      { src: socialIcons.instagram, alt: "Instagram", value: "200K" },
      { src: socialIcons.youtube, alt: "YouTube", value: "100K" },
    ],
  },
  {
    id: "liamPatel" as TopCreatorId,
    avatar: "/static/images/creator-showcase/liam-patel.png",
    views: "750K+",
    earned: "\u00a315K+",
    platforms: [
      { src: socialIcons.tiktok, alt: "TikTok", value: "300K" },
      { src: socialIcons.instagram, alt: "Instagram", value: "150K" },
      { src: socialIcons.youtube, alt: "YouTube", value: "75K" },
    ],
  },
  {
    id: "sofiaRodriguez" as TopCreatorId,
    avatar: "/static/images/creator-showcase/sofia-rodriguez.png",
    views: "2M+",
    earned: "\u00a340K+",
    platforms: [
      { src: socialIcons.tiktok, alt: "TikTok", value: "1.5M" },
      { src: socialIcons.instagram, alt: "Instagram", value: "300K" },
      { src: socialIcons.youtube, alt: "YouTube", value: "200K" },
    ],
  },
];

const showcaseVideoMedia = [
  { id: "epicGaming" as ShowcaseVideoId, thumbClass: "gaming", src: "/static/images/brand-carousel/creator-tech.jpg", avatarClass: "blue", avatar: "G", creator: "GameMasterX", viewCount: "125K" },
  { id: "morningRoutine" as ShowcaseVideoId, thumbClass: "morning", src: "/static/images/brand-carousel/skincare-set.jpg", avatarClass: "pink", avatar: "S", creator: "SaraLife", viewCount: "98K" },
  { id: "techSetup" as ShowcaseVideoId, thumbClass: "tech", src: "/static/images/brand-carousel/camera-kit.jpg", avatarClass: "violet", avatar: "T", creator: "TecliWizard", viewCount: "79K" },
  { id: "streetwear" as ShowcaseVideoId, thumbClass: "streetwear", src: "/static/images/brand-carousel/fashion-look.jpg", avatarClass: "coral", avatar: "S", creator: "StyleQueen", viewCount: "54K" },
  { id: "pastaRecipe" as ShowcaseVideoId, thumbClass: "recipe", src: "/static/images/brand-carousel/kitchen-blender.jpg", avatarClass: "peach", avatar: "C", creator: "ChefMike", viewCount: "63K" },
  { id: "baliTravel" as ShowcaseVideoId, thumbClass: "travel", src: "/static/images/brand-carousel/sunglasses.jpg", avatarClass: "gold", avatar: "W", creator: "Wanderlust", viewCount: "113K" },
];

function MultilineText({ value }: { value: string }) {
  return (
    <>
      {value.split("\n").map((line, index) => (
        <Fragment key={`${line}-${index}`}>
          {index > 0 ? <br /> : null}
          {line}
        </Fragment>
      ))}
    </>
  );
}

export function About({ copy }: { copy: SiteCopy["about"] }) {
  return (
    <section className="content-section about-section page-section" id="about">
      <div className="section-copy">
        <p className="section-kicker">{copy.kicker}</p>
        <h1>{copy.title}</h1>
        <p>{copy.body}</p>
        <div className="fact-grid">
          {aboutFactIds.map((id) => (
            <article key={id}><strong>{aboutFactValues[id]}</strong><span>{copy.facts[id]}</span></article>
          ))}
        </div>
        <h2>{copy.missionTitle}</h2>
        <p>{copy.missionBody}</p>
      </div>
      <div className="orb-showcase" aria-hidden="true">
        <img className="mega-orb" src="/static/images/brand/bounceverse-orb.jpg" alt="" />
        <div className="mini-cube one"></div>
        <div className="mini-cube two"></div>
      </div>
    </section>
  );
}

export function Partners({ copy }: { copy: SiteCopy["partners"] }) {
  return (
    <section className="partner-section" aria-labelledby="partner-title">
      <p className="partner-title" id="partner-title">{copy.title}</p>
      <div className="partner-marquee is-ready" aria-label={copy.ariaLabel}>
        <div className="partner-marquee-row">
          <div className="partner-marquee-track">
            {[...partnerLogos, ...partnerLogos].map((logo, index) => (
              <span
                className={logo.className}
                aria-hidden={index >= partnerLogos.length ? true : undefined}
                key={logo.className + "-" + index}
              >
                {logo.label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Services({ copy }: { copy: SiteCopy["services"] }) {
  return (
    <section className="content-section services-section page-section" id="services">
      <p className="section-kicker center">{copy.kicker}</p>
      <h1 className="section-title">{copy.title}</h1>
      <div className="service-grid">
        {serviceCardIds.map((id) => {
          const card = copy.cards[id];
          const chrome = serviceCardChrome[id];

          return (
          <article className={`service-card ${chrome.className}`} key={id}>
            <span className="service-icon">{chrome.icon}</span>
            <h2>{card.title}</h2>
            <p>{card.body}</p>
            <a href="#contact">{copy.learnMore}</a>
          </article>
          );
        })}
      </div>
    </section>
  );
}

export function Creators({ copy }: { copy: SiteCopy["creators"] }) {
  return (
    <section className="content-section creators-section page-section" id="creators">
      <div className="section-copy narrow">
        <p className="section-kicker">{copy.kicker}</p>
        <h1>{copy.title}</h1>
        <p>{copy.body}</p>
        <div className="cta-row">
          <a className="neon-cta" href="#contact">{copy.primaryCta}</a>
          <a className="ghost-cta" href="#services">{copy.secondaryCta}</a>
        </div>
      </div>
      <div className="creator-visual fan-product-visual" aria-hidden="true">
        <div className="product-story-frame">
          <video className="product-story-video" autoPlay muted loop playsInline preload="metadata">
            <source src="/static/media/creator-product/fan-model-background.mp4" type="video/mp4" />
          </video>
          <div className="product-story-overlay"></div>
          <div className="product-pair-card fan-card">
            <img src="/static/media/creator-product/fan-front.png" alt="" />
          </div>
          <span className="product-pair-plus">+</span>
          <div className="product-pair-card model-card">
            <img src="/static/media/creator-product/model-front.png" alt="" />
          </div>
        </div>
      </div>
    </section>
  );
}

export function TopCreators({ copy }: { copy: SiteCopy["topCreators"] }) {
  return (
    <section className="creator-showcase-section page-section" id="top-creators" aria-labelledby="top-creators-title">
      <span className="creator-deco creator-deco-ring ring-left" aria-hidden="true"></span>
      <span className="creator-deco creator-deco-ring ring-right" aria-hidden="true"></span>
      <span className="creator-deco creator-deco-capsule capsule-right" aria-hidden="true"></span>
      <span className="creator-deco creator-deco-prism prism-left" aria-hidden="true"></span>
      <span className="creator-deco creator-deco-hook hook-right" aria-hidden="true"></span>

      <div className="creator-showcase-heading">
        <h1 id="top-creators-title">{copy.headingPrefix}<span>{copy.headingHighlight}</span></h1>
        <p>{copy.subtitle}</p>
      </div>

      <div className="top-creators-grid" aria-label={copy.profilesAriaLabel}>
        {topCreatorProfiles.map((profile) => {
          const card = copy.cards[profile.id];

          return (
            <article className="top-creator-card" key={card.name}>
              <div className="creator-avatar-ring">
                <img src={profile.avatar} alt={card.imageAlt} />
              </div>
              <h2>{card.name}</h2>
              <ul className="creator-platform-stats" aria-label={`${card.name} ${copy.platformStatsLabel}`}>
                {profile.platforms.map((platform) => (
                  <li key={platform.alt}>
                    <img src={platform.src} alt={platform.alt} />
                    <span>{platform.value}</span>
                  </li>
                ))}
              </ul>
              <p className="creator-metrics">
                <strong>{profile.views}</strong> {copy.viewsLabel} <span aria-hidden="true">|</span>{" "}
                <strong>{profile.earned}</strong> {copy.earnedLabel}
              </p>
              <span className="creator-category">{card.category}</span>
            </article>
          );
        })}
      </div>

      <article className="creator-proof-card">
        <div className="creator-video-frame">
          <img src="/static/images/creator-showcase/testimonial-video.jpg" alt={copy.testimonial.videoAlt} />
          <a className="creator-play-button" href="#videos" aria-label={copy.testimonial.playLabel}></a>
        </div>
        <div className="creator-testimonial-copy">
          <span className="creator-quote-mark" aria-hidden="true">&ldquo;</span>
          <p>{copy.testimonial.quote}</p>
          <h2>{copy.testimonial.name}</h2>
          <p className="creator-testimonial-meta">
            2M+ {copy.testimonial.followersLabel} <span aria-hidden="true">|</span> {"\u00a350K+"} {copy.earnedLabel}
          </p>
          <div className="creator-stars" aria-label={copy.testimonial.starsLabel}>
            <span>&#9733;</span><span>&#9733;</span><span>&#9733;</span><span>&#9733;</span><span>&#9733;</span>
          </div>
        </div>
      </article>

      <a className="creator-showcase-cta" href="#contact">{copy.cta}</a>
    </section>
  );
}

export function Brands({ copy }: { copy: SiteCopy["brands"] }) {
  return (
    <section className="content-section brands-section page-section" id="brands">
      <div className="section-copy">
        <p className="section-kicker">{copy.kicker}</p>
        <h1>{copy.title}</h1>
        <p>{copy.body}</p>
      <div className="partner-strip">
          {brandStripIds.map((id) => {
            const item = copy.strip[id];

            return (
            <span key={item}>{item}</span>
            );
          })}
        </div>
      </div>
      <div className="brand-carousel" aria-label={copy.carouselAriaLabel}>
        <div className="carousel-column">
          <div className="carousel-track">
            <article className="carousel-card is-tall"><img src="/static/images/brand-carousel/watch-set.jpg" alt={copy.imageAlts.watchSet} /></article>
            <article className="carousel-card"><img src="/static/images/brand-carousel/home-decor.jpg" alt={copy.imageAlts.homeDecor} /></article>
            <article className="carousel-card"><img src="/static/images/brand-carousel/skincare-set.jpg" alt={copy.imageAlts.skincareSet} /></article>
            <article className="carousel-card is-tall" aria-hidden="true"><img src="/static/images/brand-carousel/watch-set.jpg" alt="" /></article>
            <article className="carousel-card" aria-hidden="true"><img src="/static/images/brand-carousel/home-decor.jpg" alt="" /></article>
            <article className="carousel-card" aria-hidden="true"><img src="/static/images/brand-carousel/skincare-set.jpg" alt="" /></article>
          </div>
        </div>
        <div className="carousel-column reverse">
          <div className="carousel-track">
            <article className="carousel-card"><img src="/static/images/brand-carousel/smart-watch.jpg" alt={copy.imageAlts.smartWatch} /></article>
            <article className="carousel-card is-tall"><img src="/static/images/brand-carousel/creator-tech.jpg" alt={copy.imageAlts.creatorTech} /></article>
            <article className="carousel-card"><img src="/static/images/brand-carousel/kitchen-blender.jpg" alt={copy.imageAlts.kitchenBlender} /></article>
            <article className="carousel-card" aria-hidden="true"><img src="/static/images/brand-carousel/smart-watch.jpg" alt="" /></article>
            <article className="carousel-card is-tall" aria-hidden="true"><img src="/static/images/brand-carousel/creator-tech.jpg" alt="" /></article>
            <article className="carousel-card" aria-hidden="true"><img src="/static/images/brand-carousel/kitchen-blender.jpg" alt="" /></article>
          </div>
        </div>
        <div className="carousel-column slow">
          <div className="carousel-track">
            <article className="carousel-card is-tall"><img src="/static/images/brand-carousel/beauty-kit.jpg" alt={copy.imageAlts.beautyKit} /></article>
            <article className="carousel-card"><img src="/static/images/brand-carousel/fitness-mat.jpg" alt={copy.imageAlts.fitnessMat} /></article>
            <article className="carousel-card"><img src="/static/images/brand-carousel/air-fryer.jpg" alt={copy.imageAlts.airFryer} /></article>
            <article className="carousel-card is-tall" aria-hidden="true"><img src="/static/images/brand-carousel/beauty-kit.jpg" alt="" /></article>
            <article className="carousel-card" aria-hidden="true"><img src="/static/images/brand-carousel/fitness-mat.jpg" alt="" /></article>
            <article className="carousel-card" aria-hidden="true"><img src="/static/images/brand-carousel/air-fryer.jpg" alt="" /></article>
          </div>
        </div>
        <div className="carousel-column reverse fast">
          <div className="carousel-track">
            <article className="carousel-card"><img src="/static/images/brand-carousel/camera-kit.jpg" alt={copy.imageAlts.cameraKit} /></article>
            <article className="carousel-card is-tall"><img src="/static/images/brand-carousel/yoga-set.jpg" alt={copy.imageAlts.yogaSet} /></article>
            <article className="carousel-card"><img src="/static/images/brand-carousel/jewelry-set.jpg" alt={copy.imageAlts.jewelrySet} /></article>
            <article className="carousel-card" aria-hidden="true"><img src="/static/images/brand-carousel/camera-kit.jpg" alt="" /></article>
            <article className="carousel-card is-tall" aria-hidden="true"><img src="/static/images/brand-carousel/yoga-set.jpg" alt="" /></article>
            <article className="carousel-card" aria-hidden="true"><img src="/static/images/brand-carousel/jewelry-set.jpg" alt="" /></article>
          </div>
        </div>
        <div className="carousel-column slow edge">
          <div className="carousel-track">
            <article className="carousel-card"><img src="/static/images/brand-carousel/fashion-look.jpg" alt={copy.imageAlts.fashionLook} /></article>
            <article className="carousel-card is-tall"><img src="/static/images/brand-carousel/luxury-bag.jpg" alt={copy.imageAlts.luxuryBag} /></article>
            <article className="carousel-card"><img src="/static/images/brand-carousel/sunglasses.jpg" alt={copy.imageAlts.sunglasses} /></article>
            <article className="carousel-card" aria-hidden="true"><img src="/static/images/brand-carousel/fashion-look.jpg" alt="" /></article>
            <article className="carousel-card is-tall" aria-hidden="true"><img src="/static/images/brand-carousel/luxury-bag.jpg" alt="" /></article>
            <article className="carousel-card" aria-hidden="true"><img src="/static/images/brand-carousel/sunglasses.jpg" alt="" /></article>
          </div>
        </div>
      </div>
    </section>
  );
}

export function VideoShowcase({ copy }: { copy: SiteCopy["video"] }) {
  return (
    <section className="video-showcase-stage home-video-showcase page-section" id="videos">
      <div className="showcase-star star-one" aria-hidden="true"></div>
      <div className="showcase-star star-two" aria-hidden="true"></div>
      <div className="showcase-star star-three" aria-hidden="true"></div>
      <div className="showcase-star star-four" aria-hidden="true"></div>
      <div className="showcase-orb" aria-hidden="true"></div>
      <div className="showcase-poly" aria-hidden="true"></div>
      <div className="showcase-cube solid" aria-hidden="true"></div>
      <div className="showcase-cube wire" aria-hidden="true"></div>

      <div className="showcase-hero" aria-labelledby="home-video-title">
        <h1 id="home-video-title">{copy.title}</h1>
        <p>{copy.subtitle}</p>
        <a className="showcase-cta" href="#home-featured-videos">
          <span className="cta-play" aria-hidden="true"></span>
          <span>{copy.cta}</span>
        </a>
      </div>

      <div className="featured-videos" id="home-featured-videos" aria-label={copy.featuredAriaLabel}>
        <button className="carousel-arrow previous" type="button" aria-label={copy.previousLabel}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
        </button>

        <div className="video-card-row">
          {showcaseVideoMedia.map((media) => {
            const card = copy.cards[media.id];

            return (
              <article className="showcase-video-card" key={media.id}>
                <div className={`video-thumb ${media.thumbClass}`}>
                  <img src={media.src} alt={card.imageAlt} />
                  <span className="card-play" aria-hidden="true"></span>
                </div>
                <div className="video-meta">
                  <h2>{card.titleLines[0]}<br />{card.titleLines[1]}</h2>
                  <div className="creator-line"><span className={`avatar ${media.avatarClass}`}>{media.avatar}</span><span>{media.creator}</span></div>
                  <div className="view-count"><span className="eye-icon" aria-hidden="true"></span>{media.viewCount}</div>
                </div>
              </article>
            );
          })}
        </div>

        <button className="carousel-arrow next" type="button" aria-label={copy.nextLabel}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>
        </button>
      </div>
    </section>
  );
}

export function Contact({ copy }: { copy: SiteCopy["contact"] }) {
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    event.currentTarget.reset();
  }

  return (
    <section className="content-section contact-section page-section" id="contact">
      <div className="contact-orbit orbit-left" aria-hidden="true"></div>
      <div className="contact-orbit orbit-right" aria-hidden="true"></div>
      <div className="contact-cube cube-large" aria-hidden="true"></div>
      <div className="contact-cube cube-small-left" aria-hidden="true"></div>
      <div className="contact-cube cube-small-right" aria-hidden="true"></div>
      <div className="contact-gem gem-left" aria-hidden="true"></div>
      <div className="contact-gem gem-right" aria-hidden="true"></div>
      <div className="contact-sphere sphere-left" aria-hidden="true"></div>
      <div className="contact-spark spark-one" aria-hidden="true"></div>
      <div className="contact-spark spark-two" aria-hidden="true"></div>
      <div className="contact-spark spark-three" aria-hidden="true"></div>

      <div className="contact-heading">
        <h1>{copy.heading}</h1>
        <p>{copy.body}</p>
      </div>

      <div className="contact-info glass-panel contact-panel">
        <h1>{copy.infoTitleLine1}<br />{copy.infoTitleLine2}<span>{copy.infoTitleHighlight}</span></h1>
        <div className="contact-accent-line" aria-hidden="true"><span></span></div>
        <p>{copy.infoBody}</p>
        <ul className="contact-list">
          <li>
            <span className="contact-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24"><path d="M4 6h16v12H4z" /><path d="m4 7 8 6 8-6" /></svg>
            </span>
            <span className="contact-copy"><strong>{copy.contactItems.email.title}</strong><span>{copy.contactItems.email.value}</span></span>
          </li>
          <li>
            <span className="contact-icon magenta" aria-hidden="true">
              <svg viewBox="0 0 24 24"><path d="M6.6 4.8 9 4l2 5-1.7 1.2a11 11 0 0 0 4.5 4.5L15 13l5 2-0.8 2.4c-.3.9-1.2 1.5-2.1 1.4C9.8 18.1 4.9 13.2 4.2 5.9c-.1-.9.5-1.8 1.4-2.1z" /></svg>
            </span>
            <span className="contact-copy"><strong>{copy.contactItems.phone.title}</strong><span>{copy.contactItems.phone.value}</span></span>
          </li>
          <li>
            <span className="contact-icon blue" aria-hidden="true">
              <svg viewBox="0 0 24 24"><path d="M12 21s7-5.1 7-12a7 7 0 0 0-14 0c0 6.9 7 12 7 12z" /><circle cx="12" cy="9" r="2.4" /></svg>
            </span>
            <span className="contact-copy"><strong>{copy.contactItems.address.title}</strong><span><MultilineText value={copy.contactItems.address.value} /></span></span>
          </li>
        </ul>
      </div>

      <form className="contact-form glass-panel contact-panel" id="contact-form" onSubmit={handleSubmit}>
        <label>
          <span>{copy.form.nameLabel}</span>
          <span className="field-shell">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 21a8 8 0 0 0-16 0" /><circle cx="12" cy="7" r="4" /></svg>
            <input name="name" placeholder={copy.form.namePlaceholder} required />
          </span>
        </label>
        <label>
          <span>{copy.form.emailLabel}</span>
          <span className="field-shell">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16v12H4z" /><path d="m4 7 8 6 8-6" /></svg>
            <input name="email" type="email" placeholder={copy.form.emailPlaceholder} required />
          </span>
        </label>
        <label className="wide">
          <span>{copy.form.companyLabel}</span>
          <span className="field-shell">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 21V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v16" /><path d="M9 7h1M13 7h1M9 11h1M13 11h1M9 15h1M13 15h1M3 21h18" /></svg>
            <input name="company" placeholder={copy.form.companyPlaceholder} />
          </span>
        </label>
        <label className="wide">
          <span>{copy.form.subjectLabel}</span>
          <span className="field-shell">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a8 8 0 0 1-8 8H7l-4 3 1.4-5A8 8 0 1 1 21 12z" /><path d="M8 12h.01M12 12h.01M16 12h.01" /></svg>
            <select name="subject" required>
              <option value="">{copy.form.subjectPlaceholder}</option>
              {subjectOptionIds.map((id) => (
                <option key={id}>{copy.form.subjectOptions[id]}</option>
              ))}
            </select>
          </span>
        </label>
        <label className="wide">
          <span>{copy.form.messageLabel}</span>
          <span className="field-shell message-shell">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9" /><path d="m16.5 3.5 4 4L7 21H3v-4z" /></svg>
            <textarea name="message" rows={5} placeholder={copy.form.messagePlaceholder} required></textarea>
          </span>
        </label>
        <button className="auth-submit contact-submit wide" type="submit">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m22 2-7 20-4-9-9-4z" /><path d="M22 2 11 13" /></svg>
          <span>{copy.form.submit}</span>
        </button>
        <p className="form-status" id="form-status" role="status" aria-live="polite">{submitted ? copy.form.status : ""}</p>
      </form>
    </section>
  );
}
