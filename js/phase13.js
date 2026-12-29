(function (global) {
  const MP = (global.MP = global.MP || {});

  const BREACH_TIME = 14.0;

  function createPhase13State(seed = 13097) {
    const rand = MP.seededRandom(seed);
    const rain = [];
    for (let i = 0; i < 160; i++) {
      rain.push({ x: rand(), y: rand(), speed: 0.95 + rand() * 0.65, len: 22 + rand() * 24, alpha: 0.1 + rand() * 0.16 });
    }
    const foam = [];
    for (let i = 0; i < 42; i++) {
      foam.push({ x: rand(), y: rand(), speed: 0.5 + rand() * 0.7, len: 12 + rand() * 22 });
    }
    return {
      mode: 'intro', // 'intro' | 'playing' | 'won' | 'failed'
      time: 0,
      timeLeft: BREACH_TIME,
      waterLevel: 0.54, // reaches mid-tier levers rapidly!
      levers: [0, 0, 0], // 0 = open/unsealed, 1 = thrown to seal breach!
      dragIdx: -1,
      dragStartY: 0,
      dragStartVal: 0,
      hoverIdx: -1,
      shakeAmt: 0,
      props: { rain, foam },
    };
  }

  function resetPhase13(s) {
    s.time = 0; s.timeLeft = BREACH_TIME; s.waterLevel = 0.54;
    s.levers = [0, 0, 0]; s.dragIdx = -1; s.hoverIdx = -1; s.shakeAmt = 0;
  }

  function computeLayout(w, h) {
    const cx = w * 0.5;
    const isNarrow = w < 680;
    const breachY = h * 0.22;
    const midY = h * 0.58;
    const sep = isNarrow ? w * 0.29 : Math.min(200, w * 0.19);
    const levers = [
      { id: 0, label: 'I',   x: cx - sep, y: midY, len: isNarrow ? 74 : 96 },
      { id: 1, label: 'II',  x: cx,       y: midY, len: isNarrow ? 74 : 96 },
      { id: 2, label: 'III', x: cx + sep, y: midY, len: isNarrow ? 74 : 96 },
    ];
    return { w, h, cx, isNarrow, breachY, midY, levers };
  }

  function pullLever(s, idx, val, audio) {
    const prev = s.levers[idx];
    s.levers[idx] = MP.clamp(val, 0, 1);
    if (prev < 0.95 && s.levers[idx] >= 0.95) {
      s.levers[idx] = 1.0;
      s.shakeAmt = 5;
      if (audio && audio.playBoltLock) audio.playBoltLock(idx % 2);
    }
  }

  function stepPhase13(s, dt, layout, audio, keysDown, onWin, onFail) {
    s.time += dt;
    s.shakeAmt = Math.max(0, s.shakeAmt - dt * 16);

    if (s.mode === 'playing') {
      s.timeLeft = Math.max(0, s.timeLeft - dt);
      audio.setRainIntensity(0.66, 3900);
      audio.setSluiceFlow(0.75 * s.waterLevel);

      const sealed = s.levers.filter((v) => v >= 0.98).length;
      const riseRate = sealed === 3 ? -0.28 : (0.045 - sealed * 0.012);
      s.waterLevel = MP.clamp(s.waterLevel + riseRate * dt, 0.12, 1.0);

      if (sealed === 3) {
        s.mode = 'won';
        if (audio && audio.playSurgeWin) audio.playSurgeWin();
        audio.setRainIntensity(0.32, 2400);
        if (onWin) onWin();
      } else if (s.timeLeft <= 0 || s.waterLevel >= 1.0) {
        s.mode = 'failed';
        s.waterLevel = 1.0;
        if (audio && audio.playSurgeFail) audio.playSurgeFail();
        if (onFail) onFail();
      }
    } else if (s.mode === 'won') {
      s.waterLevel = MP.lerp(s.waterLevel, 0.14, dt * 1.4);
    } else if (s.mode === 'intro') {
      s.waterLevel = 0.56 + Math.sin(s.time * 1.8) * 0.02;
    }
  }

  function renderPhase13(ctx, s, layout) {
    const { w, h, cx, breachY, midY, levers } = layout;
    const t = s.time, won = s.mode === 'won';

    ctx.save();
    if (s.shakeAmt > 0.2) ctx.translate((Math.random() - 0.5) * s.shakeAmt, (Math.random() - 0.5) * s.shakeAmt);

    // Stormy overcast sky + upper flood wall
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#101824'); sky.addColorStop(0.24, '#243138'); sky.addColorStop(1, '#101b1e');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);

    // Breaching upper flood wall & foaming breach crack
    ctx.fillStyle = '#2a3438'; ctx.fillRect(0, breachY - 36, w, 58);
    const breachOpen = won ? 0.1 : 1 - (s.levers.reduce((a, b) => a + b, 0) / 3);
    if (breachOpen > 0.05) {
      const bw = 96 + breachOpen * 110;
      const bg = ctx.createLinearGradient(cx, breachY - 12, cx, h);
      bg.addColorStop(0, `rgba(210, 238, 248, ${0.72 * breachOpen})`);
      bg.addColorStop(0.45, `rgba(92, 138, 152, ${0.52 * breachOpen})`);
      bg.addColorStop(1, `rgba(52, 82, 92, ${0.22 * breachOpen})`);
      ctx.fillStyle = bg; ctx.fillRect(cx - bw * 0.5, breachY - 8, bw, h - breachY);
    }

    // Wet stepped STONE STAIRS cascading from breach down past mid-tier levers
    const steps = 10;
    for (let i = 0; i < steps; i++) {
      const sy = breachY + 22 + (i * (h - breachY - 22)) / steps;
      const sh = (h - breachY - 22) / steps;
      ctx.fillStyle = i % 2 === 0 ? '#273336' : '#1f2a2d';
      ctx.fillRect(0, sy, w, sh);
      // Specular wet stair lip catching monsoon rain
      ctx.fillStyle = 'rgba(176, 218, 232, 0.16)';
      ctx.fillRect(0, sy, w, 3);
    }

    // Rushing foam pouring down the stairs
    if (breachOpen > 0.08) {
      ctx.strokeStyle = `rgba(226, 246, 255, ${0.42 * breachOpen})`;
      ctx.lineWidth = 2.2;
      s.props.foam.forEach((f) => {
        const fx = cx + (f.x - 0.5) * (w * 0.55);
        const fy = breachY + ((f.y + t * f.speed) % 1) * (h - breachY);
        ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx, fy + f.len); ctx.stroke();
      });
    }

    // Rising water level climbing the stairs toward the mid-tier levers
    const surfY = MP.lerp(h + 10, breachY + 34, s.waterLevel);
    ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(w, h);
    for (let x = w; x >= 0; x -= 20) {
      ctx.lineTo(x, surfY + Math.sin(t * 4.5 + x * 0.03) * 5);
    }
    ctx.closePath();
    ctx.fillStyle = won ? 'rgba(42, 108, 128, 0.58)' : 'rgba(46, 62, 62, 0.72)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(218, 240, 248, 0.55)'; ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 20) {
      const yy = surfY + Math.sin(t * 4.5 + x * 0.03) * 5;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();

    // 3 Mid-Tier Breach Sealing Levers
    levers.forEach((lv, i) => {
      const val = s.levers[i], locked = val >= 0.98, hov = s.hoverIdx === i || s.dragIdx === i;
      ctx.save(); ctx.translate(lv.x, lv.y);
      ctx.fillStyle = '#2c3534'; ctx.strokeStyle = locked ? '#9ff5c4' : (hov ? '#fff2cc' : '#d4a657');
      ctx.lineWidth = locked || hov ? 2.4 : 1.6;
      ctx.fillRect(-34, -18, 68, 42); ctx.strokeRect(-34, -18, 68, 42);

      const ang = MP.lerp(-1.25, 1.15, val);
      ctx.save(); ctx.rotate(ang);
      ctx.fillStyle = '#c89b4b'; ctx.fillRect(0, -6, lv.len * 0.65, 12);
      ctx.fillStyle = locked ? '#7ee0a8' : '#e06042';
      ctx.beginPath(); ctx.arc(lv.len * 0.65, 0, 12, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      ctx.font = '600 9.5px "Inter", sans-serif'; ctx.textAlign = 'center';
      ctx.fillStyle = locked ? '#c8ffe0' : '#ffe8b8';
      ctx.fillText(locked ? `SEALED ${lv.label}` : `LEVER ${lv.label} (${i + 1})`, 0, 42);
      ctx.restore();
    });

    // Heavy monsoon rain streaks
    ctx.lineWidth = 1.2;
    s.props.rain.forEach((d) => {
      const px = ((d.x + t * d.speed * 0.28) % 1.18 - 0.09) * w;
      const py = ((d.y + t * d.speed) % 1.18 - 0.09) * h;
      ctx.strokeStyle = `rgba(202, 232, 248, ${d.alpha})`;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + d.len * 0.28, py + d.len); ctx.stroke();
    });
    ctx.restore();
  }

  function hitTest(layout, x, y) {
    for (let i = 0; i < layout.levers.length; i++) {
      const lv = layout.levers[i];
      if (Math.abs(x - lv.x) <= 50 && Math.abs(y - lv.y) <= 72) return i;
    }
    return -1;
  }

  MP.Phase13 = {
    BREACH_TIME,
    createState: createPhase13State,
    reset: resetPhase13,
    computeLayout,
    pullLever,
    step: stepPhase13,
    render: renderPhase13,
    hitTest,
  };
})(window);
