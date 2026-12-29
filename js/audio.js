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
      this.sluiceWaterGain = null;
      this.droneGain = null;
      this.droneOscA = null;
      this.droneOscB = null;
      this.muted = false;
      this.ready = false;
      this.lastTickAt = 0;
      this.lastDropAt = 0;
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

      this.ready = true;
    }

    setMuted(mute) {
      this.muted = mute;
      if (!this.ready || !this.master) return;
      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setTargetAtTime(mute ? 0 : 0.72, now, 0.08);
    }

    setRainIntensity(level) {
      this.rainLevel = level;
      if (!this.ready || !this.rainGain) return;
      this.rainGain.gain.setTargetAtTime(level, this.ctx.currentTime, 0.9);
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
