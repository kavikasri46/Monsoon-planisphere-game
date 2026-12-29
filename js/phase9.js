(function (global) {
  const MP = (global.MP = global.MP || {});

  const SYNC_SNAP_RAD = (4.5 * Math.PI) / 180;
  const SYNC_MAGNET_RAD = (12.0 * Math.PI) / 180;

  // Authentic ORION (The Great Hunter) star coordinates centered relative to the twin overlapping lens!
  // Normalized to layout half-span R.
  const ORION_STARS = [
    { id: 'betelgeuse', name: 'Betelgeuse', x: -0.34, y: -0.52, size: 5.4, tint: '#ffbc82', glow: '#ff8a48', ring: 'left' },
    { id: 'bellatrix',  name: 'Bellatrix',  x:  0.28, y: -0.46, size: 4.2, tint: '#d4ecff', glow: '#82d0ff', ring: 'right' },
    { id: 'mintaka',    name: 'Mintaka',    x: -0.14, y: -0.02, size: 3.9, tint: '#dff4ff', glow: '#9ee8ff', ring: 'left' },
    { id: 'alnilam',    name: 'Alnilam',    x:  0.00, y:  0.02, size: 4.5, tint: '#f2fbff', glow: '#b8f0ff', ring: 'both' },
    { id: 'alnitak',    name: 'Alnitak',    x:  0.14, y:  0.06, size: 4.2, tint: '#dceeff', glow: '#96dcff', ring: 'right' },
    { id: 'saiph',      name: 'Saiph',      x: -0.26, y:  0.54, size: 3.8, tint: '#d4ecff', glow: '#82d0ff', ring: 'left' },
    { id: 'rigel',      name: 'Rigel',      x:  0.34, y:  0.52, size: 5.3, tint: '#e4f6ff', glow: '#7ed4ff', ring: 'right' },
    { id: 'meissa',     name: 'Meissa',     x: -0.03, y: -0.72, size: 3.1, tint: '#e8f4ff', glow: '#98d6ff', ring: 'both' },
  ];

  // Constellation edges (Orion's shoulders, belt, knees & head)
  const ORION_EDGES = [
    [0, 1], // Betelgeuse → Bellatrix (shoulders)
    [0, 7], [7, 1], // head triangle (Meissa)
    [0, 2], // Betelgeuse → Mintaka
    [1, 4], // Bellatrix → Alnitak
    [2, 3], [3, 4], // Orion's Belt!
    [2, 5], // Mintaka → Saiph
    [4, 6], // Alnitak → Rigel
    [5, 6], // Saiph → Rigel
  ];

  function createPhase9State(seed = 99017) {
    const rand = MP.seededRandom(seed);

    const skyStars = [];
    for (let i = 0; i < 120; i++) {
      skyStars.push({
        x: rand(),
        y: rand(),
        r: 0.5 + rand() * 1.4,
        alpha: 0.16 + rand() * 0.55,
        speed: 0.9 + rand() * 2.2,
        phase: rand() * Math.PI * 2,
      });
    }

    const rain = [];
    for (let i = 0; i < 64; i++) {
      rain.push({
        x: rand(),
        y: rand(),
        speed: 0.48 + rand() * 0.34,
        len: 13 + rand() * 16,
        alpha: 0.05 + rand() * 0.1,
      });
    }

    return {
      mode: 'intro', // 'intro' | 'playing' | 'opening' | 'complete'
      time: 0,
      playElapsed: 0,
      angleL: 0,
      angleR: 0,
      velL: 0,
      velR: 0,
      dragL: false,
      dragR: false,
      dragLastL: 0,
      dragLastR: 0,
      hoverRing: null, // 'L' | 'R' | null
      lastTickL: 0,
      lastTickR: 0,
      syncTimer: 0,
      hintPulse: 0,
      celebrationTimer: 0,
      completeShown: false,
      ripples: [],
      rippleTimer: 0,
      props: { skyStars, rain },
    };
  }

  function scramblePhase9(s) {
    const sL = Math.random() < 0.5 ? 1 : -1;
    const sR = Math.random() < 0.5 ? 1 : -1;
    s.angleL = sL * (((56 + Math.random() * 78) * Math.PI) / 180);
    s.angleR = sR * (((56 + Math.random() * 78) * Math.PI) / 180);
    s.velL = 0;
    s.velR = 0;
    s.dragL = false;
    s.dragR = false;
    s.hoverRing = null;
    s.playElapsed = 0;
    s.syncTimer = 0;
    s.hintPulse = 0;
    s.celebrationTimer = 0;
    s.completeShown = false;
    s.lastTickL = Math.round(s.angleL / ((12 * Math.PI) / 180));
    s.lastTickR = Math.round(s.angleR / ((12 * Math.PI) / 180));
  }

  function computeLayout(w, h) {
    const cx = w * 0.5;
    const cy = h * 0.50;
    const R = MP.clamp(Math.min(w, h) * 0.30, 118, 224);
    const sep = R * 0.44; // Venn overlap spacing so the central lens cleanly frames Orion's Belt!
    const left = { x: cx - sep, y: cy, r: R * 0.88 };
    const right = { x: cx + sep, y: cy, r: R * 0.88 };
    return { w, h, cx, cy, R, sep, left, right };
  }

  function stepPhase9(s, dt, layout, audio, keysDown, onComplete) {
    s.time += dt;
    if (s.hintPulse > 0) s.hintPulse = Math.max(0, s.hintPulse - dt * 0.25);

    // Gentle expanding ripples across the dark starlit terrace mirror
    s.rippleTimer -= dt;
    if (s.rippleTimer <= 0) {
      s.rippleTimer = 0.26 + Math.random() * 0.38;
      if (s.ripples.length > 26) s.ripples.shift();
      s.ripples.push({
        x: 30 + Math.random() * (layout.w - 60),
        y: 30 + Math.random() * (layout.h - 60),
        r: 2, maxR: 22 + Math.random() * 38,
        age: 0, life: 1.5 + Math.random() * 1.0, alpha: 0.22,
      });
    }
    for (let i = s.ripples.length - 1; i >= 0; i--) {
      const rp = s.ripples[i];
      rp.age += dt;
      const p = rp.age / rp.life;
      rp.r = MP.lerp(2, rp.maxR, 1 - Math.pow(1 - p, 2));
      if (rp.age >= rp.life) s.ripples.splice(i, 1);
    }

    if (s.mode === 'playing') {
      s.playElapsed += dt;
      audio.setRainIntensity(0.24, 2400);
      audio.setSluiceFlow(0);

      // Simultaneous dual-ring keyboard control:
      // A/D drives LEFT bronze wheel; ArrowLeft/ArrowRight drives RIGHT bronze wheel!
      let dirL = 0, dirR = 0;
      if (keysDown.has('a')) dirL -= 1;
      if (keysDown.has('d')) dirL += 1;
      if (keysDown.has('arrowleft')) dirR -= 1;
      if (keysDown.has('arrowright')) dirR += 1;

      if (dirL !== 0) s.velL += dirL * 2.8 * dt;
      if (dirR !== 0) s.velR += dirR * 2.8 * dt;

      const damp = Math.exp(-5.0 * dt);
      if (!s.dragL) {
        s.angleL += s.velL * dt;
        s.velL *= damp;
        if (Math.abs(s.velL) < 0.002) s.velL = 0;
      }
      if (!s.dragR) {
        s.angleR += s.velR * dt;
        s.velR *= damp;
        if (Math.abs(s.velR) < 0.002) s.velR = 0;
      }

      const tL = Math.round(s.angleL / ((12 * Math.PI) / 180));
      const tR = Math.round(s.angleR / ((12 * Math.PI) / 180));
      if (tL !== s.lastTickL) { s.lastTickL = tL; audio.playBrassTick(Math.abs(s.velL) * 0.5, false); }
      if (tR !== s.lastTickR) { s.lastTickR = tR; audio.playBrassTick(Math.abs(s.velR) * 0.5, true); }

      const errL = MP.normalizeAngle(s.angleL);
      const errR = MP.normalizeAngle(s.angleR);

      // Gentle magnetic detent pull helps solo mouse players hold one ring while syncing the other!
      if (!s.dragL && Math.abs(errL) < SYNC_MAGNET_RAD) s.angleL -= errL * Math.min(1, dt * 7.5);
      if (!s.dragR && Math.abs(errR) < SYNC_MAGNET_RAD) s.angleR -= errR * Math.min(1, dt * 7.5);

      const prox = MP.clamp(1 - (Math.abs(errL) + Math.abs(errR)) / (Math.PI * 0.45), 0, 1);
      audio.setProximityResonance(prox);

      if (Math.abs(errL) < SYNC_SNAP_RAD && Math.abs(errR) < SYNC_SNAP_RAD) {
        s.angleL = 0;
        s.angleR = 0;
        s.velL = 0;
        s.velR = 0;
        s.dragL = false;
        s.dragR = false;
        s.mode = 'opening';
        s.celebrationTimer = 0;
        audio.setProximityResonance(0);
        audio.playHunterChime();
      }
    } else if (s.mode === 'opening' || s.mode === 'complete') {
      s.celebrationTimer += dt;
      if (s.mode === 'opening' && !s.completeShown && s.celebrationTimer > 3.2) {
        s.completeShown = true;
        s.mode = 'complete';
        if (onComplete) onComplete();
      }
    } else if (s.mode === 'intro') {
      s.angleL += Math.sin(s.time * 0.4) * 0.0005;
      s.angleR -= Math.cos(s.time * 0.36) * 0.0005;
    }
  }

  function drawTwinWheel(ctx, obj, angle, hover, locked, label, t) {
    ctx.save();
    ctx.translate(obj.x, obj.y);

    // Subtle dark bezel glow behind each overlapping bronze planisphere ring
    const ringThick = obj.r * 0.14;
    const outerR = obj.r;
    const innerR = obj.r - ringThick;

    ctx.save();
    ctx.rotate(angle);

    const g = ctx.createRadialGradient(-outerR * 0.25, outerR * 0.25, innerR * 0.8, 0, 0, outerR);
    g.addColorStop(0, locked ? '#f0cf80' : '#be8f42');
    g.addColorStop(0.55, locked ? '#c89b4b' : '#7c5924');
    g.addColorStop(1, '#3d2a0f');

    ctx.beginPath();
    ctx.arc(0, 0, outerR, 0, Math.PI * 2);
    ctx.arc(0, 0, innerR, 0, Math.PI * 2, true);
    ctx.fillStyle = g;
    ctx.fill();

    // Fine compass ticks etched around each bronze planisphere ring
    for (let deg = 0; deg < 360; deg += 10) {
      const a = (deg * Math.PI) / 180;
      const major = deg % 45 === 0;
      const r0 = innerR + (major ? 2 : 5);
      const r1 = outerR - 2;
      ctx.strokeStyle = deg === 0
        ? (locked ? '#e4faff' : '#fff0c4')
        : (major ? 'rgba(42, 26, 8, 0.85)' : 'rgba(54, 34, 12, 0.45)');
      ctx.lineWidth = deg === 0 ? 3 : (major ? 1.8 : 1);
      ctx.beginPath();
      ctx.moveTo(Math.sin(a) * r0, -Math.cos(a) * r0);
      ctx.lineTo(Math.sin(a) * r1, -Math.cos(a) * r1);
      ctx.stroke();
    }

    // Bright north zero-index jewel
    ctx.fillStyle = locked ? '#d4f8ff' : '#ffeaa8';
    ctx.beginPath();
    ctx.arc(0, -(outerR + innerR) * 0.5, 5.2, 0, Math.PI * 2);
    ctx.fill();

    // Outer & inner beveled strokes
    ctx.strokeStyle = hover ? '#fff4d4' : (locked ? '#d4f6ff' : 'rgba(242, 207, 132, 0.58)');
    ctx.lineWidth = hover ? 2.8 : 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, outerR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, innerR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();

    // Fixed north target diamond outside each bronze ring
    ctx.fillStyle = locked ? '#d6f8ff' : `rgba(246, 214, 144, ${0.55 + 0.3 * Math.sin(t * 3)})`;
    ctx.beginPath();
    ctx.moveTo(0, -outerR - 6);
    ctx.lineTo(-6, -outerR - 15);
    ctx.lineTo(6, -outerR - 15);
    ctx.closePath();
    ctx.fill();

    // Label below each overlapping wheel
    ctx.font = '600 9.5px "Cinzel", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = locked ? '#ccf6ff' : '#e6d4ae';
    ctx.fillText(label, 0, outerR + 12);

    ctx.restore();
  }

  function renderPhase9(ctx, s, layout) {
    const { w, h, cx, cy, R, left, right } = layout;
    const t = s.time;
    const done = s.mode === 'opening' || s.mode === 'complete';
    const errL = Math.abs(MP.normalizeAngle(s.angleL));
    const errR = Math.abs(MP.normalizeAngle(s.angleR));
    const lockL = errL < SYNC_SNAP_RAD;
    const lockR = errR < SYNC_SNAP_RAD;
    const prox = done ? 1.0 : MP.clamp(1 - (errL + errR) / (Math.PI * 0.45), 0, 1);

    // Rich deep indigo-teal monsoon mirror night
    const bg = ctx.createRadialGradient(cx, cy, R * 0.15, cx, cy, Math.max(w, h) * 0.8);
    bg.addColorStop(0, done ? '#203b54' : '#16293a');
    bg.addColorStop(0.5, '#0e1d2a');
    bg.addColorStop(1, '#060e16');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Ambient reflected stars
    s.props.skyStars.forEach((st) => {
      const tw = 0.5 + 0.5 * Math.sin(t * st.speed + st.phase);
      ctx.fillStyle = `rgba(216, 238, 255, ${st.alpha * tw})`;
      ctx.beginPath();
      ctx.arc(st.x * w, st.y * h, st.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Subtle rain ripples on the flooded mirror beneath the overlapping wheels
    s.ripples.forEach((rp) => {
      const life = rp.age / rp.life;
      ctx.strokeStyle = `rgba(186, 228, 248, ${(1 - life) * (1 - life) * rp.alpha})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Glowing overlapping Venn lens intersection (framing Orion's Belt!)
    ctx.save();
    ctx.beginPath();
    ctx.arc(left.x, left.y, left.r, 0, Math.PI * 2);
    ctx.clip();
    ctx.beginPath();
    ctx.arc(right.x, right.y, right.r, 0, Math.PI * 2);
    ctx.fillStyle = done
      ? 'rgba(130, 224, 255, 0.20)'
      : `rgba(104, 188, 232, ${0.06 + prox * 0.14})`;
    ctx.fill();
    ctx.restore();

    // Draw the two overlapping bronze planisphere rings
    drawTwinWheel(ctx, left, s.angleL, s.hoverRing === 'L' || s.dragL, lockL || done, 'WEST RING · A / D', t);
    drawTwinWheel(ctx, right, s.angleR, s.hoverRing === 'R' || s.dragR, lockR || done, 'EAST RING · ← / →', t);

    // Subtle Orion constellation target template & glowing star lines
    ctx.save();
    ctx.translate(cx, cy);
    const scaleR = R * 0.88;

    // Reference edges (brighter as both rings align or when hinted!)
    const lineA = done ? 0.92 : (0.14 + prox * 0.45 + s.hintPulse * 0.45);
    ctx.strokeStyle = done ? '#e4f8ff' : `rgba(182, 228, 255, ${lineA})`;
    ctx.lineWidth = done ? 2.8 : 1.6;
    if (!done) ctx.setLineDash([5, 6]);
    ORION_EDGES.forEach(([a, b]) => {
      const sa = ORION_STARS[a];
      const sb = ORION_STARS[b];
      ctx.beginPath();
      ctx.moveTo(sa.x * scaleR, sa.y * scaleR);
      ctx.lineTo(sb.x * scaleR, sb.y * scaleR);
      ctx.stroke();
    });
    ctx.setLineDash([]);

    // Draw Orion's Great Hunter stars — each ring's stars softly shift until its wheel locks to 0°!
    ORION_STARS.forEach((st, idx) => {
      const ang = st.ring === 'left' ? s.angleL : (st.ring === 'right' ? s.angleR : (s.angleL + s.angleR) * 0.5);
      const sx = st.x * scaleR;
      const sy = st.y * scaleR;
      // Rotate live star around its assigned ring center!
      const pivotX = st.ring === 'left' ? -layout.sep : (st.ring === 'right' ? layout.sep : 0);
      const dx = sx - pivotX;
      const dy = sy;
      const rx = pivotX + dx * Math.cos(ang) - dy * Math.sin(ang);
      const ry = dx * Math.sin(ang) + dy * Math.cos(ang);

      // Subtle empty target socket outline
      ctx.strokeStyle = done ? 'rgba(255, 244, 210, 0.7)' : 'rgba(186, 228, 255, 0.34)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(sx, sy, 8, 0, Math.PI * 2);
      ctx.stroke();

      // Glowing live Hunter star
      const hr = st.size * (done ? 5.6 : 4.2) * (0.9 + 0.1 * Math.sin(t * 2.5 + idx));
      const sg = ctx.createRadialGradient(rx, ry, 0, rx, ry, hr);
      sg.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
      sg.addColorStop(0.28, st.glow);
      sg.addColorStop(1, 'rgba(60, 140, 200, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(rx, ry, hr, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = st.tint;
      ctx.beginPath();
      ctx.arc(rx, ry, st.size * 0.85, 0, Math.PI * 2);
      ctx.fill();
    });

    // Subtle fiery Orion Nebula glow right below the three-star Belt when aligned!
    if (done || prox > 0.55) {
      const ng = ctx.createRadialGradient(0, scaleR * 0.24, 2, 0, scaleR * 0.24, scaleR * 0.22);
      ng.addColorStop(0, `rgba(255, 168, 206, ${done ? 0.36 : (prox - 0.55) * 0.45})`);
      ng.addColorStop(1, 'rgba(180, 110, 200, 0)');
      ctx.fillStyle = ng;
      ctx.beginPath();
      ctx.arc(0, scaleR * 0.24, scaleR * 0.22, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Soft light night rain
    ctx.save();
    ctx.lineWidth = 1;
    s.props.rain.forEach((d) => {
      const px = ((d.x + t * d.speed * 0.16) % 1.1 - 0.05) * w;
      const py = ((d.y + t * d.speed) % 1.1 - 0.05) * h;
      ctx.strokeStyle = `rgba(202, 232, 252, ${d.alpha})`;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + d.len * 0.18, py + d.len);
      ctx.stroke();
    });
    ctx.restore();
  }

  function hitTest(layout, x, y) {
    const dL = Math.hypot(x - layout.left.x, y - layout.left.y);
    const dR = Math.hypot(x - layout.right.x, y - layout.right.y);
    const nearL = dL >= layout.left.r * 0.65 && dL <= layout.left.r * 1.12;
    const nearR = dR >= layout.right.r * 0.65 && dR <= layout.right.r * 1.12;
    if (nearL && nearR) return dL < dR ? 'L' : 'R';
    if (nearL) return 'L';
    if (nearR) return 'R';
    if (x < layout.cx && dL < layout.left.r) return 'L';
    if (x >= layout.cx && dR < layout.right.r) return 'R';
    return null;
  }

  MP.Phase9 = {
    ORION_STARS,
    ORION_EDGES,
    createState: createPhase9State,
    scramble: scramblePhase9,
    computeLayout,
    step: stepPhase9,
    render: renderPhase9,
    hitTest,
  };
})(window);
