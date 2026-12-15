/* ==========================================================================
   THE DIGITAL SHADHI — three-scene.js
   "Unfold Your Invitation in 3D" — the home page showcase.

   Scroll story (section pinned for ~200vh, scrubbed by ScrollTrigger):
     1. seal   → the gold heart wax seal cracks into two halves
     2. flap   → the envelope flap swings open
     3. slide  → the ivory "DS" invitation card slides out
     4. face   → the card turns to face the camera, the envelope drops away
     5. burst  → gold particles burst out of the card
   Two gold rings orbit the whole time. Mouse moves the camera slightly.

   Performance: low-poly geometry, pixel ratio capped, rendering pauses when
   the section is off-screen, lighter settings on mobile, and a static CSS
   fallback when WebGL is missing or the user prefers reduced motion.
   ========================================================================== */
(() => {
  'use strict';

  const section = document.getElementById('experience');
  if (!section) return;
  const pin = document.getElementById('expPin');
  const mount = document.getElementById('expCanvas');
  const progressBar = document.getElementById('expProgress');
  const captions = Array.from(section.querySelectorAll('.exp-caption'));

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const webglAvailable = (() => {
    try {
      const c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
    } catch (e) {
      return false;
    }
  })();

  // Static fallback
  if (!window.THREE || !webglAvailable || reduceMotion || typeof window.gsap === 'undefined' || typeof window.ScrollTrigger === 'undefined') {
    section.classList.add('exp-static');
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  /* ------------------------------------------------------------------------
     Renderer, scene, camera
     ------------------------------------------------------------------------ */
  const isMobile = window.innerWidth < 768;
  THREE.ColorManagement.legacyMode = false; // treat hex colours as sRGB

  const renderer = new THREE.WebGLRenderer({ antialias: !isMobile, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;
  renderer.setClearColor(0x000000, 0);
  mount.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0.2, 9.5);

  /* ------------------------------------------------------------------------
     Environment lighting (a tiny warm "studio" baked with PMREM)
     Gives the metal rings and gold foil their reflections.
     ------------------------------------------------------------------------ */
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.add(new THREE.Mesh(new THREE.BoxGeometry(20, 20, 20), new THREE.MeshBasicMaterial({ color: 0x2a0306, side: THREE.BackSide })));
  const addPanel = (hex, strength, pos, scale) => {
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(strength), side: THREE.DoubleSide });
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
    panel.position.set(pos[0], pos[1], pos[2]);
    panel.scale.set(scale[0], scale[1], 1);
    panel.lookAt(0, 0, 0);
    envScene.add(panel);
  };
  addPanel(0xffe3b5, 6, [0, 8, 4], [12, 4]);
  addPanel(0xffd9a0, 4, [-8, 2, 3], [3, 9]);
  addPanel(0xfff2e0, 3, [8, 1, -3], [3, 9]);
  addPanel(0xb0303a, 2, [0, -6, 6], [12, 3]);
  scene.environment = pmrem.fromScene(envScene, 0.04).texture;
  pmrem.dispose();

  // Warm lights: ambient + gold point + rim
  scene.add(new THREE.AmbientLight(0xffe8d6, 0.45));
  const goldLight = new THREE.PointLight(0xe0b068, 1.8, 30);
  goldLight.position.set(2.5, 2.5, 4.5);
  scene.add(goldLight);
  const rimLight = new THREE.DirectionalLight(0xffc8a0, 1.0);
  rimLight.position.set(-4, 3, -5);
  scene.add(rimLight);
  const keyLight = new THREE.DirectionalLight(0xfff4e6, 0.7);
  keyLight.position.set(3, 4, 6);
  scene.add(keyLight);

  /* ------------------------------------------------------------------------
     Materials
     ------------------------------------------------------------------------ */
  const mat = {
    back: new THREE.MeshStandardMaterial({ color: 0x2e0004, roughness: 0.7, metalness: 0.05 }),
    front: new THREE.MeshStandardMaterial({ color: 0x4f040c, roughness: 0.6, metalness: 0.1, side: THREE.DoubleSide }),
    flap: new THREE.MeshStandardMaterial({ color: 0x3f0207, roughness: 0.6, metalness: 0.1, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xe0b068, roughness: 0.25, metalness: 1 }),
    ring: new THREE.MeshStandardMaterial({ color: 0xe8b86c, roughness: 0.2, metalness: 1 }),
    cardEdge: new THREE.MeshStandardMaterial({ color: 0xf3e6d2, roughness: 0.8 }),
  };

  /* ------------------------------------------------------------------------
     Invitation card texture (drawn on a 2D canvas)
     ------------------------------------------------------------------------ */
  const makeCardTexture = (back = false) => {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 680;
    const ctx = c.getContext('2d');
    const W = c.width, H = c.height;

    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#FFFBF5');
    bg.addColorStop(1, '#F6EAD8');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    const foil = ctx.createLinearGradient(0, 0, W, H);
    foil.addColorStop(0, '#B07840');
    foil.addColorStop(0.45, '#E0B068');
    foil.addColorStop(0.55, '#F5D9A0');
    foil.addColorStop(1, '#C8904F');
    ctx.strokeStyle = foil;
    ctx.lineWidth = 6;
    ctx.strokeRect(26, 26, W - 52, H - 52);
    ctx.lineWidth = 2;
    ctx.strokeRect(44, 44, W - 88, H - 88);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (back) {
      ctx.fillStyle = '#61020B';
      ctx.font = '600 150px "Bodoni Moda", Didot, serif';
      ctx.fillText('DS', W / 2, H / 2 - 10);
      ctx.fillStyle = '#8C5A24';
      ctx.font = 'italic 500 34px "Cormorant Garamond", Georgia, serif';
      ctx.fillText('The Digital Shadhi', W / 2, H / 2 + 100);
    } else {
      ctx.fillStyle = '#8C5A24';
      ctx.font = '34px "Tiro Devanagari Hindi", serif';
      ctx.fillText('॥ शुभ विवाह ॥', W / 2, 100);
      ctx.fillStyle = '#61020B';
      ctx.font = '600 120px "Bodoni Moda", Didot, serif';
      ctx.fillText('DS', W / 2, 205);
      ctx.fillStyle = '#6B4A40';
      ctx.font = 'italic 500 34px "Cormorant Garamond", Georgia, serif';
      ctx.fillText('request the pleasure of your company at the wedding of', W / 2, 300);
      ctx.fillStyle = '#8C5A24';
      ctx.font = '96px "Pinyon Script", cursive';
      ctx.fillText('Aarav & Meera', W / 2, 400);
      ctx.fillStyle = foil;
      ctx.fillRect(W / 2 - 160, 470, 320, 2);
      ctx.fillStyle = '#61020B';
      ctx.font = '500 40px "Bodoni Moda", Didot, serif';
      ctx.fillText('12 · 02 · 2027', W / 2, 530);
      ctx.fillStyle = '#6B4A40';
      ctx.font = '400 24px "Jost", sans-serif';
      ctx.fillText('R A J M A H A L   G A R D E N S  ·  U D A I P U R', W / 2, 585);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    return tex;
  };

  const cardFrontMat = new THREE.MeshStandardMaterial({ map: makeCardTexture(false), roughness: 0.75, metalness: 0 });
  const cardBackMat = new THREE.MeshStandardMaterial({ map: makeCardTexture(true), roughness: 0.75, metalness: 0 });

  // Redraw the card once the web fonts are ready
  const fontLoads = ['600 120px "Bodoni Moda"', '96px "Pinyon Script"', 'italic 500 34px "Cormorant Garamond"', '34px "Tiro Devanagari Hindi"', '400 24px "Jost"'];
  if (document.fonts && document.fonts.load) {
    Promise.all(fontLoads.map((f) => document.fonts.load(f).catch(() => null))).then(() => {
      cardFrontMat.map.dispose();
      cardBackMat.map.dispose();
      cardFrontMat.map = makeCardTexture(false);
      cardBackMat.map = makeCardTexture(true);
      cardFrontMat.needsUpdate = true;
      cardBackMat.needsUpdate = true;
    });
  }

  /* ------------------------------------------------------------------------
     Envelope
     ------------------------------------------------------------------------ */
  const W = 3.2;
  const H = 2.1;
  const FLAP_DEPTH = H * 0.62;
  const envelope = new THREE.Group();
  scene.add(envelope);

  // Back panel
  const back = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.04), mat.back);
  envelope.add(back);

  // Thin gold bar between two points (used for foil edges)
  const goldBar = (x1, y1, x2, y2, z, thick = 0.035) => {
    const len = Math.hypot(x2 - x1, y2 - y1);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(len, thick, 0.012), mat.gold);
    bar.position.set((x1 + x2) / 2, (y1 + y2) / 2, z);
    bar.rotation.z = Math.atan2(y2 - y1, x2 - x1);
    return bar;
  };

  // Front pocket: sides + bottom, with a V opening at the top
  const notchY = -0.05;
  const pocketShape = new THREE.Shape();
  pocketShape.moveTo(-W / 2, -H / 2);
  pocketShape.lineTo(W / 2, -H / 2);
  pocketShape.lineTo(W / 2, H / 2);
  pocketShape.lineTo(0, notchY);
  pocketShape.lineTo(-W / 2, H / 2);
  pocketShape.closePath();
  const pocket = new THREE.Mesh(new THREE.ShapeGeometry(pocketShape), mat.front);
  pocket.position.z = 0.06;
  envelope.add(pocket);

  // Gold foil edges on the pocket
  [
    [-W / 2, -H / 2, W / 2, -H / 2],
    [W / 2, -H / 2, W / 2, H / 2],
    [-W / 2, H / 2, -W / 2, -H / 2],
    [-W / 2, H / 2, 0, notchY],
    [W / 2, H / 2, 0, notchY],
  ].forEach(([a, b, c, d]) => envelope.add(goldBar(a, b, c, d, 0.07)));

  // Flap on a pivot at the top edge
  const flapPivot = new THREE.Group();
  flapPivot.position.set(0, H / 2, 0.075);
  envelope.add(flapPivot);
  const flapShape = new THREE.Shape();
  flapShape.moveTo(-W / 2, 0);
  flapShape.lineTo(W / 2, 0);
  flapShape.lineTo(0, -FLAP_DEPTH);
  flapShape.closePath();
  const flap = new THREE.Mesh(new THREE.ShapeGeometry(flapShape), mat.flap);
  flap.position.z = 0.005;
  flapPivot.add(flap);
  flapPivot.add(goldBar(-W / 2, 0, 0, -FLAP_DEPTH, 0.012));
  flapPivot.add(goldBar(W / 2, 0, 0, -FLAP_DEPTH, 0.012));
  flapPivot.add(goldBar(-W / 2, 0, W / 2, 0, 0.012));

  // Wax seal: two half discs + an embossed heart
  const sealGroup = new THREE.Group();
  sealGroup.position.set(0, H / 2 - FLAP_DEPTH, 0.12);
  envelope.add(sealGroup);
  const sealMat = () => new THREE.MeshStandardMaterial({ color: 0xc8904f, roughness: 0.35, metalness: 0.9, transparent: true });
  const halfGeo = (start) => {
    const g = new THREE.CylinderGeometry(0.34, 0.34, 0.07, isMobile ? 20 : 36, 1, false, start, Math.PI);
    g.rotateX(Math.PI / 2);
    return g;
  };
  const sealRight = new THREE.Mesh(halfGeo(0), sealMat());
  const sealLeft = new THREE.Mesh(halfGeo(Math.PI), sealMat());
  sealGroup.add(sealRight, sealLeft);

  const heartShape = new THREE.Shape();
  heartShape.moveTo(0, -0.16);
  heartShape.bezierCurveTo(-0.05, -0.1, -0.2, -0.03, -0.2, 0.07);
  heartShape.bezierCurveTo(-0.2, 0.15, -0.13, 0.19, -0.08, 0.19);
  heartShape.bezierCurveTo(-0.03, 0.19, 0, 0.15, 0, 0.12);
  heartShape.bezierCurveTo(0, 0.15, 0.03, 0.19, 0.08, 0.19);
  heartShape.bezierCurveTo(0.13, 0.19, 0.2, 0.15, 0.2, 0.07);
  heartShape.bezierCurveTo(0.2, -0.03, 0.05, -0.1, 0, -0.16);
  const heartGeo = new THREE.ExtrudeGeometry(heartShape, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.012, bevelSegments: 2, curveSegments: isMobile ? 8 : 16 });
  const heartMat = new THREE.MeshStandardMaterial({ color: 0xf5d9a0, roughness: 0.15, metalness: 1, transparent: true });
  const heart = new THREE.Mesh(heartGeo, heartMat);
  heart.position.z = 0.03;
  sealGroup.add(heart);

  // Invitation card (inside the envelope)
  const CARD_W = W * 0.86;
  const CARD_H = H * 0.9;
  const card = new THREE.Mesh(new THREE.BoxGeometry(CARD_W, CARD_H, 0.02), [mat.cardEdge, mat.cardEdge, mat.cardEdge, mat.cardEdge, cardFrontMat, cardBackMat]);
  card.position.set(0, 0, 0.035);
  envelope.add(card);

  /* ------------------------------------------------------------------------
     Gold wedding rings
     ------------------------------------------------------------------------ */
  const ringGeo = new THREE.TorusGeometry(0.36, 0.055, isMobile ? 14 : 24, isMobile ? 48 : 96);
  const rings = [new THREE.Mesh(ringGeo, mat.ring), new THREE.Mesh(ringGeo, mat.ring)];
  rings[1].scale.setScalar(0.86);
  rings.forEach((r) => scene.add(r));

  /* ------------------------------------------------------------------------
     Particles: ambient gold dust + burst
     ------------------------------------------------------------------------ */
  const sprite = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,240,210,1)');
    g.addColorStop(0.35, 'rgba(232,184,108,0.8)');
    g.addColorStop(1, 'rgba(232,184,108,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  })();

  // Ambient dust
  const DUST = isMobile ? 70 : 160;
  const dustPos = new Float32Array(DUST * 3);
  for (let i = 0; i < DUST; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 14;
    dustPos[i * 3 + 1] = (Math.random() - 0.5) * 8;
    dustPos[i * 3 + 2] = (Math.random() - 0.5) * 6 - 1;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ size: 0.06, map: sprite, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(dust);

  // Burst
  const BURST = isMobile ? 220 : 520;
  const burstPos = new Float32Array(BURST * 3);
  const burstDir = new Float32Array(BURST * 3);
  for (let i = 0; i < BURST; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const speed = 1.5 + Math.random() * 3.2;
    burstDir[i * 3] = Math.sin(phi) * Math.cos(theta) * speed;
    burstDir[i * 3 + 1] = Math.sin(phi) * Math.sin(theta) * speed * 0.8 + 0.6;
    burstDir[i * 3 + 2] = Math.abs(Math.cos(phi)) * speed * 0.7;
  }
  const burstGeo = new THREE.BufferGeometry();
  burstGeo.setAttribute('position', new THREE.BufferAttribute(burstPos, 3));
  const burstMat = new THREE.PointsMaterial({ size: 0.09, map: sprite, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const burst = new THREE.Points(burstGeo, burstMat);
  scene.add(burst);

  /* ------------------------------------------------------------------------
     Scroll-driven state
     ------------------------------------------------------------------------ */
  const state = { seal: 0, flap: 0, slide: 0, face: 0, burst: 0 };
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);

  const setCaption = (p) => {
    const idx = p < 0.2 ? 0 : p < 0.45 ? 1 : p < 0.75 ? 2 : 3;
    captions.forEach((c, i) => c.classList.toggle('is-active', i === idx));
  };

  const timeline = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: pin,
      start: 'top top',
      end: () => `+=${window.innerHeight * 2}`,
      pin: true,
      scrub: 1,
      refreshPriority: 1, // calculate before triggers that sit below the pin
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        if (progressBar) progressBar.style.transform = `scaleX(${self.progress})`;
        setCaption(self.progress);
      },
    },
  });
  timeline
    .to(state, { seal: 1, duration: 1 })
    .to(state, { flap: 1, duration: 1.2 })
    .to(state, { slide: 1, duration: 1.4 })
    .to(state, { face: 1, duration: 1.2 })
    .to(state, { burst: 1, duration: 1.4 }, '-=0.6')
    .to(section.querySelector('.exp-head'), { autoAlpha: 0, y: -40, duration: 0.8, ease: 'power1.in' }, 0.9);

  /* ------------------------------------------------------------------------
     Mouse parallax
     ------------------------------------------------------------------------ */
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  section.addEventListener('pointermove', (e) => {
    const r = section.getBoundingClientRect();
    mouse.tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    mouse.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
  });
  section.addEventListener('pointerleave', () => { mouse.tx = 0; mouse.ty = 0; });

  /* ------------------------------------------------------------------------
     Resize — keep the envelope inside narrow screens
     ------------------------------------------------------------------------ */
  let fitScale = 1;
  const resize = () => {
    const w = mount.clientWidth || window.innerWidth;
    const h = mount.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const visibleH = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const visibleW = visibleH * camera.aspect;
    fitScale = Math.min(1, (visibleW * 0.78) / W, (visibleH * 0.5) / H);
  };
  resize();
  window.addEventListener('resize', () => { clearTimeout(resize.t); resize.t = setTimeout(resize, 150); });

  /* ------------------------------------------------------------------------
     Render loop
     ------------------------------------------------------------------------ */
  const clock = new THREE.Clock();
  const tmp = new THREE.Vector3();
  let running = false;
  let rafId = 0;

  const render = () => {
    const t = clock.getElapsedTime();
    const { seal, flap: flapP, slide, face, burst: burstP } = state;

    // Camera parallax
    mouse.x = lerp(mouse.x, mouse.tx, 0.05);
    mouse.y = lerp(mouse.y, mouse.ty, 0.05);
    camera.position.x = mouse.x * 0.7;
    camera.position.y = 0.2 - mouse.y * 0.45;
    camera.lookAt(0, -0.2, 0);

    // Envelope: floats + slowly rotates, straightens as the card faces the camera
    const idle = 1 - face;
    envelope.scale.setScalar(fitScale);
    envelope.position.set(0, lerp(-0.5, -3.0 * fitScale, easeOut(face)) + Math.sin(t * 1.2) * 0.07 * idle, lerp(0, -1.2, face));
    envelope.rotation.set(
      lerp(0.18, 0, easeOut(Math.max(slide, face))) + Math.sin(t * 0.7) * 0.04 * idle,
      lerp(-0.42, 0, easeOut(Math.max(slide * 0.6, face))) + Math.sin(t * 0.5) * 0.12 * idle,
      Math.sin(t * 0.6) * 0.02 * idle
    );

    // 1. Seal breaks
    const s = easeOut(seal);
    sealGroup.visible = seal < 0.999;
    sealRight.position.set(s * 0.7, -s * s * 1.4, s * 0.3);
    sealLeft.position.set(-s * 0.7, -s * s * 1.4, s * 0.3);
    sealRight.rotation.z = -s * 1.2;
    sealLeft.rotation.z = s * 1.2;
    sealRight.material.opacity = sealLeft.material.opacity = 1 - seal;
    heart.scale.setScalar(1 + s * 0.8);
    heart.position.y = s * 0.3;
    heartMat.opacity = 1 - clamp01(seal * 1.4);

    // 2. Flap opens (swings toward the camera, then folds back past vertical)
    flapPivot.rotation.x = -Math.PI * 1.1 * easeOut(flapP);

    // 3. Card slides out, 4. moves forward and grows to face the camera
    const cardY = lerp(0, 2.05, easeOut(slide));
    card.position.set(0, lerp(cardY, 2.8, easeOut(face)), lerp(0.035, 1.9, easeOut(face)));
    card.scale.setScalar(lerp(1, 1.18, easeOut(face)));
    card.rotation.x = lerp(0, -0.12, slide) * (1 - face) + Math.sin(t * 0.9) * 0.03 * face;
    card.rotation.y = Math.sin(t * 0.6) * 0.05 * face;

    // Card centre in world space (origin for rings and burst)
    card.getWorldPosition(tmp);

    // Rings orbit the envelope, then the card
    rings.forEach((ring, i) => {
      const a = t * 0.55 + i * Math.PI;
      const R = lerp(2.3, 2.1, face) * Math.max(fitScale, 0.6);
      const cx = lerp(envelope.position.x, tmp.x, face);
      const cy = lerp(envelope.position.y, tmp.y, face);
      const cz = lerp(0, tmp.z, face);
      ring.position.set(cx + Math.cos(a) * R, cy + Math.sin(a * 2) * 0.35 + Math.sin(a) * 0.5, cz + Math.sin(a) * R * 0.55);
      ring.rotation.set(t * 0.8 + i, t * 0.6 + i * 0.5, 0.3);
      ring.scale.setScalar((i ? 0.86 : 1) * Math.max(fitScale, 0.7));
    });

    // 5. Particle burst
    const b = easeOut(burstP);
    const arr = burstGeo.attributes.position.array;
    for (let i = 0; i < BURST; i++) {
      arr[i * 3] = tmp.x + burstDir[i * 3] * b;
      arr[i * 3 + 1] = tmp.y + burstDir[i * 3 + 1] * b - b * b * 0.8;
      arr[i * 3 + 2] = tmp.z + burstDir[i * 3 + 2] * b;
    }
    burstGeo.attributes.position.needsUpdate = true;
    burstMat.opacity = burstP > 0 ? Math.sin(Math.min(1, burstP * 1.3) * Math.PI) * 0.95 + (burstP > 0.75 ? 0.25 : 0) : 0;

    // Ambient dust drifts upward
    const d = dustGeo.attributes.position.array;
    for (let i = 0; i < DUST; i++) {
      d[i * 3 + 1] += 0.003 + (i % 5) * 0.0006;
      d[i * 3] += Math.sin(t + i) * 0.0015;
      if (d[i * 3 + 1] > 4) d[i * 3 + 1] = -4;
    }
    dustGeo.attributes.position.needsUpdate = true;

    // Gold light breathes gently
    goldLight.intensity = 1.6 + Math.sin(t * 1.5) * 0.25 + burstP * 1.2;

    renderer.render(scene, camera);
    if (running) rafId = requestAnimationFrame(render);
  };

  // Only render while the section is on screen
  const io = new IntersectionObserver(
    ([entry]) => {
      const visible = entry.isIntersecting;
      if (visible && !running) {
        running = true;
        clock.getDelta();
        rafId = requestAnimationFrame(render);
      } else if (!visible && running) {
        running = false;
        cancelAnimationFrame(rafId);
      }
    },
    { rootMargin: '100px' }
  );
  io.observe(section);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && running) { running = false; cancelAnimationFrame(rafId); }
    else if (!document.hidden && !running && section.getBoundingClientRect().top < window.innerHeight && section.getBoundingClientRect().bottom > 0) {
      running = true;
      rafId = requestAnimationFrame(render);
    }
  });

  // Recover from a lost WebGL context by showing the fallback
  renderer.domElement.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    running = false;
    cancelAnimationFrame(rafId);
    section.classList.add('exp-static');
  });

  renderer.render(scene, camera);
  ScrollTrigger.sort();
  ScrollTrigger.refresh();
})();
