(function (global) {
  const MP = (global.MP = global.MP || {});

  const SNAP_RAD = (6.5 * Math.PI) / 180;
  const TIER_COUNT = 4;

  // Normalized constellation star motifs rendered underwater per tier
  const TIER_MOTIFS = [
    { name: 'URSA', color: '#8ef2ff', pts: [[-0.65, -0.35], [-0.42, -0.45], [-0.18, -0.32], [0.06, -0.2], [0.35, -0.26], [0.46, 0.0], [0.12, 0.06]] },
    { name: 'CYGNUS', color: '#a8f8e8', pts: [[0, -0.58], [0, -0.18], [0, 0.24], [0, 0.56], [-0.54, -0.12], [0.54, -0.12]] },
    { name: 'ORION', color: '#ffe49c', pts: [[-0.42, -0.5], [0.42, -0.48], [-0.16, -0.02], [0, 0], [0.16, 0.02], [-0.36, 0.52], [0.4, 0.48]] },
    { name: 'SERPENS', color: '#9ed8ff', pts: [[-0.62, 0.36], [-0.36, 0.14], [-0.14, 0.32], [0.12, -0.04], [0.34, 0.12], [0.6, -0.32]] },
  ];

  const TIER_EDGES = [
    [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]],
    [[0, 1], [1, 2], [2, 3], [4, 1], [1, 5]],
    [[0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6]],
    [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]],
  ];

  function createPhase24State(seed = 24089) {
    const rand = MP.seededRandom(seed);

    const rain = [];
    for (let i = 0; i < 185; i++) {
      const layer = rand();
      rain.push({
        x: rand(),
        y: rand(),
        speed: 1.05 + layer * 0.9,
        len: 18 + layer * 28,
        alpha: 0.07 + layer * 0.14,
      });
    }

    const sluiceFoam = [];
    for (let i = 0; i < 64; i++) {
      sluiceFoam.push({
        side: i % 2 === 0 ? -1 : 1,
        lane: rand(),
        phase: rand(),
        speed: 1.4 + rand() * 1.6,
        size: 3 + rand() * 6,
      });
    }

    const caustics = [];
    for (let i = 0; i < 24; i++) {
      caustics.push({
        x: 0.1 + rand() * 0.8,
        y: 0.16 + rand() * 0.72,
        r: 22 + rand() * 54,
        phase: rand() * Math.PI * 2,
        speed: 0.6 + rand() * 0.9,
      });
    }

    return {
      mode: 'intro', // 'intro' | 'playing' | 'complete'
      time: 0,
      playElapsed: 0,
      angles: [-0.88, 1.12, -1.24, 0.76],
      locked: [false, false, false, false],
      active: 0,
      dragIdx: -1,
      hoverIdx: -1,
      dragLastAng: 0,
      sluicePower: 0.28,
      floodDepth: 0.92,
      burn: 0.18,
      completeShown: false,
      props: { rain, sluiceFoam, caustics },
    };
  }

  function resetPhase24(s) {
    s.time = 0;
    s.playElapsed = 0;
    s.angles = [-0.88, 1.12, -1.24, 0.76];
    s.locked = [false, false, false, false];
    s.active = 0;
    s.dragIdx = -1;
    s.hoverIdx = -1;
    s.sluicePower = 0.28;
    s.floodDepth = 0.92;
    s.burn = 0.18;
    s.completeShown = false;
  }

  function computeLayout(w, h) {
    const cx = w * 0.5;
    const cy = h * 0.46;
    const R = MP.clamp(Math.min(w, h) * 0.33, 124, 248);
    const radii = [R, R * 0.78, R * 0.56, R * 0.34];
    const sluiceW = MP.clamp(w * 0.11, 56, 130);
    return { w, h, cx, cy, R, radii, sluiceW };
  }

  function stepPhase24(s, dt, layout, audio, keysDown, onComplete) {
    s.time += dt;

    if (s.mode !== 'playing') {
      if (s.mode === 'complete') {
        s.sluicePower = MP.lerp(s.sluicePower, 1, Math.min(1, dt * 1.8));
        s.floodDepth = MP.lerp(s.floodDepth, 0.52, Math.min(1, dt * 0.7));
        s.burn = 1;
        if (audio && audio.setPortalHum) audio.setPortalHum(0.92);
        if (audio && audio.setSluiceFlow) audio.setSluiceFlow(0.95);
      }
      return;
    }

    s.playElapsed += dt;
    const lockedCount = s.locked.filter(Boolean).length;
    const targetPower = 0.28 + (lockedCount / TIER_COUNT) * 0.72;
    s.sluicePower = MP.lerp(s.sluicePower, targetPower, Math.min(1, dt * 2.5));
    s.floodDepth = MP.lerp(s.floodDepth, 0.92 - (lockedCount / TIER_COUNT) * 0.34, Math.min(1, dt * 1.2));
    s.burn = 0.18 + (lockedCount / TIER_COUNT) * 0.82;

    if (audio && audio.setRainIntensity) audio.setRainIntensity(0.62 - (lockedCount / TIER_COUNT) * 0.18, 3600);
    if (audio && audio.setSluiceFlow) audio.setSluiceFlow(0.45 + s.sluicePower * 0.5);

    // Subtle deep-water swirl pushes unlocked tiers gently
    const swirl = Math.sin(s.time * 1.2) * 0.042;
    for (let i = 0; i < TIER_COUNT; i++) {
      if (s.locked[i] || s.dragIdx === i) continue;
      s.angles[i] += swirl * (i % 2 === 0 ? 1 : -1) * dt;
    }

    // Keyboard rotation
    if (keysDown) {
      let dir = 0;
      if (keysDown.has('arrowleft') || keysDown.has('a')) dir -= 1;
      if (keysDown.has('arrowright') || keysDown.has('d')) dir += 1;
      if (dir !== 0 && !s.locked[s.active]) {
        s.angles[s.active] += dir * 2.15 * dt;
      }
    }

    // Check tier lock
    for (let i = 0; i < TIER_COUNT; i++) {
      if (s.locked[i]) continue;
      if (Math.abs(MP.normalizeAngle(s.angles[i])) < SNAP_RAD) {
        s.angles[i] = 0;
        s.locked[i] = true;
        s.dragIdx = -1;
        if (audio && audio.playSwanChime) audio.playSwanChime(i * 2 + 1);
        const next = s.locked.indexOf(false);
        if (next !== -1) s.active = next;
      }
    }

    if (audio && audio.setPortalHum) audio.setPortalHum(s.burn * 0.85);

    if (s.locked.every(Boolean)) {
      s.mode = 'complete';
      s.burn = 1;
      if (audio && audio.playPortalIgnition) audio.playPortalIgnition();
      if (!s.completeShown && onComplete) {
        s.completeShown = true;
        onComplete();
      }
    }
  }

  function drawOpenSluice(ctx, side, layout, s) {
    const { w, h, sluiceW } = layout;
    const t = s.time;
    const x0 = side === -1 ? 0 : w - sluiceW;
    const gateTop = h * 0.08;
    const gateBot = h * 0.94;
    const flowAlpha = 0.28 + s.sluicePower * 0.56;

    // Carved dark stone spillway channel
    const wallGrad = ctx.createLinearGradient(x0, 0, x0 + sluiceW, 0);
    wallGrad.addColorStop(0, side === -1 ? '#09121a' : '#182b38');
    wallGrad.addColorStop(0.5, '#0b1824');
    wallGrad.addColorStop(1, side === -1 ? '#182b38' : '#09121a');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(x0, 0, sluiceW, h);

    // Rushing torrent sheet inside open emergency sluice
    const waterGrad = ctx.createLinearGradient(0, gateTop, 0, gateBot);
    waterGrad.addColorStop(0, `rgba(92, 182, 212, ${flowAlpha * 0.45})`);
    waterGrad.addColorStop(0.5, `rgba(148, 228, 250, ${flowAlpha * 0.8})`);
    waterGrad.addColorStop(1, `rgba(218, 248, 255, ${flowAlpha})`);
    ctx.fillStyle = waterGrad;
    ctx.fillRect(x0 + 8, gateTop, sluiceW - 16, gateBot - gateTop);

    // Raised bronze emergency gate bar
    ctx.fillStyle = '#a0793b';
    ctx.fillRect(x0 + 4, gateTop - 10, sluiceW - 8, 12);
    ctx.strokeStyle = 'rgba(255, 228, 158, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x0 + 4, gateTop - 10, sluiceW - 8, 12);

    // Streaking rushing whitewater lines
    ctx.strokeStyle = `rgba(226, 250, 255, ${0.28 + s.sluicePower * 0.5})`;
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const lx = x0 + 14 + (i / 5) * (sluiceW - 28);
      const off = ((t * (220 + s.sluicePower * 280) + i * 47) % 120);
      ctx.beginPath();
      for (let y = gateTop + off - 120; y < h; y += 120) {
        ctx.moveTo(lx, Math.max(gateTop, y));
        ctx.lineTo(lx + Math.sin(t * 9 + i) * 3, Math.min(h, y + 64));
      }
      ctx.stroke();
    }

    // Foaming plunge boil at base of sluice
    const boilGrad = ctx.createRadialGradient(x0 + sluiceW * 0.5, h * 0.9, 6, x0 + sluiceW * 0.5, h * 0.9, sluiceW * 0.95);
    boilGrad.addColorStop(0, `rgba(226, 250, 255, ${0.35 + s.sluicePower * 0.35})`);
    boilGrad.addColorStop(1, 'rgba(90, 178, 210, 0)');
    ctx.fillStyle = boilGrad;
    ctx.beginPath();
    ctx.arc(x0 + sluiceW * 0.5, h * 0.9, sluiceW * 0.95, 0, Math.PI * 2);
    ctx.fill();

    // Inner stone retaining edge
    const edgeX = side === -1 ? sluiceW : w - sluiceW;
    ctx.strokeStyle = 'rgba(182, 224, 240, 0.32)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(edgeX, 0);
    ctx.lineTo(edgeX, h);
    ctx.stroke();
  }

  function renderPhase24(ctx, s, layout) {
    const { w, h, cx, cy, R, radii, sluiceW } = layout;
    const t = s.time;
    const done = s.mode === 'complete';

    // Deep luminous floodwater sanctuary backdrop
    const bg = ctx.createRadialGradient(cx, cy, R * 0.08, cx, cy, Math.max(w, h) * 0.85);
    bg.addColorStop(0, done ? '#165a78' : '#0f3954');
    bg.addColorStop(0.55, '#081f30');
    bg.addColorStop(1, '#040c16');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle submerged caustic shimmer
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < s.props.caustics.length; i++) {
      const c = s.props.caustics[i];
      const pulse = 0.5 + 0.5 * Math.sin(t * c.speed + c.phase);
      const cg = ctx.createRadialGradient(c.x * w, c.y * h, 2, c.x * w, c.y * h, c.r * (0.9 + pulse * 0.25));
      cg.addColorStop(0, `rgba(110, 214, 245, ${(done ? 0.14 : 0.06 + s.burn * 0.06) * pulse})`);
      cg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(c.x * w, c.y * h, c.r * (0.9 + pulse * 0.25), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Open emergency sluices left and right blasting floodwater out
    drawOpenSluice(ctx, -1, layout, s);
    drawOpenSluice(ctx, 1, layout, s);

    // Underwater foam spray particles exiting both sluices
    ctx.fillStyle = 'rgba(222, 250, 255, 0.55)';
    for (let i = 0; i < s.props.sluiceFoam.length; i++) {
      const f = s.props.sluiceFoam[i];
      const p = (t * f.speed * (0.6 + s.sluicePower * 0.8) + f.phase) % 1;
      const baseX = f.side === -1 ? 10 + f.lane * (sluiceW - 20) : w - sluiceW + 10 + f.lane * (sluiceW - 20);
      const px = baseX + Math.sin(p * 8 + f.phase * 6) * 4;
      const py = h * 0.09 + p * h * 0.86;
      ctx.globalAlpha = (1 - p * 0.35) * (0.28 + s.sluicePower * 0.55);
      ctx.beginPath();
      ctx.arc(px, py, f.size * (0.7 + p * 0.5), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Central Final Constellation Lock basin & burning star tiers
    ctx.save();
    ctx.translate(cx, cy);

    // Deep radiant core halo when constellations burn brightly
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const halo = ctx.createRadialGradient(0, 0, R * 0.05, 0, 0, R * (done ? 1.65 : 1.25));
    halo.addColorStop(0, `rgba(176, 246, 255, ${done ? 0.42 : 0.09 + s.burn * 0.22})`);
    halo.addColorStop(0.55, `rgba(255, 224, 138, ${done ? 0.16 : s.burn * 0.08})`);
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, R * (done ? 1.65 : 1.25), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Submerged burning star patterns (each constellation tied to its lock tier)
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    TIER_MOTIFS.forEach((motif, i) => {
      const lk = s.locked[i] || done;
      const rr = radii[i] * 0.96;
      const alpha = lk ? 0.92 : 0.28;
      ctx.save();
      ctx.rotate(s.angles[i]);

      // Constellation connecting beams
      ctx.strokeStyle = lk ? motif.color : 'rgba(154, 214, 238, 0.35)';
      ctx.globalAlpha = alpha;
      ctx.lineWidth = lk ? 3.2 : 1.4;
      ctx.beginPath();
      TIER_EDGES[i].forEach(([a, b]) => {
        const pa = motif.pts[a];
        const pb = motif.pts[b];
        ctx.moveTo(pa[0] * rr, pa[1] * rr);
        ctx.lineTo(pb[0] * rr, pb[1] * rr);
      });
      ctx.stroke();

      // Burning stars
      motif.pts.forEach(([sx, sy]) => {
        const px = sx * rr;
        const py = sy * rr;
        ctx.fillStyle = lk ? '#f6ffff' : motif.color;
        ctx.beginPath();
        ctx.arc(px, py, lk ? 4.8 : 2.8, 0, Math.PI * 2);
        ctx.fill();
        if (lk) {
          ctx.fillStyle = 'rgba(164, 244, 255, 0.45)';
          ctx.beginPath();
          ctx.arc(px, py, 11, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      ctx.restore();
    });
    ctx.restore();

    // True North keystone triangle
    ctx.fillStyle = done ? '#eaffff' : '#f6d280';
    ctx.beginPath();
    ctx.moveTo(0, -R - 10);
    ctx.lineTo(-9, -R - 25);
    ctx.lineTo(9, -R - 25);
    ctx.closePath();
    ctx.fill();

    // Four aligned concentric lock rings
    radii.forEach((rr, i) => {
      const lk = s.locked[i];
      const hov = s.hoverIdx === i || s.dragIdx === i;
      const act = s.active === i && !lk;

      ctx.save();
      ctx.rotate(s.angles[i]);

      ctx.strokeStyle = lk || done
        ? TIER_MOTIFS[i].color
        : hov || act
          ? '#fff2c8'
          : 'rgba(218, 178, 102, 0.72)';
      ctx.lineWidth = lk || done ? 8.5 : act || hov ? 8 : 6.5;
      ctx.beginPath();
      ctx.arc(0, 0, rr, 0, Math.PI * 2);
      ctx.stroke();

      // North crown star clasp
      ctx.fillStyle = lk || done ? '#ffffff' : '#ffe8a2';
      ctx.beginPath();
      ctx.arc(0, -rr, lk || done ? 8 : 7, 0, Math.PI * 2);
      ctx.fill();
      if (lk || done) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = 'rgba(168, 246, 255, 0.5)';
        ctx.beginPath();
        ctx.arc(0, -rr, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.restore();
    });

    // Center lock jewel
    const core = ctx.createRadialGradient(0, 0, 2, 0, 0, R * 0.14);
    core.addColorStop(0, done ? '#ffffff' : '#fff0be');
    core.addColorStop(0.55, done ? '#6de8ff' : '#4fa8c6');
    core.addColorStop(1, '#0d2638');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.14, 0, Math.PI * 2);
    ctx.fill();

    // Expanding concentric lock pulse on completion
    if (done) {
      const rp = (t * 0.55) % 1;
      ctx.strokeStyle = `rgba(196, 250, 255, ${(1 - rp) * 0.5})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, R * (0.25 + rp * 1.15), 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();

    // Floodwater surface sheen line across the lower sanctuary
    const waterLineY = h * (1 - s.floodDepth * 0.14);
    ctx.strokeStyle = `rgba(166, 232, 255, ${done ? 0.3 : 0.18})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let x = sluiceW; x <= w - sluiceW; x += 24) {
      const wy = waterLineY + Math.sin(x * 0.025 + t * 3.2) * 3.5;
      if (x === sluiceW) ctx.moveTo(x, wy);
      else ctx.lineTo(x, wy);
    }
    ctx.stroke();

    // Slanted monsoon rain tapering slightly as final lock completes
    ctx.lineWidth = 1.15;
    for (let i = 0; i < s.props.rain.length; i++) {
      const d = s.props.rain[i];
      const px = ((d.x + t * d.speed * 0.18) % 1.2 - 0.1) * w;
      const py = ((d.y + t * d.speed) % 1.2 - 0.1) * h;
      ctx.strokeStyle = `rgba(208, 240, 255, ${d.alpha * (done ? 0.42 : 0.85)})`;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + d.len * 0.18, py + d.len);
      ctx.stroke();
    }
  }

  function hitTest(s, layout, x, y) {
    const d = Math.hypot(x - layout.cx, y - layout.cy);
    for (let i = TIER_COUNT - 1; i >= 0; i--) {
      if (!s.locked[i] && Math.abs(d - layout.radii[i]) <= 22) return i;
    }
    return -1;
  }

  MP.Phase24 = {
    createState: createPhase24State,
    reset: resetPhase24,
    computeLayout,
    step: stepPhase24,
    render: renderPhase24,
    hitTest,
  };
})(window);
