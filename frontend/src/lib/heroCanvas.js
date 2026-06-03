import { clamp, lerp } from "./math.js";

export function initHeroCanvas({
  canvas,
  heroSection,
  resetButton,
  fullscreenButton,
  aboutSection,
} = {}) {
  if (!canvas || !heroSection || !resetButton || !fullscreenButton) {
    return;
  }

  const ctx = canvas.getContext("2d", { alpha: false });

  if (!ctx) {
    return;
  }

  let disposed = false;
  let heroObserver = null;
  const cleanupTasks = [];
  const scheduledTimeouts = new Set();

  function addManagedListener(target, type, listener, options) {
    target.addEventListener(type, listener, options);
    cleanupTasks.push(() => target.removeEventListener(type, listener, options));
  }

  function scheduleManagedTimeout(callback, delay) {
    const id = window.setTimeout(() => {
      scheduledTimeouts.delete(id);
      if (!disposed) {
        callback();
      }
    }, delay);

    scheduledTimeouts.add(id);
    return id;
  }

  function cancelManagedTimeout(id) {
    scheduledTimeouts.delete(id);
    window.clearTimeout(id);
  }

  const sourceCanvas = document.createElement("canvas");
  const sourceCtx = sourceCanvas.getContext("2d");
  const blurCanvas = document.createElement("canvas");
  const blurCtx = blurCanvas.getContext("2d");
  const backgroundCanvas = document.createElement("canvas");
  const backgroundCtx = backgroundCanvas.getContext("2d");
  const measureCanvas = document.createElement("canvas");
  const measureCtx = measureCanvas.getContext("2d");
  const glyphCanvas = document.createElement("canvas");
  const glyphCtx = glyphCanvas.getContext("2d");
  
  const word = "Bounce Verse";
  const letters = word.split("");
  const caption =
    "UK creator economy platform for creators, brands, services and social commerce growth.";
  const titleImageConfigs = {
    1: {
      src: "/static/images/brand/bounceverse-logo.png?v=mouse-depth-3d-4",
      widthScale: 1.72,
      heightScale: 0.82,
      baselineOffset: 0.07,
      rotation: -0.03,
    },
  };
  const titleSaucer = {
    src: "/static/images/brand/verse-saucer.png?v=after-verse-1",
    image: new Image(),
    ready: false,
    widthScale: 1,
    heightScale: 0.78,
    baselineOffset: 0.2,
    rotation: 0.02,
  };
  const titleImages = new Map();

  Object.entries(titleImageConfigs).forEach(([index, config]) => {
    const image = new Image();
    const glyph = { ...config, image, ready: false };

    image.onload = () => {
      glyph.ready = true;
      requestFrame();
    };
    image.onerror = () => {
      glyph.ready = false;
    };
    image.src = config.src;
    titleImages.set(Number(index), glyph);
  });

  titleSaucer.image.onload = () => {
    titleSaucer.ready = true;
    requestFrame();
  };
  titleSaucer.image.onerror = () => {
    titleSaucer.ready = false;
  };
  titleSaucer.image.src = titleSaucer.src;
  
  const state = {
    width: 0,
    height: 0,
    viewWidth: 0,
    viewHeight: 0,
    renderScale: 1,
    dpr: 1,
    time: 0,
    heroVisible: true,
    lastInteraction: Date.now(),
    pointer: {
      x: 0,
      y: 0,
      tx: 0,
      ty: 0,
      active: false,
    },
    scroll: {
      value: 0.06,
      target: 0.06,
    },
    touchY: 0,
  };
  let touchIsInsideHero = false;
  let isHeroSnapping = false;
  let heroWheelSnapAt = 0;
  let layoutCache = null;
  let animationFrameId = 0;
  let lastFrameAt = 0;
  
  const prefersReducedMotion =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const targetFrameMs = prefersReducedMotion ? 80 : 32;
  const depthProfiles = {
    ghost: { push: 0.11, scale: 0.08, rotate: 0.18, lift: 0.018 },
    base: { push: 0.045, scale: 0.038, rotate: 0.075, lift: 0.01 },
    depth: { push: 0.15, scale: 0.24, rotate: 0.2, lift: 0.055 },
    chroma: { push: 0.165, scale: 0.19, rotate: 0.18, lift: 0.045 },
  };
  
  window.__bounceVerseFrames = 0;
  window.__bounceVerseStatus = "initializing";
  canvas.dataset.bvFrames = "0";
  canvas.dataset.bvStatus = "initializing";
  
  const getFrameDelay = () => (Date.now() - state.lastInteraction > 1400 ? Math.max(targetFrameMs, 84) : targetFrameMs);
  
  function markInteraction() {
    state.lastInteraction = Date.now();
    requestFrame();
  }
  
  function resize() {
    const heroRect = heroSection.getBoundingClientRect();
    const viewWidth = Math.max(320, Math.round(heroRect.width || window.innerWidth));
    const viewHeight = Math.max(480, Math.round(window.innerHeight));
    const renderScale = 1;
    const width = viewWidth;
    const height = viewHeight;
    const dpr = clamp(window.devicePixelRatio || 1, 1, 2);
  
    state.width = width;
    state.height = height;
    state.viewWidth = viewWidth;
    state.viewHeight = viewHeight;
    state.renderScale = renderScale;
    state.dpr = dpr;
  
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${viewWidth}px`;
    canvas.style.height = `${viewHeight}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  
    [sourceCanvas, blurCanvas, backgroundCanvas].forEach((item) => {
      item.width = width;
      item.height = height;
    });
  
    if (!state.pointer.active) {
      state.pointer.x = width * 0.5;
      state.pointer.y = height * 0.52;
      state.pointer.tx = state.pointer.x;
      state.pointer.ty = state.pointer.y;
    }
  
    layoutCache = getLayout();
    buildBackgroundLayer();
    requestFrame();
  }
  
  function buildBackgroundLayer() {
    const { width, height } = state;
  
    backgroundCtx.clearRect(0, 0, width, height);
    const base = backgroundCtx.createLinearGradient(0, 0, width, height);
    base.addColorStop(0, "#050716");
    base.addColorStop(0.44, "#10112b");
    base.addColorStop(1, "#2a1041");
    backgroundCtx.fillStyle = base;
    backgroundCtx.fillRect(0, 0, width, height);
  
    const glowA = backgroundCtx.createRadialGradient(width * 0.18, height * 0.24, 0, width * 0.18, height * 0.24, width * 0.42);
    glowA.addColorStop(0, "rgba(141, 60, 255, 0.36)");
    glowA.addColorStop(0.42, "rgba(243, 79, 200, 0.12)");
    glowA.addColorStop(1, "rgba(243, 79, 200, 0)");
    backgroundCtx.fillStyle = glowA;
    backgroundCtx.fillRect(0, 0, width, height);
  
    const glowB = backgroundCtx.createRadialGradient(width * 0.78, height * 0.78, 0, width * 0.78, height * 0.78, width * 0.45);
    glowB.addColorStop(0, "rgba(38, 231, 238, 0.24)");
    glowB.addColorStop(0.46, "rgba(63, 140, 255, 0.12)");
    glowB.addColorStop(1, "rgba(63, 140, 255, 0)");
    backgroundCtx.fillStyle = glowB;
    backgroundCtx.fillRect(0, 0, width, height);
  
    backgroundCtx.save();
    backgroundCtx.globalAlpha = 0.16;
    backgroundCtx.strokeStyle = "rgba(120, 150, 255, 0.3)";
    backgroundCtx.lineWidth = 1;
    for (let i = 0; i < 5; i += 1) {
      const offset = i * 46;
      backgroundCtx.beginPath();
      backgroundCtx.moveTo(-width * 0.08, height * 0.72 + offset);
      backgroundCtx.bezierCurveTo(width * 0.18, height * 0.52 + offset, width * 0.78, height * 0.58 - offset * 0.28, width * 1.1, height * 0.18 + offset);
      backgroundCtx.stroke();
    }
    backgroundCtx.restore();
  }
  
  function getLayout() {
    const { width, height } = state;
    const mobile = width < 680;
    let fontSize = clamp(width * (mobile ? 0.15 : 0.118), mobile ? 42 : 72, mobile ? 96 : 216);
    const baseY = height * (mobile ? 0.56 : 0.55);
    const centerX = width * 0.5;
    let font = "";
    let spacing = 0;
    let metrics = [];
    let totalWidth = 0;
    let titleGraphicWidth = 0;
    let titleGraphicGap = 0;
    let titleVisualWidth = 0;

    const measureTitle = () => {
      font = `900 ${fontSize}px Arial, Helvetica, sans-serif`;
      spacing = -fontSize * 0.055;
      measureCtx.font = font;
      metrics = letters.map((letter) => measureCtx.measureText(letter).width);
      totalWidth = metrics.reduce((sum, item) => sum + item, 0) + spacing * (letters.length - 1);
      titleGraphicWidth = fontSize * (mobile ? 1.05 : 1.18);
      titleGraphicGap = fontSize * (mobile ? 0.08 : 0.12);
      titleVisualWidth = totalWidth + titleGraphicGap + titleGraphicWidth;
    };
  
    measureTitle();

    const titleSafeWidth = width * (mobile ? 0.92 : 0.96);
    const scrollSpreadGuard = 1 + state.scroll.value * 0.47;
    const maxWordWidth = titleSafeWidth / scrollSpreadGuard;

    if (titleVisualWidth > maxWordWidth) {
      fontSize = Math.max(mobile ? 38 : 64, fontSize * (maxWordWidth / titleVisualWidth));
      measureTitle();
    }

    const captionFontSize = clamp(fontSize * 0.086, mobile ? 11 : 13, mobile ? 14 : 18);
    const captionFont = `650 ${captionFontSize}px Arial, Helvetica, sans-serif`;
    const captionY = baseY + fontSize * (mobile ? 0.62 : 0.34);
    const captionWidth = clamp(width * (mobile ? 0.78 : 0.62), 284, mobile ? 460 : 900);
    const captionTokens = buildCaptionTokens(caption, captionFont, captionWidth, centerX, captionY, captionFontSize);
  
    const titleStartX = centerX - titleVisualWidth * 0.5;
    let cursor = titleStartX;
    const positions = metrics.map((letterWidth, index) => {
      const x = cursor + letterWidth * 0.5;
      cursor += letterWidth + spacing;
      return { x, width: letterWidth, index };
    });
    const saucerPosition = {
      x: titleStartX + totalWidth + titleGraphicGap + titleGraphicWidth * 0.5,
      width: titleGraphicWidth,
      index: letters.length,
    };
  
    return {
      font,
      captionFont,
      fontSize,
      baseY,
      centerX,
      positions,
      saucerPosition,
      wordWidth: titleVisualWidth,
      captionY,
      captionWidth,
      captionFontSize,
      captionTokens,
      depthRadius: clamp(width * 0.22, mobile ? 118 : 150, 276),
    };
  }

  function buildCaptionTokens(text, font, maxWidth, centerX, baseY, fontSize) {
    const words = text.split(/\s+/).filter(Boolean);

    if (!words.length) {
      return [];
    }

    measureCtx.font = font;
    const spaceWidth = measureCtx.measureText(" ").width;
    const lines = [];
    let current = [];
    let lineWidth = 0;

    words.forEach((word) => {
      const width = measureCtx.measureText(word).width;
      const nextWidth = current.length ? lineWidth + spaceWidth + width : width;

      if (current.length && nextWidth > maxWidth) {
        lines.push({ words: current, width: lineWidth });
        current = [{ text: word, width }];
        lineWidth = width;
        return;
      }

      current.push({ text: word, width });
      lineWidth = nextWidth;
    });

    if (current.length) {
      lines.push({ words: current, width: lineWidth });
    }

    const lineGap = clamp(fontSize * 1.42, 15, 21);
    const firstY = baseY - ((lines.length - 1) * lineGap) / 2;
    let tokenIndex = 0;

    return lines.flatMap((line, lineIndex) => {
      let cursor = centerX - line.width * 0.5;
      const y = firstY + lineIndex * lineGap;

      return line.words.map((item) => {
        const token = {
          text: item.text,
          width: item.width,
          x: cursor + item.width * 0.5,
          y,
          index: tokenIndex,
          lineIndex,
        };

        tokenIndex += 1;
        cursor += item.width + spaceWidth;
        return token;
      });
    });
  }

  function getDepthInfluence(x, y, radius) {
    const { pointer } = state;
    const dx = x - pointer.x;
    const dy = y - pointer.y;
    const distance = Math.hypot(dx, dy);
    const raw = clamp(1 - distance / Math.max(radius, 1), 0, 1);
    const influence = raw * raw * (3 - 2 * raw);
    const safeDistance = Math.max(distance, 1);

    return {
      dx,
      dy,
      distance,
      influence,
      nx: dx / safeDistance,
      ny: dy / safeDistance,
    };
  }

  function easeScrollProgress(value) {
    return value * value * (3 - 2 * value);
  }

  function getSaucerProgress() {
    return easeScrollProgress(clamp((state.scroll.value - 0.08) / 0.26, 0, 1));
  }

  function getBezierPoint(start, controlA, controlB, end, progress) {
    const inverse = 1 - progress;
    const inverseSquared = inverse * inverse;
    const progressSquared = progress * progress;

    return {
      x:
        inverseSquared * inverse * start.x +
        3 * inverseSquared * progress * controlA.x +
        3 * inverse * progressSquared * controlB.x +
        progressSquared * progress * end.x,
      y:
        inverseSquared * inverse * start.y +
        3 * inverseSquared * progress * controlA.y +
        3 * inverse * progressSquared * controlB.y +
        progressSquared * progress * end.y,
    };
  }

  function getBezierTangent(start, controlA, controlB, end, progress) {
    const inverse = 1 - progress;

    return {
      x:
        3 * inverse * inverse * (controlA.x - start.x) +
        6 * inverse * progress * (controlB.x - controlA.x) +
        3 * progress * progress * (end.x - controlB.x),
      y:
        3 * inverse * inverse * (controlA.y - start.y) +
        6 * inverse * progress * (controlB.y - controlA.y) +
        3 * progress * progress * (end.y - controlB.y),
    };
  }

  function transformSaucer(position, layout, mode) {
    const baseTransform = transformLetter(position, layout, mode);
    const progress = getSaucerProgress();

    if (progress <= 0.001) {
      return {
        ...baseTransform,
        alpha: 1,
        flightProgress: 0,
        tangentX: -1,
        tangentY: 0,
      };
    }

    const start = { x: baseTransform.x, y: baseTransform.y };
    const controlA = { x: state.width * 0.88, y: state.height * 0.2 };
    const controlB = { x: state.width * 0.66, y: state.height * 0.52 };
    const end = { x: state.width * 0.18, y: state.height * 0.58 };
    const point = getBezierPoint(start, controlA, controlB, end, progress);
    const scrollOffset = clamp((state.scroll.value - 0.06) / 0.62, 0, 1.24) * state.height;
    point.y += scrollOffset * progress;
    const tangent = getBezierTangent(start, controlA, controlB, end, progress);
    const tangentLength = Math.max(Math.hypot(tangent.x, tangent.y), 1);
    const tangentX = tangent.x / tangentLength;
    const tangentY = tangent.y / tangentLength;
    const tangentTilt = Math.atan2(tangentY, Math.max(Math.abs(tangentX), 0.08));
    const bank = clamp(tangentTilt * 0.58, -0.46, 0.4);
    const swing = Math.sin(progress * Math.PI * 2) * 0.07;
    const depth = getDepthInfluence(point.x, point.y, layout.depthRadius);

    return {
      x: point.x,
      y: point.y,
      rotation: lerp(baseTransform.rotation, bank, progress) + swing,
      scale: baseTransform.scale * (1 + Math.sin(progress * Math.PI) * 0.15 - progress * 0.08),
      depth: depth.influence,
      alpha: 1 - progress * 0.08,
      flightProgress: progress,
      tangentX,
      tangentY,
    };
  }
  
  function transformLetter(position, layout, mode) {
    const { scroll } = state;
    const p = scroll.value;
    const index = position.index;
    const norm = letters.length === 1 ? 0 : index / (letters.length - 1) * 2 - 1;
    const stageLift = p * clamp(state.height * 0.16, 62, 122);
    const baseSpread = 1 + p * 0.47;
    const baseX = layout.centerX + (position.x - layout.centerX) * baseSpread;
    const baseY =
      layout.baseY -
      stageLift +
      Math.sin(index * 0.78 + p * 4.1) * p * layout.fontSize * 0.26;
  
    const profile = depthProfiles[mode] || depthProfiles.base;
    const depth = getDepthInfluence(baseX, baseY, layout.depthRadius);
    const influence = depth.influence;
    const push = influence * layout.fontSize * profile.push;
    const scrollScatter = p * layout.fontSize * 0.18;
    const localDrift = Math.sin(state.time * 0.95 + index * 1.72) * 0.012;
  
    const x =
      baseX +
      depth.nx * push +
      Math.sin(index * 1.3 + p * 3.2) * scrollScatter * 0.34;
    const y =
      baseY +
      depth.ny * push * 0.52 -
      influence * layout.fontSize * profile.lift -
      Math.cos(index * 0.92 + p * 2.6) * scrollScatter * 0.44;
    const rotation =
      norm * (0.035 + p * 0.46) +
      Math.sin(index * 0.81 + p * 3.4) * p * 0.15 +
      influence * norm * profile.rotate +
      localDrift;
    const scale = 1 + p * 0.045 + influence * profile.scale;
  
    return { x, y, rotation, scale, depth: influence };
  }

  function transformCaptionToken(token, layout, mode) {
    const { scroll } = state;
    const p = scroll.value;
    const profile = depthProfiles[mode] || depthProfiles.base;
    const baseX = token.x + Math.sin(state.time * 0.55 + token.index * 1.7) * p * layout.captionFontSize * 0.24;
    const baseY =
      token.y -
      p * clamp(state.height * 0.045, 18, 44) +
      Math.cos(token.index * 0.92 + p * 3.1) * p * layout.captionFontSize * 0.32;
    const depth = getDepthInfluence(baseX, baseY, layout.depthRadius * 0.78);
    const influence = depth.influence;
    const push = influence * layout.fontSize * profile.push * 0.34;
    const rotation = (token.lineIndex - 0.5) * influence * profile.rotate * 0.11;
    const scale = 1 + p * 0.012 + influence * profile.scale * 0.72;
    const x = baseX + depth.nx * push;
    const y = baseY + depth.ny * push * 0.38 - influence * layout.captionFontSize * profile.lift * 2.2;

    return { x, y, rotation, scale, depth: influence };
  }

  function getTitleImageGlyph(index) {
    const glyph = titleImages.get(index);

    if (!glyph || !glyph.ready || !glyph.image.naturalWidth || !glyph.image.naturalHeight) {
      return null;
    }

    return glyph;
  }

  function getTitleSaucerGlyph() {
    if (!titleSaucer.ready || !titleSaucer.image.naturalWidth || !titleSaucer.image.naturalHeight) {
      return null;
    }

    return titleSaucer;
  }

  function drawTitleImageGlyph(targetCtx, glyph, position, layout, options = {}) {
    const { fillStyle = "#ffffff", tint = false } = options;
    const imageAspect = glyph.image.naturalWidth / glyph.image.naturalHeight;
    const maxWidth = position.width * glyph.widthScale;
    const maxHeight = layout.fontSize * glyph.heightScale;
    let drawWidth = maxWidth;
    let drawHeight = drawWidth / imageAspect;

    if (drawHeight > maxHeight) {
      drawHeight = maxHeight;
      drawWidth = drawHeight * imageAspect;
    }

    const dx = -drawWidth * 0.5;
    const dy = -drawHeight + layout.fontSize * glyph.baselineOffset;

    targetCtx.save();
    targetCtx.rotate(glyph.rotation || 0);

    if (tint && glyphCtx) {
      const pixelWidth = Math.max(1, Math.ceil(drawWidth));
      const pixelHeight = Math.max(1, Math.ceil(drawHeight));

      glyphCanvas.width = pixelWidth;
      glyphCanvas.height = pixelHeight;
      glyphCtx.clearRect(0, 0, pixelWidth, pixelHeight);
      glyphCtx.drawImage(glyph.image, 0, 0, pixelWidth, pixelHeight);
      glyphCtx.globalCompositeOperation = "source-atop";
      glyphCtx.fillStyle = fillStyle;
      glyphCtx.fillRect(0, 0, pixelWidth, pixelHeight);
      glyphCtx.globalCompositeOperation = "source-over";
      targetCtx.drawImage(glyphCanvas, dx, dy, drawWidth, drawHeight);
    } else {
      targetCtx.drawImage(glyph.image, dx, dy, drawWidth, drawHeight);
    }

    targetCtx.restore();
  }
  
  function drawLetterScene(targetCtx, layout, mode = "base", options = {}) {
    const {
      alpha = 1,
      chromaOffsetX = 0,
      chromaOffsetY = 0,
      fillStyle = mode === "base" ? "rgba(248, 251, 255, 0.88)" : "#ffffff",
      blendMode = "source-over",
      onlyDepth = false,
      depthAlpha = 1,
      shadowBlur = mode === "depth" ? 24 : 8,
      shadowColor = mode === "depth" ? "rgba(64, 229, 255, 0.5)" : "rgba(141, 60, 255, 0.34)",
    } = options;

    targetCtx.save();
    targetCtx.globalCompositeOperation = blendMode;
    targetCtx.font = layout.font;
    targetCtx.textBaseline = "alphabetic";
    targetCtx.textAlign = "center";
    targetCtx.fillStyle = fillStyle;
    targetCtx.shadowColor = shadowColor;
    targetCtx.shadowBlur = shadowBlur;
  
    letters.forEach((letter, index) => {
      const position = layout.positions[index];
      const transform = transformLetter(position, layout, mode);
      const localAlpha = onlyDepth ? alpha * clamp(transform.depth * depthAlpha, 0, 1) : alpha;
      const imageGlyph = getTitleImageGlyph(index);

      if (localAlpha <= 0.012) {
        return;
      }
  
      targetCtx.save();
      targetCtx.globalAlpha = localAlpha;
      targetCtx.translate(
        transform.x + chromaOffsetX * transform.depth,
        transform.y + chromaOffsetY * transform.depth,
      );
      targetCtx.rotate(transform.rotation);
      targetCtx.scale(transform.scale, transform.scale);
      if (imageGlyph) {
        drawTitleImageGlyph(targetCtx, imageGlyph, position, layout, {
          fillStyle,
          tint: mode === "chroma",
        });
      } else {
        targetCtx.fillText(letter, 0, 0);
      }
      targetCtx.restore();
    });

    targetCtx.restore();
  }

  function drawSaucerTrail(targetCtx, transform, layout) {
    const progress = transform.flightProgress;

    if (progress <= 0.035) {
      return;
    }

    const strength = clamp(progress * 1.45, 0, 1) * (1 - progress * 0.18);
    const length = clamp(layout.fontSize * (0.7 + progress * 1.18), 44, 178);
    const startX = transform.x;
    const startY = transform.y - layout.fontSize * 0.18 * transform.scale;
    const endX = startX - transform.tangentX * length;
    const endY = startY - transform.tangentY * length;
    const bendX = -transform.tangentY * length * 0.16;
    const bendY = transform.tangentX * length * 0.16;
    const gradient = targetCtx.createLinearGradient(startX, startY, endX, endY);

    gradient.addColorStop(0, `rgba(38, 231, 238, ${0.46 * strength})`);
    gradient.addColorStop(0.42, `rgba(141, 60, 255, ${0.3 * strength})`);
    gradient.addColorStop(1, "rgba(243, 79, 200, 0)");

    targetCtx.save();
    targetCtx.globalCompositeOperation = "screen";
    targetCtx.lineCap = "round";
    targetCtx.lineJoin = "round";
    targetCtx.shadowColor = "rgba(38, 231, 238, 0.56)";
    targetCtx.shadowBlur = 14 * strength;
    targetCtx.strokeStyle = gradient;
    targetCtx.lineWidth = clamp(layout.fontSize * 0.12, 8, 18) * strength;
    targetCtx.beginPath();
    targetCtx.moveTo(startX, startY);
    targetCtx.bezierCurveTo(
      startX - transform.tangentX * length * 0.34 + bendX,
      startY - transform.tangentY * length * 0.34 + bendY,
      startX - transform.tangentX * length * 0.7 - bendX * 0.36,
      startY - transform.tangentY * length * 0.7 - bendY * 0.36,
      endX,
      endY,
    );
    targetCtx.stroke();

    targetCtx.shadowBlur = 6 * strength;
    targetCtx.strokeStyle = `rgba(255, 255, 255, ${0.32 * strength})`;
    targetCtx.lineWidth = clamp(layout.fontSize * 0.035, 2.6, 5.6) * strength;
    targetCtx.stroke();
    targetCtx.restore();
  }

  function drawTitleSaucerScene(targetCtx, layout, mode = "base", options = {}) {
    const {
      alpha = 1,
      chromaOffsetX = 0,
      chromaOffsetY = 0,
      fillStyle = mode === "base" ? "rgba(248, 251, 255, 0.88)" : "#ffffff",
      blendMode = "source-over",
      onlyDepth = false,
      depthAlpha = 1,
      shadowBlur = mode === "depth" ? 24 : 8,
      shadowColor = mode === "depth" ? "rgba(64, 229, 255, 0.5)" : "rgba(141, 60, 255, 0.34)",
    } = options;
    const saucerGlyph = getTitleSaucerGlyph();

    if (!saucerGlyph || !layout.saucerPosition) {
      return;
    }

    const position = layout.saucerPosition;
    const transform = transformSaucer(position, layout, mode);
    const localAlpha = (onlyDepth ? alpha * clamp(transform.depth * depthAlpha, 0, 1) : alpha) * transform.alpha;

    if (localAlpha <= 0.012) {
      return;
    }

    if (!onlyDepth) {
      drawSaucerTrail(targetCtx, transform, layout);
    }

    targetCtx.save();
    targetCtx.globalCompositeOperation = blendMode;
    targetCtx.globalAlpha = localAlpha;
    targetCtx.shadowColor = shadowColor;
    targetCtx.shadowBlur = shadowBlur;
    targetCtx.translate(
      transform.x + chromaOffsetX * transform.depth,
      transform.y + chromaOffsetY * transform.depth,
    );
    targetCtx.rotate(transform.rotation);
    targetCtx.scale(transform.scale, transform.scale);
    drawTitleImageGlyph(targetCtx, saucerGlyph, position, layout, {
      fillStyle,
      tint: mode === "chroma",
    });
    targetCtx.restore();
  }
  
  function drawCaption(targetCtx, layout, mode = "base", options = {}) {
    const {
      alpha = 1,
      chromaOffsetX = 0,
      chromaOffsetY = 0,
      fillStyle = "rgba(226, 235, 255, 0.82)",
      blendMode = "source-over",
      onlyDepth = false,
      depthAlpha = 1,
      shadowBlur = mode === "depth" ? 12 : 5,
      shadowColor = mode === "depth" ? "rgba(243, 79, 200, 0.44)" : "rgba(243, 79, 200, 0.22)",
    } = options;
  
    targetCtx.save();
    targetCtx.globalCompositeOperation = blendMode;
    targetCtx.font = layout.captionFont;
    targetCtx.textBaseline = "middle";
    targetCtx.textAlign = "center";
    targetCtx.fillStyle = fillStyle;
    targetCtx.shadowColor = shadowColor;
    targetCtx.shadowBlur = shadowBlur;
  
    layout.captionTokens.forEach((token) => {
      const transform = transformCaptionToken(token, layout, mode);
      const localAlpha = onlyDepth ? alpha * clamp(transform.depth * depthAlpha, 0, 1) : alpha;

      if (localAlpha <= 0.012) {
        return;
      }

      targetCtx.save();
      targetCtx.globalAlpha = localAlpha;
      targetCtx.translate(
        transform.x + chromaOffsetX * transform.depth,
        transform.y + chromaOffsetY * transform.depth,
      );
      targetCtx.rotate(transform.rotation);
      targetCtx.scale(transform.scale, transform.scale);
      targetCtx.fillText(token.text, 0, 0);
      targetCtx.restore();
    });
  
    targetCtx.restore();
  }
  
  function drawScrollMark(targetCtx, layout) {
    const { scroll, width, height } = state;
    const p = scroll.value;
    const scale = clamp(width / 1280, 0.72, 1.08);
    const y = height * 0.82 + Math.sin(p * Math.PI * 2) * 22;
    const ringW = 86 * scale * (1 + p * 0.22);
    const ringH = 112 * scale * (1 - p * 0.08);
  
    targetCtx.save();
    targetCtx.translate(layout.centerX, y);
    targetCtx.rotate(Math.sin(p * 3.4) * 0.1);
    targetCtx.globalAlpha = 0.42;
    targetCtx.strokeStyle = "#8d3cff";
    targetCtx.lineWidth = 18 * scale;
    targetCtx.beginPath();
    targetCtx.ellipse(0, 0, ringW * 0.42, ringH * 0.42, 0, 0, Math.PI * 2);
    targetCtx.stroke();
    targetCtx.globalAlpha = 0.32;
    targetCtx.lineWidth = 15 * scale;
    targetCtx.strokeStyle = "#26e7ee";
    targetCtx.beginPath();
    targetCtx.arc(0, -ringH * 0.5, ringW * 0.31, 0.1 * Math.PI, 0.9 * Math.PI);
    targetCtx.stroke();
    targetCtx.restore();
  }
  
  function renderSource(layout) {
    const { width, height, scroll } = state;
  
    sourceCtx.clearRect(0, 0, width, height);
    sourceCtx.save();
    drawLetterScene(sourceCtx, layout, "ghost", { alpha: 0.58, shadowBlur: 5 });
    drawTitleSaucerScene(sourceCtx, layout, "ghost", { alpha: 0.58, shadowBlur: 5 });
    drawCaption(sourceCtx, layout, "ghost", { alpha: 0.5, shadowBlur: 4 });
    drawScrollMark(sourceCtx, layout);
    sourceCtx.restore();
  
    blurCtx.clearRect(0, 0, width, height);
    blurCtx.save();
    blurCtx.filter = `blur(${4 + scroll.value * 2}px)`;
    blurCtx.drawImage(sourceCanvas, 0, 0);
    blurCtx.restore();
  }
  
  function drawBackground() {
    ctx.drawImage(backgroundCanvas, 0, 0);
  }
  
  function drawNeonCube(x, y, size, rotation) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    const gradient = ctx.createLinearGradient(-size, -size, size, size);
    gradient.addColorStop(0, "#26e7ee");
    gradient.addColorStop(0.5, "#8d3cff");
    gradient.addColorStop(1, "#f34fc8");
    ctx.fillStyle = gradient;
    ctx.shadowColor = "rgba(141, 60, 255, 0.55)";
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.62);
    ctx.lineTo(size * 0.62, -size * 0.08);
    ctx.lineTo(size * 0.48, size * 0.56);
    ctx.lineTo(-size * 0.56, size * 0.42);
    ctx.lineTo(-size * 0.62, -size * 0.22);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 0.42;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  }
  
  function drawTriangle(x, y, size, rotation) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.shadowColor = "rgba(38, 231, 238, 0.58)";
    ctx.shadowBlur = 10;
    ctx.lineWidth = Math.max(7, size * 0.12);
    const gradient = ctx.createLinearGradient(-size, -size, size, size);
    gradient.addColorStop(0, "#26e7ee");
    gradient.addColorStop(0.52, "#8d3cff");
    gradient.addColorStop(1, "#f34fc8");
    ctx.strokeStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.52);
    ctx.lineTo(size * 0.52, size * 0.42);
    ctx.lineTo(-size * 0.52, size * 0.42);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }
  
  function drawRing(x, y, rx, ry, rotation) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.shadowColor = "rgba(243, 79, 200, 0.58)";
    ctx.shadowBlur = 14;
    ctx.lineWidth = Math.max(12, rx * 0.16);
    const gradient = ctx.createLinearGradient(-rx, -ry, rx, ry);
    gradient.addColorStop(0, "#276eff");
    gradient.addColorStop(0.48, "#f34fc8");
    gradient.addColorStop(1, "#ffb15f");
    ctx.strokeStyle = gradient;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  
  function drawAccentShapes() {
    const { width, height, time, scroll } = state;
    const drift = Math.sin(time * 0.7) * 8;
  
    ctx.save();
    ctx.globalAlpha = 0.62;
    drawRing(width * 0.11, height * 0.28 + drift, clamp(width * 0.055, 42, 78), clamp(width * 0.033, 26, 48), -0.55);
    drawNeonCube(width * 0.9, height * 0.26 - drift, clamp(width * 0.042, 42, 72), 0.5 + scroll.value * 0.26);
    drawTriangle(width * 0.84, height * 0.78 + drift * 0.5, clamp(width * 0.034, 32, 54), -0.42);
    drawNeonCube(width * 0.16, height * 0.8 - drift * 0.4, clamp(width * 0.03, 30, 48), -0.3);
  
    const sparkColors = ["#26e7ee", "#f34fc8", "#8d3cff", "#ffb15f"];
    for (let i = 0; i < 10; i += 1) {
      const x = ((i * 193) % 1000) / 1000 * width;
      const y = ((i * 311) % 1000) / 1000 * height;
      const r = 1.6 + (i % 4) * 0.7;
      ctx.globalAlpha = 0.36 + (i % 3) * 0.14;
      ctx.fillStyle = sparkColors[i % sparkColors.length];
      ctx.shadowColor = sparkColors[i % sparkColors.length];
      ctx.shadowBlur = 5;
      ctx.beginPath();
      ctx.arc(x, y + Math.sin(time + i) * 5, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  
  function drawTitleGlow() {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = 0.12;
    ctx.drawImage(blurCanvas, 0, 0);
    ctx.restore();
  }
  
  function drawOpenDepthField(layout) {
    const { pointer, width, height } = state;
    const radius = layout.depthRadius;
    const titleChroma = clamp(layout.fontSize * 0.055, 5, 11);
    const captionChroma = clamp(layout.captionFontSize * 0.55, 4, 7);
  
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const glow = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, radius * 1.68);
    glow.addColorStop(0, "rgba(255, 255, 255, 0.16)");
    glow.addColorStop(0.2, "rgba(38, 231, 238, 0.12)");
    glow.addColorStop(0.52, "rgba(243, 79, 200, 0.07)");
    glow.addColorStop(1, "rgba(91, 199, 255, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();

    drawLetterScene(ctx, layout, "base", {
      alpha: 1,
      fillStyle: "rgba(255, 255, 255, 0.96)",
      shadowColor: "rgba(141, 60, 255, 0.18)",
      shadowBlur: 3,
    });
    drawTitleSaucerScene(ctx, layout, "base", {
      alpha: 0.98,
      fillStyle: "rgba(255, 255, 255, 0.96)",
      shadowColor: "rgba(141, 60, 255, 0.18)",
      shadowBlur: 3,
    });
    drawCaption(ctx, layout, "base", {
      alpha: 0.9,
      fillStyle: "rgba(232, 238, 255, 0.86)",
      shadowColor: "rgba(38, 231, 238, 0.18)",
      shadowBlur: 3,
    });

    drawLetterScene(ctx, layout, "chroma", {
      alpha: 0.3,
      blendMode: "screen",
      chromaOffsetX: -titleChroma,
      chromaOffsetY: -titleChroma * 0.09,
      depthAlpha: 0.95,
      fillStyle: "#26e7ee",
      onlyDepth: true,
      shadowColor: "rgba(38, 231, 238, 0.38)",
      shadowBlur: 8,
    });
    drawTitleSaucerScene(ctx, layout, "chroma", {
      alpha: 0.3,
      blendMode: "screen",
      chromaOffsetX: -titleChroma,
      chromaOffsetY: -titleChroma * 0.09,
      depthAlpha: 0.95,
      fillStyle: "#26e7ee",
      onlyDepth: true,
      shadowColor: "rgba(38, 231, 238, 0.38)",
      shadowBlur: 8,
    });
    drawLetterScene(ctx, layout, "chroma", {
      alpha: 0.3,
      blendMode: "screen",
      chromaOffsetX: titleChroma,
      chromaOffsetY: titleChroma * 0.09,
      depthAlpha: 0.95,
      fillStyle: "#f34fc8",
      onlyDepth: true,
      shadowColor: "rgba(243, 79, 200, 0.4)",
      shadowBlur: 8,
    });
    drawTitleSaucerScene(ctx, layout, "chroma", {
      alpha: 0.3,
      blendMode: "screen",
      chromaOffsetX: titleChroma,
      chromaOffsetY: titleChroma * 0.09,
      depthAlpha: 0.95,
      fillStyle: "#f34fc8",
      onlyDepth: true,
      shadowColor: "rgba(243, 79, 200, 0.4)",
      shadowBlur: 8,
    });
    drawCaption(ctx, layout, "chroma", {
      alpha: 0.28,
      blendMode: "screen",
      chromaOffsetX: -captionChroma,
      chromaOffsetY: -captionChroma * 0.08,
      depthAlpha: 0.9,
      fillStyle: "#26e7ee",
      onlyDepth: true,
      shadowColor: "rgba(38, 231, 238, 0.34)",
      shadowBlur: 4,
    });
    drawCaption(ctx, layout, "chroma", {
      alpha: 0.28,
      blendMode: "screen",
      chromaOffsetX: captionChroma,
      chromaOffsetY: captionChroma * 0.08,
      depthAlpha: 0.9,
      fillStyle: "#f34fc8",
      onlyDepth: true,
      shadowColor: "rgba(243, 79, 200, 0.34)",
      shadowBlur: 4,
    });

    drawLetterScene(ctx, layout, "depth", {
      alpha: 0.68,
      depthAlpha: 0.8,
      fillStyle: "#ffffff",
      onlyDepth: true,
      shadowColor: "rgba(255, 255, 255, 0.34)",
      shadowBlur: 10,
    });
    drawTitleSaucerScene(ctx, layout, "depth", {
      alpha: 0.68,
      depthAlpha: 0.8,
      fillStyle: "#ffffff",
      onlyDepth: true,
      shadowColor: "rgba(255, 255, 255, 0.34)",
      shadowBlur: 10,
    });
    drawCaption(ctx, layout, "depth", {
      alpha: 0.62,
      depthAlpha: 0.8,
      fillStyle: "#ffffff",
      onlyDepth: true,
      shadowColor: "rgba(255, 255, 255, 0.28)",
      shadowBlur: 6,
    });

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const wake = ctx.createLinearGradient(pointer.x - radius * 0.72, pointer.y, pointer.x + radius * 0.72, pointer.y);
    wake.addColorStop(0, "rgba(38, 231, 238, 0)");
    wake.addColorStop(0.5, "rgba(255, 255, 255, 0.11)");
    wake.addColorStop(1, "rgba(243, 79, 200, 0)");
    ctx.fillStyle = wake;
    ctx.globalAlpha = 0.48;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }
  
  function frame(now) {
    animationFrameId = 0;

    if (disposed) {
      return;
    }
  
    if (!state.heroVisible) {
      window.__bounceVerseStatus = "paused";
      canvas.dataset.bvStatus = "paused";
      return;
    }
  
    if (now - lastFrameAt < getFrameDelay()) {
      window.__bounceVerseStatus = "throttled";
      canvas.dataset.bvStatus = "throttled";
      requestFrame();
      return;
    }
  
    lastFrameAt = now;
    state.time = now / 1000;
    state.pointer.x = lerp(state.pointer.x, state.pointer.tx, 0.16);
    state.pointer.y = lerp(state.pointer.y, state.pointer.ty, 0.16);
    state.scroll.value = lerp(state.scroll.value, state.scroll.target, 0.09);
  
    const { width, height } = state;
    const layout = layoutCache || getLayout();
  
    ctx.clearRect(0, 0, width, height);
    drawBackground();
    drawAccentShapes();
  
    renderSource(layout);
    drawTitleGlow();
    drawOpenDepthField(layout);
  
    window.__bounceVerseFrames = (window.__bounceVerseFrames || 0) + 1;
    window.__bounceVerseStatus = "running";
    canvas.dataset.bvFrames = String(window.__bounceVerseFrames);
    canvas.dataset.bvStatus = "running";
    requestFrame(false);
  }
  
  function scheduleFrame(callback) {
    return scheduleManagedTimeout(() => callback(Date.now()), getFrameDelay());
  }
  
  function cancelScheduledFrame(id) {
    cancelManagedTimeout(id);
  }
  
  function requestFrame(reportScheduled = true) {
    if (!disposed && !animationFrameId && state.heroVisible) {
      animationFrameId = scheduleFrame(frame);
      if (reportScheduled) {
        window.__bounceVerseStatus = "scheduled";
        canvas.dataset.bvStatus = "scheduled";
      }
    }
  }
  
  function setPointer(clientX, clientY) {
    const rect = heroSection.getBoundingClientRect();
    const scale = state.renderScale || 1;
  
    state.pointer.active = true;
    state.pointer.tx = clamp((clientX - rect.left) * scale, 0, state.width);
    state.pointer.ty = clamp((clientY - rect.top) * scale, 0, state.height);
    markInteraction();
  }
  
  addManagedListener(window, "resize", resize);
  
  addManagedListener(window, "pointermove", (event) => {
    setPointer(event.clientX, event.clientY);
  });
  
  addManagedListener(window, "pointerleave", () => {
    state.pointer.active = false;
    state.pointer.tx = state.width * 0.5;
    state.pointer.ty = state.height * 0.52;
  });
  
  addManagedListener(
    window,
    "wheel",
    (event) => {
      if (!aboutSection) return;
      markInteraction();
  
      const now = Date.now();
      const isAtHeroStart = window.scrollY < 48;
  
      if (event.deltaY <= 0 || (!isAtHeroStart && !isHeroSnapping)) {
        return;
      }
  
      event.preventDefault();
  
      if (isHeroSnapping || now - heroWheelSnapAt <= 900) {
        return;
      }
  
      isHeroSnapping = true;
      heroWheelSnapAt = now;
      aboutSection.scrollIntoView({ behavior: "smooth", block: "start" });
  
      scheduleManagedTimeout(() => {
        isHeroSnapping = false;
      }, 950);
    },
    { passive: false },
  );
  
  addManagedListener(
    window,
    "scroll",
    () => {
      state.scroll.target = clamp(0.06 + (window.scrollY / Math.max(state.viewHeight, 1)) * 0.62, -0.18, 1.18);
      markInteraction();
    },
    { passive: true },
  );
  
  addManagedListener(
    window,
    "touchstart",
    (event) => {
      const touch = event.touches[0];
      if (!touch) return;
      const rect = heroSection.getBoundingClientRect();
      state.touchY = touch.clientY;
      touchIsInsideHero = touch.clientY >= rect.top && touch.clientY <= rect.bottom;
      setPointer(touch.clientX, touch.clientY);
    },
    { passive: true },
  );
  
  addManagedListener(
    window,
    "touchmove",
    (event) => {
      const touch = event.touches[0];
      if (!touch) return;
      const delta = state.touchY - touch.clientY;
      state.touchY = touch.clientY;
      if (touchIsInsideHero) {
        state.scroll.target = clamp(state.scroll.target + delta * 0.002, -0.18, 1.18);
      }
      setPointer(touch.clientX, touch.clientY);
    },
    { passive: true },
  );
  
  addManagedListener(resetButton, "click", () => {
    state.scroll.target = 0.06;
    state.pointer.tx = state.width * 0.5;
    state.pointer.ty = state.height * 0.52;
    markInteraction();
  });
  
  addManagedListener(fullscreenButton, "click", async () => {
    if (!document.fullscreenElement) {
      await heroSection.requestFullscreen();
      return;
    }
  
    await document.exitFullscreen();
  });
  
  
  if ("IntersectionObserver" in window) {
    heroObserver = new IntersectionObserver(
      ([entry]) => {
        state.heroVisible = Boolean(entry && entry.isIntersecting);
  
        if (state.heroVisible) {
          requestFrame();
          return;
        }
  
        if (animationFrameId) {
          cancelScheduledFrame(animationFrameId);
          animationFrameId = 0;
        }
  
        window.__bounceVerseStatus = "paused";
        canvas.dataset.bvStatus = "paused";
      },
      { rootMargin: "160px 0px", threshold: 0 },
    );
  
    heroObserver.observe(heroSection);
  }
  
  addManagedListener(document, "visibilitychange", requestFrame);
  
  resize();
  requestFrame();

  return function cleanupHeroCanvas() {
    disposed = true;

    if (animationFrameId) {
      cancelScheduledFrame(animationFrameId);
      animationFrameId = 0;
    }

    if (heroObserver) {
      heroObserver.disconnect();
      heroObserver = null;
    }

    cleanupTasks.splice(0).forEach((cleanupTask) => cleanupTask());
    scheduledTimeouts.forEach((id) => window.clearTimeout(id));
    scheduledTimeouts.clear();
  };
}
