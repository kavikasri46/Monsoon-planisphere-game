(function (global) {
  const MP = (global.MP = global.MP || {});

  const canvas = document.getElementById('scene');
  const ctx = canvas.getContext('2d');

  // HUD Elements
  const introOverlay = document.getElementById('introOverlay');
  const completeOverlay = document.getElementById('completeOverlay');
  const btnBegin = document.getElementById('btnBegin');
  const btnReplay = document.getElementById('btnReplay');
  const btnLinger = document.getElementById('btnLinger');
  const btnHint = document.getElementById('btnHint');
  const btnAudio = document.getElementById('btnAudio');
  const btnReset = document.getElementById('btnReset');
  const whisperHint = document.getElementById('whisperHint');
  const hudReadout = document.getElementById('hudReadout');
  const statusOuter = document.getElementById('statusOuter');
  const statusInner = document.getElementById('statusInner');
  const outerDeg = document.getElementById('outerDeg');
  const innerDeg = document.getElementById('innerDeg');
  const ursaPips = Array.from(document.querySelectorAll('#ursaPips .pip'));
  const statTime = document.getElementById('statTime');
  const iconSoundOn = btnAudio.querySelector('.icon-sound-on');
  const iconSoundOff = btnAudio.querySelector('.icon-sound-off');

  const audio = new MP.MonsoonAudio();
  const props = MP.createSceneProps(20261229);

  const state = {
    phase: 'intro', // 'intro' | 'playing' | 'opening' | 'complete'
    time: 0,
    playElapsed: 0,
    celebrationTimer: 0,
    props,
    innerFieldStars: props.innerFieldStars,
    outerAngle: 0,
    innerAngle: 0,
    outerVel: 0,
    innerVel: 0,
    outerLocked: false,
    innerLocked: false,
    outerLockSnapAt: 0,
    innerLockSnapAt: 0,
    sluiceOpen: 0,
    rainVisual: 0.92,
    hintPulse: 0,
    hintCooldown: 0,
    hasDragged: false,
    activeRing: 'outer', // keyboard focus ring: 'outer' | 'inner'
    hoverRing: null,
    dragRing: null,
    dragLastPointerAngle: 0,
    lastOuterTickIdx: 0,
    lastInnerTickIdx: 0,
    ripples: [],
    rippleTimer: 0,
    keysDown: new Set(),
    completeShown: false,
  };

  let layout = MP.computeLayout(window.innerWidth, window.innerHeight);
  let lastFrame = performance.now();

  function scrambleAngles() {
    // Choose pleasing, unmistakable starting offsets that always require rotation
    const outerSigns = Math.random() < 0.5 ? 1 : -1;
    const innerSigns = Math.random() < 0.5 ? 1 : -1;
    const outerDegOff = 58 + Math.random() * 92; // 58°..150° away from alignment
    const innerDegOff = 48 + Math.random() * 105; // 48°..153° away from north

    state.outerAngle = outerSigns * ((outerDegOff * Math.PI) / 180);
    state.innerAngle = innerSigns * ((innerDegOff * Math.PI) / 180);
    state.outerVel = 0;
    state.innerVel = 0;
    state.outerLocked = false;
    state.innerLocked = false;
    state.sluiceOpen = 0;
    state.celebrationTimer = 0;
    state.playElapsed = 0;
    state.completeShown = false;
    state.activeRing = 'outer';
    state.lastOuterTickIdx = Math.round(state.outerAngle / ((10 * Math.PI) / 180));
    state.lastInnerTickIdx = Math.round(state.innerAngle / ((15 * Math.PI) / 180));
    state.hintPulse = 0;
    audio.quietSluiceWater();
    audio.setRainIntensity(0.28);
    hudReadout.classList.remove('resonant');
    updateWhisperText();
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    layout = MP.computeLayout(w, h);
  }

  function spawnRipple(x, y, maxR, alpha = 0.28, playSound = false) {
    if (state.ripples.length > 42) state.ripples.shift();
    state.ripples.push({
      x,
      y,
      r: 1.5,
      maxR: maxR || 20 + Math.random() * 28,
      age: 0,
      life: 1.35 + Math.random() * 0.9,
      alpha,
    });
    if (playSound && state.phase !== 'intro') {
      const pan = (x / Math.max(1, layout.w)) * 2 - 1;
      audio.playRaindrop(pan, alpha);
    }
  }

  function hitTestRing(clientX, clientY) {
    const dx = clientX - layout.cx;
    const dy = clientY - layout.cy;
    const dist = Math.hypot(dx, dy);
    const R = layout.R;
    const W = MP.WHEEL;

    // Inner meridian collar & pointer needle
    if (!state.innerLocked && dist >= R * (W.innerCollarInner * 0.72) && dist <= R * (W.innerCollarOuter * 1.24)) {
      return 'inner';
    }
    // Check if clicking close to the north pointer needle
    if (!state.innerLocked && dist > R * W.innerCollarOuter && dist < R * 0.96) {
      const ptrA = MP.normalizeAngle(Math.atan2(dx, -dy) - state.innerAngle);
      if (Math.abs(ptrA) < 0.14) return 'inner';
    }
    // Outer brass star wheel & rete lattice
    if (!state.outerLocked && dist >= R * (W.innerCollarOuter * 1.05) && dist <= R * 1.15) {
      return 'outer';
    }
    // If outer is already locked, clicking anywhere inside helps grab inner easily
    if (state.outerLocked && !state.innerLocked && dist <= R * 1.06) {
      return 'inner';
    }
    return null;
  }

  function pointerAngle(clientX, clientY) {
    return Math.atan2(clientY - layout.cy, clientX - layout.cx);
  }

  function onPointerDown(e) {
    if (state.phase !== 'playing') return;
    audio.init();
    const ring = hitTestRing(e.clientX, e.clientY);
    if (!ring) return;

    state.dragRing = ring;
    state.activeRing = ring;
    state.hasDragged = true;
    state.dragLastPointerAngle = pointerAngle(e.clientX, e.clientY);
    if (ring === 'outer') state.outerVel = 0;
    else state.innerVel = 0;

    canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor = 'grabbing';
    spawnRipple(e.clientX, e.clientY, 34, 0.3, false);
  }

  function onPointerMove(e) {
    if (state.dragRing && state.phase === 'playing') {
      const ang = pointerAngle(e.clientX, e.clientY);
      let delta = MP.normalizeAngle(ang - state.dragLastPointerAngle);
      state.dragLastPointerAngle = ang;

      if (state.dragRing === 'outer' && !state.outerLocked) {
        state.outerAngle += delta;
        state.outerVel = delta * 36;
      } else if (state.dragRing === 'inner' && !state.innerLocked) {
        state.innerAngle += delta;
        state.innerVel = delta * 36;
      }
      return;
    }

    if (state.phase === 'playing') {
      const hr = hitTestRing(e.clientX, e.clientY);
      state.hoverRing = hr;
      canvas.style.cursor = hr ? 'grab' : 'default';
    } else {
      state.hoverRing = null;
      canvas.style.cursor = 'default';
    }
  }

  function onPointerUp(e) {
    if (state.dragRing) {
      state.dragRing = null;
      if (canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
      canvas.style.cursor = state.hoverRing ? 'grab' : 'default';
    }
  }

  function onWheel(e) {
    if (state.phase !== 'playing') return;
    audio.init();
    e.preventDefault();
    const target = state.hoverRing || state.activeRing;
    const nudge = MP.clamp(e.deltaY, -120, 120) * 0.0014;
    state.hasDragged = true;
    if (target === 'outer' && !state.outerLocked) {
      state.outerVel += nudge * 12;
      state.activeRing = 'outer';
    } else if (target === 'inner' && !state.innerLocked) {
      state.innerVel += nudge * 12;
      state.activeRing = 'inner';
    }
  }

  function onKeyDown(e) {
    if (e.key === 'm' || e.key === 'M') {
      toggleAudio();
      return;
    }
    if (e.key === 'h' || e.key === 'H') {
      triggerHint();
      return;
    }
    if (e.key === 'r' || e.key === 'R') {
      if (state.phase !== 'intro') restartGame();
      return;
    }
    if (state.phase === 'intro' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      beginGame();
      return;
    }
    if (state.phase !== 'playing') return;

    if (e.key === 'Tab' || e.key === ' ') {
      e.preventDefault();
      if (!state.outerLocked && !state.innerLocked) {
        state.activeRing = state.activeRing === 'outer' ? 'inner' : 'outer';
      } else if (state.outerLocked && !state.innerLocked) {
        state.activeRing = 'inner';
      } else if (state.innerLocked && !state.outerLocked) {
        state.activeRing = 'outer';
      }
      updateWhisperText();
      return;
    }

    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'a' || e.key === 'A' || e.key === 'd' || e.key === 'D') {
      e.preventDefault();
      audio.init();
      state.hasDragged = true;
      state.keysDown.add(e.key.toLowerCase());
    }
  }

  function onKeyUp(e) {
    state.keysDown.delete(e.key.toLowerCase());
  }

  function toggleAudio() {
    audio.init();
    const next = !audio.muted;
    audio.setMuted(next);
    iconSoundOn.hidden = next;
    iconSoundOff.hidden = !next;
  }

  function triggerHint() {
    if (state.phase !== 'playing') return;
    audio.init();
    state.hintPulse = 1.0;
    btnHint.classList.add('active');
    setTimeout(() => btnHint.classList.remove('active'), 1600);
  }

  function beginGame() {
    audio.init();
    state.phase = 'playing';
    introOverlay.classList.add('fading');
    setTimeout(() => {
      introOverlay.hidden = true;
      introOverlay.classList.remove('fading');
    }, 680);
    hudReadout.classList.remove('hidden');
    updateWhisperText();
  }

  function restartGame() {
    audio.init();
    completeOverlay.hidden = true;
    introOverlay.hidden = true;
    scrambleAngles();
    state.phase = 'playing';
    hudReadout.classList.remove('hidden');
  }

  function lingerAtTerrace() {
    completeOverlay.hidden = true;
    state.phase = 'complete';
  }

  function updateWhisperText() {
    if (state.outerLocked && state.innerLocked) {
      whisperHint.textContent = 'The constellation meets its reflection — the first sluice wakes';
      whisperHint.classList.add('aligned');
    } else if (state.outerLocked && !state.innerLocked) {
      whisperHint.textContent = 'Ursa Major aligned — draw the inner sightline north to the sluice';
      whisperHint.classList.add('aligned');
    } else if (!state.outerLocked && state.innerLocked) {
      whisperHint.textContent = 'Sightline anchored north — turn the outer brass wheel to align Ursa Major';
      whisperHint.classList.remove('aligned');
    } else {
      whisperHint.textContent = state.activeRing === 'inner'
        ? 'Turn the inner sightline collar north toward the sluice gate'
        : 'Spin the outer brass wheel to align Ursa Major with its water reflection';
      whisperHint.classList.remove('aligned');
    }
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${m}:${rem < 10 ? '0' : ''}${rem}`;
  }

  function updateHUD() {
    const outErrDeg = Math.round((Math.abs(MP.normalizeAngle(state.outerAngle)) * 180) / Math.PI);
    const inErrDeg = Math.round((Math.abs(MP.normalizeAngle(state.innerAngle)) * 180) / Math.PI);

    outerDeg.textContent = state.outerLocked ? 'LOCK' : `${outErrDeg}°`;
    innerDeg.textContent = state.innerLocked ? 'LOCK' : `${inErrDeg}°`;

    statusOuter.classList.toggle('locked', state.outerLocked);
    statusOuter.classList.toggle('active', state.activeRing === 'outer' && !state.outerLocked);
    statusInner.classList.toggle('locked', state.innerLocked);
    statusInner.classList.toggle('active', state.activeRing === 'inner' && !state.innerLocked);

    // Progressively light up the 7 Ursa Major pips as outer wheel nears 0°
    const closeness = state.outerLocked ? 7 : Math.floor(MP.clamp(1 - outErrDeg / 78, 0, 1) * 7);
    for (let i = 0; i < ursaPips.length; i++) {
      ursaPips[i].classList.toggle('lit', state.outerLocked || i < closeness);
    }
  }

  function triggerSluiceSequence() {
    state.phase = 'opening';
    state.celebrationTimer = 0;
    hudReadout.classList.add('resonant');
    audio.setProximityResonance(0);
    audio.playSluiceOpen();
    updateWhisperText();
    // Gentle ripple burst radiating from the brass plinth
    spawnRipple(layout.cx, layout.cy, layout.R * 2.2, 0.45, false);
    statTime.textContent = formatTime(state.playElapsed);
  }

  function stepPhysics(dt) {
    state.time += dt;
    if (state.phase === 'playing') {
      state.playElapsed += dt;
    }

    // Smoothly decay optional hint shimmer
    if (state.hintPulse > 0) {
      state.hintPulse = Math.max(0, state.hintPulse - dt * 0.28);
    }

    // Spawn gentle monsoon raindrop ripples
    state.rippleTimer -= dt;
    const rippleRate = state.phase === 'opening' || state.phase === 'complete' ? 0.14 : 0.22;
    if (state.rippleTimer <= 0) {
      state.rippleTimer = rippleRate * (0.65 + Math.random() * 0.75);
      const rx = 40 + Math.random() * (layout.w - 80);
      const ry = layout.sluiceY + 14 + Math.random() * (layout.h - layout.sluiceY - 40);
      spawnRipple(rx, ry, 18 + Math.random() * 34, 0.24 + Math.random() * 0.16, Math.random() < 0.34);
    }

    // Update expanding water ripples
    for (let i = state.ripples.length - 1; i >= 0; i--) {
      const rp = state.ripples[i];
      rp.age += dt;
      const p = rp.age / rp.life;
      rp.r = MP.lerp(1.5, rp.maxR, 1 - Math.pow(1 - p, 2));
      if (rp.age >= rp.life) state.ripples.splice(i, 1);
    }

    // Keyboard rotation force
    if (state.phase === 'playing') {
      let kDir = 0;
      if (state.keysDown.has('arrowleft') || state.keysDown.has('a')) kDir -= 1;
      if (state.keysDown.has('arrowright') || state.keysDown.has('d')) kDir += 1;
      if (kDir !== 0) {
        const accel = 2.6 * dt;
        if (state.activeRing === 'outer' && !state.outerLocked) state.outerVel += kDir * accel;
        else if (state.activeRing === 'inner' && !state.innerLocked) state.innerVel += kDir * accel;
      }
    }

    // Inertia & damping when not actively dragging
    const damp = Math.exp(-5.4 * dt);
    if (!state.outerLocked && state.dragRing !== 'outer') {
      state.outerAngle += state.outerVel * dt;
      state.outerVel *= damp;
      if (Math.abs(state.outerVel) < 0.002) state.outerVel = 0;
    }
    if (!state.innerLocked && state.dragRing !== 'inner') {
      state.innerAngle += state.innerVel * dt;
      state.innerVel *= damp;
      if (Math.abs(state.innerVel) < 0.002) state.innerVel = 0;
    }

    // Tactile brass ratchet tick sound every 10° (outer) / 15° (inner)
    const outerTickIdx = Math.round(state.outerAngle / ((10 * Math.PI) / 180));
    if (outerTickIdx !== state.lastOuterTickIdx) {
      state.lastOuterTickIdx = outerTickIdx;
      audio.playBrassTick(Math.abs(state.outerVel) * 0.5, false);
    }
    const innerTickIdx = Math.round(state.innerAngle / ((15 * Math.PI) / 180));
    if (innerTickIdx !== state.lastInnerTickIdx) {
      state.lastInnerTickIdx = innerTickIdx;
      audio.playBrassTick(Math.abs(state.innerVel) * 0.5, true);
    }

    // Magnetic detent pull & crisp snap-lock when playing
    if (state.phase === 'playing') {
      const W = MP.WHEEL;
      const outErr = MP.normalizeAngle(state.outerAngle);
      const inErr = MP.normalizeAngle(state.innerAngle);

      if (!state.outerLocked) {
        if (Math.abs(outErr) < W.outerMagnetRad && state.dragRing !== 'outer') {
          state.outerAngle -= outErr * Math.min(1, dt * 7.5);
        }
        if (Math.abs(outErr) < W.outerSnapRad && Math.abs(state.outerVel) < 1.8) {
          state.outerAngle = 0;
          state.outerVel = 0;
          state.outerLocked = true;
          state.outerLockSnapAt = state.time;
          if (state.dragRing === 'outer') state.dragRing = null;
          if (!state.innerLocked) state.activeRing = 'inner';
          audio.playRingLock('outer');
          MP.URSA_STARS.forEach((_, i) => {
            setTimeout(() => audio.playStarIgnite(i), i * 75);
          });
          spawnRipple(layout.cx, layout.cy, layout.R * 1.65, 0.42, false);
          updateWhisperText();
        }
      }

      if (!state.innerLocked) {
        if (Math.abs(inErr) < W.innerMagnetRad && state.dragRing !== 'inner') {
          state.innerAngle -= inErr * Math.min(1, dt * 7.5);
        }
        if (Math.abs(inErr) < W.innerSnapRad && Math.abs(state.innerVel) < 1.8) {
          state.innerAngle = 0;
          state.innerVel = 0;
          state.innerLocked = true;
          state.innerLockSnapAt = state.time;
          if (state.dragRing === 'inner') state.dragRing = null;
          if (!state.outerLocked) state.activeRing = 'outer';
          audio.playRingLock('inner');
          spawnRipple(layout.cx, layout.cy, layout.R * 1.45, 0.36, false);
          updateWhisperText();
        }
      }

      // Smoothly modulate ambient resonance hum based on closest unlocked ring
      const outProx = state.outerLocked ? 0 : MP.clamp(1 - Math.abs(outErr) / (Math.PI * 0.28), 0, 1);
      const inProx = state.innerLocked ? 0 : MP.clamp(1 - Math.abs(inErr) / (Math.PI * 0.24), 0, 1);
      audio.setProximityResonance(Math.max(outProx, inProx));

      if (state.outerLocked && state.innerLocked) {
        triggerSluiceSequence();
      }
    }

    // Sluice opening cinematic progression
    if (state.phase === 'opening' || state.phase === 'complete') {
      state.celebrationTimer += dt;
      // Smoothly slide open heavy timber sluice gates over ~3.2s
      state.sluiceOpen = MP.clamp(state.sluiceOpen + dt * 0.32, 0, 1);
      // Rain eases slightly in reverence then swells softly
      state.rainVisual = MP.lerp(state.rainVisual, 0.72, dt * 0.6);
      if (state.phase === 'opening' && !state.completeShown && state.celebrationTimer > 3.6) {
        state.completeShown = true;
        completeOverlay.hidden = false;
      }
    }

    // Gentle living drift on intro screen before the player touches the wheel
    if (state.phase === 'intro') {
      state.outerAngle += Math.sin(state.time * 0.35) * 0.0005;
      state.innerAngle -= Math.cos(state.time * 0.28) * 0.0004;
    }

    updateHUD();
  }

  function frame(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrame) / 1000));
    lastFrame = now;

    stepPhysics(dt);
    MP.renderScene(ctx, state, layout);

    requestAnimationFrame(frame);
  }

  // Event bindings
  window.addEventListener('resize', resize);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);
  canvas.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  btnBegin.addEventListener('click', beginGame);
  btnReplay.addEventListener('click', restartGame);
  btnLinger.addEventListener('click', lingerAtTerrace);
  btnHint.addEventListener('click', triggerHint);
  btnAudio.addEventListener('click', toggleAudio);
  btnReset.addEventListener('click', restartGame);

  // Initialize!
  hudReadout.classList.add('hidden');
  resize();
  scrambleAngles();
  requestAnimationFrame(frame);
})(window);
