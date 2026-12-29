(function (global) {
  const MP = (global.MP = global.MP || {});

  const SURGE_DURATION = 10.0;
  const SAFE_DRAIN_LEVEL = 0.35;

  function createPhase7State(seed = 77041) {
    const rand = MP.seededRandom(seed);

    // Driving diagonal storm rain
    const rain = [];
    for (let i = 0; i < 185; i++) {
      rain.push({
        x: rand(),
        y: rand(),
        speed: 1.05 + rand() * 0.72,
        len: 24 + rand() * 28,
        alpha: 0.1 + rand() * 0.18,
      });
    }

    // Churning underwater foam bubbles rising off the submerged crank wheel
    const bubbles = [];
    for (let i = 0; i < 42; i++) {
      bubbles.push({
        angle: rand() * Math.PI * 2,
        r: rand(),
        size: 2 + rand() * 4.5,
        speed: 0.4 + rand() * 0.85,
        life: rand(),
      });
    }

    // Jagged lightning bolt segments generated dynamically on strike
    return {
      mode: 'intro', // 'intro' | 'playing' | 'won' | 'failed'
      time: 0,
      timeLeft: SURGE_DURATION,
      // Floodwater surging completely OVER the bottom stone terrace & crank wheel!
      surgeDepth: 0.96, // 0..1 (above 0.50 covers the lowest wheel!)
      relief: [false, false], // two upper spillway relief valves (L / R)
      wheelAngle: 0,
      wheelVel: 0,
      wheelDrag: false,
      wheelLastAng: 0,
      hoverTarget: null, // 'wheel' | 'relief0' | 'relief1' | null
      lastTickIdx: 0,
      lightningFlash: 0,
      lightningTimer: 0.3,
      boltPath: [],
      shakeAmt: 0,
      drainProgress: 0,
      wonShown: false,
      failedShown: false,
      props: { rain, bubbles },
    };
  }

  function generateBolt(w, h) {
    const startX = w * (0.34 + Math.random() * 0.32);
    const pts = [{ x: startX, y: 0 }];
    let x = startX;
    let y = 0;
    const targetY = h * 0.44;
    while (y < targetY) {
      y += 28 + Math.random() * 34;
      x += (Math.random() - 0.5) * 62;
      pts.push({ x, y: Math.min(targetY, y) });
    }
    return pts;
  }

  function triggerLightning(s, layout, audio) {
    s.lightningFlash = 1.0;
    s.shakeAmt = 9.0;
    s.boltPath = generateBolt(layout.w, layout.h);
    if (audio && audio.playLightningCrack) audio.playLightningCrack();
  }

  function resetPhase7(s, layout, audio) {
    s.time = 0;
    s.timeLeft = SURGE_DURATION;
    s.surgeDepth = 0.96;
    s.relief = [false, false];
    s.wheelAngle = 0;
    s.wheelVel = 0;
    s.wheelDrag = false;
    s.hoverTarget = null;
    s.lastTickIdx = 0;
    s.lightningFlash = 0;
    s.lightningTimer = 3.2;
    s.shakeAmt = 0;
    s.drainProgress = 0;
    s.wonShown = false;
    s.failedShown = false;
    if (layout) triggerLightning(s, layout, audio);
  }

  function computeLayout(w, h) {
    const cx = w * 0.5;
    const isNarrow = w < 680;
    const upperY = h * 0.34; // upper stone ridge shelf
    const bottomTerraceY = h * 0.56; // flooded bottom stone terrace lip!
    const wheelR = isNarrow ? MP.clamp(w * 0.21, 72, 96) : MP.clamp(Math.min(w, h) * 0.165, 96, 132);
    const wheelY = h * 0.745; // completely BELOW the surge crest at start!
    const valveOffset = isNarrow ? w * 0.30 : Math.min(260, w * 0.24);
    const valves = [
      { id: 0, label: 'L', x: cx - valveOffset, y: h * 0.445 },
      { id: 1, label: 'R', x: cx + valveOffset, y: h * 0.445 },
    ];
    return { w, h, cx, isNarrow, upperY, bottomTerraceY, wheelY, wheelR, valves };
  }

  function openRelief(s, idx, audio) {
    if (s.relief[idx]) return false;
    s.relief[idx] = true;
    audio.playBoltLock(idx);
    s.surgeDepth = Math.max(0.2, s.surgeDepth - 0.08);
    return true;
  }

  function pumpWheel(s, amount, audio) {
    const mult = s.relief[0] && s.relief[1] ? 1.55 : (s.relief[0] || s.relief[1] ? 1.0 : 0.48);
    s.surgeDepth = MP.clamp(s.surgeDepth - amount * mult, 0.08, 1.0);
    s.drainProgress = MP.clamp(1 - (s.surgeDepth - SAFE_DRAIN_LEVEL) / (0.96 - SAFE_DRAIN_LEVEL), 0, 1);
    audio.playSubmergedTurn();
  }

  function stepPhase7(s, dt, layout, audio, keysDown, onWin, onFail) {
    s.time += dt;
    s.lightningFlash = Math.max(0, s.lightningFlash - dt * 2.9);
    s.shakeAmt = Math.max(0, s.shakeAmt - dt * 18);

    // Update rising underwater foam bubbles around the submerged lowest crank wheel
    s.props.bubbles.forEach((b) => {
      b.life += dt * b.speed * (0.8 + (Math.abs(s.wheelVel) > 0.2 ? 1.2 : 0));
      if (b.life > 1) {
        b.life = 0;
        b.angle = Math.random() * Math.PI * 2;
      }
    });

    if (s.mode === 'playing') {
      s.timeLeft = Math.max(0, s.timeLeft - dt);
      audio.setRainIntensity(0.72, 4100);
      audio.setSluiceFlow(0.85 * s.surgeDepth);

      // Dramatic mid-surge lightning strike!
      s.lightningTimer -= dt;
      if (s.lightningTimer <= 0) {
        s.lightningTimer = 3.6 + Math.random() * 2.2;
        triggerLightning(s, layout, audio);
      }

      // Keyboard cranking (Right/D/Space/Down)
      let dir = 0;
      if (keysDown.has('arrowright') || keysDown.has('d') || keysDown.has('arrowdown') || keysDown.has(' ')) dir += 1;
      if (keysDown.has('arrowleft') || keysDown.has('a')) dir -= 1;
      if (dir !== 0) s.wheelVel += dir * 8.5 * dt;

      // Heavy underwater viscous damping on the submerged crank wheel
      const damp = Math.exp(-4.8 * dt);
      if (!s.wheelDrag) {
        s.wheelAngle += s.wheelVel * dt;
        s.wheelVel *= damp;
        if (Math.abs(s.wheelVel) < 0.005) s.wheelVel = 0;
      }

      // Convert wheel crank ticks into aggressive emergency terrace draining!
      const tick = Math.round(s.wheelAngle / 0.28);
      if (tick !== s.lastTickIdx) {
        const dTicks = Math.abs(tick - s.lastTickIdx);
        s.lastTickIdx = tick;
        pumpWheel(s, dTicks * 0.024, audio);
      }

      // Relentless incoming surge pressure pushing water back UP over the stone terrace
      const pressure = s.relief[0] && s.relief[1] ? 0.012 : (s.relief[0] || s.relief[1] ? 0.036 : 0.068);
      s.surgeDepth = MP.clamp(s.surgeDepth + pressure * dt, 0.08, 1.0);
      s.drainProgress = MP.clamp(1 - (s.surgeDepth - SAFE_DRAIN_LEVEL) / (0.96 - SAFE_DRAIN_LEVEL), 0, 1);

      // Win condition: drain below 35% BEFORE 10.0s expires!
      if (s.surgeDepth <= SAFE_DRAIN_LEVEL) {
        s.mode = 'won';
        s.wonShown = true;
        audio.playSurgeWin();
        audio.setRainIntensity(0.32, 2400);
        audio.setSluiceFlow(0.25);
        if (onWin) onWin();
      } else if (s.timeLeft <= 0) {
        s.mode = 'failed';
        s.failedShown = true;
        s.surgeDepth = 1.0;
        triggerLightning(s, layout, audio);
        audio.playSurgeFail();
        if (onFail) onFail();
      }
    } else if (s.mode === 'won') {
      // Floodwater recedes cleanly off the bottom stone terrace, exposing the gleaming wheel!
      s.surgeDepth = MP.lerp(s.surgeDepth, 0.14, dt * 1.4);
      s.wheelAngle += dt * 0.22;
    } else if (s.mode === 'intro') {
      // Occasional eerie lightning flash on intro card to sell the dramatic opening!
      s.lightningTimer -= dt;
      if (s.lightningTimer <= 0) {
        s.lightningTimer = 4.2 + Math.random() * 2.5;
        s.lightningFlash = 0.82;
        s.boltPath = generateBolt(layout.w, layout.h);
      }
      s.surgeDepth = 0.94 + Math.sin(s.time * 2.2) * 0.025;
    }
  }

  function drawStormAndLightning(ctx, s, layout) {
    const { w, h, upperY } = layout;
    const flash = s.lightningFlash;

    // Dramatic dark storm sky flashing stark electric blue-white on strike!
    const sky = ctx.createLinearGradient(0, 0, 0, layout.bottomTerraceY);
    if (s.mode === 'won') {
      sky.addColorStop(0, '#132834');
      sky.addColorStop(1, '#224552');
    } else {
      sky.addColorStop(0, '#090d16');
      sky.addColorStop(0.55, '#17202f');
      sky.addColorStop(1, '#25313e');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    if (flash > 0.02) {
      ctx.fillStyle = `rgba(218, 236, 255, ${flash * 0.36})`;
      ctx.fillRect(0, 0, w, h);

      // Jagged forked lightning bolt striking down above the stone terrace!
      if (s.boltPath.length > 1) {
        ctx.save();
        ctx.strokeStyle = `rgba(242, 250, 255, ${flash})`;
        ctx.lineWidth = 4.2;
        ctx.shadowColor = '#9fd4ff';
        ctx.shadowBlur = 24;
        ctx.beginPath();
        s.boltPath.forEach((p, i) => {
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.stroke();

        // Crisp electric filament core
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();
      }
    }

    // Upper stone retaining ledge holding the two emergency relief valves
    const ledgeGrad = ctx.createLinearGradient(0, upperY, 0, layout.bottomTerraceY);
    ledgeGrad.addColorStop(0, '#2a3438');
    ledgeGrad.addColorStop(1, '#1a2224');
    ctx.fillStyle = ledgeGrad;
    ctx.fillRect(0, upperY + 26, w, h - upperY);

    // Ashlar masonry lines across upper & bottom stone terrace
    ctx.strokeStyle = 'rgba(8, 12, 14, 0.52)';
    ctx.lineWidth = 1.4;
    for (let y = upperY + 52; y < h; y += 36) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    for (let x = 0; x < w; x += 88) {
      ctx.beginPath();
      ctx.moveTo(x, upperY + 26);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    // Upper relief valves (L / R) above the surge crest
    layout.valves.forEach((v, i) => {
      const open = s.relief[i];
      const hover = s.hoverTarget === `relief${i}`;
      ctx.save();
      ctx.translate(v.x, v.y);

      ctx.fillStyle = open ? '#2e4e44' : '#2a221c';
      ctx.strokeStyle = open ? '#8cf0b4' : (hover ? '#fff2cc' : '#d4a657');
      ctx.lineWidth = open || hover ? 2.6 : 1.6;
      ctx.beginPath();
      ctx.roundRect(-48, -19, 96, 38, 10);
      ctx.fill();
      ctx.stroke();

      ctx.font = '600 10px "Inter", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = open ? '#c8ffe0' : '#ffe8b8';
      ctx.fillText(open ? `RELIEF ${v.label} OPEN` : `OPEN RELIEF ${v.label}`, 0, 0.5);
      ctx.restore();
    });
  }

  function drawBottomWheel(ctx, s, layout) {
    const { cx, wheelY, wheelR } = layout;
    const hover = s.hoverTarget === 'wheel' || s.wheelDrag;

    ctx.save();
    ctx.translate(cx, wheelY);

    // 10-second radial countdown arc glowing right around the wheel housing!
    const frac = MP.clamp(s.timeLeft / SURGE_DURATION, 0, 1);
    ctx.beginPath();
    ctx.arc(0, 0, wheelR + 18, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 196, 150, 0.22)';
    ctx.lineWidth = 6;
    ctx.stroke();

    if (s.mode === 'playing' || s.mode === 'failed') {
      ctx.save();
      ctx.strokeStyle = s.timeLeft < 3.5 ? '#ff7c5c' : '#f4cf84';
      ctx.lineWidth = 6.5;
      ctx.lineCap = 'round';
      ctx.shadowColor = s.timeLeft < 3.5 ? '#ff6444' : '#f2c36b';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(0, 0, wheelR + 18, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
      ctx.stroke();
      ctx.restore();
    }

    // Heavy lowest brass crank wheel (seen clearly beneath the refracting floodwater!)
    ctx.save();
    ctx.rotate(s.wheelAngle);
    const wg = ctx.createRadialGradient(-wheelR * 0.2, -wheelR * 0.2, 8, 0, 0, wheelR);
    wg.addColorStop(0, '#e8bf70');
    wg.addColorStop(0.55, '#9d722f');
    wg.addColorStop(1, '#4a3212');
    ctx.fillStyle = wg;
    ctx.strokeStyle = hover ? '#fff4d4' : '#d6aa5c';
    ctx.lineWidth = hover ? 3.2 : 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, wheelR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Dark recessed wheel cutouts
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.fillStyle = '#182428';
      ctx.beginPath();
      ctx.arc(Math.cos(a) * wheelR * 0.56, Math.sin(a) * wheelR * 0.56, wheelR * 0.16, 0, Math.PI * 2);
      ctx.fill();
    }

    // Heavy bronze crank handle grip protruding on rim
    ctx.fillStyle = '#ffe9b2';
    ctx.strokeStyle = '#38240c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(wheelR * 0.84, 0, Math.max(10, wheelR * 0.12), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Central axle boss
    ctx.fillStyle = '#c89b4b';
    ctx.beginPath();
    ctx.arc(0, 0, wheelR * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#24180a';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.restore();
  }

  // Draw the foaming SURGE FLOODWATER pouring over the bottom stone terrace,
  // COMPLETELY SUBMERGING the lowest crank wheel at high depth!
  function drawSubmergingSurgeWater(ctx, s, layout) {
    const { w, h, cx, wheelY, wheelR, bottomTerraceY } = layout;
    const t = s.time;
    const d = s.surgeDepth; // 0.96 completely covers wheelY + top edge!

    // Waterline rises from below wheel bottom (d=0.1) → OVER the bottom terrace lip (d=0.96)
    const surfaceY = MP.lerp(h + 20, bottomTerraceY - 26, d);

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(w, h);
    for (let x = w; x >= 0; x -= 20) {
      const wave = Math.sin(t * 5.2 + x * 0.025) * (5 + d * 6) + Math.cos(t * 7.8 + x * 0.06) * 3;
      ctx.lineTo(x, surfaceY + wave);
    }
    ctx.closePath();

    // Semi-translucent dark stormy floodwater so the COMPLETELY SUBMERGED brass wheel haunts beneath!
    const flood = ctx.createLinearGradient(0, surfaceY, 0, h);
    flood.addColorStop(0, s.mode === 'won' ? 'rgba(64, 134, 152, 0.56)' : 'rgba(54, 78, 82, 0.62)');
    flood.addColorStop(0.38, s.mode === 'won' ? 'rgba(32, 78, 92, 0.72)' : 'rgba(36, 52, 54, 0.78)');
    flood.addColorStop(1, 'rgba(14, 24, 26, 0.86)');
    ctx.fillStyle = flood;
    ctx.fill();

    // White-silver foaming surge crest tearing across the stone terrace!
    ctx.strokeStyle = `rgba(218, 240, 248, ${0.42 + s.lightningFlash * 0.45 + d * 0.25})`;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 20) {
      const wave = Math.sin(t * 5.2 + x * 0.025) * (5 + d * 6) + Math.cos(t * 7.8 + x * 0.06) * 3;
      const yy = surfaceY + wave;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();

    // Rising underwater foam bubbles churning over the submerged crank wheel
    if (d > 0.35) {
      ctx.fillStyle = 'rgba(222, 244, 250, 0.48)';
      s.props.bubbles.forEach((b) => {
        const bx = cx + Math.cos(b.angle) * wheelR * (0.3 + b.r * 0.72);
        const by = wheelY + Math.sin(b.angle) * wheelR * 0.55 - b.life * 64;
        if (by < surfaceY) return;
        ctx.globalAlpha = (1 - b.life) * 0.58 * d;
        ctx.beginPath();
        ctx.arc(bx, by, b.size, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
    }

    // Dramatic center "SUBMERGED" badge when flood covers the wheel
    if (d >= 0.55 && s.mode === 'playing') {
      ctx.font = '600 10px "Inter", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = `rgba(255, 224, 186, ${0.65 + 0.3 * Math.sin(t * 8)})`;
      ctx.fillText('WHEEL SUBMERGED · SPIN TO DRAIN', cx, wheelY + wheelR + 36);
    }
    ctx.restore();
  }

  function drawTorrentialRain(ctx, s, layout) {
    const { w, h } = layout;
    const t = s.time;
    const mul = s.mode === 'won' ? 0.38 : 1.0;
    ctx.save();
    ctx.lineWidth = 1.25;
    s.props.rain.forEach((d) => {
      const px = (((d.x + t * d.speed * 0.36) % 1.2) - 0.1) * w;
      const py = (((d.y + t * d.speed) % 1.2) - 0.1) * h;
      ctx.strokeStyle = `rgba(204, 228, 248, ${d.alpha * mul * (1 + s.lightningFlash * 0.8)})`;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + d.len * 0.36, py + d.len);
      ctx.stroke();
    });
    ctx.restore();
  }

  function renderPhase7(ctx, s, layout) {
    ctx.save();
    if (s.shakeAmt > 0.2) {
      ctx.translate((Math.random() - 0.5) * s.shakeAmt, (Math.random() - 0.5) * s.shakeAmt);
    }
    drawStormAndLightning(ctx, s, layout);
    drawBottomWheel(ctx, s, layout);
    drawSubmergingSurgeWater(ctx, s, layout);
    drawTorrentialRain(ctx, s, layout);
    ctx.restore();
  }

  function hitTest(layout, x, y) {
    for (let i = 0; i < layout.valves.length; i++) {
      const v = layout.valves[i];
      if (Math.abs(x - v.x) <= 52 && Math.abs(y - v.y) <= 24) return `relief${i}`;
    }
    if (Math.hypot(x - layout.cx, y - layout.wheelY) <= layout.wheelR + 24) return 'wheel';
    return null;
  }

  MP.Phase7 = {
    SURGE_DURATION,
    SAFE_DRAIN_LEVEL,
    createState: createPhase7State,
    reset: resetPhase7,
    computeLayout,
    openRelief,
    pumpWheel,
    step: stepPhase7,
    render: renderPhase7,
    hitTest,
  };
})(window);
