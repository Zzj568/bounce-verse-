(() => {
  const canvas = document.getElementById("effect-canvas");
  const ctx = canvas.getContext("2d", { alpha: false });
  const heroSection = document.getElementById("home");
  const resetButton = document.getElementById("reset-button");
  const fullscreenButton = document.getElementById("fullscreen-button");
  const contactForm = document.getElementById("contact-form");
  const formStatus = document.getElementById("form-status");
  const aboutSection = document.getElementById("about");
  const authDialog = document.getElementById("auth-dialog");
  const authTitle = document.getElementById("auth-title");
  const authForm = document.getElementById("auth-form");
  const authSubmit = document.getElementById("auth-submit");
  const authSwitch = document.getElementById("auth-switch");
  const authClose = document.getElementById("auth-close");
  const authNameField = document.querySelector(".auth-name-field");
  const authPassword = document.getElementById("auth-password");

  const sourceCanvas = document.createElement("canvas");
  const sourceCtx = sourceCanvas.getContext("2d");
  const blurCanvas = document.createElement("canvas");
  const blurCtx = blurCanvas.getContext("2d");
  const dotCanvas = document.createElement("canvas");
  const dotCtx = dotCanvas.getContext("2d");
  const halftoneCanvas = document.createElement("canvas");
  const halftoneCtx = halftoneCanvas.getContext("2d");
  const backgroundCanvas = document.createElement("canvas");
  const backgroundCtx = backgroundCanvas.getContext("2d");
  const measureCanvas = document.createElement("canvas");
  const measureCtx = measureCanvas.getContext("2d");

  const word = "bounce verse";
  const letters = word.split("");
  const caption =
    "UK creator economy platform for creators, brands, services and social commerce growth.";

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

  window.__bounceVerseFrames = 0;
  window.__bounceVerseStatus = "initializing";
  canvas.dataset.bvFrames = "0";
  canvas.dataset.bvStatus = "initializing";

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const lerp = (a, b, t) => a + (b - a) * t;
  const getFrameDelay = () => (Date.now() - state.lastInteraction > 1400 ? Math.max(targetFrameMs, 84) : targetFrameMs);

  function markInteraction() {
    state.lastInteraction = Date.now();
    requestFrame();
  }

  function resize() {
    const heroRect = heroSection.getBoundingClientRect();
    const viewWidth = Math.max(320, Math.round(heroRect.width || window.innerWidth));
    const viewHeight = Math.max(480, Math.round(window.innerHeight));
    const renderScale = viewWidth >= 1200 || viewHeight >= 900 ? 0.68 : viewWidth >= 760 ? 0.78 : 0.9;
    const width = Math.round(viewWidth * renderScale);
    const height = Math.round(viewHeight * renderScale);
    const dpr = 1;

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

    [sourceCanvas, blurCanvas, dotCanvas, halftoneCanvas, backgroundCanvas].forEach((item) => {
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
    buildDotPattern();
    buildBackgroundLayer();
    requestFrame();
  }

  function buildDotPattern() {
    const { width, height } = state;
    const step = width < 640 ? 3.5 : 4;
    const radius = width < 640 ? 0.82 : 0.94;

    dotCtx.clearRect(0, 0, width, height);
    const gradient = dotCtx.createLinearGradient(width * 0.12, 0, width * 0.88, height);
    gradient.addColorStop(0, "rgba(63, 140, 255, 0.92)");
    gradient.addColorStop(0.36, "rgba(141, 60, 255, 0.94)");
    gradient.addColorStop(0.68, "rgba(243, 79, 200, 0.94)");
    gradient.addColorStop(1, "rgba(38, 231, 238, 0.88)");
    dotCtx.fillStyle = gradient;

    for (let y = -step; y < height + step; y += step) {
      for (let x = -step; x < width + step; x += step) {
        const wave = Math.sin(x * 0.037 + y * 0.021) * 0.35;
        dotCtx.beginPath();
        dotCtx.arc(x + wave, y - wave, radius, 0, Math.PI * 2);
        dotCtx.fill();
      }
    }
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
    const fontSize = clamp(width * (mobile ? 0.15 : 0.118), 72, 158);
    const baseY = height * (mobile ? 0.56 : 0.55);
    const centerX = width * 0.5;
    const font = `900 ${fontSize}px Arial, Helvetica, sans-serif`;
    const captionFont = `650 ${clamp(fontSize * 0.078, 10, 14)}px Arial, Helvetica, sans-serif`;
    const spacing = -fontSize * 0.055;

    measureCtx.font = font;
    const metrics = letters.map((letter) => measureCtx.measureText(letter).width);
    const totalWidth = metrics.reduce((sum, item) => sum + item, 0) + spacing * (letters.length - 1);

    let cursor = centerX - totalWidth * 0.5;
    const positions = metrics.map((letterWidth, index) => {
      const x = cursor + letterWidth * 0.5;
      cursor += letterWidth + spacing;
      return { x, width: letterWidth, index };
    });

    return {
      font,
      captionFont,
      fontSize,
      baseY,
      centerX,
      positions,
      wordWidth: totalWidth,
      captionY: baseY + fontSize * 0.34,
      captionWidth: clamp(width * 0.48, 280, 680),
      lensRadius: clamp(width * 0.126, mobile ? 76 : 105, 162),
    };
  }

  function transformLetter(position, layout, mode) {
    const { pointer, scroll, width } = state;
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

    const dx = baseX - pointer.x;
    const dy = baseY - pointer.y;
    const distance = Math.hypot(dx, dy);
    const lens = layout.lensRadius;
    const influence = clamp(1 - (distance - lens * 0.26) / (lens * 2.05), 0, 1);
    const safeDistance = Math.max(distance, 1);
    const push = influence * layout.fontSize * (mode === "ghost" ? 0.19 : 0.105);
    const scrollScatter = p * layout.fontSize * 0.18;
    const localDrift = Math.sin(state.time * 0.95 + index * 1.72) * 0.012;

    const x =
      baseX +
      (dx / safeDistance) * push +
      Math.sin(index * 1.3 + p * 3.2) * scrollScatter * 0.34;
    const y =
      baseY +
      (dy / safeDistance) * push * 0.68 -
      Math.cos(index * 0.92 + p * 2.6) * scrollScatter * 0.44;
    const rotation =
      norm * (0.035 + p * 0.46) +
      Math.sin(index * 0.81 + p * 3.4) * p * 0.15 +
      influence * norm * (mode === "ghost" ? 0.32 : 0.18) +
      localDrift;
    const scale = 1 + p * 0.045 + influence * (mode === "ghost" ? 0.072 : 0.024);

    return { x, y, rotation, scale };
  }

  function drawLetterScene(targetCtx, layout, mode) {
    targetCtx.save();
    targetCtx.font = layout.font;
    targetCtx.textBaseline = "alphabetic";
    targetCtx.textAlign = "center";
    targetCtx.fillStyle = mode === "sharp" ? "#ffffff" : "#f1f5ff";
    targetCtx.shadowColor = mode === "sharp" ? "rgba(64, 229, 255, 0.36)" : "rgba(141, 60, 255, 0.42)";
    targetCtx.shadowBlur = mode === "sharp" ? 10 : 5;

    letters.forEach((letter, index) => {
      const position = layout.positions[index];
      const transform = transformLetter(position, layout, mode);

      targetCtx.save();
      targetCtx.translate(transform.x, transform.y);
      targetCtx.rotate(transform.rotation);
      targetCtx.scale(transform.scale, transform.scale);
      targetCtx.fillText(letter, 0, 0);
      targetCtx.restore();
    });

    targetCtx.restore();
  }

  function drawCaption(targetCtx, layout, alpha = 1) {
    const { width } = state;
    const lines =
      width < 640
        ? [
            "A digital design studio, characterized by Scandinavian design,",
            "commerce, social media and branding services.",
          ]
        : [caption];

    targetCtx.save();
    targetCtx.font = layout.captionFont;
    targetCtx.textBaseline = "middle";
    targetCtx.textAlign = "center";
    targetCtx.fillStyle = `rgba(226, 235, 255, ${alpha})`;
    targetCtx.shadowColor = "rgba(243, 79, 200, 0.26)";
    targetCtx.shadowBlur = 5;

    lines.forEach((line, index) => {
      const y = layout.captionY + (index - (lines.length - 1) / 2) * 16;
      targetCtx.fillText(line, layout.centerX, y, layout.captionWidth);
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
    drawLetterScene(sourceCtx, layout, "ghost");
    drawCaption(sourceCtx, layout, 0.7);
    drawScrollMark(sourceCtx, layout);
    sourceCtx.restore();

    blurCtx.clearRect(0, 0, width, height);
    blurCtx.save();
    blurCtx.filter = `blur(${7 + scroll.value * 4}px)`;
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

  function drawHalftone() {
    const { width, height } = state;

    halftoneCtx.clearRect(0, 0, width, height);
    halftoneCtx.save();
    halftoneCtx.globalAlpha = 0.96;
    halftoneCtx.drawImage(dotCanvas, 0, 0);
    halftoneCtx.globalCompositeOperation = "destination-in";
    halftoneCtx.drawImage(blurCanvas, 0, 0);
    halftoneCtx.restore();

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = 0.22;
    ctx.drawImage(blurCanvas, 0, 0);
    ctx.globalAlpha = 0.9;
    ctx.drawImage(halftoneCanvas, 0, 0);
    ctx.restore();
  }

  function drawLens(layout) {
    const { pointer, width, height } = state;
    const radius = layout.lensRadius;
    const feather = radius * 1.06;

    ctx.save();
    const glow = ctx.createRadialGradient(pointer.x, pointer.y, radius * 0.7, pointer.x, pointer.y, feather);
    glow.addColorStop(0, "rgba(255, 255, 255, 0.34)");
    glow.addColorStop(0.72, "rgba(91, 199, 255, 0.16)");
    glow.addColorStop(1, "rgba(91, 199, 255, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(pointer.x, pointer.y, feather, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(pointer.x, pointer.y, radius, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = "rgba(4, 7, 19, 0.72)";
    ctx.fillRect(0, 0, width, height);
    ctx.save();
    const lensFill = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, radius);
    lensFill.addColorStop(0, "rgba(255, 255, 255, 0.1)");
    lensFill.addColorStop(0.58, "rgba(63, 140, 255, 0.12)");
    lensFill.addColorStop(1, "rgba(141, 60, 255, 0.2)");
    ctx.fillStyle = lensFill;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
    drawLetterScene(ctx, layout, "sharp");
    drawCaption(ctx, layout, 0.94);
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.arc(pointer.x, pointer.y, radius, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(128, 229, 255, 0.24)";
    ctx.lineWidth = 1.4;
    ctx.shadowColor = "rgba(73, 222, 255, 0.42)";
    ctx.shadowBlur = 16;
    ctx.stroke();
    ctx.restore();
  }

  function frame(now) {
    animationFrameId = 0;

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
    drawHalftone();
    drawLens(layout);

    window.__bounceVerseFrames = (window.__bounceVerseFrames || 0) + 1;
    window.__bounceVerseStatus = "running";
    canvas.dataset.bvFrames = String(window.__bounceVerseFrames);
    canvas.dataset.bvStatus = "running";
    requestFrame();
  }

  function scheduleFrame(callback) {
    return window.setTimeout(() => callback(Date.now()), getFrameDelay());
  }

  function cancelScheduledFrame(id) {
    window.clearTimeout(id);
  }

  function requestFrame() {
    if (!animationFrameId && state.heroVisible) {
      animationFrameId = scheduleFrame(frame);
      window.__bounceVerseStatus = "scheduled";
      canvas.dataset.bvStatus = "scheduled";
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

  function setAuthMode(mode) {
    const isRegister = mode === "register";
    authTitle.textContent = isRegister ? "Create account" : "Log in";
    authSubmit.textContent = isRegister ? "Create account" : "Continue";
    authSwitch.textContent = isRegister ? "Use existing account" : "Create account";
    authSwitch.dataset.authMode = isRegister ? "login" : "register";
    authNameField.hidden = !isRegister;
    authPassword.autocomplete = isRegister ? "new-password" : "current-password";
  }

  function openAuthDialog(mode) {
    setAuthMode(mode);

    if (typeof authDialog.showModal === "function") {
      authDialog.showModal();
      return;
    }

    authDialog.setAttribute("open", "");
  }

  document.querySelectorAll("[data-auth-mode]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      openAuthDialog(link.dataset.authMode);
    });
  });

  authSwitch.addEventListener("click", () => {
    setAuthMode(authSwitch.dataset.authMode);
  });

  authClose.addEventListener("click", () => {
    authDialog.close();
  });

  authDialog.addEventListener("click", (event) => {
    if (event.target === authDialog) {
      authDialog.close();
    }
  });

  authForm.addEventListener("submit", (event) => {
    event.preventDefault();
    authDialog.close();
  });

  window.addEventListener("resize", resize);

  window.addEventListener("pointermove", (event) => {
    setPointer(event.clientX, event.clientY);
  });

  window.addEventListener("pointerleave", () => {
    state.pointer.active = false;
    state.pointer.tx = state.width * 0.5;
    state.pointer.ty = state.height * 0.52;
  });

  window.addEventListener(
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

      window.setTimeout(() => {
        isHeroSnapping = false;
      }, 950);
    },
    { passive: false },
  );

  window.addEventListener(
    "scroll",
    () => {
      state.scroll.target = clamp(0.06 + (window.scrollY / Math.max(state.viewHeight, 1)) * 0.62, -0.18, 1.18);
      markInteraction();
    },
    { passive: true },
  );

  window.addEventListener(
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

  window.addEventListener(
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

  resetButton.addEventListener("click", () => {
    state.scroll.target = 0.06;
    state.pointer.tx = state.width * 0.5;
    state.pointer.ty = state.height * 0.52;
    markInteraction();
  });

  fullscreenButton.addEventListener("click", async () => {
    if (!document.fullscreenElement) {
      await heroSection.requestFullscreen();
      return;
    }

    await document.exitFullscreen();
  });

  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    formStatus.textContent = "Thanks. BounceVerse will get back to you soon.";
    contactForm.reset();
  });

  if ("IntersectionObserver" in window) {
    const heroObserver = new IntersectionObserver(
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

  document.addEventListener("visibilitychange", requestFrame);

  resize();
  requestFrame();
})();
