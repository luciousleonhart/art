(function () {
  "use strict";

  const cfg = window.CONFESSION_CONFIG || {};
  const STORAGE_KEY = cfg.storageKey || "fourtyia_our_day_one_v2";
  const pbDefaults = cfg.photoboxDefaults || {};

  // =========================================================================
  // DOM REFERENCES
  // =========================================================================
  const screens = {
    envelope: document.getElementById("screen-envelope"),
    letter: document.getElementById("screen-letter"),
    celebration: document.getElementById("screen-celebration"),
  };

  const progressBar = document.getElementById("story-progress");
  const progressDots = Array.from(document.querySelectorAll(".progress-dot"));
  const soundToggle = document.getElementById("sound-toggle");
  const soundLabel = soundToggle.querySelector(".sound-label");

  const envelopeEl = document.getElementById("envelope");
  const openSealBtn = document.getElementById("open-seal-btn");
  const envelopeHint = document.getElementById("envelope-hint");

  const letterChapter = document.getElementById("letter-chapter");
  const beat1 = document.getElementById("beat-1");
  const beat2 = document.getElementById("beat-2");
  const beat3 = document.getElementById("beat-3");
  const beat4 = document.getElementById("beat-4");
  const interact1 = document.getElementById("interact-1");
  const interact2 = document.getElementById("interact-2");
  const interact3 = document.getElementById("interact-3");

  const ribbonInput = document.getElementById("ribbon-input");
  const ribbonFill = document.getElementById("ribbon-fill");
  const ribbonLabel = document.getElementById("ribbon-label");
  const tapStep1Btn = document.getElementById("tap-step-1");

  const holdSilenceBtn = document.getElementById("hold-silence-btn");
  const holdRingProgress = document.getElementById("hold-ring-progress");
  const holdBtnText = document.getElementById("hold-btn-text");

  const revealQuestionBtn = document.getElementById("reveal-question-btn");
  const btnYes = document.getElementById("btn-yes");
  const btnSure = document.getElementById("btn-sure");

  const celebrationAnswerNote = document.getElementById(
    "celebration-answer-note"
  );
  const keepsakeCouple = document.getElementById("keepsake-couple");
  const celebrateBurstBtn = document.getElementById("celebrate-burst-btn");
  const officialDateText = document.getElementById("official-date-text");
  const officialTimeText = document.getElementById("official-time-text");
  const cntDays = document.getElementById("cnt-days");
  const cntHours = document.getElementById("cnt-hours");
  const cntMins = document.getElementById("cnt-mins");
  const cntSecs = document.getElementById("cnt-secs");

  const dateChipsContainer = document.getElementById("date-chips");
  const keepsakeSelectedDate = document.getElementById(
    "keepsake-selected-date"
  );
  const keepsakeDateIdeaLabel = document.getElementById(
    "keepsake-date-idea-label"
  );

  // Photobox Studio Elements
  const photoboxTitleEl = document.getElementById("photobox-title");
  const photostripCanvas = document.getElementById("photostrip-canvas");
  const stripCtx = photostripCanvas.getContext("2d");
  const stripHotspots = document.getElementById("strip-hotspots");
  const slotPillsEl = document.getElementById("slot-pills");
  const autoShootBtn = document.getElementById("auto-shoot-btn");
  const downloadStripBtn = document.getElementById("download-strip-btn");

  const layoutPills = document.getElementById("layout-pills");
  const themePills = document.getElementById("theme-pills");
  const filterPills = document.getElementById("filter-pills");
  const stickerPills = document.getElementById("sticker-pills");
  const stripTitleInput = document.getElementById("strip-title-input");
  const stripCaptionInput = document.getElementById("strip-caption-input");
  const toggleShowDate = document.getElementById("toggle-show-date");
  const toggleShowWish = document.getElementById("toggle-show-wish");

  const nativeCameraInput = document.getElementById("native-camera-input");
  const photoFileInput = document.getElementById("photo-file-input");

  // Slot Action Sheet
  const slotSheetModal = document.getElementById("slot-sheet-modal");
  const slotSheetTitle = document.getElementById("slot-sheet-title");
  const closeSlotSheetBtn = document.getElementById("close-slot-sheet-btn");
  const slotSnapBtn = document.getElementById("slot-snap-btn");
  const slotGalleryBtn = document.getElementById("slot-gallery-btn");
  const slotSwapBtn = document.getElementById("slot-swap-btn");
  const slotRemoveBtn = document.getElementById("slot-remove-btn");

  // Camera Booth Modal
  const cameraModal = document.getElementById("camera-modal");
  const cameraStatusText = document.getElementById("camera-status-text");
  const closeCameraBtn = document.getElementById("close-camera-btn");
  const cameraVideo = document.getElementById("camera-video");
  const cameraOverlayLayer = document.getElementById("camera-overlay-layer");
  const cameraFlash = document.getElementById("camera-flash");
  const cameraCountdown = document.getElementById("camera-countdown");
  const cameraPoseBanner = document.getElementById("camera-pose-banner");
  const camOverlayPills = document.getElementById("cam-overlay-pills");
  const flipCameraBtn = document.getElementById("flip-camera-btn");
  const shutterBtn = document.getElementById("shutter-btn");
  const timerShutterBtn = document.getElementById("timer-shutter-btn");
  const cameraNativeFallbackBtn = document.getElementById(
    "camera-native-fallback-btn"
  );

  const whatsappBtn = document.getElementById("whatsapp-btn");
  const copyReplyBtn = document.getElementById("copy-reply-btn");
  const psToggleBtn = document.getElementById("ps-toggle-btn");
  const psContent = document.getElementById("ps-content");
  const psNoteText = document.getElementById("ps-note-text");
  const rereadBtn = document.getElementById("reread-btn");
  const resetDemoBtn = document.getElementById("reset-demo-btn");
  const toastEl = document.getElementById("toast");

  // =========================================================================
  // GLOBAL STATE
  // =========================================================================
  let counterTimer = null;
  let toastTimer = null;
  let currentRecord = null;
  let activeSlotIndex = 0;
  let cameraOverlayType = "none";
  let cameraStream = null;
  let cameraFacing = "user";
  let countdownTimerId = null;
  let autoShootQueue = [];
  let autoShootTotal = 0;
  let isAutoShooting = false;
  let ambientShowerTimer = null;

  // Cached Image objects for fast synchronous 1080x1920 redraws
  const slotImageCache = {};

  const reducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // =========================================================================
  // HAPPY FROG POND AUDIO ENGINE (Web Audio API — zero external audio)
  // =========================================================================
  const soundEngine = {
    ctx: null,
    enabled: false,
    loopId: null,
    chordIndex: 0,
    chords: [
      [261.63, 329.63, 392.0, 523.25], // C major bright
      [293.66, 369.99, 440.0, 587.33], // D
      [329.63, 392.0, 493.88, 659.25], // Em
      [349.23, 440.0, 523.25, 698.46], // F
    ],

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume();
      }
      return this.ctx;
    },

    playNote(freq, delaySec, durationSec, volume, type) {
      const ctx = this.ensureContext();
      if (!ctx || !this.enabled) return;

      const start = ctx.currentTime + (delaySec || 0);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume || 0.032, start + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + durationSec + 0.04);
    },

    playRibbitPop() {
      const ctx = this.ensureContext();
      if (!ctx || !this.enabled) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.08);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.14);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.045, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.18);
    },

    playShutter() {
      const ctx = this.ensureContext();
      if (!ctx || !this.enabled) return;
      this.playNote(920, 0, 0.07, 0.04, "square");
      this.playNote(620, 0.05, 0.09, 0.03, "triangle");
    },

    playChord(notes, spread, volume) {
      notes.forEach((freq, idx) => {
        this.playNote(freq, idx * (spread || 0.08), 1.6, volume || 0.022);
      });
    },

    playCelebration() {
      if (!this.enabled) return;
      [392.0, 493.88, 587.33, 783.99, 659.25, 783.99].forEach((f, i) => {
        this.playNote(f, i * 0.085, 1.8, 0.034, "triangle");
      });
    },

    startLoop() {
      if (this.loopId) return;
      this.playChord(this.chords[this.chordIndex], 0.14, 0.018);
      this.loopId = window.setInterval(() => {
        if (!this.enabled) return;
        this.chordIndex = (this.chordIndex + 1) % this.chords.length;
        this.playChord(this.chords[this.chordIndex], 0.15, 0.016);
      }, 3400);
    },

    stopLoop() {
      if (this.loopId) {
        clearInterval(this.loopId);
        this.loopId = null;
      }
    },

    toggle() {
      this.enabled = !this.enabled;
      soundToggle.setAttribute("aria-pressed", String(this.enabled));
      soundLabel.textContent = this.enabled ? "Sound on" : "Sound off";
      if (this.enabled) {
        this.ensureContext();
        this.playRibbitPop();
        this.startLoop();
      } else {
        this.stopLoop();
      }
    },
  };

  // =========================================================================
  // AMBIENT CARTOON POND CANVAS (CLOVERS, BUBBLES, HEARTS, STARS, RIPPLES)
  // =========================================================================
  const ambientCanvas = document.getElementById("ambient-canvas");
  const ctx2d = ambientCanvas.getContext("2d");
  const ambientParticles = [];
  const confetti = [];
  const ripples = [];

  const POND_PALETTE = [
    "#59BE74",
    "#8CE28B",
    "#FFE066",
    "#FF94A8",
    "#7FE0D0",
    "#FFFFFF",
  ];

  function resizeAmbientCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ambientCanvas.width = window.innerWidth * dpr;
    ambientCanvas.height = window.innerHeight * dpr;
    ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initAmbientParticles() {
    ambientParticles.length = 0;
    const isMobile = window.innerWidth < 600;
    const count = reducedMotion ? 10 : isMobile ? 30 : 46;
    const kinds = ["bubble", "leaf", "heart", "star", "leaf"];
    const colors = ["#72D389", "#55BA71", "#FF94A8", "#FFE066", "#7FDCD0"];

    for (let i = 0; i < count; i++) {
      const kind = kinds[i % kinds.length];
      ambientParticles.push({
        kind,
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        size:
          kind === "bubble"
            ? 5 + Math.random() * 8
            : kind === "leaf"
            ? 6 + Math.random() * 5
            : 5 + Math.random() * 4.5,
        vy:
          kind === "leaf"
            ? 0.35 + Math.random() * 0.5
            : -0.22 - Math.random() * 0.42,
        vx: (Math.random() - 0.5) * 0.32,
        phase: Math.random() * Math.PI * 2,
        speed: 0.015 + Math.random() * 0.02,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.025,
        alpha: kind === "bubble" ? 0.42 : 0.48 + Math.random() * 0.25,
        color: colors[i % colors.length],
      });
    }
  }

  function addRipple(x, y, color) {
    if (reducedMotion) return;
    ripples.push({
      x,
      y,
      r: 10,
      maxR: Math.min(window.innerWidth, 400) * 0.46,
      alpha: 0.65,
      color: color || "rgba(89, 190, 116, ",
    });
  }

  function burstConfetti(ox, oy, amount, big) {
    if (reducedMotion) return;
    const kinds = ["heart", "star", "leaf", "bubble", "rect"];
    for (let i = 0; i < amount; i++) {
      const angle = big
        ? -Math.PI / 2 + (Math.random() - 0.5) * 2.4
        : Math.random() * Math.PI * 2;
      const spd = big ? 4 + Math.random() * 8.5 : 1.8 + Math.random() * 4.4;
      confetti.push({
        kind: kinds[Math.floor(Math.random() * kinds.length)],
        x: ox,
        y: oy,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - (big ? 2.2 : 0.6),
        gravity: big ? 0.11 : 0.045,
        drag: 0.982,
        size: big ? 6.5 + Math.random() * 6 : 4 + Math.random() * 4,
        color: POND_PALETTE[Math.floor(Math.random() * POND_PALETTE.length)],
        alpha: 1,
        decay: big ? 0.0075 : 0.018,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.18,
      });
    }
  }

  function drawCuteLeaf(ctx, x, y, s, rot, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.quadraticCurveTo(s, -s * 0.3, s * 0.7, s * 0.6);
    ctx.quadraticCurveTo(0, s * 1.1, 0, s);
    ctx.quadraticCurveTo(-s, s * 0.3, 0, -s);
    ctx.fill();
    ctx.restore();
  }

  function drawCuteHeart(ctx, x, y, s, rot, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.fillStyle = color;
    ctx.beginPath();
    const k = s * 0.62;
    ctx.moveTo(0, k * 0.35);
    ctx.bezierCurveTo(-k, -k * 0.45, -k * 1.15, k * 0.72, 0, k * 1.3);
    ctx.bezierCurveTo(k * 1.15, k * 0.72, k, -k * 0.45, 0, k * 0.35);
    ctx.fill();
    ctx.restore();
  }

  function drawCuteStar(ctx, x, y, s, rot, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const b = a + Math.PI / 4;
      const ox = Math.cos(a) * s;
      const oy = Math.sin(a) * s;
      const ix = Math.cos(b) * s * 0.32;
      const iy = Math.sin(b) * s * 0.32;
      if (i === 0) ctx.moveTo(ox, oy);
      else ctx.lineTo(ox, oy);
      ctx.lineTo(ix, iy);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawBubble(ctx, x, y, r, alpha) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.strokeStyle = "#59BE74";
    ctx.fillStyle = "rgba(255, 255, 255, 0.52)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(x - r * 0.32, y - r * 0.32, r * 0.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function renderAmbientLoop() {
    ctx2d.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (let i = 0; i < ambientParticles.length; i++) {
      const p = ambientParticles[i];
      p.phase += p.speed;
      p.x += p.vx + Math.sin(p.phase) * 0.42;
      p.y += p.vy;
      p.rot += p.vRot;

      if (p.vy > 0 && p.y > window.innerHeight + 24) {
        p.y = -24;
        p.x = Math.random() * window.innerWidth;
      } else if (p.vy < 0 && p.y < -24) {
        p.y = window.innerHeight + 24;
        p.x = Math.random() * window.innerWidth;
      }
      if (p.x < -24) p.x = window.innerWidth + 24;
      if (p.x > window.innerWidth + 24) p.x = -24;

      if (p.kind === "bubble") drawBubble(ctx2d, p.x, p.y, p.size, p.alpha);
      else if (p.kind === "leaf")
        drawCuteLeaf(ctx2d, p.x, p.y, p.size, p.rot, p.color, p.alpha);
      else if (p.kind === "heart")
        drawCuteHeart(ctx2d, p.x, p.y, p.size, Math.sin(p.phase) * 0.2, p.color, p.alpha);
      else {
        const tw = p.alpha * (0.45 + 0.55 * Math.sin(p.phase * 2));
        drawCuteStar(ctx2d, p.x, p.y, p.size, p.rot, p.color, tw);
      }
    }

    for (let i = ripples.length - 1; i >= 0; i--) {
      const r = ripples[i];
      r.r += 7;
      r.alpha *= 0.92;
      if (r.alpha < 0.03 || r.r > r.maxR) {
        ripples.splice(i, 1);
        continue;
      }
      ctx2d.beginPath();
      ctx2d.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx2d.strokeStyle = `${r.color}${r.alpha})`;
      ctx2d.lineWidth = 3;
      ctx2d.stroke();
    }

    for (let i = confetti.length - 1; i >= 0; i--) {
      const c = confetti[i];
      c.vx *= c.drag;
      c.vy = c.vy * c.drag + c.gravity;
      c.x += c.vx;
      c.y += c.vy;
      c.rot += c.vRot;
      c.alpha -= c.decay;

      if (c.alpha <= 0 || c.y > window.innerHeight + 40) {
        confetti.splice(i, 1);
        continue;
      }

      if (c.kind === "heart")
        drawCuteHeart(ctx2d, c.x, c.y, c.size, c.rot, c.color, c.alpha);
      else if (c.kind === "star")
        drawCuteStar(ctx2d, c.x, c.y, c.size, c.rot, c.color, c.alpha);
      else if (c.kind === "leaf")
        drawCuteLeaf(ctx2d, c.x, c.y, c.size, c.rot, c.color, c.alpha);
      else if (c.kind === "bubble")
        drawBubble(ctx2d, c.x, c.y, c.size * 0.7, c.alpha);
      else {
        ctx2d.save();
        ctx2d.translate(c.x, c.y);
        ctx2d.rotate(c.rot);
        ctx2d.globalAlpha = Math.max(0, c.alpha);
        ctx2d.fillStyle = c.color;
        ctx2d.fillRect(-c.size / 2, -c.size / 3, c.size, c.size * 0.65);
        ctx2d.restore();
      }
    }

    requestAnimationFrame(renderAmbientLoop);
  }

  function startCelebrationShower() {
    if (reducedMotion || ambientShowerTimer) return;
    ambientShowerTimer = window.setInterval(() => {
      if (screens.celebration.hidden) return;
      const sx =
        Math.random() > 0.5
          ? window.innerWidth * 0.14
          : window.innerWidth * 0.86;
      burstConfetti(sx, window.innerHeight * 0.14, 10, true);
    }, 4200);
  }

  // Playful pond tap sparkle anywhere
  document.addEventListener("pointerdown", (e) => {
    if (reducedMotion || !cameraModal.hidden || !slotSheetModal.hidden) return;
    if (e.target.closest("input, textarea, select")) return;
    burstConfetti(e.clientX, e.clientY, 5, false);
  });

  // =========================================================================
  // HELPERS & LOCAL STORAGE
  // =========================================================================
  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add("visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("visible");
    }, 2600);
  }

  function showScreen(name) {
    Object.keys(screens).forEach((key) => {
      const el = screens[key];
      if (key === name) {
        el.hidden = false;
        requestAnimationFrame(() => el.classList.add("active"));
      } else {
        el.classList.remove("active");
        el.hidden = true;
      }
    });
    progressBar.hidden = name !== "letter";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function updateProgress(step) {
    const chapters = ["Lily Pad I", "Lily Pad II", "Lily Pad III", "For You"];
    letterChapter.textContent = chapters[step - 1] || "For You";
    progressDots.forEach((dot, idx) => {
      dot.classList.remove("active", "done");
      if (idx + 1 < step) dot.classList.add("done");
      if (idx + 1 === step) dot.classList.add("active");
    });
  }

  function loadSavedState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return normalizeRecord(parsed);
    } catch {
      return null;
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch {
      return false;
    }
  }

  function clearSavedState() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }

  function formatOfficialDate(dateObj) {
    return dateObj.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  }

  function formatWeekdayTime(dateObj) {
    const weekday = dateObj.toLocaleDateString("en-US", { weekday: "long" });
    const time = dateObj.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    return `${weekday} · ${time}`;
  }

  function getCoupleLine() {
    const recipient = cfg.recipientName || "Fourtyia Arteuary";
    const sender = (cfg.senderName || "").trim();
    return sender ? `${recipient} & ${sender}` : `${recipient} ♥`;
  }

  function getShortStripTitle() {
    const first = (cfg.recipientName || "Fourtyia").split(" ")[0];
    const sender = (cfg.senderName || "").trim();
    return sender ? `${first} & ${sender}` : `${first} ♥`;
  }

  function normalizeRecord(rec) {
    if (!rec) return null;
    const strip = rec.photostrip || {};
    return {
      acceptedAt: rec.acceptedAt || new Date().toISOString(),
      choice: rec.choice || "Yes",
      dateIdea: rec.dateIdea || "",
      photos: Array.isArray(rec.photos)
        ? rec.photos.slice(0, 4)
        : [null, null, null, null],
      photostrip: {
        layout: strip.layout || pbDefaults.layout || "strip3",
        theme: strip.theme || pbDefaults.theme || "matcha",
        filter: strip.filter || pbDefaults.filter || "normal",
        stickers: strip.stickers || pbDefaults.stickers || "frogs",
        title:
          typeof strip.title === "string"
            ? strip.title
            : getShortStripTitle(),
        caption:
          typeof strip.caption === "string"
            ? strip.caption
            : `Our Day One · Answered "${rec.choice || "Yes"}"`,
        showDate:
          typeof strip.showDate === "boolean"
            ? strip.showDate
            : pbDefaults.showDate !== false,
        showDateIdea:
          typeof strip.showDateIdea === "boolean"
            ? strip.showDateIdea
            : pbDefaults.showDateIdea !== false,
      },
    };
  }

  // =========================================================================
  // HYDRATE CONFIG
  // =========================================================================
  function hydrateConfig() {
    const recipient = cfg.recipientName || "Fourtyia Arteuary";
    const sender = (cfg.senderName || "").trim();
    const letter = cfg.letter || {};

    document.title = `For ${recipient}`;
    document.getElementById("envelope-tag").textContent =
      cfg.envelopeTag || "A ribbit confession";
    document.getElementById("envelope-recipient").textContent = recipient;
    document.getElementById("letter-to-pill").textContent = `To ${recipient}`;

    document.getElementById("text-greeting").textContent =
      letter.greeting || "Hey,";
    document.getElementById("text-part1").textContent = letter.part1 || "";
    document.getElementById("text-part2").textContent = letter.part2 || "";
    document.getElementById("text-part3").textContent = letter.part3 || "";
    document.getElementById("text-question").textContent =
      letter.question || "Will you be my girlfriend?";
    document.getElementById("text-closing").textContent =
      letter.closing || "Always,";
    document.getElementById("text-sender").textContent = sender;

    const yesLabel = (cfg.buttons && cfg.buttons.yesLabel) || "Yes";
    const sureLabel = (cfg.buttons && cfg.buttons.sureLabel) || "Sure";
    btnYes.querySelector(".btn-main-text").textContent = yesLabel;
    btnYes.dataset.choice = yesLabel;
    btnSure.querySelector(".btn-main-text").textContent = sureLabel;
    btnSure.dataset.choice = sureLabel;

    psNoteText.textContent =
      cfg.psNote ||
      "I meant every single word. Thank you for making today my favorite date.";
    photoboxTitleEl.textContent =
      cfg.photoPrompt || "Frog Photobox · Our Day One";
    keepsakeCouple.textContent = getCoupleLine();

    const ideas = cfg.dateIdeas || [
      "Coffee & long walk",
      "Dinner together",
      "Night drive",
      "Movie & ice cream",
    ];
    dateChipsContainer.innerHTML = "";
    ideas.forEach((idea) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "date-chip";
      chip.textContent = idea;
      chip.dataset.idea = idea;
      chip.addEventListener("click", () => selectDateIdea(idea));
      dateChipsContainer.appendChild(chip);
    });
  }

  // =========================================================================
  // SCREEN 1 -> SCREEN 2: OPEN ENVELOPE
  // =========================================================================
  function handleOpenEnvelope() {
    if (envelopeEl.classList.contains("opened")) return;
    envelopeEl.classList.add("opened");
    envelopeHint.style.opacity = "0";

    const rect = openSealBtn.getBoundingClientRect();
    const ox = rect.left + rect.width / 2;
    const oy = rect.top + rect.height / 2;
    addRipple(ox, oy, "rgba(89, 190, 116, ");
    setTimeout(() => addRipple(ox, oy, "rgba(255, 148, 168, "), 150);
    burstConfetti(ox, oy, 46, true);
    soundEngine.playRibbitPop();
    soundEngine.playChord([329.63, 392.0, 493.88, 659.25], 0.08, 0.025);

    setTimeout(() => {
      showScreen("letter");
      updateProgress(1);
    }, 900);
  }

  openSealBtn.addEventListener("click", handleOpenEnvelope);
  envelopeEl.addEventListener("click", (e) => {
    if (e.target !== openSealBtn) handleOpenEnvelope();
  });

  // =========================================================================
  // SCREEN 2: INTERACTIVE STORY BEATS
  // =========================================================================
  let step1Done = false;
  let step2Done = false;
  let step3Done = false;

  function revealBeat2() {
    if (step1Done) return;
    step1Done = true;
    interact1.hidden = true;
    beat2.hidden = false;
    interact2.hidden = false;
    requestAnimationFrame(() => beat2.classList.add("visible"));
    updateProgress(2);
    soundEngine.playRibbitPop();
    setTimeout(() => {
      beat2.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 120);
  }

  ribbonInput.addEventListener("input", () => {
    const val = Number(ribbonInput.value);
    ribbonFill.style.width = `${val}%`;
    if (val >= 76) {
      ribbonInput.value = 100;
      ribbonFill.style.width = "100%";
      ribbonLabel.textContent = "Ribbit! ♥";
      revealBeat2();
    }
  });

  tapStep1Btn.addEventListener("click", revealBeat2);

  let holdRaf = null;
  let holdStart = 0;
  let quickTapCount = 0;
  const HOLD_DURATION = 720;

  function setHoldProgress(ratio) {
    const clamped = Math.max(0, Math.min(1, ratio));
    holdRingProgress.style.strokeDashoffset = String(170 * (1 - clamped));
  }

  function revealBeat3() {
    if (step2Done) return;
    step2Done = true;
    cancelAnimationFrame(holdRaf);
    interact2.hidden = true;
    beat3.hidden = false;
    interact3.hidden = false;
    requestAnimationFrame(() => beat3.classList.add("visible"));
    updateProgress(3);
    soundEngine.playNote(523.25, 0, 0.9, 0.028, "triangle");
    setTimeout(() => {
      beat3.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 120);
  }

  function startHold(e) {
    if (step2Done) return;
    if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
    if (e.type === "keydown") e.preventDefault();

    holdSilenceBtn.classList.add("holding");
    holdStart = performance.now();
    let lastSpark = 0;

    function tick(now) {
      const ratio = (now - holdStart) / HOLD_DURATION;
      setHoldProgress(ratio);
      if (now - lastSpark > 140) {
        lastSpark = now;
        const r = holdSilenceBtn.getBoundingClientRect();
        burstConfetti(r.left + 32, r.top + r.height / 2, 3, false);
      }
      if (ratio >= 1) {
        const r = holdSilenceBtn.getBoundingClientRect();
        addRipple(r.left + r.width / 2, r.top + r.height / 2, "rgba(255, 148, 168, ");
        revealBeat3();
      } else {
        holdRaf = requestAnimationFrame(tick);
      }
    }
    cancelAnimationFrame(holdRaf);
    holdRaf = requestAnimationFrame(tick);
  }

  function cancelHold() {
    if (step2Done) return;
    holdSilenceBtn.classList.remove("holding");
    const elapsed = performance.now() - holdStart;
    cancelAnimationFrame(holdRaf);
    if (elapsed < 260) {
      quickTapCount += 1;
      if (quickTapCount >= 2) {
        revealBeat3();
        return;
      }
      holdBtnText.textContent = "Hold a moment (or tap once more)";
    }
    setHoldProgress(0);
  }

  holdSilenceBtn.addEventListener("pointerdown", startHold);
  holdSilenceBtn.addEventListener("pointerup", cancelHold);
  holdSilenceBtn.addEventListener("pointerleave", cancelHold);
  holdSilenceBtn.addEventListener("pointercancel", cancelHold);
  holdSilenceBtn.addEventListener("keydown", startHold);
  holdSilenceBtn.addEventListener("keyup", cancelHold);

  function revealBeat4() {
    if (step3Done) return;
    step3Done = true;
    interact3.hidden = true;
    beat4.hidden = false;
    requestAnimationFrame(() => beat4.classList.add("visible"));
    updateProgress(4);
    addRipple(window.innerWidth / 2, window.innerHeight * 0.55, "rgba(255, 224, 102, ");
    burstConfetti(window.innerWidth / 2, window.innerHeight * 0.58, 28, true);
    soundEngine.playChord([349.23, 440.0, 523.25, 698.46], 0.08, 0.024);
    setTimeout(() => {
      beat4.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 150);
  }

  revealQuestionBtn.addEventListener("click", revealBeat4);

  // =========================================================================
  // SCREEN 3: CELEBRATION & DATE COUNTER
  // =========================================================================
  function updateLiveCounter(startIso) {
    const diff = Math.max(0, Date.now() - new Date(startIso).getTime());
    const totalSec = Math.floor(diff / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;

    const prevSec = cntSecs.textContent;
    const nextSec = String(secs).padStart(2, "0");
    cntDays.textContent = String(days);
    cntHours.textContent = String(hours).padStart(2, "0");
    cntMins.textContent = String(mins).padStart(2, "0");
    cntSecs.textContent = nextSec;
    if (prevSec !== nextSec && !reducedMotion) {
      cntSecs.classList.remove("tick-pop");
      void cntSecs.offsetWidth;
      cntSecs.classList.add("tick-pop");
    }
  }

  function updateShareLinks(record) {
    const dateStr = formatOfficialDate(new Date(record.acceptedAt));
    const couple = getCoupleLine();
    const ideaText = record.dateIdea
      ? ` First date idea: ${record.dateIdea}.`
      : "";
    const msg = `Ribbit! I answered "${record.choice}" — we’re officially together since ${dateStr}! (${couple})${ideaText} 🐸♥`;

    const waNumber = (cfg.whatsappNumber || "").replace(/\D/g, "");
    if (waNumber) {
      whatsappBtn.hidden = false;
      whatsappBtn.href = `https://wa.me/${waNumber}?text=${encodeURIComponent(msg)}`;
    } else {
      whatsappBtn.hidden = true;
    }
    copyReplyBtn.dataset.message = msg;
  }

  function selectDateIdea(idea) {
    if (!currentRecord) return;
    currentRecord.dateIdea = currentRecord.dateIdea === idea ? "" : idea;
    saveState(currentRecord);
    renderDateIdeaSelection(currentRecord.dateIdea);
    updateShareLinks(currentRecord);
    renderPhotostrip();
    if (currentRecord.dateIdea) {
      const chip = dateChipsContainer.querySelector(".date-chip.selected");
      if (chip) {
        const r = chip.getBoundingClientRect();
        burstConfetti(r.left + r.width / 2, r.top + r.height / 2, 16, true);
      }
      soundEngine.playRibbitPop();
    }
  }

  function renderDateIdeaSelection(selectedIdea) {
    const chips = dateChipsContainer.querySelectorAll(".date-chip");
    chips.forEach((chip) => {
      chip.classList.toggle("selected", chip.dataset.idea === selectedIdea);
    });
    if (selectedIdea) {
      keepsakeSelectedDate.hidden = false;
      keepsakeDateIdeaLabel.textContent = selectedIdea;
    } else {
      keepsakeSelectedDate.hidden = true;
      keepsakeDateIdeaLabel.textContent = "";
    }
  }

  function renderCelebration(record, shouldBurst) {
    currentRecord = normalizeRecord(record);
    const dateObj = new Date(currentRecord.acceptedAt);

    celebrationAnswerNote.textContent = `You answered "${currentRecord.choice}" — hoppy together from today!`;
    officialDateText.textContent = formatOfficialDate(dateObj);
    officialTimeText.textContent = formatWeekdayTime(dateObj);
    renderDateIdeaSelection(currentRecord.dateIdea || "");
    updateShareLinks(currentRecord);

    // Sync photobox controls with state
    syncPhotoboxControls();
    preloadCachedPhotos(() => {
      renderPhotostrip();
      renderSlotUI();
    });

    if (counterTimer) clearInterval(counterTimer);
    updateLiveCounter(currentRecord.acceptedAt);
    counterTimer = setInterval(
      () => updateLiveCounter(currentRecord.acceptedAt),
      1000
    );

    showScreen("celebration");
    startCelebrationShower();

    if (shouldBurst) {
      soundEngine.playCelebration();
      const cx = window.innerWidth / 2;
      const cy = window.innerHeight * 0.4;
      addRipple(cx, cy, "rgba(89, 190, 116, ");
      burstConfetti(cx, cy, 80, true);
      setTimeout(() => {
        addRipple(cx * 0.5, cy * 0.9, "rgba(255, 224, 102, ");
        burstConfetti(cx * 0.45, cy * 0.8, 45, true);
      }, 240);
      setTimeout(() => {
        addRipple(cx * 1.5, cy * 0.9, "rgba(255, 148, 168, ");
        burstConfetti(cx * 1.55, cy * 0.8, 45, true);
      }, 480);
    }
  }

  celebrateBurstBtn.addEventListener("click", () => {
    const r = celebrateBurstBtn.getBoundingClientRect();
    const ox = r.left + r.width / 2;
    const oy = r.top + r.height / 2;
    addRipple(ox, oy, "rgba(255, 148, 168, ");
    burstConfetti(ox, oy, 44, true);
    soundEngine.playRibbitPop();
  });

  function handleAnswer(choice) {
    const existing = loadSavedState();
    const record =
      existing ||
      normalizeRecord({
        acceptedAt: new Date().toISOString(),
        choice,
        dateIdea: "",
        photos: [null, null, null, null],
      });
    saveState(record);
    renderCelebration(record, true);
  }

  btnYes.addEventListener("click", () => handleAnswer(btnYes.dataset.choice));
  btnSure.addEventListener("click", () =>
    handleAnswer(btnSure.dataset.choice)
  );

  copyReplyBtn.addEventListener("click", async () => {
    const text =
      copyReplyBtn.dataset.message ||
      `Officially together since ${officialDateText.textContent} 🐸♥`;
    try {
      await navigator.clipboard.writeText(text);
      showToast("Copied! Ready to send ♥");
    } catch {
      showToast("Screenshot or save the 9:16 photostrip!");
    }
  });

  psToggleBtn.addEventListener("click", () => {
    const expanded = psToggleBtn.getAttribute("aria-expanded") === "true";
    psToggleBtn.setAttribute("aria-expanded", String(!expanded));
    psContent.hidden = expanded;
  });

  rereadBtn.addEventListener("click", () => {
    step1Done = true;
    step2Done = true;
    step3Done = true;
    [beat1, beat2, beat3, beat4].forEach((b) => {
      b.hidden = false;
      b.classList.add("visible");
    });
    interact1.hidden = true;
    interact2.hidden = true;
    interact3.hidden = true;
    updateProgress(4);

    const choiceZone = document.querySelector(".choice-zone");
    if (choiceZone && currentRecord && !document.getElementById("back-to-day-one")) {
      const dateStr = formatOfficialDate(new Date(currentRecord.acceptedAt));
      choiceZone.innerHTML = `
        <p class="choice-whisper">Answered "${currentRecord.choice}" on ${dateStr}</p>
        <button type="button" class="review-back-btn" id="back-to-day-one">
          Back to Our Day One &amp; Photobox ♥
        </button>
      `;
      document
        .getElementById("back-to-day-one")
        .addEventListener("click", () => showScreen("celebration"));
    }
    showScreen("letter");
  });

  resetDemoBtn.addEventListener("click", () => {
    if (
      window.confirm(
        "Reset this preview back to the frog envelope? (Use this after testing before sharing the QR code.)"
      )
    ) {
      clearSavedState();
      window.location.href = window.location.pathname;
    }
  });

  // =========================================================================
  // FROG PHOTOBOX STUDIO — EXACT 9:16 PORTRAIT PHOTOSTRIP (1080 x 1920)
  // =========================================================================
  const STRIP_W = 1080;
  const STRIP_H = 1920;

  const STRIP_THEMES = {
    matcha: {
      bgTop: "#CBEFBC",
      bgBottom: "#9FD89E",
      pattern: "dots",
      patternColor: "rgba(255, 255, 255, 0.45)",
      pillBg: "#FFE066",
      ink: "#223F2C",
      subInk: "#356644",
      cardMat: "#FFFDF6",
      accent: "#FF94A8",
    },
    pond: {
      bgTop: "#BCEEE5",
      bgBottom: "#86D8CC",
      pattern: "ripples",
      patternColor: "rgba(255, 255, 255, 0.36)",
      pillBg: "#FFF5BE",
      ink: "#1E4340",
      subInk: "#2D6A63",
      cardMat: "#FFFFFF",
      accent: "#70D386",
    },
    gingham: {
      bgTop: "#DDF5D2",
      bgBottom: "#C4ECB7",
      pattern: "gingham",
      patternColor: "rgba(112, 204, 128, 0.28)",
      pillBg: "#FFE6EE",
      ink: "#223F2C",
      subInk: "#3D6C4B",
      cardMat: "#FFFDF8",
      accent: "#FFE066",
    },
    cream: {
      bgTop: "#FFFBE6",
      bgBottom: "#FCEEC0",
      pattern: "dots",
      patternColor: "rgba(112, 211, 134, 0.25)",
      pillBg: "#A8E6A3",
      ink: "#2A402E",
      subInk: "#52704D",
      cardMat: "#FFFFFF",
      accent: "#FF94A8",
    },
    berry: {
      bgTop: "#D4F3C8",
      bgBottom: "#FFD9E5",
      pattern: "stripes",
      patternColor: "rgba(255, 255, 255, 0.32)",
      pillBg: "#FFE066",
      ink: "#303D2D",
      subInk: "#8A3F57",
      cardMat: "#FFFDFC",
      accent: "#FF84A1",
    },
  };

  const PHOTO_FILTERS = {
    normal: "none",
    film: "contrast(0.95) saturate(1.1) brightness(1.05) sepia(0.08)",
    mint: "brightness(1.04) saturate(0.92) hue-rotate(8deg) contrast(1.02)",
    warm: "sepia(0.22) saturate(1.12) brightness(1.03)",
    bw: "grayscale(1) contrast(1.08) brightness(1.04)",
  };

  function getSlotCount(layout) {
    return layout === "strip3" ? 3 : 4;
  }

  function getLayoutRects(layout) {
    if (layout === "strip3") {
      // 3 crisp 3:2 landscape-ish frames centered with generous side sticker space
      const w = 736;
      const h = 468;
      const x = (STRIP_W - w) / 2;
      const startY = 232;
      const gap = 30;
      return [0, 1, 2].map((i) => ({ x, y: startY + i * (h + gap), w, h }));
    }
    if (layout === "strip4") {
      // 4 classic wide stacked photobooth frames
      const w = 628;
      const h = 352;
      const x = (STRIP_W - w) / 2;
      const startY = 218;
      const gap = 22;
      return [0, 1, 2, 3].map((i) => ({ x, y: startY + i * (h + gap), w, h }));
    }
    // 2x2 Grid with generous 3:4 portrait selfie ratio
    const w = 446;
    const h = 594;
    const gapX = 28;
    const gapY = 30;
    const startX = (STRIP_W - (w * 2 + gapX)) / 2;
    const startY = 342;
    return [
      { x: startX, y: startY, w, h },
      { x: startX + w + gapX, y: startY, w, h },
      { x: startX, y: startY + h + gapY, w, h },
      { x: startX + w + gapX, y: startY + h + gapY, w, h },
    ];
  }

  function roundRect(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }

  function drawCoverImage(g, img, x, y, w, h) {
    const srcW = img.naturalWidth || img.width;
    const srcH = img.naturalHeight || img.height;
    const targetRatio = w / h;
    const srcRatio = srcW / srcH;
    let sx = 0,
      sy = 0,
      sw = srcW,
      sh = srcH;
    if (srcRatio > targetRatio) {
      sw = srcH * targetRatio;
      sx = (srcW - sw) / 2;
    } else {
      sh = srcW / targetRatio;
      sy = (srcH - sh) / 2;
    }
    g.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  }

  // Vector Cartoon Frog Sticker Renderer for Canvas Photostrip
  function drawCanvasFrog(g, cx, cy, size, rot, variant) {
    g.save();
    g.translate(cx, cy);
    g.rotate(rot || 0);
    const s = size / 100;
    g.scale(s, s);

    const bodyColor = variant === "mint" ? "#8FE0B5" : "#6CCB7F";
    // Eye bumps
    g.fillStyle = bodyColor;
    g.strokeStyle = "#254530";
    g.lineWidth = 6;
    g.beginPath();
    g.arc(-26, -24, 18, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.beginPath();
    g.arc(26, -24, 18, 0, Math.PI * 2);
    g.fill();
    g.stroke();

    // Head
    g.beginPath();
    g.ellipse(0, 6, 46, 32, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();

    // Belly / cheeks
    g.fillStyle = "#EBFCE2";
    g.beginPath();
    g.ellipse(0, 16, 30, 16, 0, 0, Math.PI * 2);
    g.fill();

    // Eyes
    g.fillStyle = "#FFFFFF";
    g.beginPath();
    g.arc(-26, -24, 10, 0, Math.PI * 2);
    g.arc(26, -24, 10, 0, Math.PI * 2);
    g.fill();

    g.fillStyle = "#223F2C";
    g.beginPath();
    g.arc(-25, -23, 5.5, 0, Math.PI * 2);
    g.arc(25, -23, 5.5, 0, Math.PI * 2);
    g.fill();

    g.fillStyle = "#FFFFFF";
    g.beginPath();
    g.arc(-23, -26, 2.2, 0, Math.PI * 2);
    g.arc(27, -26, 2.2, 0, Math.PI * 2);
    g.fill();

    // Rosy Blush
    g.fillStyle = "#FF94A8";
    g.beginPath();
    g.ellipse(-28, 8, 9, 5.5, 0, 0, Math.PI * 2);
    g.ellipse(28, 8, 9, 5.5, 0, 0, Math.PI * 2);
    g.fill();

    // Smile
    g.strokeStyle = "#254530";
    g.lineWidth = 5;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(-14, 10);
    g.quadraticCurveTo(0, 22, 14, 10);
    g.stroke();

    g.restore();
  }

  function drawCanvasDaisy(g, cx, cy, size, petalColor) {
    g.save();
    g.translate(cx, cy);
    g.fillStyle = petalColor || "#FFFFFF";
    g.strokeStyle = "#254530";
    g.lineWidth = 3.5;
    for (let i = 0; i < 6; i++) {
      g.save();
      g.rotate((i * Math.PI) / 3);
      g.beginPath();
      g.ellipse(0, -size * 0.45, size * 0.28, size * 0.36, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.restore();
    }
    g.fillStyle = "#FFE066";
    g.beginPath();
    g.arc(0, 0, size * 0.28, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.restore();
  }

  function drawCanvasLilyPad(g, cx, cy, size, rot) {
    g.save();
    g.translate(cx, cy);
    g.rotate(rot || 0);
    g.fillStyle = "#6CD080";
    g.strokeStyle = "#254530";
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(0, 0);
    g.arc(0, 0, size, 0.25, Math.PI * 2 - 0.32);
    g.closePath();
    g.fill();
    g.stroke();
    g.restore();
  }

  function drawStripStickerHeart(g, cx, cy, size, rot, fill) {
    g.save();
    g.translate(cx, cy);
    g.rotate(rot || 0);
    g.fillStyle = fill || "#FF94A8";
    g.strokeStyle = "#254530";
    g.lineWidth = 4;
    g.beginPath();
    const s = size * 0.6;
    g.moveTo(0, s * 0.35);
    g.bezierCurveTo(-s, -s * 0.45, -s * 1.15, s * 0.7, 0, s * 1.28);
    g.bezierCurveTo(s * 1.15, s * 0.7, s, -s * 0.45, 0, s * 0.35);
    g.fill();
    g.stroke();
    g.restore();
  }

  function drawStripStar(g, cx, cy, size, rot, fill) {
    g.save();
    g.translate(cx, cy);
    g.rotate(rot || 0);
    g.fillStyle = fill || "#FFE066";
    g.strokeStyle = "#254530";
    g.lineWidth = 3.5;
    g.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const b = a + Math.PI / 4;
      const ox = Math.cos(a) * size;
      const oy = Math.sin(a) * size;
      const ix = Math.cos(b) * size * 0.36;
      const iy = Math.sin(b) * size * 0.36;
      if (i === 0) g.moveTo(ox, oy);
      else g.lineTo(ox, oy);
      g.lineTo(ix, iy);
    }
    g.closePath();
    g.fill();
    g.stroke();
    g.restore();
  }

  function drawStripBackground(g, theme) {
    const grad = g.createLinearGradient(0, 0, STRIP_W, STRIP_H);
    grad.addColorStop(0, theme.bgTop);
    grad.addColorStop(1, theme.bgBottom);
    g.fillStyle = grad;
    g.fillRect(0, 0, STRIP_W, STRIP_H);

    if (theme.pattern === "dots") {
      g.fillStyle = theme.patternColor;
      for (let y = 30; y < STRIP_H; y += 72) {
        for (let x = 24; x < STRIP_W; x += 72) {
          const ox = (Math.floor(y / 72) % 2) * 36;
          g.beginPath();
          g.arc(x + ox, y, 10, 0, Math.PI * 2);
          g.fill();
        }
      }
    } else if (theme.pattern === "gingham") {
      g.fillStyle = theme.patternColor;
      const step = 76;
      for (let x = 0; x < STRIP_W; x += step * 2) {
        g.fillRect(x, 0, step, STRIP_H);
      }
      for (let y = 0; y < STRIP_H; y += step * 2) {
        g.fillRect(0, y, STRIP_W, step);
      }
    } else if (theme.pattern === "stripes") {
      g.fillStyle = theme.patternColor;
      for (let x = -STRIP_H; x < STRIP_W + STRIP_H; x += 96) {
        g.save();
        g.translate(x, 0);
        g.rotate(Math.PI / 6);
        g.fillRect(0, -STRIP_H, 36, STRIP_H * 3);
        g.restore();
      }
    } else if (theme.pattern === "ripples") {
      g.strokeStyle = theme.patternColor;
      g.lineWidth = 5;
      const centers = [
        [180, 320, 90],
        [920, 760, 110],
        [160, 1340, 100],
        [890, 1660, 95],
      ];
      centers.forEach(([cx, cy, r]) => {
        g.beginPath();
        g.arc(cx, cy, r, 0, Math.PI * 2);
        g.stroke();
        g.beginPath();
        g.arc(cx, cy, r * 0.62, 0, Math.PI * 2);
        g.stroke();
      });
    }

    // Playful outer comic border frame
    g.strokeStyle = "#254530";
    g.lineWidth = 10;
    roundRect(g, 28, 28, STRIP_W - 56, STRIP_H - 56, 44);
    g.stroke();

    g.strokeStyle = "rgba(255, 255, 255, 0.72)";
    g.lineWidth = 4;
    roundRect(g, 42, 42, STRIP_W - 84, STRIP_H - 84, 34);
    g.stroke();
  }

  function drawStripStickers(g, pack, layout) {
    if (pack === "minimal") return;

    if (pack === "frogs") {
      drawCanvasFrog(g, 118, 128, 92, -0.14);
      drawCanvasFrog(g, STRIP_W - 118, 128, 92, 0.14, "mint");
      if (layout === "strip3" || layout === "strip4") {
        drawCanvasDaisy(g, 88, 600, 38, "#FFFFFF");
        drawStripStar(g, STRIP_W - 88, 560, 32, 0.2, "#FFE066");
        drawStripStickerHeart(g, 92, 1060, 44, -0.18, "#FF94A8");
        drawCanvasDaisy(g, STRIP_W - 88, 1120, 36, "#FFE8F0");
        drawCanvasLilyPad(g, 94, 1520, 44, -0.4);
        drawCanvasFrog(g, STRIP_W - 102, 1545, 76, 0.16);
      } else {
        drawStripStar(g, 118, 268, 26, 0.2, "#FFE066");
        drawStripStickerHeart(g, STRIP_W - 118, 268, 30, 0.15, "#FF94A8");
        drawCanvasDaisy(g, 106, 1646, 36, "#FFFFFF");
        drawCanvasFrog(g, STRIP_W - 114, 1646, 76, 0.14);
      }
    } else if (pack === "pond") {
      drawCanvasLilyPad(g, 116, 126, 52, -0.35);
      drawCanvasDaisy(g, STRIP_W - 112, 126, 42, "#FFFFFF");
      if (layout === "strip3" || layout === "strip4") {
        drawCanvasLilyPad(g, 92, 920, 46, 2.2);
        drawCanvasDaisy(g, STRIP_W - 92, 940, 38, "#FFF4CC");
      } else {
        drawCanvasDaisy(g, 112, 268, 30, "#FFF4CC");
        drawCanvasLilyPad(g, STRIP_W - 116, 268, 32, 2.1);
      }
      drawCanvasLilyPad(g, STRIP_W - 104, 1640, 48, 0.6);
      drawCanvasDaisy(g, 104, 1642, 40, "#FFE6EE");
    } else if (pack === "hearts") {
      drawStripStickerHeart(g, 112, 126, 40, -0.2, "#FF94A8");
      drawStripStar(g, STRIP_W - 112, 126, 36, 0.18, "#FFE066");
      if (layout === "strip3" || layout === "strip4") {
        drawStripStar(g, 88, 660, 30, -0.2, "#FFE066");
        drawStripStickerHeart(g, STRIP_W - 88, 700, 34, 0.22, "#FF94A8");
        drawStripStickerHeart(g, 88, 1340, 36, -0.15, "#FFC0D0");
        drawStripStar(g, STRIP_W - 88, 1320, 34, 0.15, "#FFFFFF");
      } else {
        drawStripStar(g, 120, 268, 26, -0.2, "#FFE066");
        drawStripStickerHeart(g, STRIP_W - 120, 268, 30, 0.22, "#FFC0D0");
      }
      drawStripStar(g, 106, 1646, 32, 0.1, "#FFE066");
      drawStripStickerHeart(g, STRIP_W - 106, 1646, 38, -0.16, "#FF94A8");
    }
  }

  function fitCanvasFontText(g, text, maxW, startSize, fontFamily, weight) {
    let size = startSize;
    while (size > 20) {
      g.font = `${weight || 700} ${size}px ${fontFamily}`;
      if (g.measureText(text).width <= maxW) break;
      size -= 2;
    }
    return size;
  }

  function renderPhotostrip() {
    if (!currentRecord) return;
    const ps = currentRecord.photostrip;
    const theme = STRIP_THEMES[ps.theme] || STRIP_THEMES.matcha;
    const rects = getLayoutRects(ps.layout);
    const filterStr = PHOTO_FILTERS[ps.filter] || "none";

    // 1. Background & Cartoon Borders
    drawStripBackground(stripCtx, theme);

    // 2. Decorative Sticker Layer
    drawStripStickers(stripCtx, ps.stickers, ps.layout);

    // 3. Header Zone
    stripCtx.textAlign = "center";
    stripCtx.textBaseline = "middle";

    // Pill tag
    stripCtx.fillStyle = theme.pillBg;
    stripCtx.strokeStyle = "#254530";
    stripCtx.lineWidth = 4;
    roundRect(stripCtx, STRIP_W / 2 - 148, 66, 296, 46, 23);
    stripCtx.fill();
    stripCtx.stroke();

    stripCtx.fillStyle = theme.ink;
    stripCtx.font = `700 22px "Fredoka", "Nunito", sans-serif`;
    stripCtx.fillText("FROG PHOTOBOX", STRIP_W / 2, 90);

    // Custom Header Title
    const titleStr = (ps.title || getShortStripTitle()).trim();
    fitCanvasFontText(
      stripCtx,
      titleStr,
      700,
      54,
      `"Fredoka", "Nunito", sans-serif`,
      700
    );
    stripCtx.fillStyle = theme.ink;
    stripCtx.fillText(titleStr, STRIP_W / 2, 166);

    // 4. Photo Slots
    rects.forEach((r, idx) => {
      const matPad = 14;
      // Offset comic drop shadow
      stripCtx.save();
      stripCtx.fillStyle = "rgba(37, 69, 48, 0.24)";
      roundRect(stripCtx, r.x + 8, r.y + 10, r.w, r.h, 24);
      stripCtx.fill();
      stripCtx.restore();

      // White card mat + bold outline
      stripCtx.fillStyle = theme.cardMat;
      stripCtx.strokeStyle = "#254530";
      stripCtx.lineWidth = 6;
      roundRect(stripCtx, r.x, r.y, r.w, r.h, 22);
      stripCtx.fill();
      stripCtx.stroke();

      // Inner photo region
      const ix = r.x + matPad;
      const iy = r.y + matPad;
      const iw = r.w - matPad * 2;
      const ih = r.h - matPad * 2;

      const cachedImg = slotImageCache[idx];
      if (currentRecord.photos[idx] && cachedImg && cachedImg.complete) {
        stripCtx.save();
        roundRect(stripCtx, ix, iy, iw, ih, 14);
        stripCtx.clip();
        stripCtx.filter = filterStr;
        drawCoverImage(stripCtx, cachedImg, ix, iy, iw, ih);
        stripCtx.filter = "none";
        stripCtx.restore();
      } else {
        // Cute empty cartoon slot placeholder
        stripCtx.save();
        roundRect(stripCtx, ix, iy, iw, ih, 14);
        stripCtx.fillStyle = "#EFFBEA";
        stripCtx.fill();
        stripCtx.setLineDash([14, 12]);
        stripCtx.strokeStyle = "rgba(56, 141, 80, 0.45)";
        stripCtx.lineWidth = 4;
        stripCtx.stroke();
        stripCtx.setLineDash([]);

        drawCanvasFrog(stripCtx, ix + iw / 2, iy + ih / 2 - 22, 86, 0);
        stripCtx.fillStyle = "#356644";
        stripCtx.font = `700 30px "Fredoka", "Nunito", sans-serif`;
        stripCtx.fillText(`Photo #${idx + 1}`, ix + iw / 2, iy + ih / 2 + 52);
        stripCtx.fillStyle = "#6C8E75";
        stripCtx.font = `600 22px "Nunito", sans-serif`;
        stripCtx.fillText("Tap to add photo", ix + iw / 2, iy + ih / 2 + 88);
        stripCtx.restore();
      }

      // Cute corner index badge
      stripCtx.save();
      stripCtx.fillStyle = idx % 2 === 0 ? "#FFE066" : "#FFADC0";
      stripCtx.strokeStyle = "#254530";
      stripCtx.lineWidth = 4;
      stripCtx.beginPath();
      stripCtx.arc(r.x + 28, r.y + 28, 22, 0, Math.PI * 2);
      stripCtx.fill();
      stripCtx.stroke();
      stripCtx.fillStyle = "#223F2C";
      stripCtx.font = `700 20px "Fredoka", "Nunito", sans-serif`;
      stripCtx.fillText(`0${idx + 1}`, r.x + 28, r.y + 29);
      stripCtx.restore();
    });

    // 5. Footer Zone (Caption + Official Date + First Date Wish)
    const captionStr = (
      ps.caption || `Our Day One · Answered "${currentRecord.choice}"`
    ).trim();
    fitCanvasFontText(
      stripCtx,
      captionStr,
      860,
      44,
      `"Caveat", "Fredoka", "Nunito", sans-serif`,
      700
    );
    stripCtx.fillStyle = theme.ink;
    stripCtx.fillText(captionStr, STRIP_W / 2, 1742);

    if (ps.showDate) {
      const dateStr = formatOfficialDate(new Date(currentRecord.acceptedAt));
      stripCtx.fillStyle = theme.subInk;
      stripCtx.font = `700 25px "Fredoka", "Nunito", sans-serif`;
      stripCtx.fillText(
        `♥ ${dateStr} · Answered "${currentRecord.choice}" ♥`,
        STRIP_W / 2,
        1788
      );
    }

    if (ps.showDateIdea && currentRecord.dateIdea) {
      const wish = `First date: ${currentRecord.dateIdea}`;
      stripCtx.font = `700 22px "Fredoka", "Nunito", sans-serif`;
      const tw = stripCtx.measureText(wish).width;
      const pw = Math.min(820, tw + 48);
      stripCtx.fillStyle = theme.cardMat;
      stripCtx.strokeStyle = "#254530";
      stripCtx.lineWidth = 3.5;
      roundRect(stripCtx, STRIP_W / 2 - pw / 2, 1814, pw, 42, 21);
      stripCtx.fill();
      stripCtx.stroke();
      stripCtx.fillStyle = theme.ink;
      stripCtx.fillText(wish, STRIP_W / 2, 1836);
    } else {
      stripCtx.fillStyle = theme.subInk;
      stripCtx.font = `700 18px "Fredoka", "Nunito", sans-serif`;
      stripCtx.fillText("RIBBIT · HOPPY ALWAYS", STRIP_W / 2, 1838);
    }

    // Update interactive click hotspots over the live 9:16 preview
    renderHotspots(rects);
  }

  function renderHotspots(rects) {
    stripHotspots.innerHTML = "";
    rects.forEach((r, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "slot-hotspot";
      btn.style.left = `${(r.x / STRIP_W) * 100}%`;
      btn.style.top = `${(r.y / STRIP_H) * 100}%`;
      btn.style.width = `${(r.w / STRIP_W) * 100}%`;
      btn.style.height = `${(r.h / STRIP_H) * 100}%`;
      btn.setAttribute(
        "aria-label",
        currentRecord.photos[idx]
          ? `Edit photo slot ${idx + 1}`
          : `Add photo to slot ${idx + 1}`
      );
      btn.addEventListener("click", () => openSlotSheet(idx));
      stripHotspots.appendChild(btn);
    });
  }

  function renderSlotUI() {
    if (!currentRecord) return;
    const count = getSlotCount(currentRecord.photostrip.layout);
    slotPillsEl.innerHTML = "";
    for (let i = 0; i < count; i++) {
      const filled = Boolean(currentRecord.photos[i]);
      const pill = document.createElement("button");
      pill.type = "button";
      pill.className = `slot-pill${filled ? " filled" : ""}`;
      pill.dataset.slot = String(i);
      pill.textContent = filled ? `✓ Photo ${i + 1}` : `+ Photo ${i + 1}`;
      pill.addEventListener("click", () => openSlotSheet(i));
      slotPillsEl.appendChild(pill);
    }
  }

  function syncPhotoboxControls() {
    if (!currentRecord) return;
    const ps = currentRecord.photostrip;

    layoutPills.querySelectorAll(".opt-pill").forEach((b) => {
      b.classList.toggle("active", b.dataset.layout === ps.layout);
    });
    themePills.querySelectorAll(".opt-pill").forEach((b) => {
      b.classList.toggle("active", b.dataset.theme === ps.theme);
    });
    filterPills.querySelectorAll(".opt-pill").forEach((b) => {
      b.classList.toggle("active", b.dataset.filter === ps.filter);
    });
    stickerPills.querySelectorAll(".opt-pill").forEach((b) => {
      b.classList.toggle("active", b.dataset.stickers === ps.stickers);
    });

    stripTitleInput.value = ps.title;
    stripCaptionInput.value = ps.caption;
    toggleShowDate.checked = ps.showDate;
    toggleShowWish.checked = ps.showDateIdea;
  }

  function preloadCachedPhotos(done) {
    if (!currentRecord) return done();
    let pending = 0;
    let finished = false;
    const check = () => {
      if (pending === 0 && !finished) {
        finished = true;
        done();
      }
    };
    currentRecord.photos.forEach((src, idx) => {
      if (!src) {
        delete slotImageCache[idx];
        return;
      }
      if (slotImageCache[idx] && slotImageCache[idx].src === src) return;
      pending += 1;
      const img = new Image();
      img.onload = () => {
        slotImageCache[idx] = img;
        pending -= 1;
        check();
      };
      img.onerror = () => {
        delete slotImageCache[idx];
        pending -= 1;
        check();
      };
      img.src = src;
    });
    check();
  }

  function setSlotPhoto(idx, dataUrl) {
    if (!currentRecord) return;
    currentRecord.photos[idx] = dataUrl;
    const saved = saveState(currentRecord);
    if (!saved) {
      showToast("Photo added! (Save PNG to keep it forever)");
    }
    preloadCachedPhotos(() => {
      renderPhotostrip();
      renderSlotUI();
    });
  }

  // Customization Listeners
  layoutPills.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-layout]");
    if (!btn || !currentRecord) return;
    currentRecord.photostrip.layout = btn.dataset.layout;
    saveState(currentRecord);
    syncPhotoboxControls();
    renderPhotostrip();
    renderSlotUI();
    soundEngine.playRibbitPop();
  });

  themePills.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-theme]");
    if (!btn || !currentRecord) return;
    currentRecord.photostrip.theme = btn.dataset.theme;
    saveState(currentRecord);
    syncPhotoboxControls();
    renderPhotostrip();
    soundEngine.playRibbitPop();
  });

  filterPills.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-filter]");
    if (!btn || !currentRecord) return;
    currentRecord.photostrip.filter = btn.dataset.filter;
    saveState(currentRecord);
    syncPhotoboxControls();
    renderPhotostrip();
  });

  stickerPills.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-stickers]");
    if (!btn || !currentRecord) return;
    currentRecord.photostrip.stickers = btn.dataset.stickers;
    saveState(currentRecord);
    syncPhotoboxControls();
    renderPhotostrip();
  });

  stripTitleInput.addEventListener("input", () => {
    if (!currentRecord) return;
    currentRecord.photostrip.title = stripTitleInput.value;
    saveState(currentRecord);
    renderPhotostrip();
  });

  stripCaptionInput.addEventListener("input", () => {
    if (!currentRecord) return;
    currentRecord.photostrip.caption = stripCaptionInput.value;
    saveState(currentRecord);
    renderPhotostrip();
  });

  toggleShowDate.addEventListener("change", () => {
    if (!currentRecord) return;
    currentRecord.photostrip.showDate = toggleShowDate.checked;
    saveState(currentRecord);
    renderPhotostrip();
  });

  toggleShowWish.addEventListener("change", () => {
    if (!currentRecord) return;
    currentRecord.photostrip.showDateIdea = toggleShowWish.checked;
    saveState(currentRecord);
    renderPhotostrip();
  });

  // Download exact 1080x1920 9:16 PNG
  downloadStripBtn.addEventListener("click", () => {
    if (!currentRecord) return;
    renderPhotostrip();
    const link = document.createElement("a");
    link.download = "fourtyia-frog-photostrip-9x16.png";
    link.href = photostripCanvas.toDataURL("image/png");
    link.click();
    soundEngine.playCelebration();
    const r = downloadStripBtn.getBoundingClientRect();
    burstConfetti(r.left + r.width / 2, r.top, 42, true);
    showToast("9:16 Frog Photostrip saved! 🐸♥");
  });

  // =========================================================================
  // SLOT ACTION SHEET
  // =========================================================================
  function openSlotSheet(idx) {
    if (!currentRecord) return;
    activeSlotIndex = idx;
    const count = getSlotCount(currentRecord.photostrip.layout);
    const hasPhoto = Boolean(currentRecord.photos[idx]);
    slotSheetTitle.textContent = `Photo #${idx + 1} of ${count}`;
    slotSnapBtn.textContent = hasPhoto
      ? "Retake with Camera"
      : "Snap with Camera";
    slotSwapBtn.hidden = !hasPhoto || count <= 1;
    slotRemoveBtn.hidden = !hasPhoto;
    slotSheetModal.hidden = false;
  }

  function closeSlotSheet() {
    slotSheetModal.hidden = true;
  }

  closeSlotSheetBtn.addEventListener("click", closeSlotSheet);
  slotSheetModal.addEventListener("click", (e) => {
    if (e.target === slotSheetModal) closeSlotSheet();
  });

  slotSnapBtn.addEventListener("click", () => {
    closeSlotSheet();
    isAutoShooting = false;
    autoShootQueue = [];
    openCameraBooth(activeSlotIndex);
  });

  slotGalleryBtn.addEventListener("click", () => {
    closeSlotSheet();
    photoFileInput.click();
  });

  slotSwapBtn.addEventListener("click", () => {
    if (!currentRecord) return;
    const count = getSlotCount(currentRecord.photostrip.layout);
    const nextIdx = (activeSlotIndex + 1) % count;
    const tmp = currentRecord.photos[activeSlotIndex];
    currentRecord.photos[activeSlotIndex] = currentRecord.photos[nextIdx];
    currentRecord.photos[nextIdx] = tmp;
    saveState(currentRecord);
    preloadCachedPhotos(() => {
      renderPhotostrip();
      renderSlotUI();
    });
    closeSlotSheet();
    showToast(`Swapped Photo #${activeSlotIndex + 1} & #${nextIdx + 1}`);
  });

  slotRemoveBtn.addEventListener("click", () => {
    if (!currentRecord) return;
    currentRecord.photos[activeSlotIndex] = null;
    delete slotImageCache[activeSlotIndex];
    saveState(currentRecord);
    renderPhotostrip();
    renderSlotUI();
    closeSlotSheet();
    showToast(`Cleared Photo #${activeSlotIndex + 1}`);
  });

  // =========================================================================
  // FILE UPLOAD & IMAGE COMPRESSION
  // =========================================================================
  function compressSourceToDataUrl(source, srcW, srcH, mirrorX, overlayType) {
    const outW = 720;
    const outH = 540;
    const c = document.createElement("canvas");
    c.width = outW;
    c.height = outH;
    const g = c.getContext("2d");

    const targetRatio = outW / outH;
    const srcRatio = srcW / srcH;
    let sx = 0,
      sy = 0,
      sw = srcW,
      sh = srcH;
    if (srcRatio > targetRatio) {
      sw = srcH * targetRatio;
      sx = (srcW - sw) / 2;
    } else {
      sh = srcW / targetRatio;
      sy = (srcH - sh) / 2;
    }

    g.save();
    if (mirrorX) {
      g.translate(outW, 0);
      g.scale(-1, 1);
    }
    g.drawImage(source, sx, sy, sw, sh, 0, 0, outW, outH);
    g.restore();

    // Bake optional Frog Camera Overlay into shot
    if (overlayType === "frog") {
      drawCanvasFrog(g, 88, 86, 98, -0.14);
      drawCanvasFrog(g, outW - 88, 86, 98, 0.14, "mint");
    } else if (overlayType === "hearts") {
      drawStripStickerHeart(g, 76, 78, 38, -0.2, "#FF94A8");
      drawStripStickerHeart(g, outW - 76, 82, 34, 0.2, "#FFB8C9");
      drawStripStar(g, 92, outH - 76, 28, 0.2, "#FFE066");
      drawStripStar(g, outW - 92, outH - 76, 28, -0.15, "#FFE066");
    } else if (overlayType === "pond") {
      drawCanvasLilyPad(g, 74, outH - 70, 56, -0.4);
      drawCanvasDaisy(g, outW - 74, 72, 38, "#FFFFFF");
      drawCanvasDaisy(g, 74, 72, 30, "#FFE8F0");
    }

    return c.toDataURL("image/jpeg", 0.78);
  }

  function handleSelectedImageFile(file) {
    if (!file || !file.type.startsWith("image/")) {
      showToast("Please pick a valid image file.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const dataUrl = compressSourceToDataUrl(
          img,
          img.naturalWidth || img.width,
          img.naturalHeight || img.height,
          false,
          "none"
        );
        setSlotPhoto(activeSlotIndex, dataUrl);
        soundEngine.playRibbitPop();
        showToast(`Photo #${activeSlotIndex + 1} updated! 🐸`);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  photoFileInput.addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) handleSelectedImageFile(file);
    e.target.value = "";
  });

  nativeCameraInput.addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) handleSelectedImageFile(file);
    e.target.value = "";
  });

  // =========================================================================
  // LIVE FROG CAMERA BOOTH + AUTO-SHOOT SEQUENCE
  // =========================================================================
  function renderLiveCameraOverlay() {
    if (cameraOverlayType === "frog") {
      cameraOverlayLayer.innerHTML = `
        <svg viewBox="0 0 400 300" width="100%" height="100%">
          <g transform="translate(52 46) rotate(-10)">
            <circle cx="-12" cy="-12" r="9" fill="#6CCB7F" stroke="#254530" stroke-width="3"/>
            <circle cx="12" cy="-12" r="9" fill="#6CCB7F" stroke="#254530" stroke-width="3"/>
            <ellipse cx="0" cy="4" rx="22" ry="15" fill="#6CCB7F" stroke="#254530" stroke-width="3"/>
            <circle cx="-12" cy="-12" r="3" fill="#223F2C"/>
            <circle cx="12" cy="-12" r="3" fill="#223F2C"/>
            <circle cx="-12" cy="5" r="4" fill="#FF94A8"/>
            <circle cx="12" cy="5" r="4" fill="#FF94A8"/>
            <path d="M-7 6 Q0 12 7 6" fill="none" stroke="#254530" stroke-width="2.6" stroke-linecap="round"/>
          </g>
          <g transform="translate(348 46) rotate(10)">
            <circle cx="-12" cy="-12" r="9" fill="#8FE0B5" stroke="#254530" stroke-width="3"/>
            <circle cx="12" cy="-12" r="9" fill="#8FE0B5" stroke="#254530" stroke-width="3"/>
            <ellipse cx="0" cy="4" rx="22" ry="15" fill="#8FE0B5" stroke="#254530" stroke-width="3"/>
            <circle cx="-12" cy="-12" r="3" fill="#223F2C"/>
            <circle cx="12" cy="-12" r="3" fill="#223F2C"/>
            <circle cx="-12" cy="5" r="4" fill="#FF94A8"/>
            <circle cx="12" cy="5" r="4" fill="#FF94A8"/>
            <path d="M-7 6 Q0 12 7 6" fill="none" stroke="#254530" stroke-width="2.6" stroke-linecap="round"/>
          </g>
        </svg>`;
    } else if (cameraOverlayType === "hearts") {
      cameraOverlayLayer.innerHTML = `
        <svg viewBox="0 0 400 300" width="100%" height="100%">
          <text x="24" y="54" font-size="34">💗</text>
          <text x="342" y="56" font-size="30">💖</text>
          <text x="28" y="274" font-size="26">⭐</text>
          <text x="346" y="274" font-size="26">⭐</text>
        </svg>`;
    } else if (cameraOverlayType === "pond") {
      cameraOverlayLayer.innerHTML = `
        <svg viewBox="0 0 400 300" width="100%" height="100%">
          <circle cx="42" cy="260" r="30" fill="#6CD080" stroke="#254530" stroke-width="3"/>
          <circle cx="356" cy="44" r="18" fill="#FFE066" stroke="#254530" stroke-width="3"/>
          <circle cx="44" cy="44" r="14" fill="#FFE8EE" stroke="#254530" stroke-width="3"/>
        </svg>`;
    } else {
      cameraOverlayLayer.innerHTML = "";
    }
  }

  camOverlayPills.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-overlay]");
    if (!btn) return;
    cameraOverlayType = btn.dataset.overlay;
    camOverlayPills
      .querySelectorAll(".opt-pill")
      .forEach((b) => b.classList.toggle("active", b === btn));
    renderLiveCameraOverlay();
  });

  function stopCameraStream() {
    if (countdownTimerId) {
      clearInterval(countdownTimerId);
      countdownTimerId = null;
    }
    cameraCountdown.textContent = "";
    cameraPoseBanner.hidden = true;
    if (cameraStream) {
      cameraStream.getTracks().forEach((t) => t.stop());
      cameraStream = null;
    }
    cameraVideo.srcObject = null;
  }

  function closeCameraModal() {
    isAutoShooting = false;
    autoShootQueue = [];
    stopCameraStream();
    cameraModal.hidden = true;
  }

  async function startCameraStream() {
    stopCameraStream();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error("Camera unavailable");
    }
    cameraStream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: cameraFacing,
        width: { ideal: 1280 },
        height: { ideal: 960 },
      },
      audio: false,
    });
    cameraVideo.srcObject = cameraStream;
    cameraVideo.classList.toggle("mirrored", cameraFacing === "user");
    await cameraVideo.play();
  }

  async function openCameraBooth(slotIdx) {
    activeSlotIndex = slotIdx;
    const count = getSlotCount(currentRecord.photostrip.layout);
    cameraStatusText.textContent = isAutoShooting
      ? `Auto-Shoot · Photo #${slotIdx + 1} of ${count}`
      : `Photo #${slotIdx + 1} of ${count}`;
    renderLiveCameraOverlay();
    cameraModal.hidden = false;

    try {
      await startCameraStream();
      if (isAutoShooting) {
        runCountdownAndSnap();
      }
    } catch {
      closeCameraModal();
      showToast("Opening phone camera / gallery picker...");
      nativeCameraInput.click();
    }
  }

  function snapCameraFrame() {
    if (!cameraVideo.videoWidth || !cameraVideo.videoHeight) return;
    cameraFlash.classList.remove("flash-on");
    void cameraFlash.offsetWidth;
    cameraFlash.classList.add("flash-on");
    soundEngine.playShutter();

    const dataUrl = compressSourceToDataUrl(
      cameraVideo,
      cameraVideo.videoWidth,
      cameraVideo.videoHeight,
      cameraFacing === "user",
      cameraOverlayType
    );
    const targetIdx = activeSlotIndex;
    setSlotPhoto(targetIdx, dataUrl);

    if (isAutoShooting && autoShootQueue.length > 0) {
      const nextSlot = autoShootQueue.shift();
      const total = autoShootTotal;
      cameraPoseBanner.hidden = false;
      cameraPoseBanner.textContent = `Cute! Next pose (#${nextSlot + 1}/${total})...`;
      activeSlotIndex = nextSlot;
      cameraStatusText.textContent = `Auto-Shoot · Photo #${nextSlot + 1} of ${total}`;

      setTimeout(() => {
        if (!isAutoShooting || cameraModal.hidden) return;
        cameraPoseBanner.hidden = true;
        runCountdownAndSnap();
      }, 1050);
    } else if (isAutoShooting) {
      // Finished all auto-shoot slots!
      setTimeout(() => {
        closeCameraModal();
        soundEngine.playCelebration();
        const r = photostripCanvas.getBoundingClientRect();
        burstConfetti(r.left + r.width / 2, r.top + r.height * 0.4, 58, true);
        showToast("All photos snapped! Your 9:16 strip is ready! 🐸♥");
      }, 320);
    } else {
      setTimeout(() => {
        closeCameraModal();
        showToast(`Photo #${targetIdx + 1} captured! 🐸`);
      }, 240);
    }
  }

  function runCountdownAndSnap() {
    if (countdownTimerId) return;
    let count = 3;
    cameraCountdown.textContent = String(count);
    soundEngine.playNote(520, 0, 0.14, 0.025, "triangle");

    countdownTimerId = setInterval(() => {
      if (cameraModal.hidden) {
        clearInterval(countdownTimerId);
        countdownTimerId = null;
        return;
      }
      count -= 1;
      if (count > 0) {
        cameraCountdown.textContent = String(count);
        soundEngine.playNote(520, 0, 0.14, 0.025, "triangle");
      } else {
        clearInterval(countdownTimerId);
        countdownTimerId = null;
        cameraCountdown.textContent = "";
        snapCameraFrame();
      }
    }, 850);
  }

  autoShootBtn.addEventListener("click", () => {
    if (!currentRecord) return;
    const count = getSlotCount(currentRecord.photostrip.layout);
    const empties = [];
    for (let i = 0; i < count; i++) {
      if (!currentRecord.photos[i]) empties.push(i);
    }

    let targets = empties;
    if (targets.length === 0) {
      if (!window.confirm("All slots are filled! Retake all photos from Photo #1?")) {
        return;
      }
      targets = Array.from({ length: count }, (_, i) => i);
    }

    isAutoShooting = true;
    autoShootTotal = count;
    const first = targets.shift();
    autoShootQueue = targets;
    openCameraBooth(first);
  });

  closeCameraBtn.addEventListener("click", closeCameraModal);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!cameraModal.hidden) closeCameraModal();
      if (!slotSheetModal.hidden) closeSlotSheet();
    }
  });
  cameraModal.addEventListener("click", (e) => {
    if (e.target === cameraModal) closeCameraModal();
  });
  flipCameraBtn.addEventListener("click", async () => {
    cameraFacing = cameraFacing === "user" ? "environment" : "user";
    try {
      await startCameraStream();
    } catch {
      cameraFacing = cameraFacing === "user" ? "environment" : "user";
      showToast("Other camera is unavailable on this device");
    }
  });
  shutterBtn.addEventListener("click", snapCameraFrame);
  timerShutterBtn.addEventListener("click", runCountdownAndSnap);
  cameraNativeFallbackBtn.addEventListener("click", () => {
    closeCameraModal();
    photoFileInput.click();
  });

  soundToggle.addEventListener("click", () => soundEngine.toggle());

  // =========================================================================
  // BOOTSTRAP
  // =========================================================================
  function init() {
    hydrateConfig();
    resizeAmbientCanvas();
    initAmbientParticles();
    renderAmbientLoop();

    window.addEventListener("resize", () => {
      resizeAmbientCanvas();
      initAmbientParticles();
    });

    // Re-draw photostrip cleanly once web fonts load
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (currentRecord) renderPhotostrip();
      });
    }

    const params = new URLSearchParams(window.location.search);
    if (params.get("reset") === "1") {
      clearSavedState();
      window.history.replaceState({}, "", window.location.pathname);
    }

    const saved = loadSavedState();
    if (saved && saved.acceptedAt) {
      renderCelebration(saved, false);
    } else {
      showScreen("envelope");
    }
  }

  init();
})();
