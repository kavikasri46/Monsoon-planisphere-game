(function (global) {
  const MP = (global.MP = global.MP || {});

  // Procedural Web Audio soundscape: soft monsoon rain, paddy droplet plinks,
  // tactile brass wheel detents, proximity resonance hum, singing-bowl locks,
  // and heavy sluice timber/stone opening + rushing floodwater.
  class MonsoonAudio {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.rainGain = null;
      this.rainLP = null;
      this.sluiceWaterGain = null;
      this.droneGain = null;
      this.droneOscA = null;
      this.droneOscB = null;
      this.portalGain = null;
      this.portalOsc = null;
      this.muted = false;
      this.ready = false;
      this.lastTickAt = 0;
      this.lastCrankAt = 0;
      this.lastDropAt = 0;
      this.lastWarnAt = 0;
      this.rainLevel = 0.28;
      this.noiseBuffer = null;
    }

    init() {
      if (this.ready) {
        if (this.ctx && this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        return;
      }
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      this.ctx = ctx;

      const master = ctx.createGain();
      master.gain.value = this.muted ? 0 : 0.72;
      master.connect(ctx.destination);
      this.master = master;

      // Create 3s pink-ish noise buffer for rain & rushing water
      const len = ctx.sampleRate * 3;
      const buf = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const data = buf.getChannelData(ch);
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < len; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520;
          b3 = 0.86650 * b3 + white * 0.3104856;
          b4 = 0.55000 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.0168980;
          data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
          b6 = white * 0.115926;
        }
      }
      this.noiseBuffer = buf;

      // Continuous light rain bed
      const rainSrc = ctx.createBufferSource();
      rainSrc.buffer = buf;
      rainSrc.loop = true;

      const rainHP = ctx.createBiquadFilter();
      rainHP.type = 'highpass';
      rainHP.frequency.value = 380;

      const rainLP = ctx.createBiquadFilter();
      rainLP.type = 'lowpass';
      rainLP.frequency.value = 2600;

      const rainGain = ctx.createGain();
      rainGain.gain.value = 0.001;
      rainGain.gain.linearRampToValueAtTime(this.rainLevel, ctx.currentTime + 1.8);

      rainSrc.connect(rainHP);
      rainHP.connect(rainLP);
      rainLP.connect(rainGain);
      rainGain.connect(master);
      rainSrc.start();
      this.rainGain = rainGain;
      this.rainLP = rainLP;

      // Sluice rushing water bed (silent until weir opens)
      const waterSrc = ctx.createBufferSource();
      waterSrc.buffer = buf;
      waterSrc.loop = true;

      const waterLP = ctx.createBiquadFilter();
      waterLP.type = 'bandpass';
      waterLP.frequency.value = 540;
      waterLP.Q.value = 0.55;

      const waterGain = ctx.createGain();
      waterGain.gain.value = 0.0001;

      waterSrc.connect(waterLP);
      waterLP.connect(waterGain);
      waterGain.connect(master);
      waterSrc.start();
      this.sluiceWaterGain = waterGain;

      // Subtle brass resonance drone that blooms as player gets close to alignment
      const droneGain = ctx.createGain();
      droneGain.gain.value = 0.0001;

      const droneLP = ctx.createBiquadFilter();
      droneLP.type = 'lowpass';
      droneLP.frequency.value = 680;

      const oscA = ctx.createOscillator();
      oscA.type = 'sine';
      oscA.frequency.value = 146.83; // D3

      const oscB = ctx.createOscillator();
      oscB.type = 'triangle';
      oscB.frequency.value = 220.0; // A3

      oscA.connect(droneLP);
      oscB.connect(droneLP);
      droneLP.connect(droneGain);
      droneGain.connect(master);
      oscA.start();
      oscB.start();

      this.droneGain = droneGain;
      this.droneOscA = oscA;
      this.droneOscB = oscB;

      // Ethereal Phase V sky-vortex hum
      const pGain = ctx.createGain();
      pGain.gain.value = 0.0001;
      const pOsc = ctx.createOscillator();
      pOsc.type = 'sine';
      pOsc.frequency.value = 293.66; // D4 ethereal eye
      const pLP = ctx.createBiquadFilter();
      pLP.type = 'lowpass';
      pLP.frequency.value = 920;
      pOsc.connect(pLP);
      pLP.connect(pGain);
      pGain.connect(master);
      pOsc.start();
      this.portalGain = pGain;
      this.portalOsc = pOsc;

      this.ready = true;
    }

    setMuted(mute) {
      this.muted = mute;
      if (!this.ready || !this.master) return;
      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setTargetAtTime(mute ? 0 : 0.72, now, 0.08);
    }

    setRainIntensity(level, cutoffHz) {
      this.rainLevel = level;
      if (!this.ready || !this.rainGain) return;
      const now = this.ctx.currentTime;
      this.rainGain.gain.setTargetAtTime(level, now, 0.75);
      if (this.rainLP && cutoffHz) {
        this.rainLP.frequency.setTargetAtTime(cutoffHz, now, 0.85);
      }
    }

    setSluiceFlow(amount) {
      if (!this.ready || !this.sluiceWaterGain) return;
      const a = MP.clamp(amount, 0, 1);
      this.sluiceWaterGain.gain.setTargetAtTime(0.0001 + a * 0.36, this.ctx.currentTime, 0.25);
    }

    playHeavyCrank(speed = 0.5) {
      if (!this.ready || this.muted || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      if (now - this.lastCrankAt < 0.068) return;
      this.lastCrankAt = now;

      // Low heavy bronze gear tooth thump
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      const base = 135 + Math.random() * 24;
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(58, now + 0.085);

      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 460;

      const g = this.ctx.createGain();
      const peak = MP.clamp(0.06 + speed * 0.075, 0.06, 0.14);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(peak, now + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);

      osc.connect(lp);
      lp.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.11);

      // Subtle high metallic chain-link click
      const click = this.ctx.createOscillator();
      click.type = 'triangle';
      click.frequency.setValueAtTime(980 + Math.random() * 140, now);
      click.frequency.exponentialRampToValueAtTime(420, now + 0.025);
      const cg = this.ctx.createGain();
      cg.gain.setValueAtTime(0.0001, now);
      cg.gain.linearRampToValueAtTime(0.032, now + 0.002);
      cg.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
      click.connect(cg);
      cg.connect(this.master);
      click.start(now);
      click.stop(now + 0.04);
    }

    playClutchSelect() {
      if (!this.ready || this.muted || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const freqs = [392, 587.33];
      freqs.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + i * 0.035);
        osc.frequency.exponentialRampToValueAtTime(f * 0.85, now + i * 0.035 + 0.12);
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, now + i * 0.035);
        g.gain.linearRampToValueAtTime(0.06, now + i * 0.035 + 0.005);
        g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.035 + 0.15);
        osc.connect(g);
        g.connect(this.master);
        osc.start(now + i * 0.035);
        osc.stop(now + i * 0.035 + 0.16);
      });
    }

    playPhase2Complete() {
      if (!this.ready || this.muted || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const chord = [164.81, 246.94, 329.63, 415.30, 493.88, 659.25]; // E major calm
      chord.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        osc.type = i < 2 ? 'sine' : 'triangle';
        osc.frequency.value = f;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, now + i * 0.08);
        g.gain.linearRampToValueAtTime(0.08 / (i * 0.35 + 1), now + 0.45 + i * 0.08);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 4.6);
        osc.connect(g);
        g.connect(this.master);
        osc.start(now + i * 0.08);
        osc.stop(now + 4.8);
      });
    }

    playDistantThunder(intensity = 0.6) {
      if (!this.ready || this.muted || !this.noiseBuffer || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;

      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(115 + intensity * 65, now);
      lp.frequency.exponentialRampToValueAtTime(48, now + 3.8);

      const g = this.ctx.createGain();
      const peak = MP.clamp(0.18 + intensity * 0.24, 0.14, 0.44);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(peak, now + 0.28);
      g.gain.exponentialRampToValueAtTime(peak * 0.42, now + 1.4);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 4.2);

      src.connect(lp);
      lp.connect(g);
      g.connect(this.master);
      src.start(now);
      src.stop(now + 4.4);
    }

    playLeverLatch(idx = 0) {
      if (!this.ready || this.muted || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const base = [155, 185, 220][idx % 3];
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(base * 0.42, now + 0.075);

      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 520;

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.11, now + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);

      osc.connect(lp);
      lp.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.11);
    }

    playSiltJamClear() {
      if (!this.ready || this.muted || !this.noiseBuffer || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      // Metallic ring release
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(620, now + 0.12);
      const og = this.ctx.createGain();
      og.gain.setValueAtTime(0.0001, now);
      og.gain.linearRampToValueAtTime(0.09, now + 0.01);
      og.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
      osc.connect(og);
      og.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.26);

      // Bubbling silt flush burst
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(720, now);
      bp.frequency.exponentialRampToValueAtTime(280, now + 0.55);
      bp.Q.value = 1.2;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.0001, now);
      ng.gain.linearRampToValueAtTime(0.24, now + 0.03);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
      src.connect(bp);
      bp.connect(ng);
      ng.connect(this.master);
      src.start(now);
      src.stop(now + 0.62);
    }

    playWarningPulse() {
      if (!this.ready || this.muted || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      if (now - this.lastWarnAt < 1.35) return;
      this.lastWarnAt = now;

      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = 196; // muted G3 bronze gong warning
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.055, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.95);
    }

    playSwanChime(index = 0) {
      if (!this.ready || this.muted || this.ctx.state !== 'running') return;
      // Ethereal Cygnus crystalline arpeggio (E4, F#4, G4, B4, D5, E5, G5)
      const scale = [329.63, 369.99, 392.0, 493.88, 587.33, 659.25, 783.99];
      const f = scale[index % scale.length];
      const now = this.ctx.currentTime;

      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = f;

      const overtone = this.ctx.createOscillator();
      overtone.type = 'triangle';
      overtone.frequency.value = f * 2;

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.075, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);

      const og = this.ctx.createGain();
      og.gain.setValueAtTime(0.0001, now);
      og.gain.linearRampToValueAtTime(0.022, now + 0.02);
      og.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);

      osc.connect(g);
      overtone.connect(og);
      g.connect(this.master);
      og.connect(this.master);
      osc.start(now);
      overtone.start(now);
      osc.stop(now + 2.3);
      overtone.stop(now + 1.2);
    }

    playCygnusLock() {
      if (!this.ready || this.muted || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const chord = [196.0, 246.94, 293.66, 392.0, 493.88, 587.33, 783.99]; // luminous Gmaj9/E shimmer
      chord.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        osc.type = i < 3 ? 'sine' : 'triangle';
        osc.frequency.value = f * (1 + (i % 2 === 0 ? 0 : 0.0012));

        const g = this.ctx.createGain();
        const peak = i < 2 ? 0.095 : 0.048 / (i * 0.25 + 0.7);
        g.gain.setValueAtTime(0.0001, now + i * 0.07);
        g.gain.linearRampToValueAtTime(peak, now + 0.55 + i * 0.07);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 5.8);

        osc.connect(g);
        g.connect(this.master);
        osc.start(now + i * 0.07);
        osc.stop(now + 6.0);
      });
    }

    playBoltLock(side = 0) {
      if (!this.ready || this.muted || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const thud = this.ctx.createOscillator();
      thud.type = 'sawtooth';
      thud.frequency.setValueAtTime(side === 0 ? 150 : 172, now);
      thud.frequency.exponentialRampToValueAtTime(52, now + 0.14);

      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 420;

      const tg = this.ctx.createGain();
      tg.gain.setValueAtTime(0.0001, now);
      tg.gain.linearRampToValueAtTime(0.18, now + 0.008);
      tg.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

      thud.connect(lp);
      lp.connect(tg);
      tg.connect(this.master);
      thud.start(now);
      thud.stop(now + 0.24);

      // Clean bronze seat chime
      const bell = this.ctx.createOscillator();
      bell.type = 'sine';
      bell.frequency.value = side === 0 ? 440 : 554.37;
      const bg = this.ctx.createGain();
      bg.gain.setValueAtTime(0.0001, now + 0.04);
      bg.gain.linearRampToValueAtTime(0.08, now + 0.06);
      bg.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);
      bell.connect(bg);
      bg.connect(this.master);
      bell.start(now + 0.04);
      bell.stop(now + 1.5);
    }

    setPortalHum(intensity = 0) {
      if (!this.ready || !this.portalGain || !this.portalOsc) return;
      const c = MP.clamp(intensity, 0, 1);
      const now = this.ctx.currentTime;
      this.portalGain.gain.setTargetAtTime(0.0001 + c * c * 0.09, now, 0.2);
      this.portalOsc.frequency.setTargetAtTime(220 + c * 110, now, 0.25);
    }

    playPortalIgnition() {
      if (!this.ready || this.muted || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      // Luminous rising Dmaj9 portal chord
      const chord = [146.83, 220.0, 293.66, 369.99, 440.0, 554.37, 587.33];
      chord.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        osc.type = i < 2 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(f * 0.96, now + i * 0.06);
        osc.frequency.exponentialRampToValueAtTime(f, now + 0.9 + i * 0.06);
        const g = this.ctx.createGain();
        const peak = i < 2 ? 0.11 : 0.052 / (i * 0.22 + 0.7);
        g.gain.setValueAtTime(0.0001, now + i * 0.06);
        g.gain.linearRampToValueAtTime(peak, now + 0.65 + i * 0.06);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 6.4);
        osc.connect(g);
        g.connect(this.master);
        osc.start(now + i * 0.06);
        osc.stop(now + 6.6);
      });
    }

    playGearClutchToggle(linked = true) {
      if (!this.ready || this.muted || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(linked ? 280 : 420, now);
      osc.frequency.exponentialRampToValueAtTime(linked ? 520 : 210, now + 0.11);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.095, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.2);
    }

    playCascadeComplete() {
      if (!this.ready || this.muted || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const chord = [196.0, 293.66, 392.0, 493.88, 587.33, 739.99];
      chord.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        osc.type = i < 2 ? 'sine' : 'triangle';
        osc.frequency.value = f;
        const g = this.ctx.createGain();
        const peak = i < 2 ? 0.1 : 0.05 / (i * 0.22 + 0.7);
        g.gain.setValueAtTime(0.0001, now + i * 0.07);
        g.gain.linearRampToValueAtTime(peak, now + 0.5 + i * 0.07);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 5.6);
        osc.connect(g);
        g.connect(this.master);
        osc.start(now + i * 0.07);
        osc.stop(now + 5.8);
      });
    }

    playLightningCrack() {
      if (!this.ready || this.muted || !this.noiseBuffer || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      // Sharp electric crack snap
      const snap = this.ctx.createBufferSource();
      snap.buffer = this.noiseBuffer;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 1400;
      const sg = this.ctx.createGain();
      sg.gain.setValueAtTime(0.0001, now);
      sg.gain.linearRampToValueAtTime(0.45, now + 0.005);
      sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      snap.connect(hp);
      hp.connect(sg);
      sg.connect(this.master);
      snap.start(now);
      snap.stop(now + 0.25);

      // Immediate roaring thunder boom
      this.playDistantThunder(1.0);
    }

    playSubmergedTurn() {
      if (!this.ready || this.muted || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      if (now - this.lastCrankAt < 0.08) return;
      this.lastCrankAt = now;

      // Muffled deep underwater bronze crank thump
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(118 + Math.random() * 20, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.1);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.14, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.15);
    }

    playSurgeFail() {
      if (!this.ready || this.muted || this.ctx.state !== 'running') return;
      this.playDistantThunder(0.9);
      const now = this.ctx.currentTime;
      const gong = this.ctx.createOscillator();
      gong.type = 'triangle';
      gong.frequency.setValueAtTime(123.47, now);
      gong.frequency.exponentialRampToValueAtTime(98.0, now + 1.4);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.12, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);
      gong.connect(g);
      g.connect(this.master);
      gong.start(now);
      gong.stop(now + 1.9);
    }

    playSurgeWin() {
      if (!this.ready || this.muted || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const chord = [196.0, 293.66, 392.0, 493.88, 587.33, 783.99];
      chord.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        osc.type = i < 2 ? 'sine' : 'triangle';
        osc.frequency.value = f;
        const g = this.ctx.createGain();
        const peak = i < 2 ? 0.1 : 0.055 / (i * 0.2 + 0.65);
        g.gain.setValueAtTime(0.0001, now + i * 0.055);
        g.gain.linearRampToValueAtTime(peak, now + 0.35 + i * 0.055);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 4.4);
        osc.connect(g);
        g.connect(this.master);
        osc.start(now + i * 0.055);
        osc.stop(now + 4.6);
      });
    }

    playBubbleBurst() {
      if (!this.ready || this.muted || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      for (let i = 0; i < 3; i++) {
        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        const f = 320 + Math.random() * 340;
        osc.frequency.setValueAtTime(f * 0.72, now + i * 0.045);
        osc.frequency.exponentialRampToValueAtTime(f * 1.45, now + i * 0.045 + 0.09);
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, now + i * 0.045);
        g.gain.linearRampToValueAtTime(0.036, now + i * 0.045 + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.045 + 0.11);
        osc.connect(g);
        g.connect(this.master);
        osc.start(now + i * 0.045);
        osc.stop(now + i * 0.045 + 0.12);
      }
    }

    playSurfaceGasp() {
      if (!this.ready || this.muted || !this.noiseBuffer || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(640, now);
      bp.frequency.exponentialRampToValueAtTime(1600, now + 0.25);
      bp.Q.value = 0.8;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.22, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.master);
      src.start(now);
      src.stop(now + 0.36);
    }

    playPhase8Win() {
      if (!this.ready || this.muted || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const chord = [174.61, 261.63, 349.23, 440.0, 523.25, 659.25];
      chord.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        osc.type = i < 2 ? 'sine' : 'triangle';
        osc.frequency.value = f;
        const g = this.ctx.createGain();
        const peak = i < 2 ? 0.1 : 0.052 / (i * 0.2 + 0.65);
        g.gain.setValueAtTime(0.0001, now + i * 0.065);
        g.gain.linearRampToValueAtTime(peak, now + 0.45 + i * 0.065);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 4.9);
        osc.connect(g);
        g.connect(this.master);
        osc.start(now + i * 0.065);
        osc.stop(now + 5.1);
      });
    }

    playHunterChime() {
      if (!this.ready || this.muted || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const chord = [110.0, 164.81, 220.0, 277.18, 329.63, 440.0, 659.25]; // majestic A major Orion chord
      chord.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        osc.type = i < 2 ? 'sawtooth' : (i < 4 ? 'triangle' : 'sine');
        osc.frequency.value = f;
        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = i < 2 ? 480 : 2200;
        const g = this.ctx.createGain();
        const peak = i < 2 ? 0.045 : 0.055 / (i * 0.22 + 0.6);
        g.gain.setValueAtTime(0.0001, now + i * 0.06);
        g.gain.linearRampToValueAtTime(peak, now + 0.5 + i * 0.06);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 5.8);
        osc.connect(lp);
        lp.connect(g);
        g.connect(this.master);
        osc.start(now + i * 0.06);
        osc.stop(now + 6.0);
      });
    }

    playSpillwayBlast() {
      if (!this.ready || this.muted || !this.noiseBuffer || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;

      // Heavy iron sluice gate slam
      const slam = this.ctx.createOscillator();
      slam.type = 'sawtooth';
      slam.frequency.setValueAtTime(110, now);
      slam.frequency.exponentialRampToValueAtTime(38, now + 0.35);
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 340;
      const sg = this.ctx.createGain();
      sg.gain.setValueAtTime(0.0001, now);
      sg.gain.linearRampToValueAtTime(0.24, now + 0.015);
      sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
      slam.connect(lp);
      lp.connect(sg);
      sg.connect(this.master);
      slam.start(now);
      slam.stop(now + 0.48);

      // Thunderous rushing muddy spillway torrent
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'lowpass';
      bp.frequency.setValueAtTime(420, now);
      bp.frequency.linearRampToValueAtTime(1850, now + 0.9);
      bp.frequency.exponentialRampToValueAtTime(640, now + 4.8);
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.0001, now);
      ng.gain.linearRampToValueAtTime(0.46, now + 0.25);
      ng.gain.setValueAtTime(0.38, now + 2.8);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 5.2);
      src.connect(bp);
      bp.connect(ng);
      ng.connect(this.master);
      src.start(now);
      src.stop(now + 5.4);
    }

    playAcousticClicker(closeness = 0) {
      if (!this.ready || this.muted || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const c = MP.clamp(closeness, 0, 1);
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      const freq = 360 + c * 740;
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.62, now + 0.05);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.045 + c * 0.095, now + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.075 + c * 0.14);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.24);
    }

    setProximityResonance(amount) {
      if (!this.ready || !this.droneGain) return;
      const clamped = MP.clamp(amount, 0, 1);
      const target = clamped * clamped * 0.085;
      this.droneGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.14);
      // Slight gentle pitch shimmer toward pure fifth resonance
      this.droneOscB.frequency.setTargetAtTime(218 + clamped * 2.0, this.ctx.currentTime, 0.16);
    }

    playRaindrop(pan = 0, intensity = 0.5) {
      if (!this.ready || this.muted || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      if (now - this.lastDropAt < 0.09) return;
      this.lastDropAt = now;

      // Soft pentatonic droplet plinks (D5, E5, F#5, A5, B5, D6)
      const notes = [587.33, 659.25, 739.99, 880, 987.77, 1174.66];
      const f = notes[Math.floor(Math.random() * notes.length)] * (0.97 + Math.random() * 0.06);

      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f * 1.12, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.78, now + 0.085);

      const gain = this.ctx.createGain();
      const peak = 0.012 + intensity * 0.022;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);

      if (this.ctx.createStereoPanner) {
        const panner = this.ctx.createStereoPanner();
        panner.pan.value = MP.clamp(pan, -0.85, 0.85);
        osc.connect(gain);
        gain.connect(panner);
        panner.connect(this.master);
      } else {
        osc.connect(gain);
        gain.connect(this.master);
      }

      osc.start(now);
      osc.stop(now + 0.18);
    }

    playBrassTick(speed = 0.5, isInner = false) {
      if (!this.ready || this.muted || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      if (now - this.lastTickAt < 0.036) return;
      this.lastTickAt = now;

      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      const baseFreq = isInner ? 1120 : 780;
      osc.frequency.setValueAtTime(baseFreq + Math.random() * 90, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.55, now + 0.032);

      const gain = this.ctx.createGain();
      const vol = MP.clamp(0.018 + speed * 0.026, 0.018, 0.05);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.05);
    }

    playStarIgnite(index) {
      if (!this.ready || this.muted || this.ctx.state !== 'running') return;
      const scale = [293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 659.25];
      const f = scale[index % scale.length];
      const now = this.ctx.currentTime;

      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = f;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.09, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);

      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + 1.5);
    }

    playRingLock(which) {
      if (!this.ready || this.muted || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const freqs = which === 'outer' ? [293.66, 440.0, 587.33, 880.0] : [220.0, 329.63, 440.0, 659.25];
      freqs.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        osc.type = i % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.value = f * (1 + (i === 3 ? 0.0015 : 0));

        const gain = this.ctx.createGain();
        const peak = i === 0 ? 0.14 : 0.065 / (i * 0.65 + 0.5);
        gain.gain.setValueAtTime(0.0001, now + i * 0.045);
        gain.gain.linearRampToValueAtTime(peak, now + i * 0.045 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.045 + 2.8);

        osc.connect(gain);
        gain.connect(this.master);
        osc.start(now + i * 0.045);
        osc.stop(now + i * 0.045 + 2.9);
      });
    }

    playSluiceOpen() {
      if (!this.ready || this.muted || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;

      // Deep stone/timber sliding rumble
      const rumble = this.ctx.createBufferSource();
      rumble.buffer = this.noiseBuffer;
      rumble.loop = true;

      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(140, now);
      lp.frequency.linearRampToValueAtTime(95, now + 2.4);

      const rg = this.ctx.createGain();
      rg.gain.setValueAtTime(0.0001, now);
      rg.gain.linearRampToValueAtTime(0.42, now + 0.35);
      rg.gain.setValueAtTime(0.36, now + 2.2);
      rg.gain.exponentialRampToValueAtTime(0.0001, now + 3.6);

      rumble.connect(lp);
      lp.connect(rg);
      rg.connect(this.master);
      rumble.start(now);
      rumble.stop(now + 3.7);

      // Warm monsoon harmonic swell
      const chord = [146.83, 220.0, 293.66, 369.99, 440.0, 587.33];
      chord.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        osc.type = i < 2 ? 'sine' : 'triangle';
        osc.frequency.value = f;

        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, now + 0.15 + i * 0.09);
        g.gain.linearRampToValueAtTime(0.075 / (i * 0.35 + 1), now + 0.7 + i * 0.09);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 4.8);

        osc.connect(g);
        g.connect(this.master);
        osc.start(now + 0.15 + i * 0.09);
        osc.stop(now + 4.9);
      });

      // Bring up rushing sluice water bed
      if (this.sluiceWaterGain) {
        this.sluiceWaterGain.gain.cancelScheduledValues(now);
        this.sluiceWaterGain.gain.setTargetAtTime(0.34, now + 0.4, 0.9);
      }
    }

    quietSluiceWater() {
      if (!this.ready || !this.sluiceWaterGain) return;
      this.sluiceWaterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.5);
    }
  }

  MP.MonsoonAudio = MonsoonAudio;
})(window);
