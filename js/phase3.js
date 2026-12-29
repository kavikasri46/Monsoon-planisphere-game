(function (global) {
  const MP = (global.MP = global.MP || {});

  const SAFE_WATER_MAX = 0.38;
  const LIP_TOUCH_LEVEL = 0.72;
  const SAFE_HOLD_SEC = 4.0;

  function createPhase3State(seed = 33071) {
    const rand = MP.seededRandom(seed);

    // Billowing brooding storm cloud layers
    const clouds = [];
    for (let i = 0; i < 14; i++) {
      clouds.push({
        x: rand(),
        y: 0.04 + rand() * 0.24,
        rx: 130 + rand() * 190,
        ry: 42 + rand() * 54,
        speed: 0.008 + rand() * 0.015,
        layer: i < 7 ? 0 : 1,
        alpha: 0.52 + rand() * 0.34,
      });
    }

    // Wind-driven diagonal storm rain streaks
    const rain = [];
    for (let i = 0; i < 165; i++) {
      rain.push({
        x: rand(),
        y: rand(),
        speed: 0.85 + rand() * 0.65,
        len: 20 + rand() * 26,
        alpha: 0.08 + rand() * 0.16,
      });
    }

    // Floating muddy silt flecks & drifting rice-straw bits on the swollen basin
    const debris = [];
    for (let i = 0; i < 52; i++) {
      debris.push({
        x: rand(),
        y: rand(),
        len: 3 + rand() * 7,
        rot: rand() * Math.PI,
        speed: 0.015 + rand() * 0.032,
        phase: rand() * Math.PI * 2,
        kind: rand() < 0.35 ? 'foam' : 'straw',
      });
    }

    // Wind-bent distant ridge bamboo/palm silhouettes
    const reeds = [];
    for (let i = 0; i < 18; i++) {
      reeds.push({
        x: i / 17 + (rand() - 0.5) * 0.03,
        h: 36 + rand() * 44,
        lean: 0.2 + rand() * 0.25,
        phase: rand() * Math.PI * 2,
      });
    }

    return {
      mode: 'intro', // 'intro' | 'playing' | 'complete'
      time: 0,
      playElapsed: 0,
      // Starts RIGHT at the lip of the bottom tier (0.86), muddy ripples licking Lever I!
      waterLevel: 0.86,
      // 3 bronze quadrant levers (0 = closed, 1 = full open)
      levers: [0.18, 0.08, 0.0],
      jammed: [false, false, false],
      jamTimer: 6.5,
      selectedLever: 0,
      draggingLever: -1,
      hoverLever: -1,
      dragStartY: 0,
      dragStartVal: 0,
      lastNotchIdx: [1, 0, 0],
      safeHoldTimer: 0,
      surgeTimer: 0,
      thunderTimer: 4.5,
      lightningFlash: 0,
      completeShown: false,
      ripples: [],
      rippleTimer: 0,
      splashTimer: 0,
      props: { clouds, rain, debris, reeds },
    };
  }

  function resetPhase3(s) {
    s.time = 0;
    s.playElapsed = 0;
    s.waterLevel = 0.86;
    s.levers = [0.18, 0.08, 0.0];
    s.jammed = [false, false, false];
    s.jamTimer = 6.5;
    s.selectedLever = 0;
    s.draggingLever = -1;
    s.hoverLever = -1;
    s.lastNotchIdx = [1, 0, 0];
    s.safeHoldTimer = 0;
    s.surgeTimer = 0;
    s.thunderTimer = 4.5;
    s.lightningFlash = 0;
    s.completeShown = false;
    s.ripples = [];
    s.rippleTimer = 0;
    s.splashTimer = 0;
  }

  function computeLayout(w, h) {
    const horizonY = h * 0.29;
    const lipY = h * 0.56; // stone retaining lip of the bottom tier
    const deckY = h * 0.58;
    const isNarrow = w < 680;
    const leverSpacing = isNarrow ? Math.min(115, w * 0.3) : Math.min(198, w * 0.19);
    const centerX = w * 0.5;
    const leverLen = isNarrow ? MP.clamp(h * 0.15, 76, 108) : MP.clamp(h * 0.19, 112, 152);

    // Three stepped bronze control levers:
    // Lever I sits LOWEST right at the lip where muddy ripples barely lick its base!
    const levers = [
      { id: 0, label: 'I',   name: 'Lip Drain',     x: centerX - leverSpacing, baseY: h * 0.65, len: leverLen, stepH: 0 },
      { id: 1, label: 'II',  name: 'Spillway',      x: centerX,                baseY: h * 0.72, len: leverLen, stepH: 22 },
      { id: 2, label: 'III', name: 'Storm Conduit', x: centerX + leverSpacing, baseY: h * 0.77, len: leverLen, stepH: 42 },
    ];

    const warnLantern = {
      x: Math.max(46, levers[0].x - (isNarrow ? 54 : 112)),
      y: h * 0.57,
    };

    return { w, h, isNarrow, horizonY, lipY, deckY, levers, warnLantern };
  }

  function stepPhase3(s, dt, layout, audio, keysDown, onComplete) {
    s.time += dt;

    // Periodic atmospheric sheet-lightning & rolling distant thunder
    s.lightningFlash = Math.max(0, s.lightningFlash - dt * 2.4);
    s.thunderTimer -= dt;
    if (s.thunderTimer <= 0) {
      s.thunderTimer = 8.5 + Math.random() * 9.0;
      s.lightningFlash = s.mode === 'complete' ? 0.25 : 0.72 + Math.random() * 0.28;
      audio.playDistantThunder(s.mode === 'complete' ? 0.3 : 0.65);
    }

    // Spawning muddy expanding ripples across the bottom tier basin
    s.rippleTimer -= dt;
    if (s.rippleTimer <= 0) {
      s.rippleTimer = (s.mode === 'complete' ? 0.2 : 0.08) * (0.7 + Math.random() * 0.6);
      const rx = 24 + Math.random() * (layout.w - 48);
      const ry = layout.horizonY + 20 + Math.random() * (layout.lipY - layout.horizonY + 30);
      if (s.ripples.length > 48) s.ripples.shift();
      s.ripples.push({
        x: rx, y: ry, r: 2,
        maxR: 16 + Math.random() * 28,
        age: 0, life: 1.0 + Math.random() * 0.7,
        alpha: 0.24 + s.waterLevel * 0.16,
      });
    }

    for (let i = s.ripples.length - 1; i >= 0; i--) {
      const rp = s.ripples[i];
      rp.age += dt;
      const p = rp.age / rp.life;
      rp.r = MP.lerp(2, rp.maxR, 1 - Math.pow(1 - p, 2));
      if (rp.age >= rp.life) s.ripples.splice(i, 1);
    }

    if (s.mode === 'playing') {
      s.playElapsed += dt;
      s.surgeTimer += dt;
      audio.setRainIntensity(0.48 + 0.14 * Math.sin(s.surgeTimer * 0.55), 3600);

      // Keyboard control for selected lever (Up/W = close slightly, Down/S/Space/Right/D = throw open!)
      const sel = s.selectedLever;
      let move = 0;
      if (keysDown.has('arrowdown') || keysDown.has('s') || keysDown.has('arrowright') || keysDown.has('d')) move += 1;
      if (keysDown.has('arrowup') || keysDown.has('w') || keysDown.has('arrowleft') || keysDown.has('a')) move -= 1;
      if (move !== 0) {
        if (s.jammed[sel]) {
          s.jammed[sel] = false;
          audio.playSiltJamClear();
        }
        setLeverValue(s, sel, s.levers[sel] + move * 0.95 * dt, audio);
      }

      // Periodic storm runoff surge pulsing gently against the lower lip
      const surgeWave = 0.5 + 0.5 * Math.sin(s.surgeTimer * 0.48);
      const inflow = 0.056 + surgeWave * 0.022;

      // Combined subterranean drain capacity of the 3 bronze levers
      // Jammed levers only drain ~25% until popped free!
      const eff0 = s.levers[0] * (s.jammed[0] ? 0.25 : 1.0) * 0.044;
      const eff1 = s.levers[1] * (s.jammed[1] ? 0.25 : 1.0) * 0.046;
      const eff2 = s.levers[2] * (s.jammed[2] ? 0.25 : 1.0) * 0.048;
      const totalDrain = eff0 + eff1 + eff2;

      // Smoothly update floodwater depth
      s.waterLevel = MP.clamp(s.waterLevel + (inflow - totalDrain) * dt, 0.12, 1.0);
      audio.setSluiceFlow(MP.clamp(totalDrain * 6.5, 0.05, 1.0));

      // Gentle warning gong when muddy water laps onto the first bronze lever!
      if (s.waterLevel >= LIP_TOUCH_LEVEL) {
        s.splashTimer -= dt;
        if (s.splashTimer <= 0) {
          s.splashTimer = 2.6;
          audio.playWarningPulse();
        }
      }

      // Periodic muddy silt jams lodging in an open lever to keep things dynamic
      s.jamTimer -= dt;
      if (s.jamTimer <= 0) {
        s.jamTimer = 7.5 + Math.random() * 4.5;
        const candidates = [0, 1, 2].filter((i) => s.levers[i] > 0.35 && !s.jammed[i]);
        if (candidates.length > 0 && s.waterLevel > SAFE_WATER_MAX + 0.05) {
          const pick = candidates[Math.floor(Math.random() * candidates.length)];
          s.jammed[pick] = true;
          audio.playWarningPulse();
        }
      }

      // Check safe drainage hold condition
      if (s.waterLevel <= SAFE_WATER_MAX) {
        s.safeHoldTimer = Math.min(SAFE_HOLD_SEC, s.safeHoldTimer + dt);
        audio.setProximityResonance(s.safeHoldTimer / SAFE_HOLD_SEC);
        if (s.safeHoldTimer >= SAFE_HOLD_SEC && !s.completeShown) {
          s.completeShown = true;
          s.mode = 'complete';
          audio.setProximityResonance(0);
          audio.playPhase2Complete();
          if (onComplete) onComplete();
        }
      } else {
        s.safeHoldTimer = Math.max(0, s.safeHoldTimer - dt * 0.5);
        audio.setProximityResonance(0);
      }
    } else if (s.mode === 'complete') {
      s.waterLevel = MP.lerp(s.waterLevel, 0.24, dt * 0.25);
      audio.setRainIntensity(0.32, 2400);
      audio.setSluiceFlow(0.28);
    } else if (s.mode === 'intro') {
      // Subtle menacing muddy lip lapping on frame 1 before player starts!
      s.waterLevel = 0.855 + Math.sin(s.time * 1.6) * 0.014;
    }
  }

  function setLeverValue(s, idx, val, audio) {
    const next = MP.clamp(val, 0, 1);
    s.levers[idx] = next;
    const notch = Math.round(next * 5);
    if (notch !== s.lastNotchIdx[idx]) {
      s.lastNotchIdx[idx] = notch;
      audio.playLeverLatch(idx);
    }
  }

  function clearJamOrNudge(s, idx, audio) {
    s.selectedLever = idx;
    if (s.jammed[idx]) {
      s.jammed[idx] = false;
      audio.playSiltJamClear();
      return true;
    }
    return false;
  }

  function drawStormSky(ctx, s, layout) {
    const { w, h, horizonY } = layout;
    const t = s.time;
    const calm = s.mode === 'complete' ? 1 : 0;

    // Bruised slate-violet monsoon storm sky
    const sky = ctx.createLinearGradient(0, 0, 0, horizonY + 30);
    if (calm) {
      sky.addColorStop(0, '#142632');
      sky.addColorStop(0.6, '#23404c');
      sky.addColorStop(1, '#31525a');
    } else {
      sky.addColorStop(0, '#111622');
      sky.addColorStop(0.45, '#1d2633');
      sky.addColorStop(0.82, '#2d3742');
      sky.addColorStop(1, '#3c4347');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, horizonY + 32);

    // Occasional distant sheet-lightning illuminating cloud bellies
    if (s.lightningFlash > 0.02) {
      const lx = w * 0.36;
      const lg = ctx.createRadialGradient(lx, horizonY * 0.45, 20, lx, horizonY * 0.45, w * 0.55);
      lg.addColorStop(0, `rgba(218, 232, 255, ${s.lightningFlash * 0.34})`);
      lg.addColorStop(1, 'rgba(120, 150, 200, 0)');
      ctx.fillStyle = lg;
      ctx.fillRect(0, 0, w, horizonY + 80);
    }

    // Layered rolling storm clouds
    s.props.clouds.forEach((c) => {
      const cx = (((c.x + t * c.speed) % 1.45) - 0.22) * w;
      const cy = c.y * h;
      const cg = ctx.createRadialGradient(cx, cy, c.ry * 0.2, cx, cy, c.rx);
      if (c.layer === 0) {
        cg.addColorStop(0, `rgba(20, 26, 36, ${c.alpha})`);
        cg.addColorStop(1, 'rgba(20, 26, 36, 0)');
      } else {
        const rim = s.lightningFlash * 28;
        cg.addColorStop(0, `rgba(${42 + rim}, ${50 + rim}, ${62 + rim}, ${c.alpha * 0.72})`);
        cg.addColorStop(1, 'rgba(32, 38, 48, 0)');
      }
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.ellipse(cx, cy, c.rx, c.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    // Distant ridge silhouette & wind-whipped bamboo/reed stalks
    ctx.fillStyle = '#141e1c';
    ctx.beginPath();
    ctx.moveTo(0, horizonY + 8);
    ctx.quadraticCurveTo(w * 0.25, horizonY - 26, w * 0.55, horizonY - 8);
    ctx.quadraticCurveTo(w * 0.82, horizonY - 34, w, horizonY - 6);
    ctx.lineTo(w, horizonY + 28);
    ctx.lineTo(0, horizonY + 28);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#111b18';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    s.props.reeds.forEach((r) => {
      const rx = r.x * w;
      const ry = horizonY;
      const gust = Math.sin(t * 3.1 + r.phase) * (s.mode === 'complete' ? 5 : 16);
      ctx.beginPath();
      ctx.moveTo(rx, ry + 6);
      ctx.quadraticCurveTo(rx + r.lean * 18 + gust * 0.5, ry - r.h * 0.5, rx + r.lean * 38 + gust, ry - r.h);
      ctx.stroke();
    });
  }

  function drawMuddyBasinAndLip(ctx, s, layout) {
    const { w, h, horizonY, lipY } = layout;
    const t = s.time;
    const lv = s.waterLevel;
    const touchingFirst = lv >= LIP_TOUCH_LEVEL;

    // Back dark flooded retaining wall beneath storm horizon
    ctx.fillStyle = '#222826';
    ctx.fillRect(0, horizonY, w, h - horizonY);

    // Rising muddy floodwater surface — climbs visibly from far basin RIGHT UP onto the stone deck!
    // At lv=0.86 (start), water edge sits right around y ≈ lipY + 62 (barely licking Lever I's base!)
    const waterEdgeY = MP.lerp(lipY - 38, h * 0.695, lv);

    const mudGrad = ctx.createLinearGradient(0, horizonY, 0, waterEdgeY + 24);
    if (s.mode === 'complete') {
      mudGrad.addColorStop(0, '#1f3b40');
      mudGrad.addColorStop(0.6, '#28453d');
      mudGrad.addColorStop(1, '#364d3e');
    } else {
      mudGrad.addColorStop(0, '#2c3436');
      mudGrad.addColorStop(0.38, '#3f4235');
      mudGrad.addColorStop(0.76, '#504b36');
      mudGrad.addColorStop(1, '#5f5438'); // silty amber-ochre edge near the stone lip!
    }
    ctx.fillStyle = mudGrad;
    ctx.fillRect(0, horizonY, w, Math.max(0, waterEdgeY - horizonY + 12));

    // Sheet-lightning reflection streak across muddy swells
    if (s.lightningFlash > 0.03) {
      ctx.fillStyle = `rgba(210, 228, 250, ${s.lightningFlash * 0.14})`;
      ctx.fillRect(0, horizonY, w, Math.max(0, waterEdgeY - horizonY));
    }

    // Floating straw flecks & muddy foam eddies drifting across the basin
    s.props.debris.forEach((d) => {
      const dx = ((d.x + t * d.speed) % 1.1 - 0.05) * w;
      const dy = horizonY + 10 + d.y * Math.max(20, waterEdgeY - horizonY - 14);
      if (dy > waterEdgeY - 4) return;
      ctx.save();
      ctx.translate(dx, dy);
      ctx.rotate(d.rot + Math.sin(t + d.phase) * 0.3);
      if (d.kind === 'foam') {
        ctx.fillStyle = 'rgba(212, 204, 174, 0.22)';
        ctx.beginPath();
        ctx.ellipse(0, 0, d.len * 1.4, d.len * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.strokeStyle = 'rgba(138, 122, 76, 0.5)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-d.len * 0.5, 0);
        ctx.lineTo(d.len * 0.5, 0);
        ctx.stroke();
      }
      ctx.restore();
    });

    // Expanding muddy raindrop ripples across the basin
    s.ripples.forEach((rp) => {
      if (rp.y > waterEdgeY) return;
      const life = rp.age / rp.life;
      ctx.strokeStyle = `rgba(218, 208, 176, ${(1 - life) * (1 - life) * rp.alpha})`;
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.ellipse(rp.x, rp.y, rp.r * 1.25, rp.r * 0.56, 0, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Wet carved stone terrace lip & stepped masonry control deck
    const deckGrad = ctx.createLinearGradient(0, lipY, 0, h);
    deckGrad.addColorStop(0, '#363f3d');
    deckGrad.addColorStop(0.28, '#283130');
    deckGrad.addColorStop(1, '#151c1c');
    ctx.fillStyle = deckGrad;
    ctx.fillRect(0, lipY, w, h - lipY);

    // Ashlar stone joints across masonry deck
    ctx.strokeStyle = 'rgba(10, 14, 14, 0.48)';
    ctx.lineWidth = 1.5;
    for (let y = lipY + 26; y < h; y += 34) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    for (let x = 0; x < w; x += 86) {
      ctx.beginPath();
      ctx.moveTo(x, lipY);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    // Subterranean spillway grate mouths below each of the 3 bronze levers
    layout.levers.forEach((lvObj, idx) => {
      const open = s.levers[idx];
      const gx = lvObj.x - 36;
      const gy = h - 42;
      ctx.fillStyle = '#0e1616';
      ctx.fillRect(gx, gy, 72, 26);
      if (open > 0.04) {
        ctx.fillStyle = s.jammed[idx]
          ? 'rgba(164, 118, 66, 0.48)'
          : `rgba(142, 198, 192, ${0.22 + open * 0.42})`;
        ctx.fillRect(gx + 3, gy + 4, 66, 18 * open);
      }
      ctx.strokeStyle = '#384644';
      ctx.lineWidth = 2;
      for (let b = 12; b < 72; b += 14) {
        ctx.beginPath();
        ctx.moveTo(gx + b, gy);
        ctx.lineTo(gx + b, gy + 26);
        ctx.stroke();
      }
    });

    // Draw the lapping muddy waterline WASHING OVER the lip onto the stone deck!
    if (waterEdgeY > lipY - 4) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, lipY - 6);
      ctx.lineTo(w, lipY - 6);
      // Organic undulating muddy wave edge washing closest to Lever I (left side)!
      for (let x = w; x >= 0; x -= 18) {
        const slope = Math.max(0, 1 - x / (w * 0.72)) * 26; // slightly deeper on left toward Lever I
        const wave = Math.sin(t * 2.6 + x * 0.025) * 4.5 + Math.cos(t * 3.8 + x * 0.05) * 2.5;
        ctx.lineTo(x, waterEdgeY + slope + wave);
      }
      ctx.closePath();
      const wash = ctx.createLinearGradient(0, lipY - 6, 0, waterEdgeY + 34);
      wash.addColorStop(0, 'rgba(66, 63, 46, 0.90)');
      wash.addColorStop(0.75, 'rgba(84, 74, 48, 0.72)');
      wash.addColorStop(1, 'rgba(138, 122, 80, 0.56)');
      ctx.fillStyle = wash;
      ctx.fill();

      // Subtle pale muddy foam rim barely touching Lever I's bronze flange!
      ctx.strokeStyle = touchingFirst
        ? `rgba(222, 206, 162, ${0.55 + 0.25 * Math.sin(t * 4)})`
        : 'rgba(196, 184, 146, 0.35)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 18) {
        const slope = Math.max(0, 1 - x / (w * 0.72)) * 26;
        const wave = Math.sin(t * 2.6 + x * 0.025) * 4.5 + Math.cos(t * 3.8 + x * 0.05) * 2.5;
        const yy = waterEdgeY + slope + wave;
        if (x === 0) ctx.moveTo(x, yy);
        else ctx.lineTo(x, yy);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Carved brass Flood-Lip Crest marker line along the left retaining wall
    ctx.strokeStyle = touchingFirst
      ? `rgba(255, 138, 92, ${0.55 + 0.35 * Math.sin(t * 7)})`
      : 'rgba(212, 166, 87, 0.35)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(0, lipY);
    ctx.lineTo(w, lipY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Flickering Amber-Crimson Warning Lantern perched near the lip & first bronze lever
    const wl = layout.warnLantern;
    const flick = 0.9 + 0.1 * Math.sin(t * 10.5);
    const isWarn = touchingFirst || s.jammed.some(Boolean);
    const glowR = (isWarn ? 112 : 76) * flick;
    const wg = ctx.createRadialGradient(wl.x, wl.y, 4, wl.x, wl.y, glowR);
    if (isWarn && s.mode !== 'complete') {
      wg.addColorStop(0, 'rgba(255, 162, 108, 0.85)');
      wg.addColorStop(0.32, 'rgba(235, 92, 58, 0.38)');
      wg.addColorStop(1, 'rgba(180, 62, 32, 0)');
    } else {
      wg.addColorStop(0, 'rgba(255, 224, 152, 0.72)');
      wg.addColorStop(0.35, 'rgba(224, 162, 74, 0.25)');
      wg.addColorStop(1, 'rgba(160, 108, 42, 0)');
    }
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.arc(wl.x, wl.y, glowR, 0, Math.PI * 2);
    ctx.fill();

    // Iron-and-brass warning lantern cage
    ctx.fillStyle = '#362e24';
    ctx.fillRect(wl.x - 8, wl.y - 12, 16, 22);
    ctx.fillStyle = isWarn && s.mode !== 'complete' ? '#ff9d6e' : '#ffe8a8';
    ctx.beginPath();
    ctx.arc(wl.x, wl.y - 1, 5.2 * flick, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawBronzeLevers(ctx, s, layout) {
    const t = s.time;
    const touchingFirst = s.waterLevel >= LIP_TOUCH_LEVEL;

    layout.levers.forEach((lv, idx) => {
      const val = s.levers[idx]; // 0..1
      const jam = s.jammed[idx];
      const selected = s.selectedLever === idx;
      const hovered = s.hoverLever === idx;
      const shake = jam ? Math.sin(t * 42) * 2.2 : 0;

      ctx.save();
      ctx.translate(lv.x + shake, lv.baseY);

      // Wet raised masonry step block supporting each lever
      const bw = 96;
      ctx.fillStyle = '#2b3433';
      ctx.strokeStyle = 'rgba(154, 192, 188, 0.24)';
      ctx.lineWidth = 1.4;
      ctx.fillRect(-bw * 0.5, -10, bw, 46);
      ctx.strokeRect(-bw * 0.5, -10, bw, 46);

      // Muddy water ripple ring hugging the base of Lever I when flood touches it!
      if (idx === 0 && touchingFirst && s.mode !== 'complete') {
        const rp = (t * 0.9) % 1;
        ctx.strokeStyle = `rgba(218, 200, 154, ${(1 - rp) * 0.58})`;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.ellipse(0, 6, 36 + rp * 24, 11 + rp * 9, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Subtle muddy silt splash stain coating the bronze lower bolts
        ctx.fillStyle = 'rgba(98, 84, 52, 0.52)';
        ctx.beginPath();
        ctx.ellipse(0, 3, 30, 8, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Notched bronze quadrant sector plate behind the upright lever
      const qR = lv.len * 0.72;
      ctx.fillStyle = '#3d2f1a';
      ctx.strokeStyle = jam
        ? '#ff8e5c'
        : selected
          ? '#f6d486'
          : 'rgba(212, 166, 87, 0.48)';
      ctx.lineWidth = jam || selected ? 2.4 : 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, qR, -Math.PI * 0.88, -Math.PI * 0.12);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 6 carved ratchet notches around the bronze quadrant arc
      for (let n = 0; n <= 5; n++) {
        const na = MP.lerp(-Math.PI * 0.82, -Math.PI * 0.18, n / 5);
        ctx.strokeStyle = 'rgba(255, 224, 158, 0.45)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(Math.cos(na) * (qR - 9), Math.sin(na) * (qR - 9));
        ctx.lineTo(Math.cos(na) * qR, Math.sin(na) * qR);
        ctx.stroke();
      }

      // Heavy upright BRONZE CONTROL LEVER pivoting from closed (-146°) to open (-34°)
      const leverAng = MP.lerp(-Math.PI * 0.82, -Math.PI * 0.18, val);
      ctx.save();
      ctx.rotate(leverAng);

      // Cast-bronze beam shaft
      const armGrad = ctx.createLinearGradient(0, -8, 0, 8);
      armGrad.addColorStop(0, '#f4d284');
      armGrad.addColorStop(0.5, '#b68638');
      armGrad.addColorStop(1, '#5a3e16');
      ctx.fillStyle = armGrad;
      ctx.strokeStyle = 'rgba(38, 24, 8, 0.85)';
      ctx.lineWidth = 1.5;
      ctx.fillRect(0, -7, lv.len, 14);
      ctx.strokeRect(0, -7, lv.len, 14);

      // Handle T-grip / turned knob
      const gripX = lv.len;
      ctx.fillStyle = jam ? '#c45a3a' : (hovered || s.draggingLever === idx ? '#ffefc4' : '#7b4d2a');
      ctx.strokeStyle = jam ? '#ffd6c4' : '#f2cf84';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(gripX, 0, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Heavy riveted bronze base hub flange
      ctx.fillStyle = '#a2742e';
      ctx.strokeStyle = 'rgba(36, 22, 6, 0.9)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = jam ? '#ff8b5c' : (val > 0.7 ? '#8cf0b4' : '#f2cf84');
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();

      // Diegetic label plate under each lever
      ctx.font = '600 10px "Cinzel", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillStyle = jam ? '#ffab82' : (selected ? '#ffe9b2' : '#d6c6a2');
      ctx.fillText(`LEVER ${lv.label}`, 0, 44);

      ctx.font = '500 9.5px "Inter", system-ui, sans-serif';
      ctx.fillStyle = jam ? '#ff9d6e' : 'rgba(218, 232, 228, 0.75)';
      ctx.fillText(jam ? 'SILT JAM · CLICK!' : `${Math.round(val * 100)}% OPEN`, 0, 58);

      ctx.restore();
    });
  }

  function drawStormRain(ctx, s, layout) {
    const { w, h } = layout;
    const t = s.time;
    const intensity = s.mode === 'complete' ? 0.42 : 1.0;

    ctx.save();
    ctx.lineWidth = 1.15;
    s.props.rain.forEach((d) => {
      const px = (((d.x + t * d.speed * 0.34) % 1.2) - 0.1) * w;
      const py = (((d.y + t * d.speed) % 1.2) - 0.1) * h;
      ctx.strokeStyle = `rgba(202, 224, 240, ${d.alpha * intensity})`;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + d.len * 0.34, py + d.len);
      ctx.stroke();
    });
    ctx.restore();
  }

  function renderPhase3(ctx, s, layout) {
    drawStormSky(ctx, s, layout);
    drawMuddyBasinAndLip(ctx, s, layout);
    drawBronzeLevers(ctx, s, layout);
    drawStormRain(ctx, s, layout);

    // Subtle stormy vignette focusing attention on the muddy lip & 3 levers
    const vig = ctx.createRadialGradient(
      layout.w * 0.5, layout.h * 0.58, Math.min(layout.w, layout.h) * 0.28,
      layout.w * 0.5, layout.h * 0.55, Math.max(layout.w, layout.h) * 0.8
    );
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(6, 10, 14, 0.54)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, layout.w, layout.h);
  }

  function hitTestLever(layout, x, y) {
    for (let i = 0; i < layout.levers.length; i++) {
      const lv = layout.levers[i];
      if (Math.abs(x - lv.x) <= 58 && y >= lv.baseY - lv.len - 22 && y <= lv.baseY + 46) {
        return i;
      }
    }
    return -1;
  }

  MP.Phase3 = {
    SAFE_WATER_MAX,
    LIP_TOUCH_LEVEL,
    SAFE_HOLD_SEC,
    createState: createPhase3State,
    reset: resetPhase3,
    computeLayout,
    step: stepPhase3,
    render: renderPhase3,
    hitTestLever,
    setLeverValue,
    clearJamOrNudge,
  };
})(window);
