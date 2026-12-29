(function (global) {
  const MP = (global.MP = global.MP || {});

  const SNAP_RAD = (6.5 * Math.PI) / 180;
  const RING_COUNT = 3;

  function createPhase25State(seed = 25113) {
    const rand = MP.seededRandom(seed);

    // Rising water droplets & ribbons pulled upward into the cosmic vortex
    const droplets = [];
    for (let i = 0; i < 150; i++) {
      droplets.push({
        spread: (rand() - 0.5) * 2,
        phase: rand(),
        speed: 0.24 + rand() * 0.42,
        size: 1.6 + rand() * 3.4,
        swirl: (rand() - 0.5) * 0.9,
        hue: rand(),
      });
    }

    // Monsoon clouds illuminated from within by the vortex
    const clouds = [];
    for (let i = 0; i < 18; i++) {
      clouds.push({
        x: rand(),
        y: 0.06 + rand() * 0.28,
        rx: 0.1 + rand() * 0.16,
        ry: 0.035 + rand() * 0.055,
        drift: 0.008 + rand() * 0.014,
        shade: rand(),
      });
    }

    // Faint ambient rain lifting upward as ascent grows
    const stars = [];
    for (let i = 0; i < 90; i++) {
      stars.push({
        x: rand(),
        y: rand() * 0.65,
        r: 0.8 + rand() * 1.9,
        ph: rand() * Math.PI * 2,
      });
    }

    return {
      mode: 'intro', // 'intro' | 'playing' | 'complete'
      time: 0,
      playElapsed: 0,
      angles: [1.08, -1.22, 0.84],
      locked: [false, false, false],
      active: 0,
      dragIdx: -1,
      hoverIdx: -1,
      dragLastAng: 0,
      ascent: 0.18,
      completeShown: false,
      props: { droplets, clouds, stars },
    };
  }

  function resetPhase25(s) {
    s.time = 0;
    s.playElapsed = 0;
    s.angles = [1.08, -1.22, 0.84];
    s.locked = [false, false, false];
    s.active = 0;
    s.dragIdx = -1;
    s.hoverIdx = -1;
    s.ascent = 0.18;
    s.completeShown = false;
  }

  function computeLayout(w, h) {
    const cx = w * 0.5;
    const vortexY = h * 0.28;
    const waterY = h * 0.82;
    const cy = h * 0.34;
    const R = MP.clamp(Math.min(w, h) * 0.25, 102, 192);
    const radii = [R, R * 0.72, R * 0.45];
    return { w, h, cx, cy, vortexY, waterY, R, radii };
  }

  function stepPhase25(s, dt, layout, audio, keysDown, onComplete) {
    s.time += dt;

    if (s.mode !== 'playing') {
      if (s.mode === 'complete') {
        s.ascent = MP.lerp(s.ascent, 1, Math.min(1, dt * 1.8));
        if (audio && audio.setPortalHum) audio.setPortalHum(1.0);
        if (audio && audio.setRainIntensity) audio.setRainIntensity(0.18, 2800);
      }
      return;
    }

    s.playElapsed += dt;
    const lockedCount = s.locked.filter(Boolean).length;
    const targetAscent = 0.18 + (lockedCount / RING_COUNT) * 0.82;
    s.ascent = MP.lerp(s.ascent, targetAscent, Math.min(1, dt * 2.4));

    if (audio && audio.setRainIntensity) audio.setRainIntensity(0.55 - s.ascent * 0.32, 3400);
    if (audio && audio.setSluiceFlow) audio.setSluiceFlow(0.3 + s.ascent * 0.45);
    if (audio && audio.setPortalHum) audio.setPortalHum(0.25 + s.ascent * 0.7);

    // Subtle upward vortex pull twists unlocked rings gently
    const pull = Math.sin(s.time * 1.9) * 0.06;
    for (let i = 0; i < RING_COUNT; i++) {
      if (s.locked[i] || s.dragIdx === i) continue;
      s.angles[i] += pull * (i === 1 ? -1 : 1) * dt;
    }

    if (keysDown) {
      let dir = 0;
      if (keysDown.has('arrowleft') || keysDown.has('a')) dir -= 1;
      if (keysDown.has('arrowright') || keysDown.has('d')) dir += 1;
      if (dir !== 0 && !s.locked[s.active]) {
        s.angles[s.active] += dir * 2.15 * dt;
      }
    }

    for (let i = 0; i < RING_COUNT; i++) {
      if (s.locked[i]) continue;
      if (Math.abs(MP.normalizeAngle(s.angles[i])) < SNAP_RAD) {
        s.angles[i] = 0;
        s.locked[i] = true;
        s.dragIdx = -1;
        if (audio && audio.playSwanChime) audio.playSwanChime(i * 2 + 2);
        const next = s.locked.indexOf(false);
        if (next !== -1) s.active = next;
      }
    }

    if (s.locked.every(Boolean)) {
      s.mode = 'complete';
      s.ascent = 1;
      if (audio && audio.playPortalIgnition) audio.playPortalIgnition();
      if (!s.completeShown && onComplete) {
        s.completeShown = true;
        onComplete();
      }
    }
  }

  function renderPhase25(ctx, s, layout) {
    const { w, h, cx, cy, vortexY, waterY, R, radii } = layout;
    const t = s.time;
    const done = s.mode === 'complete';
    const power = s.ascent;

    // Deep monsoon-to-cosmic gradient sky
    const sky = ctx.createRadialGradient(cx, vortexY, R * 0.08, cx, vortexY, Math.max(w, h) * 0.9);
    sky.addColorStop(0, done ? '#6de8ff' : `rgba(${42 + Math.round(power * 60)}, ${118 + Math.round(power * 90)}, ${154 + Math.round(power * 75)}, 1)`);
    sky.addColorStop(0.28, done ? '#1f4f7e' : '#16314c');
    sky.addColorStop(0.65, '#0b1828');
    sky.addColorStop(1, '#040912');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Stars revealed through the parting storm sky
    for (let i = 0; i < s.props.stars.length; i++) {
      const st = s.props.stars[i];
      const twinkle = 0.45 + 0.55 * Math.sin(t * 2.5 + st.ph);
      ctx.fillStyle = `rgba(220, 246, 255, ${(0.12 + power * 0.65) * twinkle})`;
      ctx.beginPath();
      ctx.arc(st.x * w, st.y * h, st.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Swirling cosmic vortex arms opening high in the monsoon sky
    ctx.save();
    ctx.translate(cx, vortexY);
    ctx.globalCompositeOperation = 'lighter';
    const armCount = 7;
    const maxArmR = R * (1.25 + power * 0.95);
    for (let a = 0; a < armCount; a++) {
      const baseAngle = (a / armCount) * Math.PI * 2 + t * (0.55 + power * 0.95);
      ctx.strokeStyle = a % 2 === 0
        ? `rgba(130, 238, 255, ${0.14 + power * 0.36})`
        : `rgba(255, 224, 152, ${0.1 + power * 0.24})`;
      ctx.lineWidth = 2.4 + power * 3.8;
      ctx.beginPath();
      for (let step = 0; step <= 26; step++) {
        const u = step / 26;
        const rr = R * 0.08 + u * maxArmR;
        const theta = baseAngle + u * 2.4;
        const px = Math.cos(theta) * rr;
        const py = Math.sin(theta) * rr * 0.52;
        if (step === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    // Luminous vortex throat eye
    const eye = ctx.createRadialGradient(0, 0, 2, 0, 0, R * (0.48 + power * 0.42));
    eye.addColorStop(0, done ? '#ffffff' : 'rgba(232, 254, 255, 0.92)');
    eye.addColorStop(0.35, `rgba(116, 228, 255, ${0.32 + power * 0.48})`);
    eye.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = eye;
    ctx.beginPath();
    ctx.ellipse(0, 0, R * (0.62 + power * 0.45), R * (0.36 + power * 0.25), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Parting monsoon clouds lit cyan from inside the vortex
    for (let i = 0; i < s.props.clouds.length; i++) {
      const c = s.props.clouds[i];
      const cxPos = ((c.x + t * c.drift) % 1.25 - 0.125) * w;
      const distFromCenter = Math.abs(cxPos - cx) / (w * 0.5);
      const partOffset = (cxPos < cx ? -1 : 1) * power * w * 0.11 * (1 - distFromCenter * 0.6);
      const cg = ctx.createRadialGradient(cxPos + partOffset, c.y * h, 6, cxPos + partOffset, c.y * h, c.rx * w);
      cg.addColorStop(0, `rgba(${28 + Math.round(power * 34)}, ${52 + Math.round(power * 48)}, ${78 + Math.round(power * 52)}, ${0.46 - power * 0.14})`);
      cg.addColorStop(1, 'rgba(10, 20, 32, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.ellipse(cxPos + partOffset, c.y * h, c.rx * w, c.ry * h, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Brilliant celestial ascent column pulling floodwater straight into the clouds
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const colBottomW = R * (0.95 + power * 0.55);
    const colTopW = R * (0.35 + power * 0.3);
    const colGrad = ctx.createLinearGradient(0, waterY, 0, vortexY);
    colGrad.addColorStop(0, `rgba(128, 228, 255, ${0.14 + power * 0.32})`);
    colGrad.addColorStop(0.5, `rgba(156, 240, 255, ${0.22 + power * 0.38})`);
    colGrad.addColorStop(1, `rgba(244, 252, 255, ${0.28 + power * 0.5})`);
    ctx.fillStyle = colGrad;
    ctx.beginPath();
    ctx.moveTo(cx - colBottomW, waterY + 12);
    ctx.quadraticCurveTo(cx - colBottomW * 0.45, (waterY + vortexY) * 0.55, cx - colTopW, vortexY);
    ctx.lineTo(cx + colTopW, vortexY);
    ctx.quadraticCurveTo(cx + colBottomW * 0.45, (waterY + vortexY) * 0.55, cx + colBottomW, waterY + 12);
    ctx.closePath();
    ctx.fill();

    // Spiral ribbons of rising floodwater ascending into the vortex
    for (let k = 0; k < 5; k++) {
      ctx.strokeStyle = k % 2 === 0
        ? `rgba(196, 248, 255, ${0.24 + power * 0.42})`
        : `rgba(255, 228, 162, ${0.16 + power * 0.28})`;
      ctx.lineWidth = 1.8 + power * 1.4;
      ctx.beginPath();
      for (let step = 0; step <= 28; step++) {
        const u = step / 28;
        const y = MP.lerp(waterY, vortexY, u);
        const span = MP.lerp(colBottomW * 0.85, colTopW * 0.72, u);
        const x = cx + Math.sin(u * 9 - t * (3.2 + power * 3.8) + k * 1.25) * span;
        if (step === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();

    // Rising water basin across the lower terrace
    const waveY = waterY - power * h * 0.03;
    const basin = ctx.createLinearGradient(0, waveY, 0, h);
    basin.addColorStop(0, done ? '#287da2' : '#164b68');
    basin.addColorStop(0.35, '#0c293c');
    basin.addColorStop(1, '#040e18');
    ctx.fillStyle = basin;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 28) {
      const pullLift = Math.exp(-Math.pow((x - cx) / (R * 1.15), 2)) * (16 + power * 36);
      const wy = waveY - pullLift + Math.sin(x * 0.025 + t * 3.5) * 4;
      ctx.lineTo(x, wy);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Glowing foam crest where water lifts skyward
    ctx.strokeStyle = `rgba(196, 248, 255, ${0.32 + power * 0.5})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 24) {
      const pullLift = Math.exp(-Math.pow((x - cx) / (R * 1.15), 2)) * (16 + power * 36);
      const wy = waveY - pullLift + Math.sin(x * 0.025 + t * 3.5) * 4;
      if (x === 0) ctx.moveTo(x, wy);
      else ctx.lineTo(x, wy);
    }
    ctx.stroke();

    // Upward-streaming droplets pulled into the cosmic vortex
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < s.props.droplets.length; i++) {
      const d = s.props.droplets[i];
      const u = (d.phase + t * d.speed * (0.65 + power * 1.1)) % 1;
      const y = MP.lerp(waveY + 6, vortexY, u);
      const funnel = MP.lerp(w * 0.42, R * 0.25, u);
      const swirlX = Math.sin(u * 10 + t * 2.4 + d.phase * 12) * funnel * d.swirl * 0.35;
      const x = cx + d.spread * funnel + swirlX;
      ctx.fillStyle = d.hue > 0.72
        ? `rgba(255, 232, 168, ${(1 - u * 0.5) * (0.3 + power * 0.6)})`
        : `rgba(176, 244, 255, ${(1 - u * 0.4) * (0.35 + power * 0.6)})`;
      ctx.beginPath();
      ctx.ellipse(x, y, d.size * 0.75, d.size * (1.2 + power * 1.4), 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Three Celestial Conduit Rings controlling the Sky Portal opening
    ctx.save();
    ctx.translate(cx, cy);

    // North crown arrow
    ctx.fillStyle = done ? '#ffffff' : '#f7d584';
    ctx.beginPath();
    ctx.moveTo(0, -R - 10);
    ctx.lineTo(-9, -R - 24);
    ctx.lineTo(9, -R - 24);
    ctx.closePath();
    ctx.fill();

    radii.forEach((rr, i) => {
      const lk = s.locked[i];
      const hov = s.hoverIdx === i || s.dragIdx === i;
      const act = s.active === i && !lk;

      ctx.save();
      ctx.rotate(s.angles[i]);

      ctx.strokeStyle = lk || done
        ? '#c6f8ff'
        : hov || act
          ? '#fff3cc'
          : 'rgba(220, 180, 102, 0.72)';
      ctx.lineWidth = lk || done ? 8.5 : hov || act ? 8 : 6.5;
      ctx.beginPath();
      ctx.arc(0, 0, rr, 0, Math.PI * 2);
      ctx.stroke();

      // North conduit star
      ctx.fillStyle = lk || done ? '#ffffff' : '#ffeaa8';
      ctx.beginPath();
      ctx.arc(0, -rr, lk || done ? 8 : 7, 0, Math.PI * 2);
      ctx.fill();

      if (lk || done) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = 'rgba(154, 244, 255, 0.5)';
        ctx.beginPath();
        ctx.arc(0, -rr, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    });

    ctx.restore();
  }

  function hitTest(s, layout, x, y) {
    const d = Math.hypot(x - layout.cx, y - layout.cy);
    for (let i = RING_COUNT - 1; i >= 0; i--) {
      if (!s.locked[i] && Math.abs(d - layout.radii[i]) <= 22) return i;
    }
    return -1;
  }

  MP.Phase25 = {
    createState: createPhase25State,
    reset: resetPhase25,
    computeLayout,
    step: stepPhase25,
    render: renderPhase25,
    hitTest,
  };
})(window);
