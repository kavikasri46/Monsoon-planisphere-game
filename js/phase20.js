(function (global) {
  const MP = (global.MP = global.MP || {});

  const RACE_TIME = 18.0;

  function createPhase20State(seed = 20099) {
    const rand = MP.seededRandom(seed);
    const rain = [];
    for (let i = 0; i < 120; i++) {
      rain.push({ x: rand(), y: rand(), speed: 0.78 + rand() * 0.48, len: 18 + rand() * 20, alpha: 0.08 + rand() * 0.14 });
    }
    return {
      mode: 'intro', // 'intro' | 'playing' | 'won' | 'failed'
      time: 0,
      timeLeft: RACE_TIME,
      levels: [0.92, 0.44, 0.25], // Upper starts swollen; draining it floods Middle!
      sluices: [false, false], // [Upper→Middle, Middle→Lower]
      hoverIdx: -1,
      props: { rain },
    };
  }

  function resetPhase20(s) {
    s.time = 0; s.timeLeft = RACE_TIME;
    s.levels = [0.92, 0.44, 0.25];
    s.sluices = [false, false]; s.hoverIdx = -1;
  }

  function computeLayout(w, h) {
    const cx = w * 0.5, isNarrow = w < 680;
    const tw = isNarrow ? w - 44 : Math.min(620, w * 0.62);
    const th = MP.clamp(h * 0.16, 86, 126);
    const gap = 28;
    const startY = h * 0.19;
    const terraces = [0, 1, 2].map((i) => ({
      id: i, name: ['UPPER TERRACE', 'MIDDLE TIER', 'LOWER OUTFLOW'][i],
      x: cx - tw * 0.5, y: startY + i * (th + gap), w: tw, h: th,
    }));
    const btns = [
      { id: 0, label: 'UPPER SLUICE', x: cx - (isNarrow ? 80 : 120), y: Math.min(h - 62, h * 0.85) },
      { id: 1, label: 'MIDDLE SLUICE', x: cx + (isNarrow ? 80 : 120), y: Math.min(h - 62, h * 0.85) },
    ];
    return { w, h, cx, terraces, btns };
  }

  function toggleSluice(s, idx, audio) {
    if (s.mode !== 'playing') return;
    s.sluices[idx] = !s.sluices[idx];
    if (audio && audio.playGearClutchToggle) audio.playGearClutchToggle(s.sluices[idx]);
  }

  function stepPhase20(s, dt, layout, audio, keysDown, onWin, onFail) {
    s.time += dt;
    if (s.mode === 'playing') {
      s.timeLeft = Math.max(0, s.timeLeft - dt);
      audio.setRainIntensity(0.48, 3200);
      audio.setSluiceFlow(s.sluices[0] || s.sluices[1] ? 0.72 : 0.15);

      const rainIn = 0.012;
      // Draining upper rapidly TEMPORARILY floods middle tier!
      const f01 = s.sluices[0] && s.levels[0] > 0.04 ? 0.14 : 0;
      const f12 = s.sluices[1] && s.levels[1] > 0.04 ? 0.165 : 0;
      const fOut = 0.12;

      s.levels[0] = MP.clamp(s.levels[0] + (rainIn - f01) * dt, 0.02, 1.0);
      s.levels[1] = MP.clamp(s.levels[1] + (rainIn * 0.6 + f01 - f12) * dt, 0.02, 1.0);
      s.levels[2] = MP.clamp(s.levels[2] + (rainIn * 0.4 + f12 - fOut) * dt, 0.02, 1.0);

      if (s.levels[0] <= 0.30 && s.levels[1] <= 0.58) {
        s.mode = 'won';
        if (audio && audio.playPortalIgnition) audio.playPortalIgnition();
        if (onWin) onWin();
      } else if (s.timeLeft <= 0 || s.levels[1] >= 0.99) {
        s.mode = 'failed';
        if (audio && audio.playSurgeFail) audio.playSurgeFail();
        if (onFail) onFail();
      }
    }
  }

  function renderPhase20(ctx, s, layout) {
    const { w, h, cx, terraces, btns } = layout;
    const t = s.time, won = s.mode === 'won';

    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#0e1d26'); bg.addColorStop(0.55, '#162f35'); bg.addColorStop(1, '#091619');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

    terraces.forEach((tr, i) => {
      const lv = s.levels[i];
      const warn = i === 1 && lv >= 0.78 && !won;

      ctx.save();
      ctx.beginPath(); ctx.roundRect(tr.x, tr.y, tr.w, tr.h, 14);
      ctx.fillStyle = '#0f2228'; ctx.fill(); ctx.clip();

      const fy = tr.y + tr.h * (1 - lv);
      ctx.fillStyle = warn ? 'rgba(208, 108, 68, 0.65)' : (won ? 'rgba(72, 188, 178, 0.52)' : 'rgba(56, 138, 162, 0.62)');
      ctx.fillRect(tr.x, fy, tr.w, tr.y + tr.h - fy);
      ctx.strokeStyle = warn ? '#ffb892' : 'rgba(206, 240, 250, 0.5)'; ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = tr.x; x <= tr.x + tr.w; x += 18) {
        const yy = fy + Math.sin(t * 4.5 + x * 0.04) * 3;
        if (x === tr.x) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
      }
      ctx.stroke();
      ctx.restore();

      ctx.beginPath(); ctx.roundRect(tr.x, tr.y, tr.w, tr.h, 14);
      ctx.strokeStyle = warn ? '#ff9d72' : (won ? '#9ff5c4' : 'rgba(212, 166, 87, 0.5)');
      ctx.lineWidth = warn || won ? 2.6 : 1.6; ctx.stroke();

      ctx.font = '600 10px "Inter", sans-serif'; ctx.textAlign = 'left';
      ctx.fillStyle = warn ? '#ffc4a8' : '#e6d8ba';
      ctx.fillText(`${tr.name} · ${Math.round(lv * 100)}%`, tr.x + 14, tr.y + 18);

      // Waterfall cascade if sluice below this terrace is open
      if (i < 2 && s.sluices[i]) {
        const nb = terraces[i + 1];
        ctx.fillStyle = 'rgba(188, 240, 255, 0.58)';
        ctx.fillRect(cx - 18, tr.y + tr.h - 2, 36, nb.y - (tr.y + tr.h) + 6);
      }
    });

    // Two toggleable Counter-Balance Sluice levers
    btns.forEach((b, i) => {
      const open = s.sluices[i], hov = s.hoverIdx === i;
      ctx.save(); ctx.translate(b.x, b.y);
      ctx.fillStyle = open ? '#24524a' : '#2c2620';
      ctx.strokeStyle = open ? '#9ff5c4' : (hov ? '#fff2cc' : '#d4a657');
      ctx.lineWidth = open || hov ? 2.6 : 1.6;
      ctx.beginPath(); ctx.roundRect(-84, -22, 168, 44, 12); ctx.fill(); ctx.stroke();
      ctx.font = '600 10px "Inter", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = open ? '#d8ffe8' : '#ffe8b8';
      ctx.fillText(`${b.label}: ${open ? 'OPEN' : 'SHUT'} (${i + 1})`, 0, 0.5);
      ctx.restore();
    });

    ctx.lineWidth = 1.1;
    s.props.rain.forEach((d) => {
      const px = ((d.x + t * d.speed * 0.24) % 1.15 - 0.075) * w;
      const py = ((d.y + t * d.speed) % 1.15 - 0.075) * h;
      ctx.strokeStyle = `rgba(202, 232, 248, ${d.alpha})`;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + d.len * 0.24, py + d.len); ctx.stroke();
    });
  }

  function hitTest(layout, x, y) {
    for (let i = 0; i < layout.btns.length; i++) {
      const b = layout.btns[i];
      if (Math.abs(x - b.x) <= 88 && Math.abs(y - b.y) <= 26) return i;
    }
    return -1;
  }

  MP.Phase20 = {
    RACE_TIME,
    createState: createPhase20State,
    reset: resetPhase20,
    computeLayout,
    toggleSluice,
    step: stepPhase20,
    render: renderPhase20,
    hitTest,
  };
})(window);
