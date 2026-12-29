(function (global) {
  const MP = (global.MP = global.MP || {});

  const MASK_ANGLES = [-Math.PI / 2, Math.PI / 6, (Math.PI * 5) / 6]; // 3 clockwork aperture positions
  const SYNC_TOL = 0.46; // radians

  function createPhase16State(seed = 16061) {
    const rand = MP.seededRandom(seed);
    const rain = [];
    for (let i = 0; i < 110; i++) {
      rain.push({ x: rand(), y: rand(), speed: 0.72 + rand() * 0.46, len: 16 + rand() * 18, alpha: 0.07 + rand() * 0.13 });
    }
    const moss = [];
    for (let i = 0; i < 28; i++) {
      moss.push({ a: rand() * Math.PI * 2, r: 0.56 + rand() * 0.36, s: 10 + rand() * 18 });
    }
    return {
      mode: 'intro', // 'intro' | 'playing' | 'complete'
      time: 0,
      playElapsed: 0,
      wheelAngle: 0, // massive mossy clockwork gear spins continuously!
      locked: [false, false, false],
      leverHover: -1,
      flash: 0,
      completeShown: false,
      props: { rain, moss },
    };
  }

  function resetPhase16(s) {
    s.time = 0; s.playElapsed = 0; s.wheelAngle = 0;
    s.locked = [false, false, false]; s.leverHover = -1; s.flash = 0; s.completeShown = false;
  }

  function computeLayout(w, h) {
    const cx = w * 0.5, cy = h * 0.46;
    const R = MP.clamp(Math.min(w, h) * 0.31, 118, 224);
    const sep = Math.min(200, w * 0.25);
    const ly = h * 0.80;
    const levers = [
      { id: 0, label: 'I',   x: cx - sep, y: ly },
      { id: 1, label: 'II',  x: cx,       y: ly },
      { id: 2, label: 'III', x: cx + sep, y: ly },
    ];
    return { w, h, cx, cy, R, levers };
  }

  function isMaskAligned(s, idx) {
    const a = MP.normalizeAngle(s.wheelAngle - MASK_ANGLES[idx]);
    return Math.abs(a) <= SYNC_TOL;
  }

  function triggerLever(s, idx, audio) {
    if (s.mode !== 'playing' || s.locked[idx]) return false;
    if (isMaskAligned(s, idx)) {
      s.locked[idx] = true;
      s.flash = 0.8;
      if (audio && audio.playBoltLock) audio.playBoltLock(idx % 2);
      if (s.locked.every(Boolean)) {
        s.mode = 'complete';
        if (audio && audio.playCascadeComplete) audio.playCascadeComplete();
      }
      return true;
    }
    if (audio && audio.playBrassTick) audio.playBrassTick(0.8, true);
    return false;
  }

  function stepPhase16(s, dt, layout, audio, keysDown, onComplete) {
    s.time += dt;
    s.flash = Math.max(0, s.flash - dt * 2.2);

    if (s.mode === 'playing') {
      s.playElapsed += dt;
      s.wheelAngle += dt * 0.92; // spins continuously shifting terrace masks!
      audio.setRainIntensity(0.46, 3100);
      audio.setSluiceFlow(0.55);
    } else if (s.mode === 'complete') {
      s.wheelAngle += dt * 0.22;
      if (!s.completeShown && onComplete) { s.completeShown = true; onComplete(); }
    } else {
      s.wheelAngle += dt * 0.45;
    }
  }

  function renderPhase16(ctx, s, layout) {
    const { w, h, cx, cy, R, levers } = layout;
    const t = s.time, done = s.mode === 'complete';

    const bg = ctx.createRadialGradient(cx, cy, R * 0.1, cx, cy, Math.max(w, h) * 0.8);
    bg.addColorStop(0, done ? '#1d4f58' : '#162d28'); bg.addColorStop(0.55, '#0f201e'); bg.addColorStop(1, '#071110');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

    // Waterfall cascading down right side powering the massive mossy clockwork wheel
    ctx.fillStyle = 'rgba(148, 218, 236, 0.22)';
    ctx.fillRect(cx + R * 0.82, 0, 38, h);

    // Massive mossy water-powered clockwork gear
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(s.wheelAngle);
    const teeth = 24;
    ctx.fillStyle = '#5c4622'; ctx.strokeStyle = done ? '#b8f4ff' : '#a88442'; ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i < teeth * 2; i++) {
      const a = (i * Math.PI) / teeth;
      const rr = i % 2 === 0 ? R : R * 0.9;
      if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
      else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Inner recessed spoked gear ring
    ctx.fillStyle = '#182422';
    ctx.beginPath(); ctx.arc(0, 0, R * 0.78, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c89b4b'; ctx.lineWidth = 8;
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * R * 0.78, Math.sin(a) * R * 0.78); ctx.stroke();
    }

    // Lush wet olive-moss patches clinging to the turning wheel
    s.props.moss.forEach((m) => {
      ctx.fillStyle = 'rgba(72, 114, 58, 0.52)';
      ctx.beginPath(); ctx.arc(Math.cos(m.a) * R * m.r, Math.sin(m.a) * R * m.r, m.s, 0, Math.PI * 2); ctx.fill();
    });

    // Bright cyan-gold active mask key pointer rotating on rim
    ctx.fillStyle = '#e8fbff';
    ctx.beginPath(); ctx.arc(R * 0.84, 0, 11, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Fixed 3 terrace mask aperture stations around the clockwork gear
    MASK_ANGLES.forEach((ma, i) => {
      const ax = cx + Math.cos(ma) * (R * 1.02);
      const ay = cy + Math.sin(ma) * (R * 1.02);
      const aligned = isMaskAligned(s, i), lk = s.locked[i];
      ctx.fillStyle = lk ? '#7ee0a8' : (aligned ? '#ffeaa8' : '#2c3634');
      ctx.strokeStyle = lk ? '#d8ffe8' : (aligned ? '#fff8df' : 'rgba(212, 166, 87, 0.45)');
      ctx.lineWidth = aligned || lk ? 3 : 1.5;
      ctx.beginPath(); ctx.arc(ax, ay, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.font = '600 10px "Cinzel", serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = lk || aligned ? '#10201c' : '#e6d4ae';
      ctx.fillText(['I', 'II', 'III'][i], ax, ay + 0.5);
    });

    // 3 clickable bronze scramble levers along the lower deck
    levers.forEach((lv, i) => {
      const lk = s.locked[i], ready = isMaskAligned(s, i) && !lk, hov = s.leverHover === i;
      ctx.save(); ctx.translate(lv.x, lv.y);
      ctx.fillStyle = lk ? '#244a3c' : (ready ? '#70521e' : '#242c2a');
      ctx.strokeStyle = lk ? '#9ff5c4' : (ready ? '#ffeaa8' : (hov ? '#fff2cc' : 'rgba(212, 166, 87, 0.45)'));
      ctx.lineWidth = ready || lk || hov ? 2.6 : 1.5;
      ctx.beginPath(); ctx.roundRect(-56, -24, 112, 48, 12); ctx.fill(); ctx.stroke();

      ctx.font = '600 10px "Inter", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = lk ? '#d8ffe8' : (ready ? '#fff5d4' : 'rgba(220, 212, 192, 0.72)');
      ctx.fillText(lk ? `LOCKED ${lv.label}` : (ready ? `PULL ${lv.label}! (${i + 1})` : `MASK ${lv.label} (${i + 1})`), 0, 0.5);
      ctx.restore();
    });

    // Rain streaks
    ctx.lineWidth = 1.1;
    s.props.rain.forEach((d) => {
      const px = ((d.x + t * d.speed * 0.22) % 1.15 - 0.075) * w;
      const py = ((d.y + t * d.speed) % 1.15 - 0.075) * h;
      ctx.strokeStyle = `rgba(198, 232, 238, ${d.alpha})`;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + d.len * 0.22, py + d.len); ctx.stroke();
    });
  }

  function hitTest(layout, x, y) {
    for (let i = 0; i < layout.levers.length; i++) {
      const lv = layout.levers[i];
      if (Math.abs(x - lv.x) <= 60 && Math.abs(y - lv.y) <= 28) return i;
    }
    return -1;
  }

  MP.Phase16 = {
    createState: createPhase16State,
    reset: resetPhase16,
    computeLayout,
    isMaskAligned,
    triggerLever,
    step: stepPhase16,
    render: renderPhase16,
    hitTest,
  };
})(window);
