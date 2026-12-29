(function (global) {
  const MP = (global.MP = global.MP || {});

  // Clean engraved astrolabe degree numerals around the outer azimuth ring
  const DEGREE_LABELS = [
    '', '15°', '30°', '45°', '60°', '75°', '90°', '105°',
    '120°', '135°', '150°', '165°', '180°', '195°', '210°', '225°',
    '240°', '255°', '270°', '285°', '300°', '315°', '330°', '345°',
  ];

  // Draw a beveled metallic ring band with directional twilight + lantern specular sheen
  function drawBrassAnnulus(ctx, cx, cy, rOuter, rInner, angleOffset, highlight, locked) {
    ctx.save();
    ctx.translate(cx, cy);

    // Base radial brass gradient
    const baseGrad = ctx.createRadialGradient(
      -rOuter * 0.25, rOuter * 0.28, rInner * 0.6,
      0, 0, rOuter * 1.05
    );
    if (locked) {
      baseGrad.addColorStop(0, '#c89b4a');
      baseGrad.addColorStop(0.5, '#e8c474');
      baseGrad.addColorStop(0.85, '#9d7230');
      baseGrad.addColorStop(1, '#5d4119');
    } else {
      baseGrad.addColorStop(0, '#6a4c20');
      baseGrad.addColorStop(0.32, '#aa7e38');
      baseGrad.addColorStop(0.68, '#d4a657');
      baseGrad.addColorStop(0.9, '#8b6327');
      baseGrad.addColorStop(1, '#4b3415');
    }

    ctx.beginPath();
    ctx.arc(0, 0, rOuter, 0, Math.PI * 2);
    ctx.arc(0, 0, rInner, 0, Math.PI * 2, true);
    ctx.fillStyle = baseGrad;
    ctx.fill();

    // Directional anisotropic brushed-brass sheen (fixed world lighting: warm SW lantern, cool N twilight)
    const sheenGrad = ctx.createLinearGradient(-rOuter, rOuter, rOuter, -rOuter);
    sheenGrad.addColorStop(0, 'rgba(255, 212, 132, 0.36)');   // warm lantern catchlight SW
    sheenGrad.addColorStop(0.28, 'rgba(255, 232, 178, 0.08)');
    sheenGrad.addColorStop(0.52, 'rgba(18, 28, 34, 0.24)');    // shadow valley
    sheenGrad.addColorStop(0.8, 'rgba(190, 228, 244, 0.16)');  // cool moonlight NE
    sheenGrad.addColorStop(1, 'rgba(218, 244, 255, 0.28)');

    ctx.beginPath();
    ctx.arc(0, 0, rOuter, 0, Math.PI * 2);
    ctx.arc(0, 0, rInner, 0, Math.PI * 2, true);
    ctx.fillStyle = sheenGrad;
    ctx.fill();

    // Fine concentric lathe-turning grooves rotating slightly with ring
    ctx.save();
    ctx.rotate(angleOffset * 0.2);
    ctx.lineWidth = 0.7;
    const steps = 4;
    for (let i = 1; i < steps; i++) {
      const rr = rInner + ((rOuter - rInner) * i) / steps;
      ctx.beginPath();
      ctx.arc(0, 0, rr, 0, Math.PI * 2);
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(255, 236, 190, 0.11)' : 'rgba(34, 22, 8, 0.24)';
      ctx.stroke();
    }
    ctx.restore();

    // Outer & inner bevel strokes
    ctx.beginPath();
    ctx.arc(0, 0, rOuter - 0.8, 0, Math.PI * 2);
    ctx.strokeStyle = highlight > 0.05
      ? `rgba(255, 238, 188, ${0.42 + highlight * 0.5})`
      : 'rgba(255, 232, 176, 0.38)';
    ctx.lineWidth = highlight > 0.05 ? 2.2 : 1.4;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, rInner + 0.8, 0, Math.PI * 2);
    ctx.strokeStyle = locked
      ? 'rgba(215, 245, 255, 0.65)'
      : 'rgba(42, 26, 8, 0.65)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.restore();
  }

  function drawStarShape(ctx, x, y, outerR, innerR, points) {
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i * Math.PI) / points - Math.PI / 2;
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function drawPlanisphere(ctx, state, layout) {
    const { cx, cy, R } = layout;
    const W = MP.WHEEL;
    const fieldR = R * W.starFieldRadius;
    const t = state.time;

    const outerErr = Math.abs(MP.normalizeAngle(state.outerAngle));
    const innerErr = Math.abs(MP.normalizeAngle(state.innerAngle));
    const outerProx = MP.clamp(1 - outerErr / (Math.PI * 0.25), 0, 1);
    const innerProx = MP.clamp(1 - innerErr / (Math.PI * 0.22), 0, 1);

    // -------------------------------------------------------------
    // 1. Submerged granite plinth & fixed outer degree bezel
    // -------------------------------------------------------------
    ctx.save();
    ctx.translate(cx, cy);

    // Water halo / ambient occlusion shadow around the plinth
    const plinthShadow = ctx.createRadialGradient(0, 4, R * 0.96, 0, 6, R * 1.24);
    plinthShadow.addColorStop(0, 'rgba(3, 10, 14, 0.72)');
    plinthShadow.addColorStop(0.55, 'rgba(6, 18, 24, 0.28)');
    plinthShadow.addColorStop(1, 'rgba(6, 18, 24, 0)');
    ctx.fillStyle = plinthShadow;
    ctx.beginPath();
    ctx.arc(0, 4, R * 1.24, 0, Math.PI * 2);
    ctx.fill();

    // Carved dark stone outer collar (stationary frame anchored to terrace)
    const collarOuter = R * 1.095;
    const stoneGrad = ctx.createRadialGradient(-R * 0.3, R * 0.3, R * 0.95, 0, 0, collarOuter);
    stoneGrad.addColorStop(0, '#445256');
    stoneGrad.addColorStop(0.55, '#2b3539');
    stoneGrad.addColorStop(1, '#182124');
    ctx.beginPath();
    ctx.arc(0, 0, collarOuter, 0, Math.PI * 2);
    ctx.arc(0, 0, R * 0.995, 0, Math.PI * 2, true);
    ctx.fillStyle = stoneGrad;
    ctx.fill();

    // Subtle rain-wet rim highlight on stone collar
    ctx.beginPath();
    ctx.arc(0, 0, collarOuter - 1, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(154, 194, 206, 0.24)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Four cardinal stone mounting lugs (N, E, S, W)
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle = i === 0 ? '#3f4f53' : '#2a3539';
      ctx.strokeStyle = i === 0
        ? (state.innerLocked ? 'rgba(205, 244, 255, 0.9)' : 'rgba(232, 190, 108, 0.55)')
        : 'rgba(130, 160, 168, 0.24)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-R * 0.068, -R * 1.01);
      ctx.lineTo(R * 0.068, -R * 1.01);
      ctx.lineTo(R * 0.052, -R * 1.135);
      ctx.lineTo(-R * 0.052, -R * 1.135);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // North sluice alignment notch & jewel at top of plinth
      if (i === 0) {
        const notchGlow = state.innerLocked ? 1 : (0.35 + innerProx * 0.45 + state.hintPulse * 0.6);
        ctx.fillStyle = state.innerLocked
          ? '#c7f2ff'
          : `rgba(246, 204, 118, ${0.55 + notchGlow * 0.45})`;
        ctx.beginPath();
        ctx.moveTo(0, -R * 1.018);
        ctx.lineTo(-R * 0.03, -R * 1.095);
        ctx.lineTo(R * 0.03, -R * 1.095);
        ctx.closePath();
        ctx.fill();

        if (notchGlow > 0.5) {
          ctx.shadowColor = state.innerLocked ? '#9ee9ff' : '#f2c36b';
          ctx.shadowBlur = 12 * notchGlow;
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      }
      ctx.restore();
    }

    ctx.restore();

    // -------------------------------------------------------------
    // 2. Open Sky-Reflection Water Basin inside the wheel
    // -------------------------------------------------------------
    ctx.save();
    ctx.translate(cx, cy);
    ctx.beginPath();
    ctx.arc(0, 0, fieldR + 2, 0, Math.PI * 2);
    ctx.clip();

    // Deep glossy sky reflection inside the planisphere window
    const poolGrad = ctx.createRadialGradient(-R * 0.14, -R * 0.16, R * 0.05, 0, 0, fieldR * 1.12);
    poolGrad.addColorStop(0, '#183745');
    poolGrad.addColorStop(0.55, '#102631');
    poolGrad.addColorStop(1, '#091820');
    ctx.fillStyle = poolGrad;
    ctx.fillRect(-fieldR - 4, -fieldR - 4, (fieldR + 4) * 2, (fieldR + 4) * 2);

    // Subtle polar concentric celestial altitude rings etched in water glass
    ctx.strokeStyle = `rgba(175, 224, 238, ${0.09 + state.hintPulse * 0.18})`;
    ctx.lineWidth = 1;
    [0.34, 0.56, 0.78].forEach((rr) => {
      ctx.beginPath();
      ctx.arc(0, 0, R * rr, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Subtle fixed north-south meridian hairline toward the sluice
    ctx.save();
    ctx.setLineDash([4, 6]);
    ctx.strokeStyle = `rgba(195, 236, 250, ${0.14 + (state.innerLocked ? 0.55 : innerProx * 0.25) + state.hintPulse * 0.35})`;
    ctx.lineWidth = state.innerLocked ? 1.8 : 1.1;
    ctx.beginPath();
    ctx.moveTo(0, -fieldR);
    ctx.lineTo(0, fieldR);
    ctx.stroke();
    ctx.restore();

    // Faint reflected background stars inside the wheel window
    for (let i = 0; i < state.innerFieldStars.length; i++) {
      const st = state.innerFieldStars[i];
      const twinkle = 0.55 + 0.45 * Math.sin(t * st.speed + st.phase);
      ctx.fillStyle = `rgba(210, 236, 248, ${st.alpha * twinkle})`;
      ctx.beginPath();
      ctx.arc(st.x * fieldR, st.y * fieldR, st.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Soft ripples passing across the inner pool from rain
    for (let i = 0; i < state.ripples.length; i++) {
      const rp = state.ripples[i];
      const dx = rp.x - cx;
      const dy = rp.y - cy;
      if (dx * dx + dy * dy < (fieldR + rp.maxR) * (fieldR + rp.maxR)) {
        const life = rp.age / rp.life;
        const alpha = (1 - life) * (1 - life) * 0.22;
        ctx.strokeStyle = `rgba(186, 228, 240, ${alpha})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(dx, dy, rp.r, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Optional hint ghost constellation lines when player presses Hint or idles softly
    if (state.hintPulse > 0.02 || state.outerLocked) {
      const lineAlpha = state.outerLocked
        ? 0.65 + 0.25 * Math.sin(t * 2.6)
        : state.hintPulse * 0.55;
      ctx.save();
      ctx.strokeStyle = state.outerLocked
        ? `rgba(248, 220, 148, ${lineAlpha})`
        : `rgba(176, 234, 255, ${lineAlpha})`;
      ctx.lineWidth = state.outerLocked ? 2.2 : 1.5;
      if (state.outerLocked) {
        ctx.shadowColor = '#f4cb78';
        ctx.shadowBlur = 14;
      } else {
        ctx.setLineDash([5, 5]);
      }
      MP.URSA_EDGES.forEach(([a, b]) => {
        const sa = MP.URSA_STARS[a];
        const sb = MP.URSA_STARS[b];
        ctx.beginPath();
        ctx.moveTo(sa.x * fieldR, sa.y * fieldR);
        ctx.lineTo(sb.x * fieldR, sb.y * fieldR);
        ctx.stroke();
      });
      ctx.restore();
    }

    // The 7 TARGET Ursa Major star reflections shimmering in the paddy water
    MP.URSA_STARS.forEach((s, idx) => {
      const sx = s.x * fieldR;
      const sy = s.y * fieldR;
      // Gentle water-shimmer drift (tiny sub-pixel shimmer from rain)
      const shimmer = 1 + 0.14 * Math.sin(t * (2.2 + idx * 0.37) + idx * 1.9);
      const lockedGlow = state.outerLocked ? 1.0 : outerProx * 0.7;
      const haloR = (s.size * 4.2 + lockedGlow * 9 + state.hintPulse * 6) * shimmer;

      const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, haloR);
      sg.addColorStop(0, state.outerLocked ? 'rgba(255, 248, 222, 0.98)' : 'rgba(225, 248, 255, 0.95)');
      sg.addColorStop(0.28, state.outerLocked ? 'rgba(248, 214, 134, 0.58)' : 'rgba(155, 224, 248, 0.48)');
      sg.addColorStop(1, 'rgba(120, 200, 232, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(sx, sy, haloR, 0, Math.PI * 2);
      ctx.fill();

      // Tiny cross diffraction spikes for bright Saptarishi stars
      const spikeLen = (s.size * 1.85 + lockedGlow * 4.5) * shimmer;
      ctx.strokeStyle = state.outerLocked
        ? 'rgba(255, 244, 210, 0.85)'
        : 'rgba(218, 245, 255, 0.65)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(sx - spikeLen, sy);
      ctx.lineTo(sx + spikeLen, sy);
      ctx.moveTo(sx, sy - spikeLen);
      ctx.lineTo(sx, sy + spikeLen);
      ctx.stroke();

      // Crisp star core
      ctx.fillStyle = s.tint;
      ctx.beginPath();
      ctx.arc(sx, sy, s.size * 0.68, 0, Math.PI * 2);
      ctx.fill();

      // Tiny target ring pulse during hint so player immediately understands matching
      if (!state.outerLocked && state.hintPulse > 0.04) {
        ctx.strokeStyle = `rgba(182, 238, 255, ${state.hintPulse * 0.7})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(sx, sy, 10 + 4 * Math.sin(t * 4 + idx), 0, Math.PI * 2);
        ctx.stroke();
      }
    });

    // Companion star Alcor (Arundhati) beside Mizar
    {
      const al = MP.ALCOR;
      const ax = al.x * fieldR;
      const ay = al.y * fieldR;
      const tw = 0.6 + 0.4 * Math.sin(t * 3.1 + 1.2);
      ctx.fillStyle = `rgba(218, 240, 255, ${0.75 * tw})`;
      ctx.beginPath();
      ctx.arc(ax, ay, al.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle pointer ray from Merak → Dubhe → Polaris when outer ring is aligned or hinted
    if (state.outerLocked || state.hintPulse > 0.15) {
      const m = MP.URSA_STARS[1];
      const d = MP.URSA_STARS[0];
      const alpha = state.outerLocked ? 0.52 : state.hintPulse * 0.36;
      ctx.save();
      ctx.setLineDash([4, 5]);
      ctx.strokeStyle = `rgba(210, 246, 255, ${alpha})`;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(m.x * fieldR, m.y * fieldR);
      ctx.lineTo(0, 0);
      ctx.stroke();
      ctx.restore();
    }

    // Delicate inner shadow cast by the outer brass wheel bezel onto the water
    const rimShade = ctx.createRadialGradient(0, 0, fieldR * 0.86, 0, 0, fieldR + 2);
    rimShade.addColorStop(0, 'rgba(0, 0, 0, 0)');
    rimShade.addColorStop(1, 'rgba(4, 10, 14, 0.65)');
    ctx.fillStyle = rimShade;
    ctx.fillRect(-fieldR - 4, -fieldR - 4, (fieldR + 4) * 2, (fieldR + 4) * 2);

    ctx.restore();

    // -------------------------------------------------------------
    // 3. ROTATING OUTER BRASS STAR WHEEL (Ursa Major Rete)
    // -------------------------------------------------------------
    const outerHighlight =
      (state.hoverRing === 'outer' ? 0.55 : 0) +
      (state.dragRing === 'outer' ? 0.95 : 0) +
      (state.activeRing === 'outer' && !state.outerLocked ? 0.25 : 0);

    drawBrassAnnulus(
      ctx, cx, cy,
      R * W.outerRim,
      R * W.outerTrackInner,
      state.outerAngle,
      outerHighlight,
      state.outerLocked
    );

    // Rotating engraved markings + pierced Ursa Major brass rete lattice
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(state.outerAngle);

    // Engraved degree ticks around the outer azimuth band (every 5°, 15°, 45°)
    for (let deg = 0; deg < 360; deg += 5) {
      const a = (deg * Math.PI) / 180;
      const isMajor = deg % 45 === 0;
      const isMed = deg % 15 === 0;
      const r0 = R * (isMajor ? 0.805 : isMed ? 0.825 : 0.855);
      const r1 = R * (isMajor ? 0.975 : isMed ? 0.96 : 0.935);
      ctx.beginPath();
      ctx.moveTo(Math.sin(a) * r0, -Math.cos(a) * r0);
      ctx.lineTo(Math.sin(a) * r1, -Math.cos(a) * r1);
      ctx.strokeStyle = deg === 0
        ? (state.outerLocked ? '#e7f8ff' : '#fff0c0')
        : isMajor
          ? 'rgba(56, 36, 12, 0.78)'
          : 'rgba(64, 42, 16, 0.45)';
      ctx.lineWidth = deg === 0 ? 2.6 : isMajor ? 1.8 : 0.95;
      ctx.stroke();

      // Tiny bright highlight beside north tick so zero index on outer wheel reads cleanly
      if (deg === 0) {
        ctx.fillStyle = state.outerLocked ? '#c4f1ff' : '#ffebb0';
        ctx.beginPath();
        ctx.arc(0, -R * 0.892, R * 0.022, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Subtle engraved degree numerals every 15° (skipping 0°/45°/90° cardinal indices)
    ctx.font = `500 ${Math.max(8, R * 0.044)}px "Cinzel", Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(42, 26, 8, 0.72)';
    for (let i = 0; i < 24; i++) {
      if (i % 3 === 0) continue; // keep major notches crisp
      const a = (i * 15 * Math.PI) / 180;
      ctx.save();
      ctx.rotate(a);
      ctx.translate(0, -R * 0.892);
      ctx.fillText(DEGREE_LABELS[i], 0, 0);
      ctx.restore();
    }

    // Small raised brass grip studs on outer rim (4 pairs, tactile clue!)
    for (let i = 0; i < 8; i++) {
      const a = ((i * 45 + 22.5) * Math.PI) / 180;
      const sx = Math.sin(a) * R * 0.985;
      const sy = -Math.cos(a) * R * 0.985;
      ctx.fillStyle = state.outerLocked ? '#f2d99a' : '#d2a14f';
      ctx.strokeStyle = 'rgba(48, 30, 10, 0.8)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(sx, sy, R * 0.021, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Delicate pierced brass structural struts tying outer ring to the Ursa rete frame
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const bridgeColor = state.outerLocked
      ? '#f0d084'
      : (outerProx > 0.6 ? '#e0b868' : '#b7893e');

    // Radial rim tethers connecting Merak(1), Phecda(2), and Alkaid(6) to the outer brass wheel
    [MP.URSA_STARS[1], MP.URSA_STARS[2], MP.URSA_STARS[6]].forEach((s) => {
      const a = s.angle;
      ctx.beginPath();
      ctx.moveTo(Math.sin(a) * R * W.outerTrackInner, -Math.cos(a) * R * W.outerTrackInner);
      ctx.lineTo(s.x * fieldR, s.y * fieldR);
      ctx.strokeStyle = 'rgba(42, 26, 8, 0.45)';
      ctx.lineWidth = 5.4;
      ctx.stroke();
      ctx.strokeStyle = bridgeColor;
      ctx.lineWidth = 2.8;
      ctx.stroke();
    });

    // Brass rete constellation arms linking the 7 star aperture sockets
    MP.URSA_EDGES.forEach(([a, b]) => {
      const sa = MP.URSA_STARS[a];
      const sb = MP.URSA_STARS[b];
      ctx.beginPath();
      ctx.moveTo(sa.x * fieldR, sa.y * fieldR);
      ctx.lineTo(sb.x * fieldR, sb.y * fieldR);
      ctx.strokeStyle = 'rgba(30, 18, 6, 0.55)';
      ctx.lineWidth = 6.4;
      ctx.stroke();
      ctx.strokeStyle = bridgeColor;
      ctx.lineWidth = 3.4;
      ctx.stroke();
      ctx.strokeStyle = state.outerLocked
        ? 'rgba(255, 246, 212, 0.85)'
        : 'rgba(255, 232, 178, 0.4)';
      ctx.lineWidth = 1.0;
      ctx.stroke();
    });

    // The 7 open pierced brass star aperture sockets (must glide over the 7 reflected stars!)
    MP.URSA_STARS.forEach((s, idx) => {
      const sx = s.x * fieldR;
      const sy = s.y * fieldR;
      const sockR = Math.max(6.8, R * 0.044);

      // Compute world distance from socket to its target star reflection
      const cosA = Math.cos(state.outerAngle);
      const sinA = Math.sin(state.outerAngle);
      const wx = sx * cosA - sy * sinA;
      const wy = sx * sinA + sy * cosA;
      const tx = sx;
      const ty = sy;
      const dist = Math.hypot(wx - tx, wy - ty);
      const matched = state.outerLocked || dist < sockR * 0.72;
      const warm = matched ? 1 : MP.clamp(1 - dist / (R * 0.24), 0, 1);

      // Outer shadow + brass bezel ring (open hole in middle so water star shines through!)
      ctx.beginPath();
      ctx.arc(sx, sy, sockR + 2.4, 0, Math.PI * 2);
      ctx.arc(sx, sy, sockR - 1.8, 0, Math.PI * 2, true);
      ctx.fillStyle = matched ? '#f6d88b' : '#b88a3f';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(sx, sy, sockR + 2.2, 0, Math.PI * 2);
      ctx.strokeStyle = matched
        ? 'rgba(255, 248, 218, 0.95)'
        : `rgba(255, 224, 152, ${0.3 + warm * 0.5})`;
      ctx.lineWidth = matched ? 2.0 : 1.1;
      ctx.stroke();

      // Tiny astrolabe crosshair ticks on each socket
      for (let k = 0; k < 4; k++) {
        const ka = (k * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(sx + Math.cos(ka) * (sockR - 3.6), sy + Math.sin(ka) * (sockR - 3.6));
        ctx.lineTo(sx + Math.cos(ka) * (sockR + 0.8), sy + Math.sin(ka) * (sockR + 0.8));
        ctx.strokeStyle = matched ? '#fff8df' : 'rgba(255, 228, 168, 0.5)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      if (matched) {
        const pulse = 0.85 + 0.15 * Math.sin(t * 3.8 + idx);
        const mg = ctx.createRadialGradient(sx, sy, 0, sx, sy, sockR * 2.1);
        mg.addColorStop(0, `rgba(255, 246, 206, ${0.42 * pulse})`);
        mg.addColorStop(0.55, `rgba(246, 208, 118, ${0.2 * pulse})`);
        mg.addColorStop(1, 'rgba(246, 208, 118, 0)');
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.arc(sx, sy, sockR * 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    ctx.restore();

    // -------------------------------------------------------------
    // 4. ROTATING INNER SIGHTLINE RING (Meridian Pointer Collar)
    // -------------------------------------------------------------
    const innerHighlight =
      (state.hoverRing === 'inner' ? 0.6 : 0) +
      (state.dragRing === 'inner' ? 0.95 : 0) +
      (state.activeRing === 'inner' && !state.innerLocked ? 0.3 : 0);

    drawBrassAnnulus(
      ctx, cx, cy,
      R * W.innerCollarOuter,
      R * W.innerCollarInner,
      state.innerAngle,
      innerHighlight,
      state.innerLocked
    );

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(state.innerAngle);

    // Fine compass ticks on inner collar
    for (let deg = 0; deg < 360; deg += 15) {
      const a = (deg * Math.PI) / 180;
      const isCard = deg % 90 === 0;
      const r0 = R * (isCard ? 0.228 : 0.252);
      const r1 = R * (isCard ? 0.312 : 0.296);
      ctx.beginPath();
      ctx.moveTo(Math.sin(a) * r0, -Math.cos(a) * r0);
      ctx.lineTo(Math.sin(a) * r1, -Math.cos(a) * r1);
      ctx.strokeStyle = deg === 0
        ? '#fff5cf'
        : isCard
          ? 'rgba(42, 26, 8, 0.8)'
          : 'rgba(54, 34, 12, 0.45)';
      ctx.lineWidth = deg === 0 ? 2.4 : isCard ? 1.5 : 0.9;
      ctx.stroke();
    }

    // Ornate Meridian Pointer Bridge extending north to the rim index & south counterweight
    const needleLen = R * 0.99;
    const tailLen = R * 0.62;

    // Shadow under pointer needle
    ctx.beginPath();
    ctx.moveTo(0, -needleLen + 2);
    ctx.lineTo(R * 0.032, -R * 0.315 + 2);
    ctx.lineTo(-R * 0.032, -R * 0.315 + 2);
    ctx.closePath();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.fill();

    // Main north-pointing brass spear / sighting needle
    const nGrad = ctx.createLinearGradient(-R * 0.03, 0, R * 0.03, 0);
    if (state.innerLocked) {
      nGrad.addColorStop(0, '#c8efff');
      nGrad.addColorStop(0.5, '#f6d88c');
      nGrad.addColorStop(1, '#9d712e');
    } else {
      nGrad.addColorStop(0, '#f0cc7e');
      nGrad.addColorStop(0.5, '#cf9e4e');
      nGrad.addColorStop(1, '#7a5520');
    }
    ctx.beginPath();
    ctx.moveTo(0, -needleLen);
    ctx.lineTo(R * 0.034, -R * 0.315);
    ctx.lineTo(0, -R * 0.38);
    ctx.lineTo(-R * 0.034, -R * 0.315);
    ctx.closePath();
    ctx.fillStyle = nGrad;
    ctx.fill();
    ctx.strokeStyle = state.innerLocked ? 'rgba(235, 250, 255, 0.95)' : 'rgba(54, 34, 12, 0.85)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Glowing sighting diamond near the pointer tip
    ctx.save();
    const tipGlow = state.innerLocked ? 1 : (0.3 + innerProx * 0.65);
    ctx.shadowColor = state.innerLocked ? '#b6f0ff' : '#f4c76f';
    ctx.shadowBlur = 10 + tipGlow * 10;
    ctx.fillStyle = state.innerLocked ? '#e6faff' : '#ffefbc';
    ctx.beginPath();
    ctx.moveTo(0, -needleLen * 0.93);
    ctx.lineTo(R * 0.02, -needleLen * 0.86);
    ctx.lineTo(0, -needleLen * 0.79);
    ctx.lineTo(-R * 0.02, -needleLen * 0.86);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // South crescent counterweight tail
    ctx.beginPath();
    ctx.moveTo(-R * 0.022, R * 0.31);
    ctx.lineTo(R * 0.022, R * 0.31);
    ctx.lineTo(R * 0.01, tailLen);
    ctx.lineTo(-R * 0.01, tailLen);
    ctx.closePath();
    ctx.fillStyle = '#9b7030';
    ctx.fill();
    ctx.strokeStyle = 'rgba(42, 26, 8, 0.75)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Small circular crescent eye on south counterweight
    ctx.beginPath();
    ctx.arc(0, tailLen, R * 0.032, 0, Math.PI * 2);
    ctx.fillStyle = '#c49448';
    ctx.fill();
    ctx.strokeStyle = 'rgba(46, 28, 10, 0.8)';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, tailLen, R * 0.016, 0, Math.PI * 2);
    ctx.fillStyle = '#122832';
    ctx.fill();

    // 4 small inner grab studs on collar
    for (let i = 0; i < 4; i++) {
      const a = ((i * 90 + 45) * Math.PI) / 180;
      ctx.fillStyle = state.innerLocked ? '#ffe7ac' : '#dcb262';
      ctx.strokeStyle = 'rgba(48, 30, 10, 0.75)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.arc(Math.sin(a) * R * 0.27, -Math.cos(a) * R * 0.27, R * 0.017, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();

    // -------------------------------------------------------------
    // 5. Central Polaris Pivot Jewel
    // -------------------------------------------------------------
    ctx.save();
    ctx.translate(cx, cy);
    const pivotR = R * W.pivotRadius;
    const bothLocked = state.outerLocked && state.innerLocked;
    const pulse = 0.82 + 0.18 * Math.sin(t * 2.8);

    // Outer resonance aura when aligned
    const glowR = pivotR * (bothLocked ? 3.8 : 2.1 + (outerProx + innerProx) * 0.5) * pulse;
    const pGlow = ctx.createRadialGradient(0, 0, pivotR * 0.2, 0, 0, glowR);
    pGlow.addColorStop(0, bothLocked ? 'rgba(235, 250, 255, 0.85)' : 'rgba(248, 224, 158, 0.45)');
    pGlow.addColorStop(0.45, bothLocked ? 'rgba(155, 228, 255, 0.38)' : 'rgba(218, 172, 86, 0.16)');
    pGlow.addColorStop(1, 'rgba(140, 210, 240, 0)');
    ctx.fillStyle = pGlow;
    ctx.beginPath();
    ctx.arc(0, 0, glowR, 0, Math.PI * 2);
    ctx.fill();

    // Brass bezel ring
    ctx.beginPath();
    ctx.arc(0, 0, pivotR + 3, 0, Math.PI * 2);
    ctx.fillStyle = '#c99b4c';
    ctx.fill();
    ctx.strokeStyle = 'rgba(42, 26, 8, 0.85)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Cabochon star-sapphire / Polaris moonstone center
    const jewelGrad = ctx.createRadialGradient(-pivotR * 0.28, -pivotR * 0.28, 1, 0, 0, pivotR);
    jewelGrad.addColorStop(0, '#ffffff');
    jewelGrad.addColorStop(0.45, bothLocked ? '#ccf4ff' : '#dceff7');
    jewelGrad.addColorStop(1, bothLocked ? '#4ea4c7' : '#2d6278');
    ctx.beginPath();
    ctx.arc(0, 0, pivotR, 0, Math.PI * 2);
    ctx.fillStyle = jewelGrad;
    ctx.fill();

    // Tiny engraved 4-point Polaris star glint inside jewel
    drawStarShape(ctx, 0, 0, pivotR * 0.72, pivotR * 0.2, 4);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.fill();

    ctx.restore();

    // -------------------------------------------------------------
    // 6. Subtle curved drag-affordance arcs on hover (or first moment)
    // -------------------------------------------------------------
    if (state.phase === 'playing') {
      const hintRing = state.hoverRing || (!state.hasDragged ? 'outer' : null);
      if (hintRing && !((hintRing === 'outer' && state.outerLocked) || (hintRing === 'inner' && state.innerLocked))) {
        const rr = hintRing === 'outer' ? R * 1.16 : R * 0.39;
        const alpha = state.hoverRing ? 0.46 : 0.2 + 0.12 * Math.sin(t * 2.5);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.strokeStyle = `rgba(246, 214, 144, ${alpha})`;
        ctx.lineWidth = 1.4;
        ctx.setLineDash([4, 6]);
        ctx.beginPath();
        ctx.arc(0, 0, rr, -Math.PI * 0.18, Math.PI * 0.18);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, rr, Math.PI * 0.82, Math.PI * 1.18);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  MP.drawPlanisphere = drawPlanisphere;
})(window);
