(function (global) {
  const MP = (global.MP = global.MP || {});

  // Build deterministic terraced paddy props: stone bund blocks, moss tufts,
  // flooded rice seedling rows, ambient water-reflected stars, and drifting mist.
  function createSceneProps(seed = 4207) {
    const rand = MP.seededRandom(seed);

    const outerStars = [];
    for (let i = 0; i < 95; i++) {
      outerStars.push({
        x: rand(),
        y: rand(),
        r: 0.55 + rand() * 1.45,
        alpha: 0.18 + rand() * 0.52,
        speed: 1.0 + rand() * 2.4,
        phase: rand() * Math.PI * 2,
      });
    }

    const innerFieldStars = [];
    for (let i = 0; i < 36; i++) {
      const a = rand() * Math.PI * 2;
      const rr = Math.sqrt(rand()) * 0.94;
      innerFieldStars.push({
        x: Math.cos(a) * rr,
        y: Math.sin(a) * rr,
        r: 0.5 + rand() * 1.05,
        alpha: 0.16 + rand() * 0.42,
        speed: 1.2 + rand() * 2.2,
        phase: rand() * Math.PI * 2,
      });
    }

    // Rice seedling clumps arranged in natural curved flooded terrace rows
    // leaving the center clear for the brass wheel plinth and the south walkway for the initiate.
    const seedlings = [];
    const rows = 9;
    for (let r = 0; r < rows; r++) {
      const ny = 0.18 + r * 0.088;
      const cols = 15;
      for (let c = 0; c < cols; c++) {
        const nx = 0.06 + c * 0.063 + (rand() - 0.5) * 0.022;
        const jny = ny + (rand() - 0.5) * 0.018;
        // Keep central planisphere clearing and sluice channel clear
        const dx = nx - 0.5;
        const dy = jny - 0.54;
        if (Math.hypot(dx * 1.35, dy) < 0.285) continue;
        if (Math.abs(dx) < 0.075 && jny < 0.54) continue; // north sluice channel
        if (Math.abs(dx) < 0.11 && jny > 0.72) continue;  // south initiate stone step
        // Keep edges inside bund margins
        if (nx < 0.08 || nx > 0.92 || jny < 0.19 || jny > 0.92) continue;

        const blades = 3 + Math.floor(rand() * 3);
        const bladeData = [];
        for (let b = 0; b < blades; b++) {
          bladeData.push({
            angle: -Math.PI * 0.5 + (b - (blades - 1) / 2) * 0.28 + (rand() - 0.5) * 0.18,
            len: 10 + rand() * 11,
            curve: (rand() - 0.5) * 10,
            shade: rand(),
          });
        }
        seedlings.push({
          nx,
          ny: jny,
          blades: bladeData,
          phase: rand() * Math.PI * 2,
          scale: 0.78 + rand() * 0.42,
        });
      }
    }

    // Wet moss patches along the granite bund walls
    const moss = [];
    for (let i = 0; i < 42; i++) {
      const side = i < 16 ? 'top' : i < 29 ? 'left' : 'right';
      moss.push({
        side,
        t: rand(),
        w: 24 + rand() * 52,
        h: 10 + rand() * 18,
        alpha: 0.3 + rand() * 0.35,
      });
    }

    // Falling light rain streaks
    const rainDrops = [];
    for (let i = 0; i < 110; i++) {
      rainDrops.push({
        x: rand(),
        y: rand(),
        speed: 0.52 + rand() * 0.45,
        len: 14 + rand() * 18,
        alpha: 0.08 + rand() * 0.16,
      });
    }

    // Mist wisps drifting softly across upper paddy terrace
    const wisps = [];
    for (let i = 0; i < 7; i++) {
      wisps.push({
        x: rand(),
        y: 0.14 + rand() * 0.55,
        rx: 180 + rand() * 220,
        ry: 34 + rand() * 46,
        speed: 0.008 + rand() * 0.012,
        alpha: 0.035 + rand() * 0.04,
      });
    }

    return { outerStars, innerFieldStars, seedlings, moss, rainDrops, wisps };
  }

  function computeLayout(w, h) {
    const cx = w * 0.5;
    const cy = h * 0.485;
    const minDim = Math.min(w, h);
    const R = MP.clamp(minDim * 0.235, 108, 212);
    const sluiceY = Math.max(60, h * 0.125);
    const sluiceW = MP.clamp(R * 0.9, 106, 194);
    const lanternX = Math.max(cx - R * 2.05, w * 0.15);
    const lanternY = Math.min(cy + R * 0.85, h * 0.72);
    return { w, h, cx, cy, R, sluiceY, sluiceW, lanternX, lanternY };
  }

  function drawWaterAndSky(ctx, state, layout) {
    const { w, h, cx, cy, R, lanternX, lanternY } = layout;
    const t = state.time;

    // Rich twilight monsoon water reflection gradient
    const bg = ctx.createRadialGradient(cx, cy * 0.72, R * 0.25, cx, cy * 0.9, Math.max(w, h) * 0.82);
    bg.addColorStop(0, '#1d404d');
    bg.addColorStop(0.32, '#142f3a');
    bg.addColorStop(0.68, '#0e222b');
    bg.addColorStop(1, '#08141a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle horizontal dusk reflection bands across the shallow terrace
    const duskBand = ctx.createLinearGradient(0, 0, 0, h);
    duskBand.addColorStop(0, 'rgba(72, 112, 128, 0.22)');
    duskBand.addColorStop(0.24, 'rgba(34, 72, 86, 0.08)');
    duskBand.addColorStop(0.75, 'rgba(10, 22, 28, 0.14)');
    duskBand.addColorStop(1, 'rgba(6, 14, 18, 0.36)');
    ctx.fillStyle = duskBand;
    ctx.fillRect(0, 0, w, h);

    // Warm golden reflection pool cast by the brass oil lantern on SW bund stone
    const flicker = 0.94 + 0.06 * Math.sin(t * 7.2) + 0.03 * Math.sin(t * 17.5);
    const lPool = ctx.createRadialGradient(lanternX, lanternY, 4, lanternX, lanternY, R * 1.95 * flicker);
    lPool.addColorStop(0, 'rgba(255, 208, 122, 0.36)');
    lPool.addColorStop(0.28, 'rgba(226, 152, 68, 0.16)');
    lPool.addColorStop(0.65, 'rgba(160, 102, 46, 0.05)');
    lPool.addColorStop(1, 'rgba(160, 102, 46, 0)');
    ctx.fillStyle = lPool;
    ctx.fillRect(0, 0, w, h);

    // Ambient reflected stars shimmering across the paddy water
    for (let i = 0; i < state.props.outerStars.length; i++) {
      const s = state.props.outerStars[i];
      const sx = s.x * w;
      const sy = s.y * h;
      if (sy < layout.sluiceY * 0.92) continue;
      if (Math.hypot(sx - cx, sy - cy) < R * 1.15) continue;
      const tw = 0.5 + 0.5 * Math.sin(t * s.speed + s.phase);
      ctx.fillStyle = `rgba(208, 236, 248, ${s.alpha * tw * 0.72})`;
      ctx.beginPath();
      ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawTerraceBundsAndSluice(ctx, state, layout) {
    const { w, h, cx, cy, R, sluiceY, sluiceW } = layout;
    const t = state.time;
    const open = state.sluiceOpen; // 0..1

    // Upper stone terrace bank (north bund framing the First Sluice)
    const bankGrad = ctx.createLinearGradient(0, 0, 0, sluiceY + 14);
    bankGrad.addColorStop(0, '#161e21');
    bankGrad.addColorStop(0.65, '#263034');
    bankGrad.addColorStop(1, '#364549');
    ctx.fillStyle = bankGrad;
    ctx.fillRect(0, 0, w, sluiceY);

    // Carved ashlar stone joints on north bund wall
    ctx.strokeStyle = 'rgba(12, 18, 20, 0.52)';
    ctx.lineWidth = 1.5;
    for (let y = 26; y < sluiceY; y += 26) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    const blockW = 78;
    for (let row = 0; row * 26 < sluiceY; row++) {
      const off = row % 2 === 0 ? 0 : blockW * 0.5;
      for (let x = off; x < w; x += blockW) {
        ctx.beginPath();
        ctx.moveTo(x, row * 26);
        ctx.lineTo(x, Math.min(sluiceY, (row + 1) * 26));
        ctx.stroke();
      }
    }

    // Wet specular lip where the north bund meets the terrace water
    ctx.fillStyle = 'rgba(148, 194, 206, 0.22)';
    ctx.fillRect(0, sluiceY - 2, w, 3);

    // Side curved mossy terrace bunds flanking left & right edges
    const sideW = Math.max(20, Math.min(54, w * 0.042));
    ctx.fillStyle = '#20292c';
    ctx.beginPath();
    ctx.moveTo(0, sluiceY - 4);
    ctx.quadraticCurveTo(sideW * 1.15, h * 0.45, sideW * 0.65, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(w, sluiceY - 4);
    ctx.quadraticCurveTo(w - sideW * 1.15, h * 0.45, w - sideW * 0.65, h);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Moss tufts along stone bunds
    state.props.moss.forEach((m) => {
      let mx = 0, my = 0;
      if (m.side === 'top') {
        mx = m.t * w;
        if (Math.abs(mx - cx) < sluiceW * 0.72) return;
        my = sluiceY - 3;
      } else if (m.side === 'left') {
        mx = sideW * 0.42;
        my = sluiceY + m.t * (h - sluiceY);
      } else {
        mx = w - sideW * 0.42;
        my = sluiceY + m.t * (h - sluiceY);
      }
      ctx.fillStyle = `rgba(62, 92, 54, ${m.alpha})`;
      ctx.beginPath();
      ctx.ellipse(mx, my, m.w * 0.5, m.h * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    // -------------------------------------------------------------
    // Carved basalt channel connecting the brass wheel north to the First Sluice
    // -------------------------------------------------------------
    const chanHalf = sluiceW * 0.25;
    const chanStart = cy - R * 1.07;

    // Dark recessed wet channel walls
    ctx.fillStyle = 'rgba(8, 20, 26, 0.55)';
    ctx.fillRect(cx - chanHalf - 8, sluiceY, (chanHalf + 8) * 2, chanStart - sluiceY + 6);
    ctx.strokeStyle = 'rgba(130, 174, 186, 0.24)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - chanHalf - 6, sluiceY);
    ctx.lineTo(cx - chanHalf - 6, chanStart + 2);
    ctx.moveTo(cx + chanHalf + 6, sluiceY);
    ctx.lineTo(cx + chanHalf + 6, chanStart + 2);
    ctx.stroke();

    // Engraved glowing starlight conduit line leading straight into the sluice gate
    const conduitGlow =
      (state.outerLocked && state.innerLocked ? 1.0 : 0) +
      (state.innerLocked ? 0.35 : 0) +
      state.hintPulse * 0.35;
    if (conduitGlow > 0.04) {
      ctx.save();
      const cg = ctx.createLinearGradient(cx, chanStart, cx, sluiceY);
      cg.addColorStop(0, `rgba(248, 224, 152, ${Math.min(1, conduitGlow * 0.8)})`);
      cg.addColorStop(0.5, `rgba(180, 236, 255, ${Math.min(1, conduitGlow * 0.72)})`);
      cg.addColorStop(1, `rgba(218, 248, 255, ${Math.min(1, conduitGlow * 0.9)})`);
      ctx.strokeStyle = cg;
      ctx.lineWidth = 2.5 + open * 3.5;
      ctx.shadowColor = '#b4efff';
      ctx.shadowBlur = 12 + open * 12;
      ctx.beginPath();
      ctx.moveTo(cx, chanStart);
      ctx.lineTo(cx, sluiceY);
      ctx.stroke();
      ctx.restore();
    }

    // -------------------------------------------------------------
    // Animated rushing moonlight water pouring from the open First Sluice!
    // -------------------------------------------------------------
    if (open > 0.02) {
      ctx.save();
      const flowLen = (chanStart - sluiceY + 18) * Math.min(1, open * 1.15);
      const flowW = chanHalf * (0.9 + open * 0.5);

      const rushGrad = ctx.createLinearGradient(cx, sluiceY - 4, cx, sluiceY + flowLen);
      rushGrad.addColorStop(0, `rgba(212, 244, 255, ${0.72 * open})`);
      rushGrad.addColorStop(0.35, `rgba(124, 198, 218, ${0.42 * open})`);
      rushGrad.addColorStop(1, 'rgba(64, 134, 156, 0)');
      ctx.fillStyle = rushGrad;
      ctx.beginPath();
      ctx.moveTo(cx - chanHalf * 0.75, sluiceY - 2);
      ctx.lineTo(cx + chanHalf * 0.75, sluiceY - 2);
      ctx.lineTo(cx + flowW * 1.25, sluiceY + flowLen);
      ctx.lineTo(cx - flowW * 1.25, sluiceY + flowLen);
      ctx.closePath();
      ctx.fill();

      // Animated white-silver foam streaks racing south toward the wheel
      ctx.strokeStyle = `rgba(235, 250, 255, ${0.65 * open})`;
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 14; i++) {
        const lane = ((i % 7) - 3) / 3.4;
        const speed = 95 + (i % 3) * 38;
        const prog = ((t * speed + i * 29) % (flowLen + 20)) / (flowLen + 20);
        const y0 = sluiceY + prog * flowLen;
        const spread = 1 + prog * 0.65;
        const x0 = cx + lane * chanHalf * spread;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x0 + lane * 4, y0 + 16 * open);
        ctx.stroke();
      }

      // Soft outward flood ripple rings wrapping around the wheel plinth once water arrives
      const arrive = MP.clamp((open - 0.35) / 0.65, 0, 1);
      if (arrive > 0) {
        for (let i = 0; i < 3; i++) {
          const ph = ((t * 0.55 + i * 0.33) % 1);
          const rr = R * (1.12 + ph * 0.95);
          ctx.strokeStyle = `rgba(200, 240, 252, ${(1 - ph) * 0.24 * arrive})`;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(cx, cy, rr, -Math.PI * 0.85, -Math.PI * 0.15);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // -------------------------------------------------------------
    // The First Sluice Gate (heavy carved stone piers + sliding timber weir)
    // -------------------------------------------------------------
    const gateH = 38;
    const gateTop = sluiceY - gateH + 4;
    const pierW = 24;

    // Dark recessed reservoir opening behind the sliding timber gate
    const resGrad = ctx.createLinearGradient(cx, gateTop, cx, sluiceY + 4);
    resGrad.addColorStop(0, open > 0.1 ? '#1e4a5b' : '#0a161c');
    resGrad.addColorStop(1, open > 0.1 ? '#64b2c9' : '#12242c');
    ctx.fillStyle = resGrad;
    ctx.fillRect(cx - sluiceW * 0.5 + pierW * 0.5, gateTop + 4, sluiceW - pierW, gateH - 2);

    // Subtle shimmer of full monsoon reservoir water behind open weir
    if (open > 0.05) {
      ctx.fillStyle = `rgba(205, 242, 255, ${0.42 * open})`;
      const waterY = gateTop + 14 + (1 - open) * 18;
      ctx.fillRect(cx - sluiceW * 0.5 + pierW * 0.6, waterY, sluiceW - pierW * 1.2, sluiceY + 4 - waterY);
    }

    // Heavy iron-bound cedar sluice doors sliding outward left & right
    const leafW = (sluiceW - pierW) * 0.5;
    const slide = open * (leafW * 0.84);
    [-1, 1].forEach((dir) => {
      const lx = dir === -1
        ? cx - leafW - slide
        : cx + slide;
      ctx.save();
      ctx.beginPath();
      ctx.rect(cx - sluiceW * 0.5 + pierW * 0.45, gateTop, sluiceW - pierW * 0.9, gateH);
      ctx.clip();

      const wood = ctx.createLinearGradient(lx, gateTop, lx + leafW, gateTop + gateH);
      wood.addColorStop(0, '#3a2c22');
      wood.addColorStop(0.5, '#4b392b');
      wood.addColorStop(1, '#2a2018');
      ctx.fillStyle = wood;
      ctx.fillRect(lx, gateTop + 4, leafW, gateH - 4);

      // Horizontal dark iron banding
      ctx.fillStyle = '#202629';
      ctx.fillRect(lx, gateTop + 12, leafW, 4);
      ctx.fillRect(lx, gateTop + 26, leafW, 4);

      // Brass lock clasp at center meeting edge
      ctx.fillStyle = open > 0.1 ? '#b8f0ff' : '#d6aa5c';
      const claspX = dir === -1 ? lx + leafW - 7 : lx + 2;
      ctx.fillRect(claspX, gateTop + 17, 5, 8);
      ctx.restore();
    });

    // Left & right carved stone sluice piers + lintel beam
    ctx.fillStyle = '#2f3b3f';
    ctx.strokeStyle = 'rgba(154, 194, 206, 0.28)';
    ctx.lineWidth = 1.2;
    ctx.fillRect(cx - sluiceW * 0.5 - 6, gateTop - 6, pierW, gateH + 10);
    ctx.strokeRect(cx - sluiceW * 0.5 - 6, gateTop - 6, pierW, gateH + 10);
    ctx.fillRect(cx + sluiceW * 0.5 - pierW + 6, gateTop - 6, pierW, gateH + 10);
    ctx.strokeRect(cx + sluiceW * 0.5 - pierW + 6, gateTop - 6, pierW, gateH + 10);

    // Top lintel stone with tiny carved Ursa / sluice rune emblem
    ctx.fillStyle = '#38464b';
    ctx.fillRect(cx - sluiceW * 0.5 - 12, gateTop - 16, sluiceW + 24, 12);
    ctx.strokeRect(cx - sluiceW * 0.5 - 12, gateTop - 16, sluiceW + 24, 12);

    ctx.fillStyle = open > 0.1 ? '#c9f3ff' : (state.innerLocked ? '#ffe49e' : '#b7914c');
    ctx.beginPath();
    ctx.arc(cx, gateTop - 10, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawRiceSeedlings(ctx, state, layout) {
    const { w, h } = layout;
    const t = state.time;
    const surge = state.sluiceOpen * 0.65;

    ctx.lineCap = 'round';
    for (let i = 0; i < state.props.seedlings.length; i++) {
      const s = state.props.seedlings[i];
      const sx = s.nx * w;
      const sy = s.ny * h;
      const sway = Math.sin(t * (1.4 + surge * 1.4) + s.phase + s.nx * 5) * (3.2 + surge * 3.8);

      // Tiny dark water ripple base around rice clump
      ctx.strokeStyle = 'rgba(130, 184, 194, 0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(sx, sy + 1, 7 * s.scale, 3.2 * s.scale, 0, 0, Math.PI * 2);
      ctx.stroke();

      for (let b = 0; b < s.blades.length; b++) {
        const bl = s.blades[b];
        const len = bl.len * s.scale;
        const tipX = sx + Math.cos(bl.angle) * len + sway;
        const tipY = sy + Math.sin(bl.angle) * len;
        const ctrlX = sx + Math.cos(bl.angle) * len * 0.45 + bl.curve * 0.35 + sway * 0.45;
        const ctrlY = sy + Math.sin(bl.angle) * len * 0.55;

        const shade = bl.shade;
        ctx.strokeStyle = shade > 0.62 ? '#6ca474' : shade > 0.28 ? '#4a7f56' : '#31593f';
        ctx.lineWidth = 1.65 * s.scale;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
        ctx.stroke();
      }
    }
  }

  function drawLantern(ctx, state, layout) {
    const { lanternX: x, lanternY: y } = layout;
    const t = state.time;
    const flick = 0.92 + 0.08 * Math.sin(t * 9.3) + 0.04 * Math.sin(t * 21.1);

    // Small mossy stepping-stone pad beneath lantern
    ctx.fillStyle = '#252e31';
    ctx.beginPath();
    ctx.ellipse(x, y + 6, 26, 17, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(244, 198, 120, 0.26)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Warm outer halo
    const g = ctx.createRadialGradient(x, y, 2, x, y, 92 * flick);
    g.addColorStop(0, 'rgba(255, 224, 152, 0.8)');
    g.addColorStop(0.22, 'rgba(242, 168, 72, 0.36)');
    g.addColorStop(0.6, 'rgba(180, 108, 42, 0.09)');
    g.addColorStop(1, 'rgba(180, 108, 42, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, 92 * flick, 0, Math.PI * 2);
    ctx.fill();

    // Small brass oil-lamp dish & flame
    ctx.fillStyle = '#8b642c';
    ctx.beginPath();
    ctx.arc(x, y, 10.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d4a657';
    ctx.beginPath();
    ctx.arc(x, y, 7.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff3cd';
    ctx.beginPath();
    ctx.arc(x + Math.sin(t * 11) * 0.7, y + Math.cos(t * 13) * 0.5, 3.8 * flick, 0, Math.PI * 2);
    ctx.fill();
  }

  // Painterly overhead silhouette of the initiate kneeling on a stone walkway south of the wheel,
  // wearing a woven bamboo rain-hat and cloak, with hands subtly following the spinning brass rim!
  function drawInitiate(ctx, state, layout) {
    const { cx, cy, R, h } = layout;
    const t = state.time;

    // South stepping stone slab beneath the initiate
    const slabY = cy + R * 1.48;
    ctx.fillStyle = '#242e31';
    ctx.strokeStyle = 'rgba(150, 186, 196, 0.16)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(cx, slabY + 26, R * 0.85, R * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Soft rain-hat shadow cast on the stone and terrace water
    ctx.fillStyle = 'rgba(4, 10, 14, 0.46)';
    ctx.beginPath();
    ctx.ellipse(cx + 8, slabY - R * 0.1 + 10, R * 0.44, R * 0.34, 0.1, 0, Math.PI * 2);
    ctx.fill();

    // Hands reaching gently forward to cradle/turn the brass wheel rim
    const handAngle = state.dragRing === 'inner' ? state.innerAngle : state.outerAngle;
    const reachR = state.dragRing === 'inner' ? R * 0.34 : R * 0.96;
    const breathe = Math.sin(t * 1.7) * 2.2;

    // Keep hands anchored near the bottom half of the wheel so posture always looks natural
    const leftOffset = MP.clamp(Math.sin(handAngle * 0.55) * 0.28, -0.35, 0.35);
    const lTargetA = Math.PI * 0.66 + leftOffset;
    const rTargetA = Math.PI * 0.34 + leftOffset;

    const shouldersY = slabY - R * 0.08 + breathe;
    const lShoulderX = cx - R * 0.36;
    const rShoulderX = cx + R * 0.36;

    const touchActive = state.dragRing ? 1 : 0.35;
    const lHandX = MP.lerp(cx - R * 0.42, cx + Math.cos(lTargetA) * reachR, touchActive);
    const lHandY = MP.lerp(cy + R * 1.04, cy + Math.sin(lTargetA) * reachR, touchActive);
    const rHandX = MP.lerp(cx + R * 0.42, cx + Math.cos(rTargetA) * reachR, touchActive);
    const rHandY = MP.lerp(cy + R * 1.04, cy + Math.sin(rTargetA) * reachR, touchActive);

    // Wet slate-indigo sleeves & forearms
    ctx.save();
    ctx.lineCap = 'round';
    [
      [lShoulderX, shouldersY, lHandX, lHandY],
      [rShoulderX, shouldersY, rHandX, rHandY],
    ].forEach(([sx, sy, hx, hy], idx) => {
      const mx = (sx + hx) * 0.5 + (idx === 0 ? -12 : 12);
      const my = (sy + hy) * 0.5 + 4;
      ctx.strokeStyle = '#18242b';
      ctx.lineWidth = Math.max(12, R * 0.105);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(mx, my, hx, hy);
      ctx.stroke();

      // Soft warm lantern edge light along left forearm
      ctx.strokeStyle = idx === 0 ? 'rgba(242, 188, 102, 0.28)' : 'rgba(154, 200, 214, 0.18)';
      ctx.lineWidth = Math.max(3, R * 0.025);
      ctx.beginPath();
      ctx.moveTo(sx + (idx === 0 ? -4 : 4), sy);
      ctx.quadraticCurveTo(mx + (idx === 0 ? -4 : 4), my, hx, hy);
      ctx.stroke();

      // Hand resting on brass rim
      ctx.fillStyle = '#c89b72';
      ctx.beginPath();
      ctx.arc(hx, hy, Math.max(5.5, R * 0.042), 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 224, 174, 0.35)';
      ctx.lineWidth = 1;
      ctx.stroke();
    });
    ctx.restore();

    // Draped rain-cloak shoulders
    const cloakY = slabY + breathe;
    const cloakGrad = ctx.createRadialGradient(cx - R * 0.18, cloakY - R * 0.1, R * 0.05, cx, cloakY, R * 0.62);
    cloakGrad.addColorStop(0, '#2a3d47');
    cloakGrad.addColorStop(0.65, '#19272f');
    cloakGrad.addColorStop(1, '#101a20');
    ctx.fillStyle = cloakGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cloakY + 6, R * 0.49, R * 0.32, 0, 0, Math.PI * 2);
    ctx.fill();

    // Warm rim catchlight on left cloak edge from the oil lantern
    ctx.strokeStyle = 'rgba(244, 192, 108, 0.26)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, cloakY + 6, R * 0.485, R * 0.315, 0, Math.PI * 0.85, Math.PI * 1.48);
    ctx.stroke();

    // Woven bamboo conical rain-hat (viewed from slightly above-behind)
    const hatX = cx;
    const hatY = Math.min(h - 20, slabY - R * 0.07 + breathe);
    const hatR = R * 0.345;

    const hatGrad = ctx.createRadialGradient(hatX - hatR * 0.32, hatY - hatR * 0.15, 4, hatX, hatY, hatR);
    hatGrad.addColorStop(0, '#a6824e');
    hatGrad.addColorStop(0.32, '#7d6037');
    hatGrad.addColorStop(0.76, '#483923');
    hatGrad.addColorStop(1, '#261e13');
    ctx.fillStyle = hatGrad;
    ctx.beginPath();
    ctx.arc(hatX, hatY, hatR, 0, Math.PI * 2);
    ctx.fill();

    // Radial woven bamboo ribs across the hat
    ctx.save();
    ctx.translate(hatX, hatY);
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI * 2) / 16;
      ctx.strokeStyle = 'rgba(255, 224, 168, 0.12)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * hatR * 0.96, Math.sin(a) * hatR * 0.96);
      ctx.stroke();
    }
    // Concentric woven brim rings
    [0.35, 0.62, 0.86, 0.98].forEach((rr) => {
      ctx.strokeStyle = rr === 0.98 ? 'rgba(246, 206, 134, 0.34)' : 'rgba(28, 19, 10, 0.32)';
      ctx.lineWidth = rr === 0.98 ? 1.8 : 1;
      ctx.beginPath();
      ctx.arc(0, 0, hatR * rr, 0, Math.PI * 2);
      ctx.stroke();
    });
    // Crown button knot
    ctx.fillStyle = '#c49b5a';
    ctx.beginPath();
    ctx.arc(0, 0, hatR * 0.085, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawRainAndMist(ctx, state, layout) {
    const { w, h } = layout;
    const t = state.time;

    // Soft monsoon mist wisps drifting gently across the terrace
    for (let i = 0; i < state.props.wisps.length; i++) {
      const m = state.props.wisps[i];
      const mx = ((m.x + t * m.speed) % 1.4 - 0.2) * w;
      const my = m.y * h;
      const mg = ctx.createRadialGradient(mx, my, 10, mx, my, m.rx);
      mg.addColorStop(0, `rgba(146, 192, 204, ${m.alpha})`);
      mg.addColorStop(1, 'rgba(146, 192, 204, 0)');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.ellipse(mx, my, m.rx, m.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Expanding concentric raindrop ripples across the shallow paddy water
    for (let i = 0; i < state.ripples.length; i++) {
      const rp = state.ripples[i];
      const life = rp.age / rp.life;
      if (life >= 1) continue;
      const alpha = (1 - life) * (1 - life) * rp.alpha;
      ctx.strokeStyle = `rgba(182, 224, 236, ${alpha})`;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.stroke();

      if (rp.r > 8) {
        ctx.strokeStyle = `rgba(182, 224, 236, ${alpha * 0.45})`;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r * 0.62, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Slanted light rain streaks
    const rainOpacity = state.rainVisual;
    ctx.save();
    ctx.lineWidth = 1;
    for (let i = 0; i < state.props.rainDrops.length; i++) {
      const d = state.props.rainDrops[i];
      const px = ((d.x + t * d.speed * 0.14) % 1.1 - 0.05) * w;
      const py = ((d.y + t * d.speed) % 1.1 - 0.05) * h;
      ctx.strokeStyle = `rgba(202, 234, 246, ${d.alpha * rainOpacity})`;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + d.len * 0.2, py + d.len);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawResonanceBeams(ctx, state, layout) {
    if (!state.outerLocked || !state.innerLocked) return;
    const { cx, cy, R, sluiceY } = layout;
    const fieldR = R * MP.WHEEL.starFieldRadius;
    const pulse = 0.72 + 0.28 * Math.sin(state.time * 3.4);
    const burst = MP.clamp(state.celebrationTimer * 1.4, 0, 1);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Golden-silver starlight threads streaming from each Ursa star into the Polaris center jewel
    MP.URSA_STARS.forEach((s) => {
      const sx = cx + s.x * fieldR;
      const sy = cy + s.y * fieldR;
      const bg = ctx.createLinearGradient(sx, sy, cx, cy);
      bg.addColorStop(0, `rgba(255, 226, 152, ${0.42 * burst * pulse})`);
      bg.addColorStop(1, `rgba(176, 238, 255, ${0.22 * burst})`);
      ctx.strokeStyle = bg;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(cx, cy);
      ctx.stroke();
    });

    // Expanding harmonic ring ripple radiating out into the paddy water when both rings lock
    const ringLife = state.celebrationTimer % 4.0;
    if (state.celebrationTimer < 4.0) {
      const k = ringLife / 4.0;
      ctx.strokeStyle = `rgba(244, 224, 168, ${(1 - k) * 0.48})`;
      ctx.lineWidth = 2.4 * (1 - k * 0.5);
      ctx.beginPath();
      ctx.arc(cx, cy, R * (0.2 + k * 2.2), 0, Math.PI * 2);
      ctx.stroke();
    }

    // Soft bright beacon glow right at the sluice gate opening
    const sg = ctx.createRadialGradient(cx, sluiceY, 4, cx, sluiceY, R * 0.7);
    sg.addColorStop(0, `rgba(198, 244, 255, ${0.42 * burst * pulse})`);
    sg.addColorStop(1, 'rgba(120, 210, 240, 0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(cx, sluiceY, R * 0.7, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function renderScene(ctx, state, layout) {
    drawWaterAndSky(ctx, state, layout);
    drawTerraceBundsAndSluice(ctx, state, layout);
    drawRiceSeedlings(ctx, state, layout);
    MP.drawPlanisphere(ctx, state, layout);
    drawResonanceBeams(ctx, state, layout);
    drawLantern(ctx, state, layout);
    drawInitiate(ctx, state, layout);
    drawRainAndMist(ctx, state, layout);

    // Subtle cinematic edge vignette focusing eyes on the brass wheel & north sluice
    const vig = ctx.createRadialGradient(
      layout.cx, layout.cy * 0.94, layout.R * 1.15,
      layout.cx, layout.cy, Math.max(layout.w, layout.h) * 0.76
    );
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(4, 10, 14, 0.52)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, layout.w, layout.h);
  }

  MP.createSceneProps = createSceneProps;
  MP.computeLayout = computeLayout;
  MP.renderScene = renderScene;
})(window);
