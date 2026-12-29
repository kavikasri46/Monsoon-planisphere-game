(function (global) {
  const MP = (global.MP = global.MP || {});

  const SNAP_RAD = (4.8 * Math.PI) / 180;
  const MAGNET_RAD = (10.5 * Math.PI) / 180;

  function createPhase12State(seed = 12089) {
    const rand = MP.seededRandom(seed);
    const rain = [];
    for (let i = 0; i < 84; i++) {
      rain.push({ x: rand(), y: rand(), speed: 0.6 + rand() * 0.4, len: 14 + rand() * 16, alpha: 0.06 + rand() * 0.11 });
    }
    const stars = [];
    for (let i = 0; i < 72; i++) {
      stars.push({ x: rand(), y: rand(), r: 0.6 + rand() * 1.3, alpha: 0.18 + rand() * 0.48, phase: rand() * Math.PI * 2 });
    }
    return {
      mode: 'intro', // 'intro' | 'playing' | 'complete'
      time: 0,
      playElapsed: 0,
      angleC: 0, // central star wheel
      angleO: 0, // outer terrace ring
      pinionAngle: 0,
      velC: 0,
      velO: 0,
      activeRing: 'C', // 'C' | 'O'
      dragRing: null,
      hoverRing: null,
      dragLastAng: 0,
      lastTick: 0,
      completeShown: false,
      props: { rain, stars },
    };
  }

  function resetPhase12(s) {
    // Clean solvable offset: counter-rotating 2:-1 turns brings both cleanly to 0°!
    s.time = 0; s.playElapsed = 0;
    s.angleC = (72 * Math.PI) / 180;
    s.angleO = (54 * Math.PI) / 180;
    s.pinionAngle = 0; s.velC = 0; s.velO = 0;
    s.activeRing = 'C'; s.dragRing = null; s.hoverRing = null;
    s.lastTick = 0; s.completeShown = false;
  }

  function computeLayout(w, h) {
    const cx = w * 0.5, cy = h * 0.51;
    const R = MP.clamp(Math.min(w, h) * 0.34, 130, 250);
    return { w, h, cx, cy, R, outerR: R, outerInner: R * 0.77, midR: R * 0.50, pinionR: R * 0.13 };
  }

  // Planetary counter-rotation coupling:
  // turning C by +Δ spins O by -0.5Δ; turning O by +Δ spins C by -0.5Δ!
  function turnRing(s, which, delta) {
    if (which === 'C') {
      s.angleC += delta;
      s.angleO -= delta * 0.5;
      s.pinionAngle -= delta * 1.9;
    } else {
      s.angleO += delta;
      s.angleC -= delta * 0.5;
      s.pinionAngle += delta * 1.9;
    }
  }

  function stepPhase12(s, dt, layout, audio, keysDown, onComplete) {
    s.time += dt;
    if (s.mode === 'playing') {
      s.playElapsed += dt;
      audio.setRainIntensity(0.28, 2500);
      audio.setSluiceFlow(0);

      let dir = 0;
      if (keysDown.has('arrowleft') || keysDown.has('a')) dir -= 1;
      if (keysDown.has('arrowright') || keysDown.has('d')) dir += 1;
      if (dir !== 0) {
        if (s.activeRing === 'C') s.velC += dir * 2.5 * dt;
        else s.velO += dir * 2.5 * dt;
      }

      const damp = Math.exp(-5.4 * dt);
      if (s.dragRing !== 'C' && Math.abs(s.velC) > 0.002) { turnRing(s, 'C', s.velC * dt); s.velC *= damp; }
      else if (s.dragRing !== 'C') s.velC = 0;
      if (s.dragRing !== 'O' && Math.abs(s.velO) > 0.002) { turnRing(s, 'O', s.velO * dt); s.velO *= damp; }
      else if (s.dragRing !== 'O') s.velO = 0;

      const tk = Math.round((s.angleC - s.angleO) / 0.24);
      if (tk !== s.lastTick) { s.lastTick = tk; if (audio.playBrassTick) audio.playBrassTick(0.5, s.activeRing === 'O'); }

      const eC = MP.normalizeAngle(s.angleC), eO = MP.normalizeAngle(s.angleO);
      if (!s.dragRing) {
        if (Math.abs(eC) < MAGNET_RAD) s.angleC -= eC * Math.min(1, dt * 6);
        if (Math.abs(eO) < MAGNET_RAD) s.angleO -= eO * Math.min(1, dt * 6);
      }
      if (Math.abs(eC) < SNAP_RAD && Math.abs(eO) < SNAP_RAD) {
        s.angleC = 0; s.angleO = 0; s.velC = 0; s.velO = 0; s.dragRing = null;
        s.mode = 'complete';
        if (audio.playCascadeComplete) audio.playCascadeComplete();
        if (!s.completeShown && onComplete) { s.completeShown = true; onComplete(); }
      }
    } else if (s.mode === 'complete') {
      s.pinionAngle += dt * 0.45;
    } else if (s.mode === 'intro') {
      s.pinionAngle += dt * 0.25;
    }
  }

  function drawGearRing(ctx, x, y, rOut, rIn, teeth, angle, fill, stroke, hi) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
    ctx.fillStyle = fill; ctx.strokeStyle = hi ? '#fff2cc' : stroke; ctx.lineWidth = hi ? 2.6 : 1.6;
    ctx.beginPath();
    for (let i = 0; i < teeth * 2; i++) {
      const a = (i * Math.PI) / teeth;
      const rr = i % 2 === 0 ? rOut : rOut * 0.94;
      if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
      else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath();
    if (rIn > 0) ctx.arc(0, 0, rIn, 0, Math.PI * 2, true);
    ctx.fill(); ctx.stroke();

    // Bright north index diamond
    ctx.fillStyle = '#fff0be';
    ctx.beginPath(); ctx.moveTo(0, -rOut + 4); ctx.lineTo(-7, -(rOut + rIn) * 0.5 + 4); ctx.lineTo(7, -(rOut + rIn) * 0.5 + 4); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function renderPhase12(ctx, s, layout) {
    const { w, h, cx, cy, R, outerR, outerInner, midR, pinionR } = layout;
    const t = s.time, done = s.mode === 'complete';

    const bg = ctx.createRadialGradient(cx, cy, R * 0.1, cx, cy, Math.max(w, h) * 0.78);
    bg.addColorStop(0, done ? '#1e4b5c' : '#16313d'); bg.addColorStop(0.55, '#0e2029'); bg.addColorStop(1, '#071117');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

    s.props.stars.forEach((st) => {
      const tw = 0.5 + 0.5 * Math.sin(t * 2 + st.phase);
      ctx.fillStyle = `rgba(212, 238, 252, ${st.alpha * tw})`;
      ctx.beginPath(); ctx.arc(st.x * w, st.y * h, st.r, 0, Math.PI * 2); ctx.fill();
    });

    // Fixed north target marker chevron
    ctx.save(); ctx.translate(cx, cy);
    ctx.fillStyle = done ? '#c8f6ff' : '#f4cf84';
    ctx.beginPath(); ctx.moveTo(0, -outerR - 8); ctx.lineTo(-9, -outerR - 20); ctx.lineTo(9, -outerR - 20); ctx.closePath(); ctx.fill();
    ctx.restore();

    // Outer interlocking terrace cogwheel ring
    drawGearRing(ctx, cx, cy, outerR, outerInner, 28, s.angleO, done ? '#9c722c' : '#6a4c1d', 'rgba(218, 174, 96, 0.72)', s.hoverRing === 'O' || s.dragRing === 'O');

    // 4 meshed planetary bronze pinion cogwheels sitting between Outer & Central!
    const pOrbit = (outerInner + midR) * 0.5;
    for (let i = 0; i < 4; i++) {
      const pa = (i * Math.PI) / 2 + Math.PI / 4;
      const px = cx + Math.cos(pa) * pOrbit, py = cy + Math.sin(pa) * pOrbit;
      drawGearRing(ctx, px, py, pinionR, pinionR * 0.35, 10, s.pinionAngle, '#b88a3f', '#2f1f0c', false);
    }

    // Central interlocking star wheel
    drawGearRing(ctx, cx, cy, midR, midR * 0.42, 20, s.angleC, done ? '#c89b4b' : '#8d6628', done ? '#d8f8ff' : '#f2cf84', s.hoverRing === 'C' || s.dragRing === 'C');

    // Glowing star alignment cross inside the center hub
    ctx.save(); ctx.translate(cx, cy);
    ctx.strokeStyle = done ? '#dcf8ff' : `rgba(246, 214, 144, ${0.42 + 0.25 * Math.sin(t * 2.5)})`;
    ctx.lineWidth = done ? 2.6 : 1.5;
    ctx.beginPath(); ctx.moveTo(0, -midR * 0.38); ctx.lineTo(0, midR * 0.38); ctx.moveTo(-midR * 0.38, 0); ctx.lineTo(midR * 0.38, 0); ctx.stroke();
    ctx.fillStyle = done ? '#e4fbff' : '#ffd88c';
    ctx.beginPath(); ctx.arc(0, 0, midR * 0.14, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    ctx.lineWidth = 1;
    s.props.rain.forEach((d) => {
      const px = ((d.x + t * d.speed * 0.18) % 1.15 - 0.075) * w;
      const py = ((d.y + t * d.speed) % 1.15 - 0.075) * h;
      ctx.strokeStyle = `rgba(196, 232, 248, ${d.alpha})`;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + d.len * 0.18, py + d.len); ctx.stroke();
    });
  }

  function hitTest(layout, x, y) {
    const d = Math.hypot(x - layout.cx, y - layout.cy);
    if (d <= layout.midR * 1.06) return 'C';
    if (d >= layout.outerInner * 0.92 && d <= layout.outerR * 1.12) return 'O';
    return null;
  }

  MP.Phase12 = {
    createState: createPhase12State,
    reset: resetPhase12,
    computeLayout,
    turnRing,
    step: stepPhase12,
    render: renderPhase12,
    hitTest,
  };
})(window);
