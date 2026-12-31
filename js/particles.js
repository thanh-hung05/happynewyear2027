/**
 * ============================================================================
 * 60–120 FPS ADAPTIVE PARTICLE & CINEMATIC FIREWORKS ENGINE
 * ============================================================================
 * - Delta-time synchronized via performance.now() and requestAnimationFrame
 * - Object pooling for zero-GC-spike rendering
 * - Adaptive quality tiers: high | balanced | performance
 * - Handles tab visibility changes & prefers-reduced-motion cleanly
 * ============================================================================
 */
(function (global) {
  "use strict";

  const PALETTE = {
    ice: "#DDF4FF",
    sky: "#75C9F0",
    pearl: "#F7FCFF",
    silver: "#C9DCE8",
    gold: "#E8D39A",
    royal: "#1677B8"
  };

  const QUALITY_PRESETS = {
    high: {
      starCount: 95,
      moteCount: 38,
      petalCount: 10,
      maxSparks: 620,
      maxHearts: 180,
      maxRockets: 14,
      dprCap: 2,
      fireworkSparksRange: [44, 72]
    },
    balanced: {
      starCount: 62,
      moteCount: 22,
      petalCount: 6,
      maxSparks: 360,
      maxHearts: 105,
      maxRockets: 9,
      dprCap: 1.5,
      fireworkSparksRange: [30, 48]
    },
    performance: {
      starCount: 36,
      moteCount: 12,
      petalCount: 0,
      maxSparks: 160,
      maxHearts: 52,
      maxRockets: 5,
      dprCap: 1,
      fireworkSparksRange: [18, 28]
    }
  };

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function pick(arr) {
    return arr[(Math.random() * arr.length) | 0];
  }

  class OceanParticleEngine {
    constructor(canvas, options = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d", { alpha: true });
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = 1;

      this.reducedMotion = Boolean(options.reducedMotion);
      this.quality = this.detectInitialQuality();
      this.manualQuality = null;

      // Pools
      this.stars = [];
      this.motes = [];
      this.petals = [];
      this.sparks = [];
      this.hearts = [];
      this.rockets = [];

      // Engine lifecycle state
      this.rafId = null;
      this.running = false;
      this.pausedByVisibility = false;
      this.lastTime = 0;

      // Fireworks show scheduler (time-based, never setInterval)
      this.fireworkShowActive = false;
      this.fireworkElapsed = 0;
      this.fireworkNextLaunch = 0;
      this.fireworkDensity = 1; // 1 = full show, 0.35 = gentle fade

      // Adaptive performance tracking
      this.frameTimes = new Float32Array(50);
      this.frameIndex = 0;
      this.frameCount = 0;
      this.lastQualitySwitch = 0;

      this.initPools();
      this.resize();
      this.bindEvents();
    }

    detectInitialQuality() {
      if (this.reducedMotion) return "performance";
      const cores = navigator.hardwareConcurrency || 4;
      const mem = navigator.deviceMemory || 4;
      const isSmall = window.innerWidth < 640;
      if (cores <= 2 || mem <= 2) return "performance";
      if (isSmall || cores <= 4 || mem <= 4) return "balanced";
      return "high";
    }

    getPreset() {
      return QUALITY_PRESETS[this.quality] || QUALITY_PRESETS.balanced;
    }

    setQuality(mode, isManual = false) {
      if (!QUALITY_PRESETS[mode]) return;
      if (isManual) this.manualQuality = mode;
      this.quality = mode;
      document.body.setAttribute("data-quality", mode);
      this.resize();
      this.trimOrFillAmbientPools();
      if (typeof this.onQualityChange === "function") {
        this.onQualityChange(mode);
      }
    }

    setReducedMotion(flag) {
      this.reducedMotion = Boolean(flag);
      if (this.reducedMotion) {
        this.fireworkShowActive = false;
        this.setQuality("performance", false);
      } else {
        this.setQuality(this.manualQuality || this.detectInitialQuality(), false);
      }
    }

    initPools() {
      const maxPreset = QUALITY_PRESETS.high;
      for (let i = 0; i < maxPreset.maxSparks; i++) {
        this.sparks.push({
          active: false,
          x: 0,
          y: 0,
          vx: 0,
          vy: 0,
          size: 2,
          alpha: 1,
          life: 0,
          maxLife: 1,
          gravity: 50,
          drag: 0.985,
          color: PALETTE.ice,
          twinkle: 0
        });
      }
      for (let i = 0; i < maxPreset.maxHearts; i++) {
        this.hearts.push({
          active: false,
          x: 0,
          y: 0,
          vx: 0,
          vy: 0,
          size: 10,
          alpha: 1,
          baseAlpha: 1,
          rot: 0,
          vRot: 0,
          life: 0,
          maxLife: 2,
          layer: 1, // 0 bg, 1 mid, 2 fg
          color: PALETTE.ice
        });
      }
      for (let i = 0; i < maxPreset.maxRockets; i++) {
        this.rockets.push({
          active: false,
          x: 0,
          y: 0,
          vx: 0,
          vy: 0,
          targetY: 160,
          scale: 1,
          color: PALETTE.gold,
          shape: "sphere",
          trailTimer: 0
        });
      }
      this.trimOrFillAmbientPools();
    }

    trimOrFillAmbientPools() {
      const preset = this.getPreset();

      while (this.stars.length < preset.starCount) {
        this.stars.push(this.createStar());
      }
      if (this.stars.length > preset.starCount) {
        this.stars.length = preset.starCount;
      }

      while (this.motes.length < preset.moteCount) {
        this.motes.push(this.createMote());
      }
      if (this.motes.length > preset.moteCount) {
        this.motes.length = preset.moteCount;
      }

      while (this.petals.length < preset.petalCount) {
        this.petals.push(this.createPetal());
      }
      if (this.petals.length > preset.petalCount) {
        this.petals.length = preset.petalCount;
      }
    }

    createStar() {
      const colors = [PALETTE.pearl, PALETTE.ice, PALETTE.silver, PALETTE.gold];
      return {
        x: Math.random() * this.width,
        y: Math.random() * (this.height * 0.78),
        size: rand(0.7, 2.2),
        baseAlpha: rand(0.25, 0.85),
        phase: rand(0, Math.PI * 2),
        speed: rand(0.8, 2.4),
        driftX: rand(-3.5, 3.5),
        color: pick(colors)
      };
    }

    createMote() {
      return {
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vx: rand(-10, 10),
        vy: rand(-22, -7),
        size: rand(1.4, 3.6),
        alpha: rand(0.18, 0.56),
        swayPhase: rand(0, Math.PI * 2),
        swayFreq: rand(0.7, 1.6),
        color: Math.random() < 0.75 ? PALETTE.sky : PALETTE.ice
      };
    }

    createPetal() {
      return {
        x: Math.random() * this.width,
        y: rand(-40, this.height),
        vx: rand(-14, 18),
        vy: rand(12, 26),
        size: rand(4, 7.5),
        rot: rand(0, Math.PI * 2),
        vRot: rand(-0.9, 0.9),
        alpha: rand(0.18, 0.42),
        color: Math.random() < 0.65 ? PALETTE.ice : PALETTE.silver
      };
    }

    resize() {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      const cap = this.getPreset().dprCap;
      this.dpr = Math.min(window.devicePixelRatio || 1, cap);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.canvas.style.width = this.width + "px";
      this.canvas.style.height = this.height + "px";
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

      for (let i = 0; i < this.stars.length; i++) {
        if (this.stars[i].x > this.width) this.stars[i].x = Math.random() * this.width;
        if (this.stars[i].y > this.height * 0.8) this.stars[i].y = Math.random() * this.height * 0.75;
      }
    }

    bindEvents() {
      this._onResize = () => this.resize();
      window.addEventListener("resize", this._onResize, { passive: true });

      this._onVisibility = () => {
        if (document.hidden) {
          this.pausedByVisibility = true;
          this.stopLoop();
        } else {
          this.pausedByVisibility = false;
          if (this.running) {
            this.lastTime = performance.now();
            this.startLoop();
          }
        }
      };
      document.addEventListener("visibilitychange", this._onVisibility);
    }

    start() {
      if (this.running) return;
      this.running = true;
      document.body.setAttribute("data-quality", this.quality);
      this.lastTime = performance.now();
      this.startLoop();
    }

    startLoop() {
      if (this.rafId !== null) return;
      const tick = (now) => {
        if (!this.running || this.pausedByVisibility) {
          this.rafId = null;
          return;
        }
        const rawDtMs = now - this.lastTime;
        this.lastTime = now;
        // Clamp delta time so returning from background tab never causes velocity spikes
        const dt = Math.min(Math.max(rawDtMs / 1000, 0.001), 0.05);

        this.trackPerformance(rawDtMs, now);
        this.update(dt, now * 0.001);
        this.render();

        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    stopLoop() {
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    destroy() {
      this.running = false;
      this.stopLoop();
      window.removeEventListener("resize", this._onResize);
      document.removeEventListener("visibilitychange", this._onVisibility);
    }

    trackPerformance(dtMs, now) {
      if (this.manualQuality || this.reducedMotion) return;
      this.frameTimes[this.frameIndex] = dtMs;
      this.frameIndex = (this.frameIndex + 1) % this.frameTimes.length;
      if (this.frameCount < this.frameTimes.length) {
        this.frameCount++;
        return;
      }
      if (now - this.lastQualitySwitch < 4500) return;

      let sum = 0;
      for (let i = 0; i < this.frameTimes.length; i++) sum += this.frameTimes[i];
      const avg = sum / this.frameTimes.length;

      if (this.quality === "high" && avg > 26) {
        this.lastQualitySwitch = now;
        this.setQuality("balanced", false);
      } else if (this.quality === "balanced" && avg > 38) {
        this.lastQualitySwitch = now;
        this.setQuality("performance", false);
      }
    }

    /* ---------------- POOL ACQUISITION HELPERS ---------------- */

    spawnSpark(cfg) {
      const limit = this.getPreset().maxSparks;
      for (let i = 0; i < limit; i++) {
        const s = this.sparks[i];
        if (!s.active) {
          s.active = true;
          s.x = cfg.x;
          s.y = cfg.y;
          s.vx = cfg.vx;
          s.vy = cfg.vy;
          s.size = cfg.size ?? 2;
          s.alpha = cfg.alpha ?? 1;
          s.life = 0;
          s.maxLife = cfg.maxLife ?? 1.2;
          s.gravity = cfg.gravity ?? 42;
          s.drag = cfg.drag ?? 0.985;
          s.color = cfg.color || PALETTE.ice;
          s.twinkle = cfg.twinkle ?? 0;
          return s;
        }
      }
      return null;
    }

    spawnHeart(cfg) {
      const limit = this.getPreset().maxHearts;
      for (let i = 0; i < limit; i++) {
        const h = this.hearts[i];
        if (!h.active) {
          h.active = true;
          h.x = cfg.x;
          h.y = cfg.y;
          h.vx = cfg.vx;
          h.vy = cfg.vy;
          h.size = cfg.size ?? 12;
          h.baseAlpha = cfg.alpha ?? 0.9;
          h.alpha = h.baseAlpha;
          h.rot = cfg.rot ?? rand(-0.4, 0.4);
          h.vRot = cfg.vRot ?? rand(-1.1, 1.1);
          h.life = 0;
          h.maxLife = cfg.maxLife ?? 2.4;
          h.layer = cfg.layer ?? 1;
          h.color = cfg.color || PALETTE.ice;
          return h;
        }
      }
      return null;
    }

    spawnRocket(cfg) {
      const limit = this.getPreset().maxRockets;
      for (let i = 0; i < limit; i++) {
        const r = this.rockets[i];
        if (!r.active) {
          r.active = true;
          r.x = cfg.x;
          r.y = cfg.y;
          r.vx = cfg.vx;
          r.vy = cfg.vy;
          r.targetY = cfg.targetY;
          r.scale = cfg.scale ?? 1;
          r.color = cfg.color || PALETTE.gold;
          r.shape = cfg.shape || "sphere";
          r.trailTimer = 0;
          return r;
        }
      }
      return null;
    }

    /* ---------------- CHOREOGRAPHED EFFECT TRIGGERS ---------------- */

    emitEnvelopeGlow(cx, cy) {
      const count = this.reducedMotion ? 8 : this.quality === "high" ? 36 : 22;
      const colors = [PALETTE.ice, PALETTE.sky, PALETTE.pearl, PALETTE.gold];
      for (let i = 0; i < count; i++) {
        const angle = rand(-Math.PI * 0.92, -Math.PI * 0.08);
        const speed = rand(45, 185);
        this.spawnSpark({
          x: cx + rand(-40, 40),
          y: cy + rand(-10, 14),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 20,
          size: rand(1.6, 3.4),
          maxLife: rand(0.8, 1.6),
          gravity: 24,
          drag: 0.97,
          color: pick(colors),
          twinkle: 1
        });
      }
    }

    triggerHeartExplosion(cx = this.width * 0.5, cy = this.height * 0.48) {
      const colors = [PALETTE.ice, PALETTE.sky, PALETTE.silver, PALETTE.gold, PALETTE.pearl];
      const multiplier = this.reducedMotion ? 0.3 : this.quality === "high" ? 1 : this.quality === "balanced" ? 0.68 : 0.42;

      // Layer 0 (Background): smaller, low opacity, drifting softly
      const bgCount = Math.round(28 * multiplier);
      for (let i = 0; i < bgCount; i++) {
        const angle = rand(0, Math.PI * 2);
        const speed = rand(40, 150);
        this.spawnHeart({
          x: cx + rand(-18, 18),
          y: cy + rand(-18, 18),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - rand(10, 50),
          size: rand(6, 10),
          alpha: rand(0.28, 0.48),
          maxLife: rand(2.2, 3.4),
          layer: 0,
          color: pick([PALETTE.silver, PALETTE.sky])
        });
      }

      // Layer 1 (Midground): medium hearts dispersing naturally in every direction
      const midCount = Math.round(42 * multiplier);
      for (let i = 0; i < midCount; i++) {
        const angle = rand(0, Math.PI * 2);
        const speed = rand(90, 260);
        const upwardBias = Math.random() < 0.45 ? rand(35, 95) : 0;
        this.spawnHeart({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - upwardBias,
          size: rand(11, 17),
          alpha: rand(0.68, 0.92),
          maxLife: rand(1.9, 2.9),
          layer: 1,
          color: pick(colors)
        });
      }

      // Layer 2 (Foreground): fewer, larger glowing hearts
      const fgCount = Math.round(14 * multiplier);
      for (let i = 0; i < fgCount; i++) {
        const angle = rand(0, Math.PI * 2);
        const speed = rand(140, 320);
        this.spawnHeart({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 35,
          size: rand(19, 26),
          alpha: rand(0.78, 0.98),
          maxLife: rand(1.6, 2.4),
          layer: 2,
          color: pick([PALETTE.ice, PALETTE.gold, PALETTE.pearl])
        });
      }

      // Stardust companion burst
      const sparkCount = Math.round(70 * multiplier);
      for (let i = 0; i < sparkCount; i++) {
        const angle = rand(0, Math.PI * 2);
        const speed = rand(70, 330);
        this.spawnSpark({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: rand(1.4, 3.2),
          maxLife: rand(1.0, 2.1),
          gravity: 30,
          drag: 0.965,
          color: pick([PALETTE.ice, PALETTE.gold, PALETTE.sky, PALETTE.pearl]),
          twinkle: 1
        });
      }
    }

    startFireworksShow(density = 1) {
      if (this.reducedMotion) return;
      this.fireworkDensity = density;
      this.fireworkShowActive = true;
      this.fireworkElapsed = 0;
      this.fireworkNextLaunch = 0.05;
    }

    setFireworksDensity(density) {
      this.fireworkDensity = density;
    }

    stopFireworksShow() {
      this.fireworkShowActive = false;
    }

    launchSingleFirework(isCenterHero = false) {
      const margin = Math.max(60, this.width * 0.12);
      const x = isCenterHero
        ? rand(this.width * 0.34, this.width * 0.66)
        : rand(margin, this.width - margin);
      const targetY = isCenterHero
        ? rand(this.height * 0.18, this.height * 0.36)
        : rand(this.height * 0.14, this.height * 0.48);

      // Depth feel: distant small bursts vs large near center bursts
      const scale = isCenterHero ? rand(1.05, 1.32) : rand(0.58, 1.12);
      const colors = [PALETTE.gold, PALETTE.ice, PALETTE.silver, PALETTE.sky, PALETTE.pearl];
      const shape = Math.random() < 0.22 ? "heart" : "sphere";

      this.spawnRocket({
        x,
        y: this.height + 10,
        vx: rand(-26, 26),
        vy: -rand(520, 690) * (0.85 + scale * 0.15),
        targetY,
        scale,
        color: pick(colors),
        shape
      });
    }

    explodeRocket(rocket) {
      const [minS, maxS] = this.getPreset().fireworkSparksRange;
      const count = Math.round(rand(minS, maxS) * rocket.scale);
      const secondary = pick([PALETTE.ice, PALETTE.gold, PALETTE.silver, PALETTE.sky]);

      if (rocket.shape === "heart") {
        for (let i = 0; i < count; i++) {
          const t = (i / count) * Math.PI * 2;
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          const speedScale = rand(7.5, 10.5) * rocket.scale;
          this.spawnSpark({
            x: rocket.x,
            y: rocket.y,
            vx: hx * speedScale,
            vy: hy * speedScale,
            size: rand(1.6, 2.8) * rocket.scale,
            maxLife: rand(1.2, 1.9),
            gravity: 54,
            drag: 0.96,
            color: i % 3 === 0 ? secondary : rocket.color,
            twinkle: 1
          });
        }
        return;
      }

      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + rand(-0.08, 0.08);
        const speed = rand(70, 260) * rocket.scale;
        this.spawnSpark({
          x: rocket.x,
          y: rocket.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: rand(1.3, 2.8) * Math.min(rocket.scale, 1.15),
          maxLife: rand(1.05, 1.95),
          gravity: 78,
          drag: 0.962,
          color: Math.random() < 0.35 ? secondary : rocket.color,
          twinkle: Math.random() < 0.6 ? 1 : 0
        });
      }
    }

    emitPointerBurst(x, y, isTouch = false) {
      if (this.reducedMotion) return;
      const heartCount = isTouch ? 3 : 2;
      const sparkCount = isTouch ? 5 : 4;
      for (let i = 0; i < heartCount; i++) {
        this.spawnHeart({
          x: x + rand(-8, 8),
          y: y + rand(-8, 8),
          vx: rand(-35, 35),
          vy: rand(-75, -30),
          size: rand(8, 13),
          alpha: 0.78,
          maxLife: rand(1.0, 1.5),
          layer: 1,
          color: pick([PALETTE.ice, PALETTE.sky, PALETTE.silver])
        });
      }
      for (let i = 0; i < sparkCount; i++) {
        this.spawnSpark({
          x,
          y,
          vx: rand(-55, 55),
          vy: rand(-75, 10),
          size: rand(1.3, 2.4),
          maxLife: rand(0.6, 1.0),
          gravity: 25,
          drag: 0.96,
          color: pick([PALETTE.ice, PALETTE.gold, PALETTE.pearl]),
          twinkle: 1
        });
      }
    }

    /* ---------------- FRAME UPDATE & DRAW ---------------- */

    update(dt, timeSec) {
      // Stars
      for (let i = 0; i < this.stars.length; i++) {
        const s = this.stars[i];
        s.phase += s.speed * dt;
        if (!this.reducedMotion) {
          s.x += s.driftX * dt;
          if (s.x < -5) s.x = this.width + 5;
          if (s.x > this.width + 5) s.x = -5;
        }
      }

      // Ambient underwater/sky motes
      if (!this.reducedMotion) {
        for (let i = 0; i < this.motes.length; i++) {
          const m = this.motes[i];
          m.swayPhase += m.swayFreq * dt;
          m.x += (m.vx + Math.sin(m.swayPhase) * 10) * dt;
          m.y += m.vy * dt;
          if (m.y < -12) {
            m.y = this.height + 12;
            m.x = Math.random() * this.width;
          }
          if (m.x < -12) m.x = this.width + 12;
          if (m.x > this.width + 12) m.x = -12;
        }

        // Sparse ocean petals
        for (let i = 0; i < this.petals.length; i++) {
          const p = this.petals[i];
          p.x += (p.vx + Math.sin(timeSec * 0.9 + i) * 9) * dt;
          p.y += p.vy * dt;
          p.rot += p.vRot * dt;
          if (p.y > this.height + 16) {
            p.y = -16;
            p.x = Math.random() * this.width;
          }
        }
      }

      // Firework show staggered scheduling (no simultaneous burst spam)
      if (this.fireworkShowActive) {
        this.fireworkElapsed += dt;
        if (this.fireworkElapsed >= this.fireworkNextLaunch) {
          this.launchSingleFirework(Math.random() < 0.45);
          const baseInterval = rand(0.45, 0.98) / Math.max(this.fireworkDensity, 0.25);
          this.fireworkNextLaunch = this.fireworkElapsed + baseInterval;
        }
      }

      // Rockets
      const rocketLimit = this.getPreset().maxRockets;
      for (let i = 0; i < rocketLimit; i++) {
        const r = this.rockets[i];
        if (!r.active) continue;
        r.x += r.vx * dt;
        r.y += r.vy * dt;
        r.vy += 170 * dt; // subtle gravity pull on rocket ascent

        r.trailTimer += dt;
        if (r.trailTimer >= 0.022) {
          r.trailTimer = 0;
          this.spawnSpark({
            x: r.x + rand(-2, 2),
            y: r.y + 4,
            vx: rand(-14, 14),
            vy: rand(18, 46),
            size: rand(1.1, 2.0),
            maxLife: rand(0.28, 0.5),
            gravity: 30,
            drag: 0.95,
            color: r.color,
            twinkle: 0
          });
        }

        if (r.y <= r.targetY || r.vy >= -40) {
          r.active = false;
          this.explodeRocket(r);
        }
      }

      // Sparks (frame-rate independent drag: Math.pow(drag, dt * 60))
      const dragPow = dt * 60;
      const sparkLimit = this.getPreset().maxSparks;
      for (let i = 0; i < sparkLimit; i++) {
        const s = this.sparks[i];
        if (!s.active) continue;
        s.life += dt;
        if (s.life >= s.maxLife) {
          s.active = false;
          continue;
        }
        const damp = Math.pow(s.drag, dragPow);
        s.vx *= damp;
        s.vy = s.vy * damp + s.gravity * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;

        // Cull offscreen sparks
        if (s.x < -30 || s.x > this.width + 30 || s.y > this.height + 40) {
          s.active = false;
          continue;
        }
        const progress = s.life / s.maxLife;
        s.alpha = (1 - progress * progress) * (s.twinkle ? 0.65 + 0.35 * Math.sin(s.life * 24) : 1);
      }

      // Hearts
      const heartLimit = this.getPreset().maxHearts;
      for (let i = 0; i < heartLimit; i++) {
        const h = this.hearts[i];
        if (!h.active) continue;
        h.life += dt;
        if (h.life >= h.maxLife) {
          h.active = false;
          continue;
        }
        const damp = Math.pow(0.982, dragPow);
        h.vx *= damp;
        h.vy = h.vy * damp - 12 * dt; // soft buoyancy
        h.x += h.vx * dt;
        h.y += h.vy * dt;
        h.rot += h.vRot * dt;

        if (h.x < -40 || h.x > this.width + 40 || h.y < -50 || h.y > this.height + 50) {
          h.active = false;
          continue;
        }
        const t = h.life / h.maxLife;
        h.alpha = h.baseAlpha * (t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3);
      }
    }

    render() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);

      // 1. Twinkling Stars
      for (let i = 0; i < this.stars.length; i++) {
        const s = this.stars[i];
        const alpha = s.baseAlpha * (0.55 + 0.45 * Math.sin(s.phase));
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Ambient Motes
      for (let i = 0; i < this.motes.length; i++) {
        const m = this.motes[i];
        ctx.globalAlpha = m.alpha;
        ctx.fillStyle = m.color;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Sparse Petals
      for (let i = 0; i < this.petals.length; i++) {
        const p = this.petals[i];
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.48, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 4. Rockets
      const rocketLimit = this.getPreset().maxRockets;
      for (let i = 0; i < rocketLimit; i++) {
        const r = this.rockets[i];
        if (!r.active) continue;
        ctx.globalAlpha = 0.95;
        ctx.fillStyle = PALETTE.pearl;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.3 * r.scale, 0, Math.PI * 2);
        ctx.fill();
      }

      // 5. Sparks (additive glow look via lighter composite for crisp luminance without shadowBlur cost)
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const sparkLimit = this.getPreset().maxSparks;
      for (let i = 0; i < sparkLimit; i++) {
        const s = this.sparks[i];
        if (!s.active || s.alpha <= 0.02) continue;
        ctx.globalAlpha = s.alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 6. Hearts (drawn cleanly sorted by layer)
      const heartLimit = this.getPreset().maxHearts;
      for (let layer = 0; layer <= 2; layer++) {
        for (let i = 0; i < heartLimit; i++) {
          const h = this.hearts[i];
          if (!h.active || h.layer !== layer || h.alpha <= 0.02) continue;
          const shrink = 1 - (h.life / h.maxLife) * 0.25;
          this.drawHeart(ctx, h.x, h.y, h.size * shrink, h.rot, h.alpha, h.color);
        }
      }

      ctx.globalAlpha = 1;
    }

    drawHeart(ctx, x, y, size, rot, alpha, color) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      const s = size * 0.5;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.45);
      ctx.bezierCurveTo(-s * 1.15, -s * 0.35, -s * 0.65, -s * 1.35, 0, -s * 0.65);
      ctx.bezierCurveTo(s * 0.65, -s * 1.35, s * 1.15, -s * 0.35, 0, s * 0.45);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  global.OceanParticleEngine = OceanParticleEngine;
})(window);
