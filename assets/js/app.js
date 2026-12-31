(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const pageNames = ['home', 'letter', 'moments', 'wish', 'finale'];
  const pageTitles = {
    home: 'শুভ নববর্ষ ২০২৭',
    letter: 'নতুন বছরের শুভেচ্ছা',
    moments: 'নতুন বছরের প্রতিশ্রুতি',
    wish: 'আমার মনের কথা',
    finale: 'শুধু তোমারই জন্য'
  };

  const prevLabels = {
    letter: { go: 'home', text: '← শুরু' },
    moments: { go: 'letter', text: '← চিঠি' },
    wish: { go: 'moments', text: '← প্রতিশ্রুতি' },
    finale: { go: 'wish', text: '← মনের কথা' }
  };

  const nextLabels = {
    letter: { go: 'moments', text: 'আরও এগিয়ে চলো ↗' },
    moments: { go: 'wish', text: 'তোমার জন্য ইচ্ছে ↗' },
    wish: { go: 'finale', text: 'শেষ পাতায় চলো ↗' }
  };

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bnDigits = (value) => String(value).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
  const bnPad = (value) => bnDigits(String(value).padStart(2, '0'));

  // Navigation & dedicated bottom control bar (zero overlap!)
  const pageControls = $('pageControls');
  const prevBtn = $('prevBtn');
  const nextBtn = $('nextBtn');
  const finalMark = $('finalMark');


  // Gentle delayed pointer nudges (Home: 8s after starting, Letter secret note: 5s after entering)
  const homeNudge = $('homeNudge');
  const homeNextBtn = $('homeNextBtn');
  const secretNudge = $('secretNudge');
  const secretNoteBtnEl = $('secretNoteToggle');
  let homeNudgeTimer = null;
  let secretNudgeTimer = null;
  let homeNudgeDone = false;
  let secretNudgeDone = false;

  function scheduleHomeNudge() {
    if (homeNudgeDone || homeNudgeTimer) return;
    homeNudgeTimer = window.setTimeout(() => {
      if (homeNudgeDone) return;
      const homePage = $('page-home');
      if (homePage && !homePage.hidden) {
        if (homeNudge) homeNudge.hidden = false;
        if (homeNextBtn) homeNextBtn.classList.add('nudge-glow');
      }
    }, 8000);
  }

  function clearHomeNudge() {
    homeNudgeDone = true;
    if (homeNudgeTimer) { window.clearTimeout(homeNudgeTimer); homeNudgeTimer = null; }
    if (homeNudge) homeNudge.hidden = true;
    if (homeNextBtn) homeNextBtn.classList.remove('nudge-glow');
  }

  function scheduleSecretNudge() {
    if (secretNudgeDone || secretNudgeTimer) return;
    secretNudgeTimer = window.setTimeout(() => {
      if (secretNudgeDone) return;
      const letterPage = $('page-letter');
      if (letterPage && !letterPage.hidden) {
        if (secretNudge) secretNudge.hidden = false;
        if (secretNoteBtnEl) secretNoteBtnEl.classList.add('nudge-glow');
      }
    }, 5000);
  }

  function clearSecretNudge() {
    secretNudgeDone = true;
    if (secretNudgeTimer) { window.clearTimeout(secretNudgeTimer); secretNudgeTimer = null; }
    if (secretNudge) secretNudge.hidden = true;
    if (secretNoteBtnEl) secretNoteBtnEl.classList.remove('nudge-glow');
  }

  // Delayed Wish-page nudge (3.8s after entering #page-wish)
  const wishNudge = $('wishNudge');
  const wishFormEl = $('wishForm');
  const wishInputEl = $('wishInput');
  let wishNudgeTimer = null;
  let wishNudgeDone = false;

  function scheduleWishNudge() {
    if (wishNudgeDone || wishNudgeTimer) return;
    wishNudgeTimer = window.setTimeout(() => {
      if (wishNudgeDone) return;
      const wishPage = $('page-wish');
      if (wishPage && !wishPage.hidden) {
        if (wishNudge) wishNudge.hidden = false;
        if (wishFormEl) wishFormEl.classList.add('nudge-glow');
      }
    }, 3800);
  }

  function clearWishNudge() {
    wishNudgeDone = true;
    if (wishNudgeTimer) { window.clearTimeout(wishNudgeTimer); wishNudgeTimer = null; }
    if (wishNudge) wishNudge.hidden = true;
    if (wishFormEl) wishFormEl.classList.remove('nudge-glow');
  }
  if (wishInputEl) {
    wishInputEl.addEventListener('focus', clearWishNudge, { once: true });
    wishInputEl.addEventListener('input', clearWishNudge, { once: true });
  }


  function showPage(name, updateHistory = true) {
    if (!pageNames.includes(name)) name = 'home';

    pageNames.forEach((page) => {
      const panel = document.querySelector(`[data-page="${page}"]`);
      if (!panel) return;
      const active = page === name;
      panel.hidden = !active;
      panel.setAttribute('aria-hidden', String(!active));
    });

    if (name === 'home') {
      pageControls.hidden = true;
    } else {
      pageControls.hidden = false;
      const prevInfo = prevLabels[name];
      if (prevInfo) {
        prevBtn.hidden = false;
        prevBtn.dataset.go = prevInfo.go;
        prevBtn.textContent = prevInfo.text;
      }
      const nextInfo = nextLabels[name];
      if (nextInfo) {
        nextBtn.hidden = false;
        nextBtn.dataset.go = nextInfo.go;
        nextBtn.textContent = nextInfo.text;
        finalMark.hidden = true;
      } else {
        nextBtn.hidden = true;
        finalMark.hidden = false;
      }
    }

    if (name !== 'home') clearHomeNudge();
    if (name === 'letter') scheduleSecretNudge();
    else if (secretNudgeTimer && !secretNudgeDone) { window.clearTimeout(secretNudgeTimer); secretNudgeTimer = null; }

    if (name === 'wish') scheduleWishNudge();
    else if (wishNudgeTimer && !wishNudgeDone) { window.clearTimeout(wishNudgeTimer); wishNudgeTimer = null; }

    const appMain = $('appMain');
    if (appMain) appMain.scrollTop = 0;

    document.title = `শুভ নববর্ষ ২০২৭, মিমি — ${pageTitles[name]}`;
    if (updateHistory && window.location.hash !== `#${name}`) {
      try {
        history.pushState({ page: name }, '', `#${name}`);
      } catch (_) {}
    }
  }

  document.addEventListener('click', (event) => {
    const control = event.target.closest('[data-go]');
    if (control) {
      event.preventDefault();
      showPage(control.dataset.go);
      return;
    }
    if (!reducedMotion && !event.target.closest('button, a, input, form, .modal-card')) {
      spawnHeartBurst(event.clientX, event.clientY, 6);
    }
  });

  window.addEventListener('popstate', () => showPage(location.hash.slice(1) || 'home', false));
  showPage(location.hash.slice(1) || 'home', false);

  // Synced background video + ambient blurred mirror + looping song audio
  const mainVideo = $('bgVideoMain');
  const blurVideo = $('bgVideoBlur');
  const startModal = $('startModal');
  const startTapBtn = $('startTapBtn');
  const soundToggle = $('soundToggle');
  const soundLabel = $('soundLabel');
  let soundOn = false;

  function syncBlurVideo() {
    if (!blurVideo || !mainVideo) return;
    if (Math.abs(blurVideo.currentTime - mainVideo.currentTime) > 0.25) {
      try {
        blurVideo.currentTime = mainVideo.currentTime;
      } catch (_) {}
    }
  }

  function updateSoundUI() {
    soundToggle.setAttribute('aria-pressed', String(soundOn));
    soundToggle.classList.toggle('playing', soundOn);
    soundLabel.textContent = soundOn ? 'গান চলছে' : 'গান বন্ধ';
  }

  function startExperience() {
    if (!mainVideo) return;
    mainVideo.muted = false;
    mainVideo.volume = 0.65;
    mainVideo.loop = true;
    mainVideo.currentTime = 0;
    const playPromise = mainVideo.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise.then(() => {
        soundOn = true;
        updateSoundUI();
      }).catch(() => {
        // Fallback if browser blocks unmuted autoplay unexpectedly
        mainVideo.muted = true;
        mainVideo.play().catch(() => {});
        soundOn = false;
        updateSoundUI();
      });
    } else {
      soundOn = true;
      updateSoundUI();
    }

    if (blurVideo) {
      blurVideo.muted = true;
      blurVideo.loop = true;
      blurVideo.currentTime = 0;
      blurVideo.play().catch(() => {});
    }

    startModal.hidden = true;
    document.body.style.overflow = 'hidden';
    spawnHeartBurst(window.innerWidth / 2, window.innerHeight * 0.45, 14);
    scheduleHomeNudge();
  }

  function toggleSound() {
    if (!mainVideo) return;
    if (soundOn) {
      mainVideo.muted = true;
      soundOn = false;
    } else {
      mainVideo.muted = false;
      mainVideo.loop = true;
      if (mainVideo.paused) {
        mainVideo.play().catch(() => {});
      }
      if (blurVideo && blurVideo.paused) {
        blurVideo.play().catch(() => {});
      }
      soundOn = true;
    }
    updateSoundUI();
  }

  if (mainVideo) {
    // Keep looping smoothly forever even on browsers that miss native loop edge cases
    mainVideo.addEventListener('ended', () => {
      mainVideo.currentTime = 0;
      mainVideo.play().catch(() => {});
      if (blurVideo) {
        blurVideo.currentTime = 0;
        blurVideo.play().catch(() => {});
      }
    });
    mainVideo.addEventListener('timeupdate', syncBlurVideo);
    // Start silent preview behind the tap-to-start popup
    mainVideo.muted = true;
    mainVideo.play().catch(() => {});
  }
  if (blurVideo) {
    blurVideo.muted = true;
    blurVideo.play().catch(() => {});
  }

  startTapBtn.addEventListener('click', startExperience);
  startModal.addEventListener('click', (event) => {
    if (event.target === startModal) startExperience();
  });
  soundToggle.addEventListener('click', toggleSound);

  // Sky canvas: gentle twinkling stars & floating hearts
  const canvas = $('sky');
  const ctx = canvas && canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let stars = [];
  let hearts = [];
  let lastHeart = 0;

  function resizeSky() {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    stars = Array.from({ length: Math.min(55, Math.floor(width / 18)) }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.2 + 0.3,
      a: Math.random() * 0.35 + 0.08,
      phase: Math.random() * Math.PI * 2
    }));
  }

  function floatHeart(x, y, boost = 1) {
    hearts.push({
      x,
      y,
      vy: (-0.5 - Math.random() * 0.7) * boost,
      vx: (Math.random() - 0.5) * 0.65 * boost,
      life: 115,
      max: 115,
      size: 10 + Math.random() * 10,
      alpha: 0.72 + Math.random() * 0.25,
      color: Math.random() > 0.35 ? '#ffd0de' : '#ffe6c2'
    });
  }

  function spawnHeartBurst(x, y, count = 8) {
    if (reducedMotion || !ctx) return;
    for (let i = 0; i < count; i++) {
      floatHeart(x + (Math.random() - 0.5) * 24, y + (Math.random() - 0.5) * 18, 1.25);
    }
  }

  function drawSky(time) {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    for (const s of stars) {
      ctx.globalAlpha = reducedMotion ? s.a : s.a * (0.6 + 0.4 * Math.sin(time * 0.0014 + s.phase));
      ctx.fillStyle = '#fff5ee';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!reducedMotion && time - lastHeart > 1800 && height > 400) {
      floatHeart(width * (0.1 + Math.random() * 0.8), height * (0.35 + Math.random() * 0.55));
      lastHeart = time;
    }
    hearts = hearts.filter((h) => h.life > 0);
    for (const h of hearts) {
      h.x += h.vx;
      h.y += h.vy;
      h.life--;
      ctx.globalAlpha = Math.max(0, h.alpha * (h.life / h.max));
      ctx.fillStyle = h.color;
      ctx.font = `${h.size}px Georgia, serif`;
      ctx.fillText('♥', h.x, h.y);
    }
    ctx.globalAlpha = 1;
    if (!reducedMotion) window.requestAnimationFrame(drawSky);
  }

  if (ctx) {
    resizeSky();
    window.addEventListener('resize', resizeSky, { passive: true });
    drawSky(0);
  }

  // Light celebratory fireworks canvas
  const fireCanvas = $('fireworks');
  const fireCtx = fireCanvas && fireCanvas.getContext('2d');
  let fwWidth = 0;
  let fwHeight = 0;
  let particles = [];
  let lastBurst = 0;

  function resizeFireworks() {
    if (!fireCanvas || !fireCtx) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    fwWidth = window.innerWidth;
    fwHeight = window.innerHeight;
    fireCanvas.width = Math.floor(fwWidth * ratio);
    fireCanvas.height = Math.floor(fwHeight * ratio);
    fireCtx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function launchFirework(customX, customY, power = 1) {
    const x = typeof customX === 'number' ? customX : fwWidth * (0.15 + Math.random() * 0.7);
    const y = typeof customY === 'number' ? customY : fwHeight * (0.14 + Math.random() * 0.36);
    const colors = ['#ffe39e', '#ff9ec2', '#ffd6e8', '#fff4cc', '#e8b3ff', '#9be3ff'];
    const color = colors[Math.floor(Math.random() * colors.length)];
    const count = Math.round(38 * power);
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.08;
      const speed = (1.6 + Math.random() * 3.8) * power;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: Math.round((56 + Math.random() * 26) * (power > 1 ? 1.15 : 1)),
        max: Math.round(82 * (power > 1 ? 1.15 : 1)),
        color,
        size: (1.8 + Math.random() * 2.2) * (power > 1 ? 1.15 : 1)
      });
    }
  }

  function drawFireworks(time) {
    if (!fireCtx) return;
    fireCtx.clearRect(0, 0, fwWidth, fwHeight);
    if (!reducedMotion && time - lastBurst > 2400) {
      launchFirework();
      lastBurst = time;
    }
    particles = particles.filter((p) => p.life > 0);
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.024;
      p.vx *= 0.992;
      p.life--;
      fireCtx.globalAlpha = Math.max(0, p.life / p.max);
      fireCtx.fillStyle = p.color;
      fireCtx.shadowBlur = 14;
      fireCtx.shadowColor = p.color;
      fireCtx.beginPath();
      fireCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      fireCtx.fill();
    }
    fireCtx.globalAlpha = 1;
    fireCtx.shadowBlur = 0;
    if (!reducedMotion) window.requestAnimationFrame(drawFireworks);
  }

  if (fireCtx) {
    resizeFireworks();
    window.addEventListener('resize', resizeFireworks, { passive: true });
    drawFireworks(0);
  }

  const celebrateBtn = $('celebrateBtn');
  if (celebrateBtn) {
    celebrateBtn.addEventListener('click', () => {
      // Immediate bright center burst + 5 cascading celebratory bursts
      launchFirework(fwWidth * 0.5, fwHeight * 0.36, 1.35);
      for (let i = 1; i <= 5; i++) {
        window.setTimeout(() => {
          launchFirework(fwWidth * (0.16 + Math.random() * 0.68), fwHeight * (0.14 + Math.random() * 0.42), 1.25);
        }, i * 200);
      }
      spawnHeartBurst(fwWidth / 2, fwHeight * 0.5, 22);
      const oldText = celebrateBtn.textContent;
      celebrateBtn.textContent = 'শুভ নববর্ষ মিমি! ✨';
      window.setTimeout(() => { celebrateBtn.textContent = oldText; }, 1600);
    });
  }

  // Secret love note toggle
  const secretToggle = $('secretNoteToggle');
  const secretText = $('secretNoteText');
  if (secretToggle && secretText) {
    secretToggle.addEventListener('click', () => {
      clearSecretNudge();
      const opening = secretText.hidden;
      secretText.hidden = !opening;
      secretToggle.setAttribute('aria-expanded', String(opening));
      secretToggle.textContent = opening ? 'গোপন কথাটি ভাঁজ করো 💌' : 'আরও একটি গোপন কথা খোলো 💌';
      if (opening) {
        const rect = secretToggle.getBoundingClientRect();
        spawnHeartBurst(rect.left + rect.width / 2, rect.top, 8);
      }
    });
  }

  // Interactive promise cards + one-time animated tap finger guide on first card
  const tapGuide = $('tapGuide');
  const firstPromiseCard = $('firstPromiseCard');
  let guideDismissed = false;
  function dismissTapGuide() {
    if (guideDismissed) return;
    guideDismissed = true;
    if (tapGuide) tapGuide.classList.add('hidden-guide');
    if (firstPromiseCard) firstPromiseCard.classList.remove('has-tap-guide');
    window.setTimeout(() => {
      if (tapGuide) tapGuide.remove();
    }, 380);
  }

  document.querySelectorAll('.memory-card[data-reveal]').forEach((card) => {
    card.addEventListener('click', () => {
      dismissTapGuide();
      const secret = card.querySelector('.memory-secret');
      const hint = card.querySelector('.memory-tap-hint');
      if (!secret) return;
      const isOpen = card.classList.toggle('revealed');
      secret.hidden = !isOpen;
      card.setAttribute('aria-expanded', String(isOpen));
      if (hint) hint.textContent = isOpen ? 'ভালোবাসায় বাঁধা ♥' : 'প্রতিশ্রুতি দেখতে ছুঁয়ে দেখো';
      if (isOpen) {
        const rect = card.getBoundingClientRect();
        spawnHeartBurst(rect.left + rect.width / 2, rect.top + 24, 6);
      }
    });
  });

  // Wish form & saved keepsakes
  const form = $('wishForm');
  const input = $('wishInput');
  const wishModal = $('wishModal');
  const savedWishesEl = $('savedWishes');
  const WISH_KEY = 'mimi_newyear_2027_wishes';

  function loadWishes() {
    try {
      const raw = window.localStorage.getItem(WISH_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function renderSavedWishes(list = loadWishes()) {
    if (!savedWishesEl) return;
    savedWishesEl.replaceChildren();
    list.forEach((text) => {
      const chip = document.createElement('span');
      chip.className = 'wish-chip';
      chip.textContent = `♥ ${text}`;
      savedWishesEl.appendChild(chip);
    });
  }
  renderSavedWishes();

  function openWishModal(wish) {
    $('modalWish').textContent = `“${wish}”`;
    wishModal.hidden = false;
    $('wishModalClose').focus();
    spawnHeartBurst(window.innerWidth / 2, window.innerHeight * 0.35, 12);
  }

  function closeWishModal() {
    wishModal.hidden = true;
    input.focus();
  }

  const WISH_ENDPOINT = 'https://formspree.io/f/xgayqlar';
  const sendWishBtn = form.querySelector('button[type="submit"]');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const wish = input.value.trim();
    if (!wish) {
      input.focus();
      return;
    }

    const list = loadWishes();
    list.unshift(wish);
    const trimmed = list.slice(0, 6);
    try {
      window.localStorage.setItem(WISH_KEY, JSON.stringify(trimmed));
    } catch (_) {}
    renderSavedWishes(trimmed);

    const feedback = $('wishFeedback');
    const originalBtnText = sendWishBtn ? sendWishBtn.textContent : '';
    if (sendWishBtn) {
      sendWishBtn.disabled = true;
      sendWishBtn.textContent = 'পাঠানো হচ্ছে…';
    }
    feedback.textContent = 'তোমার ইচ্ছেটি ভালোবাসায় পাঠানো হচ্ছে…';

    try {
      const response = await fetch(WISH_ENDPOINT, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          wish: wish,
          source: 'শুভ নববর্ষ ২০২৭ — মিমির জন্য',
          time: new Date().toLocaleString('en-GB', { timeZone: 'Asia/Dhaka' })
        })
      });
      if (response.ok) {
        feedback.textContent = 'তোমার ইচ্ছেটি সংরক্ষণ করা হয়েছে ও পৌঁছে দেওয়া হয়েছে ♥';
      } else {
        feedback.textContent = 'তোমার সুন্দর ইচ্ছেটি ভালোবাসায় মুড়িয়ে রাখা হলো।';
      }
    } catch (_) {
      feedback.textContent = 'তোমার সুন্দর ইচ্ছেটি এখানে রাখা হলো। ইন্টারনেট সংযোগ পেলে আবার পাঠাতে পারবে।';
    } finally {
      if (sendWishBtn) {
        sendWishBtn.disabled = false;
        sendWishBtn.textContent = originalBtnText;
      }
    }

    openWishModal(wish);
    form.reset();
  });

  $('wishModalClose').addEventListener('click', closeWishModal);
  $('wishModalDone').addEventListener('click', closeWishModal);
  wishModal.addEventListener('click', (event) => {
    if (event.target === wishModal) closeWishModal();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !wishModal.hidden) closeWishModal();
  });

  // Live New Year 2027 countdown (Asia/Dhaka +06:00)
  const targetNewYear = new Date('2027-01-01T00:00:00+06:00').getTime();
  function updateCountdown() {
    const now = Date.now();
    const el = $('countdown');
    if (now >= targetNewYear) {
      if (el) el.innerHTML = '<div class="new-year-live">✦ ২০২৭ এসে গেছে, প্রিয় মিমি! ✦</div>';
      return;
    }
    let left = Math.max(0, targetNewYear - now);
    const days = Math.floor(left / 86400000);
    left %= 86400000;
    const hours = Math.floor(left / 3600000);
    left %= 3600000;
    const minutes = Math.floor(left / 60000);
    const seconds = Math.floor((left % 60000) / 1000);
    $('countDays').textContent = bnPad(days);
    $('countHours').textContent = bnPad(hours);
    $('countMinutes').textContent = bnPad(minutes);
    $('countSeconds').textContent = bnPad(seconds);
  }
  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  // Share button
  $('shareButton').addEventListener('click', async () => {
    const shareData = {
      title: 'শুভ নববর্ষ ২০২৭, মিমি ❤️',
      text: 'প্রিয় মিমি, তোমাকে জানাই নতুন বছরের অনেক শুভেচ্ছা। তোমাকে অনেক ভালোবাসি। তোমাকেই সারা জীবন চাই। ♥',
      url: window.location.href
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(`${shareData.text} ${shareData.url}`);
        $('wishFeedback').textContent = 'শুভেচ্ছার লিংক কপি হয়েছে।';
      } else {
        const area = document.createElement('textarea');
        area.value = `${shareData.text} ${shareData.url}`;
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        area.remove();
        $('wishFeedback').textContent = 'শুভেচ্ছার লিংক কপি হয়েছে।';
      }
    } catch (error) {
      if (error.name !== 'AbortError') {
        $('wishFeedback').textContent = 'ব্রাউজারের শেয়ার অপশন থেকে পাতাটি ভাগ করে নিতে পারো।';
      }
    }
  });
})();