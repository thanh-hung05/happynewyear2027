/**
 * ============================================================================
 * MAIN APPLICATION CONTROLLER – A LITTLE WISH FOR YOU 2027
 * ============================================================================
 */
(function () {
  "use strict";

  const cfg = window.NEW_YEAR_CONFIG || {};
  const recipient = (cfg.recipientName || "").trim();
  const sender = (cfg.senderName || "").trim();
  const hasRecipient = recipient.length > 0;
  const hasSender = sender.length > 0;

  function interpolate(text) {
    if (!text) return "";
    const recText = hasRecipient ? recipient : "cậu";
    const sndText = hasSender ? sender : "mình";
    return text
      .replace(/\{name\}/g, recText)
      .replace(/\{NAME\}/g, recText.toUpperCase())
      .replace(/\{sender\}/g, sndText);
  }

  /* --------------------------------------------------------------------------
     SVG ICON LIBRARY (Crisp inline icons, zero external CDN dependency)
     -------------------------------------------------------------------------- */
  const ICONS = {
    sparkles:
      '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8z"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z"/></svg>',
    star:
      '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    wave:
      '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12c2.5-2.5 5.5-2.5 8 0s5.5 2.5 8 0 2.5-1.5 4 0"/><path d="M2 17c2.5-2.5 5.5-2.5 8 0s5.5 2.5 8 0 2.5-1.5 4 0"/><path d="M12 4a3 3 0 0 1 3 3c0 1.4-.9 2.5-2 2.8"/></svg>',
    heart:
      '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-4.6-9.4-9.1C.8 8.3 2.8 4.5 6.6 4.5c2.1 0 3.9 1.1 5.4 2.8 1.5-1.7 3.3-2.8 5.4-2.8 3.8 0 5.8 3.8 4 7.4C19 16.4 12 21 12 21z"/></svg>'
  };

  /* --------------------------------------------------------------------------
     DOM REFERENCES
     -------------------------------------------------------------------------- */
  const els = {
    canvas: document.getElementById("scene-canvas"),
    cursorGlow: document.getElementById("cursor-glow"),
    btnAudio: document.getElementById("btn-audio"),
    audioLabel: document.getElementById("audio-label"),
    btnMotion: document.getElementById("btn-motion"),
    motionLabel: document.getElementById("motion-label"),
    bgMusic: document.getElementById("bg-music"),

    stageIntro: document.getElementById("stage-intro"),
    introTeaser: document.getElementById("intro-teaser"),
    envelopeScene: document.getElementById("envelope-scene"),
    envelopePreviewTag: document.getElementById("envelope-preview-tag"),
    btnOpenGift: document.getElementById("btn-open-gift"),
    openGiftLabel: document.getElementById("open-gift-label"),

    stageUnlock: document.getElementById("stage-unlock"),
    unlockCard: document.getElementById("unlock-card"),
    unlockLockSvg: document.getElementById("unlock-lock-svg"),
    unlockHeartSvg: document.getElementById("unlock-heart-svg"),
    unlockHint: document.getElementById("unlock-hint"),
    unlockForm: document.getElementById("unlock-form"),
    unlockInputWrap: document.getElementById("unlock-input-wrap"),
    unlockInput: document.getElementById("unlock-input"),
    unlockError: document.getElementById("unlock-error"),

    stageCelebration: document.getElementById("stage-celebration"),
    centerHeartBurst: document.getElementById("center-heart-burst"),
    cinematicKicker: document.getElementById("cinematic-kicker"),
    cinematicYear: document.getElementById("cinematic-year"),
    cinematicGreeting: document.getElementById("cinematic-greeting"),
    btnEnterLetter: document.getElementById("btn-enter-letter"),

    mainExperience: document.getElementById("main-experience"),
    heroEyebrow: document.getElementById("hero-eyebrow"),
    heroTitle: document.getElementById("hero-title"),
    heroSubtitle: document.getElementById("hero-subtitle"),
    countdownLabel: document.getElementById("countdown-label"),
    countdownGrid: document.getElementById("countdown-grid"),
    countdownArrived: document.getElementById("countdown-arrived"),
    cdDays: document.getElementById("cd-days"),
    cdHours: document.getElementById("cd-hours"),
    cdMinutes: document.getElementById("cd-minutes"),
    cdSeconds: document.getElementById("cd-seconds"),

    letterSalutation: document.getElementById("letter-salutation"),
    letterBody: document.getElementById("letter-body"),
    letterClosingLine: document.getElementById("letter-closing-line"),
    letterSignature: document.getElementById("letter-signature"),
    btnCopyWish: document.getElementById("btn-copy-wish"),

    memoriesTitle: document.getElementById("memories-title"),
    memoriesSubtitle: document.getElementById("memories-subtitle"),
    memoriesGrid: document.getElementById("memories-grid"),

    wishesGrid: document.getElementById("wishes-grid"),

    specialEyebrow: document.getElementById("special-eyebrow"),
    specialQuestion: document.getElementById("special-question"),
    choiceGroup: document.getElementById("choice-group"),
    choiceResponse: document.getElementById("choice-response"),
    choiceResponseTitle: document.getElementById("choice-response-title"),
    choiceResponseBody: document.getElementById("choice-response-body"),

    endingQuote: document.getElementById("ending-quote"),
    endingSubquote: document.getElementById("ending-subquote"),
    endingHeadline: document.getElementById("ending-headline"),
    endingSignature: document.getElementById("ending-signature"),
    btnReplayFireworks: document.getElementById("btn-replay-fireworks"),
    btnShare: document.getElementById("btn-share"),
    btnBackTop: document.getElementById("btn-back-top"),

    lightbox: document.getElementById("lightbox"),
    lightboxImg: document.getElementById("lightbox-img"),
    lightboxCaption: document.getElementById("lightbox-caption"),
    lightboxClose: document.getElementById("lightbox-close"),
    toast: document.getElementById("toast")
  };

  /* --------------------------------------------------------------------------
     STATE & TIMERS MANAGEMENT
     -------------------------------------------------------------------------- */
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const engine = new window.OceanParticleEngine(els.canvas, {
    reducedMotion: prefersReduced
  });

  const state = {
    currentStage: "intro",
    reducedMotion: prefersReduced,
    audioPlaying: false,
    audioAvailable: true,
    userMuted: false,
    autoplayBlocked: false,
    stageTimers: [],
    countdownRaf: null,
    lastCountdownSecond: -1,
    toastTimer: null
  };

  function scheduleStageTimer(fn, delayMs) {
    const id = window.setTimeout(fn, delayMs);
    state.stageTimers.push(id);
    return id;
  }

  function clearStageTimers() {
    while (state.stageTimers.length) {
      window.clearTimeout(state.stageTimers.pop());
    }
  }

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.classList.add("is-visible");
    window.clearTimeout(state.toastTimer);
    state.toastTimer = window.setTimeout(() => {
      els.toast.classList.remove("is-visible");
    }, 2800);
  }

  /* --------------------------------------------------------------------------
     HYDRATE CONTENT FROM CONFIG
     -------------------------------------------------------------------------- */
  function hydrateContent() {
    if (cfg.projectTitle) document.title = cfg.projectTitle;

    els.introTeaser.textContent = hasRecipient
      ? interpolate(cfg.intro?.teaserWithRecipient)
      : cfg.intro?.teaserFallback || "Hey, có một điều nhỏ muốn gửi đến cậu...";

    els.openGiftLabel.textContent = cfg.intro?.buttonText || "Mở món quà ✨";
    els.envelopePreviewTag.textContent = hasRecipient ? `Gửi ${recipient}` : "Happy New Year 2027";

    // Unlock screen
    els.unlockHint.textContent = cfg.security?.hintText || "Gợi ý: 2027 ✨";
    els.unlockInput.placeholder = cfg.security?.placeholder || "Nhập mật mã...";

    // Hero & Cinematic title
    els.cinematicKicker.textContent = cfg.hero?.titleTop || "HAPPY NEW YEAR";
    els.cinematicYear.textContent = cfg.hero?.yearTransition || "2026 → 2027";
    els.cinematicGreeting.textContent = hasRecipient
      ? interpolate(cfg.hero?.greetingLineWithRecipient)
      : cfg.hero?.greetingLineFallback || "CHÀO NĂM MỚI NHÉ!";

    els.heroEyebrow.textContent = cfg.hero?.eyebrow || "A LITTLE WISH FOR YOU";
    els.heroTitle.textContent = cfg.hero?.titleTop || "HAPPY NEW YEAR";
    els.heroSubtitle.textContent = hasRecipient
      ? interpolate(cfg.hero?.subtitleWithRecipient)
      : cfg.hero?.subtitleFallback;

    // Letter
    els.letterSalutation.textContent = hasRecipient
      ? interpolate(cfg.letter?.salutationWithRecipient)
      : cfg.letter?.salutationFallback;

    const paragraphs = cfg.letter?.paragraphs || [];
    els.letterBody.innerHTML = "";
    paragraphs.forEach((p, idx) => {
      const pEl = document.createElement("p");
      pEl.className = "letter-paragraph";
      pEl.style.transitionDelay = `${Math.min(idx * 95, 380)}ms`;
      pEl.textContent = interpolate(p);
      els.letterBody.appendChild(pEl);
    });

    els.letterClosingLine.textContent = cfg.letter?.closingLine || "Happy New Year 2027!";
    els.letterSignature.textContent = hasSender
      ? `${cfg.letter?.signaturePrefix || "From:"} ${sender}`
      : cfg.letter?.signatureFallback || "From someone who wishes you happiness";

    // Memories (3 uploaded photos)
    els.memoriesTitle.textContent = cfg.memoriesSection?.title || "Kỷ Niệm Nhỏ";
    els.memoriesSubtitle.textContent = cfg.memoriesSection?.subtitle || "";
    renderMemories();

    // 4 Wishes Cards
    renderWishes();

    // Interactive Question
    els.specialEyebrow.textContent = cfg.interactive?.eyebrow || "MỘT CHÚT ĐẶC BIỆT";
    els.specialQuestion.textContent = interpolate(cfg.interactive?.question || "");
    renderChoices();

    // Ending
    els.endingQuote.textContent = interpolate(cfg.ending?.quote || "");
    els.endingSubquote.textContent = interpolate(cfg.ending?.subquote || "");
    els.endingHeadline.textContent = cfg.ending?.headline || "HAPPY NEW YEAR 2027";
    els.endingSignature.textContent = interpolate(cfg.ending?.signature || "");
  }

  function renderMemories() {
    const items = cfg.memoriesSection?.items || [];
    els.memoriesGrid.innerHTML = "";
    items.forEach((item, idx) => {
      const card = document.createElement("article");
      card.className = "memory-card reveal-up";
      card.style.transitionDelay = `${idx * 80}ms`;

      const altText = item.alt || `Kỷ niệm ${idx + 1}`;
      const media = document.createElement("div");
      media.className = "memory-media";
      media.setAttribute("role", "button");
      media.setAttribute("tabindex", "0");
      media.setAttribute("aria-label", `Phóng to ảnh: ${altText}`);

      const img = document.createElement("img");
      img.src = item.src;
      img.alt = altText;
      img.loading = "lazy";
      img.addEventListener("error", () => {
        media.innerHTML = `<div class="memory-fallback"><span>✨</span><strong>${altText}</strong><small>Ảnh kỷ niệm tại ${item.src}</small></div>`;
      });

      const zoomHint = document.createElement("span");
      zoomHint.className = "memory-zoom-hint";
      zoomHint.textContent = "Xem lớn ↗";

      media.append(img, zoomHint);

      const openLb = () => openLightbox(item.src, altText, "");
      media.addEventListener("click", openLb);
      media.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openLb();
        }
      });

      card.appendChild(media);
      els.memoriesGrid.appendChild(card);
    });
  }

  function renderWishes() {
    const wishes = cfg.wishes || [];
    els.wishesGrid.innerHTML = "";
    wishes.forEach((wish, idx) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "wish-card reveal-up";
      card.style.transitionDelay = `${idx * 90}ms`;
      card.setAttribute("aria-expanded", "false");

      const iconWrap = document.createElement("div");
      iconWrap.className = "wish-icon";
      iconWrap.innerHTML = ICONS[wish.icon] || ICONS.sparkles;

      const label = document.createElement("p");
      label.className = "wish-label";
      label.textContent = wish.label;

      const short = document.createElement("h3");
      short.className = "wish-short";
      short.textContent = interpolate(wish.shortText);

      const detail = document.createElement("p");
      detail.className = "wish-detail";
      detail.textContent = interpolate(wish.detailText);

      card.append(iconWrap, label, short, detail);

      card.addEventListener("click", (e) => {
        const expanded = card.classList.toggle("is-expanded");
        card.setAttribute("aria-expanded", String(expanded));
        const rect = card.getBoundingClientRect();
        engine.emitPointerBurst(e.clientX || rect.left + rect.width / 2, e.clientY || rect.top + 30, false);
      });

      els.wishesGrid.appendChild(card);
    });
  }

  function renderChoices() {
    const options = cfg.interactive?.options || [];
    els.choiceGroup.innerHTML = "";
    options.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choice-btn";
      btn.textContent = opt.text;

      btn.addEventListener("click", (e) => {
        Array.from(els.choiceGroup.children).forEach((b) => b.classList.remove("is-selected"));
        btn.classList.add("is-selected");

        els.choiceResponseTitle.textContent = interpolate(opt.responseTitle);
        els.choiceResponseBody.textContent = interpolate(opt.responseBody);
        els.choiceResponse.hidden = false;
        requestAnimationFrame(() => {
          els.choiceResponse.classList.add("is-visible");
        });

        const rect = btn.getBoundingClientRect();
        engine.emitPointerBurst(
          e.clientX || rect.left + rect.width / 2,
          e.clientY || rect.top + rect.height / 2,
          true
        );
      });

      els.choiceGroup.appendChild(btn);
    });
  }

  /* --------------------------------------------------------------------------
     AUDIO SYSTEM (Starts automatically when unlocked with correct password)
     -------------------------------------------------------------------------- */
  function setupAudio() {
    const src = cfg.music?.src || "./assets/music/happy-new-year.mp3";
    els.bgMusic.src = src;
    els.bgMusic.volume = typeof cfg.music?.volume === "number" ? cfg.music.volume : 0.55;

    els.bgMusic.addEventListener("error", () => {
      state.audioAvailable = false;
      updateAudioUI();
    });

    els.bgMusic.addEventListener("play", () => {
      state.audioPlaying = true;
      state.autoplayBlocked = false;
      els.btnAudio.classList.remove("needs-attention");
      updateAudioUI();
    });

    els.bgMusic.addEventListener("pause", () => {
      state.audioPlaying = false;
      updateAudioUI();
    });

    els.btnAudio.addEventListener("click", toggleAudio);
    updateAudioUI();
  }

  async function tryPlayAudio(showFeedbackOnFail = true) {
    if (!state.audioAvailable) {
      if (showFeedbackOnFail) {
        showToast("Hãy đặt file happy-new-year.mp3 vào assets/music/ để phát nhạc nhé 🎵");
      }
      return false;
    }
    try {
      await els.bgMusic.play();
      state.autoplayBlocked = false;
      els.btnAudio.classList.remove("needs-attention");
      return true;
    } catch (_err) {
      state.autoplayBlocked = true;
      els.btnAudio.classList.add("needs-attention");
      updateAudioUI();
      if (showFeedbackOnFail) {
        showToast("Trình duyệt chưa cho phát tự động — hãy nhấn nút Nhạc ở góc phải nhé 🎵");
      }
      return false;
    }
  }

  function toggleAudio() {
    if (state.audioPlaying) {
      state.userMuted = true;
      els.bgMusic.pause();
      showToast("Đã tắt nhạc nền");
    } else {
      state.userMuted = false;
      tryPlayAudio(true);
    }
  }

  function updateAudioUI() {
    els.btnAudio.setAttribute("aria-pressed", String(state.audioPlaying));
    els.btnAudio.classList.toggle("is-active", state.audioPlaying);
    if (!state.audioAvailable) {
      els.audioLabel.textContent = "Nhạc: Chưa có file";
    } else if (state.audioPlaying) {
      els.audioLabel.textContent = "Nhạc: Đang phát";
    } else if (state.autoplayBlocked && !state.userMuted) {
      els.audioLabel.textContent = "Nhạc: Chạm để bật";
    } else {
      els.audioLabel.textContent = "Nhạc: Tắt";
    }
  }

  /* --------------------------------------------------------------------------
     MOTION QUALITY & REDUCED MOTION TOGGLE
     -------------------------------------------------------------------------- */
  function syncMotionUI() {
    if (state.reducedMotion) {
      document.body.classList.add("reduced-motion");
      els.motionLabel.textContent = "Giảm hiệu ứng";
      els.btnMotion.classList.add("is-active");
      els.btnMotion.setAttribute("aria-pressed", "true");
    } else {
      document.body.classList.remove("reduced-motion");
      const labelMap = { high: "High 120Hz", balanced: "Balanced", performance: "Smooth" };
      els.motionLabel.textContent = labelMap[engine.quality] || "Auto";
      els.btnMotion.classList.remove("is-active");
      els.btnMotion.setAttribute("aria-pressed", "false");
    }
  }

  engine.onQualityChange = () => syncMotionUI();

  els.btnMotion.addEventListener("click", () => {
    state.reducedMotion = !state.reducedMotion;
    engine.setReducedMotion(state.reducedMotion);
    syncMotionUI();
    showToast(state.reducedMotion ? "Đã bật chế độ giảm chuyển động" : "Đã bật hiệu ứng mượt 60–120 FPS");
  });

  /* --------------------------------------------------------------------------
     STAGE FLOW CHOREOGRAPHY (STAGES 1 -> 7)
     -------------------------------------------------------------------------- */
  function setActiveOverlay(targetEl) {
    [els.stageIntro, els.stageUnlock, els.stageCelebration].forEach((el) => {
      const active = el === targetEl;
      el.classList.toggle("is-active", active);
      el.setAttribute("aria-hidden", String(!active));
    });
  }

  // Stage 1 -> Stage 2
  els.btnOpenGift.addEventListener("click", () => {
    if (state.currentStage !== "intro") return;
    state.currentStage = "opening";
    els.btnOpenGift.disabled = true;

    els.envelopeScene.classList.add("is-opening");
    const rect = els.envelopeScene.getBoundingClientRect();
    scheduleStageTimer(() => {
      engine.emitEnvelopeGlow(rect.left + rect.width / 2, rect.top + rect.height * 0.42);
    }, 320);

    scheduleStageTimer(() => {
      if (cfg.security?.requirePassword) {
        state.currentStage = "unlock";
        setActiveOverlay(els.stageUnlock);
        scheduleStageTimer(() => els.unlockInput.focus(), 260);
      } else {
        startCelebrationSequence();
      }
    }, 1050);
  });

  // Stage 3: Password Input Micro-interactions
  let typingPopTimer = null;
  els.unlockInput.addEventListener("input", () => {
    els.unlockInputWrap.classList.remove("is-error");
    els.unlockError.classList.remove("is-visible");
    els.unlockInputWrap.classList.add("is-typing");
    window.clearTimeout(typingPopTimer);
    typingPopTimer = window.setTimeout(() => {
      els.unlockInputWrap.classList.remove("is-typing");
    }, 130);
  });

  els.unlockForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (state.currentStage !== "unlock") return;

    const raw = els.unlockInput.value.trim().toLowerCase();
    const accepted = (cfg.security?.acceptedPasswords || ["05072011"]).map((p) => String(p).toLowerCase());

    if (accepted.includes(raw)) {
      state.currentStage = "unlocked";
      els.unlockCard.classList.add("is-unlocked");
      els.unlockLockSvg.setAttribute("hidden", "true");
      els.unlockHeartSvg.removeAttribute("hidden");

      // Mandatory music start immediately on valid password submit (direct user gesture)
      state.userMuted = false;
      if (!state.audioPlaying) {
        tryPlayAudio(true);
      }

      scheduleStageTimer(() => {
        startCelebrationSequence();
      }, 480);
    } else {
      els.unlockInputWrap.classList.remove("is-error");
      void els.unlockInputWrap.offsetWidth; // trigger shake restart cleanly
      els.unlockInputWrap.classList.add("is-error");
      els.unlockError.textContent =
        cfg.security?.errorText || "Mật mã chưa đúng rồi, thử lại nhé (Gợi ý: Sinh nhật của Phương) ✨";
      els.unlockError.classList.add("is-visible");
      els.unlockInput.focus();
    }
  });

  // Stage 4 -> Stage 5 -> Stage 6
  function startCelebrationSequence() {
    clearStageTimers();
    state.currentStage = "celebration";
    setActiveOverlay(els.stageCelebration);

    // Stage 4: Heart Explosion
    els.centerHeartBurst.classList.add("is-bursting");
    engine.triggerHeartExplosion(window.innerWidth * 0.5, window.innerHeight * 0.48);

    // Stage 5: Cinematic Fireworks
    scheduleStageTimer(() => {
      engine.startFireworksShow(1);
      engine.launchSingleFirework(true);
    }, 520);

    // Stage 6: HAPPY NEW YEAR 2026 -> 2027 Reveal
    scheduleStageTimer(() => {
      els.stageCelebration.classList.add("show-title");
    }, 950);

    // Gentle auto-transition to Stage 7 after 6.4s if user hasn't clicked yet
    scheduleStageTimer(() => {
      if (state.currentStage === "celebration") {
        enterMainExperience();
      }
    }, 6400);
  }

  els.btnEnterLetter.addEventListener("click", () => {
    enterMainExperience();
  });

  // Stage 7: Gentle transition into readable letter & interactive experience
  function enterMainExperience() {
    if (state.currentStage === "main") return;
    clearStageTimers();
    state.currentStage = "main";

    // Reduce firework density then gently dim & settle
    engine.setFireworksDensity(0.35);
    document.body.classList.add("scene-dimmed");

    setActiveOverlay(null);
    document.body.classList.remove("stage-locked");
    els.mainExperience.classList.add("is-visible");
    window.scrollTo({ top: 0, behavior: "auto" });

    setupScrollReveals();

    scheduleStageTimer(() => {
      engine.stopFireworksShow();
      document.body.classList.remove("scene-dimmed");
    }, 2200);
  }

  /* --------------------------------------------------------------------------
     LIVE COUNTDOWN TO 2027 (rAF synchronized, updates DOM only on second change)
     -------------------------------------------------------------------------- */
  function startCountdown() {
    const targetMs = new Date(cfg.targetDateISO || "2027-01-01T00:00:00+07:00").getTime();

    const update = () => {
      const nowMs = Date.now();
      const diff = targetMs - nowMs;

      if (diff <= 0) {
        els.countdownGrid.hidden = true;
        els.countdownLabel.textContent = "HAPPY NEW YEAR 2027";
        els.countdownArrived.textContent = interpolate(
          cfg.hero?.newYearArrivedText || "Chào mừng năm mới 2027 đã đến! ✨"
        );
        els.countdownArrived.hidden = false;
        return;
      }

      const totalSeconds = Math.floor(diff / 1000);
      if (totalSeconds !== state.lastCountdownSecond) {
        state.lastCountdownSecond = totalSeconds;
        const days = Math.floor(totalSeconds / 86400);
        const hours = Math.floor((totalSeconds % 86400) / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;

        els.cdDays.textContent = String(days).padStart(2, "0");
        els.cdHours.textContent = String(hours).padStart(2, "0");
        els.cdMinutes.textContent = String(minutes).padStart(2, "0");
        els.cdSeconds.textContent = String(seconds).padStart(2, "0");
      }

      state.countdownRaf = requestAnimationFrame(update);
    };

    state.countdownRaf = requestAnimationFrame(update);
  }

  /* --------------------------------------------------------------------------
     SCROLL REVEALS (IntersectionObserver, fire once, zero scroll-restart)
     -------------------------------------------------------------------------- */
  function setupScrollReveals() {
    const targets = document.querySelectorAll(".reveal-up, .letter-paragraph");
    if (!("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("is-revealed"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -30px 0px" }
    );

    targets.forEach((el) => observer.observe(el));
  }

  /* --------------------------------------------------------------------------
     DESKTOP CURSOR GLOW & POINTER INTERACTIONS
     -------------------------------------------------------------------------- */
  function setupPointerEffects() {
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    if (isFinePointer && els.cursorGlow) {
      let targetX = -999;
      let targetY = -999;
      let curX = -999;
      let curY = -999;
      let active = false;
      let glowRaf = null;

      const animateGlow = () => {
        if (state.reducedMotion || document.hidden) {
          els.cursorGlow.style.opacity = "0";
          glowRaf = null;
          return;
        }
        curX += (targetX - curX) * 0.16;
        curY += (targetY - curY) * 0.16;
        els.cursorGlow.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0)`;
        if (Math.abs(targetX - curX) > 0.3 || Math.abs(targetY - curY) > 0.3) {
          glowRaf = requestAnimationFrame(animateGlow);
        } else {
          glowRaf = null;
        }
      };

      window.addEventListener(
        "mousemove",
        (e) => {
          if (state.reducedMotion) return;
          targetX = e.clientX;
          targetY = e.clientY;
          if (!active) {
            curX = targetX;
            curY = targetY;
            active = true;
            els.cursorGlow.style.opacity = "1";
          }
          if (!glowRaf) {
            glowRaf = requestAnimationFrame(animateGlow);
          }
        },
        { passive: true }
      );
    }

    // Subtle mini-hearts/sparkles on click/tap in main experience
    document.addEventListener(
      "pointerdown",
      (e) => {
        if (state.currentStage !== "main" || state.reducedMotion) return;
        if (e.target.closest("input, .lightbox")) return;
        engine.emitPointerBurst(e.clientX, e.clientY, e.pointerType === "touch");
      },
      { passive: true }
    );
  }

  /* --------------------------------------------------------------------------
     LIGHTBOX & UTILITY BUTTONS (COPY, SHARE, REPLAY FIREWORKS, BACK TO TOP)
     -------------------------------------------------------------------------- */
  function openLightbox(src, altText, caption) {
    els.lightboxImg.src = src;
    els.lightboxImg.alt = altText || "Ảnh kỷ niệm";
    els.lightboxCaption.textContent = caption || "";
    els.lightboxCaption.hidden = !caption;
    els.lightbox.classList.add("is-open");
    els.lightbox.setAttribute("aria-hidden", "false");
  }

  function closeLightbox() {
    els.lightbox.classList.remove("is-open");
    els.lightbox.setAttribute("aria-hidden", "true");
  }

  els.lightboxClose.addEventListener("click", closeLightbox);
  els.lightbox.addEventListener("click", (e) => {
    if (e.target === els.lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && els.lightbox.classList.contains("is-open")) {
      closeLightbox();
    }
  });

  els.btnCopyWish.addEventListener("click", async () => {
    const salutation = els.letterSalutation.textContent;
    const body = Array.from(els.letterBody.querySelectorAll("p"))
      .map((p) => p.textContent)
      .join("\n\n");
    const fullText = `${salutation}\n\n${body}\n\n${els.letterClosingLine.textContent}\n${els.letterSignature.textContent}`;

    try {
      await navigator.clipboard.writeText(fullText);
      showToast("Đã sao chép lời chúc vào bộ nhớ tạm ✨");
    } catch (_err) {
      showToast("Không thể tự sao chép trên trình duyệt này, hãy bôi đen đoạn thư nhé!");
    }
  });

  els.btnShare.addEventListener("click", async () => {
    const shareData = {
      title: cfg.projectTitle || "A Little Wish For You – 2027",
      text: "Có một lời chúc năm mới 2027 nhỏ xinh dành riêng cho cậu ✨",
      url: window.location.href
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (_err) {
        // user cancelled or unsupported -> fall back to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast("Đã sao chép đường dẫn website 🔗");
    } catch (_err) {
      showToast("Hãy sao chép đường dẫn trên thanh địa chỉ trình duyệt nhé!");
    }
  });

  els.btnReplayFireworks.addEventListener("click", () => {
    if (state.reducedMotion) {
      showToast("Hãy tắt chế độ Giảm hiệu ứng ở góc trên để xem pháo hoa nhé 🎆");
      return;
    }
    engine.startFireworksShow(0.95);
    engine.launchSingleFirework(true);
    engine.launchSingleFirework(false);
    showToast("Pháo hoa đang nở rộ trên bầu trời đêm 2027 🎆");

    scheduleStageTimer(() => {
      if (state.currentStage === "main") {
        engine.stopFireworksShow();
      }
    }, 6500);
  });

  els.btnBackTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: state.reducedMotion ? "auto" : "smooth" });
  });

  /* --------------------------------------------------------------------------
     BOOT SEQUENCE (Stage 1: 0-300ms sky fade, 300-800ms envelope, 800-1300ms seal)
     -------------------------------------------------------------------------- */
  function init() {
    hydrateContent();
    setupAudio();
    syncMotionUI();
    startCountdown();
    setupPointerEffects();

    requestAnimationFrame(() => {
      document.body.classList.add("scene-ready");
      engine.start();
    });
  }

  init();
})();
