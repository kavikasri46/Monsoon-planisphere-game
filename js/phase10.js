(function (global) {
  const MP = (global.MP = global.MP || {});

  function createPhase10State(seed = 101010) {
    const rand = MP.seededRandom(seed);

    // Muddy silt & foam spray particles roaring down the steep spillway chute
    const torrent = [];
    for (let i = 0; i < 88; i++) {
      torrent.push({
        t: rand(),
        lane: (rand() - 0.5) * 0.85,
        speed: 0.45 + rand() * 0.55,
        len: 16 + rand() * 26,
        kind: rand() < 0.48 ? 'foam' : 'mud',
      });
    }

    // Thick mud clots crusted onto the lower submerged bronze mechanism (wash off during blast!)
    const clots = [];
    for (let i = 0; i < 24; i++) {
      const a = rand() * Math.PI * 2;
      const rr = 0.18 + rand() * 0.72;
      clots.push({
        a, r: rr,
        size: 12 + rand() * 18,
        washThreshold: 0.08 + (i / 24) * 0.78,
      });
    }

    // Light post-storm monsoon rain
    const rain = [];
    for (let i = 0; i < 92; i++) {
      rain.push({
        x: rand(),
        y: rand(),
        speed: 0.65 + rand() * 0.42,
        len: 15 + rand() * 18,
        alpha: 0.06 + rand() * 0.12,
      });
    }

    return {
      mode: 'intro', // 'intro' | 'playing' | 'rushing' | 'complete'
      time: 0,
      playElapsed: 0,
      pinRemoved: false,
      leverVal: 0.0, // 0 = up/armed, 1 = pulled fully down releasing the spillway!
      leverDrag: false,
      dragStartY: 0,
      dragStartVal: 0,
      hoverTarget: null, // 'pin' | 'lever' | null
      lastNotch: 0,
      rushProgress: 0, // 0..1 floodwater traveling down spillway & washing silt off!
      mechAngle: 0,
      shakeAmt: 0,
      completeShown: false,
      props: { torrent, clots, rain },
    };
  }

  function resetPhase10(s) {
    s.time = 0;
    s.playElapsed = 0;
    s.pinRemoved = false;
    s.leverVal = 0.0;
    s.leverDrag = false;
    s.hoverTarget = null;
    s.lastNotch = 0;
    s.rushProgress = 0;
    s.mechAngle = 0;
    s.shakeAmt = 0;
    s.completeShown = false;
  }

  function computeLayout(w, h) {
    const cx = w * 0.5;
    const isNarrow = w < 680;
    const upperDeckY = h * 0.25;
    const gateX = cx - (isNarrow ? 34 : 74);
    const leverX = cx + (isNarrow ? 76 : 152);
    const leverY = upperDeckY - 6;
    const leverLen = isNarrow ? 72 : 96;
    const pin = { x: leverX - 52, y: leverY + 18, r: 22 };
    const mechR = isNarrow ? MP.clamp(w * 0.21, 70, 94) : MP.clamp(Math.min(w, h) * 0.165, 96, 134);
    const mechY = h * 0.765;
    return { w, h, cx, isNarrow, upperDeckY, gateX, leverX, leverY, leverLen, pin, mechR, mechY };
  }

  function removePin(s, audio) {
    if (s.pinRemoved) return false;
    s.pinRemoved = true;
    audio.playBoltLock(0);
    return true;
  }

  function setLever(s, val, audio) {
    if (!s.pinRemoved) return;
    const next = MP.clamp(val, 0, 1);
    s.leverVal = next;
    const notch = Math.round(next * 5);
    if (notch !== s.lastNotch) {
      s.lastNotch = notch;
      audio.playHeavyCrank(0.75);
    }
    if (s.leverVal >= 0.98 && s.mode === 'playing') {
      s.leverVal = 1.0;
      s.mode = 'rushing';
      s.shakeAmt = 10;
      s.leverDrag = false;
      audio.playSpillwayBlast();
    }
  }

  function stepPhase10(s, dt, layout, audio, keysDown, onComplete) {
    s.time += dt;
    s.shakeAmt = Math.max(0, s.shakeAmt - dt * 12);

    if (s.mode === 'playing') {
      s.playElapsed += dt;
      audio.setRainIntensity(0.42, 2900);
      audio.setSluiceFlow(0.15);

      if (s.pinRemoved) {
        let dir = 0;
        if (keysDown.has('arrowdown') || keysDown.has('s') || keysDown.has('arrowright') || keysDown.has('d')) dir += 1;
        if (keysDown.has('arrowup') || keysDown.has('w') || keysDown.has('arrowleft') || keysDown.has('a')) dir -= 1;
        if (dir !== 0) {
          setLever(s, s.leverVal + dir * 0.92 * dt, audio);
        }
      }
    } else if (s.mode === 'rushing') {
      s.rushProgress = MP.clamp(s.rushProgress + dt * 0.24, 0, 1);
      s.mechAngle += dt * (0.25 + s.rushProgress * 1.45);
      audio.setSluiceFlow(MP.lerp(0.95, 0.35, s.rushProgress));

      // Keep scrolling torrent flowing down the spillway!
      s.props.torrent.forEach((p) => {
        p.t = (p.t + dt * p.speed * (1.2 + (1 - s.rushProgress) * 0.8)) % 1;
      });

      if (s.rushProgress >= 1.0 && !s.completeShown) {
        s.completeShown = true;
        s.mode = 'complete';
        audio.playHunterChime();
        audio.setRainIntensity(0.24, 2200);
        if (onComplete) onComplete();
      }
    } else if (s.mode === 'complete') {
      s.mechAngle += dt * 0.55;
      s.props.torrent.forEach((p) => {
        p.t = (p.t + dt * p.speed * 0.55) % 1;
      });
    }
  }

  function drawSpillwayBackdrop(ctx, s, layout) {
    const { w, h, cx, upperDeckY, gateX, mechY, mechR } = layout;
    const t = s.time;
    const rushing = s.mode === 'rushing' || s.mode === 'complete';

    // Moody twilight monsoon canyon backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#0e1d26');
    bg.addColorStop(0.32, '#182b33');
    bg.addColorStop(0.7, '#142426');
    bg.addColorStop(1, '#091416');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Upper stone gallery holding the Main Sluice Gate & Emergency Lever
    const gal = ctx.createLinearGradient(0, 0, 0, upperDeckY + 26);
    gal.addColorStop(0, '#2a3538');
    gal.addColorStop(1, '#1a2326');
    ctx.fillStyle = gal;
    ctx.fillRect(0, 0, w, upperDeckY + 22);

    // Foaming reservoir crest peeking behind the upper iron-bound main sluice gate
    const gateW = layout.isNarrow ? 94 : 156;
    const gateH = upperDeckY - 12;
    ctx.fillStyle = '#0e1b22';
    ctx.fillRect(gateX - gateW * 0.5 - 8, 12, gateW + 16, gateH + 14);

    // Dark cedar & iron gate lifting open when emergency lever is pulled!
    ctx.save();
    ctx.beginPath();
    ctx.rect(gateX - gateW * 0.5, 16, gateW, gateH + 6);
    ctx.clip();
    const resGrad = ctx.createLinearGradient(0, 16, 0, upperDeckY + 22);
    resGrad.addColorStop(0, s.mode === 'complete' ? '#2c6c82' : '#4a4330');
    resGrad.addColorStop(1, s.mode === 'complete' ? '#70c8e2' : '#6e5a38');
    ctx.fillStyle = resGrad;
    ctx.fillRect(gateX - gateW * 0.5, 16, gateW, gateH + 6);

    const doorLift = (s.mode === 'playing' ? s.leverVal * 0.25 : (rushing ? 0.92 : 0)) * gateH;
    const dy = 16 - doorLift;
    ctx.fillStyle = '#3d2c20';
    ctx.fillRect(gateX - gateW * 0.5, dy, gateW, gateH + 6);
    ctx.fillStyle = '#1f2528';
    ctx.fillRect(gateX - gateW * 0.5, dy + 22, gateW, 6);
    ctx.fillRect(gateX - gateW * 0.5, dy + 54, gateW, 6);
    ctx.restore();

    // -------------------------------------------------------------
    // Steep angled stone SPILLWAY CHUTE connecting gate → sunken mechanism!
    // -------------------------------------------------------------
    const chuteTopY = upperDeckY + 18;
    const chuteBotY = mechY + 24;
    const topHalf = gateW * 0.46;
    const botHalf = mechR * 1.18;

    ctx.fillStyle = '#1c2628';
    ctx.beginPath();
    ctx.moveTo(gateX - topHalf - 16, chuteTopY);
    ctx.lineTo(gateX + topHalf + 16, chuteTopY);
    ctx.lineTo(cx + botHalf + 26, chuteBotY);
    ctx.lineTo(cx - botHalf - 26, chuteBotY);
    ctx.closePath();
    ctx.fill();

    // Inner wet spillway stone bed
    const bed = ctx.createLinearGradient(0, chuteTopY, 0, chuteBotY);
    bed.addColorStop(0, '#2c3638');
    bed.addColorStop(1, '#182424');
    ctx.fillStyle = bed;
    ctx.beginPath();
    ctx.moveTo(gateX - topHalf, chuteTopY);
    ctx.lineTo(gateX + topHalf, chuteTopY);
    ctx.lineTo(cx + botHalf, chuteBotY);
    ctx.lineTo(cx - botHalf, chuteBotY);
    ctx.closePath();
    ctx.fill();

    // Rushing MUDDY-TO-CLEAR floodwater torrent plunging down the spillway!
    if (rushing) {
      const reach = s.mode === 'complete' ? 1 : MP.clamp(s.rushProgress * 2.2, 0, 1);
      const curY = MP.lerp(chuteTopY, chuteBotY, reach);
      const curHalf = MP.lerp(topHalf, botHalf, reach);
      const curX = MP.lerp(gateX, cx, reach);
      const clean = MP.clamp((s.rushProgress - 0.35) / 0.65, 0, 1);

      const flowGrad = ctx.createLinearGradient(0, chuteTopY, 0, curY);
      flowGrad.addColorStop(0, `rgba(${Math.round(MP.lerp(110, 88, clean))}, ${Math.round(MP.lerp(90, 198, clean))}, ${Math.round(MP.lerp(56, 224, clean))}, 0.85)`);
      flowGrad.addColorStop(1, `rgba(${Math.round(MP.lerp(156, 178, clean))}, ${Math.round(MP.lerp(132, 240, clean))}, ${Math.round(MP.lerp(86, 255, clean))}, 0.68)`);
      ctx.fillStyle = flowGrad;
      ctx.beginPath();
      ctx.moveTo(gateX - topHalf, chuteTopY);
      ctx.lineTo(gateX + topHalf, chuteTopY);
      ctx.lineTo(curX + curHalf, curY);
      ctx.lineTo(curX - curHalf, curY);
      ctx.closePath();
      ctx.fill();

      // Animated tumbling mud/foam ribbons streaking down the spillway!
      ctx.lineCap = 'round';
      s.props.torrent.forEach((p) => {
        if (p.t > reach) return;
        const px = MP.lerp(gateX, cx, p.t) + p.lane * MP.lerp(topHalf, botHalf, p.t);
        const py = MP.lerp(chuteTopY, chuteBotY, p.t);
        ctx.strokeStyle = p.kind === 'foam'
          ? `rgba(232, 248, 255, ${0.55 + clean * 0.25})`
          : `rgba(88, 68, 38, ${0.55 * (1 - clean)})`;
        ctx.lineWidth = p.kind === 'foam' ? 2.4 : 3.2;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + (cx - gateX) * 0.04, py + p.len);
        ctx.stroke();
      });

      // Dramatic spray cloud erupting where the spillway blasts the lower mechanism!
      if (s.rushProgress > 0.28 && s.mode === 'rushing') {
        const spR = mechR * (0.9 + Math.sin(t * 14) * 0.14);
        const sg = ctx.createRadialGradient(cx, mechY - mechR * 0.3, 8, cx, mechY, spR * 1.4);
        sg.addColorStop(0, `rgba(232, 248, 255, ${0.52 * (1 - clean * 0.4)})`);
        sg.addColorStop(1, 'rgba(130, 198, 218, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(cx, mechY - mechR * 0.15, spR * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Two warm brass spillway torches flanking the upper edge
    [gateX - gateW * 0.65, gateX + gateW * 0.65].forEach((tx, i) => {
      const flick = 0.92 + 0.08 * Math.sin(t * 9 + i * 2);
      const tg = ctx.createRadialGradient(tx, upperDeckY - 6, 2, tx, upperDeckY - 6, 56 * flick);
      tg.addColorStop(0, 'rgba(255, 218, 138, 0.72)');
      tg.addColorStop(1, 'rgba(200, 120, 42, 0)');
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.arc(tx, upperDeckY - 6, 56 * flick, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff2c8';
      ctx.beginPath();
      ctx.arc(tx, upperDeckY - 6, 3.6, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawSubmergedMechanism(ctx, s, layout) {
    const { cx, mechY, mechR } = layout;
    const clean = s.mode === 'complete' ? 1 : MP.clamp((s.rushProgress - 0.15) / 0.85, 0, 1);

    ctx.save();
    ctx.translate(cx, mechY);

    // Sunken basin ring surrounding the ancient bronze mechanism
    ctx.fillStyle = '#0e1d22';
    ctx.beginPath();
    ctx.arc(0, 0, mechR * 1.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = clean > 0.7 ? 'rgba(176, 244, 255, 0.68)' : 'rgba(116, 138, 122, 0.42)';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Rotating gleaming ancient bronze Planisphere gear mechanism
    ctx.save();
    ctx.rotate(s.mechAngle);
    const teeth = 18;
    ctx.fillStyle = clean > 0.6 ? '#d4a657' : '#8a6830';
    ctx.strokeStyle = clean > 0.7 ? '#dff8ff' : '#3d2a10';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let i = 0; i < teeth * 2; i++) {
      const a = (i * Math.PI) / teeth;
      const rr = i % 2 === 0 ? mechR : mechR * 0.88;
      if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
      else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner recessed starlight wheel hub
    ctx.fillStyle = clean > 0.5 ? '#164a5e' : '#242922';
    ctx.beginPath();
    ctx.arc(0, 0, mechR * 0.72, 0, Math.PI * 2);
    ctx.fill();

    // Engraved starlight spokes waking cyan as mud washes off!
    ctx.strokeStyle = clean > 0.45 ? `rgba(176, 244, 255, ${0.4 + clean * 0.6})` : 'rgba(212, 166, 87, 0.35)';
    ctx.lineWidth = 2.6;
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * mechR * 0.7, Math.sin(a) * mechR * 0.7);
      ctx.stroke();
    }

    // Mud & silt clots crusted over the mechanism — visibly washed away one by one!
    s.props.clots.forEach((c) => {
      if (s.rushProgress >= c.washThreshold || s.mode === 'complete') return;
      const mx = Math.cos(c.a) * mechR * c.r;
      const my = Math.sin(c.a) * mechR * c.r;
      ctx.fillStyle = 'rgba(72, 58, 34, 0.88)';
      ctx.beginPath();
      ctx.arc(mx, my, c.size, 0, Math.PI * 2);
      ctx.fill();
    });

    // Bright cyan-gold central jewel unveiled once clean!
    ctx.fillStyle = clean > 0.65 ? '#e4fbff' : '#4a4332';
    ctx.beginPath();
    ctx.arc(0, 0, mechR * 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.font = '600 10px "Cinzel", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = clean > 0.8 ? '#ccf6ff' : '#d6c29a';
    ctx.fillText(clean > 0.9 ? 'MECHANISM RESTORED' : `SILT CLEARED · ${Math.round(clean * 100)}%`, 0, mechR * 1.32);

    ctx.restore();
  }

  function drawUpperEmergencyLever(ctx, s, layout) {
    const { leverX, leverY, leverLen, pin } = layout;

    // 1. Clickable crimson/bronze Safety Pin locking the emergency lever
    const pinHover = s.hoverTarget === 'pin';
    if (!s.pinRemoved) {
      ctx.save();
      ctx.fillStyle = pinHover ? '#ff9d72' : '#c6543a';
      ctx.strokeStyle = pinHover ? '#fff2cc' : '#f2cf84';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(pin.x, pin.y, pin.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.font = '600 8.5px "Inter", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fff8ee';
      ctx.fillText('PIN', pin.x, pin.y - 3);
      ctx.font = '400 7.5px "Inter", system-ui, sans-serif';
      ctx.fillText('1', pin.x, pin.y + 6);
      ctx.restore();
    }

    // 2. Heavy crimson-and-bronze UPPER EMERGENCY LEVER!
    ctx.save();
    ctx.translate(leverX, leverY);

    // Quadrant base housing
    ctx.fillStyle = '#362a1c';
    ctx.strokeStyle = s.pinRemoved ? '#ffbe94' : 'rgba(212, 166, 87, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Beam sweeps from upright (-68°) all the way down (+68°) to trigger the spillway!
    const ang = MP.lerp(-1.18, 1.18, s.leverVal);
    ctx.save();
    ctx.rotate(ang);
    ctx.fillStyle = '#c89b4b';
    ctx.strokeStyle = s.hoverTarget === 'lever' || s.leverDrag ? '#fff4d4' : '#2e1e0a';
    ctx.lineWidth = 2;
    ctx.fillRect(0, -8, leverLen, 16);
    ctx.strokeRect(0, -8, leverLen, 16);

    // Bold crimson emergency handle knob
    ctx.fillStyle = s.pinRemoved ? '#e0583c' : '#6e4238';
    ctx.strokeStyle = '#ffd8a8';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(leverLen, 0, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.font = '600 9.5px "Inter", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = s.pinRemoved ? '#ffe2b8' : 'rgba(232, 212, 186, 0.65)';
    ctx.fillText(s.pinRemoved ? (s.leverVal >= 0.98 ? 'RELEASED!' : 'PULL DOWN') : 'REMOVE PIN 1', 0, -44);

    ctx.restore();
  }

  function renderPhase10(ctx, s, layout) {
    ctx.save();
    if (s.shakeAmt > 0.2) {
      ctx.translate((Math.random() - 0.5) * s.shakeAmt, (Math.random() - 0.5) * s.shakeAmt);
    }
    drawSpillwayBackdrop(ctx, s, layout);
    drawSubmergedMechanism(ctx, s, layout);
    drawUpperEmergencyLever(ctx, s, layout);

    // Soft rain streaks
    ctx.lineWidth = 1;
    s.props.rain.forEach((d) => {
      const px = ((d.x + s.time * d.speed * 0.2) % 1.15 - 0.075) * layout.w;
      const py = ((d.y + s.time * d.speed) % 1.15 - 0.075) * layout.h;
      ctx.strokeStyle = `rgba(200, 232, 248, ${d.alpha})`;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + d.len * 0.2, py + d.len);
      ctx.stroke();
    });
    ctx.restore();
  }

  function hitTest(s, layout, x, y) {
    if (!s.pinRemoved && Math.hypot(x - layout.pin.x, y - layout.pin.y) <= layout.pin.r + 12) return 'pin';
    if (Math.hypot(x - layout.leverX, y - layout.leverY) <= layout.leverLen + 36) return 'lever';
    return null;
  }

  MP.Phase10 = {
    createState: createPhase10State,
    reset: resetPhase10,
    computeLayout,
    removePin,
    setLever,
    step: stepPhase10,
    render: renderPhase10,
    hitTest,
  };
})(window);
