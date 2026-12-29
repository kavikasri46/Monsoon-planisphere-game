(function (global) {
  const MP = (global.MP = global.MP || {});

  function createPhase8State(seed = 88109) {
    const rand = MP.seededRandom(seed);

    // Swirling underwater bubbles rising from the diving initiate & sunken grate
    const bubbles = [];
    for (let i = 0; i < 48; i++) {
      bubbles.push({
        x: rand(),
        y: rand(),
        r: 1.8 + rand() * 5.2,
        speed: 0.08 + rand() * 0.14,
        wobble: rand() * Math.PI * 2,
      });
    }

    // Creeping muddy silt runoff plumes entering from upper corners toward the starlight
    const plumes = [];
    for (let i = 0; i < 18; i++) {
      const side = i < 9 ? 0 : 1;
      plumes.push({
        side,
        baseX: side === 0 ? rand() * 0.44 : 0.56 + rand() * 0.44,
        baseY: 0.14 + rand() * 0.42,
        rx: 75 + rand() * 115,
        ry: 32 + rand() * 48,
        speed: 0.35 + rand() * 0.55,
        phase: rand() * Math.PI * 2,
      });
    }

    // Submerged star alignment dots shimmering through the swirling rainwater surface above
    const stars = [
      { x: 0.34, y: 0.07 }, { x: 0.41, y: 0.05 }, { x: 0.49, y: 0.08 },
      { x: 0.56, y: 0.06 }, { x: 0.64, y: 0.09 }, { x: 0.48, y: 0.12 },
    ];

    // Submerged swaying rice blades / pond weeds along sunken stone floor
    const weeds = [];
    for (let i = 0; i < 24; i++) {
      weeds.push({
        x: rand(),
        h: 34 + rand() * 52,
        phase: rand() * Math.PI * 2,
        shade: rand(),
      });
    }

    return {
      mode: 'intro', // 'intro' | 'playing' | 'won' | 'failed'
      time: 0,
      playElapsed: 0,
      // Drowned bronze lever progress (0 = shut, 1 = locked open flushing silt!)
      leverVal: 0.0,
      leverDrag: false,
      dragStartX: 0,
      dragStartY: 0,
      dragStartVal: 0,
      hoverLever: false,
      lastNotch: 0,
      // Star alignment clarity (1.0 = crystal clear, 0.0 = ruined by muddy runoff!)
      clarity: 0.88,
      // Initiate breath (1.0 = full, drains gently underwater; press Space / Surface btn to gulp air!)
      breath: 1.0,
      surfacing: false,
      surfaceTimer: 0,
      // Animated diver depth (0 = at surface, 1 = right beside drowned lever)
      diverDepth: 0.88,
      bubbleTimer: 0,
      flushProgress: 0,
      props: { bubbles, plumes, stars, weeds },
    };
  }

  function resetPhase8(s) {
    s.time = 0;
    s.playElapsed = 0;
    s.leverVal = 0.0;
    s.leverDrag = false;
    s.hoverLever = false;
    s.lastNotch = 0;
    s.clarity = 0.88;
    s.breath = 1.0;
    s.surfacing = false;
    s.surfaceTimer = 0;
    s.diverDepth = 0.88;
    s.flushProgress = 0;
  }

  function computeLayout(w, h) {
    const cx = w * 0.5;
    const isNarrow = w < 680;
    const surfaceY = h * 0.16;
    const floorY = h * 0.84;
    const leverLen = isNarrow ? MP.clamp(h * 0.16, 84, 118) : MP.clamp(h * 0.21, 120, 160);
    const leverX = cx;
    const leverY = floorY - 8;
    const diverX = cx - (isNarrow ? 94 : 158);
    const surfaceBtn = { x: Math.min(w - 92, cx + (isNarrow ? 105 : 220)), y: surfaceY + 48, r: 34 };
    return { w, h, cx, isNarrow, surfaceY, floorY, leverX, leverY, leverLen, diverX, surfaceBtn };
  }

  function kickSurface(s, audio) {
    if (s.mode !== 'playing' || s.surfacing) return;
    s.surfacing = true;
    s.surfaceTimer = 0.95;
    s.leverDrag = false;
    audio.playBubbleBurst();
  }

  function setLever(s, val, audio) {
    const next = MP.clamp(val, 0, 1);
    s.leverVal = next;
    const notch = Math.round(next * 5);
    if (notch !== s.lastNotch) {
      s.lastNotch = notch;
      audio.playSubmergedTurn();
      audio.playBubbleBurst();
    }
  }

  function stepPhase8(s, dt, layout, audio, keysDown, onWin, onFail) {
    s.time += dt;

    // Gentle rising underwater bubbles
    s.props.bubbles.forEach((b) => {
      b.y -= b.speed * dt * (1 + s.leverVal * 0.9);
      if (b.y < 0.12) {
        b.y = 0.96;
        b.x = Math.random();
      }
    });

    if (s.mode === 'playing') {
      s.playElapsed += dt;
      // Muffled deep underwater rainwater hum
      audio.setRainIntensity(0.32, 620);
      audio.setSluiceFlow(0.28 + s.leverVal * 0.55);

      // Surfacing animation to gulp air & refill breath!
      if (s.surfacing) {
        s.surfaceTimer -= dt;
        s.diverDepth = MP.lerp(s.diverDepth, 0.08, Math.min(1, dt * 6.5));
        if (s.surfaceTimer <= 0.45 && s.breath < 0.98) {
          s.breath = 1.0;
          audio.playSurfaceGasp();
        }
        if (s.surfaceTimer <= 0) {
          s.surfacing = false;
        }
      } else {
        s.diverDepth = MP.lerp(s.diverDepth, 0.92, Math.min(1, dt * 4.0));
        // Gentle breath consumption underwater (forces graceful rhythm without harshness)
        s.breath = MP.clamp(s.breath - dt * 0.095, 0, 1);
        if (s.breath <= 0.01) {
          // Auto gasp back to surface if player completely empties breath, costing tiny clarity!
          s.clarity = Math.max(0.05, s.clarity - 0.12);
          kickSurface(s, audio);
        }

        // Keyboard turning of the drowned lever (Right/D/Down = pull open!)
        let move = 0;
        if (keysDown.has('arrowright') || keysDown.has('d') || keysDown.has('arrowdown') || keysDown.has('s')) move += 1;
        if (keysDown.has('arrowleft') || keysDown.has('a')) move -= 1;
        if (move !== 0) {
          setLever(s, s.leverVal + move * 0.58 * dt, audio);
        }
      }

      // Swirling underwater current gently resists an unlocked drowned lever slightly
      if (!s.leverDrag && s.leverVal > 0 && s.leverVal < 0.99) {
        s.leverVal = Math.max(0, s.leverVal - dt * 0.025);
      }

      // Muddy runoff degrades star clarity overhead while the drowned lever remains shut!
      const siltRate = 0.036 - s.leverVal * 0.055;
      s.clarity = MP.clamp(s.clarity - siltRate * dt, 0, 1);

      // Win condition: pull drowned bronze lever fully open to flush muddy runoff!
      if (s.leverVal >= 0.99) {
        s.leverVal = 1.0;
        s.mode = 'won';
        audio.setRainIntensity(0.28, 2200);
        audio.playPhase8Win();
        if (onWin) onWin();
      } else if (s.clarity <= 0) {
        s.mode = 'failed';
        audio.playSurgeFail();
        if (onFail) onFail();
      }
    } else if (s.mode === 'won') {
      s.flushProgress = MP.clamp(s.flushProgress + dt * 0.45, 0, 1);
      s.clarity = MP.lerp(s.clarity, 1.0, dt * 1.6);
      s.diverDepth = MP.lerp(s.diverDepth, 0.25, dt * 0.7);
    } else if (s.mode === 'intro') {
      s.diverDepth = 0.78 + Math.sin(s.time * 1.1) * 0.05;
    }
  }

  function drawUnderwaterWorld(ctx, s, layout) {
    const { w, h, cx, surfaceY, floorY } = layout;
    const t = s.time;
    const mud = 1.0 - s.clarity;

    // Deep underwater teal-indigo gradient subtly warming murky olive as runoff creeps in
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, `rgb(${Math.round(MP.lerp(24, 62, mud))}, ${Math.round(MP.lerp(64, 66, mud))}, ${Math.round(MP.lerp(82, 48, mud))})`);
    bg.addColorStop(0.55, `rgb(${Math.round(MP.lerp(14, 44, mud))}, ${Math.round(MP.lerp(42, 46, mud))}, ${Math.round(MP.lerp(54, 34, mud))})`);
    bg.addColorStop(1, '#08171c');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Pale cyan moonlight God-rays piercing downward from the swirling surface
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 5; i++) {
      const rx = w * (0.22 + i * 0.14) + Math.sin(t * 0.7 + i) * 18;
      const rg = ctx.createLinearGradient(rx, surfaceY, rx + 24, floorY);
      rg.addColorStop(0, `rgba(164, 238, 255, ${(0.12 + s.clarity * 0.14) * (1 - mud * 0.6)})`);
      rg.addColorStop(1, 'rgba(60, 150, 180, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(rx - 22, surfaceY);
      ctx.lineTo(rx + 22, surfaceY);
      ctx.lineTo(rx + 68, floorY);
      ctx.lineTo(rx - 32, floorY);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Refracted star alignment shining through the rainwater surface above!
    ctx.save();
    ctx.strokeStyle = `rgba(182, 240, 255, ${0.42 * s.clarity})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    s.props.stars.forEach((st, i) => {
      const sx = st.x * w + Math.sin(t * 2.2 + i) * 5;
      const sy = st.y * h + Math.cos(t * 1.9 + i) * 2;
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    });
    ctx.stroke();

    s.props.stars.forEach((st, i) => {
      const sx = st.x * w + Math.sin(t * 2.2 + i) * 5;
      const sy = st.y * h + Math.cos(t * 1.9 + i) * 2;
      const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, 18);
      g.addColorStop(0, `rgba(232, 252, 255, ${0.9 * s.clarity})`);
      g.addColorStop(1, 'rgba(116, 224, 255, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(sx, sy, 18, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    // Creeping muddy runoff plumes sweeping in from upper left & right corners (clear when lever opens!)
    const plumeScale = MP.clamp((1 - s.clarity) * 1.45 + 0.15, 0.08, 1.35) * (1 - s.flushProgress);
    s.props.plumes.forEach((p) => {
      const driftX = Math.sin(t * p.speed + p.phase) * 22;
      const px = p.baseX * w + (p.side === 0 ? 1 : -1) * (1 - s.clarity) * w * 0.18 + driftX;
      const py = p.baseY * h + Math.cos(t * p.speed * 0.7 + p.phase) * 10;
      const pg = ctx.createRadialGradient(px, py, 10, px, py, p.rx * plumeScale);
      pg.addColorStop(0, `rgba(92, 74, 42, ${0.56 * (1 - s.flushProgress)})`);
      pg.addColorStop(0.6, `rgba(74, 62, 38, ${0.28 * (1 - s.flushProgress)})`);
      pg.addColorStop(1, 'rgba(64, 54, 34, 0)');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.ellipse(px, py, p.rx * plumeScale, p.ry * plumeScale, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    // Churning rain-pocked water surface line viewed from underneath
    ctx.strokeStyle = `rgba(218, 246, 255, ${0.48 + s.clarity * 0.28})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 18) {
      const wy = surfaceY + Math.sin(t * 3.8 + x * 0.025) * 6 + Math.cos(t * 6.2 + x * 0.06) * 2.5;
      if (x === 0) ctx.moveTo(x, wy);
      else ctx.lineTo(x, wy);
    }
    ctx.stroke();

    // Submerged swaying weeds along the sunken stone floor
    ctx.lineCap = 'round';
    s.props.weeds.forEach((wd) => {
      const wx = wd.x * w;
      const sw = Math.sin(t * 2.0 + wd.phase) * 14;
      ctx.strokeStyle = wd.shade > 0.5 ? '#2f5e4d' : '#1e4238';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(wx, h);
      ctx.quadraticCurveTo(wx + sw * 0.45, h - wd.h * 0.55, wx + sw, h - wd.h);
      ctx.stroke();
    });

    // Sunken carved stone terrace floor + floor drain grate beneath drowned lever
    ctx.fillStyle = '#1b2626';
    ctx.fillRect(0, floorY, w, h - floorY);
    ctx.strokeStyle = 'rgba(130, 188, 196, 0.2)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    ctx.lineTo(w, floorY);
    ctx.stroke();

    // Swirling flush vortex pulling silt down into the floor grate as lever opens!
    if (s.leverVal > 0.12) {
      const fg = ctx.createRadialGradient(cx, floorY + 6, 4, cx, floorY + 6, 120 * s.leverVal);
      fg.addColorStop(0, `rgba(148, 236, 255, ${0.42 * s.leverVal})`);
      fg.addColorStop(1, 'rgba(54, 150, 178, 0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.ellipse(cx, floorY + 6, 120 * s.leverVal, 28 * s.leverVal, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Rising translucent air bubbles
    ctx.strokeStyle = 'rgba(220, 248, 255, 0.52)';
    ctx.fillStyle = 'rgba(196, 240, 255, 0.16)';
    ctx.lineWidth = 1;
    s.props.bubbles.forEach((b) => {
      const bx = b.x * w + Math.sin(t * 2.4 + b.wobble) * 10;
      const by = b.y * h;
      if (by < surfaceY) return;
      ctx.beginPath();
      ctx.arc(bx, by, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  }

  function drawDivingInitiate(ctx, s, layout) {
    const { diverX, surfaceY, floorY } = layout;
    const t = s.time;
    const y = MP.lerp(surfaceY + 12, floorY - 66, s.diverDepth) + Math.sin(t * 2.2) * 4;

    ctx.save();
    ctx.translate(diverX, y);

    // Soft breath ring hugging the diving initiate silhouette
    ctx.strokeStyle = 'rgba(176, 236, 252, 0.22)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 42, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = s.breath < 0.28 ? '#ff9d6e' : '#9ff0ff';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, 42, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * s.breath);
    ctx.stroke();

    // Flowing underwater cloak silhouette angled toward the drowned lever
    ctx.rotate(s.surfacing ? -0.45 : 0.28);
    ctx.fillStyle = '#0e1a21';
    ctx.beginPath();
    ctx.ellipse(-6, 4, 28, 16, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(148, 224, 246, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Head silhouette + reaching arm
    ctx.fillStyle = '#14252e';
    ctx.beginPath();
    ctx.arc(16, -6, 11, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#182b36';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(8, 2);
    ctx.lineTo(34, 14);
    ctx.stroke();

    ctx.restore();

    // Clickable surface air-gulp button near the rainwater surface!
    if (s.mode === 'playing') {
      const sb = layout.surfaceBtn;
      ctx.save();
      ctx.fillStyle = s.breath < 0.35 ? 'rgba(182, 74, 42, 0.5)' : 'rgba(14, 38, 48, 0.65)';
      ctx.strokeStyle = s.breath < 0.35 ? '#ffb68f' : 'rgba(164, 236, 255, 0.65)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(sb.x, sb.y, sb.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.font = '600 9px "Inter", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#e8faff';
      ctx.fillText('AIR', sb.x, sb.y - 5);
      ctx.font = '400 8.5px "Inter", system-ui, sans-serif';
      ctx.fillStyle = 'rgba(210, 240, 250, 0.8)';
      ctx.fillText('SPACE', sb.x, sb.y + 7);
      ctx.restore();
    }
  }

  function drawDrownedBronzeLever(ctx, s, layout) {
    const { leverX: cx, leverY: cy, leverLen: len } = layout;
    const t = s.time;

    ctx.save();
    ctx.translate(cx, cy);

    // Sunken notched bronze quadrant pedestal
    const qR = len * 0.72;
    ctx.fillStyle = '#332818';
    ctx.strokeStyle = s.leverVal >= 0.99 ? '#a8f6ff' : 'rgba(214, 170, 92, 0.58)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, qR, -Math.PI * 0.88, -Math.PI * 0.12);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Heavy underwater bronze lever beam sweeping left (-148°) → right (-32°)
    const ang = MP.lerp(-Math.PI * 0.82, -Math.PI * 0.18, s.leverVal);
    ctx.save();
    ctx.rotate(ang);
    const arm = ctx.createLinearGradient(0, -8, 0, 8);
    arm.addColorStop(0, '#f2cf84');
    arm.addColorStop(0.5, '#a87d35');
    arm.addColorStop(1, '#4c3614');
    ctx.fillStyle = arm;
    ctx.strokeStyle = s.hoverLever || s.leverDrag ? '#fff2cc' : 'rgba(30, 22, 8, 0.85)';
    ctx.lineWidth = s.hoverLever || s.leverDrag ? 2.6 : 1.6;
    ctx.fillRect(0, -8, len, 16);
    ctx.strokeRect(0, -8, len, 16);

    // Heavy turned handle grip
    ctx.fillStyle = s.leverVal >= 0.99 ? '#b8f4ff' : '#d6aa5c';
    ctx.beginPath();
    ctx.arc(len, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Riveted bronze base flange
    ctx.fillStyle = '#9a7130';
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1f160a';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.font = '600 10px "Cinzel", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = s.leverVal >= 0.99 ? '#c8f6ff' : '#ffe9b2';
    ctx.fillText(`DROWNED LEVER · ${Math.round(s.leverVal * 100)}%`, 0, 28);

    // Gentle hint ripple on grip knob before completing
    if (s.mode === 'playing' && s.leverVal < 0.99 && !s.surfacing) {
      const rp = (t * 0.8) % 1;
      ctx.strokeStyle = `rgba(182, 240, 255, ${(1 - rp) * 0.45})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(Math.cos(ang) * len, Math.sin(ang) * len, 18 + rp * 20, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function renderPhase8(ctx, s, layout) {
    drawUnderwaterWorld(ctx, s, layout);
    drawDrownedBronzeLever(ctx, s, layout);
    drawDivingInitiate(ctx, s, layout);

    const vig = ctx.createRadialGradient(
      layout.cx, layout.h * 0.48, Math.min(layout.w, layout.h) * 0.28,
      layout.cx, layout.h * 0.5, Math.max(layout.w, layout.h) * 0.82
    );
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(4, 12, 16, 0.54)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, layout.w, layout.h);
  }

  function hitTest(layout, x, y) {
    if (Math.hypot(x - layout.surfaceBtn.x, y - layout.surfaceBtn.y) <= layout.surfaceBtn.r + 12) return 'air';
    if (Math.abs(x - layout.leverX) <= layout.leverLen + 36 && y >= layout.leverY - layout.leverLen - 30 && y <= layout.leverY + 50) return 'lever';
    return null;
  }

  MP.Phase8 = {
    createState: createPhase8State,
    reset: resetPhase8,
    computeLayout,
    kickSurface,
    setLever,
    step: stepPhase8,
    render: renderPhase8,
    hitTest,
  };
})(window);
