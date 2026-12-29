(function (global) {
  const MP = (global.MP = global.MP || {});

  // Graceful Cygnus (the Northern Cross / Swan) constellation coordinates
  // normalized to the perforated bronze mask radius R.
  const CYGNUS_STARS = [
    { id: 'deneb',   name: 'Deneb',   bayer: 'α Cyg', x:  0.00, y: -0.68, size: 5.2, tint: '#dcf4ff', glow: '#9ee7ff' },
    { id: 'sadr',    name: 'Sadr',    bayer: 'γ Cyg', x:  0.00, y: -0.06, size: 4.5, tint: '#f6fbff', glow: '#b8efff' },
    { id: 'albireo', name: 'Albireo', bayer: 'β Cyg', x:  0.00, y:  0.66, size: 4.4, tint: '#ffd992', glow: '#f8b85c' }, // golden-amber beak!
    { id: 'fawaris', name: 'Fawaris', bayer: 'δ Cyg', x: -0.37, y: -0.10, size: 3.9, tint: '#e4f4ff', glow: '#9cdfff' },
    { id: 'gienah',  name: 'Gienah',  bayer: 'ε Cyg', x:  0.37, y: -0.06, size: 4.0, tint: '#ffe8bf', glow: '#f2c87a' },
    { id: 'kappa',   name: 'Kappa',   bayer: 'κ Cyg', x: -0.68, y: -0.32, size: 3.2, tint: '#d4eeff', glow: '#8cd6f8' },
    { id: 'zeta',    name: 'Zeta',    bayer: 'ζ Cyg', x:  0.68, y: -0.26, size: 3.3, tint: '#ffe4b4', glow: '#ecc278' },
  ];

  // Constellation edges (spine + sweeping swan wings)
  const CYGNUS_EDGES = [
    [0, 1], // Deneb → Sadr (tail to heart)
    [1, 2], // Sadr → Albireo (heart to golden beak)
    [5, 3], // Kappa → Fawaris (west wingtip)
    [3, 1], // Fawaris → Sadr (west inner wing)
    [1, 4], // Sadr → Gienah (east inner wing)
    [4, 6], // Gienah → Zeta (east wingtip)
  ];

  const MASK_SNAP_RAD = (3.4 * Math.PI) / 180;
  const MASK_MAGNET_RAD = (11.0 * Math.PI) / 180;
  const AXIS_SNAP_RAD = (3.6 * Math.PI) / 180;
  const AXIS_MAGNET_RAD = (11.5 * Math.PI) / 180;

  function createPhase4State(seed = 44019) {
    const rand = MP.seededRandom(seed);

    // Subtle flooded-terrace caustic cells drifting underwater
    const caustics = [];
    for (let i = 0; i < 24; i++) {
      caustics.push({
        x: rand(),
        y: rand(),
        r: 40 + rand() * 88,
        speed: 0.25 + rand() * 0.45,
        phase: rand() * Math.PI * 2,
      });
    }

    // Distant clearing stars reflected across the dark flooded terrace mirror
    const skyStars = [];
    for (let i = 0; i < 110; i++) {
      skyStars.push({
        x: rand(),
        y: rand(),
        r: 0.5 + rand() * 1.4,
        alpha: 0.16 + rand() * 0.56,
        speed: 0.9 + rand() * 2.2,
        phase: rand() * Math.PI * 2,
      });
    }

    // Soft post-storm clearing drizzle streaks
    const rain = [];
    for (let i = 0; i < 58; i++) {
      rain.push({
        x: rand(),
        y: rand(),
        speed: 0.42 + rand() * 0.32,
        len: 12 + rand() * 14,
        alpha: 0.05 + rand() * 0.1,
      });
    }

    // Delicate decorative geometric filigree perforations punched into the outer bronze mask
    const filigree = [];
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI * 2) / 16;
      filigree.push({ a, r: 0.855, size: 0.036 });
    }
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI * 2) / 8 + Math.PI / 8;
      filigree.push({ a, r: 0.56, size: 0.024 });
    }

    return {
      mode: 'intro', // 'intro' | 'playing' | 'opening' | 'complete'
      time: 0,
      playElapsed: 0,
      maskAngle: 0,
      axisAngle: 0,
      maskVel: 0,
      axisVel: 0,
      maskLocked: false,
      axisLocked: false,
      activeRing: 'mask', // 'mask' | 'axis'
      hoverRing: null,
      dragRing: null,
      dragLastAngle: 0,
      lastMaskTick: 0,
      lastAxisTick: 0,
      hintPulse: 0,
      hasDragged: false,
      celebrationTimer: 0,
      completeShown: false,
      ripples: [],
      rippleTimer: 0,
      maskCanvas: null,
      maskCtx: null,
      props: { caustics, skyStars, rain, filigree },
    };
  }

  function scramblePhase4(s) {
    const signA = Math.random() < 0.5 ? 1 : -1;
    const signB = Math.random() < 0.5 ? 1 : -1;
    s.maskAngle = signA * (((62 + Math.random() * 88) * Math.PI) / 180);
    s.axisAngle = signB * (((52 + Math.random() * 98) * Math.PI) / 180);
    s.maskVel = 0;
    s.axisVel = 0;
    s.maskLocked = false;
    s.axisLocked = false;
    s.activeRing = 'mask';
    s.dragRing = null;
    s.hoverRing = null;
    s.playElapsed = 0;
    s.celebrationTimer = 0;
    s.completeShown = false;
    s.hintPulse = 0;
    s.lastMaskTick = Math.round(s.maskAngle / ((12 * Math.PI) / 180));
    s.lastAxisTick = Math.round(s.axisAngle / ((15 * Math.PI) / 180));
  }

  function computeLayout(w, h) {
    const cx = w * 0.5;
    const cy = h * 0.50;
    const R = MP.clamp(Math.min(w, h) * 0.34, 132, 268);
    const lanternPositions = [
      { x: Math.max(48, cx - R * 1.48), y: Math.max(90, cy - R * 0.72) },
      { x: Math.min(w - 48, cx + R * 1.48), y: Math.min(h - 70, cy + R * 0.68) },
    ];
    return { w, h, cx, cy, R, lanternPositions };
  }

  function ensureMaskBuffer(s, size) {
    if (typeof document === 'undefined') return false;
    const target = Math.max(256, Math.ceil(size));
    if (!s.maskCanvas) {
      s.maskCanvas = document.createElement('canvas');
      s.maskCtx = s.maskCanvas.getContext('2d');
    }
    if (s.maskCanvas.width !== target || s.maskCanvas.height !== target) {
      s.maskCanvas.width = target;
      s.maskCanvas.height = target;
    }
    return true;
  }

  function stepPhase4(s, dt, layout, audio, keysDown, onComplete) {
    s.time += dt;
    if (s.mode === 'playing') s.playElapsed += dt;
    if (s.hintPulse > 0) s.hintPulse = Math.max(0, s.hintPulse - dt * 0.25);

    // Gentle serene post-storm ripples drifting across the flooded terrace
    s.rippleTimer -= dt;
    if (s.rippleTimer <= 0) {
      s.rippleTimer = 0.28 + Math.random() * 0.38;
      if (s.ripples.length > 34) s.ripples.shift();
      const rx = 30 + Math.random() * (layout.w - 60);
      const ry = 30 + Math.random() * (layout.h - 60);
      s.ripples.push({
        x: rx, y: ry, r: 2, maxR: 26 + Math.random() * 44,
        age: 0, life: 1.8 + Math.random() * 1.1,
        alpha: 0.22 + Math.random() * 0.14,
      });
      if (s.mode === 'playing' && Math.random() < 0.24) {
        audio.playRaindrop((rx / Math.max(1, layout.w)) * 2 - 1, 0.22);
      }
    }

    for (let i = s.ripples.length - 1; i >= 0; i--) {
      const rp = s.ripples[i];
      rp.age += dt;
      const p = rp.age / rp.life;
      rp.r = MP.lerp(2, rp.maxR, 1 - Math.pow(1 - p, 2));
      if (rp.age >= rp.life) s.ripples.splice(i, 1);
    }

    // Keyboard rotation
    if (s.mode === 'playing') {
      let dir = 0;
      if (keysDown.has('arrowleft') || keysDown.has('a')) dir -= 1;
      if (keysDown.has('arrowright') || keysDown.has('d')) dir += 1;
      if (dir !== 0) {
        s.hasDragged = true;
        const accel = 2.4 * dt;
        if (s.activeRing === 'mask' && !s.maskLocked) s.maskVel += dir * accel;
        else if (s.activeRing === 'axis' && !s.axisLocked) s.axisVel += dir * accel;
      }
    }

    // Rotational inertia & damping
    const damp = Math.exp(-5.0 * dt);
    if (!s.maskLocked && s.dragRing !== 'mask') {
      s.maskAngle += s.maskVel * dt;
      s.maskVel *= damp;
      if (Math.abs(s.maskVel) < 0.002) s.maskVel = 0;
    }
    if (!s.axisLocked && s.dragRing !== 'axis') {
      s.axisAngle += s.axisVel * dt;
      s.axisVel *= damp;
      if (Math.abs(s.axisVel) < 0.002) s.axisVel = 0;
    }

    // Tactile bronze mask ratchet clicks
    const mTick = Math.round(s.maskAngle / ((12 * Math.PI) / 180));
    if (mTick !== s.lastMaskTick) {
      s.lastMaskTick = mTick;
      audio.playBrassTick(Math.abs(s.maskVel) * 0.55, false);
    }
    const aTick = Math.round(s.axisAngle / ((15 * Math.PI) / 180));
    if (aTick !== s.lastAxisTick) {
      s.lastAxisTick = aTick;
      audio.playBrassTick(Math.abs(s.axisVel) * 0.55, true);
    }

    // Magnetic detent pull & snap-lock
    if (s.mode === 'playing') {
      const mErr = MP.normalizeAngle(s.maskAngle);
      const aErr = MP.normalizeAngle(s.axisAngle);

      if (!s.maskLocked) {
        if (Math.abs(mErr) < MASK_MAGNET_RAD && s.dragRing !== 'mask') {
          s.maskAngle -= mErr * Math.min(1, dt * 7.5);
        }
        if (Math.abs(mErr) < MASK_SNAP_RAD && Math.abs(s.maskVel) < 1.8) {
          s.maskAngle = 0;
          s.maskVel = 0;
          s.maskLocked = true;
          if (s.dragRing === 'mask') s.dragRing = null;
          if (!s.axisLocked) s.activeRing = 'axis';
          audio.playRingLock('outer');
          CYGNUS_STARS.forEach((_, i) => setTimeout(() => audio.playSwanChime(i), i * 85));
        }
      }

      if (!s.axisLocked) {
        if (Math.abs(aErr) < AXIS_MAGNET_RAD && s.dragRing !== 'axis') {
          s.axisAngle -= aErr * Math.min(1, dt * 7.5);
        }
        if (Math.abs(aErr) < AXIS_SNAP_RAD && Math.abs(s.axisVel) < 1.8) {
          s.axisAngle = 0;
          s.axisVel = 0;
          s.axisLocked = true;
          if (s.dragRing === 'axis') s.dragRing = null;
          if (!s.maskLocked) s.activeRing = 'mask';
          audio.playRingLock('inner');
        }
      }

      const mProx = s.maskLocked ? 0 : MP.clamp(1 - Math.abs(mErr) / (Math.PI * 0.25), 0, 1);
      const aProx = s.axisLocked ? 0 : MP.clamp(1 - Math.abs(aErr) / (Math.PI * 0.24), 0, 1);
      audio.setProximityResonance(Math.max(mProx, aProx));

      if (s.maskLocked && s.axisLocked) {
        s.mode = 'opening';
        s.celebrationTimer = 0;
        audio.setProximityResonance(0);
        audio.setRainIntensity(0.22, 2200);
        audio.playCygnusLock();
        CYGNUS_STARS.forEach((_, i) => setTimeout(() => audio.playSwanChime(i), i * 110));
      }
    } else if (s.mode === 'opening' || s.mode === 'complete') {
      s.celebrationTimer += dt;
      if (s.mode === 'opening' && !s.completeShown && s.celebrationTimer > 3.2) {
        s.completeShown = true;
        s.mode = 'complete';
        if (onComplete) onComplete();
      }
    } else if (s.mode === 'intro') {
      s.maskAngle += Math.sin(s.time * 0.35) * 0.00045;
      s.axisAngle -= Math.cos(s.time * 0.28) * 0.0004;
    }
  }

  function drawFloodedMirrorTerrace(ctx, s, layout) {
    const { w, h, cx, cy, R } = layout;
    const t = s.time;
    const bothLocked = s.maskLocked && s.axisLocked;

    // Deep serene post-storm flooded sanctuary water gradient
    const bg = ctx.createRadialGradient(cx, cy, R * 0.18, cx, cy, Math.max(w, h) * 0.78);
    if (bothLocked) {
      bg.addColorStop(0, '#1e4d62');
      bg.addColorStop(0.38, '#133447');
      bg.addColorStop(0.75, '#0b1e2a');
      bg.addColorStop(1, '#061118');
    } else {
      bg.addColorStop(0, '#16394a');
      bg.addColorStop(0.45, '#0f2733');
      bg.addColorStop(1, '#07141b');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Soft underwater caustic shimmer across the flooded stone terrace
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    s.props.caustics.forEach((c) => {
      const px = (c.x + Math.sin(t * c.speed + c.phase) * 0.03) * w;
      const py = (c.y + Math.cos(t * c.speed * 0.8 + c.phase) * 0.03) * h;
      const cg = ctx.createRadialGradient(px, py, 2, px, py, c.r);
      const a = bothLocked ? 0.08 : 0.04;
      cg.addColorStop(0, `rgba(116, 214, 240, ${a})`);
      cg.addColorStop(1, 'rgba(60, 140, 175, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(px, py, c.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    // Subtle flooded stone terrace slab borders framing the circular sanctuary basin
    ctx.strokeStyle = 'rgba(130, 186, 206, 0.16)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.14, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(212, 166, 87, 0.16)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.24, 0, Math.PI * 2);
    ctx.stroke();

    // Reflected clearing stars across the calm water mirror
    s.props.skyStars.forEach((st) => {
      const sx = st.x * w;
      const sy = st.y * h;
      if (Math.hypot(sx - cx, sy - cy) < R * 1.06) return;
      const tw = 0.5 + 0.5 * Math.sin(t * st.speed + st.phase);
      ctx.fillStyle = `rgba(214, 240, 255, ${st.alpha * tw})`;
      ctx.beginPath();
      ctx.arc(sx, sy, st.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Floating warm temple terrace lanterns on opposite edges
    layout.lanternPositions.forEach((lp, i) => {
      const flick = 0.94 + 0.06 * Math.sin(t * 7.8 + i * 2.1);
      const lg = ctx.createRadialGradient(lp.x, lp.y, 2, lp.x, lp.y, 76 * flick);
      lg.addColorStop(0, 'rgba(255, 224, 152, 0.72)');
      lg.addColorStop(0.28, 'rgba(232, 164, 72, 0.25)');
      lg.addColorStop(1, 'rgba(180, 112, 42, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lp.x, lp.y, 76 * flick, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#d6aa5c';
      ctx.beginPath();
      ctx.arc(lp.x, lp.y, 6.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff5d6';
      ctx.beginPath();
      ctx.arc(lp.x, lp.y, 3.0 * flick, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // Draw the glowing underwater Cygnus celestial lines & 7 stars BEFORE the perforated bronze mask!
  function drawUnderwaterCygnus(ctx, s, layout) {
    const { cx, cy, R } = layout;
    const t = s.time;
    const bothLocked = s.maskLocked && s.axisLocked;
    const mErr = Math.abs(MP.normalizeAngle(s.maskAngle));
    const prox = bothLocked ? 1.0 : MP.clamp(1 - mErr / (Math.PI * 0.28), 0, 1);
    const pulse = 0.85 + 0.15 * Math.sin(t * 2.8);

    ctx.save();
    ctx.translate(cx, cy);

    // Subtle glowing turquoise-gold underwater halo pool behind the entire constellation
    const subGlow = ctx.createRadialGradient(0, -R * 0.06, R * 0.04, 0, 0, R * 0.98);
    subGlow.addColorStop(0, `rgba(118, 224, 255, ${(0.24 + prox * 0.28 + (bothLocked ? 0.22 : 0)) * pulse})`);
    subGlow.addColorStop(0.55, `rgba(62, 162, 206, ${0.14 + prox * 0.14})`);
    subGlow.addColorStop(1, 'rgba(18, 56, 78, 0)');
    ctx.fillStyle = subGlow;
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.98, 0, Math.PI * 2);
    ctx.fill();

    // Fine submerged concentric planisphere rings glowing beneath the water
    ctx.strokeStyle = `rgba(148, 228, 252, ${0.18 + prox * 0.2 + s.hintPulse * 0.25})`;
    ctx.lineWidth = 1.2;
    [0.36, 0.66, 0.92].forEach((rr) => {
      ctx.beginPath();
      ctx.arc(0, 0, R * rr, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Glowing underwater CYGNUS celestial lines (shine straight UP through the mask slits!)
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    CYGNUS_EDGES.forEach(([a, b], idx) => {
      const sa = CYGNUS_STARS[a];
      const sb = CYGNUS_STARS[b];
      const ax = sa.x * R;
      const ay = sa.y * R;
      const bx = sb.x * R;
      const by = sb.y * R;

      // Wide underwater bioluminescent bloom line
      const bloom = ctx.createLinearGradient(ax, ay, bx, by);
      bloom.addColorStop(0, sa.id === 'albireo' ? 'rgba(255, 206, 122, 0.72)' : 'rgba(128, 232, 255, 0.72)');
      bloom.addColorStop(1, sb.id === 'albireo' ? 'rgba(255, 206, 122, 0.72)' : 'rgba(128, 232, 255, 0.72)');
      ctx.strokeStyle = bloom;
      ctx.lineWidth = (bothLocked ? 14 : 9.5 + prox * 4) * pulse;
      ctx.globalAlpha = 0.26 + prox * 0.28 + (bothLocked ? 0.24 : 0);
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();

      // Crisp incandescent core celestial line
      ctx.globalAlpha = 0.72 + prox * 0.26;
      ctx.strokeStyle = idx === 1 ? '#ffe8b4' : '#d6f7ff';
      ctx.lineWidth = bothLocked ? 3.4 : 2.2 + prox * 1.1;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();
    });

    // The 7 submerged luminous Cygnus stars
    CYGNUS_STARS.forEach((st, idx) => {
      const sx = st.x * R;
      const sy = st.y * R;
      const sh = 0.9 + 0.14 * Math.sin(t * (2.6 + idx * 0.4) + idx);
      const hr = (st.size * 5.2 + prox * 10 + (bothLocked ? 12 : 0)) * sh;
      const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, hr);
      sg.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
      sg.addColorStop(0.24, st.glow);
      sg.addColorStop(1, 'rgba(60, 160, 210, 0)');
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(sx, sy, hr, 0, Math.PI * 2);
      ctx.fill();

      // Crisp star pinpoint
      ctx.globalAlpha = 1;
      ctx.fillStyle = st.tint;
      ctx.beginPath();
      ctx.arc(sx, sy, st.size * (bothLocked ? 1.05 : 0.85), 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();
    ctx.restore();
  }

  // Draw the authentic PERFORATED BRONZE MASK using an offscreen cutout buffer so underwater
  // cyan-gold celestial lines genuinely shine UP through the rotating slits and star pinholes!
  function drawPerforatedBronzeMask(ctx, s, layout) {
    const { cx, cy, R } = layout;
    const bothLocked = s.maskLocked && s.axisLocked;
    const maskPad = R * 1.08;
    const bufSize = maskPad * 2;

    if (!ensureMaskBuffer(s, bufSize)) return;
    const mctx = s.maskCtx;
    const mc = s.maskCanvas.width * 0.5;
    const sc = s.maskCanvas.width / bufSize;

    mctx.save();
    mctx.clearRect(0, 0, s.maskCanvas.width, s.maskCanvas.height);
    mctx.translate(mc, mc);
    mctx.scale(sc, sc);
    mctx.rotate(s.maskAngle);

    // 1. Solid oxidized-bronze circular plate submerged slightly at the waterline
    const plateGrad = mctx.createRadialGradient(-R * 0.28, -R * 0.3, R * 0.08, 0, 0, R * 1.02);
    plateGrad.addColorStop(0, bothLocked ? '#8c6932' : '#5e4621');
    plateGrad.addColorStop(0.55, bothLocked ? '#604620' : '#3d2e17');
    plateGrad.addColorStop(0.88, '#282014');
    plateGrad.addColorStop(1, '#1a150e');
    mctx.fillStyle = plateGrad;
    mctx.beginPath();
    mctx.arc(0, 0, R, 0, Math.PI * 2);
    mctx.fill();

    // Subtle hammered bronze patina grain rings
    mctx.strokeStyle = 'rgba(242, 206, 134, 0.14)';
    mctx.lineWidth = 1.2;
    [0.24, 0.48, 0.72, 0.94, 0.99].forEach((rr) => {
      mctx.beginPath();
      mctx.arc(0, 0, R * rr, 0, Math.PI * 2);
      mctx.stroke();
    });

    // 2. PUNCH REAL PERFORATIONS (slits + star pinholes + ornamental filigree holes)
    mctx.globalCompositeOperation = 'destination-out';
    mctx.lineCap = 'round';

    // Narrow carved celestial slit channels along Cygnus's spine & sweeping wings!
    CYGNUS_EDGES.forEach(([a, b]) => {
      const sa = CYGNUS_STARS[a];
      const sb = CYGNUS_STARS[b];
      mctx.lineWidth = Math.max(5.5, R * 0.036);
      mctx.beginPath();
      mctx.moveTo(sa.x * R, sa.y * R);
      mctx.lineTo(sb.x * R, sb.y * R);
      mctx.stroke();
    });

    // Larger circular starlight apertures at each of Cygnus's 7 star positions
    CYGNUS_STARS.forEach((st) => {
      const rr = Math.max(10, R * (0.048 + st.size * 0.004));
      mctx.beginPath();
      mctx.arc(st.x * R, st.y * R, rr, 0, Math.PI * 2);
      mctx.fill();
    });

    // Decorative filigree perforations letting shimmering blue water peek through the bronze rim
    s.props.filigree.forEach((f) => {
      const fx = Math.cos(f.a) * R * f.r;
      const fy = Math.sin(f.a) * R * f.r;
      mctx.beginPath();
      mctx.arc(fx, fy, R * f.size, 0, Math.PI * 2);
      mctx.fill();
    });

    mctx.globalCompositeOperation = 'source-over';

    // 3. Burnished golden bevel strokes rimming every pierced Cygnus slit & pinhole
    mctx.strokeStyle = bothLocked
      ? 'rgba(232, 248, 255, 0.92)'
      : 'rgba(218, 178, 102, 0.62)';
    mctx.lineWidth = bothLocked ? 2.2 : 1.4;
    CYGNUS_STARS.forEach((st) => {
      const rr = Math.max(10, R * (0.048 + st.size * 0.004)) + 1.5;
      mctx.beginPath();
      mctx.arc(st.x * R, st.y * R, rr, 0, Math.PI * 2);
      mctx.stroke();
    });

    // North index notch etched at top of perforated bronze mask
    mctx.fillStyle = s.maskLocked ? '#c8f2ff' : '#f6d486';
    mctx.beginPath();
    mctx.moveTo(0, -R * 0.985);
    mctx.lineTo(-R * 0.032, -R * 0.925);
    mctx.lineTo(R * 0.032, -R * 0.925);
    mctx.closePath();
    mctx.fill();

    // Outer beveled bronze rim
    const rimHover = (s.hoverRing === 'mask' ? 0.55 : 0) + (s.dragRing === 'mask' ? 0.9 : 0);
    mctx.strokeStyle = rimHover > 0.1
      ? `rgba(255, 240, 192, ${0.5 + rimHover * 0.48})`
      : 'rgba(222, 180, 100, 0.68)';
    mctx.lineWidth = rimHover > 0.1 ? 3.5 : 2.2;
    mctx.beginPath();
    mctx.arc(0, 0, R - 1.5, 0, Math.PI * 2);
    mctx.stroke();

    mctx.restore();

    // Composite the perforated bronze mask cleanly over the glowing underwater Cygnus lines!
    ctx.drawImage(s.maskCanvas, cx - maskPad, cy - maskPad, bufSize, bufSize);

    // Fixed stone north chevron marker above the mask rim
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = bothLocked ? '#ccf4ff' : '#f2cf84';
    ctx.beginPath();
    ctx.moveTo(0, -R * 1.03);
    ctx.lineTo(-9, -R * 1.11);
    ctx.lineTo(9, -R * 1.11);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawInnerAxisRing(ctx, s, layout) {
    const { cx, cy, R } = layout;
    const innerR = R * 0.24;
    const outerR = R * 0.305;
    const hover = (s.hoverRing === 'axis' ? 0.55 : 0) + (s.dragRing === 'axis' ? 0.95 : 0);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(s.axisAngle);

    // Slim gilded bronze celestial-axis collar
    const g = ctx.createLinearGradient(-outerR, -outerR, outerR, outerR);
    g.addColorStop(0, s.axisLocked ? '#dff6ff' : '#f2cf84');
    g.addColorStop(0.5, '#b68638');
    g.addColorStop(1, '#5d4018');

    ctx.beginPath();
    ctx.arc(0, 0, outerR, 0, Math.PI * 2);
    ctx.arc(0, 0, innerR, 0, Math.PI * 2, true);
    ctx.fillStyle = g;
    ctx.fill();

    ctx.strokeStyle = hover > 0.1 ? '#fff2cc' : (s.axisLocked ? '#d4f6ff' : 'rgba(42, 26, 8, 0.8)');
    ctx.lineWidth = hover > 0.1 ? 2.4 : 1.3;
    ctx.beginPath();
    ctx.arc(0, 0, outerR, 0, Math.PI * 2);
    ctx.stroke();

    // Twin delicate axial pointers along Deneb (north) ↔ Albireo (south)
    ctx.strokeStyle = s.axisLocked ? '#d6f7ff' : '#f5d488';
    ctx.lineWidth = s.axisLocked ? 2.8 : 2.0;
    ctx.beginPath();
    ctx.moveTo(0, -R * 0.78);
    ctx.lineTo(0, -outerR);
    ctx.moveTo(0, outerR);
    ctx.lineTo(0, R * 0.76);
    ctx.stroke();

    // Tiny pale-blue Deneb tail diamond (north)
    ctx.fillStyle = '#dcf4ff';
    ctx.beginPath();
    ctx.moveTo(0, -R * 0.82);
    ctx.lineTo(7, -R * 0.75);
    ctx.lineTo(0, -R * 0.68);
    ctx.lineTo(-7, -R * 0.75);
    ctx.closePath();
    ctx.fill();

    // Tiny warm-gold Albireo beak jewel (south)
    ctx.fillStyle = '#ffd686';
    ctx.beginPath();
    ctx.arc(0, R * 0.75, 6.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawOverlayEffects(ctx, s, layout) {
    const { w, h, cx, cy, R } = layout;
    const t = s.time;
    const bothLocked = s.maskLocked && s.axisLocked;

    // Gentle expanding ripples resting ON TOP of the water & bronze mask
    s.ripples.forEach((rp) => {
      const life = rp.age / rp.life;
      ctx.strokeStyle = `rgba(196, 236, 250, ${(1 - life) * (1 - life) * rp.alpha})`;
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Optional hint pulse showing target Cygnus cross axis
    if (!bothLocked && s.hintPulse > 0.04) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.setLineDash([5, 6]);
      ctx.strokeStyle = `rgba(182, 238, 255, ${s.hintPulse * 0.65})`;
      ctx.lineWidth = 1.6;
      CYGNUS_EDGES.forEach(([a, b]) => {
        const sa = CYGNUS_STARS[a];
        const sb = CYGNUS_STARS[b];
        ctx.beginPath();
        ctx.moveTo(sa.x * R, sa.y * R);
        ctx.lineTo(sb.x * R, sb.y * R);
        ctx.stroke();
      });
      ctx.restore();
    }

    // Luminous swan-alignment ripple burst & celestial wing shimmer on lock!
    if (bothLocked) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const ringT = s.celebrationTimer % 4.5;
      const k = ringT / 4.5;
      ctx.strokeStyle = `rgba(180, 238, 255, ${(1 - k) * 0.45})`;
      ctx.lineWidth = 2.6 * (1 - k * 0.5);
      ctx.beginPath();
      ctx.arc(cx, cy, R * (0.28 + k * 1.45), 0, Math.PI * 2);
      ctx.stroke();

      // Delicate soaring swan arc shimmering above the locked mask
      const glow = 0.55 + 0.35 * Math.sin(t * 2.4);
      ctx.strokeStyle = `rgba(218, 246, 255, ${0.42 * glow})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cx - R * 0.68, cy - R * 0.32);
      ctx.quadraticCurveTo(cx - R * 0.28, cy - R * 0.26, cx, cy - R * 0.06);
      ctx.quadraticCurveTo(cx + R * 0.28, cy - R * 0.24, cx + R * 0.68, cy - R * 0.26);
      ctx.stroke();
      ctx.restore();
    }

    // Light post-storm clearing rain wisps
    ctx.save();
    ctx.lineWidth = 1;
    const rainAlphaMul = bothLocked ? 0.45 : 1.0;
    s.props.rain.forEach((d) => {
      const px = ((d.x + t * d.speed * 0.14) % 1.1 - 0.05) * w;
      const py = ((d.y + t * d.speed) % 1.1 - 0.05) * h;
      ctx.strokeStyle = `rgba(202, 236, 250, ${d.alpha * rainAlphaMul})`;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + d.len * 0.18, py + d.len);
      ctx.stroke();
    });
    ctx.restore();
  }

  function renderPhase4(ctx, s, layout) {
    drawFloodedMirrorTerrace(ctx, s, layout);
    drawUnderwaterCygnus(ctx, s, layout);
    drawPerforatedBronzeMask(ctx, s, layout);
    drawInnerAxisRing(ctx, s, layout);
    drawOverlayEffects(ctx, s, layout);

    const vig = ctx.createRadialGradient(
      layout.cx, layout.cy, layout.R * 0.9,
      layout.cx, layout.cy, Math.max(layout.w, layout.h) * 0.78
    );
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(4, 10, 14, 0.48)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, layout.w, layout.h);
  }

  function hitTestRing(s, layout, x, y) {
    const dist = Math.hypot(x - layout.cx, y - layout.cy);
    const R = layout.R;
    if (!s.axisLocked && dist >= R * 0.16 && dist <= R * 0.36) return 'axis';
    if (!s.maskLocked && dist > R * 0.36 && dist <= R * 1.08) return 'mask';
    if (s.maskLocked && !s.axisLocked && dist <= R * 1.04) return 'axis';
    return null;
  }

  MP.Phase4 = {
    CYGNUS_STARS,
    CYGNUS_EDGES,
    createState: createPhase4State,
    scramble: scramblePhase4,
    computeLayout,
    step: stepPhase4,
    render: renderPhase4,
    hitTestRing,
  };
})(window);
