(function (global) {
  const MP = (global.MP = global.MP || {});

  function createPhase21State(seed = 21043) {
    const rand = MP.seededRandom(seed);
    const rain = [];
    for (let i = 0; i < 125; i++) {
      rain.push({ x: rand(), y: rand(), speed: 0.78 + rand() * 0.48, len: 16 + rand() * 20, alpha: 0.08 + rand() * 0.13 });
    }
    return {
      mode: 'intro', // 'intro' | 'playing' | 'complete'
      time: 0,
      playElapsed: 0,
      poles: [0, 0, 0], // 0 = poised, 1 = pried submerged lever locked!
      hoverIdx: -1,
      splashTimer: 0,
      completeShown: false,
      props: { rain },
    };
  }

  function resetPhase21(s) {
    s.time = 0; s.playElapsed = 0; s.poles = [0, 0, 0];
    s.hoverIdx = -1; s.splashTimer = 0; s.completeShown = false;
  }

  function computeLayout(w, h) {
    const cx = w * 0.5, isNarrow = w < 680;
    const deckY = h * 0.25; // dry uppermost observatory terrace edge
    const waterY = h * 0.37; // churning rainwater surface
    const subY = h * 0.78; // submerged lever bed
    const sep = isNarrow ? w * 0.29 : Math.min(210, w * 0.22);
    const stations = [
      { id: 0, label: 'I',   x: cx - sep },
      { id: 1, label: 'II',  x: cx },
      { id: 2, label: 'III', x: cx + sep },
    ];
    return { w, h, cx, deckY, waterY, subY, stations };
  }

  function pryPole(s, idx, audio) {
    if (s.mode !== 'playing' || s.poles[idx] >= 1) return false;
    s.poles[idx] = MP.clamp(s.poles[idx] + 0.36, 0, 1);
    if (audio && audio.playSubmergedTurn) audio.playSubmergedTurn();
    if (audio && audio.playBubbleBurst) audio.playBubbleBurst();
    if (s.poles[idx] >= 1) {
      if (audio && audio.playBoltLock) audio.playBoltLock(idx % 2);
      if (s.poles.every((p) => p >= 1)) {
        s.mode = 'complete';
        if (audio && audio.playHunterChime) audio.playHunterChime();
      }
    }
    return true;
  }

  function stepPhase21(s, dt, layout, audio, keysDown, onComplete) {
    s.time += dt;
    if (s.mode === 'playing') {
      s.playElapsed += dt;
      audio.setRainIntensity(0.52, 3300);
      audio.setSluiceFlow(0.45);
    } else if (s.mode === 'complete' && !s.completeShown) {
      s.completeShown = true;
      if (onComplete) onComplete();
    }
  }

  function renderPhase21(ctx, s, layout) {
    const { w, h, deckY, waterY, subY, stations } = layout;
    const t = s.time, won = s.mode === 'complete';

    // Moody twilight observatory sky
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#0d1b26'); sky.addColorStop(0.28, '#1b313e'); sky.addColorStop(1, '#09181f');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);

    // Dry uppermost observatory terrace (carved stone parapet & warm lantern glow)
    ctx.fillStyle = '#2d373a'; ctx.fillRect(0, deckY - 46, w, 58);
    ctx.strokeStyle = 'rgba(242, 207, 132, 0.32)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, deckY + 12); ctx.lineTo(w, deckY + 12); ctx.stroke();

    // Churning flooded sunken observatory basin
    ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(w, h);
    for (let x = w; x >= 0; x -= 20) ctx.lineTo(x, waterY + Math.sin(t * 4.2 + x * 0.03) * (won ? 2.5 : 6));
    ctx.closePath();
    ctx.fillStyle = won ? 'rgba(32, 92, 112, 0.68)' : 'rgba(30, 56, 66, 0.78)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(198, 236, 250, 0.45)'; ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 20) {
      const yy = waterY + Math.sin(t * 4.2 + x * 0.03) * (won ? 2.5 : 6);
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();

    // 3 Submerged Bronze Levers & Wooden Pry Poles from the dry upper terrace
    stations.forEach((st, i) => {
      const p = s.poles[i], lk = p >= 1, hov = s.hoverIdx === i;
      const sway = lk ? 0 : Math.sin(t * 3 + i) * 3;
      const tipX = st.x + sway + p * 34;

      // Submerged bronze lever glowing faintly beneath churning waves
      ctx.save(); ctx.translate(st.x, subY);
      ctx.fillStyle = lk ? '#2a5a4e' : '#2a2a24';
      ctx.strokeStyle = lk ? '#a8f6d2' : '#c89b4b';
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      const la = MP.lerp(-1.1, 0.9, p);
      ctx.save(); ctx.rotate(la);
      ctx.fillStyle = lk ? '#a8f6d2' : '#d6aa5c';
      ctx.fillRect(0, -6, 52, 12);
      ctx.restore();
      ctx.restore();

      // Long wet WOODEN POLE reaching down from the dry upper parapet to pry the submerged lever!
      ctx.save();
      ctx.strokeStyle = hov ? '#e4ba82' : '#8c6239';
      ctx.lineWidth = hov ? 9 : 7.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(st.x - 16 - p * 18, deckY - 38); ctx.lineTo(tipX, subY - 6); ctx.stroke();
      // Wet highlight edge on pole
      ctx.strokeStyle = 'rgba(255, 232, 198, 0.28)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(st.x - 17 - p * 18, deckY - 38); ctx.lineTo(tipX - 1, subY - 6); ctx.stroke();
      ctx.restore();

      // Upper parapet control badge
      ctx.fillStyle = lk ? '#244a3c' : (hov ? '#5c4224' : '#2c2620');
      ctx.strokeStyle = lk ? '#9ff5c4' : (hov ? '#fff2cc' : '#d4a657');
      ctx.lineWidth = lk || hov ? 2.4 : 1.5;
      ctx.beginPath(); ctx.roundRect(st.x - 46, deckY - 36, 92, 34, 8); ctx.fill(); ctx.stroke();
      ctx.font = '600 9.5px "Inter", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = lk ? '#d8ffe8' : '#ffe8b8';
      ctx.fillText(lk ? `LOCKED ${st.label}` : `PRY ${st.label} (${Math.round(p * 100)}%)`, st.x, deckY - 19);
    });

    // Rain streaks
    ctx.lineWidth = 1.1;
    s.props.rain.forEach((d) => {
      const px = ((d.x + t * d.speed * 0.24) % 1.15 - 0.075) * w;
      const py = ((d.y + t * d.speed) % 1.15 - 0.075) * h;
      ctx.strokeStyle = `rgba(202, 236, 250, ${d.alpha})`;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + d.len * 0.24, py + d.len); ctx.stroke();
    });
  }

  function hitTest(layout, x, y) {
    for (let i = 0; i < layout.stations.length; i++) {
      const st = layout.stations[i];
      if (Math.abs(x - st.x) <= 56 && y >= layout.deckY - 46 && y <= layout.subY + 34) return i;
    }
    return -1;
  }

  MP.Phase21 = {
    createState: createPhase21State,
    reset: resetPhase21,
    computeLayout,
    pryPole,
    step: stepPhase21,
    render: renderPhase21,
    hitTest,
  };
})(window);
