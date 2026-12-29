(function (global) {
  const MP = (global.MP = global.MP || {});

  const SNAP_RAD = (6.5 * Math.PI) / 180;
  const RING_COUNT = 4;

  function createPhase23State(seed = 23071) {
    const rand = MP.seededRandom(seed);

    // Torrential multi-depth monsoon rain
    const rain = [];
    for (let i = 0; i < 240; i++) {
      const layer = rand();
      rain.push({
        x: rand(),
        y: rand(),
        speed: 1.15 + layer * 1.15,
        len: 20 + layer * 34,
        alpha: 0.08 + layer * 0.2,
        w: 0.8 + layer * 0.9,
      });
    }

    // Dozens of spinning ancient brass masks across the colossal hillside terrace (28 masks)
    const masks = [];
    for (let i = 0; i < 28; i++) {
      const tier = i < 10 ? 0 : i < 20 ? 1 : 2;
      const idxInTier = tier === 0 ? i : tier === 1 ? i - 10 : i - 20;
      const countInTier = tier === 0 ? 10 : tier === 1 ? 10 : 8;
      const spread = (idxInTier + 0.5) / countInTier;
      masks.push({
        tier,
        u: spread,
        ang: rand() * Math.PI * 2,
        spin: (0.28 + rand() * 0.65) * (rand() < 0.5 ? -1 : 1),
        rFrac: tier === 0 ? 0.032 + rand() * 0.016 : tier === 1 ? 0.026 + rand() * 0.012 : 0.02 + rand() * 0.01,
        spokes: 5 + Math.floor(rand() * 4),
        ringLink: i % RING_COUNT,
        tilt: 0.42 + tier * 0.08,
        yJitter: (rand() - 0.5) * 0.028,
        phase: rand() * Math.PI * 2,
      });
    }

    // Terrace water splashes
    const splashes = [];
    for (let i = 0; i < 36; i++) {
      splashes.push({
        x: 0.06 + rand() * 0.88,
        tier: Math.floor(rand() * 3),
        phase: rand() * Math.PI * 2,
        rate: 1.4 + rand() * 1.8,
        size: 6 + rand() * 14,
      });
    }

    return {
      mode: 'intro', // 'intro' | 'playing' | 'complete'
      time: 0,
      playElapsed: 0,
      angles: [0.95, -1.18, 1.32, -0.82],
      locked: [false, false, false, false],
      active: 0,
      dragIdx: -1,
      hoverIdx: -1,
      dragLastAng: 0,
      harmony: 0.12,
      flash: 0,
      nextThunder: 3.8,
      completeShown: false,
      props: { rain, masks, splashes },
    };
  }

  function resetPhase23(s) {
    s.time = 0;
    s.playElapsed = 0;
    s.angles = [0.95, -1.18, 1.32, -0.82];
    s.locked = [false, false, false, false];
    s.active = 0;
    s.dragIdx = -1;
    s.hoverIdx = -1;
    s.harmony = 0.12;
    s.flash = 0;
    s.nextThunder = 3.8;
    s.completeShown = false;
  }

  function computeLayout(w, h) {
    const cx = w * 0.5;
    const cy = h * 0.45;
    const R = MP.clamp(Math.min(w, h) * 0.34, 128, 255);
    const radii = [R, R * 0.78, R * 0.56, R * 0.35];
    const terraceYs = [h * 0.82, h * 0.67, h * 0.53];
    return { w, h, cx, cy, R, radii, terraceYs };
  }

  function stepPhase23(s, dt, layout, audio, keysDown, onComplete) {
    s.time += dt;
    s.flash = Math.max(0, s.flash - dt * 2.2);

    // Spin all 28 hillside brass masks continuously; locked masks ease toward upright harmony
    for (let i = 0; i < s.props.masks.length; i++) {
      const m = s.props.masks[i];
      const synced = s.mode === 'complete' || s.locked[m.ringLink];
      const speedMul = synced ? 0.55 : 1.15;
      m.ang += m.spin * speedMul * dt;
    }

    if (s.mode !== 'playing') {
      if (s.mode === 'complete' && audio && audio.setPortalHum) {
        audio.setPortalHum(0.85);
      }
      return;
    }

    s.playElapsed += dt;
    if (audio && audio.setRainIntensity) audio.setRainIntensity(0.88, 4600);
    if (audio && audio.setSluiceFlow) audio.setSluiceFlow(0.55);

    // Periodic sheet lightning illuminating the ancient brass terrace
    s.nextThunder -= dt;
    if (s.nextThunder <= 0) {
      s.flash = 0.68;
      s.nextThunder = 5.5 + ((Math.sin(s.time * 1.7) + 1) * 2.4);
      if (audio && audio.playDistantThunder) audio.playDistantThunder(0.45);
    }

    // Subtle rain-driven drift on unlocked outer rings
    const current = Math.sin(s.time * 1.4) * 0.055;
    for (let i = 0; i < RING_COUNT; i++) {
      if (s.locked[i] || s.dragIdx === i) continue;
      const dirSign = i % 2 === 0 ? 1 : -1;
      s.angles[i] += current * dirSign * (0.6 + i * 0.14) * dt;
    }

    // Keyboard rotation
    if (keysDown) {
      let dir = 0;
      if (keysDown.has('arrowleft') || keysDown.has('a')) dir -= 1;
      if (keysDown.has('arrowright') || keysDown.has('d')) dir += 1;
      if (dir !== 0 && !s.locked[s.active]) {
        s.angles[s.active] += dir * 2.1 * dt;
      }
    }

    // Lock check
    for (let i = 0; i < RING_COUNT; i++) {
      if (s.locked[i]) continue;
      if (Math.abs(MP.normalizeAngle(s.angles[i])) < SNAP_RAD) {
        s.angles[i] = 0;
        s.locked[i] = true;
        s.dragIdx = -1;
        s.flash = Math.max(s.flash, 0.35);
        if (audio && audio.playSwanChime) audio.playSwanChime(i + 1);
        const next = s.locked.indexOf(false);
        if (next !== -1) s.active = next;
      }
    }

    const lockedCount = s.locked.filter(Boolean).length;
    s.harmony = 0.12 + (lockedCount / RING_COUNT) * 0.88;
    if (audio && audio.setPortalHum) audio.setPortalHum(s.harmony * 0.82);

    if (lockedCount === RING_COUNT) {
      s.mode = 'complete';
      s.flash = 0.85;
      if (audio && audio.playPortalIgnition) audio.playPortalIgnition();
      if (!s.completeShown && onComplete) {
        s.completeShown = true;
        onComplete();
      }
    }
  }

  function drawBrassMask(ctx, x, y, r, ang, spokes, synced, flash, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.globalAlpha = alpha;

    // Outer bronze bezel
    const rimGrad = ctx.createRadialGradient(-r * 0.25, -r * 0.25, r * 0.1, 0, 0, r);
    if (synced) {
      rimGrad.addColorStop(0, '#f2feff');
      rimGrad.addColorStop(0.55, '#7de0f0');
      rimGrad.addColorStop(1, '#2f5e68');
    } else if (flash > 0.2) {
      rimGrad.addColorStop(0, '#fff4cf');
      rimGrad.addColorStop(0.6, '#d8aa58');
      rimGrad.addColorStop(1, '#583f1d');
    } else {
      rimGrad.addColorStop(0, '#d8ad62');
      rimGrad.addColorStop(0.65, '#8c662e');
      rimGrad.addColorStop(1, '#3d2a12');
    }

    ctx.strokeStyle = rimGrad;
    ctx.lineWidth = Math.max(1.8, r * 0.16);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    // Inner perforated astrolabe ring
    ctx.strokeStyle = synced ? 'rgba(205, 250, 255, 0.72)' : 'rgba(232, 192, 114, 0.42)';
    ctx.lineWidth = Math.max(1, r * 0.06);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2);
    ctx.stroke();

    // Radial spokes + cutout star dots
    for (let k = 0; k < spokes; k++) {
      const a = (k / spokes) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.18, Math.sin(a) * r * 0.18);
      ctx.lineTo(Math.cos(a) * r * 0.92, Math.sin(a) * r * 0.92);
      ctx.stroke();

      ctx.fillStyle = synced ? '#d9fbff' : 'rgba(128, 214, 240, 0.55)';
      ctx.beginPath();
      ctx.arc(Math.cos(a + Math.PI / spokes) * r * 0.78, Math.sin(a + Math.PI / spokes) * r * 0.78, Math.max(1.1, r * 0.075), 0, Math.PI * 2);
      ctx.fill();
    }

    // Center pivot boss
    ctx.fillStyle = synced ? '#efffff' : '#c89c52';
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(1.6, r * 0.16), 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function renderPhase23(ctx, s, layout) {
    const { w, h, cx, cy, R, radii, terraceYs } = layout;
    const t = s.time;
    const done = s.mode === 'complete';
    const baseDim = Math.min(w, h);

    // Storm sky gradient over ancient hillside amphitheater
    const sky = ctx.createRadialGradient(cx, cy * 0.85, R * 0.12, cx, cy, Math.max(w, h) * 0.88);
    if (done) {
      sky.addColorStop(0, '#27687c');
      sky.addColorStop(0.45, '#123142');
      sky.addColorStop(1, '#050b12');
    } else {
      sky.addColorStop(0, `rgba(${34 + Math.round(s.flash * 75)}, ${56 + Math.round(s.flash * 85)}, ${76 + Math.round(s.flash * 95)}, 1)`);
      sky.addColorStop(0.52, '#0e1d28');
      sky.addColorStop(1, '#050a10');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Distant celestial sky vortex halo behind the hillside astrolabe
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const glow = ctx.createRadialGradient(cx, cy, R * 0.05, cx, cy, R * (done ? 1.85 : 1.35));
    glow.addColorStop(0, `rgba(148, 240, 255, ${done ? 0.38 : 0.08 + s.harmony * 0.18})`);
    glow.addColorStop(0.5, `rgba(74, 178, 212, ${done ? 0.16 : 0.03 + s.harmony * 0.06})`);
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, R * (done ? 1.85 : 1.35), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Sweeping colossal stepped hillside astrolabe terraces (back to front)
    for (let ti = 2; ti >= 0; ti--) {
      const ty = terraceYs[ti];
      const curve = h * (0.09 + (2 - ti) * 0.02);
      const tGrad = ctx.createLinearGradient(0, ty - curve, 0, h);
      tGrad.addColorStop(0, ti === 2 ? '#1e2e36' : ti === 1 ? '#18262e' : '#121d24');
      tGrad.addColorStop(0.35, '#0b141a');
      tGrad.addColorStop(1, '#05090e');

      ctx.fillStyle = tGrad;
      ctx.beginPath();
      ctx.moveTo(-20, h + 10);
      ctx.lineTo(-20, ty + curve * 0.25);
      ctx.quadraticCurveTo(cx, ty - curve, w + 20, ty + curve * 0.25);
      ctx.lineTo(w + 20, h + 10);
      ctx.closePath();
      ctx.fill();

      // Wet stone rim glint & rain runoff sheen
      ctx.strokeStyle = done
        ? 'rgba(162, 238, 255, 0.34)'
        : `rgba(176, 216, 232, ${0.14 + s.flash * 0.22})`;
      ctx.lineWidth = 2 + (2 - ti) * 0.7;
      ctx.beginPath();
      ctx.moveTo(-20, ty + curve * 0.25);
      ctx.quadraticCurveTo(cx, ty - curve, w + 20, ty + curve * 0.25);
      ctx.stroke();

      // Cascading water ribbons pouring off terrace lips
      const ribCount = 8 + (2 - ti) * 3;
      ctx.strokeStyle = `rgba(182, 228, 248, ${done ? 0.14 : 0.1 + s.flash * 0.1})`;
      ctx.lineWidth = 1.6;
      for (let ri = 0; ri < ribCount; ri++) {
        const u = (ri + 0.5) / ribCount;
        const rx = u * w;
        const arch = (1 - Math.pow(u * 2 - 1, 2)) * curve * 0.58;
        const ry = ty + curve * 0.25 - arch;
        const fall = 26 + ((ri * 17) % 34) + Math.sin(t * 5 + ri) * 6;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx + Math.sin(t * 2 + ri) * 3, ry + fall);
        ctx.stroke();
      }
    }

    // Draw all 28 spinning brass masks seated along the three hillside astrolabe terraces
    for (let i = 0; i < s.props.masks.length; i++) {
      const m = s.props.masks[i];
      const ty = terraceYs[m.tier];
      const curve = h * (0.09 + (2 - m.tier) * 0.02);
      const mx = w * (0.06 + m.u * 0.88);
      const arch = (1 - Math.pow(m.u * 2 - 1, 2)) * curve * 0.58;
      const my = ty + curve * 0.25 - arch + m.yJitter * h - baseDim * 0.015;
      const mr = baseDim * m.rFrac;
      const synced = done || s.locked[m.ringLink];
      const alpha = m.tier === 2 ? 0.52 : m.tier === 1 ? 0.72 : 0.86;
      drawBrassMask(ctx, mx, my, mr, m.ang, m.spokes, synced, s.flash, alpha);
    }

    // Terrace rain splash ripples
    ctx.strokeStyle = `rgba(210, 240, 255, ${done ? 0.16 : 0.22})`;
    ctx.lineWidth = 1.1;
    for (let i = 0; i < s.props.splashes.length; i++) {
      const sp = s.props.splashes[i];
      const p = (t * sp.rate + sp.phase) % 1;
      const ty = terraceYs[sp.tier];
      const curve = h * (0.09 + (2 - sp.tier) * 0.02);
      const sx = sp.x * w;
      const arch = (1 - Math.pow(sp.x * 2 - 1, 2)) * curve * 0.56;
      const sy = ty + curve * 0.25 - arch + 12;
      ctx.globalAlpha = (1 - p) * 0.4;
      ctx.beginPath();
      ctx.ellipse(sx, sy, sp.size * p, sp.size * p * 0.28, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Colossal central Grand Planisphere astrolabe assembly
    ctx.save();
    ctx.translate(cx, cy);

    // Subtle stone base dais halo
    ctx.strokeStyle = done ? 'rgba(154, 242, 255, 0.45)' : 'rgba(220, 180, 102, 0.18)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, R + 18, 0, Math.PI * 2);
    ctx.stroke();

    // True North sighting arrow
    ctx.fillStyle = done ? '#e4fdff' : '#f4cf82';
    ctx.beginPath();
    ctx.moveTo(0, -R - 10);
    ctx.lineTo(-9, -R - 25);
    ctx.lineTo(9, -R - 25);
    ctx.closePath();
    ctx.fill();

    // 4 Concentric Master Astrolabe Rings with orbital brass mask satellites
    radii.forEach((rr, i) => {
      const lk = s.locked[i];
      const hov = s.hoverIdx === i || s.dragIdx === i;
      const act = s.active === i && !lk;

      ctx.save();
      ctx.rotate(s.angles[i]);

      // Main ring track
      ctx.strokeStyle = lk
        ? '#b6f6ff'
        : hov || act
          ? '#fff0c4'
          : `rgba(216, 172, 92, ${0.68 + s.flash * 0.24})`;
      ctx.lineWidth = lk ? 9 : act || hov ? 8.5 : 7;
      ctx.beginPath();
      ctx.arc(0, 0, rr, 0, Math.PI * 2);
      ctx.stroke();

      // Engraved degree ticks around each brass ring
      ctx.strokeStyle = lk ? 'rgba(224, 252, 255, 0.7)' : 'rgba(248, 224, 168, 0.35)';
      ctx.lineWidth = 1.2;
      const tickCount = 24 - i * 4;
      for (let k = 0; k < tickCount; k++) {
        const a = (k / tickCount) * Math.PI * 2;
        const inner = rr - (k % 3 === 0 ? 11 : 6);
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
        ctx.lineTo(Math.cos(a) * (rr + 2), Math.sin(a) * (rr + 2));
        ctx.stroke();
      }

      // Twin small rotating brass masks riveted onto each master ring
      const maskR = Math.max(8, R * (0.068 - i * 0.008));
      drawBrassMask(ctx, rr, 0, maskR, t * (i % 2 === 0 ? 1.1 : -1.3), 6, lk || done, s.flash, 0.92);
      drawBrassMask(ctx, -rr, 0, maskR, -t * (i % 2 === 0 ? 1.1 : -1.3), 6, lk || done, s.flash, 0.92);

      // North crown alignment jewel
      ctx.fillStyle = lk || done ? '#efffff' : '#ffea9f';
      ctx.beginPath();
      ctx.arc(0, -rr, lk ? 8 : 7, 0, Math.PI * 2);
      ctx.fill();
      if (lk || done) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = 'rgba(130, 238, 255, 0.45)';
        ctx.beginPath();
        ctx.arc(0, -rr, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.restore();
    });

    // Radiant vertical & radial starlight beams upon Grand Planisphere alignment
    if (done || s.harmony > 0.35) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const beamAlpha = done ? 0.38 : (s.harmony - 0.35) * 0.25;
      ctx.strokeStyle = `rgba(164, 244, 255, ${beamAlpha})`;
      ctx.lineWidth = done ? 4 : 2;
      ctx.beginPath();
      ctx.moveTo(0, -h * 0.6);
      ctx.lineTo(0, R * 0.8);
      ctx.stroke();

      if (done) {
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2 + t * 0.12;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * R * 0.12, Math.sin(a) * R * 0.12);
          ctx.lineTo(Math.cos(a) * R * 1.45, Math.sin(a) * R * 1.45);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // Center astrolabe medallion
    const coreGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, R * 0.16);
    coreGrad.addColorStop(0, done ? '#f6ffff' : '#ffe9b2');
    coreGrad.addColorStop(0.55, done ? '#5ed6ec' : '#9c7234');
    coreGrad.addColorStop(1, '#261b0e');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Torrential monsoon rain sheets foreground
    for (let i = 0; i < s.props.rain.length; i++) {
      const d = s.props.rain[i];
      const px = ((d.x + t * d.speed * 0.24) % 1.24 - 0.12) * w;
      const py = ((d.y + t * d.speed) % 1.24 - 0.12) * h;
      ctx.strokeStyle = `rgba(206, 238, 255, ${d.alpha * (done ? 0.52 : 1)})`;
      ctx.lineWidth = d.w;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + d.len * 0.24, py + d.len);
      ctx.stroke();
    }

    // Subtle lightning wash across the whole frame
    if (s.flash > 0.02) {
      ctx.fillStyle = `rgba(218, 242, 255, ${s.flash * 0.16})`;
      ctx.fillRect(0, 0, w, h);
    }
  }

  function hitTest(s, layout, x, y) {
    const d = Math.hypot(x - layout.cx, y - layout.cy);
    for (let i = RING_COUNT - 1; i >= 0; i--) {
      if (!s.locked[i] && Math.abs(d - layout.radii[i]) <= 22) return i;
    }
    return -1;
  }

  MP.Phase23 = {
    createState: createPhase23State,
    reset: resetPhase23,
    computeLayout,
    step: stepPhase23,
    render: renderPhase23,
    hitTest,
  };
})(window);
