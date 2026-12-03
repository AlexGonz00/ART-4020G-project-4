(() => {

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

  // Change header background on scroll
  function initHeaderScroll() {
    const header = document.querySelector('[data-site-header]');
    if (!header) return;
    let ticking = false;
    const update = () => { header.classList.toggle('is-scrolled', window.scrollY > 40); ticking = false; };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  // Slick carousel
  function applyApgAria(container, liveMode) {
    const track = container.querySelector('.slick-track');
    if (track) {
      track.removeAttribute('role');

      // "off" while auto-rotating, "polite" otherwise
      track.setAttribute('aria-live', liveMode);
    }
    const slides = container.querySelectorAll('.slick-slide');
    slides.forEach((slide, i) => {
      slide.setAttribute('role', 'group');
      slide.setAttribute('aria-roledescription', 'slide');
      slide.setAttribute('aria-label', `${i + 1} of ${slides.length}`);
      slide.removeAttribute('aria-describedby');
    });
  }

  // Features for hero carousel:
  // -Videos are loaded one at a time using data-src
  // -Control buttons
  function initHero() {
    const $ = window.jQuery;
    const hero = document.querySelector('[data-hero]');
    if (!hero || !$ || !$.fn || !$.fn.slick) return;

    const slidesEl = hero.querySelector('[data-hero-slides]');
    const videos = [...slidesEl.querySelectorAll('video')];
    const FALLBACK_MS = 6000;

    let focusHold = false;
    let offscreen = false;
    let timer = null;
    const $slides = $(slidesEl);

    const effective = () => !focusHold && !offscreen && !document.hidden;
    const current = () => slidesEl.querySelector('.slick-current video');
    const next = () => $slides.slick('slickNext');

    function stopMedia() {
      clearTimeout(timer);
      videos.forEach((v) => { v.pause(); v.classList.remove('is-playing'); });
    }

    function run() {
      clearTimeout(timer);
      const video = current();
      if (!effective()) { if (video) video.pause(); return; }
      if (!video) { timer = setTimeout(next, FALLBACK_MS); return; }
      if (!video.getAttribute('src') && video.dataset.src) video.src = video.dataset.src; // lazy load
      const p = video.play();
      if (p && p.catch) p.catch(() => { timer = setTimeout(next, FALLBACK_MS); });
    }

    videos.forEach((v) => {
      v.addEventListener('playing', () => v.classList.add('is-playing'));
      v.addEventListener('ended', () => { if (effective() && v === current()) next(); });
      v.addEventListener('error', () => { if (effective() && v === current()) { clearTimeout(timer); timer = setTimeout(next, FALLBACK_MS); } });
    });

    // Auto-rotating, so screen readers shouldn't announce every slide change
    $slides.on('init reInit', () => { applyApgAria(hero, 'off'); hero.classList.add('is-ready'); });
    $slides.on('beforeChange', stopMedia);
    $slides.on('afterChange', run);

    // Slick configurations
    $slides.slick({
      rows: 0,
      slide: '[data-slide]',
      fade: true,
      infinite: true,
      arrows: false,
      dots: false,
      autoplay: false,
      pauseOnHover: false,
      pauseOnFocus: false,
      speed: reduceMotion.matches ? 0 : 600,
      accessibility: true
    });

    hero.querySelector('[data-hero-prev]').addEventListener('click', () => $slides.slick('slickPrev'));
    hero.querySelector('[data-hero-next]').addEventListener('click', () => next());

    hero.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) { focusHold = true; run(); } });
    hero.addEventListener('focusout', (e) => { if (!hero.contains(e.relatedTarget)) { focusHold = false; run(); } });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => { offscreen = !entry.isIntersecting; run(); }, { threshold: 0.15 }).observe(hero);
    }
    document.addEventListener('visibilitychange', run);

    run();
  }

  // Card carousel
  function initCardCarousel() {
    const $ = window.jQuery;
    const wrap = document.querySelector('[data-cards-carousel]');
    if (!wrap || !$ || !$.fn || !$.fn.slick) return;
    const $wrap = $(wrap);
    const $slides = $wrap.find('[data-cards-slides]');

    $slides.on('init reInit', () => applyApgAria(wrap, 'polite'));
    $slides.slick({
      slide: '[data-slide]',
      slidesToShow: 3,
      slidesToScroll: 1,
      infinite: false,
      dots: false,
      arrows: true,
      prevArrow: $wrap.find('[data-cards-prev]'),
      nextArrow: $wrap.find('[data-cards-next]'),
      speed: reduceMotion.matches ? 0 : 350,
      responsive: [
        { breakpoint: 1024, settings: { slidesToShow: 2 } },
        { breakpoint: 640, settings: { slidesToShow: 1 } }
      ]
    });
  }
  
  const detailButtons = document.querySelectorAll('[data-toggle-details]');
  
  detailButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const details = button.parentElement?.querySelector('[data-details]');
      const isHidden = details?.hasAttribute('hidden');
  
      if (!details) return;
  
      details.toggleAttribute('hidden');
      button.textContent = isHidden ? 'Hide details' : 'Show details';
    });
  });

  initHeaderScroll();
  initHero();
  initCardCarousel();
})();
