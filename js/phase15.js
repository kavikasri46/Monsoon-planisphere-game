(function (global) {
  const MP = (global.MP = global.MP || {});

  const SNAP_RAD = (5.5 * Math.PI) / 180;
  const MAGNET_RAD = (12.0 * Math.PI) / 180;

  function createPhase15State(seed = 15073) {
    const rand = MP.seededRandom(seed);
    const rain = [];
    for (let i = 0; i < 165; i++) {
      rain.push({ x: rand(), y: rand(), speed: 0.92 + rand() * 0.65, len: 22 + rand() * 26, alpha: 0.08 + rand() * 0.16 });
    }
    const clouds = [];
    for (let i = 0; i < 16; i++) {
      const side = i < 8 ? -1 : 1;
      clouds.push({ baseX: side * (0.14 + rand() * 0.42), y: 0.03 + rand() * 0.24, rx: 140 + rand() * 210, ry: 42 + rand() * 52, side, alpha: 0.55 + rand() * 0.35 });
    }
    const motes = [];
    for (let i = 0; i < 42; i++) {
      motes.push({ x: (rand() - 0.5) * 2, y: rand(), speed: 0.22 + rand() * 0.35, size: 1.2 + rand() * 2.4 });
    }
    return {
      mode: 'intro', // 'intro' | 'playing' | 'complete'
      time: 0,
      playElapsed: 0,
      angles: [0, 0, 0], // outer, middle, inner focusing rings
      locked: [false, false, false],
      vels: [0, 0, 0],
      activeRing: 0,
      dragRing: -1,
      hoverRing: -1,
      dragLastAng: 0,
      beamPower: 0.2,
      completeShown: false,
      props: { rain, clouds, motes },
    };
  }

  function resetPhase15(s) {
    s.time = 0; s.playElapsed = 0;
    s.angles = [1.25, -1.6, 0.95];
    s.locked = [false, false, false];
    s.vels = [0, 0, 0]; s.activeRing = 0; s.dragRing = -1; s.hoverRing = -1;
    s.beamPower = 0.2; s.completeShown = false;
  }

  function computeLayout(w, h) {
    const cx = w * 0.5, cy = h * 0.66;
    const R = MP.clamp(Math.min(w, h) * 0.28, 108, 210);
    const radii = [R, R * 0.72, R * 0.45];
    return { w, h, cx, cy, R, radii };
  }

  function stepPhase15(s, dt, layout, audio, keysDown, onComplete) {
    s.time += dt;
    s.props.motes.forEach((m) => { m.y -= m.speed * (0.4 + s.beamPower * 1.4) * dt; if (m.y < 0) m.y = 1; });

    if (s.mode === 'playing') {
      s.playElapsed += dt;
      audio.setRainIntensity(0.58 - s.beamPower * 0.22, 3600);
      audio.setSluiceFlow(0.25);

      let dir = 0;
      if (keysDown.has('arrowleft') || keysDown.has('a')) dir -= 1;
      if (keysDown.has('arrowright') || keysDown.has('d')) dir += 1;
      if (dir !== 0 && !s.locked[s.activeRing]) s.vels[s.activeRing] += dir * 2.9 * dt;

      const damp = Math.exp(-5.2 * dt);
      for (let i = 0; i < 3; i++) {
        if (s.locked[i]) continue;
        if (s.dragRing !== i) { s.angles[i] += s.vels[i] * dt; s.vels[i] *= damp; }
        const err = MP.normalizeAngle(s.angles[i]);
        if (s.dragRing !== i && Math.abs(err) < MAGNET_RAD) s.angles[i] -= err * Math.min(1, dt * 8);
        if (Math.abs(err) < SNAP_RAD) {
          s.angles[i] = 0; s.vels[i] = 0; s.locked[i] = true;
          if (s.dragRing === i) s.dragRing = -1;
          if (audio && audio.playBoltLock) audio.playBoltLock(i % 2);
          const next = s.locked.indexOf(false);
          if (next !== -1) s.activeRing = next;
        }
      }

      const lockedCount = s.locked.filter(Boolean).length;
      const targetPower = 0.2 + lockedCount * 0.267;
      s.beamPower = MP.lerp(s.beamPower, targetPower, Math.min(1, dt * 4));
      if (audio && audio.setPortalHum) audio.setPortalHum(s.beamPower * 0.8);

      if (lockedCount === 3) {
        s.beamPower = 1.0;
        s.mode = 'complete';
        if (audio && audio.playPortalIgnition) audio.playPortalIgnition();
        if (!s.completeShown && onComplete) { s.completeShown = true; onComplete(); }
      }
    } else if (s.mode === 'complete') {
      s.beamPower = MP.lerp(s.beamPower, 1.0, dt * 3);
    } else if (s.mode === 'intro') {
      s.beamPower = 0.28 + Math.sin(s.time * 1.4) * 0.06;
    }
  }

  function renderPhase15(ctx, s, layout) {
    const { w, h, cx, cy, R, radii } = layout;
    const t = s.time, bp = s.beamPower, done = s.mode === 'complete';

    // Dark mid-storm monsoon cloudburst sky
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#0a121c'); sky.addColorStop(0.55, '#162432'); sky.addColorStop(1, '#0c1820');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);

    // RADIANT VERTICAL COSMIC BEAM piercing straight up through the cloudburst!
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const bw = 22 + bp * 86;
    const outerBeam = ctx.createLinearGradient(cx - bw * 2, 0, cx + bw * 2, 0);
    outerBeam.addColorStop(0, 'rgba(60, 180, 240, 0)');
    outerBeam.addColorStop(0.5, `rgba(130, 232, 255, ${0.22 + bp * 0.45})`);
    outerBeam.addColorStop(1, 'rgba(60, 180, 240, 0)');
    ctx.fillStyle = outerBeam;
    ctx.fillRect(cx - bw * 2, 0, bw * 4, cy + R * 0.3);

    const coreBeam = ctx.createLinearGradient(cx - bw * 0.45, 0, cx + bw * 0.45, 0);
    coreBeam.addColorStop(0, 'rgba(255, 255, 255, 0)');
    coreBeam.addColorStop(0.5, `rgba(244, 252, 255, ${0.35 + bp * 0.65})`);
    coreBeam.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = coreBeam;
    ctx.fillRect(cx - bw * 0.45, 0, bw * 0.9, cy + R * 0.15);

    // Rising cosmic light motes carried upward by the beam
    s.props.motes.forEach((m) => {
      const mx = cx + m.x * bw * 0.65, my = m.y * cy;
      ctx.fillStyle = `rgba(218, 250, 255, ${0.4 + bp * 0.5})`;
      ctx.beginPath(); ctx.arc(mx, my, m.size, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();

    // Parting overcast storm cloudburst deck
    s.props.clouds.forEach((c) => {
      const px = cx + c.baseX * w + c.side * bp * w * 0.14 + Math.sin(t * 0.3 + c.y * 10) * 14;
      const py = c.y * h;
      const cg = ctx.createRadialGradient(px, py, 14, px, py, c.rx);
      cg.addColorStop(0, `rgba(18, 26, 36, ${c.alpha})`);
      cg.addColorStop(1, 'rgba(18, 26, 36, 0)');
      ctx.fillStyle = cg; ctx.beginPath(); ctx.ellipse(px, py, c.rx, c.ry, 0, 0, Math.PI * 2); ctx.fill();
    });

    // Alignment terrace circular focusing deck (perspective ellipse!)
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1.18, 0.58);

    // Fixed north prism notch above outer ring
    ctx.fillStyle = done ? '#d6f8ff' : '#f4cf84';
    ctx.beginPath(); ctx.moveTo(0, -R - 10); ctx.lineTo(-10, -R - 24); ctx.lineTo(10, -R - 24); ctx.closePath(); ctx.fill();

    // 3 Concentric bronze alignment focusing rings
    radii.forEach((rr, i) => {
      const rIn = rr * 0.78, locked = s.locked[i], hov = s.hoverRing === i || s.dragRing === i, act = s.activeRing === i && !locked;
      ctx.save(); ctx.rotate(s.angles[i]);
      ctx.beginPath(); ctx.arc(0, 0, rr, 0, Math.PI * 2); ctx.arc(0, 0, rIn, 0, Math.PI * 2, true);
      ctx.fillStyle = locked ? '#c89b4b' : '#785623'; ctx.fill();
      ctx.strokeStyle = locked ? '#d8f8ff' : (hov || act ? '#fff2cc' : 'rgba(218, 174, 96, 0.65)');
      ctx.lineWidth = locked || hov || act ? 3.2 : 1.8;
      ctx.beginPath(); ctx.arc(0, 0, rr, 0, Math.PI * 2); ctx.stroke();

      // Golden focusing prism notch pointing north at angle 0
      ctx.fillStyle = locked ? '#e8fcff' : '#ffeaa8';
      ctx.beginPath(); ctx.moveTo(0, -rr + 3); ctx.lineTo(-8, -(rr + rIn) * 0.5 + 3); ctx.lineTo(8, -(rr + rIn) * 0.5 + 3); ctx.closePath(); ctx.fill();
      ctx.restore();
    });

    // Blazing centre terrace aperture feeding the cosmic beam
    const coreG = ctx.createRadialGradient(0, 0, 2, 0, 0, R * 0.34);
    coreG.addColorStop(0, '#ffffff');
    coreG.addColorStop(0.4, `rgba(148, 240, 255, ${0.65 + bp * 0.35})`);
    coreG.addColorStop(1, 'rgba(30, 120, 165, 0)');
    ctx.fillStyle = coreG; ctx.beginPath(); ctx.arc(0, 0, R * 0.34, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Pouring cloudburst rain streaks
    ctx.lineWidth = 1.2;
    s.props.rain.forEach((d) => {
      const px = ((d.x + t * d.speed * 0.24) % 1.16 - 0.08) * w;
      const py = ((d.y + t * d.speed) % 1.16 - 0.08) * h;
      ctx.strokeStyle = `rgba(202, 236, 252, ${d.alpha * (done ? 0.5 : 1)})`;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + d.len * 0.24, py + d.len); ctx.stroke();
    });
  }

  function hitTest(s, layout, x, y) {
    // Inverse-scale perspective ellipse into local circle space
    const dx = (x - layout.cx) / 1.18;
    const dy = (y - layout.cy) / 0.58;
    const d = Math.hypot(dx, dy);
    for (let i = 2; i >= 0; i--) {
      if (!s.locked[i] && d <= layout.radii[i] * 1.08 && d >= (i === 2 ? 0 : layout.radii[i] * 0.72)) return i;
    }
    return -1;
  }

  MP.Phase15 = {
    createState: createPhase15State,
    reset: resetPhase15,
    computeLayout,
    step: stepPhase15,
    render: renderPhase15,
    hitTest,
  };
})(window);
