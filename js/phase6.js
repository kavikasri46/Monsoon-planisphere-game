(function (global) {
  const MP = (global.MP = global.MP || {});

  const ALIGN_SNAP_RAD = (4.2 * Math.PI) / 180;
  const ALIGN_MAGNET_RAD = (11.5 * Math.PI) / 180;

  // 3 split constellation stars on each half-wheel that reunite across the vertical seam!
  const LEFT_STARS = [
    { a: -Math.PI * 0.72, r: 0.68, name: 'Vega-I' },
    { a: Math.PI,         r: 0.68, name: 'Mirfak' },
    { a: Math.PI * 0.72,  r: 0.68, name: 'Altair-I' },
  ];
  const RIGHT_STARS = [
    { a: -Math.PI * 0.28, r: 0.68, name: 'Vega-II' },
    { a: 0,               r: 0.68, name: 'Caph' },
    { a: Math.PI * 0.28,  r: 0.68, name: 'Altair-II' },
  ];

  function createPhase6State(seed = 66103) {
    const rand = MP.seededRandom(seed);

    const rain = [];
    for (let i = 0; i < 120; i++) {
      rain.push({
        x: rand(),
        y: rand(),
        speed: 0.68 + rand() * 0.45,
        len: 16 + rand() * 20,
        alpha: 0.07 + rand() * 0.13,
      });
    }

    const tufts = [0, 1, 2].map(() => {
      const list = [];
      for (let i = 0; i < 20; i++) {
        list.push({
          u: 0.08 + rand() * 0.84,
          v: 0.18 + rand() * 0.66,
          len: 9 + rand() * 10,
          phase: rand() * Math.PI * 2,
          shade: rand(),
        });
      }
      return list;
    });

    const mist = [];
    for (let i = 0; i < 6; i++) {
      mist.push({
        x: rand(),
        y: 0.08 + i * 0.07,
        rx: 180 + rand() * 220,
        ry: 28 + rand() * 34,
        speed: 0.009 + rand() * 0.012,
        alpha: 0.045 + rand() * 0.04,
      });
    }

    return {
      mode: 'intro', // 'intro' | 'playing' | 'opening' | 'complete'
      time: 0,
      playElapsed: 0,
      // Split star wheel angles (both aligned at 0!)
      angleA: 0,
      angleB: 0,
      velA: 0,
      velB: 0,
      linked: true, // ancient bronze idler water-gear meshed between A & B
      activeWheel: 'A', // 'A' | 'B'
      dragWheel: null,
      hoverTarget: null, // 'A' | 'B' | 'clutch' | null
      dragLastAngle: 0,
      lastTickA: 0,
      lastTickB: 0,
      // Rising rainwater levels in the 3 tiered cascading paddy basins
      basinLevels: [0.64, 0.56, 0.48],
      waterWheelAngle: 0,
      idlerAngle: 0,
      celebrationTimer: 0,
      completeShown: false,
      hasInteracted: false,
      ripples: [],
      rippleTimer: 0,
      props: { rain, tufts, mist },
    };
  }

  function scramblePhase6(s) {
    // Deliberately start with asymmetric offset so decoupling the bronze clutch feels immediately meaningful!
    const signA = Math.random() < 0.5 ? 1 : -1;
    const degA = 55 + Math.random() * 55;
    const extraB = 45 + Math.random() * 55;
    s.angleA = signA * ((degA * Math.PI) / 180);
    s.angleB = signA * (((degA + extraB) * Math.PI) / 180);
    s.velA = 0;
    s.velB = 0;
    s.linked = true;
    s.activeWheel = 'A';
    s.dragWheel = null;
    s.hoverTarget = null;
    s.playElapsed = 0;
    s.celebrationTimer = 0;
    s.completeShown = false;
    s.hasInteracted = false;
    s.basinLevels = [0.64, 0.56, 0.48];
    s.lastTickA = Math.round(s.angleA / ((12 * Math.PI) / 180));
    s.lastTickB = Math.round(s.angleB / ((12 * Math.PI) / 180));
  }

  function computeLayout(w, h) {
    const cx = w * 0.5;
    const isNarrow = w < 720;

    // 3 cascading tiered paddy basins stepping left-high → center-mid → right-low
    const bw = isNarrow ? w * 0.46 : Math.min(340, w * 0.29);
    const bh = isNarrow ? h * 0.125 : Math.min(118, h * 0.155);
    const basins = [
      { id: 0, name: 'Upper Cascade', x: Math.max(18, w * 0.05), y: h * 0.16, w: bw, h: bh },
      { id: 1, name: 'Middle Basin',  x: cx - bw * 0.5,         y: h * 0.275, w: bw, h: bh },
      { id: 2, name: 'Lower Mirror',  x: Math.min(w - bw - 18, w * 0.95 - bw), y: h * 0.39, w: bw, h: bh },
    ];

    // Two split brass star wheels connected horizontally by an ancient bronze water-gear idler
    const wheelR = isNarrow ? MP.clamp(w * 0.175, 62, 82) : MP.clamp(Math.min(w, h) * 0.168, 92, 134);
    const idlerR = wheelR * 0.34;
    const gapHalf = idlerR + wheelR * 0.94;
    const wheelY = isNarrow ? h * 0.725 : h * 0.72;
    const wheelA = { x: cx - gapHalf, y: wheelY, r: wheelR };
    const wheelB = { x: cx + gapHalf, y: wheelY, r: wheelR };
    const clutch = { x: cx, y: wheelY, r: idlerR };

    return { w, h, cx, isNarrow, basins, wheelA, wheelB, clutch, wheelR, idlerR };
  }

  function toggleClutch(s, audio) {
    s.linked = !s.linked;
    s.hasInteracted = true;
    audio.playGearClutchToggle(s.linked);
  }

  function applyRotationDelta(s, which, delta) {
    if (which === 'A') {
      s.angleA += delta;
      if (s.linked) {
        s.angleB -= delta; // counter-rotation through meshed bronze idler gear!
        s.idlerAngle += delta * 2.2;
      }
    } else {
      s.angleB += delta;
      if (s.linked) {
        s.angleA -= delta;
        s.idlerAngle -= delta * 2.2;
      }
    }
  }

  function stepPhase6(s, dt, layout, audio, keysDown, onComplete) {
    s.time += dt;

    // Gentle rising rainwater filling the 3 cascading paddy basins
    const rainRise = s.mode === 'complete' ? 0.25 : 1.0;
    s.waterWheelAngle += dt * (1.25 + rainRise * 0.85);
    s.basinLevels[0] = MP.clamp(0.64 + Math.sin(s.time * 0.5) * 0.08 + (s.mode === 'playing' ? 0.08 : 0), 0.45, 0.96);
    s.basinLevels[1] = MP.clamp(0.58 + Math.cos(s.time * 0.44 + 1) * 0.09 + (s.mode === 'playing' ? 0.08 : 0), 0.42, 0.94);
    s.basinLevels[2] = MP.clamp(0.54 + Math.sin(s.time * 0.38 + 2) * 0.09 + (s.mode === 'playing' ? 0.06 : 0), 0.38, 0.92);

    // Ambient cascade ripples across the 3 basins
    s.rippleTimer -= dt;
    if (s.rippleTimer <= 0) {
      s.rippleTimer = 0.14 + Math.random() * 0.16;
      const b = layout.basins[Math.floor(Math.random() * 3)];
      if (s.ripples.length > 42) s.ripples.shift();
      s.ripples.push({
        x: b.x + 14 + Math.random() * (b.w - 28),
        y: b.y + 10 + Math.random() * (b.h - 20),
        r: 1.5, maxR: 12 + Math.random() * 18,
        age: 0, life: 0.9 + Math.random() * 0.6, alpha: 0.26,
      });
    }
    for (let i = s.ripples.length - 1; i >= 0; i--) {
      const rp = s.ripples[i];
      rp.age += dt;
      const p = rp.age / rp.life;
      rp.r = MP.lerp(1.5, rp.maxR, 1 - Math.pow(1 - p, 2));
      if (rp.age >= rp.life) s.ripples.splice(i, 1);
    }

    if (s.mode === 'playing') {
      s.playElapsed += dt;
      audio.setRainIntensity(0.42, 3100);
      audio.setSluiceFlow(0.48);

      // Keyboard turning
      let dir = 0;
      if (keysDown.has('arrowleft') || keysDown.has('a')) dir -= 1;
      if (keysDown.has('arrowright') || keysDown.has('d')) dir += 1;
      if (dir !== 0) {
        s.hasInteracted = true;
        if (s.activeWheel === 'A') s.velA += dir * 2.8 * dt;
        else s.velB += dir * 2.8 * dt;
      }

      // Apply rotational inertia & damping
      const damp = Math.exp(-5.0 * dt);
      if (s.dragWheel !== 'A' && Math.abs(s.velA) > 0.002) {
        applyRotationDelta(s, 'A', s.velA * dt);
        s.velA *= damp;
      } else if (s.dragWheel !== 'A') s.velA = 0;

      if (s.dragWheel !== 'B' && Math.abs(s.velB) > 0.002) {
        applyRotationDelta(s, 'B', s.velB * dt);
        s.velB *= damp;
      } else if (s.dragWheel !== 'B') s.velB = 0;

      // Ratchet ticks on both split wheels
      const tA = Math.round(s.angleA / ((12 * Math.PI) / 180));
      const tB = Math.round(s.angleB / ((12 * Math.PI) / 180));
      if (tA !== s.lastTickA || tB !== s.lastTickB) {
        s.lastTickA = tA;
        s.lastTickB = tB;
        audio.playBrassTick(Math.max(Math.abs(s.velA), Math.abs(s.velB)) * 0.5, s.linked);
      }

      // Gentle magnetic pull near 0° when not dragging
      const errA = MP.normalizeAngle(s.angleA);
      const errB = MP.normalizeAngle(s.angleB);
      if (s.dragWheel !== 'A' && Math.abs(errA) < ALIGN_MAGNET_RAD) s.angleA -= errA * Math.min(1, dt * 6);
      if (s.dragWheel !== 'B' && Math.abs(errB) < ALIGN_MAGNET_RAD) s.angleB -= errB * Math.min(1, dt * 6);

      const prox = MP.clamp(1 - (Math.abs(errA) + Math.abs(errB)) / (Math.PI * 0.45), 0, 1);
      audio.setProximityResonance(prox);

      // Win condition: BOTH split star wheels aligned at 0° AND bronze water-gear clutch LINKED!
      if (Math.abs(errA) < ALIGN_SNAP_RAD && Math.abs(errB) < ALIGN_SNAP_RAD && s.linked) {
        s.angleA = 0;
        s.angleB = 0;
        s.velA = 0;
        s.velB = 0;
        s.dragWheel = null;
        s.mode = 'opening';
        s.celebrationTimer = 0;
        audio.setProximityResonance(0);
        audio.playCascadeComplete();
      }
    } else if (s.mode === 'opening' || s.mode === 'complete') {
      s.celebrationTimer += dt;
      // Gently turn coupled bronze water-gears in harmonious shimmer
      s.idlerAngle += dt * 0.9;
      if (s.mode === 'opening' && !s.completeShown && s.celebrationTimer > 3.2) {
        s.completeShown = true;
        s.mode = 'complete';
        if (onComplete) onComplete();
      }
    } else if (s.mode === 'intro') {
      // Slow breathing drift on the meshed gear wheels
      const drift = Math.sin(s.time * 0.5) * 0.0008;
      s.idlerAngle += dt * 0.4;
      s.angleA += drift;
      s.angleB -= drift;
    }
  }

  function roundedRect(ctx, x, y, w, h, r) {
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

  function drawBackdropAndBasins(ctx, s, layout) {
    const { w, h, basins } = layout;
    const t = s.time;
    const done = s.mode === 'opening' || s.mode === 'complete';

    // Lush twilight-teal hillside atmosphere
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#0e2027');
    bg.addColorStop(0.45, '#153136');
    bg.addColorStop(1, '#0b1c20');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Drifting mist wisps behind upper basins
    s.props.mist.forEach((m) => {
      const mx = (((m.x + t * m.speed) % 1.4) - 0.2) * w;
      const my = m.y * h;
      const mg = ctx.createRadialGradient(mx, my, 10, mx, my, m.rx);
      mg.addColorStop(0, `rgba(170, 218, 224, ${m.alpha})`);
      mg.addColorStop(1, 'rgba(170, 218, 224, 0)');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.ellipse(mx, my, m.rx, m.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    // Draw the 3 cascading tiered paddy basins + waterfalls + spinning bronze waterwheels!
    basins.forEach((b, i) => {
      const lv = s.basinLevels[i];

      // Carved stone retaining wall beneath basin
      const wg = ctx.createLinearGradient(b.x, b.y + b.h, b.x, b.y + b.h + 24);
      wg.addColorStop(0, '#32483c');
      wg.addColorStop(1, '#1a2521');
      ctx.fillStyle = wg;
      roundedRect(ctx, b.x - 5, b.y + 6, b.w + 10, b.h + 18, 16);
      ctx.fill();

      // Flooded paddy water surface
      ctx.save();
      roundedRect(ctx, b.x, b.y, b.w, b.h, 14);
      ctx.clip();
      const waterGrad = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
      waterGrad.addColorStop(0, done ? '#286478' : '#1f4d5a');
      waterGrad.addColorStop(1, done ? '#16404e' : '#122f38');
      ctx.fillStyle = waterGrad;
      ctx.fillRect(b.x, b.y, b.w, b.h);

      // Rising rainwater shimmer band
      const fy = b.y + b.h * (1 - lv * 0.85);
      ctx.fillStyle = done ? 'rgba(172, 240, 255, 0.2)' : 'rgba(156, 222, 236, 0.14)';
      ctx.fillRect(b.x, fy, b.w, b.y + b.h - fy);

      // Rain ripples inside this basin
      s.ripples.forEach((rp) => {
        if (rp.x >= b.x - 20 && rp.x <= b.x + b.w + 20 && rp.y >= b.y - 20 && rp.y <= b.y + b.h + 20) {
          const life = rp.age / rp.life;
          ctx.strokeStyle = `rgba(202, 240, 252, ${(1 - life) * (1 - life) * rp.alpha})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
          ctx.stroke();
        }
      });

      // Swaying emerald rice shoots
      s.props.tufts[i].forEach((tf) => {
        const sx = b.x + tf.u * b.w;
        const sy = b.y + tf.v * b.h;
        const sw = Math.sin(t * 2.2 + tf.phase) * 3.5;
        ctx.strokeStyle = tf.shade > 0.5 ? '#72b67a' : '#43784f';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(sx + sw * 0.5, sy - tf.len * 0.5, sx + sw, sy - tf.len);
        ctx.stroke();
      });
      ctx.restore();

      // Mossy bund rim
      roundedRect(ctx, b.x, b.y, b.w, b.h, 14);
      ctx.strokeStyle = done ? 'rgba(176, 240, 255, 0.65)' : 'rgba(92, 134, 98, 0.72)';
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Small title tag
      ctx.font = '500 9.5px "Inter", system-ui, sans-serif';
      ctx.fillStyle = 'rgba(232, 224, 200, 0.7)';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(b.name.toUpperCase(), b.x + 12, b.y + 8);

      // Waterfall cascade & spinning ancient bronze paddle wheel spilling from basin i → i+1!
      if (i < 2) {
        const nb = basins[i + 1];
        const fx = b.x + b.w * 0.86;
        const fyTop = b.y + b.h * 0.72;
        const fxEnd = nb.x + nb.w * 0.24;
        const fyEnd = nb.y + 18;
        const mx = (fx + fxEnd) * 0.5;
        const my = (fyTop + fyEnd) * 0.5;

        // Luminous rushing cascade ribbon
        ctx.save();
        const cg = ctx.createLinearGradient(fx, fyTop, fxEnd, fyEnd);
        cg.addColorStop(0, done ? 'rgba(218, 250, 255, 0.82)' : 'rgba(196, 238, 248, 0.66)');
        cg.addColorStop(1, done ? 'rgba(118, 224, 255, 0.45)' : 'rgba(104, 188, 212, 0.34)');
        ctx.strokeStyle = cg;
        ctx.lineWidth = 14;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(fx, fyTop);
        ctx.quadraticCurveTo(mx, fyTop - 6, fxEnd, fyEnd);
        ctx.stroke();

        // White foam streaks racing down waterfall
        ctx.strokeStyle = 'rgba(242, 252, 255, 0.75)';
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 12]);
        ctx.lineDashOffset = -t * 78;
        ctx.beginPath();
        ctx.moveTo(fx, fyTop);
        ctx.quadraticCurveTo(mx, fyTop - 6, fxEnd, fyEnd);
        ctx.stroke();
        ctx.setLineDash([]);

        // Spinning bronze overshot paddle wheel nestled right in the waterfall!
        ctx.translate(mx, my + 8);
        ctx.rotate(s.waterWheelAngle * (i === 0 ? 1 : -1));
        ctx.strokeStyle = '#c89b4b';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 16, 0, Math.PI * 2);
        ctx.stroke();
        for (let k = 0; k < 8; k++) {
          const a = (k * Math.PI) / 4;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(a) * 19, Math.sin(a) * 19);
          ctx.stroke();
        }
        ctx.restore();
      }
    });

    // Subtle cascading aqueduct channels dropping rainwater from Middle & Lower basins into the bronze water gears
    [
      [basins[0].x + basins[0].w * 0.4, basins[0].y + basins[0].h, layout.wheelA.x, layout.wheelA.y - layout.wheelR],
      [basins[2].x + basins[2].w * 0.6, basins[2].y + basins[2].h, layout.wheelB.x, layout.wheelB.y - layout.wheelR],
    ].forEach(([x0, y0, x1, y1]) => {
      ctx.save();
      ctx.strokeStyle = done ? 'rgba(176, 240, 255, 0.42)' : 'rgba(128, 200, 220, 0.22)';
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 8]);
      ctx.lineDashOffset = -t * 58;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
      ctx.restore();
    });
  }

  function drawToothedGear(ctx, x, y, r, teeth, angle, fill, stroke, lineW) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineW || 1.4;
    ctx.beginPath();
    for (let i = 0; i < teeth * 2; i++) {
      const a = (i * Math.PI) / teeth;
      const rr = i % 2 === 0 ? r : r * 0.88;
      const px = Math.cos(a) * rr;
      const py = Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawSplitStarWheels(ctx, s, layout) {
    const { wheelA, wheelB, clutch } = layout;
    const t = s.time;
    const done = s.mode === 'opening' || s.mode === 'complete';
    const alignedA = Math.abs(MP.normalizeAngle(s.angleA)) < ALIGN_SNAP_RAD;
    const alignedB = Math.abs(MP.normalizeAngle(s.angleB)) < ALIGN_SNAP_RAD;

    // 1. Center horizontal ancient bronze masonry axle bridge
    ctx.fillStyle = '#202b2e';
    ctx.strokeStyle = s.linked ? 'rgba(242, 207, 132, 0.42)' : 'rgba(130, 178, 192, 0.3)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(wheelA.x, wheelA.y - 16, wheelB.x - wheelA.x, 32, 16);
    ctx.fill();
    ctx.stroke();

    // 2. Draw Left & Right SPLIT STAR WHEELS with toothed bronze gear outer rims
    [
      { key: 'A', obj: wheelA, angle: s.angleA, stars: LEFT_STARS, aligned: alignedA, dir: 1 },
      { key: 'B', obj: wheelB, angle: s.angleB, stars: RIGHT_STARS, aligned: alignedB, dir: -1 },
    ].forEach(({ key, obj, angle, stars, aligned }) => {
      const hover = s.hoverTarget === key || s.dragWheel === key;
      const active = s.activeWheel === key && !done;

      // Ambient water shadow
      const sh = ctx.createRadialGradient(obj.x, obj.y + 4, obj.r * 0.6, obj.x, obj.y + 6, obj.r * 1.24);
      sh.addColorStop(0, 'rgba(3, 10, 14, 0.72)');
      sh.addColorStop(1, 'rgba(3, 10, 14, 0)');
      ctx.fillStyle = sh;
      ctx.beginPath();
      ctx.arc(obj.x, obj.y + 6, obj.r * 1.24, 0, Math.PI * 2);
      ctx.fill();

      // Fixed target zero-index notch pointing toward center seam
      const targetAngle = key === 'A' ? 0 : Math.PI;
      ctx.save();
      ctx.translate(obj.x, obj.y);
      ctx.fillStyle = aligned ? '#b6f4ff' : '#f4cf84';
      const nx = Math.cos(targetAngle) * (obj.r * 1.07);
      const ny = Math.sin(targetAngle) * (obj.r * 1.07);
      ctx.beginPath();
      ctx.arc(nx, ny, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Outer toothed ancient bronze water-gear ring
      drawToothedGear(
        ctx, obj.x, obj.y, obj.r, 18, angle,
        done ? '#9e7430' : '#6c4d1f',
        hover ? '#fff0c4' : (aligned ? '#c6f4ff' : 'rgba(218, 174, 96, 0.65)'),
        hover || active ? 2.4 : 1.5
      );

      // Deep dark sky-reflection basin inside each split star wheel
      ctx.save();
      ctx.translate(obj.x, obj.y);
      ctx.beginPath();
      ctx.arc(0, 0, obj.r * 0.81, 0, Math.PI * 2);
      ctx.fillStyle = done ? '#164556' : '#0c222c';
      ctx.fill();
      ctx.strokeStyle = 'rgba(242, 207, 132, 0.35)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Fixed target split-constellation reference dots (so player immediately sees where to align!)
      stars.forEach((st) => {
        const tx = Math.cos(st.a) * obj.r * st.r;
        const ty = Math.sin(st.a) * obj.r * st.r;
        ctx.strokeStyle = aligned ? 'rgba(182, 242, 255, 0.8)' : 'rgba(164, 224, 242, 0.36)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(tx, ty, 7.5, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Rotate the split star-wheel brass half-arc & its 3 luminous star sockets
      ctx.rotate(angle);
      ctx.strokeStyle = aligned || done ? '#f6d888' : '#b88b40';
      ctx.lineWidth = 4.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(Math.cos(stars[0].a) * obj.r * stars[0].r, Math.sin(stars[0].a) * obj.r * stars[0].r);
      ctx.lineTo(Math.cos(stars[1].a) * obj.r * stars[1].r, Math.sin(stars[1].a) * obj.r * stars[1].r);
      ctx.lineTo(Math.cos(stars[2].a) * obj.r * stars[2].r, Math.sin(stars[2].a) * obj.r * stars[2].r);
      ctx.stroke();

      // Luminous brass pointer spoke indicating 0° seam mark
      ctx.strokeStyle = '#ffeeb8';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(targetAngle) * obj.r * 0.82, Math.sin(targetAngle) * obj.r * 0.82);
      ctx.stroke();

      // 3 glowing pierced star jewels along this split half
      stars.forEach((st) => {
        const sx = Math.cos(st.a) * obj.r * st.r;
        const sy = Math.sin(st.a) * obj.r * st.r;
        ctx.fillStyle = aligned || done ? '#e4fbff' : '#ffd88c';
        ctx.shadowColor = aligned || done ? '#8eeaff' : '#f2c064';
        ctx.shadowBlur = aligned || done ? 14 : 6;
        ctx.beginPath();
        ctx.arc(sx, sy, 5.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      // Center axle boss
      ctx.fillStyle = '#c89b4b';
      ctx.beginPath();
      ctx.arc(0, 0, obj.r * 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#2c1e0c';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();

      // Subtle wheel label beneath
      ctx.font = '600 9.5px "Cinzel", Georgia, serif';
      ctx.fillStyle = aligned ? '#c6f4ff' : '#e6d4ae';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(key === 'A' ? 'WEST HALF' : 'EAST HALF', obj.x, obj.y + obj.r + 12);
    });

    // 3. Central ANCIENT BRONZE IDLER WATER-GEAR CLUTCH (click to LINK / SPLIT!)
    const clutchHover = s.hoverTarget === 'clutch';
    drawToothedGear(
      ctx, clutch.x, clutch.y,
      clutch.r * (s.linked ? 1.0 : 0.82),
      10, s.idlerAngle,
      s.linked ? '#c89b4b' : '#4a5556',
      clutchHover ? '#fff2cc' : (s.linked ? '#f2d998' : '#8ec4d2'),
      clutchHover ? 2.6 : 1.8
    );

    ctx.save();
    ctx.translate(clutch.x, clutch.y);
    ctx.fillStyle = s.linked ? '#1f2b22' : '#14242a';
    ctx.beginPath();
    ctx.arc(0, 0, clutch.r * 0.56, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = '600 8px "Inter", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = s.linked ? '#ffe9b2' : '#a8e4f4';
    ctx.fillText(s.linked ? 'LINK' : 'FREE', 0, 0.5);
    ctx.restore();

    // Luminous reunion arc when both split halves snap together!
    if (done) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const glow = 0.55 + 0.35 * Math.sin(t * 3.2);
      ctx.strokeStyle = `rgba(176, 240, 255, ${0.55 * glow})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(wheelA.x, wheelA.y);
      ctx.lineTo(wheelB.x, wheelB.y);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawRain(ctx, s, layout) {
    const { w, h } = layout;
    const t = s.time;
    ctx.save();
    ctx.lineWidth = 1.05;
    s.props.rain.forEach((d) => {
      const px = ((d.x + t * d.speed * 0.2) % 1.15 - 0.075) * w;
      const py = ((d.y + t * d.speed) % 1.15 - 0.075) * h;
      ctx.strokeStyle = `rgba(196, 236, 250, ${d.alpha})`;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + d.len * 0.22, py + d.len);
      ctx.stroke();
    });
    ctx.restore();
  }

  function renderPhase6(ctx, s, layout) {
    drawBackdropAndBasins(ctx, s, layout);
    drawSplitStarWheels(ctx, s, layout);
    drawRain(ctx, s, layout);

    const vig = ctx.createRadialGradient(
      layout.cx, layout.h * 0.52, Math.min(layout.w, layout.h) * 0.3,
      layout.cx, layout.h * 0.52, Math.max(layout.w, layout.h) * 0.8
    );
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(4, 10, 14, 0.48)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, layout.w, layout.h);
  }

  function hitTest(layout, x, y) {
    if (Math.hypot(x - layout.clutch.x, y - layout.clutch.y) <= layout.clutch.r * 1.25) return 'clutch';
    if (Math.hypot(x - layout.wheelA.x, y - layout.wheelA.y) <= layout.wheelA.r * 1.08) return 'A';
    if (Math.hypot(x - layout.wheelB.x, y - layout.wheelB.y) <= layout.wheelB.r * 1.08) return 'B';
    return null;
  }

  MP.Phase6 = {
    createState: createPhase6State,
    scramble: scramblePhase6,
    computeLayout,
    toggleClutch,
    applyRotationDelta,
    step: stepPhase6,
    render: renderPhase6,
    hitTest,
  };
})(window);
