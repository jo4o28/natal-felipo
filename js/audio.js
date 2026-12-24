/* =====================================================================
   Motor de Áudio Web Audio API — Natal Especial RAW (iOS Safari ready)
   - Jingle de Natal suave (celesta / caixinha de música)
   - Gritos de estádio moderados (param completamente enquanto a carta é lida!)
   - Voz de locutor grave gritando "FATALITY!" (WAV real embutido em base64)
   - Som nítido de beijo ("mwah!") + brilho de harpa
   ===================================================================== */

(function () {
  'use strict';

  function base64ToArrayBuffer(b64) {
    const bin = atob(b64);
    const len = bin.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);
    return bytes.buffer;
  }

  class ArenaAudio {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.jingleGain = null;
      this.crowdGain = null;
      this.crowdFilter = null;
      this.crowdSource = null;
      this.roarFilter = null;
      this.roarGain = null;
      this.fatalityBuffer = null;
      this.fatalityDecoding = false;
      this.muted = false;
      this.inLetterMode = false;
      this.initialized = false;
      this.jingleTimer = null;
      this.jingleStep = 0;
      this.noiseBuffer = null;
    }

    init() {
      if (this.initialized) {
        this.unlockIOS();
        return true;
      }

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;

      try {
        this.ctx = new AudioCtx();
        this.unlockIOS();

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : 0.92;
        this.masterGain.connect(this.ctx.destination);

        // Buffer de ruído rosa reutilizável (3 segundos)
        const sampleRate = this.ctx.sampleRate;
        const length = sampleRate * 3;
        this.noiseBuffer = this.ctx.createBuffer(1, length, sampleRate);
        const data = this.noiseBuffer.getChannelData(0);
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < length; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520;
          b3 = 0.86650 * b3 + white * 0.3104856;
          b4 = 0.55000 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.0168980;
          data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
          b6 = white * 0.115926;
        }

        // Canal do jingle de Natal (suave)
        this.jingleGain = this.ctx.createGain();
        this.jingleGain.gain.value = 0.17;
        this.jingleGain.connect(this.masterGain);

        // Camada 1: murmúrio/torcida ambiente (intensidade reduzida!)
        this.crowdGain = this.ctx.createGain();
        this.crowdGain.gain.value = 0.0;
        this.crowdFilter = this.ctx.createBiquadFilter();
        this.crowdFilter.type = 'bandpass';
        this.crowdFilter.frequency.value = 640;
        this.crowdFilter.Q.value = 0.65;

        this.crowdSource = this.ctx.createBufferSource();
        this.crowdSource.buffer = this.noiseBuffer;
        this.crowdSource.loop = true;
        this.crowdSource.connect(this.crowdFilter);
        this.crowdFilter.connect(this.crowdGain);
        this.crowdGain.connect(this.masterGain);
        this.crowdSource.start();

        // Camada 2: gritos/aplausos da arquibancada (intensidade suave!)
        this.roarGain = this.ctx.createGain();
        this.roarGain.gain.value = 0.0;
        this.roarFilter = this.ctx.createBiquadFilter();
        this.roarFilter.type = 'bandpass';
        this.roarFilter.frequency.value = 1420;
        this.roarFilter.Q.value = 1.1;

        const roarSource = this.ctx.createBufferSource();
        roarSource.buffer = this.noiseBuffer;
        roarSource.loop = true;
        roarSource.playbackRate.value = 1.22;
        roarSource.connect(this.roarFilter);
        this.roarFilter.connect(this.roarGain);
        this.roarGain.connect(this.masterGain);
        roarSource.start();

        // LFO sutil para respiração da torcida
        const lfo = this.ctx.createOscillator();
        const lfoGain = this.ctx.createGain();
        lfo.frequency.value = 1.7;
        lfoGain.gain.value = 120;
        lfo.connect(lfoGain);
        lfoGain.connect(this.roarFilter.frequency);
        lfo.start();

        // Decodifica a voz real de locutor "FATALITY!" (zero fetch / funciona no iOS!)
        this.decodeFatalityBuffer();

        this.initialized = true;
        return true;
      } catch (e) {
        return false;
      }
    }

    unlockIOS() {
      if (!this.ctx) return;
      try {
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        // Truque padrão do iOS Safari: toca 1 amostra silenciosa no toque do usuário
        const silent = this.ctx.createBuffer(1, 1, this.ctx.sampleRate);
        const src = this.ctx.createBufferSource();
        src.buffer = silent;
        src.connect(this.ctx.destination);
        src.start(0);
      } catch (e) {}
    }

    decodeFatalityBuffer() {
      if (this.fatalityBuffer || this.fatalityDecoding || !this.ctx) return;
      if (!window.FATALITY_WAV_BASE64) return;
      this.fatalityDecoding = true;
      try {
        const ab = base64ToArrayBuffer(window.FATALITY_WAV_BASE64);
        const promise = this.ctx.decodeAudioData(
          ab,
          (decoded) => {
            this.fatalityBuffer = decoded;
            this.fatalityDecoding = false;
          },
          () => {
            this.fatalityDecoding = false;
          }
        );
        if (promise && typeof promise.catch === 'function') {
          promise.catch(() => { this.fatalityDecoding = false; });
        }
      } catch (e) {
        this.fatalityDecoding = false;
      }
    }

    setMuted(muted) {
      this.muted = !!muted;
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.92, this.ctx.currentTime, 0.04);
      }
    }

    startShow() {
      if (!this.init()) return;
      this.inLetterMode = false;
      this.setCrowdIdle();
      this.startJingle();
    }

    resetForReplay() {
      if (!this.initialized) {
        this.startShow();
        return;
      }
      this.inLetterMode = false;
      this.unlockIOS();
      this.setCrowdIdle();
      this.setJingleVolume(0.17, 0.3);
      if (!this.jingleTimer) this.startJingle();
    }

    /* ----------------------------------------------------------------
       Modo Leitura da Carta: PARA todos os gritos de estádio!
       ---------------------------------------------------------------- */
    enterLetterMode() {
      this.inLetterMode = true;
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      if (this.crowdGain) {
        this.crowdGain.gain.cancelScheduledValues(now);
        this.crowdGain.gain.setTargetAtTime(0.0, now, 0.18);
      }
      if (this.roarGain) {
        this.roarGain.gain.cancelScheduledValues(now);
        this.roarGain.gain.setTargetAtTime(0.0, now, 0.18);
      }
      // Mantém só o jingle de Natal bem suave e romântico de fundo
      this.setJingleVolume(0.14, 0.5);
    }

    /* ----------------------------------------------------------------
       Jingle de Natal suave (caixinha de música)
       ---------------------------------------------------------------- */
    startJingle() {
      if (this.jingleTimer) clearInterval(this.jingleTimer);
      this.jingleStep = 0;

      const E5 = 659.25, G5 = 783.99, C5 = 523.25, D5 = 587.33, F5 = 698.46, B4 = 493.88, G4 = 392.0;
      const seq = [
        [E5, C5, true],  [E5, 0, false],  [E5, G4, false], [0, 0, false],
        [E5, C5, true],  [E5, 0, false],  [E5, G4, false], [0, 0, false],
        [E5, C5, true],  [G5, 0, false],  [C5, G4, false], [D5, 0, false],
        [E5, C5, true],  [0, 0, false],   [0, G4, false],  [0, 0, false],

        [F5, F5 * 0.5, true], [F5, 0, false], [F5, C5, false], [F5, 0, false],
        [F5, C5, true],       [E5, 0, false], [E5, G4, false], [E5, 0, false],
        [E5, G4, true],       [D5, 0, false], [D5, G4, false], [E5, 0, false],
        [D5, G4, true],       [0, 0, false],  [G5, B4, false], [0, 0, false],
      ];

      const playStep = () => {
        if (!this.ctx || !this.jingleGain) return;
        const now = this.ctx.currentTime;
        const [mel, bass, bell] = seq[this.jingleStep % seq.length];
        if (mel) this.playCelesta(mel, now, 0.34, 0.24);
        if (bass) this.playSoftPad(bass * 0.5, now, 0.55, 0.14);
        if (bell) this.playSleighBell(now, 0.04);
        this.jingleStep++;
      };

      playStep();
      this.jingleTimer = setInterval(playStep, 235);
    }

    setJingleVolume(val, time = 0.4) {
      if (!this.ctx || !this.jingleGain) return;
      this.jingleGain.gain.setTargetAtTime(val, this.ctx.currentTime, time);
    }

    playCelesta(freq, startTime, dur, vol) {
      const osc = this.ctx.createOscillator();
      const harm = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);
      harm.type = 'triangle';
      harm.frequency.setValueAtTime(freq * 2, startTime);

      const hg = this.ctx.createGain();
      hg.gain.value = 0.2;

      g.gain.setValueAtTime(0.0001, startTime);
      g.gain.linearRampToValueAtTime(vol, startTime + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);

      osc.connect(g);
      harm.connect(hg);
      hg.connect(g);
      g.connect(this.jingleGain);

      osc.start(startTime);
      harm.start(startTime);
      osc.stop(startTime + dur + 0.04);
      harm.stop(startTime + dur + 0.04);
    }

    playSoftPad(freq, startTime, dur, vol) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, startTime);
      g.gain.setValueAtTime(0.0001, startTime);
      g.gain.linearRampToValueAtTime(vol, startTime + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);
      osc.connect(g);
      g.connect(this.jingleGain);
      osc.start(startTime);
      osc.stop(startTime + dur + 0.04);
    }

    playSleighBell(startTime, vol) {
      if (!this.noiseBuffer) return;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'highpass';
      bp.frequency.value = 5400;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, startTime);
      g.gain.linearRampToValueAtTime(vol, startTime + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.14);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.jingleGain);
      src.start(startTime, Math.random() * 1.5, 0.16);
    }

    /* ----------------------------------------------------------------
       Estados da torcida (bem mais suaves que antes!)
       ---------------------------------------------------------------- */
    setCrowdIdle() {
      if (!this.ctx || !this.crowdGain || this.inLetterMode) return;
      const now = this.ctx.currentTime;
      this.crowdFilter.frequency.setTargetAtTime(600, now, 0.35);
      this.crowdGain.gain.setTargetAtTime(0.22, now, 0.4);
      this.roarGain.gain.setTargetAtTime(0.04, now, 0.4);
    }

    triggerCrowdLiftSwell() {
      if (!this.ctx || !this.crowdGain || this.inLetterMode) return;
      const now = this.ctx.currentTime;
      this.crowdFilter.frequency.setTargetAtTime(800, now, 0.4);
      this.crowdGain.gain.setTargetAtTime(0.5, now, 0.35);
      this.roarFilter.frequency.setTargetAtTime(1180, now, 0.35);
      this.roarGain.gain.setTargetAtTime(0.2, now, 0.35);
    }

    triggerTreeThrow() {
      if (!this.ctx || !this.noiseBuffer || this.inLetterMode) return;
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1500, now);
      bp.frequency.exponentialRampToValueAtTime(260, now + 0.42);
      bp.Q.value = 1.5;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.95, now + 0.06);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.44);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.masterGain);
      src.start(now, 0.2, 0.48);
    }

    triggerImpactAndCrowdErupt() {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;

      // Abafa brevemente o jingle pro "FATALITY!" brilhar!
      this.setJingleVolume(0.05, 0.1);

      // 1) Impacto WWE grave (árvore acertando!)
      const sub = this.ctx.createOscillator();
      const subG = this.ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(135, now);
      sub.frequency.exponentialRampToValueAtTime(32, now + 0.38);
      subG.gain.setValueAtTime(0.75, now);
      subG.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
      sub.connect(subG);
      subG.connect(this.masterGain);
      sub.start(now);
      sub.stop(now + 0.45);

      // 2) Galhos e enfeites estalando
      if (this.noiseBuffer) {
        const crack = this.ctx.createBufferSource();
        crack.buffer = this.noiseBuffer;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1000;
        bp.Q.value = 0.8;
        const cg = this.ctx.createGain();
        cg.gain.setValueAtTime(1.6, now);
        cg.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
        crack.connect(bp);
        bp.connect(cg);
        cg.connect(this.masterGain);
        crack.start(now, 0.1, 0.3);
      }

      // 3) Bolinhas de Natal retinindo
      [1318, 1760, 2093, 1568].forEach((f, i) => {
        const t = now + 0.02 + i * 0.05;
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.08, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
        o.connect(g);
        g.connect(this.masterGain);
        o.start(t);
        o.stop(t + 0.26);
      });

      // 4) VOZ DE LOCUTOR: "FATALITY!" (bem nítida por cima da torcida!)
      this.playFatalityVoice(now + 0.09);

      // 5) Gritos da torcida mais controlados para não cobrir o locutor!
      if (!this.inLetterMode) {
        this.crowdFilter.frequency.setTargetAtTime(920, now, 0.1);
        this.crowdGain.gain.setTargetAtTime(1.05, now, 0.08);
        this.roarFilter.frequency.setTargetAtTime(1600, now, 0.1);
        this.roarGain.gain.setTargetAtTime(0.55, now, 0.08);
        this.playCheerBurst(now + 0.35, 0.75, 0.52, 1280);
      }
    }

    playFatalityVoice(when) {
      if (this.fatalityBuffer && this.ctx) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.fatalityBuffer;
        const g = this.ctx.createGain();
        g.gain.value = 1.25;
        src.connect(g);
        g.connect(this.masterGain);
        src.start(when);
        return;
      }
      // Fallback caso o navegador não tenha decodificado ainda
      if (window.speechSynthesis) {
        try {
          window.speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance('Fatality!');
          u.lang = 'en-US';
          u.pitch = 0.25;
          u.rate = 0.72;
          u.volume = this.muted ? 0 : 1;
          window.speechSynthesis.speak(u);
        } catch (e) {}
      }
    }

    playCheerBurst(startTime, dur, vol, freq) {
      if (!this.noiseBuffer) return;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.playbackRate.value = 1.05 + Math.random() * 0.2;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(freq, startTime);
      bp.frequency.linearRampToValueAtTime(freq * 1.15, startTime + dur * 0.5);
      bp.Q.value = 1.4;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, startTime);
      g.gain.linearRampToValueAtTime(vol, startTime + 0.12);
      g.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.masterGain);
      src.start(startTime, Math.random() * 1.4, dur + 0.05);
    }

    triggerCalmWarmth() {
      if (!this.ctx || !this.crowdGain) return;
      const now = this.ctx.currentTime;
      if (!this.inLetterMode) {
        this.crowdFilter.frequency.setTargetAtTime(620, now, 0.8);
        this.crowdGain.gain.setTargetAtTime(0.24, now, 0.9);
        this.roarGain.gain.setTargetAtTime(0.05, now, 0.9);
      }
      this.setJingleVolume(0.21, 0.7);
    }

    /* ----------------------------------------------------------------
       Som nítido e fofo de beijo ("mwah!") + brilho de harpa
       ---------------------------------------------------------------- */
    triggerKiss() {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;

      // 1) Estalo úmido dos lábios (ruído agudo curto — "SMACK!")
      if (this.noiseBuffer) {
        const smack = this.ctx.createBufferSource();
        smack.buffer = this.noiseBuffer;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(2400, now);
        bp.frequency.exponentialRampToValueAtTime(1100, now + 0.085);
        bp.Q.value = 3.2;
        const sg = this.ctx.createGain();
        sg.gain.setValueAtTime(0.0001, now);
        sg.gain.linearRampToValueAtTime(3.2, now + 0.012);
        sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);
        smack.connect(bp);
        bp.connect(sg);
        sg.connect(this.masterGain);
        smack.start(now, 0.3, 0.12);
      }

      // 2) Beijinho tonal "mwah!" subindo e descendo doce
      const kissOsc = this.ctx.createOscillator();
      const kissG = this.ctx.createGain();
      kissOsc.type = 'sine';
      kissOsc.frequency.setValueAtTime(420, now + 0.01);
      kissOsc.frequency.exponentialRampToValueAtTime(1420, now + 0.06);
      kissOsc.frequency.exponentialRampToValueAtTime(380, now + 0.17);
      kissG.gain.setValueAtTime(0.0001, now + 0.01);
      kissG.gain.linearRampToValueAtTime(0.28, now + 0.045);
      kissG.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);
      kissOsc.connect(kissG);
      kissG.connect(this.masterGain);
      kissOsc.start(now + 0.01);
      kissOsc.stop(now + 0.21);

      // 3) Brilhinho de harpa quando o coração sobe
      [783.99, 987.77, 1174.66, 1567.98].forEach((f, i) => {
        this.playCelesta(f, now + 0.12 + i * 0.065, 0.45, 0.16);
      });
    }

    triggerLetterChime() {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        this.playCelesta(f, now + i * 0.06, 0.85, 0.17);
      });
      this.playSleighBell(now + 0.14, 0.06);
      if (!this.inLetterMode) {
        this.crowdGain.gain.setTargetAtTime(0.12, now, 0.9);
        this.roarGain.gain.setTargetAtTime(0.02, now, 0.9);
      }
      this.setJingleVolume(0.2, 0.6);
    }
  }

  window.ArenaAudio = ArenaAudio;
})();
