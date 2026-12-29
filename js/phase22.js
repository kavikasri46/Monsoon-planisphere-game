(function (global) {
  const MP = (global.MP = global.MP || {});

  const SNAP_RAD = (6.0 * Math.PI) / 180;

  function createPhase22State(seed = 22051) {
    const rand = MP.seededRandom(seed);
    const rain = [];
    for (let i = 0; i < 165; i++) {
      rain.push({ x: rand(), y: rand(), speed: 1.05 + rand() * 0.7, len: 22 + rand() * 26, alpha: 0.08 + rand() * 0.16 });
    }
    const blades = [];
    for (let i = 0; i < 64; i++) {
      blades.push({ x: rand(), len: 28 + rand() * 34, ph: rand() * Math.PI * 2, s: rand() });
    }
    return {
      mode: 'intro', // 'intro' | 'playing' | 'complete'
      time: 0,
      playElapsed: 0,
      angles: [0, 0, 0], // 3 fractured star mask shards
      locked: [false, false, false],
      active: 0,
      dragIdx: -1,
      hoverIdx: -1,
      dragLastAng: 0,
      stability: 0.25,
      completeShown: false,
      props: { rain, blades },
    };
  }

  function resetPhase22(s) {
    s.time = 0; s.playElapsed = 0;
    s.angles = [0.85, -1.05, 0.7];
    s.locked = [false, false, false];
    s.active = 0; s.dragIdx = -1; s.hoverIdx = -1; s.stability = 0.25; s.completeShown = false;
  }

  function computeLayout(w, h) {
    const cx = w * 0.5, cy = h * 0.44;
    const R = MP.clamp(Math.min(w, h) * 0.28, 108, 210);
    const radii = [R, R * 0.72, R * 0.46];
    return { w, h, cx, cy, R, radii };
  }

  function stepPhase22(s, dt, layout, audio, keysDown, onComplete) {
    s.time += dt;
    if (s.mode === 'playing') {
      s.playElapsed += dt;
      if (audio && audio.setRainIntensity) audio.setRainIntensity(0.68, 3900);
      if (audio && audio.setSluiceFlow) audio.setSluiceFlow(0.2);

      // Wild storm wind gusts nudge unlocked fractured star masks slightly
      const gust = Math.sin(s.time * 2.4) * 0.14 + Math.cos(s.time * 5.2) * 0.08;
      for (let i = 0; i < 3; i++) {
        if (s.locked[i] || s.dragIdx === i) continue;
        s.angles[i] += gust * (i === 1 ? -1 : 1) * dt;
      }

      let dir = 0;
      if (keysDown.has('arrowleft') || keysDown.has('a')) dir -= 1;
      if (keysDown.has('arrowright') || keysDown.has('d')) dir += 1;
      if (dir !== 0 && !s.locked[s.active]) s.angles[s.active] += dir * 2.2 * dt;

      for (let i = 0; i < 3; i++) {
        if (s.locked[i]) continue;
        if (Math.abs(MP.normalizeAngle(s.angles[i])) < SNAP_RAD) {
          s.angles[i] = 0; s.locked[i] = true; s.dragIdx = -1;
          if (audio && audio.playSwanChime) audio.playSwanChime(i * 2 + 1);
          const next = s.locked.indexOf(false);
          if (next !== -1) s.active = next;
        }
      }

      s.stability = 0.25 + (s.locked.filter(Boolean).length / 3) * 0.75;
      if (audio && audio.setPortalHum) audio.setPortalHum(s.stability * 0.75);

      if (s.locked.every(Boolean)) {
        s.mode = 'complete';
        if (audio && audio.playPortalIgnition) audio.playPortalIgnition();
        if (!s.completeShown && onComplete) { s.completeShown = true; onComplete(); }
      }
    }
  }

  function renderPhase22(ctx, s, layout) {
    const { w, h, cx, cy, R, radii } = layout;
    const t = s.time, done = s.mode === 'complete';
    const flicker = done ? 1 : (0.7 + 0.3 * Math.sin(t * 28) * Math.cos(t * 17));

    // Wild storm twilight sky
    const bg = ctx.createRadialGradient(cx, cy, R * 0.1, cx, cy, Math.max(w, h) * 0.8);
    bg.addColorStop(0, done ? '#1e4e62' : '#1b2d3c'); bg.addColorStop(0.55, '#0f1c26'); bg.addColorStop(1, '#060c12');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

    // Fractured flickering celestial interference arcs around portal centre
    ctx.save(); ctx.translate(cx, cy);
    ctx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3 + (done ? 0 : Math.sin(t * 11 + k) * 0.08);
      ctx.strokeStyle = `rgba(142, 232, 255, ${(0.18 + s.stability * 0.5) * flicker})`;
      ctx.lineWidth = done ? 3.2 : 2.0;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 14, Math.sin(a) * 14);
      const midJitter = done ? 0 : Math.sin(t * 32 + k * 2) * 16;
      ctx.lineTo(Math.cos(a) * R * 0.5 + midJitter, Math.sin(a) * R * 0.5 - midJitter * 0.5);
      ctx.lineTo(Math.cos(a) * R * 1.15, Math.sin(a) * R * 1.15);
      ctx.stroke();
    }
    ctx.restore();

    // 3 Partially Aligned / Fractured Star Mask Arcs
    ctx.save(); ctx.translate(cx, cy);
    ctx.fillStyle = done ? '#d8faff' : '#f4cf84';
    ctx.beginPath(); ctx.moveTo(0, -R - 8); ctx.lineTo(-8, -R - 20); ctx.lineTo(8, -R - 20); ctx.closePath(); ctx.fill();

    radii.forEach((rr, i) => {
      const lk = s.locked[i], hov = s.hoverIdx === i || s.dragIdx === i, act = s.active === i && !lk;
      ctx.save(); ctx.rotate(s.angles[i]);
      ctx.strokeStyle = lk ? '#b8f6ff' : (hov || act ? '#fff2cc' : `rgba(218, 178, 102, ${0.55 + flicker * 0.35})`);
      ctx.lineWidth = lk ? 10 : 8; ctx.lineCap = 'round';
      // Fractured arc segments leaving glowing slits
      ctx.beginPath(); ctx.arc(0, 0, rr, -Math.PI * 0.85, -Math.PI * 0.15); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, rr, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();

      // North alignment star shard
      ctx.fillStyle = lk ? '#e8fcff' : '#ffeaa8';
      ctx.beginPath(); ctx.arc(0, -rr, 7, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });
    ctx.restore();

    // Whipping paddy field blades bent sharply across bottom by wild storm winds!
    ctx.lineCap = 'round';
    s.props.blades.forEach((b) => {
      const bx = b.x * w, by = h;
      const whip = (done ? 10 : 38) + Math.sin(t * 7 + b.ph) * (done ? 4 : 14);
      ctx.strokeStyle = b.s > 0.5 ? '#3a6f4d' : '#254a34';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx + whip * 0.5, by - b.len * 0.5, bx + whip, by - b.len); ctx.stroke();
    });

    // Wind-driven slanted storm rain
    ctx.lineWidth = 1.25;
    s.props.rain.forEach((d) => {
      const px = ((d.x + t * d.speed * 0.42) % 1.22 - 0.11) * w;
      const py = ((d.y + t * d.speed) % 1.22 - 0.11) * h;
      ctx.strokeStyle = `rgba(202, 236, 255, ${d.alpha * (done ? 0.4 : 1)})`;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + d.len * 0.42, py + d.len); ctx.stroke();
    });
  }

  function hitTest(s, layout, x, y) {
    const d = Math.hypot(x - layout.cx, y - layout.cy);
    for (let i = 2; i >= 0; i--) {
      if (!s.locked[i] && Math.abs(d - layout.radii[i]) <= 24) return i;
    }
    return -1;
  }

  MP.Phase22 = {
    createState: createPhase22State,
    reset: resetPhase22,
    computeLayout,
    step: stepPhase22,
    render: renderPhase22,
    hitTest,
  };
})(window);
