(function (global) {
  const MP = (global.MP = global.MP || {});

  const SNAP_RAD = (5.5 * Math.PI) / 180;
  const MAGNET_RAD = (12.0 * Math.PI) / 180;

  function createPhase18State(seed = 18049) {
    const rand = MP.seededRandom(seed);
    const rain = [];
    for (let i = 0; i < 110; i++) {
      rain.push({ x: rand(), y: rand(), speed: 0.72 + rand() * 0.45, len: 16 + rand() * 18, alpha: 0.06 + rand() * 0.12 });
    }
    const tufts = [];
    for (let i = 0; i < 48; i++) {
      const a = rand() * Math.PI * 2, r = 0.56 + rand() * 0.44;
      tufts.push({ x: 0.5 + Math.cos(a) * r * 0.46, y: 0.5 + Math.sin(a) * r * 0.46, len: 10 + rand() * 12, ph: rand() * Math.PI * 2, s: rand() });
    }
    return {
      mode: 'intro', // 'intro' | 'playing' | 'complete'
      time: 0,
      playElapsed: 0,
      angles: [0, 0, 0, 0],
      locked: [false, false, false, false],
      vels: [0, 0, 0, 0],
      activeRing: 0,
      dragRing: -1,
      hoverRing: -1,
      dragLastAng: 0,
      foamLevel: 0.35, // rising foaming water lapping at the bottom control platform!
      completeShown: false,
      props: { rain, tufts },
    };
  }

  function resetPhase18(s) {
    s.time = 0; s.playElapsed = 0;
    s.angles = [1.3, -1.5, 0.9, -1.1];
    s.locked = [false, false, false, false];
    s.vels = [0, 0, 0, 0]; s.activeRing = 0; s.dragRing = -1; s.hoverRing = -1;
    s.foamLevel = 0.35; s.completeShown = false;
  }

  function computeLayout(w, h) {
    const cx = w * 0.5, cy = h * 0.48;
    const R = MP.clamp(Math.min(w, h) * 0.34, 130, 248);
    const radii = [R, R * 0.78, R * 0.56, R * 0.34];
    return { w, h, cx, cy, R, radii };
  }

  function stepPhase18(s, dt, layout, audio, keysDown, onComplete) {
    s.time += dt;
    if (s.mode === 'playing') {
      s.playElapsed += dt;
      const lockedCount = s.locked.filter(Boolean).length;
      s.foamLevel = MP.clamp(0.35 + s.playElapsed * 0.015 - lockedCount * 0.06, 0.18, 0.95);
      audio.setRainIntensity(0.45, 3000);
      audio.setSluiceFlow(0.28 + s.foamLevel * 0.35);

      let dir = 0;
      if (keysDown.has('arrowleft') || keysDown.has('a')) dir -= 1;
      if (keysDown.has('arrowright') || keysDown.has('d')) dir += 1;
      if (dir !== 0 && !s.locked[s.activeRing]) s.vels[s.activeRing] += dir * 3.0 * dt;

      const damp = Math.exp(-5.4 * dt);
      for (let i = 0; i < 4; i++) {
        if (s.locked[i]) continue;
        if (s.dragRing !== i) { s.angles[i] += s.vels[i] * dt; s.vels[i] *= damp; }
        const err = MP.normalizeAngle(s.angles[i]);
        if (s.dragRing !== i && Math.abs(err) < MAGNET_RAD) s.angles[i] -= err * Math.min(1, dt * 8);
        if (Math.abs(err) < SNAP_RAD) {
          s.angles[i] = 0; s.vels[i] = 0; s.locked[i] = true;
          if (s.dragRing === i) s.dragRing = -1;
          if (audio && audio.playSwanChime) audio.playSwanChime(i * 2);
          const next = s.locked.indexOf(false);
          if (next !== -1) s.activeRing = next;
        }
      }

      if (s.locked.every(Boolean)) {
        s.mode = 'complete';
        if (audio && audio.playPortalIgnition) audio.playPortalIgnition();
        if (!s.completeShown && onComplete) { s.completeShown = true; onComplete(); }
      }
    } else if (s.mode === 'complete') {
      s.foamLevel = MP.lerp(s.foamLevel, 0.14, dt * 1.2);
    }
  }

  function renderPhase18(ctx, s, layout) {
    const { w, h, cx, cy, R, radii } = layout;
    const t = s.time, done = s.mode === 'complete';

    // Lush emerald flooded rice basin background
    const bg = ctx.createRadialGradient(cx, cy, R * 0.1, cx, cy, Math.max(w, h) * 0.8);
    bg.addColorStop(0, done ? '#216254' : '#18473c');
    bg.addColorStop(0.55, '#10312a');
    bg.addColorStop(1, '#081a16');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

    // Swaying emerald rice shoots encircling the mask
    s.props.tufts.forEach((tf) => {
      const sx = tf.x * w, sy = tf.y * h;
      if (Math.hypot(sx - cx, sy - cy) < R * 1.06) return;
      const sw = Math.sin(t * 2 + tf.ph) * 4;
      ctx.strokeStyle = tf.s > 0.5 ? '#6db878' : '#3d7d52';
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(sx + sw * 0.4, sy - tf.len * 0.5, sx + sw, sy - tf.len); ctx.stroke();
    });

    // 4 Concentric brass constellation rings
    ctx.save(); ctx.translate(cx, cy);
    ctx.fillStyle = done ? '#d6ffe6' : '#f4cf84';
    ctx.beginPath(); ctx.moveTo(0, -R - 8); ctx.lineTo(-9, -R - 22); ctx.lineTo(9, -R - 22); ctx.closePath(); ctx.fill();

    radii.forEach((rr, i) => {
      const rIn = rr - R * 0.185;
      const lk = s.locked[i], hov = s.hoverRing === i || s.dragRing === i, act = s.activeRing === i && !lk;
      ctx.save(); ctx.rotate(s.angles[i]);
      ctx.beginPath(); ctx.arc(0, 0, rr, 0, Math.PI * 2); ctx.arc(0, 0, Math.max(8, rIn), 0, Math.PI * 2, true);
      ctx.fillStyle = lk ? '#c89b4b' : ['#6e4f20', '#7e5b25', '#8e682a', '#a27732'][i]; ctx.fill();
      ctx.strokeStyle = lk ? '#c8ffe6' : (hov || act ? '#fff2cc' : 'rgba(222, 180, 100, 0.55)');
      ctx.lineWidth = lk || hov || act ? 2.6 : 1.4;
      ctx.beginPath(); ctx.arc(0, 0, rr, 0, Math.PI * 2); ctx.stroke();

      // Pierced star notch at north index (0°)
      ctx.fillStyle = lk ? '#e8fff4' : '#ffeaa8';
      ctx.beginPath(); ctx.arc(0, -(rr + Math.max(8, rIn)) * 0.5, 6.2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });

    // Luminous emerald-gold center hub
    ctx.fillStyle = done ? '#d8fff0' : '#ffd88c';
    ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Foaming rising water lapping at the bottom foreground control platform
    const foamH = 18 + s.foamLevel * 58;
    const fy = h - foamH;
    ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(w, h);
    for (let x = w; x >= 0; x -= 20) ctx.lineTo(x, fy + Math.sin(t * 4.2 + x * 0.04) * 5);
    ctx.closePath();
    ctx.fillStyle = 'rgba(218, 246, 240, 0.24)'; ctx.fill();
    ctx.strokeStyle = 'rgba(228, 252, 246, 0.55)'; ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 20) {
      const yy = fy + Math.sin(t * 4.2 + x * 0.04) * 5;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();

    // Rain streaks
    ctx.lineWidth = 1.05;
    s.props.rain.forEach((d) => {
      const px = ((d.x + t * d.speed * 0.22) % 1.15 - 0.075) * w;
      const py = ((d.y + t * d.speed) % 1.15 - 0.075) * h;
      ctx.strokeStyle = `rgba(202, 240, 232, ${d.alpha})`;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + d.len * 0.22, py + d.len); ctx.stroke();
    });
  }

  function hitTest(s, layout, x, y) {
    const d = Math.hypot(x - layout.cx, y - layout.cy);
    for (let i = 3; i >= 0; i--) {
      const rr = layout.radii[i], rIn = rr - layout.R * 0.185;
      if (!s.locked[i] && d <= rr && d >= Math.max(0, rIn)) return i;
    }
    return -1;
  }

  MP.Phase18 = {
    createState: createPhase18State,
    reset: resetPhase18,
    computeLayout,
    step: stepPhase18,
    render: renderPhase18,
    hitTest,
  };
})(window);
