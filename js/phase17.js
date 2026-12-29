(function (global) {
  const MP = (global.MP = global.MP || {});

  function createPhase17State(seed = 17083) {
    const rand = MP.seededRandom(seed);
    const rain = [];
    for (let i = 0; i < 195; i++) {
      rain.push({ x: rand(), y: rand(), speed: 1.1 + rand() * 0.72, len: 24 + rand() * 28, alpha: 0.1 + rand() * 0.18 });
    }
    return {
      mode: 'intro', // 'intro' | 'playing' | 'complete'
      time: 0,
      playElapsed: 0,
      floodDepth: 0.56, // submerges bottom two terrace tiers completely!
      // Player position along elevated slippery stone platforms (0, 1, 2)
      platIdx: 0,
      px: 0, // interpolated visual X
      pins: [false, false, false], // 1 high brass storm pin per elevated platform
      completeShown: false,
      props: { rain },
    };
  }

  function resetPhase17(s, layout) {
    s.time = 0; s.playElapsed = 0; s.floodDepth = 0.56;
    s.platIdx = 0; s.pins = [false, false, false]; s.completeShown = false;
    if (layout) s.px = layout.platforms[0].x;
  }

  function computeLayout(w, h) {
    const cx = w * 0.5, isNarrow = w < 680;
    const floodY = h * 0.54; // submerges bottom 2 terrace tiers!
    const sep = isNarrow ? w * 0.30 : Math.min(240, w * 0.24);
    const platW = isNarrow ? 94 : 136;
    const platforms = [
      { id: 0, label: 'WEST',   x: cx - sep, y: h * 0.42, w: platW },
      { id: 1, label: 'CENTER', x: cx,       y: h * 0.37, w: platW },
      { id: 2, label: 'EAST',   x: cx + sep, y: h * 0.43, w: platW },
    ];
    return { w, h, cx, floodY, platforms };
  }

  function moveToPlatform(s, idx, audio) {
    if (s.mode !== 'playing' || idx < 0 || idx > 2) return;
    s.platIdx = idx;
    if (!s.pins[idx]) {
      s.pins[idx] = true;
      if (audio && audio.playBoltLock) audio.playBoltLock(idx % 2);
      if (s.pins.every(Boolean)) {
        s.mode = 'complete';
        if (audio && audio.playSurgeWin) audio.playSurgeWin();
      }
    } else if (audio && audio.playBrassTick) {
      audio.playBrassTick(0.6, true);
    }
  }

  function stepPhase17(s, dt, layout, audio, keysDown, onComplete) {
    s.time += dt;
    const targetX = layout.platforms[s.platIdx].x;
    if (!s.px) s.px = targetX;
    // Slippery wet stone ease (gentle overshoot glide)
    s.px = MP.lerp(s.px, targetX, Math.min(1, dt * 6.5));

    if (s.mode === 'playing') {
      s.playElapsed += dt;
      audio.setRainIntensity(0.75, 4200);
      audio.setSluiceFlow(0.85);
    } else if (s.mode === 'complete') {
      s.floodDepth = MP.lerp(s.floodDepth, 0.14, dt * 1.2);
      if (!s.completeShown && onComplete) { s.completeShown = true; onComplete(); }
    }
  }

  function renderPhase17(ctx, s, layout) {
    const { w, h, floodY, platforms } = layout;
    const t = s.time, won = s.mode === 'complete';

    // Dark torrential sky
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#0a111a'); sky.addColorStop(0.45, '#192934'); sky.addColorStop(1, '#0e1b1f');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);

    // Submerged bottom two terrace tiers visible ghostly below floodline
    [0.64, 0.80].forEach((ny, i) => {
      ctx.fillStyle = i === 0 ? '#1b2e30' : '#142325';
      ctx.fillRect(0, h * ny, w, h * 0.15);
      ctx.strokeStyle = 'rgba(130, 180, 190, 0.14)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, h * ny); ctx.lineTo(w, h * ny); ctx.stroke();
    });

    // Roaring flash flood water submerging bottom two terrace tiers
    const waterY = won ? MP.lerp(floodY, h * 0.86, 1 - (s.floodDepth - 0.14) / 0.42) : floodY;
    ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(w, h);
    for (let x = w; x >= 0; x -= 20) {
      ctx.lineTo(x, waterY + Math.sin(t * 5.8 + x * 0.03) * (won ? 3 : 8));
    }
    ctx.closePath();
    ctx.fillStyle = won ? 'rgba(42, 108, 128, 0.56)' : 'rgba(44, 62, 64, 0.78)';
    ctx.fill();
    ctx.strokeStyle = `rgba(218, 240, 248, ${won ? 0.42 : 0.65})`; ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 20) {
      const yy = waterY + Math.sin(t * 5.8 + x * 0.03) * (won ? 3 : 8);
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();

    // 3 elevated slippery wet stone platforms above the floodline
    platforms.forEach((p, i) => {
      const lit = s.pins[i], here = s.platIdx === i;
      ctx.fillStyle = '#2b3638';
      ctx.fillRect(p.x - p.w * 0.5, p.y, p.w, 22);
      ctx.fillStyle = '#1d2628';
      ctx.fillRect(p.x - p.w * 0.25, p.y + 22, p.w * 0.5, h - p.y);
      ctx.strokeStyle = lit ? '#9ff5c4' : (here ? '#ffeaa8' : 'rgba(176, 218, 232, 0.45)');
      ctx.lineWidth = lit || here ? 2.6 : 1.5;
      ctx.strokeRect(p.x - p.w * 0.5, p.y, p.w, 22);

      // Wet rain specular lip
      ctx.fillStyle = 'rgba(202, 238, 250, 0.28)';
      ctx.fillRect(p.x - p.w * 0.48, p.y + 1, p.w * 0.96, 3);

      // High brass storm pin beacon on each platform
      ctx.fillStyle = lit ? '#8cf0b4' : '#f4cf84';
      ctx.beginPath(); ctx.arc(p.x, p.y - 26, lit ? 9 : 11, 0, Math.PI * 2); ctx.fill();
      ctx.font = '600 9px "Inter", sans-serif'; ctx.textAlign = 'center';
      ctx.fillStyle = lit ? '#c8ffe0' : '#ffe8b8';
      ctx.fillText(lit ? 'LOCKED' : `${p.label} (${i + 1})`, p.x, p.y + 14);
    });

    // Initiate silhouette standing atop the slippery stone platforms
    const curY = platforms[s.platIdx].y;
    ctx.fillStyle = '#101d24';
    ctx.beginPath(); ctx.ellipse(s.px, curY - 14, 16, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#a8844c'; // conical rain-hat
    ctx.beginPath(); ctx.moveTo(s.px - 26, curY - 28); ctx.lineTo(s.px, curY - 48); ctx.lineTo(s.px + 26, curY - 28); ctx.closePath(); ctx.fill();

    // Torrential driving rain sheets
    ctx.lineWidth = 1.25;
    s.props.rain.forEach((d) => {
      const px = ((d.x + t * d.speed * 0.36) % 1.2 - 0.1) * w;
      const py = ((d.y + t * d.speed) % 1.2 - 0.1) * h;
      ctx.strokeStyle = `rgba(206, 232, 248, ${d.alpha * (won ? 0.45 : 1)})`;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + d.len * 0.36, py + d.len); ctx.stroke();
    });
  }

  function hitTest(layout, x, y) {
    for (let i = 0; i < layout.platforms.length; i++) {
      const p = layout.platforms[i];
      if (Math.abs(x - p.x) <= p.w * 0.65 && y >= p.y - 68 && y <= p.y + 42) return i;
    }
    return -1;
  }

  MP.Phase17 = {
    createState: createPhase17State,
    reset: resetPhase17,
    computeLayout,
    moveToPlatform,
    step: stepPhase17,
    render: renderPhase17,
    hitTest,
  };
})(window);
