(function (global) {
  const MP = (global.MP = global.MP || {});

  const COUNTDOWN = 12.0;

  function createPhase19State(seed = 19067) {
    const rand = MP.seededRandom(seed);
    const rain = [];
    for (let i = 0; i < 150; i++) {
      rain.push({ x: rand(), y: rand(), speed: 0.9 + rand() * 0.6, len: 20 + rand() * 24, alpha: 0.08 + rand() * 0.14 });
    }
    return {
      mode: 'intro', // 'intro' | 'playing' | 'won' | 'failed'
      time: 0,
      timeLeft: COUNTDOWN,
      waterLevel: 0.36, // climbs up the geometric stepwell stairs!
      valves: [false, false, false], // 3 Master Valve Levers
      hoverIdx: -1,
      flash: 0.9,
      flashTimer: 1.8,
      props: { rain },
    };
  }

  function resetPhase19(s, audio) {
    s.time = 0; s.timeLeft = COUNTDOWN; s.waterLevel = 0.36;
    s.valves = [false, false, false]; s.hoverIdx = -1; s.flash = 0.9; s.flashTimer = 1.9;
    if (audio && audio.playLightningCrack) audio.playLightningCrack();
  }

  function computeLayout(w, h) {
    const cx = w * 0.5, isNarrow = w < 680;
    const vy = h * 0.36;
    const sep = isNarrow ? w * 0.30 : Math.min(210, w * 0.22);
    const valves = [
      { id: 0, label: 'I',   x: cx - sep, y: vy },
      { id: 1, label: 'II',  x: cx,       y: vy },
      { id: 2, label: 'III', x: cx + sep, y: vy },
    ];
    return { w, h, cx, valves };
  }

  function pullValve(s, idx, audio) {
    if (s.mode !== 'playing' || s.valves[idx]) return false;
    s.valves[idx] = true;
    if (audio && audio.playBoltLock) audio.playBoltLock(idx % 2);
    if (s.valves.every(Boolean)) {
      s.mode = 'won';
      if (audio && audio.playSurgeWin) audio.playSurgeWin();
    }
    return true;
  }

  function stepPhase19(s, dt, layout, audio, keysDown, onWin, onFail) {
    s.time += dt;
    s.flash = Math.max(0, s.flash - dt * 1.9);

    if (s.mode === 'playing') {
      s.timeLeft = Math.max(0, s.timeLeft - dt);
      s.waterLevel = MP.clamp(s.waterLevel + 0.048 * dt, 0.2, 1.0);
      audio.setRainIntensity(0.62, 3700);
      audio.setSluiceFlow(0.6 * s.waterLevel);

      s.flashTimer -= dt;
      if (s.flashTimer <= 0) {
        s.flashTimer = 2.0 + Math.random() * 1.4;
        s.flash = 0.92;
        if (audio && audio.playLightningCrack) audio.playLightningCrack();
      }

      if (s.timeLeft <= 0 || s.waterLevel >= 0.96) {
        s.mode = 'failed';
        s.flash = 1.0;
        if (audio && audio.playSurgeFail) audio.playSurgeFail();
        if (onFail) onFail();
      }
    } else if (s.mode === 'won') {
      s.waterLevel = MP.lerp(s.waterLevel, 0.22, dt * 1.2);
      if (onWin && s.timeLeft >= 0) {
        // guarded in main via wonShown flag on card if needed
        if (!s._wonFired) { s._wonFired = true; onWin(); }
      }
    } else if (s.mode === 'intro') {
      s.flashTimer -= dt;
      if (s.flashTimer <= 0) { s.flashTimer = 2.6; s.flash = 0.85; }
    }
  }

  function renderPhase19(ctx, s, layout) {
    const { w, h, cx, valves } = layout;
    const t = s.time, won = s.mode === 'won', lit = Math.max(0.18, s.flash);

    // Deep night storm sky illuminating bright slate-blue during lightning flashes!
    ctx.fillStyle = `rgb(${Math.round(MP.lerp(9, 44, lit))}, ${Math.round(MP.lerp(13, 58, lit))}, ${Math.round(MP.lerp(22, 82, lit))})`;
    ctx.fillRect(0, 0, w, h);

    // Ancient geometric HILLSIDE STEPWELL (symmetric nested descending tiers!)
    const tiers = 7;
    for (let i = 0; i < tiers; i++) {
      const k = i / tiers;
      const padX = k * (w * 0.28);
      const ty = h * (0.28 + k * 0.62);
      const tw = w - padX * 2;
      const th = h - ty;
      const shade = Math.round(MP.lerp(22, 74, lit) * (1 - k * 0.4));
      ctx.fillStyle = `rgb(${shade}, ${shade + 8}, ${shade + 12})`;
      ctx.fillRect(padX, ty, tw, th);

      // Zig-zag stepwell notch highlight revealed by lightning
      ctx.strokeStyle = `rgba(182, 224, 248, ${0.12 + lit * 0.45})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(padX, ty); ctx.lineTo(padX + tw, ty); ctx.stroke();
    }

    // Rising water line climbing toward the master valve levers!
    const surfY = MP.lerp(h * 0.92, h * 0.34, s.waterLevel);
    ctx.fillStyle = won ? 'rgba(42, 118, 138, 0.56)' : `rgba(40, 62, 72, ${0.76})`;
    ctx.fillRect(0, surfY, w, h - surfY);
    ctx.strokeStyle = `rgba(218, 240, 255, ${0.32 + lit * 0.6})`;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 22) {
      const yy = surfY + Math.sin(t * 4.5 + x * 0.03) * 4;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();

    // 3 Master Valve Levers overlooking the stepwell rim
    valves.forEach((v, i) => {
      const lk = s.valves[i], hov = s.hoverIdx === i;
      ctx.save(); ctx.translate(v.x, v.y);
      ctx.fillStyle = lk ? '#244a3c' : '#2a241e';
      ctx.strokeStyle = lk ? '#9ff5c4' : (hov ? '#fff2cc' : (lit > 0.4 ? '#ffeaa8' : '#b88a40'));
      ctx.lineWidth = lk || hov ? 2.8 : 1.8;
      ctx.beginPath(); ctx.roundRect(-52, -26, 104, 52, 12); ctx.fill(); ctx.stroke();

      ctx.font = '600 10px "Inter", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = lk ? '#d8ffe8' : '#ffe8b8';
      ctx.fillText(lk ? `VALVE ${v.label} ON` : `VALVE ${v.label} (${i + 1})`, 0, 0.5);
      ctx.restore();
    });

    // Driving storm rain
    ctx.lineWidth = 1.15;
    s.props.rain.forEach((d) => {
      const px = ((d.x + t * d.speed * 0.28) % 1.18 - 0.09) * w;
      const py = ((d.y + t * d.speed) % 1.18 - 0.09) * h;
      ctx.strokeStyle = `rgba(208, 232, 252, ${d.alpha * (0.65 + lit * 0.7)})`;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + d.len * 0.28, py + d.len); ctx.stroke();
    });
  }

  function hitTest(layout, x, y) {
    for (let i = 0; i < layout.valves.length; i++) {
      const v = layout.valves[i];
      if (Math.abs(x - v.x) <= 56 && Math.abs(y - v.y) <= 30) return i;
    }
    return -1;
  }

  MP.Phase19 = {
    COUNTDOWN,
    createState: createPhase19State,
    reset: (s, audio) => { s._wonFired = false; resetPhase19(s, audio); },
    computeLayout,
    pullValve,
    step: stepPhase19,
    render: renderPhase19,
    hitTest,
  };
})(window);
