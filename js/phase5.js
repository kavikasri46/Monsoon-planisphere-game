(function (global) {
  const MP = (global.MP = global.MP || {});

  function createPhase5State(seed = 55091) {
    const rand = MP.seededRandom(seed);

    // Overcast monsoon cloud deck parting above the pagoda spire
    const clouds = [];
    for (let i = 0; i < 18; i++) {
      const side = i < 9 ? -1 : 1;
      clouds.push({
        baseX: side * (0.14 + rand() * 0.42),
        y: 0.04 + rand() * 0.34,
        rx: 135 + rand() * 195,
        ry: 40 + rand() * 54,
        drift: (rand() - 0.5) * 0.015,
        alpha: 0.48 + rand() * 0.36,
        side,
      });
    }

    // Orbiting cyan starlight motes spiraling into the vortex eye
    const motes = [];
    for (let i = 0; i < 72; i++) {
      motes.push({
        angle: rand() * Math.PI * 2,
        r: 0.16 + rand() * 0.92,
        speed: 0.5 + rand() * 1.15,
        size: 1.0 + rand() * 2.4,
        tint: rand() < 0.72 ? '#9cf0ff' : '#e4fbff',
      });
    }

    // Upward rain/mist wisps pulled toward the opening portal
    const sparks = [];
    for (let i = 0; i < 36; i++) {
      sparks.push({
        x: (rand() - 0.5) * 0.48,
        y: rand(),
        speed: 0.14 + rand() * 0.22,
        size: 1.1 + rand() * 2.0,
        alpha: 0.25 + rand() * 0.5,
      });
    }

    // Soft overcast rain streaks slowing to a hushed float on ignition
    const rain = [];
    for (let i = 0; i < 90; i++) {
      rain.push({
        x: rand(),
        y: rand(),
        speed: 0.52 + rand() * 0.36,
        len: 14 + rand() * 18,
        alpha: 0.06 + rand() * 0.12,
      });
    }

    return {
      mode: 'intro', // 'intro' | 'playing' | 'opening' | 'complete'
      time: 0,
      playElapsed: 0,
      // Two heavy bronze locking bolts seating the First Sluice shut/locked (false → true)
      bolts: [false, false],
      boltSlide: [0, 0], // smooth visual 0..1 animation
      // Central brass ignition key wheel angle & progress (0..1)
      wheelAngle: 0,
      wheelVel: 0,
      wheelDrag: false,
      wheelLastAng: 0,
      wheelHover: false,
      hoverBolt: -1,
      lastTickIdx: 0,
      ignition: 0.12, // starts as a FAINT cyan vortex even on frame 1!
      celebrationTimer: 0,
      completeShown: false,
      ripples: [],
      rippleTimer: 0,
      props: { clouds, motes, sparks, rain },
    };
  }

  function resetPhase5(s) {
    s.time = 0;
    s.playElapsed = 0;
    s.bolts = [false, false];
    s.boltSlide = [0, 0];
    s.wheelAngle = 0;
    s.wheelVel = 0;
    s.wheelDrag = false;
    s.wheelHover = false;
    s.hoverBolt = -1;
    s.lastTickIdx = 0;
    s.ignition = 0.12;
    s.celebrationTimer = 0;
    s.completeShown = false;
    s.ripples = [];
    s.rippleTimer = 0;
  }

  function computeLayout(w, h) {
    const cx = w * 0.5;
    const vortexY = h * 0.235;
    const vortexR = MP.clamp(Math.min(w, h) * 0.22, 100, 178);
    const terraceY = h * 0.675; // flooded pagoda courtyard reflection edge
    const pagodaBaseY = terraceY + 14;
    const pagodaScale = MP.clamp(Math.min(w / 980, h / 680), 0.64, 1.15);

    const wheelY = Math.min(h - 76, h * 0.825);
    const wheelR = MP.clamp(Math.min(w, h) * 0.088, 44, 66);
    const boltOffset = Math.max(wheelR * 2.25, 118);
    const bolts = [
      { id: 0, label: 'L', x: cx - boltOffset, y: wheelY },
      { id: 1, label: 'R', x: cx + boltOffset, y: wheelY },
    ];

    return { w, h, cx, vortexY, vortexR, terraceY, pagodaBaseY, pagodaScale, wheelY, wheelR, bolts };
  }

  function lockBolt(s, idx, audio) {
    if (s.bolts[idx]) return false;
    s.bolts[idx] = true;
    audio.playBoltLock(idx);
    return true;
  }

  function stepPhase5(s, dt, layout, audio, keysDown, onComplete) {
    s.time += dt;

    // Smooth bolt seating animation
    for (let i = 0; i < 2; i++) {
      const target = s.bolts[i] ? 1 : 0;
      s.boltSlide[i] = MP.lerp(s.boltSlide[i], target, Math.min(1, dt * 8));
    }

    // Gentle expanding ripples in the pagoda terrace reflection pool
    s.rippleTimer -= dt;
    if (s.rippleTimer <= 0) {
      s.rippleTimer = 0.24 + Math.random() * 0.36;
      if (s.ripples.length > 26) s.ripples.shift();
      const rx = layout.w * (0.14 + Math.random() * 0.72);
      const ry = layout.terraceY + 12 + Math.random() * (layout.h - layout.terraceY - 22);
      s.ripples.push({
        x: rx, y: ry, r: 2, maxR: 18 + Math.random() * 32,
        age: 0, life: 1.4 + Math.random() * 0.9, alpha: 0.22,
      });
    }
    for (let i = s.ripples.length - 1; i >= 0; i--) {
      const rp = s.ripples[i];
      rp.age += dt;
      const p = rp.age / rp.life;
      rp.r = MP.lerp(2, rp.maxR, 1 - Math.pow(1 - p, 2));
      if (rp.age >= rp.life) s.ripples.splice(i, 1);
    }

    // Keyboard turning for central brass ignition wheel
    if (s.mode === 'playing') {
      s.playElapsed += dt;
      let dir = 0;
      if (keysDown.has('arrowright') || keysDown.has('d')) dir += 1;
      if (keysDown.has('arrowleft') || keysDown.has('a')) dir -= 1;
      if (dir !== 0) {
        s.wheelVel += dir * 3.8 * dt;
      }

      const damp = Math.exp(-4.5 * dt);
      if (!s.wheelDrag) {
        s.wheelAngle += s.wheelVel * dt;
        s.wheelVel *= damp;
        if (Math.abs(s.wheelVel) < 0.002) s.wheelVel = 0;
      }

      const tick = Math.round(s.wheelAngle / 0.32);
      if (tick !== s.lastTickIdx) {
        const dticks = Math.abs(tick - s.lastTickIdx);
        s.lastTickIdx = tick;
        audio.playBrassTick(Math.min(1, Math.abs(s.wheelVel) * 0.45), true);
        // Spinning charges ignition swiftly once bolts are seated (and slowly even before!)
        const mult = s.bolts[0] && s.bolts[1] ? 0.055 : (s.bolts[0] || s.bolts[1] ? 0.025 : 0.006);
        s.ignition = MP.clamp(s.ignition + dticks * mult, 0.12, 1.0);
      }

      // Baseline floor from seated sluice bolts (each bolt visibly awakens the vortex!)
      const boltFloor = 0.12 + (s.bolts[0] ? 0.16 : 0) + (s.bolts[1] ? 0.16 : 0);
      if (s.ignition < boltFloor) s.ignition = MP.lerp(s.ignition, boltFloor, dt * 3.5);

      audio.setPortalHum(s.ignition * 0.85);
      audio.setRainIntensity(0.32 - s.ignition * 0.1, 2600 - s.ignition * 500);

      // Full Portal Ignition reached!
      if (s.ignition >= 0.995 && s.bolts[0] && s.bolts[1]) {
        s.ignition = 1.0;
        s.mode = 'opening';
        s.celebrationTimer = 0;
        audio.setPortalHum(0.68);
        audio.playPortalIgnition();
      }
    } else if (s.mode === 'opening' || s.mode === 'complete') {
      s.celebrationTimer += dt;
      s.wheelAngle += dt * 0.48;
      if (s.mode === 'opening' && !s.completeShown && s.celebrationTimer > 3.6) {
        s.completeShown = true;
        s.mode = 'complete';
        if (onComplete) onComplete();
      }
    } else if (s.mode === 'intro') {
      // Faint breathing cyan vortex visible above the pagoda on frame 1!
      s.ignition = 0.16 + Math.sin(s.time * 1.1) * 0.035;
    }

    // Orbit cyan starlight motes faster as vortex ignites
    const spinSpeed = 0.35 + s.ignition * 1.55;
    s.props.motes.forEach((m) => {
      m.angle += m.speed * spinSpeed * dt;
      m.r -= (0.04 + s.ignition * 0.14) * dt;
      if (m.r < 0.09) m.r = 0.92 + Math.random() * 0.16;
    });

    // Lift mist sparks upward from the pagoda spire into the sky vortex
    s.props.sparks.forEach((sp) => {
      sp.y -= sp.speed * (0.45 + s.ignition * 1.35) * dt;
      if (sp.y < 0) sp.y = 1;
    });
  }

  function drawOvercastSkyAndVortex(ctx, s, layout) {
    const { w, h, cx, vortexY, vortexR, terraceY } = layout;
    const t = s.time;
    const ig = s.ignition;

    // Deep overcast twilight-indigo sky opening gradually to luminous teal-cyan
    const sky = ctx.createLinearGradient(0, 0, 0, terraceY);
    sky.addColorStop(0, '#0a141f');
    sky.addColorStop(0.45, '#132433');
    sky.addColorStop(0.85, '#1b3140');
    sky.addColorStop(1, '#203846');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, terraceY);

    // -------------------------------------------------------------
    // Faint-to-blazing CYAN STARLIGHT VORTEX above the pagoda spire!
    // -------------------------------------------------------------
    ctx.save();
    ctx.translate(cx, vortexY);
    ctx.scale(1.38, 0.72); // dramatic perspective oval tilted across overcast sky!

    const outerHaloR = vortexR * (1.2 + ig * 1.05);
    const halo = ctx.createRadialGradient(0, 0, vortexR * 0.04, 0, 0, outerHaloR);
    halo.addColorStop(0, `rgba(222, 252, 255, ${0.28 + ig * 0.70})`);
    halo.addColorStop(0.22, `rgba(116, 228, 255, ${0.18 + ig * 0.56})`);
    halo.addColorStop(0.58, `rgba(42, 138, 178, ${0.08 + ig * 0.28})`);
    halo.addColorStop(1, 'rgba(18, 56, 82, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, outerHaloR, 0, Math.PI * 2);
    ctx.fill();

    // Multi-armed swirling cyan spiral ribbons
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const arms = 5;
    for (let a = 0; a < arms; a++) {
      ctx.save();
      ctx.rotate(t * (0.28 + ig * 1.1) + (a * Math.PI * 2) / arms);
      ctx.beginPath();
      const steps = 40;
      for (let i = 0; i <= steps; i++) {
        const k = i / steps;
        const rr = vortexR * (0.08 + k * (0.85 + ig * 0.35));
        const ang = k * 3.1;
        const px = Math.cos(ang) * rr;
        const py = Math.sin(ang) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = a % 2 === 0
        ? `rgba(156, 240, 255, ${0.18 + ig * 0.54})`
        : `rgba(88, 198, 232, ${0.14 + ig * 0.42})`;
      ctx.lineWidth = 2.0 + ig * 4.5;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();
    }

    // Orbiting starlight motes drawn inward into the portal eye
    s.props.motes.forEach((m) => {
      const rr = vortexR * m.r * (0.9 + ig * 0.25);
      const px = Math.cos(m.angle) * rr;
      const py = Math.sin(m.angle) * rr;
      ctx.fillStyle = m.tint;
      ctx.globalAlpha = (0.25 + ig * 0.72) * (1 - m.r * 0.55);
      ctx.beginPath();
      ctx.arc(px, py, m.size * (0.75 + ig * 0.55), 0, Math.PI * 2);
      ctx.fill();
    });

    // Bright serene portal eye core
    const eyeR = vortexR * (0.09 + ig * 0.11);
    const eye = ctx.createRadialGradient(0, 0, 0, 0, 0, eyeR * 2.2);
    eye.addColorStop(0, `rgba(255, 255, 255, ${0.42 + ig * 0.58})`);
    eye.addColorStop(0.4, `rgba(164, 244, 255, ${0.24 + ig * 0.62})`);
    eye.addColorStop(1, 'rgba(80, 196, 235, 0)');
    ctx.globalAlpha = 1;
    ctx.fillStyle = eye;
    ctx.beginPath();
    ctx.arc(0, 0, eyeR * 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.restore();

    // Parting overcast monsoon cloud deck framing the cyan vortex
    s.props.clouds.forEach((c) => {
      const partOffset = c.side * ig * w * 0.12;
      const px = cx + c.baseX * w + partOffset + Math.sin(t * 0.25 + c.y * 12) * 14;
      const py = c.y * h;
      const cg = ctx.createRadialGradient(px, py, c.ry * 0.18, px, py, c.rx);
      cg.addColorStop(0, `rgba(20, 30, 40, ${c.alpha})`);
      cg.addColorStop(0.65, `rgba(28, 42, 54, ${c.alpha * 0.62})`);
      cg.addColorStop(1, 'rgba(24, 38, 48, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.ellipse(px, py, c.rx, c.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    // Vertical beam of faint cyan starlight connecting the pagoda spire & sky vortex
    if (ig > 0.18) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const beamTop = vortexY + 6;
      const beamBot = layout.pagodaBaseY - 175 * layout.pagodaScale;
      const bw = 18 + ig * 54;
      const bg = ctx.createLinearGradient(cx, beamBot, cx, beamTop);
      bg.addColorStop(0, `rgba(148, 238, 255, ${(ig - 0.15) * 0.36})`);
      bg.addColorStop(0.5, `rgba(116, 224, 252, ${(ig - 0.15) * 0.22})`);
      bg.addColorStop(1, `rgba(200, 248, 255, ${(ig - 0.15) * 0.44})`);
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.moveTo(cx - bw * 0.3, beamBot);
      ctx.lineTo(cx + bw * 0.3, beamBot);
      ctx.lineTo(cx + bw, beamTop);
      ctx.lineTo(cx - bw, beamTop);
      ctx.closePath();
      ctx.fill();

      // Upward rising luminous mist sparks
      s.props.sparks.forEach((sp) => {
        const sy = MP.lerp(beamTop, beamBot, sp.y);
        const sx = cx + sp.x * vortexR * (0.4 + sp.y * 0.5);
        ctx.fillStyle = `rgba(196, 248, 255, ${sp.alpha * ig})`;
        ctx.beginPath();
        ctx.arc(sx, sy, sp.size, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }
  }

  function drawTieredPagodaAndTerrace(ctx, s, layout) {
    const { w, h, cx, terraceY, pagodaBaseY, pagodaScale: ps } = layout;
    const t = s.time;
    const ig = s.ignition;

    // Distant pine/mountain ridge silhouettes framing the pagoda
    ctx.fillStyle = '#0f1c22';
    ctx.beginPath();
    ctx.moveTo(0, terraceY + 6);
    ctx.quadraticCurveTo(w * 0.18, terraceY - 82 * ps, w * 0.36, terraceY - 14 * ps);
    ctx.quadraticCurveTo(w * 0.68, terraceY - 10 * ps, w * 0.84, terraceY - 88 * ps);
    ctx.lineTo(w, terraceY + 6);
    ctx.closePath();
    ctx.fill();

    // Flooded courtyard mirror terrace water below pagoda
    const mirror = ctx.createLinearGradient(0, terraceY, 0, h);
    mirror.addColorStop(0, '#16303d');
    mirror.addColorStop(0.45, '#102430');
    mirror.addColorStop(1, '#08131a');
    ctx.fillStyle = mirror;
    ctx.fillRect(0, terraceY, w, h - terraceY);

    // Inverted reflection of the glowing cyan sky vortex shimmering in the flooded terrace!
    const reflGrad = ctx.createRadialGradient(cx, terraceY + 56, 6, cx, terraceY + 68, layout.vortexR * (0.9 + ig * 0.65));
    reflGrad.addColorStop(0, `rgba(164, 244, 255, ${0.14 + ig * 0.42})`);
    reflGrad.addColorStop(0.55, `rgba(64, 174, 212, ${0.07 + ig * 0.2})`);
    reflGrad.addColorStop(1, 'rgba(20, 62, 86, 0)');
    ctx.fillStyle = reflGrad;
    ctx.fillRect(0, terraceY, w, h - terraceY);

    // Expanding raindrop ripples on terrace water
    s.ripples.forEach((rp) => {
      const life = rp.age / rp.life;
      ctx.strokeStyle = `rgba(188, 236, 250, ${(1 - life) * (1 - life) * rp.alpha})`;
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.ellipse(rp.x, rp.y, rp.r * 1.4, rp.r * 0.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    });

    // -------------------------------------------------------------
    // 3-Tiered Monsoon-Soaked Pagoda Silhouette
    // -------------------------------------------------------------
    ctx.save();
    ctx.translate(cx, pagodaBaseY);
    ctx.scale(ps, ps);

    // Carved stone foundation plinth & balustrade
    ctx.fillStyle = '#202b30';
    ctx.fillRect(-146, -16, 292, 22);
    ctx.strokeStyle = `rgba(154, 224, 242, ${0.18 + ig * 0.28})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-150, -16);
    ctx.lineTo(150, -16);
    ctx.stroke();

    // Draw 3 graceful pagoda tiers rising upward
    const tiers = [
      { y: -16, w: 196, h: 48, roofW: 266 },
      { y: -64, w: 150, h: 42, roofW: 214 },
      { y: -106, w: 106, h: 36, roofW: 162 },
    ];
    tiers.forEach((tr, ti) => {
      // Timber core walls
      ctx.fillStyle = '#182126';
      ctx.fillRect(-tr.w * 0.5, tr.y - tr.h, tr.w, tr.h);

      // Warm amber paper-screen shoji lattice window glow inside each tier
      const glow = 0.42 + 0.12 * Math.sin(t * 2.2 + ti);
      ctx.fillStyle = `rgba(244, 188, 102, ${glow})`;
      const winW = tr.w * 0.18;
      ctx.fillRect(-winW * 1.7, tr.y - tr.h * 0.72, winW, tr.h * 0.48);
      ctx.fillRect(winW * 0.7, tr.y - tr.h * 0.72, winW, tr.h * 0.48);

      // Upturned curved monsoon-wet tiled roof eaves
      const ry = tr.y - tr.h;
      ctx.fillStyle = '#121b22';
      ctx.beginPath();
      ctx.moveTo(-tr.roofW * 0.5, ry + 6);
      ctx.quadraticCurveTo(-tr.roofW * 0.34, ry - 6, -tr.w * 0.35, ry - 18);
      ctx.lineTo(tr.w * 0.35, ry - 18);
      ctx.quadraticCurveTo(tr.roofW * 0.34, ry - 6, tr.roofW * 0.5, ry + 6);
      ctx.quadraticCurveTo(0, ry + 2, -tr.roofW * 0.5, ry + 6);
      ctx.closePath();
      ctx.fill();

      // Luminous cyan sky-reflection rim highlighting top wet curved eaves!
      ctx.strokeStyle = `rgba(148, 228, 250, ${0.22 + ig * 0.52})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-tr.roofW * 0.5, ry + 6);
      ctx.quadraticCurveTo(-tr.roofW * 0.34, ry - 6, -tr.w * 0.35, ry - 18);
      ctx.lineTo(tr.w * 0.35, ry - 18);
      ctx.quadraticCurveTo(tr.roofW * 0.34, ry - 6, tr.roofW * 0.5, ry + 6);
      ctx.stroke();

      // Tiny hanging amber bronze wind-bells glowing on each upturned eave tip
      [-1, 1].forEach((dir) => {
        const bx = dir * tr.roofW * 0.47;
        const by = ry + 11;
        ctx.fillStyle = '#ffcf7a';
        ctx.beginPath();
        ctx.arc(bx, by, 2.8, 0, Math.PI * 2);
        ctx.fill();
      });
    });

    // Tall ornate bronze pagoda finial spire catching cyan portal light!
    const spireTop = -205;
    ctx.strokeStyle = ig > 0.45 ? '#d4f6ff' : '#c4964c';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(0, -158);
    ctx.lineTo(0, spireTop);
    ctx.stroke();

    ctx.fillStyle = `rgba(196, 248, 255, ${0.4 + ig * 0.6})`;
    ctx.beginPath();
    ctx.arc(0, spireTop, 4.5 + ig * 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawFirstSluiceLockDeck(ctx, s, layout) {
    const { cx, wheelY, wheelR, bolts } = layout;
    const t = s.time;
    const bothBolts = s.bolts[0] && s.bolts[1];

    // Heavy stone conduit bridge linking both locking bolts into the central ignition wheel
    ctx.save();
    ctx.fillStyle = '#1b262c';
    ctx.strokeStyle = bothBolts ? 'rgba(156, 238, 255, 0.55)' : 'rgba(212, 166, 87, 0.32)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(bolts[0].x - 56, wheelY - 22, (bolts[1].x - bolts[0].x) + 112, 44, 22);
    ctx.fill();
    ctx.stroke();

    // Glowing cyan starlight conduits running from each seated sluice bolt into the wheel
    bolts.forEach((b, i) => {
      const seated = s.bolts[i];
      const slide = s.boltSlide[i];
      const px = b.x + (i === 0 ? slide * 28 : -slide * 28);
      const py = b.y;

      if (seated) {
        ctx.save();
        ctx.strokeStyle = '#9ef0ff';
        ctx.lineWidth = 3.2;
        ctx.shadowColor = '#8eeaff';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(cx, wheelY);
        ctx.stroke();
        ctx.restore();
      }

      // Clickable heavy bronze SLUICE LOCKING BOLT
      const hover = s.hoverBolt === i;
      ctx.fillStyle = seated ? '#d4a657' : (hover ? '#c69a50' : '#7b5822');
      ctx.strokeStyle = seated ? '#e4faff' : (hover ? '#fff2cc' : 'rgba(42, 26, 8, 0.85)');
      ctx.lineWidth = hover || seated ? 2.4 : 1.5;
      ctx.beginPath();
      ctx.roundRect(px - 28, py - 15, 56, 30, 8);
      ctx.fill();
      ctx.stroke();

      ctx.font = '600 9.5px "Inter", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = seated ? '#102028' : '#ffe8b8';
      ctx.fillText(seated ? 'LOCKED' : `BOLT ${b.label}`, px, py + 0.5);
    });

    // Central brass IGNITION WHEEL & circular portal-charge ring
    ctx.save();
    ctx.translate(cx, wheelY);

    // Outer ignition charge gauge ring
    ctx.beginPath();
    ctx.arc(0, 0, wheelR + 10, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(212, 166, 87, 0.25)';
    ctx.lineWidth = 4.5;
    ctx.stroke();

    ctx.save();
    ctx.strokeStyle = s.ignition >= 0.99 ? '#dffaff' : '#8cecff';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.shadowColor = '#7ee8ff';
    ctx.shadowBlur = 14 * s.ignition;
    ctx.beginPath();
    ctx.arc(0, 0, wheelR + 10, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * s.ignition);
    ctx.stroke();
    ctx.restore();

    // Rotating spoked brass ignition wheel
    ctx.save();
    ctx.rotate(s.wheelAngle);
    const wg = ctx.createRadialGradient(-wheelR * 0.2, -wheelR * 0.2, 6, 0, 0, wheelR);
    wg.addColorStop(0, bothBolts ? '#f2cf84' : '#b88a40');
    wg.addColorStop(0.65, '#7e5922');
    wg.addColorStop(1, '#3e2b10');
    ctx.fillStyle = wg;
    ctx.strokeStyle = s.wheelHover || s.wheelDrag ? '#fff2cc' : (bothBolts ? '#d2f6ff' : 'rgba(212, 166, 87, 0.65)');
    ctx.lineWidth = s.wheelHover || s.wheelDrag ? 2.8 : 2.0;
    ctx.beginPath();
    ctx.arc(0, 0, wheelR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 6 raised brass spokes
    ctx.strokeStyle = '#f2cf84';
    ctx.lineWidth = 3.2;
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * (wheelR - 4), Math.sin(a) * (wheelR - 4));
      ctx.stroke();
    }
    ctx.restore();

    // Glowing cyan starlight center hub jewel
    ctx.fillStyle = bothBolts ? '#d8faff' : '#244e5e';
    ctx.beginPath();
    ctx.arc(0, 0, wheelR * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f4d284';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Subtle cue pulse when bolts are locked and wheel is ready to spin
    if (s.mode === 'playing' && bothBolts && s.ignition < 0.99) {
      ctx.strokeStyle = `rgba(176, 240, 255, ${0.28 + 0.22 * Math.sin(t * 4)})`;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, wheelR + 20, -Math.PI * 0.25, Math.PI * 0.25);
      ctx.stroke();
    }

    ctx.restore();
    ctx.restore();
  }

  function drawRain(ctx, s, layout) {
    const { w, h } = layout;
    const t = s.time;
    const mul = 1.0 - s.ignition * 0.55;
    ctx.save();
    ctx.lineWidth = 1;
    s.props.rain.forEach((d) => {
      const px = ((d.x + t * d.speed * 0.16) % 1.1 - 0.05) * w;
      const py = ((d.y + t * d.speed) % 1.1 - 0.05) * h;
      ctx.strokeStyle = `rgba(196, 236, 250, ${d.alpha * (0.35 + mul * 0.65)})`;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + d.len * 0.18, py + d.len);
      ctx.stroke();
    });
    ctx.restore();
  }

  function renderPhase5(ctx, s, layout) {
    drawOvercastSkyAndVortex(ctx, s, layout);
    drawTieredPagodaAndTerrace(ctx, s, layout);
    drawFirstSluiceLockDeck(ctx, s, layout);
    drawRain(ctx, s, layout);

    const vig = ctx.createRadialGradient(
      layout.cx, layout.h * 0.45, Math.min(layout.w, layout.h) * 0.26,
      layout.cx, layout.h * 0.5, Math.max(layout.w, layout.h) * 0.8
    );
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(4, 10, 14, 0.46)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, layout.w, layout.h);
  }

  function hitTestBolt(s, layout, x, y) {
    for (let i = 0; i < layout.bolts.length; i++) {
      const b = layout.bolts[i];
      if (!s.bolts[i] && Math.abs(x - b.x) <= 44 && Math.abs(y - b.y) <= 28) {
        return i;
      }
    }
    return -1;
  }

  function hitTestWheel(layout, x, y) {
    return Math.hypot(x - layout.cx, y - layout.wheelY) <= layout.wheelR + 22;
  }

  MP.Phase5 = {
    createState: createPhase5State,
    reset: resetPhase5,
    computeLayout,
    lockBolt,
    step: stepPhase5,
    render: renderPhase5,
    hitTestBolt,
    hitTestWheel,
  };
})(window);
