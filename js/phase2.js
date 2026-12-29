(function (global) {
  const MP = (global.MP = global.MP || {});

  // Sweet-spot equilibrium band for all 4 hillside paddy terraces
  const TARGET_MIN = 0.32;
  const TARGET_MAX = 0.68;
  const EQUILIBRIUM_HOLD_SEC = 4.2;

  function createPhase2State(seed = 90821) {
    const rand = MP.seededRandom(seed);

    // Dense slanted monsoon drizzle streaks (two parallax layers for depth!)
    const rainFar = [];
    for (let i = 0; i < 120; i++) {
      rainFar.push({
        x: rand(),
        y: rand(),
        speed: 0.62 + rand() * 0.32,
        len: 12 + rand() * 14,
        alpha: 0.06 + rand() * 0.1,
      });
    }
    const rainNear = [];
    for (let i = 0; i < 85; i++) {
      rainNear.push({
        x: rand(),
        y: rand(),
        speed: 0.92 + rand() * 0.55,
        len: 20 + rand() * 24,
        alpha: 0.1 + rand() * 0.16,
      });
    }

    // Lush mountain mist ribbons behind the upper emerald ridge
    const mistBands = [];
    for (let i = 0; i < 6; i++) {
      mistBands.push({
        x: rand(),
        y: 0.06 + i * 0.055 + rand() * 0.02,
        rx: 220 + rand() * 260,
        ry: 28 + rand() * 32,
        speed: 0.008 + rand() * 0.011,
        alpha: 0.06 + rand() * 0.05,
      });
    }

    // Rice tuft placements per terrace (normalized 0..1 inside each terrace polygon)
    const tuftsByTerrace = [0, 1, 2, 3].map((ti) => {
      const list = [];
      const rows = 4;
      const cols = ti === 0 ? 11 : ti === 3 ? 12 : 13;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const u = (c + 0.35 + (rand() - 0.5) * 0.4) / cols;
          const v = (r + 0.35 + (rand() - 0.5) * 0.35) / rows;
          list.push({
            u,
            v,
            blades: 3 + Math.floor(rand() * 3),
            len: 9 + rand() * 10,
            phase: rand() * Math.PI * 2,
            shade: rand(),
          });
        }
      }
      return list;
    });

    // Hanging wet hillside ferns & moss dots along bund ledges
    const ferns = [];
    for (let i = 0; i < 58; i++) {
      ferns.push({
        ti: Math.floor(rand() * 4),
        u: 0.04 + rand() * 0.92,
        size: 6 + rand() * 11,
        shade: rand(),
      });
    }

    return {
      active: false,
      mode: 'intro', // 'intro' | 'playing' | 'complete'
      time: 0,
      playElapsed: 0,
      drizzleIntensity: 0.45, // ramps smoothly 0.45 → 0.92
      // 4 terrace water depths (0..1): starts swollen on upper terraces, shallower downstream
      levels: [0.84, 0.72, 0.54, 0.24],
      // 3 sluice openings (0..1): Gate 0 (T1→T2), Gate 1 (T2→T3), Gate 2 (T3→T4)
      gates: [0.12, 0.1, 0.08],
      selectedGate: 0,
      // Heavy brass lever crank state
      leverAngle: -0.75,
      leverVel: 0,
      gearAngle: 0,
      lastCrankTickIdx: 0,
      equilibriumTimer: 0,
      allBalanced: false,
      overflowWarn: false,
      completeShown: false,
      draggingLever: false,
      hoverLever: false,
      hoverGate: -1,
      dragLastAngle: 0,
      ripples: [],
      rippleTimer: 0,
      hasInteracted: false,
      props: { rainFar, rainNear, mistBands, tuftsByTerrace, ferns },
    };
  }

  function resetPhase2(s) {
    s.time = 0;
    s.playElapsed = 0;
    s.drizzleIntensity = 0.45;
    s.levels = [0.84, 0.72, 0.54, 0.24];
    s.gates = [0.12, 0.1, 0.08];
    s.selectedGate = 0;
    s.leverAngle = -0.75;
    s.leverVel = 0;
    s.gearAngle = 0;
    s.lastCrankTickIdx = 0;
    s.equilibriumTimer = 0;
    s.allBalanced = false;
    s.overflowWarn = false;
    s.completeShown = false;
    s.draggingLever = false;
    s.ripples = [];
    s.rippleTimer = 0;
    s.hasInteracted = false;
  }

  function computeLayout(w, h) {
    // 4 terraced hillside paddies cascading down the left-to-center hillside,
    // keeping generous lower-right deck space for the heavy brass lever pedestal & initiate.
    const leftPad = Math.max(24, w * 0.04);
    const hillW = Math.min(w * 0.70, w - 290);
    const safeHillW = Math.max(Math.min(w - 40, 320), hillW);
    const isNarrow = w < 760;

    const terraces = isNarrow
      ? [
          { id: 0, name: 'Upper Ridge',  x: 18, y: h * 0.16, w: w - 36, h: h * 0.11 },
          { id: 1, name: 'Cedar Step',   x: 18, y: h * 0.30, w: w - 36, h: h * 0.11 },
          { id: 2, name: 'Lantern Shelf',x: 18, y: h * 0.44, w: w - 36, h: h * 0.11 },
          { id: 3, name: 'Valley Basin', x: 18, y: h * 0.58, w: w - 36, h: h * 0.12 },
        ]
      : [
          { id: 0, name: 'Upper Ridge',   x: leftPad,                  y: h * 0.165, w: safeHillW * 0.80, h: h * 0.145 },
          { id: 1, name: 'Cedar Step',    x: leftPad + safeHillW * 0.06, y: h * 0.345, w: safeHillW * 0.86, h: h * 0.148 },
          { id: 2, name: 'Lantern Shelf', x: leftPad + safeHillW * 0.02, y: h * 0.530, w: safeHillW * 0.88, h: h * 0.152 },
          { id: 3, name: 'Valley Basin',  x: leftPad + safeHillW * 0.10, y: h * 0.718, w: safeHillW * 0.84, h: h * 0.165 },
        ];

    // Sluice gate anchor coordinates sitting right on the lower bund edge of Terraces 0, 1, 2
    const gates = [
      { id: 0, label: 'I',   x: terraces[0].x + terraces[0].w * 0.62, y: terraces[0].y + terraces[0].h, w: 54, h: 26 },
      { id: 1, label: 'II',  x: terraces[1].x + terraces[1].w * 0.36, y: terraces[1].y + terraces[1].h, w: 54, h: 26 },
      { id: 2, label: 'III', x: terraces[2].x + terraces[2].w * 0.66, y: terraces[2].y + terraces[2].h, w: 54, h: 26 },
    ];

    // Lower valley spillway draining Terrace 3 off the bottom edge
    const outflow = {
      x: terraces[3].x + terraces[3].w * 0.44,
      y: terraces[3].y + terraces[3].h,
      w: 62,
    };

    // Foreground Heavy Brass Lever pedestal on lower-right stone terrace deck
    const leverR = isNarrow ? MP.clamp(w * 0.16, 56, 74) : MP.clamp(Math.min(w, h) * 0.145, 86, 124);
    const leverX = isNarrow ? w * 0.5 : w - Math.max(leverR * 1.48, w * 0.175);
    const leverY = isNarrow ? h * 0.835 : h * 0.585;

    const lanternX = isNarrow ? w * 0.18 : leverX - leverR * 1.08;
    const lanternY = isNarrow ? h * 0.76 : leverY - leverR * 1.04;

    return { w, h, isNarrow, terraces, gates, outflow, leverX, leverY, leverR, lanternX, lanternY };
  }

  function stepPhase2(s, dt, layout, audio, keysDown, onComplete) {
    s.time += dt;
    if (s.mode === 'playing') {
      s.playElapsed += dt;
      // Rain gradually intensifies over time into a rich monsoon drizzle
      s.drizzleIntensity = MP.lerp(s.drizzleIntensity, 0.9, dt * 0.045);
      audio.setRainIntensity(0.38 + s.drizzleIntensity * 0.28, 2800 + s.drizzleIntensity * 1400);
    } else if (s.mode === 'complete') {
      // Gentle calming drizzle break after equilibrium is reached
      s.drizzleIntensity = MP.lerp(s.drizzleIntensity, 0.36, dt * 0.35);
      audio.setRainIntensity(0.34, 2400);
    }

    // Spawn ambient ripples across all 4 flooded terraces
    s.rippleTimer -= dt;
    const spawnGap = MP.lerp(0.16, 0.055, s.drizzleIntensity);
    if (s.rippleTimer <= 0) {
      s.rippleTimer = spawnGap * (0.7 + Math.random() * 0.6);
      const t = layout.terraces[Math.floor(Math.random() * 4)];
      const rx = t.x + 16 + Math.random() * (t.w - 32);
      const ry = t.y + 10 + Math.random() * (t.h - 20);
      if (s.ripples.length > 56) s.ripples.shift();
      s.ripples.push({
        x: rx, y: ry, r: 1.5,
        maxR: 12 + Math.random() * 20,
        age: 0, life: 0.9 + Math.random() * 0.6,
        alpha: 0.18 + s.drizzleIntensity * 0.18,
      });
      if (s.mode === 'playing' && Math.random() < 0.18) {
        audio.playRaindrop((rx / Math.max(1, layout.w)) * 2 - 1, 0.24 + s.drizzleIntensity * 0.22);
      }
    }

    for (let i = s.ripples.length - 1; i >= 0; i--) {
      const rp = s.ripples[i];
      rp.age += dt;
      const p = rp.age / rp.life;
      rp.r = MP.lerp(1.5, rp.maxR, 1 - Math.pow(1 - p, 2));
      if (rp.age >= rp.life) s.ripples.splice(i, 1);
    }

    // Keyboard turning for heavy brass lever (Right/D/Down = open clockwise, Left/A/Up = close CCW)
    if (s.mode === 'playing') {
      let dir = 0;
      if (keysDown.has('arrowright') || keysDown.has('d') || keysDown.has('arrowdown') || keysDown.has('s')) dir += 1;
      if (keysDown.has('arrowleft') || keysDown.has('a') || keysDown.has('arrowup') || keysDown.has('w')) dir -= 1;
      if (dir !== 0) {
        s.hasInteracted = true;
        // Heavy hydraulic resistance near full gate open/closed
        s.leverVel += dir * 3.8 * dt;
      }
    }

    // Heavy rotational inertia & damping
    const damp = Math.exp(-4.2 * dt);
    if (!s.draggingLever) {
      s.leverAngle += s.leverVel * dt;
      s.leverVel *= damp;
      if (Math.abs(s.leverVel) < 0.004) s.leverVel = 0;
    }

    // Apply lever motion to selected sluice gate opening (0..1)
    if (s.mode === 'playing') {
      const prevTick = s.lastCrankTickIdx;
      const currTick = Math.round(s.leverAngle / 0.26);
      if (currTick !== prevTick) {
        const deltaTicks = currTick - prevTick;
        s.lastCrankTickIdx = currTick;
        audio.playHeavyCrank(Math.min(1, Math.abs(s.leverVel) * 0.45 + 0.25));
        const gIdx = s.selectedGate;
        // Each ratchet detent smoothly shifts the engaged hoist sluice
        s.gates[gIdx] = MP.clamp(s.gates[gIdx] + deltaTicks * 0.068, 0, 1);
        s.gearAngle += deltaTicks * 0.28;
      }
    } else if (s.mode === 'intro') {
      // Gentle living sway before user begins
      s.leverAngle = -0.75 + Math.sin(s.time * 0.8) * 0.04;
    }

    // Smooth visual gear coupling during active drag
    if (s.draggingLever) {
      s.gearAngle = MP.lerp(s.gearAngle, s.leverAngle * 1.12, Math.min(1, dt * 10));
    }

    // Hydraulic terrace water simulation (only progresses actively during playing & gentle calm after complete)
    const rainMul = s.mode === 'playing' ? (0.72 + s.drizzleIntensity * 0.30) : (s.mode === 'complete' ? 0.55 : 0.0);
    if (rainMul > 0) {
      // Monsoon rain inflow — strongest on upper ridge (catching hillside runoff)
      // At equilibrium (L=0.50, rainMul=1.0), total inflow = 0.068; sweet-spot weirs ≈ 45–68%
      const inflow = [
        0.032 * rainMul,
        0.015 * rainMul,
        0.012 * rainMul,
        0.009 * rainMul,
      ];

      // Inter-terrace sluice transfer rates proportional to gate opening & upstream head pressure
      const f01 = s.gates[0] * (0.046 + s.levels[0] * 0.068) * (s.levels[0] > 0.05 ? 1 : 0);
      const f12 = s.gates[1] * (0.056 + s.levels[1] * 0.062) * (s.levels[1] > 0.05 ? 1 : 0);
      const f23 = s.gates[2] * (0.066 + s.levels[2] * 0.064) * (s.levels[2] > 0.05 ? 1 : 0);
      // Natural valley outflow weir at bottom of Terrace 4 (self-regulates cleanly around 0.50)
      const fOut = 0.040 + s.levels[3] * 0.060;

      const d0 = inflow[0] - f01;
      const d1 = inflow[1] + f01 - f12;
      const d2 = inflow[2] + f12 - f23;
      const d3 = inflow[3] + f23 - fOut;

      s.levels[0] = MP.clamp(s.levels[0] + d0 * dt, 0.04, 1.0);
      s.levels[1] = MP.clamp(s.levels[1] + d1 * dt, 0.04, 1.0);
      s.levels[2] = MP.clamp(s.levels[2] + d2 * dt, 0.04, 1.0);
      s.levels[3] = MP.clamp(s.levels[3] + d3 * dt, 0.04, 1.0);

      // Modulate rushing cascade audio based on combined sluice flow
      const flowEnergy = MP.clamp((f01 + f12 + f23) * 4.5, 0, 1);
      audio.setSluiceFlow(s.mode === 'playing' ? flowEnergy : flowEnergy * 0.45);

      // Check overflow warning & equilibrium target hold
      s.overflowWarn = s.levels.some((lv) => lv >= 0.93);
      const inBand = s.levels.every((lv) => lv >= TARGET_MIN && lv <= TARGET_MAX);
      s.allBalanced = inBand;

      if (s.mode === 'playing') {
        if (inBand) {
          s.equilibriumTimer = Math.min(EQUILIBRIUM_HOLD_SEC, s.equilibriumTimer + dt);
          audio.setProximityResonance(s.equilibriumTimer / EQUILIBRIUM_HOLD_SEC);
          if (s.equilibriumTimer >= EQUILIBRIUM_HOLD_SEC && !s.completeShown) {
            s.completeShown = true;
            s.mode = 'complete';
            audio.setProximityResonance(0);
            audio.playPhase2Complete();
            if (onComplete) onComplete();
          }
        } else {
          s.equilibriumTimer = Math.max(0, s.equilibriumTimer - dt * 0.6);
          const nearCount = s.levels.filter((lv) => lv >= TARGET_MIN - 0.05 && lv <= TARGET_MAX + 0.05).length;
          audio.setProximityResonance((nearCount / 4) * 0.32);
        }
      }
    }
  }

  function levelColorState(lv) {
    if (lv >= 0.88) return 'high';
    if (lv >= TARGET_MIN && lv <= TARGET_MAX) return 'balanced';
    if (lv > TARGET_MAX) return 'rising';
    return 'low';
  }

  function drawHillsideBackdrop(ctx, s, layout) {
    const { w, h } = layout;
    const t = s.time;

    // Lush twilight-emerald monsoon sky & distant terraced ridge
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#0f2229');
    sky.addColorStop(0.22, '#183439');
    sky.addColorStop(0.55, '#19372e');
    sky.addColorStop(1, '#0c1c17');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Distant lush hillside silhouettes rising behind the upper paddy ridge
    ctx.fillStyle = '#152e27';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.24);
    ctx.quadraticCurveTo(w * 0.22, h * 0.04, w * 0.48, h * 0.14);
    ctx.quadraticCurveTo(w * 0.76, h * 0.02, w, h * 0.18);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Closer foliage contour bank
    ctx.fillStyle = '#1b3b2c';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.20);
    ctx.quadraticCurveTo(w * 0.18, h * 0.09, w * 0.42, h * 0.16);
    ctx.quadraticCurveTo(w * 0.72, h * 0.08, w, h * 0.22);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Drifting low-hanging monsoon mountain mist ribbons
    s.props.mistBands.forEach((m) => {
      const mx = (((m.x + t * m.speed) % 1.4) - 0.2) * w;
      const my = m.y * h;
      const mg = ctx.createRadialGradient(mx, my, 12, mx, my, m.rx);
      mg.addColorStop(0, `rgba(176, 212, 216, ${m.alpha * (0.7 + s.drizzleIntensity * 0.5)})`);
      mg.addColorStop(1, 'rgba(176, 212, 216, 0)');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.ellipse(mx, my, m.rx, m.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function roundedRectPath(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w * 0.4, h * 0.4);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }

  function drawTerraces(ctx, s, layout) {
    const t = s.time;

    layout.terraces.forEach((tr, ti) => {
      const lv = s.levels[ti];
      const status = levelColorState(lv);

      // Thick wet mossy retaining stone wall beneath each terrace basin
      const wallH = 26;
      const wallGrad = ctx.createLinearGradient(tr.x, tr.y + tr.h - 6, tr.x, tr.y + tr.h + wallH);
      wallGrad.addColorStop(0, '#364d3b');
      wallGrad.addColorStop(0.35, '#2b3a33');
      wallGrad.addColorStop(1, '#18231e');
      ctx.fillStyle = wallGrad;
      roundedRectPath(ctx, tr.x - 6, tr.y + 8, tr.w + 12, tr.h + wallH - 6, 18);
      ctx.fill();

      // Subtle stone block seams along retaining face
      ctx.strokeStyle = 'rgba(10, 18, 16, 0.42)';
      ctx.lineWidth = 1.2;
      for (let bx = tr.x + 28; bx < tr.x + tr.w - 16; bx += 42) {
        ctx.beginPath();
        ctx.moveTo(bx, tr.y + tr.h - 2);
        ctx.lineTo(bx, tr.y + tr.h + wallH - 2);
        ctx.stroke();
      }

      // Overflow weeping trickles spilling over the mossy wall if terrace is too full (>0.86)
      if (lv > 0.84) {
        const spillAlpha = MP.clamp((lv - 0.84) / 0.16, 0, 1);
        ctx.save();
        ctx.strokeStyle = `rgba(218, 245, 255, ${0.42 * spillAlpha})`;
        ctx.lineWidth = 2.0;
        for (let i = 0; i < 6; i++) {
          const wx = tr.x + tr.w * (0.12 + i * 0.15) + Math.sin(t * 2 + i) * 2;
          const off = (t * 68 + i * 19) % wallH;
          ctx.beginPath();
          ctx.moveTo(wx, tr.y + tr.h + 2);
          ctx.lineTo(wx, tr.y + tr.h + 6 + off * 0.75);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Flooded paddy water basin surface — shifts richer brighter teal-blue as water deepens!
      ctx.save();
      roundedRectPath(ctx, tr.x, tr.y, tr.w, tr.h, 16);
      ctx.clip();

      const waterGrad = ctx.createLinearGradient(tr.x, tr.y, tr.x, tr.y + tr.h);
      if (status === 'high') {
        waterGrad.addColorStop(0, '#3a6e7e');
        waterGrad.addColorStop(0.55, '#295261');
        waterGrad.addColorStop(1, '#1a3b48');
      } else if (status === 'balanced') {
        waterGrad.addColorStop(0, '#2a5f66');
        waterGrad.addColorStop(0.55, '#1d484d');
        waterGrad.addColorStop(1, '#133336');
      } else {
        waterGrad.addColorStop(0, '#204a4d');
        waterGrad.addColorStop(0.55, '#17383a');
        waterGrad.addColorStop(1, '#102629');
      }
      ctx.fillStyle = waterGrad;
      ctx.fillRect(tr.x, tr.y, tr.w, tr.h);

      // Dynamic water-level sky sheen band rising up the basin visually
      const fillY = tr.y + tr.h * (1 - lv * 0.88);
      const sheen = ctx.createLinearGradient(tr.x, fillY, tr.x, tr.y + tr.h);
      sheen.addColorStop(0, status === 'high' ? 'rgba(255, 200, 146, 0.28)' : 'rgba(182, 232, 240, 0.22)');
      sheen.addColorStop(1, 'rgba(120, 194, 204, 0.04)');
      ctx.fillStyle = sheen;
      ctx.fillRect(tr.x, fillY, tr.w, tr.y + tr.h - fillY);

      // Soft horizontal meniscus line indicating water height inside basin
      ctx.strokeStyle = status === 'high'
        ? `rgba(255, 204, 138, ${0.45 + 0.25 * Math.sin(t * 6)})`
        : status === 'balanced'
          ? 'rgba(154, 238, 192, 0.36)'
          : 'rgba(168, 220, 232, 0.24)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(tr.x, fillY);
      ctx.lineTo(tr.x + tr.w, fillY);
      ctx.stroke();

      // Expanding raindrop ripples clipped to this paddy basin
      for (let i = 0; i < s.ripples.length; i++) {
        const rp = s.ripples[i];
        if (rp.x >= tr.x - rp.maxR && rp.x <= tr.x + tr.w + rp.maxR && rp.y >= tr.y - rp.maxR && rp.y <= tr.y + tr.h + rp.maxR) {
          const life = rp.age / rp.life;
          ctx.strokeStyle = `rgba(202, 238, 248, ${(1 - life) * (1 - life) * rp.alpha})`;
          ctx.lineWidth = 1.05;
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // Lush swaying emerald rice tufts (slightly submerged as water depth increases!)
      const submergeScale = 1.0 - lv * 0.28;
      const swayBase = 2.6 + s.drizzleIntensity * 3.0;
      const tufts = s.props.tuftsByTerrace[ti];
      ctx.lineCap = 'round';
      for (let i = 0; i < tufts.length; i++) {
        const tf = tufts[i];
        const sx = tr.x + 14 + tf.u * (tr.w - 28);
        const sy = tr.y + 12 + tf.v * (tr.h - 18);
        const sway = Math.sin(t * 2.1 + tf.phase + tf.u * 6) * swayBase;
        for (let b = 0; b < tf.blades; b++) {
          const a = -Math.PI * 0.5 + (b - (tf.blades - 1) / 2) * 0.3;
          const len = tf.len * submergeScale;
          ctx.strokeStyle = tf.shade > 0.6 ? '#76b97d' : tf.shade > 0.3 ? '#4f8c5b' : '#326341';
          ctx.lineWidth = 1.65;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.quadraticCurveTo(sx + Math.cos(a) * len * 0.4 + sway * 0.4, sy + Math.sin(a) * len * 0.5, sx + Math.cos(a) * len + sway, sy + Math.sin(a) * len);
          ctx.stroke();
        }
      }
      ctx.restore();

      // Raised mossy earthen bund rim stroke framing the terrace
      roundedRectPath(ctx, tr.x, tr.y, tr.w, tr.h, 16);
      ctx.strokeStyle = status === 'high'
        ? `rgba(255, 192, 122, ${0.58 + 0.3 * Math.sin(t * 7)})`
        : status === 'balanced'
          ? 'rgba(132, 224, 168, 0.52)'
          : '#3d5c43';
      ctx.lineWidth = status === 'high' ? 3.2 : 2.6;
      ctx.stroke();

      // Subtle terrace label etched on left corner
      ctx.font = '500 10px "Inter", system-ui, sans-serif';
      ctx.fillStyle = status === 'balanced' ? 'rgba(202, 250, 218, 0.85)' : 'rgba(232, 224, 200, 0.66)';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(tr.name.toUpperCase(), tr.x + 14, tr.y + 8);

      // Diegetic Brass Water-Gauge Pillar right on the terrace's right bund edge
      drawTerraceGauge(ctx, tr.x + tr.w - 22, tr.y + 12, tr.h - 24, lv, status, t);
    });

    // Little fern & moss tufts dotting bund crests
    s.props.ferns.forEach((f) => {
      const tr = layout.terraces[f.ti];
      const fx = tr.x + f.u * tr.w;
      const fy = tr.y + 2;
      ctx.fillStyle = f.shade > 0.5 ? 'rgba(72, 118, 68, 0.58)' : 'rgba(46, 82, 48, 0.62)';
      ctx.beginPath();
      ctx.ellipse(fx, fy, f.size, f.size * 0.44, 0, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawTerraceGauge(ctx, x, y, h, lv, status, t) {
    const gw = 9;
    // Recessed brass gauge tube
    ctx.fillStyle = 'rgba(10, 20, 20, 0.72)';
    roundedRectPath(ctx, x, y, gw, h, 4);
    ctx.fill();

    // Sweet-spot target band marked cleanly in gold/emerald
    const targetTop = y + h * (1 - TARGET_MAX);
    const targetBot = y + h * (1 - TARGET_MIN);
    ctx.fillStyle = 'rgba(130, 224, 168, 0.24)';
    ctx.fillRect(x + 1, targetTop, gw - 2, targetBot - targetTop);
    ctx.strokeStyle = 'rgba(242, 207, 132, 0.75)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x - 3, targetTop);
    ctx.lineTo(x + gw + 3, targetTop);
    ctx.moveTo(x - 3, targetBot);
    ctx.lineTo(x + gw + 3, targetBot);
    ctx.stroke();

    // Live water fill inside brass sight-glass
    const fillH = Math.max(3, h * lv);
    const fy = y + h - fillH;
    ctx.fillStyle = status === 'high'
      ? (Math.sin(t * 8) > 0 ? '#ff9f6e' : '#f2c170')
      : status === 'balanced'
        ? '#7ee0a8'
        : '#6cc0dc';
    roundedRectPath(ctx, x + 1.5, fy, gw - 3, fillH, 3);
    ctx.fill();

    // Outer brass tube frame
    roundedRectPath(ctx, x, y, gw, h, 4);
    ctx.strokeStyle = status === 'balanced' ? 'rgba(202, 250, 218, 0.85)' : 'rgba(214, 170, 92, 0.65)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  function drawSluicesAndCascades(ctx, s, layout) {
    const t = s.time;

    layout.gates.forEach((g, idx) => {
      const open = s.gates[idx];
      const selected = s.selectedGate === idx;
      const hovered = s.hoverGate === idx;
      const nextTr = layout.terraces[idx + 1];
      const cascadeH = Math.max(24, nextTr.y - g.y + 18);

      // Animated rushing waterfall pouring from this sluice into the terrace below!
      if (open > 0.03) {
        ctx.save();
        const streamW = (g.w * 0.68) * (0.35 + open * 0.65);
        const sg = ctx.createLinearGradient(g.x, g.y, g.x, g.y + cascadeH);
        sg.addColorStop(0, `rgba(212, 244, 255, ${0.72 * open})`);
        sg.addColorStop(0.55, `rgba(136, 208, 224, ${0.52 * open})`);
        sg.addColorStop(1, `rgba(182, 234, 246, ${0.15 * open})`);
        ctx.fillStyle = sg;
        ctx.fillRect(g.x - streamW * 0.5, g.y + 2, streamW, cascadeH);

        // Moving white foam lines plunging down the cascade
        ctx.strokeStyle = `rgba(242, 252, 255, ${0.65 * open})`;
        ctx.lineWidth = 1.5;
        for (let k = 0; k < 5; k++) {
          const lx = g.x + ((k - 2) / 2.6) * streamW * 0.72;
          const off = ((t * (120 + open * 95) + k * 17) % cascadeH);
          ctx.beginPath();
          ctx.moveTo(lx, g.y + 2 + off * 0.7);
          ctx.lineTo(lx, g.y + 2 + Math.min(cascadeH, off * 0.7 + 12));
          ctx.stroke();
        }

        // Splash foam cloud where waterfall hits the lower terrace basin
        const splashY = nextTr.y + 6;
        const splashR = 10 + open * 18 + Math.sin(t * 9 + idx) * 2.5;
        const fg = ctx.createRadialGradient(g.x, splashY, 2, g.x, splashY, splashR);
        fg.addColorStop(0, `rgba(225, 248, 255, ${0.52 * open})`);
        fg.addColorStop(1, 'rgba(180, 230, 242, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.ellipse(g.x, splashY, splashR * 1.4, splashR * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Stone sluice pier frame
      const gx = g.x - g.w * 0.5;
      const gy = g.y - g.h * 0.5;
      ctx.fillStyle = '#253134';
      ctx.strokeStyle = selected
        ? '#f6d488'
        : hovered
          ? 'rgba(242, 207, 132, 0.78)'
          : 'rgba(148, 194, 204, 0.34)';
      ctx.lineWidth = selected ? 2.4 : 1.4;
      roundedRectPath(ctx, gx - 5, gy - 4, g.w + 10, g.h + 8, 6);
      ctx.fill();
      ctx.stroke();

      // Recessed timber weir door that lifts upward visibly as gate opens (0..1)
      ctx.save();
      ctx.beginPath();
      ctx.rect(gx + 2, gy + 1, g.w - 4, g.h - 2);
      ctx.clip();
      const darkBacking = ctx.createLinearGradient(0, gy, 0, gy + g.h);
      darkBacking.addColorStop(0, '#0e262d');
      darkBacking.addColorStop(1, '#326c7d');
      ctx.fillStyle = darkBacking;
      ctx.fillRect(gx + 2, gy + 1, g.w - 4, g.h - 2);

      const doorY = gy + 1 - open * (g.h - 5);
      ctx.fillStyle = '#4e3a2b';
      ctx.fillRect(gx + 2, doorY, g.w - 4, g.h - 2);
      ctx.fillStyle = '#22282b';
      ctx.fillRect(gx + 2, doorY + 7, g.w - 4, 3);
      ctx.fillRect(gx + 2, doorY + 15, g.w - 4, 3);
      ctx.restore();

      // Roman numeral brass selector badge perched right above each sluice gate
      const by = gy - 14;
      ctx.fillStyle = selected ? '#d4a657' : 'rgba(16, 30, 34, 0.85)';
      ctx.strokeStyle = selected ? '#fff1cb' : 'rgba(212, 166, 87, 0.5)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(g.x, by, 10.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.font = '600 10px "Cinzel", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = selected ? '#16201f' : '#f2d99c';
      ctx.fillText(g.label, g.x, by + 0.5);

      // Tiny % readout tucked beside badge when selected
      if (selected || open > 0.05) {
        ctx.font = '500 9.5px "Inter", system-ui, sans-serif';
        ctx.fillStyle = selected ? '#ffe9b2' : 'rgba(210, 232, 236, 0.72)';
        ctx.textAlign = 'left';
        ctx.fillText(`${Math.round(open * 100)}%`, g.x + 15, by + 0.5);
      }

      // Highlight aura when engaged
      if (selected) {
        ctx.save();
        ctx.strokeStyle = `rgba(246, 212, 134, ${0.32 + 0.16 * Math.sin(t * 4)})`;
        ctx.lineWidth = 1.5;
        roundedRectPath(ctx, gx - 9, gy - 8, g.w + 18, g.h + 16, 9);
        ctx.stroke();
        ctx.restore();
      }
    });

    // Lower valley outflow spillway stream running off bottom edge
    const of = layout.outflow;
    const outFlow = MP.clamp(s.levels[3] * 1.15, 0.15, 1);
    ctx.save();
    const og = ctx.createLinearGradient(of.x, of.y, of.x, layout.h);
    og.addColorStop(0, `rgba(182, 232, 246, ${0.52 * outFlow})`);
    og.addColorStop(1, `rgba(82, 152, 174, ${0.22 * outFlow})`);
    ctx.fillStyle = og;
    ctx.fillRect(of.x - of.w * 0.36, of.y, of.w * 0.72, layout.h - of.y);
    ctx.restore();
  }

  function drawHoistChains(ctx, s, layout) {
    // Draw taut bronze pulley chains connecting the heavy brass drum to all 3 sluice gates
    layout.gates.forEach((g, idx) => {
      const active = s.selectedGate === idx;
      const sx = layout.leverX - layout.leverR * 0.72;
      const sy = layout.leverY - layout.leverR * 0.36 + idx * 18;
      const ex = g.x + g.w * 0.5 + 4;
      const ey = g.y;
      const mx = (sx + ex) * 0.5 + 18;
      const my = Math.min(sy, ey) - 18 + (1 - s.gates[idx]) * 14;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(mx, my, ex, ey);
      ctx.strokeStyle = active ? 'rgba(246, 208, 126, 0.78)' : 'rgba(130, 124, 96, 0.28)';
      ctx.lineWidth = active ? 2.6 : 1.5;
      ctx.setLineDash(active ? [6, 4] : [4, 6]);
      ctx.lineDashOffset = active ? -s.gearAngle * 14 : 0;
      ctx.stroke();
      ctx.restore();
    });
  }

  function drawHeavyBrassLever(ctx, s, layout) {
    const { leverX: cx, leverY: cy, leverR: R, lanternX, lanternY } = layout;
    const t = s.time;

    // Warm terrace oil lantern perched beside the lever housing
    const flick = 0.93 + 0.07 * Math.sin(t * 8.4) + 0.03 * Math.sin(t * 19.2);
    const lGlow = ctx.createRadialGradient(lanternX, lanternY, 2, lanternX, lanternY, 84 * flick);
    lGlow.addColorStop(0, 'rgba(255, 224, 152, 0.72)');
    lGlow.addColorStop(0.26, 'rgba(234, 156, 62, 0.28)');
    lGlow.addColorStop(1, 'rgba(180, 108, 42, 0)');
    ctx.fillStyle = lGlow;
    ctx.beginPath();
    ctx.arc(lanternX, lanternY, 84 * flick, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#d4a657';
    ctx.beginPath();
    ctx.arc(lanternX, lanternY, 7.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff5d4';
    ctx.beginPath();
    ctx.arc(lanternX, lanternY, 3.6 * flick, 0, Math.PI * 2);
    ctx.fill();

    // Heavy stone pedestal platform beneath the brass gear drum
    ctx.save();
    ctx.translate(cx, cy);
    const padShadow = ctx.createRadialGradient(0, 6, R * 0.7, 0, 8, R * 1.25);
    padShadow.addColorStop(0, 'rgba(4, 10, 10, 0.72)');
    padShadow.addColorStop(1, 'rgba(4, 10, 10, 0)');
    ctx.fillStyle = padShadow;
    ctx.beginPath();
    ctx.arc(0, 8, R * 1.25, 0, Math.PI * 2);
    ctx.fill();

    // Octagonal wet granite base
    ctx.fillStyle = '#242e30';
    ctx.strokeStyle = 'rgba(154, 194, 200, 0.22)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + Math.PI / 8;
      const px = Math.cos(a) * R * 1.09;
      const py = Math.sin(a) * R * 1.09;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Equilibrium hold progress ring hugging the pedestal outer rim
    const eqFrac = MP.clamp(s.equilibriumTimer / EQUILIBRIUM_HOLD_SEC, 0, 1);
    ctx.beginPath();
    ctx.arc(0, 0, R * 1.015, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(214, 170, 92, 0.22)';
    ctx.lineWidth = 5;
    ctx.stroke();

    if (eqFrac > 0.01 || s.mode === 'complete') {
      const endA = -Math.PI / 2 + Math.PI * 2 * (s.mode === 'complete' ? 1 : eqFrac);
      ctx.save();
      ctx.strokeStyle = '#8cf0b4';
      ctx.lineWidth = 5.5;
      ctx.lineCap = 'round';
      ctx.shadowColor = '#78eab0';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(0, 0, R * 1.015, -Math.PI / 2, endA);
      ctx.stroke();
      ctx.restore();
    }

    // Rotating toothed bronze spur gear inside housing
    ctx.save();
    ctx.rotate(s.gearAngle);
    const teeth = 16;
    ctx.fillStyle = '#8b6327';
    ctx.strokeStyle = 'rgba(42, 26, 8, 0.8)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let i = 0; i < teeth * 2; i++) {
      const a = (i * Math.PI) / teeth;
      const rr = i % 2 === 0 ? R * 0.92 : R * 0.81;
      const px = Math.cos(a) * rr;
      const py = Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner recessed gear plate
    const plateGrad = ctx.createRadialGradient(-R * 0.22, -R * 0.22, R * 0.08, 0, 0, R * 0.78);
    plateGrad.addColorStop(0, '#c89b4b');
    plateGrad.addColorStop(0.55, '#7c5822');
    plateGrad.addColorStop(1, '#3d2a0f');
    ctx.fillStyle = plateGrad;
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.74, 0, Math.PI * 2);
    ctx.fill();

    // 4 heavy spoked cutouts
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle = '#152224';
      ctx.beginPath();
      ctx.arc(R * 0.44, 0, R * 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(242, 207, 132, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // Outer brass bezel collar highlighting hover/drag
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.95, 0, Math.PI * 2);
    ctx.strokeStyle = (s.draggingLever || s.hoverLever)
      ? 'rgba(255, 236, 184, 0.95)'
      : 'rgba(218, 174, 96, 0.45)';
    ctx.lineWidth = (s.draggingLever || s.hoverLever) ? 2.6 : 1.5;
    ctx.stroke();

    // Subtle open/close curved cue arrows around the brass capstan
    if (s.mode === 'playing') {
      const aAlpha = s.hoverLever || s.draggingLever ? 0.62 : (!s.hasInteracted ? 0.28 + 0.14 * Math.sin(t * 3) : 0.18);
      ctx.save();
      ctx.strokeStyle = `rgba(246, 214, 144, ${aAlpha})`;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, R * 1.19, -Math.PI * 0.62, -Math.PI * 0.16);
      ctx.stroke();
      ctx.restore();
    }

    // THE HEAVY BRASS LEVER ARM & OILED OAK HANDLE
    ctx.save();
    ctx.rotate(s.leverAngle);

    // Cast shadow beneath lever beam
    ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
    ctx.beginPath();
    ctx.moveTo(-R * 0.14, 4);
    ctx.lineTo(R * 1.05, 8);
    ctx.lineTo(R * 1.05, -2);
    ctx.lineTo(-R * 0.14, -8);
    ctx.closePath();
    ctx.fill();

    // Heavy tapered cast-brass beam arm
    const armGrad = ctx.createLinearGradient(0, -14, 0, 14);
    armGrad.addColorStop(0, '#f5d488');
    armGrad.addColorStop(0.5, '#c49342');
    armGrad.addColorStop(1, '#6c4c1b');
    ctx.fillStyle = armGrad;
    ctx.strokeStyle = 'rgba(42, 26, 8, 0.85)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-R * 0.16, -R * 0.12);
    ctx.lineTo(R * 0.94, -R * 0.065);
    ctx.lineTo(R * 0.94, R * 0.065);
    ctx.lineTo(-R * 0.16, R * 0.12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Rivets along lever arm
    [0.24, 0.48, 0.72].forEach((rr) => {
      ctx.fillStyle = '#ffe5a6';
      ctx.beginPath();
      ctx.arc(R * rr, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
    });

    // Heavy turned oak & brass grip handle knob
    const gx = R * 0.96;
    const gripGrad = ctx.createRadialGradient(gx - 5, -5, 2, gx, 0, R * 0.22);
    gripGrad.addColorStop(0, '#b57b48');
    gripGrad.addColorStop(0.55, '#6e4526');
    gripGrad.addColorStop(1, '#341e0e');
    ctx.fillStyle = gripGrad;
    ctx.beginPath();
    ctx.arc(gx, 0, R * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = (s.hoverLever || s.draggingLever) ? '#fff2cc' : '#d6aa5c';
    ctx.lineWidth = (s.hoverLever || s.draggingLever) ? 2.8 : 2.0;
    ctx.stroke();

    // Central brass end-cap rivet on handle
    ctx.fillStyle = '#f2cf84';
    ctx.beginPath();
    ctx.arc(gx, 0, R * 0.068, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Central axle boss & status jewel (shows live equilibrium/sluice gate state)
    ctx.fillStyle = '#c89b4c';
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(40, 24, 8, 0.88)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    const coreColor = s.allBalanced || s.mode === 'complete'
      ? '#9ff5c4'
      : s.overflowWarn
        ? '#ff9d6e'
        : '#f6d486';
    ctx.fillStyle = coreColor;
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.095, 0, Math.PI * 2);
    ctx.fill();

    // Subtle gate readout right under pedestal
    ctx.font = '600 10.5px "Inter", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#f2d99c';
    const selLabel = layout.gates[s.selectedGate].label;
    ctx.fillText(`WEIR ${selLabel} · ${Math.round(s.gates[s.selectedGate] * 100)}%`, 0, R * 1.18);

    ctx.font = '400 10px "Cormorant Garamond", serif';
    ctx.fillStyle = 'rgba(232, 224, 200, 0.72)';
    ctx.fillText('Turn lever CW to open · CCW to close', 0, R * 1.33);

    ctx.restore();
  }

  function drawHeavyRain(ctx, s, layout) {
    const { w, h } = layout;
    const t = s.time;
    const inten = s.drizzleIntensity;

    ctx.save();
    ctx.lineWidth = 1;
    s.props.rainFar.forEach((d) => {
      const px = ((d.x + t * d.speed * 0.22) % 1.15 - 0.075) * w;
      const py = ((d.y + t * d.speed) % 1.15 - 0.075) * h;
      ctx.strokeStyle = `rgba(196, 232, 240, ${d.alpha * (0.55 + inten * 0.75)})`;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + d.len * 0.24, py + d.len);
      ctx.stroke();
    });

    ctx.lineWidth = 1.25;
    s.props.rainNear.forEach((d) => {
      const px = ((d.x + t * d.speed * 0.26) % 1.18 - 0.09) * w;
      const py = ((d.y + t * d.speed) % 1.18 - 0.09) * h;
      ctx.strokeStyle = `rgba(218, 244, 252, ${d.alpha * (0.45 + inten * 0.85)})`;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + d.len * 0.27, py + d.len);
      ctx.stroke();
    });
    ctx.restore();
  }

  function renderPhase2(ctx, s, layout) {
    drawHillsideBackdrop(ctx, s, layout);
    drawTerraces(ctx, s, layout);
    drawHoistChains(ctx, s, layout);
    drawSluicesAndCascades(ctx, s, layout);
    drawHeavyBrassLever(ctx, s, layout);
    drawHeavyRain(ctx, s, layout);

    // Subtle rain-soaked edge vignette
    const vig = ctx.createRadialGradient(
      layout.w * 0.46, layout.h * 0.48, Math.min(layout.w, layout.h) * 0.34,
      layout.w * 0.5, layout.h * 0.5, Math.max(layout.w, layout.h) * 0.78
    );
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(4, 12, 10, 0.5)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, layout.w, layout.h);
  }

  function hitTestGate(s, layout, x, y) {
    for (let i = 0; i < layout.gates.length; i++) {
      const g = layout.gates[i];
      if (Math.abs(x - g.x) <= g.w * 0.72 && Math.abs(y - (g.y - 4)) <= g.h * 1.15) {
        return i;
      }
    }
    return -1;
  }

  function hitTestLever(layout, x, y) {
    const d = Math.hypot(x - layout.leverX, y - layout.leverY);
    return d <= layout.leverR * 1.24;
  }

  MP.Phase2 = {
    TARGET_MIN,
    TARGET_MAX,
    EQUILIBRIUM_HOLD_SEC,
    createState: createPhase2State,
    reset: resetPhase2,
    computeLayout,
    step: stepPhase2,
    render: renderPhase2,
    hitTestGate,
    hitTestLever,
  };
})(window);
