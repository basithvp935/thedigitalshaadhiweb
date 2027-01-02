/* ==========================================================================
   THE DIGITAL SHADHI — main.js
   Shared behaviour for every page plus page-specific modules.
   Each module checks that its markup exists before running, so one file
   powers index, templates, about and contact.
   --------------------------------------------------------------------------
   01. Setup & helpers
   02. Template data + invitation renderer
   03. Theme toggle
   04. Smooth scroll (Lenis + ScrollTrigger)
   05. Preloader
   06. Navbar, mobile menu, scroll UI
   07. Cursor
   08. Text, image, swirl & parallax animations
   09. Home: hero, showcase, steps, countdown, stats, testimonials, CTA
   10. Templates page
   11. Preview + demo modals
   12. About page
   13. Contact page
   14. Footer newsletter & misc
   15. Boot
   ========================================================================== */
(() => {
  'use strict';

  /* ========================================================================
     01. SETUP & HELPERS
     ======================================================================== */
  const root = document.documentElement;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGSAP = typeof window.gsap !== 'undefined';
  const hasST = hasGSAP && typeof window.ScrollTrigger !== 'undefined';
  const hasFlip = hasGSAP && typeof window.Flip !== 'undefined';

  if (hasST) gsap.registerPlugin(ScrollTrigger);
  if (hasFlip) gsap.registerPlugin(Flip);
  if (reduceMotion) root.classList.add('reduced-motion');

  /** Shared namespace so three-scene.js can reach Lenis and flags. */
  const DS = (window.DS = window.DS || {});
  DS.reduceMotion = reduceMotion;

  const unsplash = (id, w = 800, h) =>
    `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}${h ? `&h=${h}` : ''}&q=70`;

  /** True when a string contains Devanagari (so we can avoid letter-spacing it). */
  const devaClass = (str) => (/[ऀ-ॿ]/.test(str) ? ' is-deva' : '');

  const formatINR = (n) => '₹' + Number(n).toLocaleString('en-IN');

  const escapeHTML = (str) =>
    String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const debounce = (fn, wait = 150) => {
    let t;
    return (...args) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...args), wait);
    };
  };

  /** Branded placeholder used when a remote image fails to load. */
  const placeholderImage = (label = 'The Digital Shadhi') => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#61020B"/><stop offset="1" stop-color="#3D0107"/></linearGradient></defs><rect width="400" height="500" fill="url(#g)"/><rect x="18" y="18" width="364" height="464" rx="14" fill="none" stroke="#C8904F" stroke-opacity=".6"/><text x="200" y="250" text-anchor="middle" font-family="Georgia,serif" font-size="88" fill="#E0B068">DS</text><text x="200" y="300" text-anchor="middle" font-family="Georgia,serif" font-size="16" fill="#F6E7E8">${escapeHTML(label).slice(0, 40)}</text></svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  };

  // Swap broken images for the branded placeholder (capture phase catches img errors)
  document.addEventListener(
    'error',
    (e) => {
      const img = e.target;
      if (img && img.tagName === 'IMG' && !img.dataset.fallback) {
        img.dataset.fallback = '1';
        img.src = placeholderImage(img.alt);
      }
    },
    true
  );

  /* ========================================================================
     02. TEMPLATE DATA + INVITATION RENDERER
     ======================================================================== */
  const CATEGORIES = {
    card: { label: 'Wedding Card', icon: 'bi-envelope-paper-heart' },
    video: { label: 'Video Invite', icon: 'bi-camera-reels' },
    'save-date': { label: 'Save the Date', icon: 'bi-calendar-heart' },
    haldi: { label: 'Haldi / Mehendi', icon: 'bi-flower1' },
    website: { label: 'Wedding Website', icon: 'bi-laptop' },
  };

  // Price tiers used by the home showcase filter
  const TIERS = [
    { id: 'basic', label: 'Basic', max: 999 },
    { id: 'premium', label: 'Premium', max: 1999 },
    { id: 'royal', label: 'Royal', max: Infinity },
  ];
  const tierOf = (price) => TIERS.find((t) => price <= t.max);
  const TIER_LABEL = { basic: 'Basic', premium: 'Premium', royal: 'Royal' };

  // Live invitation designs shown in the home "Signature Invitation Templates" section
  const LIVE_DESIGNS = [
    { name: 'Lavender Envelope', tier: 'premium', url: 'https://thedigitalshaadhi3.vercel.app/invite.html' },
    { name: 'Bride & Groom Nikkah', tier: 'premium', url: 'https://weddinginvitation-one-lyart.vercel.app/' },
    { name: 'Royal Palace Gate', tier: 'royal', url: 'https://thedigitalshaadhi4.vercel.app/' },
    { name: 'Temple Doors', tier: 'royal', url: 'https://thedigitalshaadhi1.vercel.app/' },
    { name: 'Blush Floral Envelope', tier: 'premium', url: 'https://thedigitalshaadhi2.vercel.app/' },
    { name: 'Temple Sunset', tier: 'premium', url: 'https://kalidas-weds-nathiya.netlify.app/' },
    { name: 'Crimson Wax Seal', tier: 'premium', url: 'https://zahak-wedding-invitation.netlify.app/' },
    { name: 'Ivory Envelope', tier: 'basic', url: 'https://nikkah123.netlify.app/' },
    { name: 'Burgundy Ribbon', tier: 'premium', url: 'https://wedding-invitation-taupe-rho.vercel.app/' },
    { name: 'Emerald Seal', tier: 'basic', url: 'https://weddingcard1-five.vercel.app/' },
    { name: 'Pearl Lace Gatefold', tier: 'royal', url: 'https://thedigitalshaadhi7.vercel.app/' },
    { name: 'Shubh Vivah Doors', tier: 'royal', url: 'https://thedigitalshaadhi8.vercel.app/' },
    { name: 'Sage & Blush Ribbon', tier: 'royal', url: 'https://thedigitalshaadhi9.vercel.app/' },
    { name: 'Rose Palace Doors', tier: 'royal', url: 'https://thedigitalshaadhi10.vercel.app/' },
    { name: 'Burgundy Lace Envelope', tier: 'premium', url: 'https://thedigitalshaadhi11.vercel.app/' },
  ];
  const liveCardHTML = (d, i) => {
    const n = String(i + 1).padStart(2, '0');
    const label = TIER_LABEL[d.tier];
    return `
      <article class="tpl-card live-card" data-tier="${d.tier}">
        <a class="live-link" href="${d.url}" target="_blank" rel="noopener" aria-label="Open Design ${i + 1}, ${escapeHTML(d.name)} (${label}), live invitation in a new tab">
          <div class="live-media">
            <img src="assets/images/showcase/design-${n}.jpg" alt="Design ${i + 1}: ${escapeHTML(d.name)} digital wedding invitation" width="720" height="900" loading="lazy">
          </div>
          <div class="live-body">
            <div>
              <h3 class="tpl-name">${escapeHTML(d.name)}</h3>
              <p class="live-meta"><span class="live-tier tpl-tier--${d.tier}">${label}</span> Design ${n}</p>
            </div>
            <span class="live-go" aria-hidden="true"><i class="bi bi-arrow-up-right"></i></span>
          </div>
        </a>
        <div class="live-action">
          <button class="order-btn" type="button" data-order="${i}" aria-haspopup="dialog" aria-label="Order this design: ${escapeHTML(d.name)}"><i class="bi bi-bag-heart" aria-hidden="true"></i> Order This Design</button>
        </div>
      </article>`;
  };

  /**
   * Template catalogue. `featured` items appear on the home page.
   * popularity: higher = more popular. added: ISO date for "Newest" sort.
   */
  const TEMPLATES = [
    { id: 'royal-maroon-mahal', name: 'Royal Maroon Mahal', category: 'video', price: 1499, oldPrice: 2499, rating: 4.9, tag: 'Bestseller', img: '1587271407850-8d438ca9fdf2', theme: 'maroon', couple: ['Aarav', 'Meera'], date: '12 · 02 · 2027', blessing: '॥ श्री गणेशाय नमः ॥', label: 'शुभ विवाह', venue: 'Rajmahal Gardens, Udaipur', tradition: 'Hindu Royal Rajasthani', popularity: 99, added: '2026-06-02', featured: true },
    { id: 'ivory-lotus', name: 'Ivory Lotus Classic', category: 'card', price: 699, rating: 4.8, tag: 'Bestseller', img: '1600685890506-593fdf55949b', theme: 'ivory', couple: ['Riya', 'Kabir'], date: '24 · 11 · 2026', blessing: '॥ श्री गणेशाय नमः ॥', label: 'शुभ विवाह', venue: 'The Lotus Courtyard, Jaipur', tradition: 'Hindu', popularity: 95, added: '2026-03-14', featured: true },
    { id: 'marigold-haldi', name: 'Marigold Haldi Morning', category: 'haldi', price: 599, rating: 4.9, tag: 'New', img: '1597157639073-69284dc0fdaf', theme: 'haldi', couple: ['Anaya', 'Vihaan'], date: '10 · 02 · 2027', blessing: 'हल्दी की रस्म', label: 'Haldi Ceremony', venue: 'Sharma Haveli, Jodhpur', tradition: 'Haldi', popularity: 90, added: '2026-11-20', featured: true },
    { id: 'emerald-nikah', name: 'Emerald Nikah Noor', category: 'card', price: 799, rating: 4.9, tag: '', img: '1469371670807-013ccf25f16a', theme: 'emerald', couple: ['Zoya', 'Arhaan'], date: '05 · 03 · 2027', blessing: 'بسم الله الرحمن الرحيم', label: 'Nikah Ceremony', venue: 'Noor Mahal, Hyderabad', tradition: 'Muslim Nikah', popularity: 88, added: '2026-08-08', featured: true },
    { id: 'anand-karaj-heritage', name: 'Anand Karaj Heritage', category: 'video', price: 1299, rating: 5.0, tag: 'Trending', img: '1630526720753-aa4e71acf67d', theme: 'midnight', couple: ['Simran', 'Arjun'], date: '18 · 01 · 2027', blessing: 'ੴ ਸਤਿ ਨਾਮੁ', label: 'Anand Karaj', venue: 'Gurudwara Sahib, Amritsar', tradition: 'Sikh Anand Karaj', popularity: 93, added: '2026-09-30', featured: true },
    { id: 'blush-save-the-date', name: 'Blush Save the Date', category: 'save-date', price: 499, rating: 4.8, tag: 'New', img: '1621621667797-e06afc217fb0', theme: 'blush', couple: ['Isha', 'Rohan'], date: '14 · 02 · 2027', blessing: 'Save the Date', label: 'Save the Date', venue: 'Goa', tradition: 'Minimal Destination', popularity: 86, added: '2026-12-01', featured: true },
    { id: 'rajwada-website', name: 'Rajwada Wedding Website', category: 'website', price: 2999, oldPrice: 3999, rating: 4.9, tag: 'Signature', img: '1587271636175-90d58cdad458', theme: 'maroon', couple: ['Diya', 'Aditya'], date: '28 · 01 · 2027', blessing: '॥ शुभ विवाह ॥', label: 'Our Wedding', venue: 'City Palace, Jaipur', tradition: 'Royal Rajasthani', popularity: 91, added: '2026-07-19', featured: true },
    { id: 'mehendi-rang', name: 'Mehendi Rang Night', category: 'haldi', price: 649, rating: 4.7, tag: '', img: '1621801306185-8c0ccf9c8eb8', theme: 'emerald', couple: ['Kavya', 'Dev'], date: '09 · 02 · 2027', blessing: 'मेहंदी की रात', label: 'Mehendi Night', venue: 'Bagh-e-Noor Lawns, Lucknow', tradition: 'Mehendi', popularity: 84, added: '2026-05-11', featured: true },
    { id: 'goa-sunset', name: 'Goa Sunset Destination', category: 'save-date', price: 899, rating: 4.8, tag: '', img: '1537633552985-df8429e8048b', theme: 'ivory', couple: ['Tara', 'Neil'], date: '21 · 12 · 2026', blessing: 'Save the Date', label: 'Destination Wedding', venue: 'Candolim Beach, Goa', tradition: 'Christian Destination', popularity: 80, added: '2026-04-03' },
    { id: 'temple-bells', name: 'Kanjeevaram Temple Bells', category: 'card', price: 749, rating: 4.8, tag: '', img: '1617627143750-d86bc21e42bb', theme: 'haldi', couple: ['Lakshmi', 'Karthik'], date: '07 · 02 · 2027', blessing: '॥ शुभ मुहूर्त ॥', label: 'Kalyanam', venue: 'Kapaleeshwarar Hall, Chennai', tradition: 'South Indian', popularity: 82, added: '2026-10-12' },
    { id: 'garden-vows', name: 'Garden Vows', category: 'card', price: 599, rating: 4.7, tag: '', img: '1519741497674-611481863552', theme: 'ivory', couple: ['Sara', 'Daniel'], date: '16 · 05 · 2027', blessing: 'Two hearts, one covenant', label: 'Holy Matrimony', venue: "St. Mary's Garden, Kochi", tradition: 'Christian', popularity: 76, added: '2026-02-17' },
    { id: 'sangeet-starlight', name: 'Sangeet Starlight', category: 'video', price: 999, rating: 4.9, tag: 'Trending', img: '1610173827002-62c0f1f05d04', theme: 'midnight', couple: ['Naina', 'Kunal'], date: '11 · 02 · 2027', blessing: 'संगीत संध्या', label: 'Sangeet Night', venue: 'The Grand Ballroom, Delhi', tradition: 'Sangeet', popularity: 89, added: '2026-11-02' },
    { id: 'golden-reception', name: 'Golden Reception Soirée', category: 'video', price: 1199, rating: 4.8, tag: '', img: '1606800052052-a08af7148866', theme: 'maroon', couple: ['Pooja', 'Rahul'], date: '15 · 02 · 2027', blessing: 'Reception', label: 'Wedding Reception', venue: 'Taj Lawns, Mumbai', tradition: 'Reception', popularity: 79, added: '2026-06-25' },
    { id: 'minimal-love-site', name: 'Minimal Love Website', category: 'website', price: 2499, rating: 4.8, tag: 'New', img: '1604017011826-d3b4c23f8914', theme: 'ivory', couple: ['Ananya', 'Vikram'], date: '03 · 04 · 2027', blessing: 'Our Story', label: 'Wedding Website', venue: 'Shimla Hills', tradition: 'Minimal', popularity: 74, added: '2026-12-08' },
    { id: 'jharokha-save-date', name: 'Jharokha Save the Date', category: 'save-date', price: 549, rating: 4.7, tag: '', img: '1583878545126-2f1ca0142714', theme: 'blush', couple: ['Riddhi', 'Yash'], date: '20 · 01 · 2027', blessing: '॥ शुभ विवाह ॥', label: 'Save the Date', venue: 'Lake Palace, Udaipur', tradition: 'Royal Rajasthani', popularity: 77, added: '2026-09-09' },
    { id: 'sunshine-haldi', name: 'Sunshine Haldi Splash', category: 'haldi', price: 549, rating: 4.6, tag: '', img: '1525258946800-98cfd641d0de', theme: 'haldi', couple: ['Myra', 'Aryan'], date: '13 · 02 · 2027', blessing: 'हल्दी उत्सव', label: 'Haldi Ceremony', venue: 'Farmhouse 9, Chandigarh', tradition: 'Haldi', popularity: 72, added: '2026-08-21' },
    { id: 'bagh-garden-site', name: 'Bagh Garden Website', category: 'website', price: 2799, rating: 4.9, tag: '', img: '1522673607200-164d1b6ce486', theme: 'emerald', couple: ['Aisha', 'Kabir'], date: '02 · 03 · 2027', blessing: 'Welcome to our wedding', label: 'Wedding Website', venue: 'Mughal Gardens, Srinagar', tradition: 'Garden', popularity: 75, added: '2026-07-01' },
  ];
  DS.templates = TEMPLATES;

  /** Template card markup. */
  const cardHTML = (t) => {
    const cat = CATEGORIES[t.category];
    const tagClass = t.tag === 'New' ? ' tpl-tag--new' : '';
    return `
      <article class="tpl-card" data-id="${t.id}" data-category="${t.category}" data-tier="${tierOf(t.price).id}" data-cursor="view">
        <div class="tpl-media">
          <img src="${unsplash(t.img, 600, 750)}" alt="${escapeHTML(t.name)} invitation template background" loading="lazy" width="600" height="750">
          <div class="tpl-paper theme-${t.theme}" aria-hidden="true">
            <span class="sprig"></span>
            <span class="tpl-paper-bless">${escapeHTML(t.blessing)}</span>
            <span class="tpl-paper-kicker${devaClass(t.label)}">${escapeHTML(t.label)}</span>
            <span class="tpl-paper-names">${escapeHTML(t.couple[0])} &amp; ${escapeHTML(t.couple[1])}</span>
            <span class="tpl-paper-date">${escapeHTML(t.date)}</span>
          </div>
          ${t.tag ? `<span class="tpl-tag${tagClass}">${escapeHTML(t.tag)}</span>` : ''}
          <span class="tpl-type" title="${cat.label}"><i class="bi ${cat.icon}" aria-hidden="true"></i><span class="visually-hidden">${cat.label}</span></span>
          <div class="tpl-overlay">
            <button class="btn-lux btn-ghost-lux btn-sm-lux" type="button" data-preview="${t.id}"><i class="bi bi-eye" aria-hidden="true"></i> Live Preview</button>
            <a class="btn-lux btn-gold-lux btn-sm-lux" href="contact.html?template=${t.id}"><i class="bi bi-brush" aria-hidden="true"></i> Customize</a>
          </div>
        </div>
        <div class="tpl-body">
          <div>
            <h3 class="tpl-name">${escapeHTML(t.name)}</h3>
            <p class="tpl-cat">${cat.label} <span class="tpl-tier tpl-tier--${tierOf(t.price).id}">${tierOf(t.price).label}</span></p>
          </div>
          <div class="tpl-meta">
            <span class="tpl-price">${t.oldPrice ? `<s>${formatINR(t.oldPrice)}</s>` : ''}${formatINR(t.price)}</span>
            <span class="rating"><i class="bi bi-star-fill" aria-hidden="true"></i> ${t.rating.toFixed(1)}<span class="visually-hidden"> out of 5</span></span>
          </div>
        </div>
      </article>`;
  };

  /** Animated invitation (three slides) shown inside a phone mockup. */
  const inviteHTML = (t) => `
    <div class="invite theme-${t.theme}" aria-hidden="true">
      <span class="invite-petal"></span><span class="invite-petal"></span><span class="invite-petal"></span><span class="invite-petal"></span>
      <div class="invite-slide">
        <span class="sprig invite-sprig-top"></span>
        <span class="invite-blessing">${escapeHTML(t.blessing)}</span>
        <span class="invite-kicker">Together with their families</span>
        <p class="invite-names">${escapeHTML(t.couple[0])} <span class="amp">&amp;</span> ${escapeHTML(t.couple[1])}</p>
        <span class="invite-rule"></span>
        <span class="invite-hindi">${escapeHTML(t.label)}</span>
        <span class="invite-date">${escapeHTML(t.date)}</span>
      </div>
      <div class="invite-slide">
        <span class="invite-kicker">Save the Date</span>
        <div class="invite-arch"><img src="${unsplash(t.img, 400, 530)}" alt="" width="400" height="530"></div>
        <span class="invite-date">${escapeHTML(t.date)}</span>
      </div>
      <div class="invite-slide">
        <span class="invite-kicker">Join us at</span>
        <p class="invite-names">${escapeHTML(t.venue.split(',')[0])}</p>
        <span class="invite-small">${escapeHTML(t.venue.split(',').slice(1).join(',').trim() || 'India')}</span>
        <span class="invite-rule"></span>
        <span class="invite-rsvp">RSVP Now</span>
      </div>
    </div>`;

  /* ========================================================================
     03. THEME TOGGLE (light / dark, saved in localStorage)
     ======================================================================== */
  const initTheme = () => {
    const toggles = $$('.theme-toggle');
    const meta = $('meta[name="theme-color"]');
    const sync = () => {
      const dark = root.getAttribute('data-theme') === 'dark';
      toggles.forEach((btn) => {
        btn.setAttribute('aria-pressed', String(dark));
        btn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
      });
      if (meta) meta.setAttribute('content', dark ? '#3D0107' : '#61020B');
    };
    toggles.forEach((btn) =>
      btn.addEventListener('click', () => {
        const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        root.setAttribute('data-theme', next);
        try { localStorage.setItem('ds-theme', next); } catch (e) { /* storage unavailable */ }
        sync();
        if (hasGSAP) gsap.fromTo(btn, { rotate: -90, scale: 0.7 }, { rotate: 0, scale: 1, duration: 0.6, ease: 'back.out(2)' });
      })
    );
    sync();
  };

  /* ========================================================================
     04. SMOOTH SCROLL — Lenis connected to GSAP ScrollTrigger
     ======================================================================== */
  let lenis = null;

  const initLenis = () => {
    if (reduceMotion || typeof window.Lenis === 'undefined') return;
    lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    DS.lenis = lenis;
    if ($('#preloader')) lenis.stop(); // no scrolling under the preloader
    if (hasST) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  };

  const scrollToTarget = (target, offset = -90) => {
    if (lenis) lenis.scrollTo(target, { offset, duration: 1.4 });
    else {
      const el = typeof target === 'number' ? null : target;
      const top = el ? el.getBoundingClientRect().top + window.scrollY + offset : target;
      window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  };

  // Same-page anchor links scroll smoothly
  const initAnchors = () => {
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href^="#"]');
      if (!link) return;
      const id = link.getAttribute('href');
      if (id.length < 2) return;
      const target = $(id);
      if (!target) return;
      e.preventDefault();
      scrollToTarget(target);
    });
  };

  /* ========================================================================
     05. PRELOADER — logo fades in, swirl draws, envelope opens, curtain lifts
     ======================================================================== */
  const runPreloader = () =>
    new Promise((resolve) => {
      const pre = $('#preloader');
      if (!pre) return resolve();

      const finish = () => {
        pre.remove();
        if (lenis) lenis.start();
        resolve();
      };

      if (!hasGSAP || reduceMotion) {
        let done = false;
        const hide = () => { if (done) return; done = true; pre.style.opacity = '0'; setTimeout(finish, 300); };
        if (document.readyState === 'complete') hide();
        else { window.addEventListener('load', hide, { once: true }); setTimeout(hide, 1500); }
        return;
      }

      let visited = false;
      try { visited = sessionStorage.getItem('ds-visited') === '1'; sessionStorage.setItem('ds-visited', '1'); } catch (e) { /* ignore */ }
      const speed = visited ? 0.45 : 1; // repeat visits get a quicker intro

      const pageLoaded = new Promise((res) => {
        if (document.readyState === 'complete') res();
        else window.addEventListener('load', res, { once: true });
        setTimeout(res, 2500); // never block longer than 2.5s after the intro
      });

      const logos = $$('.preloader-logo', pre);
      const swirl = $('.preloader-swirl path', pre);
      const flap = $('.env-flap', pre);
      const heart = $('.env-heart', pre);
      const text = $('.preloader-text', pre);

      const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
      intro
        .to(logos, { opacity: 1, scale: 1, duration: 0.9 * speed })
        .to(swirl, { strokeDashoffset: 0, duration: 1.2 * speed, ease: 'power2.inOut' }, '-=0.4')
        .from(text, { opacity: 0, y: 8, duration: 0.5 * speed }, '<')
        .to(flap, { scaleY: -1, transformOrigin: '50% 0%', duration: 0.5 * speed, ease: 'power2.inOut' }, '-=0.3')
        .to(heart, { y: -9, duration: 0.5 * speed, ease: 'back.out(3)' }, '-=0.15');

      Promise.all([pageLoaded, new Promise((res) => intro.eventCallback('onComplete', res))]).then(() => {
        gsap.timeline({ onComplete: finish })
          .to('.preloader-inner', { y: -40, opacity: 0, duration: 0.5, ease: 'power2.in' })
          .to(pre, { yPercent: -100, duration: 1, ease: 'power4.inOut' }, '-=0.1')
          .call(() => { if (lenis) lenis.start(); document.dispatchEvent(new CustomEvent('ds:revealed')); }, null, '-=0.55');
      });
    });

  /* ========================================================================
     06. NAVBAR, MOBILE MENU, PROGRESS BAR, BACK TO TOP
     ======================================================================== */
  const initNav = () => {
    const nav = $('#siteNav');
    if (!nav) return;
    let lastY = window.scrollY;
    let ticking = false;
    const menu = $('#mobileMenu');

    const update = () => {
      const y = window.scrollY;
      const menuOpen = menu && menu.classList.contains('is-open');
      nav.classList.toggle('is-scrolled', y > 40);
      const hide = !menuOpen && y > lastY && y > 320;
      nav.classList.toggle('is-hidden', hide);
      document.body.classList.toggle('nav-shown', !hide && y > 40);
      lastY = y;
      ticking = false;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) { requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
    update();

    // Reveal the navbar whenever keyboard focus enters it
    nav.addEventListener('focusin', () => nav.classList.remove('is-hidden'));
  };

  const initMobileMenu = () => {
    const menu = $('#mobileMenu');
    const toggle = $('.menu-toggle');
    if (!menu || !toggle) return;
    const close = $('.menu-close', menu);

    const setOpen = (open) => {
      menu.classList.toggle('is-open', open);
      menu.setAttribute('aria-hidden', String(!open));
      toggle.setAttribute('aria-expanded', String(open));
      document.body.classList.toggle('is-locked', open);
      if (lenis) open ? lenis.stop() : lenis.start();
      if (open) setTimeout(() => close && close.focus(), 350);
      else toggle.focus();
    };

    toggle.addEventListener('click', () => setOpen(true));
    if (close) close.addEventListener('click', () => setOpen(false));
    $$('a', menu).forEach((a) => a.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) setOpen(false);
      // Simple focus trap
      if (e.key === 'Tab' && menu.classList.contains('is-open')) {
        const focusables = $$('a, button', menu);
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    window.addEventListener('resize', debounce(() => {
      if (window.innerWidth >= 992 && menu.classList.contains('is-open')) setOpen(false);
    }));
  };

  const initScrollUI = () => {
    const bar = $('.scroll-progress');
    const toTop = $('.to-top');
    const ring = toTop ? $('.ring-fg', toTop) : null;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      if (bar) bar.style.transform = `scaleX(${p})`;
      if (ring) ring.style.strokeDashoffset = String(1 - p);
      if (toTop) toTop.classList.toggle('is-visible', window.scrollY > 600);
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', debounce(update));
    update();
    if (toTop) toTop.addEventListener('click', () => {
      scrollToTarget(0, 0);
      const skip = $('.skip-link');
      if (skip) setTimeout(() => skip.focus({ preventScroll: true }), 900);
    });
  };

  /* ========================================================================
     07. CUSTOM CURSOR + MAGNETIC BUTTONS (desktop only)
     ======================================================================== */
  const initCursor = () => {
    if (!finePointer || reduceMotion || !hasGSAP) return;
    const dot = document.createElement('div');
    const ring = document.createElement('div');
    dot.className = 'cursor-dot';
    ring.className = 'cursor-ring';
    ring.innerHTML = '<span>View</span>';
    dot.setAttribute('aria-hidden', 'true');
    ring.setAttribute('aria-hidden', 'true');
    document.body.append(dot, ring);

    const dotX = gsap.quickSetter(dot, 'x', 'px');
    const dotY = gsap.quickSetter(dot, 'y', 'px');
    const ringX = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3.out' });
    const ringY = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3.out' });

    window.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      root.classList.add('has-cursor');
      dotX(e.clientX); dotY(e.clientY);
      ringX(e.clientX); ringY(e.clientY);
    }, { passive: true });
    document.addEventListener('mouseleave', () => root.classList.remove('has-cursor'));

    document.addEventListener('pointerover', (e) => {
      const view = e.target.closest('[data-cursor="view"]');
      const overButton = e.target.closest('.tpl-overlay .btn-lux');
      const hover = e.target.closest('a, button, input, select, textarea, label, .chip, [role="button"]');
      const isView = !!view && !overButton;
      ring.classList.toggle('is-view', isView);
      dot.classList.toggle('is-view', isView);
      ring.classList.toggle('is-hover', !isView && !!hover);
    });
  };

  /* ========================================================================
     08. TEXT, IMAGE, SWIRL & PARALLAX ANIMATIONS
     ======================================================================== */

  /**
   * Lightweight split-text (no plugin needed).
   * mode "lines": words are grouped into masked lines that slide up.
   * mode "words": every word gets its own mask.
   * Inline child elements (e.g. the script "Beautifully") stay intact as one unit.
   * After the reveal the original HTML is restored so resizing never breaks lines.
   */
  const splitText = (el, mode = 'lines') => {
    el.dataset.original = el.innerHTML;
    const units = [];
    Array.from(el.childNodes).forEach((node) => {
      if (node.nodeType === 3) {
        node.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) units.push(document.createTextNode(' '));
          else {
            const w = document.createElement('span');
            w.className = 'split-word';
            w.textContent = part;
            units.push(w);
          }
        });
      } else if (node.nodeType === 1 && node.tagName !== 'BR') {
        node.classList.add('split-word');
        units.push(node);
      }
    });
    el.textContent = '';
    units.forEach((u) => el.appendChild(u));
    const words = units.filter((u) => u.nodeType === 1);

    if (mode === 'words') {
      words.forEach((w) => {
        const mask = document.createElement('span');
        mask.className = 'split-line split-line--word';
        const inner = document.createElement('span');
        inner.className = 'split-line-inner';
        w.replaceWith(mask);
        inner.appendChild(w);
        mask.appendChild(inner);
      });
    } else {
      // Group by rendered line (offsetTop)
      const lines = [];
      let lastTop = null;
      words.forEach((w) => {
        const top = w.offsetTop;
        if (lastTop === null || Math.abs(top - lastTop) > 6) { lines.push([]); lastTop = top; }
        lines[lines.length - 1].push(w);
      });
      el.textContent = '';
      lines.forEach((group) => {
        const line = document.createElement('span');
        line.className = 'split-line';
        const inner = document.createElement('span');
        inner.className = 'split-line-inner';
        group.forEach((w, i) => {
          inner.appendChild(w);
          if (i < group.length - 1) inner.appendChild(document.createTextNode(' '));
        });
        line.appendChild(inner);
        el.appendChild(line);
      });
    }
    el.classList.add('is-split');
    return $$('.split-line-inner', el);
  };

  const restoreSplit = (el) => {
    if (el.dataset.original !== undefined) el.innerHTML = el.dataset.original;
  };

  const initSplitReveals = () => {
    const targets = $$('[data-split]');
    if (!hasST || reduceMotion) {
      targets.forEach((el) => el.classList.add('is-split'));
      return;
    }
    targets.forEach((el) => {
      if (el.hasAttribute('data-split-manual')) return; // handled by its own timeline (hero)
      const inners = splitText(el, el.dataset.split === 'words' ? 'words' : 'lines');
      gsap.set(inners, { yPercent: 115 });
      ScrollTrigger.create({
        trigger: el,
        start: 'top 88%',
        once: true,
        onEnter: () =>
          gsap.to(inners, {
            yPercent: 0,
            duration: 1.15,
            stagger: 0.12,
            ease: 'power4.out',
            onComplete: () => restoreSplit(el),
          }),
      });
    });
  };

  // Infinity-swirl dividers draw themselves as they scroll into view
  const initSwirls = () => {
    const paths = $$('.draw-path:not([data-draw="manual"])');
    if (!hasST || reduceMotion) {
      paths.forEach((p) => { p.style.strokeDashoffset = '0'; const d = p.closest('.swirl-divider'); if (d) d.classList.add('is-drawn'); });
      return;
    }
    paths.forEach((path) => {
      const holder = path.closest('.swirl-divider');
      gsap.to(path, {
        strokeDashoffset: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: path.closest('svg'),
          start: 'top 95%',
          end: 'top 45%',
          scrub: 1,
          onUpdate: (self) => holder && holder.classList.toggle('is-drawn', self.progress > 0.9),
        },
      });
    });
  };

  // Elements with data-speed drift at a different rate (ornaments)
  const initParallax = () => {
    if (!hasST || reduceMotion) return;
    $$('[data-speed]').forEach((el) => {
      const speed = parseFloat(el.dataset.speed) || 0.1;
      gsap.to(el, {
        y: () => speed * 400,
        ease: 'none',
        scrollTrigger: { trigger: el.closest('section') || el, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
      });
    });
    // Background images inside oversized wrappers
    $$('[data-parallax-img]').forEach((wrap) => {
      gsap.fromTo(wrap, { yPercent: -8 }, {
        yPercent: 8,
        ease: 'none',
        scrollTrigger: { trigger: wrap.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });
  };

  // Images reveal with a clip-path wipe and a slight scale-down
  const initImageReveals = () => {
    const items = $$('[data-reveal="clip"]');
    if (!hasST || reduceMotion) {
      items.forEach((el) => { el.style.clipPath = 'none'; });
      return;
    }
    items.forEach((el) => {
      const img = $('img', el);
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 82%', once: true } });
      tl.to(el, { clipPath: 'inset(0% 0 0 0)', duration: 1.5, ease: 'power4.inOut' });
      if (img) tl.fromTo(img, { scale: 1.3 }, { scale: 1, duration: 1.8, ease: 'power3.out' }, 0);
    });
  };

  const initAOS = () => {
    if (typeof window.AOS === 'undefined') return;
    AOS.init({ once: true, duration: 900, easing: 'ease-out-cubic', offset: 60, disable: reduceMotion });
    if (hasST) ScrollTrigger.addEventListener('refresh', () => AOS.refresh());
  };

  /* ========================================================================
     09. HOME PAGE
     ======================================================================== */

  /* ---- Hero: gold dust + rose petals canvas ---- */
  const initHeroCanvas = () => {
    const canvas = $('#heroCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const hero = canvas.parentElement;
    let w = 0, h = 0, dpr = 1, running = false, raf = 0;
    let dust = [], petals = [];

    const rand = (a, b) => a + Math.random() * (b - a);
    const makeDust = () => ({ x: rand(0, w), y: rand(-h, h), r: rand(0.6, 2.2), vy: rand(0.15, 0.55), phase: rand(0, Math.PI * 2), sway: rand(0.2, 0.7) });
    const makePetal = (top) => ({ x: rand(0, w), y: top ? rand(-200, -20) : rand(0, h), s: rand(7, 13), rot: rand(0, Math.PI * 2), vr: rand(-0.02, 0.02), vy: rand(0.35, 0.85), phase: rand(0, Math.PI * 2) });

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = hero.clientWidth; h = hero.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const small = w < 768;
      dust = Array.from({ length: small ? 40 : 90 }, makeDust);
      petals = Array.from({ length: small ? 4 : 8 }, () => makePetal(false));
    };

    const drawPetal = (p) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      const g = ctx.createLinearGradient(-p.s, -p.s, p.s, p.s);
      g.addColorStop(0, 'rgba(216, 74, 91, 0.75)');
      g.addColorStop(1, 'rgba(138, 28, 38, 0.75)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, -p.s);
      ctx.bezierCurveTo(p.s, -p.s * 0.6, p.s * 0.8, p.s * 0.7, 0, p.s);
      ctx.bezierCurveTo(-p.s * 0.8, p.s * 0.7, -p.s, -p.s * 0.6, 0, -p.s);
      ctx.fill();
      ctx.restore();
    };

    let t = 0;
    const frame = () => {
      t += 0.016;
      ctx.clearRect(0, 0, w, h);
      dust.forEach((d) => {
        d.y += d.vy;
        d.x += Math.sin(t + d.phase) * d.sway * 0.3;
        if (d.y > h + 10) { Object.assign(d, makeDust()); d.y = -10; }
        const a = 0.35 + 0.45 * Math.abs(Math.sin(t * 1.5 + d.phase));
        ctx.beginPath();
        ctx.fillStyle = `rgba(200, 144, 79, ${a})`;
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      });
      petals.forEach((p) => {
        p.y += p.vy;
        p.x += Math.sin(t * 0.8 + p.phase) * 0.6;
        p.rot += p.vr;
        if (p.y > h + 30) Object.assign(p, makePetal(true));
        drawPetal(p);
      });
      if (running) raf = requestAnimationFrame(frame);
    };

    resize();
    window.addEventListener('resize', debounce(resize, 200));

    if (reduceMotion) { frame(); return; } // single static frame

    const io = new IntersectionObserver(([entry]) => {
      running = entry.isIntersecting && !document.hidden;
      cancelAnimationFrame(raf);
      if (running) raf = requestAnimationFrame(frame);
    });
    io.observe(hero);
    document.addEventListener('visibilitychange', () => {
      running = !document.hidden && hero.getBoundingClientRect().bottom > 0;
      cancelAnimationFrame(raf);
      if (running) raf = requestAnimationFrame(frame);
    });
  };

  /* ---- Hero: 3D mouse tilt of the phone group ---- */
  const initHeroTilt = () => {
    const group = $('#heroTilt');
    const hero = $('.hero');
    if (!group || !hero || !finePointer || reduceMotion || !hasGSAP) return;
    const rx = gsap.quickTo(group, 'rotationX', { duration: 0.9, ease: 'power3.out' });
    const ry = gsap.quickTo(group, 'rotationY', { duration: 0.9, ease: 'power3.out' });
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      ry(x * 18);
      rx(-y * 12);
    });
    hero.addEventListener('pointerleave', () => { rx(0); ry(0); });
  };

  /* ---- Hero: phone carousel — one invitation per phone, auto-rotating loop ---- */
  const initPhoneCarousel = () => {
    const wrap = $('.phone-carousel');
    if (!wrap) return;
    const phones = $$('.hero-phone', wrap);
    const dots = $$('.phone-dots span');
    const positions = ['is-center', 'is-right', 'is-far-right', 'is-far-left', 'is-left']; // one per phone, clockwise
    let current = 0;
    let timer = null;

    const show = (index) => {
      current = (index + phones.length) % phones.length;
      phones.forEach((phone, i) => {
        const offset = (i - current + phones.length) % phones.length; // index into positions
        phone.classList.remove(...positions);
        phone.classList.add(positions[offset]);
        phone.setAttribute('aria-hidden', String(offset !== 0));
      });
      dots.forEach((d, i) => d.classList.toggle('is-active', i === current));
      const design = LIVE_DESIGNS[Number(phones[current].dataset.design)];
      $('#heroDesignName').textContent = design.name;
      $('#heroDesignLink').href = design.url;
    };
    const start = () => { if (!reduceMotion && !timer) timer = setInterval(() => show(current + 1), 3800); };
    const stop = () => { clearInterval(timer); timer = null; };

    phones.forEach((phone, i) => phone.addEventListener('click', () => { if (i !== current) { show(i); stop(); start(); } }));
    // Hold still while someone is looking at a design or about to open it
    const visual = wrap.closest('.hero-visual');
    visual.addEventListener('pointerenter', stop);
    visual.addEventListener('pointerleave', start);
    visual.addEventListener('focusin', stop);
    visual.addEventListener('focusout', start);
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
    show(0);
    start();
  };

  /* ---- Hero: intro timeline (runs after the preloader) ---- */
  const prepareHeroIntro = () => {
    const title = $('#heroTitle');
    if (!title || !hasGSAP || reduceMotion) {
      if (title) title.classList.add('is-split');
      return null;
    }
    const words = splitText(title, 'words');
    const swirl = $('.hero-swirl path');
    gsap.set(words, { yPercent: 120, rotate: 4 });
    gsap.set('.hero-fade', { opacity: 0, y: 30 });
    gsap.set('.phone-carousel, .hero-caption, .phone-dots', { opacity: 0, y: 60 });

    return () => {
      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
      tl.to('.hero .eyebrow', { opacity: 1, y: 0, duration: 0.8 })
        .to(words, { yPercent: 0, rotate: 0, duration: 1.2, stagger: 0.08, onComplete: () => restoreSplit(title) }, '-=0.5')
        .to(swirl, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut' }, '-=0.8')
        .to('.hero-fade:not(.eyebrow)', { opacity: 1, y: 0, duration: 0.9, stagger: 0.12 }, '-=1.3')
        .to('.phone-carousel, .hero-caption, .phone-dots', { opacity: 1, y: 0, duration: 1.4, stagger: 0.15, ease: 'power3.out' }, '-=1.4');
    };
  };

  /* ---- Filter tabs underline ---- */
  const moveIndicator = (wrap) => {
    const active = $('.filter-tab.is-active', wrap);
    const ind = $('.filter-indicator', wrap);
    if (!active || !ind) return;
    ind.style.width = `${active.offsetWidth - 32}px`;
    ind.style.transform = `translateX(${active.offsetLeft + 16}px)`;
  };

  /* ---- 3D tilt for template cards (event delegation) ---- */
  const initCardTilt = (grid) => {
    if (!finePointer || reduceMotion || !hasGSAP) return;
    grid.addEventListener('pointermove', (e) => {
      const card = e.target.closest('.tpl-card');
      if (!card) return;
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      gsap.to(card, { rotationY: x * 10, rotationX: -y * 10, transformPerspective: 900, duration: 0.5, ease: 'power2.out' });
    });
    grid.addEventListener('pointerout', (e) => {
      const card = e.target.closest('.tpl-card');
      if (card && !card.contains(e.relatedTarget)) gsap.to(card, { rotationX: 0, rotationY: 0, duration: 0.8, ease: 'power3.out' });
    });
  };

  /* ---- Cards entrance on scroll ---- */
  const revealCards = (cards) => {
    if (!hasGSAP || reduceMotion || !cards.length) return;
    gsap.set(cards, { opacity: 0, y: 50 });
    if (hasST) {
      ScrollTrigger.batch(cards, {
        start: 'top 92%',
        once: true,
        onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 0.9, stagger: 0.1, ease: 'power3.out', overwrite: true }),
      });
    } else gsap.to(cards, { opacity: 1, y: 0, stagger: 0.08 });
  };

  /* ---- Home showcase: render 8 featured cards + GSAP Flip filtering ---- */
  const initHomeShowcase = () => {
    const grid = $('#homeTemplates');
    if (!grid) return;
    grid.innerHTML = LIVE_DESIGNS.map(liveCardHTML).join('');
    const showsFor = (card, filter) => filter === 'all' || card.dataset.tier === filter;
    revealCards($$('.tpl-card', grid));
    initCardTilt(grid);

    const tabsWrap = $('#homeFilters');
    const tabs = $$('.filter-tab', tabsWrap);
    moveIndicator(tabsWrap);
    window.addEventListener('resize', debounce(() => moveIndicator(tabsWrap)));
    document.fonts && document.fonts.ready.then(() => moveIndicator(tabsWrap));

    tabs.forEach((tab) =>
      tab.addEventListener('click', () => {
        tabs.forEach((t) => { t.classList.toggle('is-active', t === tab); t.setAttribute('aria-pressed', String(t === tab)); });
        moveIndicator(tabsWrap);
        const filter = tab.dataset.filter;
        const cards = $$('.tpl-card', grid);
        const apply = () => cards.forEach((c) => c.classList.toggle('is-hidden', !showsFor(c, filter)));

        if (!hasFlip || reduceMotion) { apply(); return; }
        gsap.set(cards, { rotationX: 0, rotationY: 0, opacity: 1, y: 0 });
        gsap.killTweensOf(grid);
        grid.style.height = '';
        const fromH = grid.offsetHeight;
        const state = Flip.getState(cards);
        apply();
        const toH = grid.offsetHeight;
        // Absolute positioning during Flip collapses the grid; hold its height so content below stays put.
        gsap.fromTo(grid, { height: fromH }, {
          height: toH, duration: 0.75, ease: 'power3.inOut',
          onComplete: () => { grid.style.height = ''; hasST && ScrollTrigger.refresh(); },
        });
        Flip.from(state, {
          duration: 0.75,
          ease: 'power3.inOut',
          scale: true,
          absolute: true,
          onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.6, delay: 0.15 }),
          onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.85, duration: 0.4 }),
        });
      })
    );
  };

  /* ---- Pricing: swipeable snap slider on mobile ---- */
  const initPricingSlider = () => {
    const track = $('#priceTrack');
    if (!track) return;
    const cols = [...track.children];
    const sw = $('.price-switch');
    const btns = sw ? $$('button', sw) : [];
    const dots = $$('.price-dots span');
    const mq = window.matchMedia('(max-width: 767.98px)');
    let current = -1;

    const setActive = (i) => {
      if (i === current) return;
      current = i;
      cols.forEach((c, k) => { c.classList.toggle('is-dim', k !== i); c.classList.toggle('is-current', k === i); });
      btns.forEach((b, k) => { b.classList.toggle('is-active', k === i); b.setAttribute('aria-pressed', String(k === i)); });
      dots.forEach((d, k) => d.classList.toggle('is-active', k === i));
      if (sw) sw.style.setProperty('--i', i);
    };
    const nearest = () => {
      const mid = track.scrollLeft + track.clientWidth / 2;
      let best = 0, dist = Infinity;
      cols.forEach((c, k) => {
        const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid);
        if (d < dist) { dist = d; best = k; }
      });
      return best;
    };
    const goTo = (i, smooth = true) => {
      const c = cols[i];
      track.scrollTo({ left: c.offsetLeft - (track.clientWidth - c.offsetWidth) / 2, behavior: smooth && !reduceMotion ? 'smooth' : 'auto' });
    };

    let raf = 0;
    track.addEventListener('scroll', () => {
      if (!mq.matches || raf) return;
      raf = requestAnimationFrame(() => { raf = 0; setActive(nearest()); });
    }, { passive: true });
    btns.forEach((b, k) => b.addEventListener('click', () => { setActive(k); goTo(k); }));

    const sync = () => {
      if (mq.matches) {
        current = -1;
        goTo(1, false);
        setActive(1);
      } else {
        cols.forEach((c) => c.classList.remove('is-dim', 'is-current'));
        current = -1;
      }
    };
    sync();
    mq.addEventListener ? mq.addEventListener('change', sync) : mq.addListener(sync);
  };

  /* ---- How it works: path draws with scroll (scrub) ---- */
  const initSteps = () => {
    const steps = $('#steps');
    if (!steps) return;
    const paths = $$('.steps-path path', steps);
    if (!hasST || reduceMotion) { paths.forEach((p) => (p.style.strokeDashoffset = '0')); return; }
    paths.forEach((p) =>
      gsap.to(p, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: steps, start: 'top 75%', end: 'bottom 55%', scrub: 1 } })
    );
    gsap.from($$('.step-num', steps), {
      opacity: 0, scale: 0.6, duration: 1, stagger: 0.2, ease: 'back.out(1.6)',
      scrollTrigger: { trigger: steps, start: 'top 75%', once: true },
    });
  };

  /* ---- Live countdown (demo wedding: next 12 February, 7:30 PM) ---- */
  const initCountdown = () => {
    const wrap = $('#countdown');
    if (!wrap) return;
    const now = new Date();
    let target = new Date(now.getFullYear(), 1, 12, 19, 30, 0);
    if (target <= now) target = new Date(now.getFullYear() + 1, 1, 12, 19, 30, 0);
    const dateLabel = $('#countdownDate');
    if (dateLabel) dateLabel.textContent = target.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

    const els = {};
    ['days', 'hours', 'minutes', 'seconds'].forEach((k) => (els[k] = $(`[data-cd="${k}"]`, wrap)));
    const pad = (n) => String(n).padStart(2, '0');
    const tick = () => {
      let diff = Math.max(0, target - new Date());
      const d = Math.floor(diff / 86400000); diff -= d * 86400000;
      const h = Math.floor(diff / 3600000); diff -= h * 3600000;
      const m = Math.floor(diff / 60000); diff -= m * 60000;
      const s = Math.floor(diff / 1000);
      els.days.textContent = pad(d);
      els.hours.textContent = pad(h);
      els.minutes.textContent = pad(m);
      if (els.seconds.textContent !== pad(s)) {
        els.seconds.textContent = pad(s);
        if (hasGSAP && !reduceMotion) gsap.fromTo(els.seconds, { yPercent: -30, opacity: 0.3 }, { yPercent: 0, opacity: 1, duration: 0.4, ease: 'power2.out' });
      }
    };
    tick();
    setInterval(tick, 1000);
  };

  /* ---- Bento cards: glow follows the pointer ---- */
  const initBentoGlow = () => {
    $$('.bento-card').forEach((card) =>
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
      })
    );
  };

  /* ---- Stats count-up ---- */
  const initStats = () => {
    const nums = $$('[data-count]');
    if (!nums.length) return;
    const render = (el, val) => {
      const dec = parseInt(el.dataset.decimals || '0', 10);
      const text = dec ? val.toFixed(dec) : Math.round(val).toLocaleString('en-IN');
      el.textContent = text + (el.dataset.suffix || '');
    };
    if (!hasST || reduceMotion) { nums.forEach((el) => render(el, parseFloat(el.dataset.count))); return; }
    nums.forEach((el) => {
      const end = parseFloat(el.dataset.count);
      const obj = { v: 0 };
      render(el, 0);
      ScrollTrigger.create({
        trigger: el,
        start: 'top 90%',
        once: true,
        onEnter: () => gsap.to(obj, { v: end, duration: 2.2, ease: 'power3.out', onUpdate: () => render(el, obj.v) }),
      });
    });
  };

  /* ---- Testimonials (Swiper coverflow) ---- */
  const initTestimonials = () => {
    const el = $('.testi-swiper');
    if (!el || typeof window.Swiper === 'undefined') return;
    const stage = el.closest('.testi-stage');
    const thumbs = $$('.testi-thumb', stage);
    const count = $('.testi-count b', stage);
    const bar = $('.testi-progress span', stage);

    const sync = (sw) => {
      const i = sw.realIndex;
      thumbs.forEach((t, k) => { t.classList.toggle('is-active', k === i); t.setAttribute('aria-pressed', String(k === i)); });
      if (count) count.textContent = String(i + 1).padStart(2, '0');
      const active = thumbs[i];
      const row = active && active.parentElement;
      if (row && row.scrollWidth > row.clientWidth) {
        row.scrollTo({ left: active.offsetLeft - (row.clientWidth - active.offsetWidth) / 2, behavior: 'smooth' });
      }
    };

    const swiper = new Swiper(el, {
      effect: 'fade',
      fadeEffect: { crossFade: true },
      loop: true,
      speed: 800,
      grabCursor: true,
      autoplay: reduceMotion ? false : { delay: 6000, disableOnInteraction: false, pauseOnMouseEnter: true },
      navigation: { prevEl: $('.testi-prev', stage), nextEl: $('.testi-next', stage) },
      keyboard: { enabled: true },
      a11y: { enabled: true, prevSlideMessage: 'Previous testimonial', nextSlideMessage: 'Next testimonial' },
      on: {
        init: sync,
        slideChange: sync,
        autoplayTimeLeft: (sw, time, progress) => { if (bar) bar.style.transform = 'scaleX(' + (1 - progress) + ')'; },
      },
    });
    thumbs.forEach((t) => t.addEventListener('click', () => swiper.slideToLoop(Number(t.dataset.slide))));
  };

  /* ---- Final CTA floating hearts ---- */
  const initCTAHearts = () => {
    const wrap = $('#ctaHearts');
    if (!wrap || reduceMotion) return;
    for (let i = 0; i < 16; i++) {
      const heart = document.createElement('i');
      heart.className = `bi ${i % 3 ? 'bi-heart-fill' : 'bi-suit-heart'} float-heart`;
      heart.style.left = `${Math.random() * 100}%`;
      heart.style.fontSize = `${10 + Math.random() * 18}px`;
      heart.style.animationDuration = `${7 + Math.random() * 7}s`;
      heart.style.animationDelay = `${-Math.random() * 12}s`;
      wrap.appendChild(heart);
    }
  };

  /* ========================================================================
     10. TEMPLATES PAGE — search, chips, sort, load more, empty state
     ======================================================================== */
  const initTemplatesPage = () => {
    const grid = $('#allTemplates');
    if (!grid) return;
    const search = $('#tplSearch');
    const sort = $('#tplSort');
    const chips = $$('.chip[data-filter]');
    const empty = $('#emptyState');
    const count = $('#resultsCount');
    const bar = $('.filter-bar');
    const RANK = { basic: 0, premium: 1, royal: 2 };
    const ITEMS = LIVE_DESIGNS.map((d, i) => ({ d, i }));

    const params = new URLSearchParams(window.location.search);
    const state = {
      cat: TIER_LABEL[params.get('tier')] ? params.get('tier') : 'all',
      q: '',
      sort: 'order',
    };

    const getList = () => {
      const q = state.q.trim().toLowerCase();
      const list = ITEMS.filter(({ d, i }) => {
        if (state.cat !== 'all' && d.tier !== state.cat) return false;
        if (!q) return true;
        return [d.name, TIER_LABEL[d.tier], 'design ' + (i + 1)].join(' ').toLowerCase().includes(q);
      });
      const sorters = {
        order: (a, b) => a.i - b.i,
        name: (a, b) => a.d.name.localeCompare(b.d.name),
        'tier-asc': (a, b) => RANK[a.d.tier] - RANK[b.d.tier] || a.i - b.i,
        'tier-desc': (a, b) => RANK[b.d.tier] - RANK[a.d.tier] || a.i - b.i,
      };
      return list.sort(sorters[state.sort] || sorters.order);
    };

    const animateIn = (cards) => {
      if (!hasGSAP || reduceMotion || !cards.length) return;
      gsap.fromTo(cards, { opacity: 0, y: 40, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.8, stagger: 0.06, ease: 'power3.out', clearProps: 'transform' });
    };

    const render = () => {
      const list = getList();
      grid.innerHTML = list.map(({ d, i }) => liveCardHTML(d, i)).join('');
      animateIn(Array.from(grid.children));
      empty.classList.toggle('is-visible', list.length === 0);
      count.textContent = list.length
        ? `Showing ${list.length} of ${ITEMS.length} live design${ITEMS.length > 1 ? 's' : ''}`
        : '';
      if (hasST) ScrollTrigger.refresh();
    };

    chips.forEach((chip) => {
      const active = chip.dataset.filter === state.cat;
      chip.classList.toggle('is-active', active);
      chip.setAttribute('aria-pressed', String(active));
      chip.addEventListener('click', () => {
        state.cat = chip.dataset.filter;
        chips.forEach((c) => { c.classList.toggle('is-active', c === chip); c.setAttribute('aria-pressed', String(c === chip)); });
        render();
      });
    });
    search.addEventListener('input', debounce(() => { state.q = search.value; render(); }, 200));
    sort.addEventListener('change', () => { state.sort = sort.value; render(); });

    const reset = $('#resetFilters');
    if (reset) reset.addEventListener('click', () => {
      state.q = ''; state.cat = 'all'; search.value = '';
      chips.forEach((c) => { const on = c.dataset.filter === 'all'; c.classList.toggle('is-active', on); c.setAttribute('aria-pressed', String(on)); });
      render();
      search.focus();
    });

    // Sticky bar gets a frosted background once it is stuck
    if (bar) {
      const check = () => bar.classList.toggle('is-stuck', bar.getBoundingClientRect().top <= 80 && window.scrollY > 200);
      window.addEventListener('scroll', check, { passive: true });
      check();
    }

    initCardTilt(grid);
    render();
  };

  /* ========================================================================
     11. PREVIEW + DEMO MODALS
     ======================================================================== */
  /* ---- "Watch Demo": slides through every live design, one per phone ---- */
  const initDemoSlider = () => {
    const el = $('#demoModal');
    if (!el || typeof window.bootstrap === 'undefined') return;
    const track = $('#demoTrack');
    const total = LIVE_DESIGNS.length;
    let slides = [];
    let current = 0;
    let timer = null;
    let manual = false; // once someone takes control, autoplay stays off

    const show = (index) => {
      current = (index + total) % total;
      const half = Math.floor(total / 2);
      slides.forEach((s, i) => {
        const offset = ((i - current + total + half) % total) - half; // 0 centre, -1 left, 1 right
        s.dataset.pos = Math.abs(offset) <= 2 ? offset : offset < 0 ? 'before' : 'after';
        s.setAttribute('aria-hidden', String(offset !== 0));
      });
      const d = LIVE_DESIGNS[current];
      $('#demoName').textContent = d.name;
      $('#demoTier').textContent = TIER_LABEL[d.tier];
      $('#demoTier').className = `live-tier tpl-tier--${d.tier}`;
      $('#demoCount').textContent = `Design ${current + 1} of ${total}`;
      $('#demoLive').href = d.url;
    };
    const stop = () => { clearInterval(timer); timer = null; };
    const start = () => { if (!reduceMotion && !manual && !timer) timer = setInterval(() => show(current + 1), 2800); };
    const go = (index) => { manual = true; stop(); show(index); };

    el.addEventListener('show.bs.modal', () => {
      if (!slides.length) {
        track.innerHTML = LIVE_DESIGNS.map((d, i) => `
          <div class="phone demo-phone">
            <div class="phone-screen"><img src="assets/images/showcase/design-${String(i + 1).padStart(2, '0')}.jpg" alt="${escapeHTML(d.name)} invitation" width="720" height="900" draggable="false"></div>
          </div>`).join('');
        slides = $$('.demo-phone', track);
        slides.forEach((s, i) => s.addEventListener('click', () => { if (i !== current) go(i); }));
      }
      manual = false;
      show(0);
      start();
    });
    el.addEventListener('hidden.bs.modal', stop);

    const slider = $('.demo-slider', el);
    slider.addEventListener('pointerenter', stop);
    slider.addEventListener('pointerleave', () => { if (el.classList.contains('show')) start(); });
    $('.demo-nav--prev', el).addEventListener('click', () => go(current - 1));
    $('.demo-nav--next', el).addEventListener('click', () => go(current + 1));
    el.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') go(current - 1);
      if (e.key === 'ArrowRight') go(current + 1);
    });
    let startX = 0;
    slider.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
    slider.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) go(current + (dx < 0 ? 1 : -1));
    });

    // Close the demo first, then open the order form for the design on screen
    $('#demoOrder').addEventListener('click', () => {
      const btn = $(`[data-order="${current}"]`);
      el.addEventListener('hidden.bs.modal', () => setTimeout(() => btn && btn.click(), 0), { once: true });
      bootstrap.Modal.getOrCreateInstance(el).hide();
    });
  };

  const initModals = () => {
    const previewEl = $('#previewModal');
    if (previewEl && typeof window.bootstrap !== 'undefined') {
      const modal = bootstrap.Modal.getOrCreateInstance(previewEl);
      const touch = window.matchMedia('(hover: none)');
      document.addEventListener('click', (e) => {
        let btn = e.target.closest('[data-preview]');
        // On touch screens the hover overlay is hidden: tapping the image opens the preview
        if (!btn && touch.matches) {
          const media = e.target.closest('.tpl-media');
          if (media && !e.target.closest('a, button')) btn = $('[data-preview]', media);
        }
        if (!btn) return;
        const t = TEMPLATES.find((x) => x.id === btn.dataset.preview);
        if (!t) return;
        $('#previewTitle').textContent = `Live Preview · ${t.name}`;
        $('#previewScreen').innerHTML = inviteHTML(t);
        $('#previewInfo').innerHTML = `
          <span class="eyebrow">${CATEGORIES[t.category].label}</span>
          <h3>${escapeHTML(t.name)}</h3>
          <p class="text-muted-lux">${escapeHTML(t.tradition)} design with animated slides, a gold-foil palette and a mobile-first layout.</p>
          <span class="tpl-price">${t.oldPrice ? `<s>${formatINR(t.oldPrice)}</s>` : ''}${formatINR(t.price)}</span>
          <ul class="preview-feats">
            <li><i class="bi bi-check2-circle" aria-hidden="true"></i> Your names, dates, venue &amp; photos</li>
            <li><i class="bi bi-check2-circle" aria-hidden="true"></i> English, Hindi or bilingual text</li>
            <li><i class="bi bi-check2-circle" aria-hidden="true"></i> Google Maps link &amp; RSVP button</li>
            <li><i class="bi bi-check2-circle" aria-hidden="true"></i> Delivered on WhatsApp in 24–48 hours</li>
          </ul>
          <div class="d-flex flex-wrap gap-2">
            <a class="btn-lux btn-primary-lux" href="contact.html?template=${t.id}"><i class="bi bi-brush" aria-hidden="true"></i> Customize This</a>
            <button class="btn-lux btn-outline-lux" type="button" data-bs-dismiss="modal">Keep Browsing</button>
          </div>`;
        modal.show();
      });
    }

    initDemoSlider();

    // Pause smooth scrolling while any modal is open
    document.addEventListener('show.bs.modal', () => lenis && lenis.stop());
    document.addEventListener('hidden.bs.modal', () => lenis && lenis.start());
  };

  /* ========================================================================
     11b. ORDER FORM — "Order This Design" on every live card, sent via WhatsApp
     ======================================================================== */
  const WHATSAPP_NUMBER = '919876543210'; // country code + number, digits only

  const initOrderForm = () => {
    if (!$('.live-grid') || typeof window.bootstrap === 'undefined') return;

    const field = ({ id, name, label, type = 'text', required = false, max = 80, cls = '' }) => `
      <div class="field ${cls}">
        <input id="${id}" name="${name}" type="${type}" ${type === 'text' ? `placeholder=" " maxlength="${max}"` : ''} autocomplete="off" ${required ? `required aria-describedby="${id}Err"` : ''}>
        <label for="${id}">${label}${required ? ' *' : ''}</label>
        ${required ? `<p class="field-error" id="${id}Err"><i class="bi bi-exclamation-circle" aria-hidden="true"></i><span></span></p>` : ''}
      </div>`;

    document.body.insertAdjacentHTML('beforeend', `
      <div class="modal fade modal-lux order-modal" id="orderModal" tabindex="-1" aria-labelledby="orderTitle" aria-hidden="true" data-lenis-prevent>
        <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable modal-xl">
          <div class="modal-content">
            <button class="modal-close order-close" type="button" data-bs-dismiss="modal" aria-label="Close order form"><i class="bi bi-x-lg" aria-hidden="true"></i></button>
            <div class="modal-body">
              <div class="order-layout">
                <aside class="order-design">
                  <span class="sprig order-sprig" aria-hidden="true"></span>
                  <img id="orderImg" src="assets/images/showcase/design-01.jpg" alt="" width="720" height="900">
                  <div class="order-design-info">
                    <span class="order-kicker">Your chosen design</span>
                    <p class="order-name" id="orderName"></p>
                    <p class="order-tags"><span class="live-tier" id="orderTier"></span> <span id="orderNo"></span></p>
                    <a class="order-live" id="orderLive" href="#" target="_blank" rel="noopener">View live design <i class="bi bi-arrow-up-right" aria-hidden="true"></i></a>
                    <div class="order-couple" aria-hidden="true">
                      <span class="order-couple-names" id="orderCouple"></span>
                      <span id="orderWhen"></span>
                    </div>
                  </div>
                </aside>
                <div class="order-main">
                  <form id="orderForm" novalidate>
                    <h2 id="orderTitle">Tell Us About the <span class="script text-foil">Couple</span></h2>
                    <p class="form-note">Fields marked * are required. You can add the rest later.</p>

                    <fieldset>
                      <legend><i class="bi bi-hearts" aria-hidden="true"></i> Bride &amp; Groom</legend>
                      <div class="order-row">
                        ${field({ id: 'oBride', name: 'bride', label: "Bride's Name", required: true })}
                        ${field({ id: 'oGroom', name: 'groom', label: "Groom's Name", required: true })}
                      </div>
                    </fieldset>
                    <fieldset>
                      <legend><i class="bi bi-people" aria-hidden="true"></i> Parents <small>Optional</small></legend>
                      <div class="order-row">
                        ${field({ id: 'oBrideParents', name: 'brideParents', label: "Bride's Parents", max: 120 })}
                        ${field({ id: 'oGroomParents', name: 'groomParents', label: "Groom's Parents", max: 120 })}
                      </div>
                    </fieldset>
                    <fieldset>
                      <legend><i class="bi bi-calendar-heart" aria-hidden="true"></i> Date &amp; Place</legend>
                      <div class="order-row order-row--when">
                        ${field({ id: 'oDate', name: 'date', label: 'Wedding Date', type: 'date', required: true, cls: 'field--date' })}
                        ${field({ id: 'oTime', name: 'time', label: 'Time (optional)', type: 'time', cls: 'field--date' })}
                        ${field({ id: 'oPlace', name: 'place', label: 'Venue / Place', required: true, max: 160 })}
                      </div>
                    </fieldset>
                    <fieldset>
                      <legend><i class="bi bi-flower1" aria-hidden="true"></i> With Best Regards <small>Optional</small></legend>
                      <div class="order-row">
                        ${field({ id: 'oRegards', name: 'regards', label: 'From (family or friends)', max: 200 })}
                        ${field({ id: 'oNote', name: 'note', label: 'Any special note', max: 500 })}
                      </div>
                    </fieldset>
                    <button class="btn-lux btn-primary-lux order-submit" type="submit"><i class="bi bi-whatsapp" aria-hidden="true"></i> Continue on WhatsApp</button>
                    <p class="form-note order-foot"><i class="bi bi-shield-check" aria-hidden="true"></i> Opens WhatsApp with your details filled in. No payment is taken here.</p>
                  </form>
                  <div class="order-done" id="orderDone" hidden>
                    <span class="order-done-icon" aria-hidden="true"><i class="bi bi-envelope-heart"></i></span>
                    <h3 tabindex="-1">One last step</h3>
                    <p>Your details are ready in WhatsApp. Press <strong>Send</strong> there to place your request with us.</p>
                    <a class="btn-lux btn-primary-lux" id="orderRetry" href="#" target="_blank" rel="noopener"><i class="bi bi-whatsapp" aria-hidden="true"></i> Open WhatsApp</a>
                    <button class="order-edit" type="button">Edit my details</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>`);

    const modalEl = $('#orderModal');
    const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
    const form = $('#orderForm');
    const done = $('#orderDone');
    const f = form.elements;
    let design = 0;
    let opener = null;

    const now = new Date();
    const today = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
    f.date.min = today;

    const longDate = (v) => {
      const [y, m, day] = v.split('-').map(Number);
      return new Date(y, m - 1, day).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
    };
    // The couple's names and date appear beside the design as they are typed
    const updateCouple = () => {
      $('#orderCouple').textContent = `${f.bride.value.trim() || 'Bride'} & ${f.groom.value.trim() || 'Groom'}`;
      $('#orderWhen').textContent = f.date.value ? longDate(f.date.value) : 'Your wedding date';
    };
    form.addEventListener('input', updateCouple);
    updateCouple();

    const showForm = (on) => { form.hidden = !on; done.hidden = on; };

    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-order]');
      if (!btn) return;
      opener = btn;
      design = Number(btn.dataset.order);
      const d = LIVE_DESIGNS[design];
      const n = String(design + 1).padStart(2, '0');
      $('#orderImg').src = `assets/images/showcase/design-${n}.jpg`;
      $('#orderImg').alt = `${d.name} invitation design`;
      $('#orderName').textContent = d.name;
      $('#orderTier').textContent = TIER_LABEL[d.tier];
      $('#orderTier').className = `live-tier tpl-tier--${d.tier}`;
      $('#orderNo').textContent = `Design ${n}`;
      $('#orderLive').href = d.url;
      showForm(true);
      modal.show();
    });
    modalEl.addEventListener('hidden.bs.modal', () => { if (opener && opener.isConnected) opener.focus({ preventScroll: true }); });

    const rules = {
      bride: (v) => (v.trim().length >= 2 ? '' : "Please enter the bride's name."),
      groom: (v) => (v.trim().length >= 2 ? '' : "Please enter the groom's name."),
      date: (v) => (!v ? 'Please choose a date.' : v >= today ? '' : 'The wedding date should be in the future.'),
      place: (v) => (v.trim().length >= 2 ? '' : 'Please enter the venue or city.'),
    };
    const validate = (input) => {
      const msg = rules[input.name](input.value);
      const wrap = input.closest('.field');
      wrap.classList.toggle('is-invalid', !!msg);
      input.setAttribute('aria-invalid', String(!!msg));
      $('.field-error span', wrap).textContent = msg;
      return !msg;
    };
    Object.keys(rules).forEach((name) => {
      // Once a field has shown an error, clear it as soon as it is corrected
      f[name].addEventListener('input', () => { if (f[name].hasAttribute('aria-invalid')) validate(f[name]); });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const bad = Object.keys(rules).map((n) => f[n]).filter((input) => !validate(input));
      if (bad.length) { bad[0].focus(); return; }

      const d = LIVE_DESIGNS[design];
      const val = (n) => f[n].value.trim();
      const lines = [
        'Hi The Digital Shadhi, I would like to order this invitation:',
        '',
        ['Design', `${d.name} (Design ${String(design + 1).padStart(2, '0')}, ${TIER_LABEL[d.tier]})`],
        ['Bride', val('bride')],
        ['Groom', val('groom')],
        ["Bride's parents", val('brideParents')],
        ["Groom's parents", val('groomParents')],
        ['Date', longDate(val('date'))],
        ['Time', val('time')],
        ['Place', val('place')],
        ['With best regards', val('regards')],
        ['Notes', val('note')],
      ].filter((l) => !Array.isArray(l) || l[1]).map((l) => (Array.isArray(l) ? `*${l[0]}:* ${l[1]}` : l));
      const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;

      $('#orderRetry').href = url;
      window.open(url, '_blank', 'noopener');
      showForm(false);
      $('h3', done).focus();
    });
    $('.order-edit', done).addEventListener('click', () => { showForm(true); f.bride.focus(); });
  };

  /* ========================================================================
     12. ABOUT PAGE — journey timeline, flip cards
     ======================================================================== */
  const initTimeline = () => {
    const tl = $('.timeline');
    if (!tl) return;
    const fill = $('.timeline-fill', tl);
    const items = $$('.tl-item', tl);
    if (!hasST || reduceMotion) {
      if (fill) fill.style.transform = 'scaleY(1)';
      items.forEach((i) => i.classList.add('is-active'));
      return;
    }
    gsap.to(fill, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: tl, start: 'top 65%', end: 'bottom 65%', scrub: 0.6 } });
    items.forEach((item, i) => {
      ScrollTrigger.create({ trigger: item, start: 'top 65%', onEnter: () => item.classList.add('is-active'), onLeaveBack: () => item.classList.remove('is-active') });
      gsap.from($('.tl-card', item), {
        opacity: 0, x: window.innerWidth >= 768 ? (i % 2 ? 60 : -60) : 40, duration: 1, ease: 'power3.out',
        scrollTrigger: { trigger: item, start: 'top 80%', once: true },
      });
    });
  };

  const initFlipCards = () => {
    $$('.flip-card').forEach((card) => {
      $$('[data-flip]', card).forEach((btn) =>
        btn.addEventListener('click', () => {
          const flipped = card.classList.toggle('is-flipped');
          $$('[data-flip]', card).forEach((b) => b.setAttribute('aria-expanded', String(flipped)));
          const target = flipped ? $('.flip-back [data-flip]', card) : $('.flip-front [data-flip]', card);
          if (target) setTimeout(() => target.focus({ preventScroll: true }), 400);
        })
      );
    });
  };

  /* ========================================================================
     13. CONTACT PAGE — validation + envelope send animation
     ======================================================================== */
  const initContactForm = () => {
    const form = $('#contactForm');
    if (!form) return;
    const status = $('#formStatus');
    const stage = $('.form-stage');
    const success = $('#formSuccess');

    // Pre-fill from ?template= or ?plan=
    const params = new URLSearchParams(window.location.search);
    const tpl = TEMPLATES.find((t) => t.id === params.get('template'));
    const plan = params.get('plan');
    if (tpl) {
      const type = form.elements.type;
      if (type) type.value = tpl.category;
      form.elements.message.value = `Hi! I'd love to customize the "${tpl.name}" template for our wedding.`;
    }
    if (plan && form.elements.budget) {
      const map = { basic: '1000-3000', premium: '1000-3000' };
      if (map[plan]) form.elements.budget.value = map[plan];
    }
    // Wedding date cannot be in the past
    const dateInput = form.elements.date;
    if (dateInput) dateInput.min = new Date().toISOString().split('T')[0];

    const rules = {
      name: (v) => (v.trim().length >= 2 ? '' : 'Please enter your full name.'),
      email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Please enter a valid email address.'),
      phone: (v) => (/^[6-9]\d{9}$/.test(v.replace(/[\s-]/g, '')) ? '' : 'Enter a 10-digit Indian mobile number.'),
      date: (v) => {
        if (!v) return 'Please choose your wedding date.';
        const d = new Date(v);
        const today = new Date(); today.setHours(0, 0, 0, 0);
        return d >= today ? '' : 'The wedding date should be in the future.';
      },
      type: (v) => (v ? '' : 'Please choose an invitation type.'),
      budget: (v) => (v ? '' : 'Please choose a budget range.'),
      message: (v) => (v.trim().length >= 10 ? '' : 'Tell us a little more (at least 10 characters).'),
    };

    const validateField = (input) => {
      const rule = rules[input.name];
      if (!rule) return true;
      const msg = rule(input.value);
      const field = input.closest('.field');
      const err = $('.field-error span', field);
      field.classList.toggle('is-invalid', !!msg);
      field.classList.toggle('is-valid', !msg);
      input.setAttribute('aria-invalid', String(!!msg));
      if (err) err.textContent = msg;
      return !msg;
    };

    Object.keys(rules).forEach((name) => {
      const input = form.elements[name];
      if (!input) return;
      input.addEventListener('blur', () => { input.dataset.touched = '1'; validateField(input); });
      input.addEventListener('input', () => { if (input.dataset.touched) validateField(input); });
      input.addEventListener('change', () => { input.dataset.touched = '1'; validateField(input); });
    });

    const showSuccess = () => {
      form.hidden = true;
      success.classList.add('is-visible');
      const heading = $('h3', success);
      if (heading) { heading.setAttribute('tabindex', '-1'); heading.focus({ preventScroll: true }); }
      if (hasGSAP && !reduceMotion) gsap.from(success.children, { opacity: 0, y: 30, duration: 0.8, stagger: 0.12, ease: 'power3.out' });
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const inputs = Object.keys(rules).map((n) => form.elements[n]).filter(Boolean);
      let firstInvalid = null;
      inputs.forEach((input) => {
        input.dataset.touched = '1';
        if (!validateField(input) && !firstInvalid) firstInvalid = input;
      });
      if (firstInvalid) {
        status.textContent = 'Please fix the highlighted fields.';
        firstInvalid.focus();
        if (hasGSAP && !reduceMotion) gsap.fromTo(form, { x: -8 }, { x: 0, duration: 0.5, ease: 'elastic.out(1, 0.3)' });
        return;
      }
      status.textContent = 'Sending your message…';
      const btn = $('button[type="submit"]', form);
      btn.disabled = true;

      const envWrap = $('.send-envelope', stage);
      if (!hasGSAP || reduceMotion || !envWrap) {
        status.textContent = 'Message sent. Thank you!';
        showSuccess();
        return;
      }

      // Envelope animation: letter slides in, flap closes, seal pops, envelope flies away
      const svg = $('svg', envWrap);
      const flap = $('.env-flap', svg);
      const letter = $('.env-letter-g', svg);
      const seal = $('.env-seal-g', svg);
      svg.insertBefore(flap, letter); // open flap sits behind the letter
      gsap.set(flap, { scaleY: -1, transformOrigin: '50% 0%' });
      gsap.set(letter, { y: -70, opacity: 0 });
      gsap.set(seal, { scale: 0, transformOrigin: '50% 50%' });
      gsap.set(svg, { x: 0, y: 0, rotate: 0, scale: 0.6, opacity: 0 });

      const tl = gsap.timeline({
        onComplete: () => {
          envWrap.classList.remove('is-active');
          status.textContent = 'Message sent. Thank you!';
          showSuccess();
        },
      });
      tl.to(form, { opacity: 0, scale: 0.94, duration: 0.5, ease: 'power2.in' })
        .call(() => envWrap.classList.add('is-active'))
        .to(svg, { opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(1.6)' })
        .to(letter, { opacity: 1, duration: 0.2 }, '-=0.2')
        .to(letter, { y: 20, duration: 0.8, ease: 'power3.inOut' })
        .call(() => svg.appendChild(flap)) // bring flap to front before closing
        .to(flap, { scaleY: 1, duration: 0.55, ease: 'power2.inOut' })
        .call(() => svg.appendChild(seal))
        .to(seal, { scale: 1, duration: 0.5, ease: 'back.out(3)' })
        .to(svg, { rotate: -12, y: 12, duration: 0.35, ease: 'power2.out' }, '+=0.15')
        .to(svg, { x: () => window.innerWidth * 0.6, y: -window.innerHeight * 0.6, rotate: 18, scale: 0.3, opacity: 0, duration: 1.1, ease: 'power3.in' })
        .set(form, { opacity: 1, scale: 1 });
    });
  };

  /* ========================================================================
     14. FOOTER NEWSLETTER + MISC
     ======================================================================== */
  const initNewsletter = () => {
    $$('.newsletter-form').forEach((form) => {
      const input = $('input', form);
      const msg = $('.newsletter-msg', form);
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.value.trim())) {
          msg.textContent = 'Please enter a valid email address.';
          input.focus();
          return;
        }
        msg.textContent = '✦ You are on the list. Wedding inspiration is on its way!';
        input.value = '';
      });
    });
  };

  const initYear = () => $$('[data-year]').forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ========================================================================
     15. BOOT
     ======================================================================== */
  const boot = async () => {
    // Reduced motion: show the static 3D fallback without waiting for Three.js
    const exp = $('#experience');
    if (exp && reduceMotion) exp.classList.add('exp-static');

    initTheme();
    initLenis();
    initAnchors();
    initNav();
    initMobileMenu();
    initScrollUI();
    initCursor();
    initYear();
    initNewsletter();

    // Render dynamic content before measuring anything
    initHomeShowcase();
    initPricingSlider();
    initTemplatesPage();
    initModals();
    initOrderForm();
    initCountdown();
    initBentoGlow();
    initCTAHearts();
    initFlipCards();
    initContactForm();
    initHeroCanvas();
    initHeroTilt();
    initPhoneCarousel();

    // Hide hero pieces right away so they can animate in after the preloader
    const playHero = prepareHeroIntro();

    // The preloader runs in parallel with the setup below
    const preloaderDone = runPreloader();

    // Wait for fonts so split lines are measured with the real typefaces
    try { if (document.fonts && document.fonts.ready) await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2500))]); } catch (e) { /* ignore */ }

    initSplitReveals();
    initSwirls();
    initParallax();
    initImageReveals();
    initSteps();
    initStats();
    initTimeline();
    initTestimonials();
    initAOS();

    await preloaderDone;
    if (playHero) playHero();
    if (hasST) ScrollTrigger.refresh();
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
