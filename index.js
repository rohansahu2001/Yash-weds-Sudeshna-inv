/* ============================================================
   INDEX.JS
   Organized by functionality:
   1. Setup & GSAP registration
   2. Intro sequence (cover -> play -> video -> reveal site)
   3. Hero parallax + section scroll animations
   4. Scratch-to-reveal canvas
   5. Fullscreen video play/pause on scroll
   6. Gallery + lightbox with swipe
   7. RSVP form validation + confetti
   8. Ambient falling petals
   9. Ambient music toggle
============================================================= */

document.addEventListener('DOMContentLoaded', () => {

  gsap.registerPlugin(ScrollTrigger);

  /* ==========================================================
     1. INTRO SEQUENCE
  ========================================================== */
  const intro       = document.getElementById('intro');
  const introCover   = document.querySelector('.intro__cover');
  const introVideo   = document.getElementById('introVideo');
  const playBtn      = document.getElementById('playBtn');
  const introHint    = document.querySelector('.intro__hint');
  const site         = document.getElementById('site');
  const musicToggle  = document.getElementById('musicToggle');
  const bgMusic      = document.getElementById('bgMusic');
  let musicPlaying   = false;

  function revealSite(){
    // Fade the intro overlay out, reveal the scrollable site underneath
    gsap.timeline({
      onComplete(){
        intro.remove();
        ScrollTrigger.refresh();
      }
    })
    .to(intro, { autoAlpha: 0, duration: 1.1, ease: 'power2.inOut' })
    .set(site, { visibility: 'visible' }, 0)
    .to(site, { autoAlpha: 1, duration: 1.2, ease: 'power2.out' }, 0.15)
    .call(() => musicToggle.classList.add('is-visible'), null, 0.3)
    .call(() => playHeroVideo(), null, 0.3)
    .call(() => startPetals(), null, 0.3);
  }

  function preloadAllVideos(){
    // Kick every video off downloading in parallel the moment the user taps
    // "tap to begin" — by the time they scroll to each section later, the
    // video is already buffered instead of starting a fresh fetch.
    const videosToPreload = document.querySelectorAll('.hero__video, .video-section__video');
    videosToPreload.forEach((vid) => {
      vid.preload = 'auto';
      // Nudging currentTime forces some browsers (notably Safari) to
      // actually start buffering instead of waiting for play()/visibility.
      try { vid.load(); } catch (e) { /* no-op if load() unsupported here */ }
    });
  }

  function startIntro(){
    // Begin downloading every section's video in the background right away
    preloadAllVideos();

    // Instant switch — no fade/zoom. Everything below runs synchronously
    // inside the click handler so mobile browsers (iOS Safari especially)
    // treat play() as a direct result of the user's tap and allow it.
    gsap.set([playBtn, introHint], { autoAlpha: 0 });
    gsap.set(introCover, { autoAlpha: 0 });
    gsap.set(introVideo, { autoAlpha: 1 });

    introVideo.currentTime = 0;
    introVideo.play().catch(()=>{ /* still blocked on some browsers even with a direct gesture */ });

    // Play ambient music
    if (bgMusic && (bgMusic.querySelector('source') || bgMusic.src)) {
      bgMusic.play().then(() => {
        musicPlaying = true;
        musicToggle.classList.add('is-playing');
      }).catch((err) => {
        console.log("Audio autoplay failed or was blocked:", err);
      });
    }

    // when the intro video finishes, reveal the site
    introVideo.addEventListener('ended', revealSite, { once: true });

    // Safety net: if video metadata fails to load, still let the user in
    introVideo.addEventListener('error', () => {
      setTimeout(revealSite, 800);
    }, { once: true });
  }

  playBtn.addEventListener('click', startIntro, { once: true });

  /* ==========================================================
     2. HERO PARALLAX + SECTION REVEALS
  ========================================================== */
  const heroVideo = document.querySelector('.hero__video');

  function playHeroVideo(){
    heroVideo.play().catch(()=>{});
  }

  // Parallax scale/translate on hero video as user scrolls away
  gsap.to('.hero__video', {
    scale: 1.32,
    ease: 'none',
    scrollTrigger: {
      scroller: site,
      trigger: '.hero',
      start: 'top top',
      end: 'bottom top',
      scrub: true
    }
  });

  gsap.to('.hero__content', {
    yPercent: -25,
    autoAlpha: 0,
    ease: 'none',
    scrollTrigger: {
      scroller: site,
      trigger: '.hero',
      start: 'top top',
      end: 'bottom top',
      scrub: true
    }
  });

  // Generic fade/rise-in for eyebrow + title pairs
  document.querySelectorAll('.section-title').forEach((title) => {
    const eyebrow = title.previousElementSibling;
    gsap.set([eyebrow, title], { autoAlpha: 0, y: 26 });
    gsap.to([eyebrow, title], {
      autoAlpha: 1, y: 0,
      duration: 1,
      ease: 'power3.out',
      stagger: .12,
      scrollTrigger: {
        scroller: site,
        trigger: title,
        start: 'top 82%'
      }
    });
  });

  /* ==========================================================
     5. FULLSCREEN VIDEO SECTIONS — play/pause + fade on scroll
  ========================================================== */
  document.querySelectorAll('.video-section').forEach((sec) => {
    const vid = sec.querySelector('video');
    const caption = sec.querySelector('.video-section__caption');

    gsap.set(caption, { autoAlpha: 0, y: 30 });

    ScrollTrigger.create({
      scroller: site,
      trigger: sec,
      start: 'top 60%',
      end: 'bottom 40%',
      onEnter(){ vid.play().catch(()=>{}); gsap.to(caption, { autoAlpha:1, y:0, duration:1, ease:'power3.out' }); },
      onEnterBack(){ vid.play().catch(()=>{}); gsap.to(caption, { autoAlpha:1, y:0, duration:.6 }); },
      onLeave(){ vid.pause(); gsap.to(caption, { autoAlpha:0, y:-20, duration:.6 }); },
      onLeaveBack(){ vid.pause(); gsap.to(caption, { autoAlpha:0, y:20, duration:.6 }); }
    });

    // subtle scale-out parallax
    gsap.to(vid, {
      scale: 1.22,
      ease: 'none',
      scrollTrigger: {
        scroller: site,
        trigger: sec,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true
      }
    });
  });
const openingScreen = document.getElementById('openingScreen');
const openingCover  = document.getElementById('openingCover');
const openingVideo  = document.getElementById('openingVideo');
const openingPlayBtn = document.getElementById('openingPlayBtn');

function playOpeningVideo(){
  // Hide the cover + button instantly, then play
  openingCover.style.opacity = '0';
  openingPlayBtn.style.opacity = '0';
  openingPlayBtn.style.pointerEvents = 'none';

  openingVideo.style.opacity = '1';
  openingVideo.currentTime = 0;
  openingVideo.play().catch(()=>{});
}

// Trigger on tapping the cover image OR the button
openingCover.addEventListener('click', playOpeningVideo, { once: true });
openingPlayBtn.addEventListener('click', playOpeningVideo, { once: true });
  /* ==========================================================
     4. SCRATCH-TO-REVEAL CANVAS
  ========================================================== */
  const canvas   = document.getElementById('scratchCanvas');
  const ctx      = canvas.getContext('2d');
  const frame    = document.querySelector('.scratch__frame');
  const progressFill = document.getElementById('scratchProgressFill');
  let scratchReady = false;
  let scratchDone   = false;

  function sizeCanvas(){
    const rect = frame.getBoundingClientRect();
    canvas.width  = rect.width;
    canvas.height = rect.height;
    drawScratchSurface();
  }

  function drawScratchSurface(){
    const w = canvas.width, h = canvas.height;

    // Base dusty paper tone
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#EDE0C4');
    grad.addColorStop(1, '#D8C298');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Wrinkle-like streaks
    ctx.globalAlpha = .18;
    ctx.strokeStyle = '#8a734a';
    for (let i = 0; i < 26; i++){
      ctx.beginPath();
      const x1 = Math.random()*w, y1 = Math.random()*h;
      ctx.moveTo(x1, y1);
      ctx.lineTo(x1 + (Math.random()-.5)*w*.5, y1 + (Math.random()-.5)*h*.5);
      ctx.lineWidth = Math.random()*1.6;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Dust speckles
    ctx.fillStyle = '#6f5a34';
    for (let i = 0; i < 260; i++){
      ctx.globalAlpha = Math.random()*.25;
      ctx.beginPath();
      ctx.arc(Math.random()*w, Math.random()*h, Math.random()*1.4, 0, Math.PI*2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Gold shimmer texture
    ctx.fillStyle = '#C6A15B';
    for (let i = 0; i < 90; i++){
      ctx.globalAlpha = Math.random()*.35;
      ctx.beginPath();
      ctx.arc(Math.random()*w, Math.random()*h, Math.random()*1.8, 0, Math.PI*2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    scratchReady = true;
  }

  function goldParticleBurst(x, y){
    for (let i = 0; i < 4; i++){
      const p = document.createElement('span');
      const size = 3 + Math.random()*3;
      Object.assign(p.style, {
        position:'absolute',
        left: x + 'px', top: y + 'px',
        width: size+'px', height: size+'px',
        borderRadius:'50%',
        background:'#DCC08A',
        pointerEvents:'none',
        zIndex: 4,
        boxShadow:'0 0 6px rgba(220,192,138,.9)'
      });
      frame.appendChild(p);
      gsap.to(p, {
        x: (Math.random()-.5)*60,
        y: (Math.random()-.5)*60 - 20,
        opacity: 0,
        duration: .7 + Math.random()*.4,
        ease: 'power2.out',
        onComplete: () => p.remove()
      });
    }
  }

  function scratchAt(clientX, clientY){
    if (!scratchReady || scratchDone) return;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 26, 0, Math.PI*2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';

    goldParticleBurst(x, y);
    checkScratchProgress();
  }

  function checkScratchProgress(){
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let cleared = 0;
    const step = 4 * 12; // sample every 12th pixel for performance
    let total = 0;
    for (let i = 3; i < data.length; i += step){
      total++;
      if (data[i] === 0) cleared++;
    }
    const pct = Math.round((cleared/total) * 100);
    progressFill.style.width = pct + '%';

    if (pct >= 60 && !scratchDone){
      scratchDone = true;
      completeScratchReveal();
    }
  }

  function completeScratchReveal(){
    gsap.to(canvas, {
      autoAlpha: 0,
      duration: 1,
      ease: 'power2.out',
      onComplete(){ canvas.style.pointerEvents = 'none'; }
    });
    gsap.fromTo('.scratch__image',
      { scale: 1.1 },
      { scale: 1, duration: 1.3, ease: 'power3.out' }
    );
    gsap.to(progressFill.parentElement, { autoAlpha: 0, duration: .6, delay:.3 });
  }

  let isScratching = false;
  function pointerDown(e){ isScratching = true; scratchAt(...clientCoords(e)); }
  function pointerMove(e){ if (isScratching) scratchAt(...clientCoords(e)); }
  function pointerUp(){ isScratching = false; }
  function clientCoords(e){
    if (e.touches && e.touches[0]) return [e.touches[0].clientX, e.touches[0].clientY];
    return [e.clientX, e.clientY];
  }

  canvas.addEventListener('mousedown', pointerDown);
  canvas.addEventListener('mousemove', pointerMove);
  window.addEventListener('mouseup', pointerUp);
  canvas.addEventListener('touchstart', pointerDown, { passive: true });
  canvas.addEventListener('touchmove', pointerMove, { passive: true });
  canvas.addEventListener('touchend', pointerUp);

  // size once fonts/layout settle, and on resize
  setTimeout(sizeCanvas, 50);
  window.addEventListener('resize', sizeCanvas);

  /* ==========================================================
     6. GALLERY — 3D SWIPE CARD-STACK + LIGHTBOX
     A continuous "progress" value (0..cards-1) drives every
     card's transform. Dragging finger right-to-left increases
     progress: the current card lifts up (-Y), fades and tilts
     away, while the next card rotates in from behind (rotateY +
     translateZ) to take center stage. Release snaps to the
     nearest whole card with a spring ease.
  ========================================================== */
  const galleryStage = document.getElementById('galleryStage');
  const galleryCards  = Array.from(galleryStage.querySelectorAll('.gallery-3d__card'));
  const galleryDotsWrap = document.getElementById('galleryDots');
  const galleryTotal = galleryCards.length;

  galleryCards.forEach(() => {
    const dot = document.createElement('span');
    dot.className = 'dot';
    galleryDotsWrap.appendChild(dot);
  });
  const galleryDots = Array.from(galleryDotsWrap.children);

  const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

  let galleryProgress = 0;   // continuous position, e.g. 2.35
  let galleryIndex = 0;      // settled whole-number index
  let isDragging = false;
  let dragStartX = 0;
  let dragStartProgress = 0;
  let dragMoved = 0;

  function eventX(e){
    if (e.touches && e.touches[0]) return e.touches[0].clientX;
    if (e.changedTouches && e.changedTouches[0]) return e.changedTouches[0].clientX;
    return e.clientX;
  }

  function styleForOffset(offset){
    if (offset <= 0){
      // Center card, and cards that have already begun exiting upward
      const o = clamp(offset, -1.3, 0);
      return {
        x: o * 46,
        y: o * 230,
        z: 0,
        rotY: 0,
        rotZ: o * -15,
        scale: clamp(1 + o * 0.3, 0.6, 1),
        opacity: clamp(1 + o * 1.15, 0, 1)
      };
    }
    // Upcoming cards, stacked behind and to the right in 3D depth
    const o = clamp(offset, 0, 3);
    return {
      x: o * 28,
      y: 0,
      z: o * -170,
      rotY: o * -22,
      rotZ: 0,
      scale: clamp(1 - o * 0.09, 0.6, 1),
      opacity: clamp(1 - o * 0.4, 0, 1)
    };
  }

  function renderGallery(progress){
    galleryCards.forEach((card, i) => {
      const offset = i - progress;
      const s = styleForOffset(offset);
      card.style.transform =
        `translate(-50%,-50%) translate3d(${s.x}px, ${s.y}px, ${s.z}px) rotateY(${s.rotY}deg) rotateZ(${s.rotZ}deg) scale(${s.scale})`;
      card.style.opacity = s.opacity;
      card.style.zIndex = Math.round(500 - offset * 80);
      card.style.pointerEvents = Math.abs(offset) < 0.5 ? 'auto' : 'none';
    });
  }

  function updateGalleryDots(){
    galleryDots.forEach((d, i) => d.classList.toggle('is-active', i === galleryIndex));
  }

  function settleGalleryTo(index){
    const target = clamp(index, 0, galleryTotal - 1);
    const proxy = { p: galleryProgress };
    gsap.to(proxy, {
      p: target,
      duration: .65,
      ease: 'power3.out',
      onUpdate(){ galleryProgress = proxy.p; renderGallery(galleryProgress); },
      onComplete(){
        galleryIndex = target;
        galleryProgress = target;
        updateGalleryDots();
      }
    });
  }

  function onGalleryStart(e){
    isDragging = true;
    dragMoved = 0;
    dragStartX = eventX(e);
    dragStartProgress = galleryProgress;
  }
  function onGalleryMove(e){
    if (!isDragging) return;
    const x = eventX(e);
    const dx = x - dragStartX;
    dragMoved = Math.max(dragMoved, Math.abs(dx));
    const stageWidth = galleryStage.clientWidth || 300;
    galleryProgress = clamp(dragStartProgress - (dx / stageWidth) * 1.5, 0, galleryTotal - 1);
    renderGallery(galleryProgress);
  }
  function onGalleryEnd(e){
    if (!isDragging) return;
    isDragging = false;

    if (dragMoved < 8){
      // Treat as a tap — open the centered card in the lightbox
      openLightbox(galleryIndex);
      settleGalleryTo(galleryIndex);
      return;
    }
    settleGalleryTo(Math.round(galleryProgress));
  }

  galleryStage.addEventListener('touchstart', onGalleryStart, { passive: true });
  galleryStage.addEventListener('touchmove', onGalleryMove, { passive: true });
  galleryStage.addEventListener('touchend', onGalleryEnd);
  galleryStage.addEventListener('mousedown', onGalleryStart);
  window.addEventListener('mousemove', onGalleryMove);
  window.addEventListener('mouseup', onGalleryEnd);

  renderGallery(0);
  updateGalleryDots();

  ScrollTrigger.create({
    scroller: site,
    trigger: '.gallery-3d',
    start: 'top 80%',
    onEnter(){
      gsap.fromTo(galleryStage, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 1, ease: 'power3.out' });
    }
  });

  /* ---------------- LIGHTBOX (opened by tapping the centered card) ---------------- */
  const lightbox = document.getElementById('lightbox');
  const lightboxImage = document.getElementById('lightboxImage');
  const lightboxStage = document.getElementById('lightboxStage');
  const lightboxClose = document.getElementById('lightboxClose');
  let lightboxIndex = 0;

  function openLightbox(index){
    lightboxIndex = index;
    lightboxImage.src = galleryCards[index].querySelector('img').src;
    lightbox.classList.add('is-open');
    gsap.fromTo(lightboxImage, { scale: .9, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: .5, ease: 'power3.out' });
  }
  function closeLightbox(){
    gsap.to(lightboxImage, {
      scale: .95, autoAlpha: 0, duration: .3, ease: 'power2.in',
      onComplete(){ lightbox.classList.remove('is-open'); }
    });
  }
  function showLightboxIndex(index, dir){
    lightboxIndex = (index + galleryCards.length) % galleryCards.length;
    gsap.to(lightboxImage, {
      x: dir * -40, autoAlpha: 0, duration: .22, ease: 'power2.in',
      onComplete(){
        lightboxImage.src = galleryCards[lightboxIndex].querySelector('img').src;
        gsap.fromTo(lightboxImage, { x: dir * 40, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: .3, ease: 'power2.out' });
      }
    });
  }

  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });

  let lightboxTouchStartX = 0;
  lightboxStage.addEventListener('touchstart', (e) => { lightboxTouchStartX = e.touches[0].clientX; }, { passive: true });
  lightboxStage.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - lightboxTouchStartX;
    if (Math.abs(dx) > 50){
      dx < 0 ? showLightboxIndex(lightboxIndex + 1, 1) : showLightboxIndex(lightboxIndex - 1, -1);
    }
  }, { passive: true });



  /* ==========================================================
     8. AMBIENT FALLING PETALS
     Continuously spawns small petal divs into the fixed overlay
     layer. Each petal falls the full height once (petal-fall)
     while gently swaying side to side (petal-sway), then removes
     itself when the fall animation ends — so the DOM never
     accumulates old petals. Skipped entirely for people who
     prefer reduced motion.
  ========================================================== */
  const petalsLayer = document.getElementById('petalsLayer');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const petalVariants = ['petal--gold', 'petal--blush', 'petal--ivory'];
  let petalTimer = null;

  function spawnPetal(){
    const petal = document.createElement('div');
    const size = 8 + Math.random() * 9;          // 8–17px
    const fallDuration = 9 + Math.random() * 8;   // 9–17s to cross the screen
    const swayDuration  = 2.4 + Math.random() * 2.2;

    petal.className = `petal ${petalVariants[Math.floor(Math.random() * petalVariants.length)]}`;
    petal.style.left = Math.random() * 100 + '%';
    petal.style.width  = size + 'px';
    petal.style.height = (size * 1.15) + 'px';
    petal.style.animationDuration = `${fallDuration}s, ${swayDuration}s`;
    petal.style.animationDelay = `${Math.random() * 0.5}s, 0s`;

    petal.addEventListener('animationend', (e) => {
      if (e.animationName === 'petal-fall') petal.remove();
    });

    petalsLayer.appendChild(petal);
  }

  function startPetals(){
    if (prefersReducedMotion || petalTimer) return;
    for (let i = 0; i < 4; i++) setTimeout(spawnPetal, i * 350); // gentle initial burst
    petalTimer = setInterval(spawnPetal, 650);

    // Pause spawning (but don't clear existing petals) while the tab is
    // hidden, so it doesn't burn cycles or flood the DOM in the background
    document.addEventListener('visibilitychange', () => {
      if (document.hidden){
        clearInterval(petalTimer);
        petalTimer = null;
      } else if (!petalTimer){
        petalTimer = setInterval(spawnPetal, 650);
      }
    });
  }

  /* ==========================================================
     9. AMBIENT MUSIC TOGGLE
  ========================================================== */
  musicToggle.addEventListener('click', () => {
    if (!bgMusic.querySelector('source') && !bgMusic.src) return; // no audio source provided
    musicPlaying = !musicPlaying;
    musicPlaying ? bgMusic.play().catch(()=>{}) : bgMusic.pause();
    musicToggle.classList.toggle('is-playing', musicPlaying);
  });

});