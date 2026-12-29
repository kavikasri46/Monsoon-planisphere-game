(function (global) {
  const MP = (global.MP = global.MP || {});

  // Winding Serpens star pattern spanning 3 interconnected flooded paddy steps (offsets relative to center 0)
  const STEP_STARS = [
    // Step 0 (Upper): Serpent's head & upper coil (Unukalhai)
    [{ dx: -0.26, dy: 0.25 }, { dx: -0.14, dy: 0.48 }, { dx: 0.02, dy: 0.62 }, { dx: 0.08, dy: 0.90 }],
    // Step 1 (Middle): Winding central body S-curve
    [{ dx: 0.08, dy: 0.10 }, { dx: -0.06, dy: 0.36 }, { dx: -0.16, dy: 0.64 }, { dx: -0.04, dy: 0.90 }],
    // Step 2 (Lower): Lower sweep & shimmering tail
    [{ dx: -0.04, dy: 0.10 }, { dx: 0.14, dy: 0.36 }, { dx: 0.24, dy: 0.64 }, { dx: 0.10, dy: 0.86 }],
  ];
  const ALIGN_TOL = 14; // pixels

  function createPhase14State(seed = 14051) {
    const rand = MP.seededRandom(seed);
    const rain = [];
    for (let i = 0; i < 105; i++) {
      rain.push({ x: rand(), y: rand(), speed: 0.7 + rand() * 0.45, len: 16 + rand() * 18, alpha: 0.07 + rand() * 0.12 });
    }
    const ripples = [];
    for (let i = 0; i < 24; i++) {
      ripples.push({ x: rand(), y: rand(), ph: rand() * Math.PI * 2, r: 16 + rand() * 28 });
    }
    return {
      mode: 'intro', // 'intro' | 'playing' | 'complete'
      time: 0,
      playElapsed: 0,
      offsets: [0, 0, 0], // horizontal slide offset in px per paddy step (0 = aligned!)
      activeStep: 0,
      dragStep: -1,
      dragStartX: 0,
      dragStartOff: 0,
      hoverStep: -1,
      completeShown: false,
      props: { rain, ripples },
    };
  }

  function resetPhase14(s) {
    s.time = 0; s.playElapsed = 0;
    s.offsets = [-95, 110, -78];
    s.activeStep = 0; s.dragStep = -1; s.hoverStep = -1; s.completeShown = false;
  }

  function computeLayout(w, h) {
    const cx = w * 0.5, isNarrow = w < 680;
    const stepW = isNarrow ? w - 32 : Math.min(760, w * 0.72);
    const stepH = MP.clamp(h * 0.195, 108, 152);
    const gap = 14;
    const startY = (h - (stepH * 3 + gap * 2)) * 0.52;
    const steps = [0, 1, 2].map((i) => ({
      id: i, name: ['Upper Step', 'Middle Step', 'Lower Step'][i],
      x: cx - stepW * 0.5, y: startY + i * (stepH + gap), w: stepW, h: stepH,
    }));
    return { w, h, cx, stepW, stepH, steps };
  }

  function stepPhase14(s, dt, layout, audio, keysDown, onComplete) {
    s.time += dt;
    if (s.mode === 'playing') {
      s.playElapsed += dt;
      audio.setRainIntensity(0.42, 2900);
      audio.setSluiceFlow(0.32);

      let dir = 0;
      if (keysDown.has('arrowleft') || keysDown.has('a')) dir -= 1;
      if (keysDown.has('arrowright') || keysDown.has('d')) dir += 1;
      if (dir !== 0) {
        s.offsets[s.activeStep] = MP.clamp(s.offsets[s.activeStep] + dir * 165 * dt, -180, 180);
      }

      // Magnetic detent pull near 0 for clean snap feel
      if (s.dragStep === -1) {
        for (let i = 0; i < 3; i++) {
          if (Math.abs(s.offsets[i]) < ALIGN_TOL * 1.4) {
            s.offsets[i] = MP.lerp(s.offsets[i], 0, Math.min(1, dt * 8));
          }
        }
      }

      if (s.offsets.every((o) => Math.abs(o) < ALIGN_TOL)) {
        s.offsets = [0, 0, 0];
        s.dragStep = -1;
        s.mode = 'complete';
        if (audio && audio.playSwanChime) [0, 2, 4, 6].forEach((n, i) => setTimeout(() => audio.playSwanChime(n), i * 85));
        if (!s.completeShown && onComplete) { s.completeShown = true; onComplete(); }
      }
    }
  }

  function renderPhase14(ctx, s, layout) {
    const { w, h, cx, steps } = layout;
    const t = s.time, done = s.mode === 'complete';

    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#0d1f26'); bg.addColorStop(0.5, '#132d33'); bg.addColorStop(1, '#09181b');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

    // Draw the 3 interconnected flooded paddy steps
    steps.forEach((st, i) => {
      const aligned = Math.abs(s.offsets[i]) < ALIGN_TOL;
      const active = s.activeStep === i && !done;
      const hov = s.hoverStep === i || s.dragStep === i;

      // Wet mossy bund border
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(st.x, st.y, st.w, st.h, 16);
      const wg = ctx.createLinearGradient(st.x, st.y, st.x, st.y + st.h);
      wg.addColorStop(0, done ? '#1e5a5c' : '#174046');
      wg.addColorStop(1, done ? '#133e40' : '#0f2b30');
      ctx.fillStyle = wg; ctx.fill();
      ctx.strokeStyle = aligned || done ? '#96f6d4' : (hov || active ? '#f6d486' : 'rgba(110, 168, 152, 0.5)');
      ctx.lineWidth = aligned || hov || active ? 2.6 : 1.6;
      ctx.stroke();

      // Clip churning water & sliding Serpens segment inside this paddy step
      ctx.clip();

      // Churning water ripples inside terrace
      s.props.ripples.forEach((rp, ri) => {
        if (ri % 3 !== i) return;
        const ph = (t * 0.65 + rp.ph) % 1;
        const rx = st.x + rp.x * st.w;
        const ry = st.y + rp.y * st.h;
        ctx.strokeStyle = `rgba(176, 236, 232, ${(1 - ph) * 0.24})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.ellipse(rx, ry, rp.r * (0.6 + ph) * 1.4, rp.r * (0.6 + ph) * 0.5, 0, 0, Math.PI * 2); ctx.stroke();
      });

      // Vertical center guide tick so player immediately feels the step seam
      ctx.strokeStyle = 'rgba(156, 238, 220, 0.16)';
      ctx.lineWidth = 1; ctx.setLineDash([4, 6]);
      ctx.beginPath(); ctx.moveTo(cx, st.y); ctx.lineTo(cx, st.y + st.h); ctx.stroke();
      ctx.setLineDash([]);

      // Glowing winding Serpens star segment sliding horizontally with this step!
      const ox = s.offsets[i];
      const pts = STEP_STARS[i].map((p) => ({ x: cx + ox + p.dx * st.w, y: st.y + p.dy * st.h }));

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = done ? 'rgba(148, 255, 214, 0.85)' : (aligned ? 'rgba(140, 248, 206, 0.72)' : 'rgba(116, 224, 212, 0.55)');
      ctx.lineWidth = done ? 10 : 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); pts.forEach((p, k) => (k === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y))); ctx.stroke();

      ctx.strokeStyle = '#e8fff6'; ctx.lineWidth = 2.4; ctx.stroke();

      pts.forEach((p, k) => {
        const sr = (i === 0 && k === 0) ? 7.5 : 4.8; // brighter head star Unukalhai
        ctx.fillStyle = (i === 0 && k === 0) ? '#ffe8a8' : '#e6fff8';
        ctx.beginPath(); ctx.arc(p.x, p.y, sr, 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();

      ctx.restore();

      // Subtle step label
      ctx.font = '500 9.5px "Inter", sans-serif'; ctx.textAlign = 'left';
      ctx.fillStyle = aligned ? '#a8f8d6' : 'rgba(220, 236, 228, 0.65)';
      ctx.fillText(`${st.name.toUpperCase()} (${i + 1})`, st.x + 14, st.y + 16);
    });

    // Luminous vertical connectors bridging the 3 steps when united!
    if (done) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 2; i++) {
        const pA = STEP_STARS[i][3], pB = STEP_STARS[i + 1][0];
        ctx.strokeStyle = 'rgba(176, 255, 224, 0.75)'; ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx + pA.dx * steps[i].w, steps[i].y + pA.dy * steps[i].h);
        ctx.lineTo(cx + pB.dx * steps[i + 1].w, steps[i + 1].y + pB.dy * steps[i + 1].h);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Rain streaks
    ctx.lineWidth = 1.05;
    s.props.rain.forEach((d) => {
      const px = ((d.x + t * d.speed * 0.2) % 1.15 - 0.075) * w;
      const py = ((d.y + t * d.speed) % 1.15 - 0.075) * h;
      ctx.strokeStyle = `rgba(196, 240, 238, ${d.alpha})`;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + d.len * 0.2, py + d.len); ctx.stroke();
    });
  }

  function hitTest(layout, x, y) {
    for (let i = 0; i < layout.steps.length; i++) {
      const st = layout.steps[i];
      if (x >= st.x && x <= st.x + st.w && y >= st.y && y <= st.y + st.h) return i;
    }
    return -1;
  }

  MP.Phase14 = {
    ALIGN_TOL,
    createState: createPhase14State,
    reset: resetPhase14,
    computeLayout,
    step: stepPhase14,
    render: renderPhase14,
    hitTest,
  };
})(window);
