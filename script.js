(() => {
  const cfg = window.BIRTHDAY_CONFIG || {};

  function resolveAssetPath(src) {
    return (src || "").trim();
  }

  // ---------- Sound Engine (Custom MP3 Audio + Offline Music-Box Fallback) ----------
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.isMuted = false;
      this.musicTimer = null;
      this.step = 0;
      this.started = false;
      this.bgAudio = null;
      this.usingFile = false;
      this.pausedForVideo = false;
    }

    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
    }

    playTone(freq, duration = 0.4, type = "sine", volume = 0.08, delay = 0) {
      if (this.isMuted || !this.ctx || !freq) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.05);
    }

    startAmbientMusic() {
      this.init();
      if (this.started) return;
      this.started = true;

      const file = resolveAssetPath(cfg.musicFile, "audio");
      if (file) {
        this.bgAudio = new Audio(file);
        this.bgAudio.loop = true;
        this.bgAudio.volume = typeof cfg.musicVolume === "number" ? cfg.musicVolume : 0.55;
        this.bgAudio.muted = this.isMuted;
        this.usingFile = true;
        this.bgAudio.addEventListener("error", () => {
          this.usingFile = false;
          this.startSynthLoop();
        });
        this.bgAudio.play().catch(() => {
          this.usingFile = false;
          this.startSynthLoop();
        });
        return;
      }

      this.startSynthLoop();
    }

    startSynthLoop() {
      if (!this.ctx || this.musicTimer) return;
      if (cfg.musicStyle === "dreamy") {
        const chords = [
          [261.63, 329.63, 392.0, 523.25],
          [196.0, 246.94, 293.66, 392.0],
          [220.0, 261.63, 329.63, 440.0],
          [174.61, 220.0, 261.63, 349.23]
        ];
        const tick = () => {
          if (!this.isMuted && this.ctx && !this.pausedForVideo) {
            const chordIndex = Math.floor(this.step / 4) % chords.length;
            const noteIndex = this.step % 4;
            this.playTone(chords[chordIndex][noteIndex], 1.4, "triangle", 0.045, 0);
            if (noteIndex === 0) {
              this.playTone(chords[chordIndex][0] / 2, 2.2, "sine", 0.04, 0);
            }
          }
          this.step += 1;
        };
        tick();
        this.musicTimer = setInterval(tick, 650);
        return;
      }

      // Gentle Music-Box "Happy Birthday" melody in C major
      const melody = [
        [261.63, 130.81], [261.63, 0], [293.66, 0], [261.63, 196.0], [349.23, 0], [329.63, 130.81], [0, 0],
        [261.63, 196.0], [261.63, 0], [293.66, 0], [261.63, 196.0], [392.0, 0], [349.23, 174.61], [0, 0],
        [261.63, 130.81], [261.63, 0], [523.25, 0], [440.0, 174.61], [349.23, 0], [329.63, 130.81], [293.66, 0], [0, 0],
        [466.16, 174.61], [466.16, 0], [440.0, 0], [349.23, 196.0], [392.0, 0], [349.23, 130.81], [0, 0]
      ];
      const tick = () => {
        if (!this.isMuted && this.ctx && !this.pausedForVideo) {
          const [lead, bass] = melody[this.step % melody.length];
          if (lead) this.playTone(lead, 0.75, "triangle", 0.06, 0);
          if (bass) this.playTone(bass, 1.4, "sine", 0.035, 0);
        }
        this.step += 1;
      };
      tick();
      this.musicTimer = setInterval(tick, 430);
    }

    pauseForVideo(shouldPause) {
      this.pausedForVideo = shouldPause;
      if (this.bgAudio && this.usingFile) {
        if (shouldPause) {
          this.bgAudio.pause();
        } else if (!this.isMuted) {
          this.bgAudio.play().catch(() => {});
        }
      }
    }

    toggleMute() {
      this.isMuted = !this.isMuted;
      if (this.bgAudio && this.usingFile) {
        this.bgAudio.muted = this.isMuted;
      }
      return this.isMuted;
    }

    playPop() {
      this.init();
      if (this.isMuted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.11);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.14);
    }

    playTwang() {
      this.init();
      this.playTone(196, 0.28, "triangle", 0.11, 0);
      this.playTone(392, 0.35, "sine", 0.09, 0.05);
      this.playTone(587.33, 0.5, "sine", 0.08, 0.16);
    }

    playSparkle() {
      this.init();
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        this.playTone(f, 0.45, "sine", 0.06, idx * 0.08);
      });
    }
  }

  const sound = new SoundEngine();

  // ---------- Populate Config Text ----------
  function applyConfig() {
    const recipient = (cfg.recipientName || "Friend").trim();
    const sender = (cfg.senderName || "Someone").trim();
    document.title = cfg.browserTitle || `For ${recipient} — A Birthday Surprise`;
    setText("intro-label", cfg.introLabel);
    setText("intro-recipient", recipient);
    setText("intro-subtext", `${sender} ${cfg.introSubtext || "made this — just for you."}`);
    setText("bow-top-text", cfg.bowTopText);
    setText("bow-instruction", cfg.bowInstruction);
    setText("reveal-top-text", cfg.revealTopText);
    setText("reveal-bottom-text", cfg.revealBottomText);
    setText("tree-eyebrow", cfg.treeEyebrow);
    setText("tree-name", recipient);
    setText("tree-subtext", `${cfg.treeSubtext || "and just like that, you're turning"} ${cfg.turningAge} ✨`);
    setText("cake-top-text", cfg.cakeTopText);
    setText("cake-status-text", cfg.cakeLoadingText);
    setText("cake-wish-heading", `Happy Birthday, ${recipient}!`);
    setText("cake-tap-hint", cfg.cakeTapText);
    setText("balloons-title", cfg.balloonsTitle);
    setText("balloons-subtitle", cfg.balloonsSubtitle);
    setText("balloons-footer-text", cfg.balloonsFooterText);
    setText("collage-title", cfg.collageTitle);
    setText("collage-subtitle", cfg.collageSubtitle);
    setText("btn-collage-next", cfg.collageButtonText);
    setText("memories-title", cfg.memoriesTitle);
    setText("memories-subtitle", cfg.memoriesSubtitle);
    setText("btn-memories-next", cfg.memoriesButtonText);
    setText("scratch-title", cfg.scratchTitle);
    setText("scratch-subtitle", cfg.scratchSubtitle);
    setText("btn-scratch-next", cfg.scratchButtonText);
    setText("letter-pre-title", `${cfg.letterPreTitle || "One last thing,"} ${recipient}...`);
    setText("letter-sub-title", `${sender} ${cfg.letterSubTitle || "wrote you a letter."}`);
    setText("letter-tap-text", cfg.letterTapText);
    setText("letter-greeting", cfg.letterGreeting || `Dear ${recipient},`);
    setText("letter-opening", cfg.letterOpening);
    setText("letter-closing", cfg.letterClosing);
    setText("letter-signature", `— ${sender}`);
    setText("btn-letter-next", cfg.letterButtonText);
    setText("finale-top-text", cfg.finaleTopText);
    setText("finale-name", `${recipient}!`);
    setText("finale-credit", `${cfg.finaleFooterPrefix || "Made with love, just for you —"} ${sender} 💛`);
    setText("btn-replay", cfg.finaleReplayText);
  }

  function setText(id, val) {
    const el = document.getElementById(id);
    if (el && val !== undefined) el.textContent = val;
  }

  // ---------- Scene Manager ----------
  const scenes = Array.from(document.querySelectorAll(".scene"));
  let currentSceneId = "scene-floral";
  let sceneTimers = [];

  function clearSceneTimers() {
    sceneTimers.forEach((t) => clearTimeout(t));
    sceneTimers = [];
  }

  function goToScene(id) {
    clearSceneTimers();
    const prevSceneId = currentSceneId;
    if (prevSceneId === "scene-collage" && id !== "scene-collage") {
      document.querySelectorAll("#scene-collage video").forEach((v) => v.pause());
      if (cfg.collagePauseBgMusic) sound.pauseForVideo(false);
    }
    if (prevSceneId === "scene-memories" && id !== "scene-memories") {
      document.querySelectorAll("#polaroid-carousel video").forEach((v) => v.pause());
    }
    currentSceneId = id;
    scenes.forEach((s) => s.classList.toggle("active", s.id === id));
    const active = document.getElementById(id);
    const isDark = active && active.dataset.theme === "dark";
    document.getElementById("ambient-canvas").style.opacity = isDark ? "1" : "0";

    if (id === "scene-floral") runFloralIntro();
    if (id === "scene-bow") resetBowScene();
    if (id === "scene-crimson") runCrimsonScene();
    if (id === "scene-tree") runTreeAnimation();
    if (id === "scene-cake") runCakeSequence();
    if (id === "scene-balloons") setupBalloons();
    if (id === "scene-collage") {
      if (cfg.collagePauseBgMusic) sound.pauseForVideo(true);
      setupCollage();
    }
    if (id === "scene-memories") setupMemories();
    if (id === "scene-scratch") setupScratchCards();
    if (id === "scene-letter") resetLetterScene();
    if (id === "scene-finale") runFinale();
  }

  // ---------- Ambient Starfield ----------
  const ambientCanvas = document.getElementById("ambient-canvas");
  const ambientCtx = ambientCanvas.getContext("2d");
  const stars = Array.from({ length: 75 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: Math.random() * 1.8 + 0.5,
    speedY: -(Math.random() * 0.00035 + 0.0001),
    phase: Math.random() * Math.PI * 2
  }));

  function resizeCanvas(canvas) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function loopAmbient(t) {
    ambientCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    stars.forEach((s) => {
      s.y += s.speedY;
      if (s.y < -0.02) s.y = 1.02;
      const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 0.002 + s.phase));
      ambientCtx.fillStyle = `rgba(255, 224, 165, ${alpha})`;
      ambientCtx.beginPath();
      ambientCtx.arc(s.x * window.innerWidth, s.y * window.innerHeight, s.r, 0, Math.PI * 2);
      ambientCtx.fill();
    });
    requestAnimationFrame(loopAmbient);
  }

  // ---------- Confetti Engine ----------
  const confettiCanvas = document.getElementById("confetti-canvas");
  const confettiCtx = confettiCanvas.getContext("2d");
  let particles = [];
  const confettiColors = ["#f6d57f", "#ff6b8b", "#64dfdf", "#c77dff", "#ffd166", "#ff9f68", "#ffffff"];

  function launchConfetti(x = window.innerWidth / 2, y = window.innerHeight / 2, count = 75) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 8 + 3;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.5,
        w: Math.random() * 8 + 4,
        h: Math.random() * 5 + 3,
        color: confettiColors[i % confettiColors.length],
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.2,
        life: 1
      });
    }
  }

  function loopConfetti() {
    confettiCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    particles = particles.filter((p) => p.life > 0.02 && p.y < window.innerHeight + 40);
    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.16;
      p.vx *= 0.99;
      p.rot += p.vRot;
      p.life -= 0.0085;
      confettiCtx.save();
      confettiCtx.globalAlpha = Math.max(0, p.life);
      confettiCtx.translate(p.x, p.y);
      confettiCtx.rotate(p.rot);
      confettiCtx.fillStyle = p.color;
      confettiCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      confettiCtx.restore();
    });
    requestAnimationFrame(loopConfetti);
  }

  // ---------- Scene 0: Pastel Floral Intro ----------
  function runFloralIntro() {
    const canvas = document.getElementById("floral-canvas");
    resizeCanvas(canvas);
    const ctx = canvas.getContext("2d");
    const palette = ["rgba(244, 194, 108, 0.36)", "rgba(182, 219, 200, 0.42)", "rgba(245, 198, 178, 0.4)", "rgba(235, 214, 155, 0.36)"];
    const blooms = Array.from({ length: 24 }, (_, i) => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      maxR: Math.random() * 55 + 24,
      delay: i * 45,
      color: palette[i % palette.length],
      petals: Math.random() > 0.45 ? 8 : 0
    }));

    const start = performance.now();
    function frame(now) {
      if (currentSceneId !== "scene-floral") return;
      const elapsed = now - start;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      blooms.forEach((b) => {
        const progress = Math.min(1, Math.max(0, (elapsed - b.delay) / 900));
        if (progress <= 0) return;
        const r = b.maxR * (1 - Math.pow(1 - progress, 3));
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.fillStyle = b.color;
        if (b.petals) {
          for (let p = 0; p < b.petals; p++) {
            const ang = (p / b.petals) * Math.PI * 2;
            ctx.beginPath();
            ctx.ellipse(Math.cos(ang) * r * 0.48, Math.sin(ang) * r * 0.48, r * 0.34, r * 0.2, ang, 0, Math.PI * 2);
            ctx.fill();
          }
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });
      if (elapsed < 2800) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    sceneTimers.push(setTimeout(() => goToScene("scene-unwrap"), 2600));
  }

  // ---------- Scene 1: Unwrap ----------
  document.getElementById("btn-unwrap").addEventListener("click", () => {
    sound.startAmbientMusic();
    sound.playSparkle();
    document.getElementById("sound-toggle").classList.remove("hidden");
    launchConfetti(window.innerWidth / 2, window.innerHeight / 2, 45);
    goToScene("scene-bow");
  });

  const soundBtn = document.getElementById("sound-toggle");
  soundBtn.addEventListener("click", () => {
    const muted = sound.toggleMute();
    document.getElementById("sound-icon").textContent = muted ? "🔇" : "🔊";
    document.getElementById("sound-label").textContent = muted ? "Muted" : "Music On";
  });

  // ---------- Scene 2: Cupid Bow & Heart ----------
  const bowWrapper = document.getElementById("bow-wrapper");
  const bowSvg = document.getElementById("bow-svg");
  const bowAim = document.getElementById("bow-aim");
  const bowString = document.getElementById("bow-string");
  const arrowGroup = document.getElementById("arrow-group");
  const heartTarget = document.getElementById("heart-target");
  const heartSvg = heartTarget.querySelector(".heart-svg");
  const miniBurst = document.getElementById("mini-hearts-burst");
  let bowPull = 0;
  let draggingBow = false;
  let dragStart = { x: 0, y: 0 };
  let arrowShot = false;
  let arrowAnimId = null;

  function getAimMetrics() {
    const bowRect = bowSvg.getBoundingClientRect();
    const heartRect = heartSvg.getBoundingClientRect();
    const bowCenterX = bowRect.left + bowRect.width / 2;
    const bowCenterY = bowRect.top + bowRect.height / 2;
    const heartCenterX = heartRect.left + heartRect.width / 2;
    const heartCenterY = heartRect.top + heartRect.height * 0.48;
    const dx = heartCenterX - bowCenterX;
    const dy = heartCenterY - bowCenterY;
    const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
    const svgPerPx = bowRect.width > 0 ? 220 / bowRect.width : 1;
    const distSvg = Math.hypot(dx, dy) * svgPerPx;
    return { angleDeg, distSvg };
  }

  function aimBowAtHeart() {
    const { angleDeg } = getAimMetrics();
    if (Number.isFinite(angleDeg)) {
      bowAim.setAttribute("transform", `rotate(${angleDeg.toFixed(2)} 110 105)`);
    }
  }

  function updateBowVisual(pull) {
    const clamped = Math.max(0, Math.min(46, pull));
    const ctrlX = 110 - clamped * 2;
    bowString.setAttribute("d", `M 110 32 Q ${ctrlX} 105 110 178`);
    arrowGroup.setAttribute("transform", `translate(${-clamped}, 0)`);
  }

  function resetBowScene() {
    if (arrowAnimId) cancelAnimationFrame(arrowAnimId);
    bowPull = 0;
    draggingBow = false;
    arrowShot = false;
    heartTarget.classList.remove("hit");
    miniBurst.innerHTML = "";
    arrowGroup.style.transition = "none";
    arrowGroup.style.opacity = "1";
    updateBowVisual(0);
    requestAnimationFrame(aimBowAtHeart);
  }

  function fireArrow() {
    if (arrowShot) return;
    arrowShot = true;
    aimBowAtHeart();
    sound.playTwang();
    bowString.setAttribute("d", "M 110 32 Q 110 105 110 178");

    const { distSvg } = getAimMetrics();
    const startX = -Math.max(0, Math.min(46, bowPull));
    const targetX = Math.max(80, distSvg - 98); // arrowhead tip sits at x=208 (98 units from center 110)
    const duration = 270;
    const startTime = performance.now();

    function stepArrow(now) {
      if (currentSceneId !== "scene-bow") return;
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const curX = startX + (targetX - startX) * eased;
      arrowGroup.setAttribute("transform", `translate(${curX.toFixed(1)}, 0)`);

      if (t < 1) {
        arrowAnimId = requestAnimationFrame(stepArrow);
      } else {
        arrowGroup.style.transition = "opacity 0.35s ease 0.15s";
        arrowGroup.style.opacity = "0";
        heartTarget.classList.add("hit");
        sound.playSparkle();
        for (let i = 0; i < 14; i++) {
          const el = document.createElement("span");
          el.className = "mini-heart";
          el.textContent = i % 2 === 0 ? "❤️" : "💖";
          const ang = (i / 14) * Math.PI * 2;
          const dist = 55 + Math.random() * 55;
          el.style.setProperty("--tx", `${Math.cos(ang) * dist}px`);
          el.style.setProperty("--ty", `${Math.sin(ang) * dist}px`);
          miniBurst.appendChild(el);
        }
        sceneTimers.push(setTimeout(() => goToScene("scene-crimson"), 820));
      }
    }

    arrowAnimId = requestAnimationFrame(stepArrow);
  }

  bowWrapper.addEventListener("pointerdown", (e) => {
    if (arrowShot) return;
    draggingBow = true;
    dragStart = { x: e.clientX, y: e.clientY };
    bowWrapper.setPointerCapture(e.pointerId);
  });

  bowWrapper.addEventListener("pointermove", (e) => {
    if (!draggingBow || arrowShot) return;
    const dx = dragStart.x - e.clientX;
    const dy = e.clientY - dragStart.y;
    bowPull = Math.max(0, Math.hypot(dx, dy) * 0.65);
    updateBowVisual(bowPull);
  });

  bowWrapper.addEventListener("pointerup", () => {
    if (!draggingBow || arrowShot) return;
    draggingBow = false;
    if (bowPull < 12) {
      // Quick auto-draw on tap so mobile/click users never get stuck
      bowPull = 32;
      updateBowVisual(bowPull);
      sceneTimers.push(setTimeout(fireArrow, 120));
    } else {
      fireArrow();
    }
  });

  // ---------- Scene 3: Crimson Splash ----------
  function runCrimsonScene() {
    sceneTimers.push(setTimeout(() => goToScene("scene-tree"), 3400));
  }
  document.getElementById("scene-crimson").addEventListener("click", () => {
    goToScene("scene-tree");
  });

  // ---------- Scene 4: Blooming Heart Tree ----------
  let treeAnimId = null;
  function runTreeAnimation() {
    if (treeAnimId) cancelAnimationFrame(treeAnimId);
    const canvas = document.getElementById("tree-canvas");
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = Math.max(300, rect.width);
    const H = Math.max(300, rect.height);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = W * 0.52;
    const baseY = H * 0.94;
    const canopyY = H * 0.42;
    const scale = Math.min(W, H) * 0.0115;

    // Generate heart canopy points
    const leafColors = ["#ff6b8b", "#ff8fa3", "#ffb5a7", "#ffd166", "#f4a261", "#fb8500", "#ff4d6d"];
    const leaves = [];
    for (let i = 0; i < 120; i++) {
      const t = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random()) * 0.92 + 0.12;
      // Classic parametric heart equation
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      leaves.push({
        x: cx + hx * scale * r,
        y: canopyY + hy * scale * r,
        size: (Math.random() * 7 + 6) * (scale / 3.8),
        color: leafColors[i % leafColors.length],
        delay: 750 + i * 11,
        rot: (Math.random() - 0.5) * 0.6
      });
    }

    const start = performance.now();

    function drawMiniHeart(x, y, s, color, rot) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.35);
      ctx.bezierCurveTo(-s, -s * 0.35, -s * 0.55, -s * 1.05, 0, -s * 0.45);
      ctx.bezierCurveTo(s * 0.55, -s * 1.05, s, -s * 0.35, 0, s * 0.35);
      ctx.fill();
      ctx.restore();
    }

    function drawBranch(x1, y1, x2, y2, width, prog) {
      if (prog <= 0) return;
      const p = Math.min(1, prog);
      const ex = x1 + (x2 - x1) * p;
      const ey = y1 + (y2 - y1) * p;
      ctx.strokeStyle = "#4b2c20";
      ctx.lineWidth = width;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(ex, ey);
      ctx.stroke();
    }

    function frame(now) {
      if (currentSceneId !== "scene-tree") return;
      const elapsed = now - start;
      ctx.clearRect(0, 0, W, H);

      // Trunk & Branches grow in first 850ms
      const trunkP = elapsed / 550;
      const branchP = (elapsed - 350) / 450;
      const twigP = (elapsed - 600) / 350;

      drawBranch(cx, baseY, cx, H * 0.52, 13, trunkP);
      drawBranch(cx, H * 0.62, cx - W * 0.14, H * 0.42, 7, branchP);
      drawBranch(cx, H * 0.58, cx + W * 0.14, H * 0.41, 7, branchP);
      drawBranch(cx, H * 0.54, cx - W * 0.05, H * 0.34, 5, twigP);
      drawBranch(cx, H * 0.54, cx + W * 0.06, H * 0.33, 5, twigP);
      drawBranch(cx - W * 0.14, H * 0.42, cx - W * 0.21, H * 0.32, 3.5, twigP);
      drawBranch(cx + W * 0.14, H * 0.41, cx + W * 0.21, H * 0.31, 3.5, twigP);

      // Bloom heart leaves
      let allDone = elapsed > 2600;
      leaves.forEach((l) => {
        const lp = Math.min(1, Math.max(0, (elapsed - l.delay) / 360));
        if (lp <= 0) return;
        const popScale = lp < 0.7 ? (lp / 0.7) * 1.15 : 1.15 - ((lp - 0.7) / 0.3) * 0.15;
        drawMiniHeart(l.x, l.y, l.size * popScale, l.color, l.rot);
      });

      if (!allDone) {
        treeAnimId = requestAnimationFrame(frame);
      }
    }
    treeAnimId = requestAnimationFrame(frame);
  }

  document.getElementById("btn-tree-next").addEventListener("click", () => {
    goToScene("scene-cake");
  });

  // ---------- Scene 5: Cake Building ----------
  let cakeReady = false;
  function runCakeSequence() {
    cakeReady = false;
    const plate = document.getElementById("cake-plate");
    const l1 = document.getElementById("cake-layer-1");
    const l2 = document.getElementById("cake-layer-2");
    const l3 = document.getElementById("cake-layer-3");
    const candle = document.getElementById("cake-candle");
    const flame = document.getElementById("candle-flame");
    const status = document.getElementById("cake-status-text");
    const wish = document.getElementById("cake-wish-heading");
    const hint = document.getElementById("cake-tap-hint");

    [plate, l1, l2, l3, candle].forEach((el) => el.classList.remove("show"));
    flame.classList.remove("lit");
    wish.classList.add("hidden");
    hint.classList.add("hidden");
    status.textContent = cfg.cakeLoadingText || "Baking something sweet...";

    sceneTimers.push(setTimeout(() => plate.classList.add("show"), 250));
    sceneTimers.push(setTimeout(() => { l1.classList.add("show"); sound.playPop(); }, 650));
    sceneTimers.push(setTimeout(() => { l2.classList.add("show"); sound.playPop(); }, 1100));
    sceneTimers.push(setTimeout(() => { l3.classList.add("show"); sound.playPop(); }, 1550));
    sceneTimers.push(setTimeout(() => candle.classList.add("show"), 2000));
    sceneTimers.push(
      setTimeout(() => {
        flame.classList.add("lit");
        status.textContent = cfg.cakeWishText || "Make a wish ✨";
        wish.classList.remove("hidden");
        hint.classList.remove("hidden");
        cakeReady = true;
        sound.playSparkle();
        launchConfetti(window.innerWidth / 2, window.innerHeight * 0.42, 70);
      }, 2450)
    );
  }

  document.getElementById("cake-stage").addEventListener("click", () => {
    if (cakeReady) goToScene("scene-balloons");
  });

  // ---------- Scene 6: Pop 5 Balloons ----------
  const balloonColors = [
    "radial-gradient(circle at 32% 28%, #ffd1dc, #f47296 68%, #c03960 100%)",
    "radial-gradient(circle at 32% 28%, #fff1b8, #f7c548 68%, #c98a18 100%)",
    "radial-gradient(circle at 32% 28%, #e2d4ff, #a78bfa 68%, #6d4bc4 100%)",
    "radial-gradient(circle at 32% 28%, #bef8f3, #38d9c0 68%, #168f7c 100%)",
    "radial-gradient(circle at 32% 28%, #ffe0c4, #fb9252 68%, #c65319 100%)"
  ];

  function setupBalloons() {
    const sky = document.getElementById("balloons-sky");
    const list = document.getElementById("reasons-list");
    const footer = document.getElementById("balloons-footer");
    sky.innerHTML = "";
    list.innerHTML = "";
    footer.classList.add("hidden");

    const reasons = cfg.balloonReasons || [];
    let poppedCount = 0;

    reasons.forEach((reason, idx) => {
      const btn = document.createElement("button");
      btn.className = "balloon-btn";
      btn.style.animationDelay = `${idx * 0.25}s`;
      btn.setAttribute("aria-label", `Pop balloon ${idx + 1}`);

      const oval = document.createElement("div");
      oval.className = "balloon-oval";
      oval.style.background = balloonColors[idx % balloonColors.length];

      const string = document.createElement("div");
      string.className = "balloon-string";

      btn.appendChild(oval);
      btn.appendChild(string);

      btn.addEventListener("click", () => {
        if (btn.classList.contains("popped")) return;
        btn.classList.add("popped");
        sound.playPop();

        const rect = btn.getBoundingClientRect();
        launchConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2, 26);

        poppedCount += 1;
        const card = document.createElement("div");
        card.className = "reason-card";
        card.innerHTML = `
          <div>
            <span class="reason-tag">REASON NO. ${poppedCount} 💫</span>
            <span class="reason-text">${escapeHtml(reason)}</span>
          </div>
          <span class="reason-spark">✦</span>
        `;
        list.appendChild(card);

        if (poppedCount === reasons.length) {
          sceneTimers.push(
            setTimeout(() => {
              footer.classList.remove("hidden");
              sound.playSparkle();
            }, 450)
          );
        }
      });

      sky.appendChild(btn);
    });
  }

  document.getElementById("btn-balloons-next").addEventListener("click", () => {
    goToScene("scene-collage");
  });

  // ---------- Scene 6.5: Multi-Photo Filmstrip Wall + Aurora Constellation BG ----------
  const collagePalettes = [
    "linear-gradient(135deg, #ff758f, #ff7eb3)",
    "linear-gradient(135deg, #f6d365, #fda085)",
    "linear-gradient(135deg, #84fab0, #8fd3f4)",
    "linear-gradient(135deg, #a18cd1, #fbc2eb)",
    "linear-gradient(135deg, #f093fb, #f5576c)"
  ];

  let collageBgAnimId = null;
  const collagePointer = { x: -9999, y: -9999, active: false };
  const collageSceneEl = document.getElementById("scene-collage");
  collageSceneEl.addEventListener("pointermove", (e) => {
    collagePointer.x = e.clientX;
    collagePointer.y = e.clientY;
    collagePointer.active = true;
  });
  collageSceneEl.addEventListener("pointerleave", () => {
    collagePointer.active = false;
  });

  function runCollageBackground() {
    if (collageBgAnimId) cancelAnimationFrame(collageBgAnimId);
    const canvas = document.getElementById("collage-bg-canvas");
    resizeCanvas(canvas);
    const ctx = canvas.getContext("2d");

    const nodes = Array.from({ length: 42 }, (_, i) => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.38,
      r: Math.random() * 2.2 + 1.1,
      hue: i % 3 === 0 ? "246, 213, 127" : i % 3 === 1 ? "255, 138, 174" : "188, 148, 255",
      phase: Math.random() * Math.PI * 2
    }));

    const bokehOrbs = Array.from({ length: 7 }, (_, i) => ({
      xRatio: 0.1 + (i / 6) * 0.8,
      yRatio: 0.2 + ((i * 37) % 60) / 100,
      r: 110 + (i % 3) * 55,
      color: i % 2 === 0 ? "rgba(255, 110, 160, 0.11)" : "rgba(246, 200, 110, 0.09)",
      speed: 0.0005 + i * 0.00015,
      phase: i * 1.1
    }));

    function frame(t) {
      if (currentSceneId !== "scene-collage") {
        collageBgAnimId = null;
        return;
      }
      const W = window.innerWidth;
      const H = window.innerHeight;
      ctx.clearRect(0, 0, W, H);

      // 1. Soft drifting bokeh light-leaks
      bokehOrbs.forEach((orb) => {
        const ox = orb.xRatio * W + Math.sin(t * orb.speed + orb.phase) * 55;
        const oy = orb.yRatio * H + Math.cos(t * orb.speed * 0.8 + orb.phase) * 35;
        const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, orb.r);
        g.addColorStop(0, orb.color);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(ox, oy, orb.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // 2. Flowing Aurora Ribbons
      const ribbons = [
        { yBase: H * 0.28, amp: 42, freq: 0.003, speed: 0.0008, color: "rgba(255, 120, 175, 0.12)" },
        { yBase: H * 0.52, amp: 52, freq: 0.0024, speed: 0.0006, color: "rgba(180, 130, 255, 0.11)" },
        { yBase: H * 0.74, amp: 38, freq: 0.0034, speed: 0.0009, color: "rgba(246, 205, 120, 0.10)" }
      ];
      ribbons.forEach((rb) => {
        ctx.beginPath();
        ctx.moveTo(0, H);
        for (let x = 0; x <= W; x += 28) {
          const y =
            rb.yBase +
            Math.sin(x * rb.freq + t * rb.speed) * rb.amp +
            Math.cos(x * rb.freq * 0.6 - t * rb.speed * 1.2) * (rb.amp * 0.5);
          ctx.lineTo(x, y);
        }
        ctx.lineTo(W, H);
        ctx.closePath();
        const grad = ctx.createLinearGradient(0, rb.yBase - 60, 0, H);
        grad.addColorStop(0, rb.color);
        grad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = grad;
        ctx.fill();
      });

      // 3. Constellation Fireflies + Interactive Pointer Threads
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > W) n.vx *= -1;
        if (n.y < 0 || n.y > H) n.vy *= -1;

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const d = Math.hypot(n.x - m.x, n.y - m.y);
          if (d < 125) {
            const lineAlpha = (1 - d / 125) * 0.22;
            ctx.strokeStyle = `rgba(246, 213, 127, ${lineAlpha})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.stroke();
          }
        }

        if (collagePointer.active) {
          const pd = Math.hypot(n.x - collagePointer.x, n.y - collagePointer.y);
          if (pd < 165) {
            const pAlpha = (1 - pd / 165) * 0.45;
            ctx.strokeStyle = `rgba(255, 175, 204, ${pAlpha})`;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(collagePointer.x, collagePointer.y);
            ctx.stroke();
          }
        }

        const glow = 0.45 + 0.5 * Math.sin(t * 0.003 + n.phase);
        ctx.fillStyle = `rgba(${n.hue}, ${glow})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }

      collageBgAnimId = requestAnimationFrame(frame);
    }

    collageBgAnimId = requestAnimationFrame(frame);
  }

  function isVideoSource(src) {
    return /\.(mp4|webm|ogg|mov|m4v)(\?.*)?$/i.test((src || "").trim());
  }

  function createSilentAutoplayVideo(src, onError, autoPlayNow = true) {
    const video = document.createElement("video");
    video.src = src;
    video.autoplay = autoPlayNow;
    video.loop = true;
    video.muted = true;
    video.defaultMuted = true;
    video.volume = 0;
    video.playsInline = true;
    video.preload = "auto";
    video.controls = false;
    video.disablePictureInPicture = true;
    video.setAttribute("muted", "");
    if (autoPlayNow) video.setAttribute("autoplay", "");
    video.setAttribute("loop", "");
    video.setAttribute("playsinline", "");
    video.addEventListener("volumechange", () => {
      if (!video.muted || video.volume !== 0) {
        video.muted = true;
        video.volume = 0;
      }
    });
    if (onError) video.addEventListener("error", onError);
    if (autoPlayNow) {
      const startPlay = () => {
        video.muted = true;
        video.volume = 0;
        video.play().catch(() => {});
      };
      video.addEventListener("loadeddata", startPlay, { once: true });
      startPlay();
    }
    return video;
  }

  function setupCollage() {
    runCollageBackground();
    const row1 = document.getElementById("filmstrip-row-1");
    const row2 = document.getElementById("filmstrip-row-2");
    const lightbox = document.getElementById("photo-lightbox");
    row1.innerHTML = "";
    row2.innerHTML = "";
    lightbox.classList.add("hidden");

    const raw = cfg.collagePhotos || [];
    const normalized = raw.map((item, idx) => {
      if (typeof item === "string") {
        return isVideoSource(item)
          ? { image: "", video: item, caption: `Memory #${idx + 1} ✨`, position: "" }
          : { image: item, video: "", caption: `Memory #${idx + 1} ✨`, position: "" };
      }
      const explicitVideo = item.video || "";
      const imageAsVideo = !explicitVideo && isVideoSource(item.image) ? item.image : "";
      const video = explicitVideo || imageAsVideo;
      return {
        image: video ? "" : item.image || "",
        video,
        caption: item.caption || `Memory #${idx + 1} ✨`,
        position: item.position || ""
      };
    });
    if (!normalized.length) return;

    const half = Math.ceil(normalized.length / 2);
    const firstList = normalized.slice(0, half);
    const secondList = normalized.slice(half).length ? normalized.slice(half) : normalized;

    const buildRow = (target, list, offset) => {
      // Ensure enough tiles before duplicating for seamless -50% infinite loop
      let expanded = [...list];
      while (expanded.length < 6) {
        expanded = expanded.concat(list);
      }
      const doubled = expanded.concat(expanded);
      doubled.forEach((item, i) => {
        const tile = document.createElement("button");
        tile.type = "button";
        tile.className = "collage-tile";
        const palette = collagePalettes[(i + offset) % collagePalettes.length];

        const renderArt = () => {
          tile.innerHTML = "";
          const art = document.createElement("div");
          art.className = "collage-art";
          art.style.background = palette;
          art.innerHTML = `${item.video ? "🎬" : "📸"}<span>${escapeHtml(item.caption)}</span>`;
          tile.appendChild(art);
        };

        const appendCaption = () => {
          if (item.caption) {
            const cap = document.createElement("span");
            cap.className = "collage-tile-cap";
            cap.textContent = item.caption;
            tile.appendChild(cap);
          }
        };

        if (item.video) {
          const video = createSilentAutoplayVideo(resolveAssetPath(item.video, "vedio"), renderArt);
          if (item.position) video.style.objectPosition = item.position;
          tile.appendChild(video);
          appendCaption();
        } else if (item.image) {
          const img = document.createElement("img");
          img.src = resolveAssetPath(item.image, "img");
          img.alt = item.caption;
          if (item.position) img.style.objectPosition = item.position;
          img.onerror = renderArt;
          tile.appendChild(img);
          appendCaption();
        } else {
          renderArt();
        }

        tile.addEventListener("click", () => openLightbox(item, palette));
        target.appendChild(tile);
      });
    };

    buildRow(row1, firstList, 0);
    buildRow(row2, secondList, 2);
  }

  function openLightbox(item, palette) {
    sound.playPop();
    const lightbox = document.getElementById("photo-lightbox");
    const media = document.getElementById("lightbox-media");
    const cap = document.getElementById("lightbox-caption");
    media.innerHTML = "";
    const renderFallback = () => {
      media.innerHTML = "";
      const art = document.createElement("div");
      art.className = "collage-art";
      art.style.background = palette;
      art.innerHTML = `${item.video ? "🎬" : "📸"}<span>${escapeHtml(item.caption)}</span>`;
      media.appendChild(art);
    };

    if (item.video) {
      const video = createSilentAutoplayVideo(resolveAssetPath(item.video, "vedio"), renderFallback);
      media.appendChild(video);
    } else if (item.image) {
      const img = document.createElement("img");
      img.src = resolveAssetPath(item.image, "img");
      img.alt = item.caption || "";
      img.onerror = renderFallback;
      media.appendChild(img);
    } else {
      renderFallback();
    }
    cap.textContent = item.caption || "";
    lightbox.classList.remove("hidden");
  }

  function closeLightbox() {
    const lightbox = document.getElementById("photo-lightbox");
    const media = document.getElementById("lightbox-media");
    media.querySelectorAll("video").forEach((v) => v.pause());
    media.innerHTML = "";
    lightbox.classList.add("hidden");
  }

  document.getElementById("lightbox-close").addEventListener("click", closeLightbox);
  document.getElementById("photo-lightbox").addEventListener("click", (e) => {
    if (e.target.id === "photo-lightbox") {
      closeLightbox();
    }
  });
  document.getElementById("btn-collage-next").addEventListener("click", () => {
    closeLightbox();
    goToScene("scene-memories");
  });

  // ---------- Scene 7: Memory Lane Carousel ----------
  let memoryIndex = 0;
  const artThemes = {
    sunset: { bg: "linear-gradient(135deg, #ff7e5f, #feb47b)", emoji: "🌊", label: "Golden Waves" },
    cozy: { bg: "linear-gradient(135deg, #c79081, #dfa579)", emoji: "☕", label: "Lazy Mornings" },
    roses: { bg: "linear-gradient(135deg, #e53958, #ff758f)", emoji: "🌹", label: "Favorite Smile" },
    night: { bg: "linear-gradient(135deg, #2b1e4a, #6441a5)", emoji: "✨", label: "Starry Drives" },
    golden: { bg: "linear-gradient(135deg, #d4a34a, #f6d57f)", emoji: "💛", label: "Forever Us" }
  };

  function setupMemories() {
    const carousel = document.getElementById("polaroid-carousel");
    const dots = document.getElementById("carousel-dots");
    carousel.innerHTML = "";
    dots.innerHTML = "";
    memoryIndex = 0;

    const items = cfg.memories || [];
    items.forEach((m, idx) => {
      const card = document.createElement("div");
      card.className = "polaroid-card";
      card.style.setProperty("--tilt", `${idx % 2 === 0 ? -3 : 3}deg`);

      const photo = document.createElement("div");
      photo.className = "polaroid-photo";

      const renderFallbackArt = () => {
        photo.innerHTML = "";
        const theme = artThemes[m.theme] || artThemes.sunset;
        const art = document.createElement("div");
        art.className = "polaroid-art";
        art.style.background = theme.bg;
        art.innerHTML = `${theme.emoji}<span>${escapeHtml(theme.label)}</span>`;
        photo.appendChild(art);
      };

      if (m.video) {
        const video = createSilentAutoplayVideo(resolveAssetPath(m.video, "vedio"), renderFallbackArt, false);
        video.addEventListener("loadeddata", () => {
          if (card.classList.contains("is-center") && currentSceneId === "scene-memories") {
            video.muted = true;
            video.volume = 0;
            video.play().catch(() => {});
          }
        });
        photo.appendChild(video);
      } else if (m.image) {
        const img = document.createElement("img");
        img.src = resolveAssetPath(m.image, "img");
        img.alt = m.caption || "Memory";
        img.onerror = renderFallbackArt;
        photo.appendChild(img);
      } else {
        renderFallbackArt();
      }

      const cap = document.createElement("p");
      cap.className = "polaroid-caption";
      cap.textContent = m.caption || "";

      card.appendChild(photo);
      card.appendChild(cap);
      card.addEventListener("click", () => updateMemoryPosition(idx));
      carousel.appendChild(card);

      const dot = document.createElement("button");
      dot.className = "carousel-dot";
      dot.setAttribute("aria-label", `Memory ${idx + 1}`);
      dot.addEventListener("click", () => updateMemoryPosition(idx));
      dots.appendChild(dot);
    });

    updateMemoryPosition(0);
  }

  function updateMemoryPosition(idx) {
    const items = cfg.memories || [];
    if (!items.length) return;
    memoryIndex = Math.max(0, Math.min(items.length - 1, idx));
    const carousel = document.getElementById("polaroid-carousel");
    const cards = Array.from(carousel.children);
    const dots = Array.from(document.getElementById("carousel-dots").children);

    const cardWidth = cards[0] ? cards[0].offsetWidth + 24 : 274;
    carousel.style.transform = `translateX(${-memoryIndex * cardWidth}px)`;

    cards.forEach((c, i) => {
      const isCenter = i === memoryIndex;
      c.classList.toggle("is-center", isCenter);
      const vid = c.querySelector("video");
      if (vid) {
        if (isCenter) {
          vid.muted = true;
          vid.volume = 0;
          vid.play().catch(() => {});
        } else {
          vid.pause();
        }
      }
    });
    dots.forEach((d, i) => d.classList.toggle("active", i === memoryIndex));
  }

  document.getElementById("mem-prev").addEventListener("click", () => updateMemoryPosition(memoryIndex - 1));
  document.getElementById("mem-next").addEventListener("click", () => updateMemoryPosition(memoryIndex + 1));

  // Touch swipe support for memories
  const memViewport = document.getElementById("polaroid-viewport");
  let swipeStartX = 0;
  memViewport.addEventListener("pointerdown", (e) => {
    swipeStartX = e.clientX;
  });
  memViewport.addEventListener("pointerup", (e) => {
    const diff = swipeStartX - e.clientX;
    if (Math.abs(diff) > 36) {
      updateMemoryPosition(memoryIndex + (diff > 0 ? 1 : -1));
    }
  });

  document.getElementById("btn-memories-next").addEventListener("click", () => {
    document.querySelectorAll("#polaroid-carousel video").forEach((v) => v.pause());
    sound.pauseForVideo(false);
    goToScene("scene-scratch");
  });

  // ---------- Scene 7.5: Scratch-Off Birthday Coupons ----------
  function setupScratchCards() {
    const grid = document.getElementById("scratch-grid");
    const revealBtn = document.getElementById("btn-scratch-reveal");
    const nextBtn = document.getElementById("btn-scratch-next");
    grid.innerHTML = "";
    nextBtn.classList.add("hidden");
    revealBtn.classList.remove("hidden");

    const coupons = cfg.scratchCoupons || [];
    let unlockedCount = 0;

    const checkAllUnlocked = () => {
      if (unlockedCount >= coupons.length) {
        revealBtn.classList.add("hidden");
        nextBtn.classList.remove("hidden");
      }
    };

    coupons.forEach((coupon) => {
      const card = document.createElement("div");
      card.className = "scratch-card";

      const badge = document.createElement("span");
      badge.className = "scratch-badge";
      badge.textContent = coupon.badge || " ";

      const reward = document.createElement("p");
      reward.className = "scratch-reward";
      reward.textContent = coupon.text || "";

      const canvas = document.createElement("canvas");
      canvas.className = "scratch-canvas";

      card.appendChild(badge);
      card.appendChild(reward);
      card.appendChild(canvas);
      grid.appendChild(card);

      // Paint shimmering gold foil once laid out
      requestAnimationFrame(() => {
        const rect = card.getBoundingClientRect();
        const w = Math.max(210, Math.round(rect.width));
        const h = Math.max(130, Math.round(rect.height));
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");

        const grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, "#f8da85");
        grad.addColorStop(0.5, "#df9d3d");
        grad.addColorStop(1, "#f6d57f");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        // Subtle diagonal foil sheen stripes
        ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
        for (let sx = -h; sx < w + h; sx += 26) {
          ctx.beginPath();
          ctx.moveTo(sx, 0);
          ctx.lineTo(sx + 10, 0);
          ctx.lineTo(sx - h + 10, h);
          ctx.lineTo(sx - h, h);
          ctx.closePath();
          ctx.fill();
        }

        ctx.fillStyle = "#3a1e0a";
        ctx.font = "700 13px 'Plus Jakarta Sans', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("✨ SCRATCH HERE ✨", w / 2, h / 2);

        let scratching = false;
        let scratchedSteps = 0;

        const unlockCard = () => {
          if (card.classList.contains("unlocked")) return;
          card.classList.add("unlocked");
          unlockedCount += 1;
          sound.playSparkle();
          const cRect = card.getBoundingClientRect();
          launchConfetti(cRect.left + cRect.width / 2, cRect.top + cRect.height / 2, 34);
          checkAllUnlocked();
        };

        const scratchAt = (e) => {
          if (!scratching || card.classList.contains("unlocked")) return;
          const cRect = canvas.getBoundingClientRect();
          const x = ((e.clientX - cRect.left) / cRect.width) * w;
          const y = ((e.clientY - cRect.top) / cRect.height) * h;

          ctx.globalCompositeOperation = "destination-out";
          ctx.beginPath();
          ctx.arc(x, y, 22, 0, Math.PI * 2);
          ctx.fill();
          scratchedSteps += 1;

          if (scratchedSteps % 6 === 0) {
            const pixels = ctx.getImageData(0, 0, w, h).data;
            let cleared = 0;
            const totalSamples = Math.floor(pixels.length / 16);
            for (let i = 3; i < pixels.length; i += 16) {
              if (pixels[i] === 0) cleared += 1;
            }
            if (cleared / totalSamples > 0.42) {
              unlockCard();
            }
          }
        };

        canvas.addEventListener("pointerdown", (e) => {
          scratching = true;
          canvas.setPointerCapture(e.pointerId);
          scratchAt(e);
        });
        canvas.addEventListener("pointermove", scratchAt);
        canvas.addEventListener("pointerup", () => {
          scratching = false;
        });
        canvas.addEventListener("pointercancel", () => {
          scratching = false;
        });
      });
    });

    revealBtn.onclick = () => {
      document.querySelectorAll("#scratch-grid .scratch-card").forEach((card) => {
        if (!card.classList.contains("unlocked")) {
          card.classList.add("unlocked");
          unlockedCount += 1;
        }
      });
      sound.playSparkle();
      launchConfetti(window.innerWidth / 2, window.innerHeight * 0.48, 55);
      checkAllUnlocked();
    };
  }

  document.getElementById("btn-scratch-next").addEventListener("click", () => {
    goToScene("scene-letter");
  });

  // ---------- Scene 8: Envelope & Typewriter Letter ----------
  function resetLetterScene() {
    document.getElementById("envelope-view").classList.remove("hidden");
    document.getElementById("envelope-box").classList.remove("open");
    document.getElementById("letter-card").classList.add("hidden");
    document.getElementById("letter-signoff").classList.add("hidden");
    document.getElementById("btn-letter-next").classList.add("hidden");
    document.getElementById("letter-body").innerHTML = "";
  }

  document.getElementById("envelope-box").addEventListener("click", () => {
    const box = document.getElementById("envelope-box");
    if (box.classList.contains("open")) return;
    box.classList.add("open");
    sound.playSparkle();

    sceneTimers.push(
      setTimeout(() => {
        document.getElementById("envelope-view").classList.add("hidden");
        document.getElementById("letter-card").classList.remove("hidden");
        typeLetterParagraphs();
      }, 700)
    );
  });

  function typeLetterParagraphs() {
    const body = document.getElementById("letter-body");
    body.innerHTML = "";
    const paragraphs = cfg.letterParagraphs || [];
    let pIndex = 0;
    let charIndex = 0;
    let currentP = null;

    function typeNext() {
      if (currentSceneId !== "scene-letter") return;
      if (pIndex >= paragraphs.length) {
        document.getElementById("letter-signoff").classList.remove("hidden");
        document.getElementById("btn-letter-next").classList.remove("hidden");
        return;
      }
      if (!currentP) {
        currentP = document.createElement("p");
        body.appendChild(currentP);
      }
      const chars = Array.from(paragraphs[pIndex]);
      charIndex += 2;
      currentP.textContent = chars.slice(0, charIndex).join("");

      if (charIndex >= chars.length) {
        pIndex += 1;
        charIndex = 0;
        currentP = null;
        sceneTimers.push(setTimeout(typeNext, 260));
      } else {
        sceneTimers.push(setTimeout(typeNext, 26));
      }
    }
    typeNext();
  }

  document.getElementById("btn-letter-next").addEventListener("click", () => {
    goToScene("scene-finale");
  });

  // ---------- Scene 9: Grand Finale ----------
  function runFinale() {
    sound.playSparkle();
    const fire = () => {
      if (currentSceneId !== "scene-finale") return;
      launchConfetti(
        window.innerWidth * (0.2 + Math.random() * 0.6),
        window.innerHeight * (0.25 + Math.random() * 0.35),
        60
      );
    };
    fire();
    sceneTimers.push(setTimeout(fire, 550));
    sceneTimers.push(setTimeout(fire, 1250));
    sceneTimers.push(setTimeout(fire, 2100));
  }

  document.getElementById("btn-replay").addEventListener("click", () => {
    goToScene("scene-floral");
  });

  function escapeHtml(str) {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  // ---------- Boot ----------
  function handleResize() {
    resizeCanvas(ambientCanvas);
    resizeCanvas(confettiCanvas);
    if (currentSceneId === "scene-floral") resizeCanvas(document.getElementById("floral-canvas"));
    if (currentSceneId === "scene-bow" && !arrowShot) aimBowAtHeart();
    if (currentSceneId === "scene-memories") updateMemoryPosition(memoryIndex);
  }

  window.addEventListener("resize", handleResize);
  applyConfig();
  handleResize();
  requestAnimationFrame(loopAmbient);
  requestAnimationFrame(loopConfetti);
  goToScene("scene-floral");
})();
