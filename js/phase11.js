(function (global) {
  const MP = (global.MP = global.MP || {});

  const TARGETS = [-1.15, 0.35, 1.85]; // 3 submerged star marker angles hidden in thick mud
  const LOCK_TOL_RAD = (10 * Math.PI) / 180;

  function createPhase11State(seed = 11047) {
    const rand = MP.seededRandom(seed);
    const eddies = [];
    for (let i = 0; i < 38; i++) {
      eddies.push({
        x: rand(), y: rand(),
        rx: 55 + rand() * 115, ry: 28 + rand() * 62,
        speed: 0.2 + rand() * 0.4, phase: rand() * Math.PI * 2,
        tone: rand(),
      });
    }
    const rain = [];
    for (let i = 0; i < 110; i++) {
      rain.push({ x: rand(), y: rand(), speed: 0.72 + rand() * 0.48, len: 16 + rand() * 20, alpha: 0.07 + rand() * 0.12 });
    }
    return {
      mode: 'intro', // 'intro' | 'playing' | 'complete'
      time: 0,
      playElapsed: 0,
      angle: 0,
      vel: 0,
      drag: false,
      dragLastAng: 0,
      hover: false,
      locked: [false, false, false],
      pingTimer: 0,
      pulses: [], // expanding golden acoustic clicker rings
      flashGhost: 0,
      completeShown: false,
      props: { eddies, rain },
    };
  }

  function resetPhase11(s) {
    s.time = 0; s.playElapsed = 0; s.angle = -2.3; s.vel = 0;
    s.drag = false; s.hover = false; s.locked = [false, false, false];
    s.pingTimer = 0; s.pulses = []; s.flashGhost = 0; s.completeShown = false;
  }

  function computeLayout(w, h) {
    const cx = w * 0.5, cy = h * 0.52;
    const R = MP.clamp(Math.min(w, h) * 0.30, 118, 224);
    return { w, h, cx, cy, R };
  }

  function closestUnlockedDist(s) {
    let best = Math.PI, bestIdx = -1;
    TARGETS.forEach((ta, i) => {
      if (s.locked[i]) return;
      const d = Math.abs(MP.normalizeAngle(s.angle - ta));
      if (d < best) { best = d; bestIdx = i; }
    });
    return { dist: best, idx: bestIdx };
  }

  function triggerPing(s, audio) {
    const { dist, idx } = closestUnlockedDist(s);
    const closeness = idx === -1 ? 1 : MP.clamp(1 - dist / (Math.PI * 0.55), 0, 1);
    s.pulses.push({ age: 0, life: 1.05, closeness });
    if (audio && audio.playAcousticClicker) audio.playAcousticClicker(closeness);
    if (idx !== -1 && dist < 0.34) {
      s.flashGhost = 0.85;
    }
    if (idx !== -1 && dist <= LOCK_TOL_RAD && s.mode === 'playing') {
      s.locked[idx] = true;
      s.flashGhost = 1.0;
      if (audio && audio.playSwanChime) audio.playSwanChime(idx * 2);
      if (s.locked.every(Boolean)) {
        s.mode = 'complete';
        if (audio && audio.playPhase8Win) audio.playPhase8Win();
      }
    }
  }

  function stepPhase11(s, dt, layout, audio, keysDown, onComplete) {
    s.time += dt;
    s.flashGhost = Math.max(0, s.flashGhost - dt * 1.4);

    for (let i = s.pulses.length - 1; i >= 0; i--) {
      s.pulses[i].age += dt;
      if (s.pulses[i].age >= s.pulses[i].life) s.pulses.splice(i, 1);
    }

    if (s.mode === 'playing') {
      s.playElapsed += dt;
      audio.setRainIntensity(0.48, 3200);
      audio.setSluiceFlow(0.26);

      let dir = 0;
      if (keysDown.has('arrowleft') || keysDown.has('a')) dir -= 1;
      if (keysDown.has('arrowright') || keysDown.has('d')) dir += 1;
      if (dir !== 0) s.vel += dir * 2.8 * dt;

      const damp = Math.exp(-5.0 * dt);
      if (!s.drag) { s.angle += s.vel * dt; s.vel *= damp; if (Math.abs(s.vel) < 0.002) s.vel = 0; }

      // Acoustic brass clicker pings faster & higher pitched when nearing hidden star marker!
      const { dist, idx } = closestUnlockedDist(s);
      const closeness = idx === -1 ? 0 : MP.clamp(1 - dist / (Math.PI * 0.6), 0, 1);
      s.pingTimer -= dt;
      if (s.pingTimer <= 0) {
        s.pingTimer = MP.lerp(0.85, 0.19, closeness);
        s.pulses.push({ age: 0, life: 0.9, closeness });
        if (audio && audio.playAcousticClicker) audio.playAcousticClicker(closeness);
      }
    } else if (s.mode === 'complete' && !s.completeShown) {
      s.completeShown = true;
      if (onComplete) onComplete();
    } else if (s.mode === 'intro') {
      s.angle += Math.sin(s.time * 0.35) * 0.001;
    }
  }

  function renderPhase11(ctx, s, layout) {
    const { w, h, cx, cy, R } = layout;
    const t = s.time;
    const clearMul = s.mode === 'complete' ? 0.15 : 1.0;

    // Thick churned muddy ochre-brown runoff background
    const bg = ctx.createRadialGradient(cx, cy, R * 0.1, cx, cy, Math.max(w, h) * 0.78);
    if (s.mode === 'complete') {
      bg.addColorStop(0, '#1e4a58'); bg.addColorStop(0.55, '#122f3b'); bg.addColorStop(1, '#09181f');
    } else {
      bg.addColorStop(0, '#4c3f26'); bg.addColorStop(0.5, '#3b301c'); bg.addColorStop(1, '#20190f');
    }
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

    // Swirling opaque mud eddies obscuring the underwater star markers
    s.props.eddies.forEach((e) => {
      const ex = (e.x + Math.sin(t * e.speed + e.phase) * 0.04) * w;
      const ey = (e.y + Math.cos(t * e.speed * 0.8 + e.phase) * 0.03) * h;
      const eg = ctx.createRadialGradient(ex, ey, 8, ex, ey, e.rx);
      eg.addColorStop(0, `rgba(${e.tone > 0.5 ? 92 : 68}, ${e.tone > 0.5 ? 74 : 54}, ${e.tone > 0.5 ? 42 : 30}, ${0.46 * clearMul})`);
      eg.addColorStop(1, 'rgba(54, 42, 22, 0)');
      ctx.fillStyle = eg; ctx.beginPath(); ctx.ellipse(ex, ey, e.rx, e.ry, 0, 0, Math.PI * 2); ctx.fill();
    });

    // Submerged star markers (obscured beneath thick mud except on lock or brief sonar flash!)
    ctx.save(); ctx.translate(cx, cy);
    TARGETS.forEach((ta, i) => {
      const sx = Math.sin(ta) * R * 0.72, sy = -Math.cos(ta) * R * 0.72;
      const vis = s.locked[i] ? 1.0 : (s.mode === 'complete' ? 1.0 : s.flashGhost * 0.55);
      if (vis > 0.04) {
        const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, 30);
        sg.addColorStop(0, `rgba(255, 240, 178, ${vis})`);
        sg.addColorStop(1, 'rgba(218, 176, 86, 0)');
        ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx, sy, 30, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = `rgba(255, 248, 220, ${vis})`;
        ctx.beginPath(); ctx.arc(sx, sy, 6, 0, Math.PI * 2); ctx.fill();
      }
    });

    // Expanding golden acoustic clicker sonar rings
    s.pulses.forEach((p) => {
      const k = p.age / p.life;
      const rr = MP.lerp(18, R * (0.75 + p.closeness * 0.5), k);
      ctx.strokeStyle = p.closeness > 0.75
        ? `rgba(255, 232, 148, ${(1 - k) * 0.78})`
        : `rgba(214, 178, 108, ${(1 - k) * 0.42})`;
      ctx.lineWidth = 1.6 + p.closeness * 2.2;
      ctx.beginPath(); ctx.arc(0, 0, rr, 0, Math.PI * 2); ctx.stroke();
    });

    // Acoustic Brass Clicker Compass Wheel
    const ringOuter = R, ringInner = R * 0.84;
    ctx.beginPath(); ctx.arc(0, 0, ringOuter, 0, Math.PI * 2); ctx.arc(0, 0, ringInner, 0, Math.PI * 2, true);
    ctx.fillStyle = s.hover || s.drag ? '#b88b42' : '#8a6429'; ctx.fill();
    ctx.strokeStyle = '#f2cf84'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, ringOuter, 0, Math.PI * 2); ctx.stroke();

    // Pointer needle sweeping through mud
    ctx.save(); ctx.rotate(s.angle);
    ctx.fillStyle = '#ffe9b2';
    ctx.beginPath(); ctx.moveTo(0, -ringOuter + 4); ctx.lineTo(-9, -R * 0.25); ctx.lineTo(9, -R * 0.25); ctx.closePath(); ctx.fill();
    ctx.restore();

    // Center clickable brass PING clicker button
    ctx.fillStyle = '#2a2012'; ctx.strokeStyle = '#f4cf84'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(0, 0, R * 0.22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.font = '600 11px "Cinzel", Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffe9b2'; ctx.fillText('PING', 0, -4);
    ctx.font = '500 8.5px "Inter", sans-serif'; ctx.fillStyle = 'rgba(242, 224, 184, 0.72)'; ctx.fillText('SPACE', 0, 10);
    ctx.restore();

    // Heavy overcast monsoon rain streaks
    ctx.lineWidth = 1.1;
    s.props.rain.forEach((d) => {
      const px = ((d.x + t * d.speed * 0.24) % 1.15 - 0.075) * w;
      const py = ((d.y + t * d.speed) % 1.15 - 0.075) * h;
      ctx.strokeStyle = `rgba(214, 206, 178, ${d.alpha})`;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + d.len * 0.24, py + d.len); ctx.stroke();
    });
  }

  function hitTest(layout, x, y) {
    const d = Math.hypot(x - layout.cx, y - layout.cy);
    if (d <= layout.R * 0.25) return 'ping';
    if (d <= layout.R * 1.12) return 'wheel';
    return null;
  }

  MP.Phase11 = {
    TARGETS,
    createState: createPhase11State,
    reset: resetPhase11,
    computeLayout,
    triggerPing,
    closestUnlockedDist,
    step: stepPhase11,
    render: renderPhase11,
    hitTest,
  };
})(window);
