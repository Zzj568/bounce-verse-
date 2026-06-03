import { useEffect } from "react";

const retryDelaysMs = [120, 520, 1000, 1800, 2800];
const scrollKeys = new Set(["ArrowDown", "ArrowUp", "End", "Home", "PageDown", "PageUp", " "]);

function getHashTargetId() {
  const hash = window.location.hash;

  if (!hash || hash === "#") {
    return null;
  }

  const rawId = hash.slice(1).split(/[?&]/)[0];

  if (!rawId) {
    return null;
  }

  try {
    return decodeURIComponent(rawId);
  } catch {
    return rawId;
  }
}

function scrollToHashTarget() {
  const targetId = getHashTargetId();

  if (!targetId) {
    return;
  }

  document.getElementById(targetId)?.scrollIntoView({
    behavior: "auto",
    block: "start",
  });
}

export function useHashNavigation() {
  useEffect(() => {
    let active = true;
    let userInterrupted = false;
    const frameIds: number[] = [];
    const timeoutIds: number[] = [];

    const clearScheduledHashScroll = () => {
      frameIds.forEach((frameId) => window.cancelAnimationFrame(frameId));
      timeoutIds.forEach((timeoutId) => window.clearTimeout(timeoutId));
      frameIds.length = 0;
      timeoutIds.length = 0;
    };

    const runHashScroll = () => {
      if (!active || userInterrupted) {
        return;
      }

      scrollToHashTarget();
    };

    const scheduleHashScroll = () => {
      userInterrupted = false;
      clearScheduledHashScroll();

      const frameId = window.requestAnimationFrame(() => {
        runHashScroll();

        retryDelaysMs.forEach((delay) => {
          const timeoutId = window.setTimeout(runHashScroll, delay);
          timeoutIds.push(timeoutId);
        });
      });

      frameIds.push(frameId);
    };

    const markUserInterrupted = () => {
      userInterrupted = true;
      clearScheduledHashScroll();
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (scrollKeys.has(event.key)) {
        markUserInterrupted();
      }
    };

    scheduleHashScroll();
    window.addEventListener("hashchange", scheduleHashScroll);
    window.addEventListener("load", scheduleHashScroll);
    window.addEventListener("wheel", markUserInterrupted, { passive: true });
    window.addEventListener("touchmove", markUserInterrupted, { passive: true });
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      active = false;
      window.removeEventListener("hashchange", scheduleHashScroll);
      window.removeEventListener("load", scheduleHashScroll);
      window.removeEventListener("wheel", markUserInterrupted);
      window.removeEventListener("touchmove", markUserInterrupted);
      window.removeEventListener("keydown", handleKeyDown);
      clearScheduledHashScroll();
    };
  }, []);
}
