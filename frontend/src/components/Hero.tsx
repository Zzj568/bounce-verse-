import { useEffect, useRef } from "react";
import { heroStatIds, type HeroStatId, type SiteCopy } from "../i18n";
import { initHeroCanvas } from "../lib/heroCanvas.js";

type HeroProps = {
  copy: SiteCopy["hero"];
};

const heroStatValues: Record<HeroStatId, string> = {
  creators: "1000+",
  gmv: "\u00a350M+",
  views: "500M+",
  partners: "100+",
};

export function Hero({ copy }: HeroProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const resetButtonRef = useRef<HTMLButtonElement | null>(null);
  const fullscreenButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const cleanup = initHeroCanvas({
      canvas: canvasRef.current,
      heroSection: heroSectionRef.current,
      resetButton: resetButtonRef.current,
      fullscreenButton: fullscreenButtonRef.current,
      aboutSection: document.getElementById("about"),
    });

    return () => {
      cleanup?.();
    };
  }, []);

  return (
    <section className="hero-section page-section" id="home" aria-label={copy.ariaLabel} ref={heroSectionRef}>
      <canvas id="effect-canvas" aria-hidden="true" ref={canvasRef}></canvas>

      <div className="ambient-shape ambient-cube" aria-hidden="true"></div>
      <div className="ambient-shape ambient-ring" aria-hidden="true"></div>
      <div className="ambient-shape ambient-triangle" aria-hidden="true"></div>
      <div className="ambient-shape ambient-pill" aria-hidden="true"></div>

      <div className="controls">
        <button className="icon-button" id="reset-button" type="button" aria-label={copy.resetLabel} ref={resetButtonRef}>
          <svg viewBox="0 0 24 24" role="img" aria-hidden="true">
            <path d="M4.75 10.4a7.5 7.5 0 1 1 1.7 6.22" />
            <path d="M4.75 4.75v5.65h5.65" />
          </svg>
        </button>
        <button className="icon-button" id="fullscreen-button" type="button" aria-label={copy.fullscreenLabel} ref={fullscreenButtonRef}>
          <svg viewBox="0 0 24 24" role="img" aria-hidden="true">
            <path d="M8.2 4.75H4.75V8.2" />
            <path d="M15.8 4.75h3.45V8.2" />
            <path d="M19.25 15.8v3.45H15.8" />
            <path d="M8.2 19.25H4.75V15.8" />
            <path d="M4.9 4.9 9 9" />
            <path d="m15 9 4.1-4.1" />
            <path d="m19.1 19.1-4.1-4.1" />
            <path d="M9 15 4.9 19.1" />
          </svg>
        </button>
      </div>

      <div className="hero-stat-panel" aria-label={copy.metricsLabel}>
        {heroStatIds.map((id) => (
          <article key={id}>
            <span className="stat-icon">{heroStatValues[id]}</span>
            <strong>{copy.stats[id]}</strong>
          </article>
        ))}
      </div>
    </section>
  );
}
