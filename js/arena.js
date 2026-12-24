/* =====================================================================
   Natal Especial RAW — Animação Pixel Art (320x180)
   Baseada na imagem enviada: arena WWE de Natal, mulher de vermelho
   (boné pra trás, cabelo castanho, top/short/botas vermelhas) jogando
   a árvore de Natal na mulher de preto (cabelo preto, top preto com
   rosa, short jeans, pulseiras/detalhes rosa), virando para nós,
   mandando beijinho com coração e entregando uma carta de Natal!
   ===================================================================== */

(function () {
  'use strict';

  const W = 320;
  const H = 180;

  // Timeline (segundos)
  const T = {
    WALK_TO_TREE: 1.5,
    GRAB_TREE: 2.4,
    LIFT_TREE: 2.9,
    THROW_TREE: 4.15,
    IMPACT: 4.68,
    HITSTOP_END: 4.82,
    TAUNT: 5.95,
    TURN_WALK: 7.2,
    FACE_US: 8.35,
    BLOW_KISS: 8.75,
    HEART_PEAK: 10.15,
    PULL_LETTER: 10.55,
    LETTER_READY: 12.1,
  };

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeOutCubic(t) { return 1 - Math.pow(1 - clamp(t, 0, 1), 3); }
  function easeInOutQuad(t) {
    t = clamp(t, 0, 1);
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }
  function easeOutBack(t) {
    t = clamp(t, 0, 1);
    const c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }

  function px(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function pLine(ctx, x0, y0, x1, y1, color, size = 1) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const steps = Math.max(Math.abs(dx), Math.abs(dy), 1);
    ctx.fillStyle = color;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      ctx.fillRect(Math.round(x0 + dx * t), Math.round(y0 + dy * t), size, size);
    }
  }

  // Sprite helper por mapa de strings
  function drawMap(ctx, map, palette, x, y, flipX = false, scale = 1) {
    const w = map[0].length;
    for (let r = 0; r < map.length; r++) {
      const row = map[r];
      for (let c = 0; c < row.length; c++) {
        const ch = row[c];
        if (ch === '.' || ch === ' ') continue;
        const col = palette[ch];
        if (!col) continue;
        const dx = flipX ? (w - 1 - c) : c;
        ctx.fillStyle = col;
        ctx.fillRect(Math.round(x + dx * scale), Math.round(y + r * scale), scale, scale);
      }
    }
  }

  const HEART_SMALL = [
    '.rr.rr.',
    'rRprRRr',
    'rRRRRRr',
    '.rRRRr.',
    '..rRr..',
    '...r...',
  ];

  const HEART_BIG = [
    '..rrrr...rrrr..',
    '.rRWWrr.rRRRRr.',
    'rRWRRRRRRRRRRRr',
    'rRRRRRRRRRRRRRr',
    'rRRRRRRRRRRRRRr',
    '.rRRRRRRRRRRRr.',
    '..rRRRRRRRRRr..',
    '...rRRRRRRRr...',
    '....rRRRRRr....',
    '.....rRRRr.....',
    '......rRr......',
    '.......r.......',
  ];

  const HEART_PAL = {
    r: '#9e1320',
    R: '#ff2f4b',
    p: '#ff96a8',
    W: '#ffe8ec',
  };

  // Micro pixel font (inclui FATALITY! para o banner e W largo 5x5 para RAW)
  const MINI_FONT = {
    R: ['110', '101', '110', '101', '101'],
    A: ['010', '101', '111', '101', '101'],
    W: ['10001', '10001', '10101', '11011', '10001'],
    O: ['010', '101', '101', '101', '010'],
    H: ['101', '101', '111', '101', '101'],
    '!': ['1', '1', '1', '0', '1'],
    F: ['111', '100', '110', '100', '100'],
    T: ['111', '010', '010', '010', '010'],
    L: ['100', '100', '100', '100', '111'],
    I: ['111', '010', '010', '010', '111'],
    Y: ['101', '101', '010', '010', '010'],
    G: ['011', '100', '101', '101', '011'],
    B: ['110', '101', '110', '101', '110'],
    M: ['101', '111', '101', '101', '101'],
    P: ['110', '101', '110', '100', '100'],
  };

  function drawMiniText(ctx, text, x, y, color, scale = 1, spacing = 1) {
    let cx = Math.round(x);
    ctx.fillStyle = color;
    for (const ch of text) {
      const glyph = MINI_FONT[ch];
      if (!glyph) { cx += 2 * scale; continue; }
      for (let r = 0; r < glyph.length; r++) {
        for (let c = 0; c < glyph[r].length; c++) {
          if (glyph[r][c] === '1') {
            ctx.fillRect(cx + c * scale, Math.round(y + r * scale), scale, scale);
          }
        }
      }
      cx += (glyph[0].length + spacing) * scale;
    }
  }

  /* -------------------------------------------------------------------
     Criação do público (espectadores coloridos nas arquibancadas)
     ------------------------------------------------------------------- */
  function buildCrowd() {
    const shirts = ['#c92930', '#2b6d41', '#2f5a8c', '#b67d39', '#6c3c7a', '#3f3f48', '#d4822e', '#8f2536', '#e6e0d5'];
    const skins = ['#f0c7a5', '#d9a079', '#b87c56', '#8d593c', '#f5d4b8'];
    const hairs = ['#231814', '#4e2f1d', '#8c5a2b', '#c9a252', '#171316', '#722828'];
    const signs = ['RAW!', 'OH!', 'GO!', '♥', 'WOW'];

    const fans = [];
    function addRow(xStart, xEnd, stepX, baseY, depthShift, signChance = 0.08, facing = 'front') {
      for (let x = xStart; x <= xEnd; x += stepX) {
        const jx = x + (Math.sin(x * 1.7 + baseY * 0.4) * 1.4);
        const jy = baseY + (Math.cos(x * 0.9 + baseY * 0.3) * 1.0);
        fans.push({
          x: Math.round(jx),
          y: Math.round(jy),
          shirt: shirts[Math.floor(Math.random() * shirts.length)],
          skin: skins[Math.floor(Math.random() * skins.length)],
          hair: hairs[Math.floor(Math.random() * hairs.length)],
          santaHat: Math.random() < 0.24,
          phase: Math.random() * Math.PI * 2,
          speed: 0.8 + Math.random() * 0.65,
          jumpBias: 0.7 + Math.random() * 0.6,
          hasSign: Math.random() < signChance,
          signText: signs[Math.floor(Math.random() * signs.length)],
          signColor: Math.random() < 0.5 ? '#fcf3df' : '#f4cf72',
          depth: depthShift,
          facing,
        });
      }
    }

    // Arquibancada esquerda superior
    for (let r = 0; r < 5; r++) {
      addRow(4, 118 - r * 4, 8, 36 + r * 9, r, r === 1 || r === 3 ? 0.14 : 0.06);
    }
    // Arquibancada central de fundo
    for (let r = 0; r < 4; r++) {
      addRow(124, 196, 8, 42 + r * 8, r + 1, 0.1);
    }
    // Arquibancada esquerda baixa
    for (let r = 0; r < 3; r++) {
      addRow(4, 58 - r * 4, 8, 86 + r * 11, 6 + r, 0.08);
    }
    // Arquibancada direita (ao lado da rampa)
    for (let r = 0; r < 5; r++) {
      addRow(258, 314, 8, 88 + r * 12, 5 + r, r === 1 ? 0.16 : 0.08);
    }
    // Canto inferior esquerdo (atrás da mesa)
    addRow(4, 42, 9, 134, 9, 0.08);
    // Fileira inferior direita foreground
    addRow(224, 314, 10, 166, 10, 0.05);
    addRow(6, 106, 11, 169, 10, 0.04);

    return fans.sort((a, b) => a.y - b.y);
  }

  /* -------------------------------------------------------------------
     Motor principal
     ------------------------------------------------------------------- */
  class ChristmasWWEShow {
    constructor() {
      this.canvas = document.getElementById('arena-canvas');
      this.ctx = this.canvas.getContext('2d');
      this.ctx.imageSmoothingEnabled = false;

      // Buffer lógico 320x180
      this.buf = document.createElement('canvas');
      this.buf.width = W;
      this.buf.height = H;
      this.bctx = this.buf.getContext('2d');
      this.bctx.imageSmoothingEnabled = false;

      this.audio = window.ArenaAudio ? new window.ArenaAudio() : null;

      // UI
      this.startOverlay = document.getElementById('start-overlay');
      this.btnStart = document.getElementById('btn-start');
      this.btnStartMuted = document.getElementById('btn-start-muted');
      this.btnMute = document.getElementById('btn-mute');
      this.muteIcon = document.getElementById('mute-icon');
      this.muteLabel = document.getElementById('mute-label');
      this.btnReplay = document.getElementById('btn-replay');
      this.btnSkip = document.getElementById('btn-skip');
      this.letterCta = document.getElementById('letter-cta');
      this.btnOpenLetter = document.getElementById('btn-open-letter');
      this.arenaView = document.getElementById('arena-view');
      this.letterView = document.getElementById('letter-view');
      this.btnBackArena = document.getElementById('btn-back-arena');
      this.btnFooterReplay = document.getElementById('btn-footer-replay');
      this.hugReady = false;

      // Estado
      this.started = false;
      this.time = 0; // tempo da timeline
      this.idleClock = 0;
      this.lastTs = 0;
      this.flags = {};
      this.shakeMag = 0;
      this.impactFlash = 0;
      this.ropeBounce = 0;
      this.crowdEnergy = 0.16;
      this.ctaShown = false;
      this.muted = false;

      // Entidades & partículas
      this.fans = buildCrowd();
      this.snow = Array.from({ length: 68 }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        vy: 10 + Math.random() * 14,
        vx: -3 + Math.random() * 6,
        size: Math.random() < 0.25 ? 2 : 1,
        alpha: 0.4 + Math.random() * 0.5,
      }));
      this.particles = [];
      this.flashes = [];
      this.gifts = [
        { x: 86, y: 125, w: 7, h: 6, col: '#d4262c', rib: '#f4c95d', vx: 0, vy: 0, r: 0, vr: 0 },
        { x: 96, y: 127, w: 6, h: 5, col: '#2f824d', rib: '#fcf3df', vx: 0, vy: 0, r: 0, vr: 0 },
        { x: 104, y: 124, w: 6, h: 7, col: '#e3ae3b', rib: '#b61f25', vx: 0, vy: 0, r: 0, vr: 0 },
        { x: 81, y: 128, w: 5, h: 4, col: '#3b6db0', rib: '#fcf3df', vx: 0, vy: 0, r: 0, vr: 0 },
      ];
      this.bouncingStar = null;

      this.bindUI();
      requestAnimationFrame((ts) => this.loop(ts));
    }

    bindUI() {
      if (this.btnStart) {
        this.btnStart.addEventListener('click', () => this.start(false));
      }
      if (this.btnStartMuted) {
        this.btnStartMuted.addEventListener('click', () => this.start(true));
      }
      if (this.btnMute) {
        this.btnMute.addEventListener('click', () => this.toggleMute());
      }
      if (this.btnReplay) {
        this.btnReplay.addEventListener('click', () => this.backToArena(true));
      }
      if (this.btnSkip) {
        this.btnSkip.addEventListener('click', () => this.skipToLetter());
      }
      if (this.btnOpenLetter) {
        this.btnOpenLetter.addEventListener('click', () => this.openLetter());
      }
      if (this.btnBackArena) {
        this.btnBackArena.addEventListener('click', () => this.backToArena(true));
      }
      if (this.btnFooterReplay) {
        this.btnFooterReplay.addEventListener('click', () => this.backToArena(true));
      }
    }

    start(startMuted) {
      this.muted = !!startMuted;
      this.updateMuteUI();
      this.started = true;
      this.resetTimeline();
      if (this.startOverlay) this.startOverlay.classList.add('is-leaving');
      if (this.btnSkip) this.btnSkip.classList.remove('is-hidden');
      if (this.btnReplay) this.btnReplay.classList.remove('is-hidden');
      if (this.audio) {
        this.audio.setMuted(this.muted);
        this.audio.startShow();
      }
    }

    replay() {
      this.started = true;
      this.resetTimeline();
      if (this.btnSkip) this.btnSkip.classList.remove('is-hidden');
      if (this.audio) {
        this.audio.setMuted(this.muted);
        this.audio.resetForReplay();
      }
    }

    skipToLetter() {
      this.started = true;
      this.time = T.LETTER_READY + 0.05;
      this.flags = { lift: true, throw: true, impact: true, calm: true, kiss: true, letter: true };
      this.crowdEnergy = 0.28;
      this.shakeMag = 0;
      this.impactFlash = 0;
      this.ropeBounce = 0;
      this.scatterGifts(true);
      this.showCTA();
      if (this.btnSkip) this.btnSkip.classList.add('is-hidden');
      if (this.audio) this.audio.triggerLetterChime();
    }

    resetTimeline() {
      this.time = 0;
      this.flags = {};
      this.shakeMag = 0;
      this.impactFlash = 0;
      this.ropeBounce = 0;
      this.crowdEnergy = 0.16;
      this.ctaShown = false;
      this.particles = [];
      this.bouncingStar = null;
      if (this.letterCta) this.letterCta.classList.add('is-hidden');
      this.gifts = [
        { x: 86, y: 125, w: 7, h: 6, col: '#d4262c', rib: '#f4c95d', vx: 0, vy: 0, r: 0, vr: 0 },
        { x: 96, y: 127, w: 6, h: 5, col: '#2f824d', rib: '#fcf3df', vx: 0, vy: 0, r: 0, vr: 0 },
        { x: 104, y: 124, w: 6, h: 7, col: '#e3ae3b', rib: '#b61f25', vx: 0, vy: 0, r: 0, vr: 0 },
        { x: 81, y: 128, w: 5, h: 4, col: '#3b6db0', rib: '#fcf3df', vx: 0, vy: 0, r: 0, vr: 0 },
      ];
    }

    toggleMute() {
      this.muted = !this.muted;
      this.updateMuteUI();
      if (this.audio) {
        if (!this.audio.initialized && !this.muted && this.started) {
          this.audio.startShow();
        }
        this.audio.setMuted(this.muted);
      }
    }

    updateMuteUI() {
      if (this.muteIcon) this.muteIcon.textContent = this.muted ? '🔇' : '🔊';
      if (this.muteLabel) this.muteLabel.textContent = this.muted ? 'Som: OFF' : 'Som: ON';
    }

    showCTA() {
      if (this.ctaShown) return;
      this.ctaShown = true;
      if (this.letterCta) this.letterCta.classList.remove('is-hidden');
      if (this.btnSkip) this.btnSkip.classList.add('is-hidden');
    }

    openLetter() {
      document.body.classList.add('is-reading-letter');
      if (this.arenaView) this.arenaView.classList.add('is-hidden');
      if (this.letterView) this.letterView.classList.remove('is-hidden');
      if (this.btnSkip) this.btnSkip.classList.add('is-hidden');
      if (this.btnReplay) this.btnReplay.classList.remove('is-hidden');
      // Para completamente os gritos de estádio enquanto a carta é lida!
      if (this.audio) this.audio.enterLetterMode();
      window.scrollTo({ top: 0, behavior: 'auto' });
      if (typeof window.revealLetterItems === 'function') {
        window.revealLetterItems();
      }
    }

    backToArena(shouldReplay) {
      document.body.classList.remove('is-reading-letter');
      if (this.letterView) this.letterView.classList.add('is-hidden');
      if (this.arenaView) this.arenaView.classList.remove('is-hidden');
      window.scrollTo({ top: 0, behavior: 'auto' });
      if (shouldReplay) {
        this.replay();
      }
    }

    scatterGifts(instant = false) {
      const dirs = [
        { vx: -34, vy: -38 },
        { vx: -12, vy: -46 },
        { vx: 22, vy: -42 },
        { vx: -42, vy: -26 },
      ];
      this.gifts.forEach((g, i) => {
        if (instant) {
          g.x += dirs[i].vx * 0.45;
          g.y = 128 + (i % 2) * 3;
          return;
        }
        g.vx = dirs[i].vx;
        g.vy = dirs[i].vy;
      });
    }

    spawnImpactExplosion(cx, cy) {
      // Estrelas, agulhas de pinheiro, bolinhas natalinas e confete da arena!
      const colors = ['#2b753f', '#1c522b', '#419c57', '#d4262c', '#f4c95d', '#3e84d6', '#ff64a6', '#fcf4e3'];
      for (let i = 0; i < 62; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 25 + Math.random() * 95;
        this.particles.push({
          x: cx + (Math.random() - 0.5) * 14,
          y: cy + (Math.random() - 0.5) * 14,
          vx: Math.cos(ang) * spd + 14,
          vy: Math.sin(ang) * spd - 40,
          size: Math.random() < 0.3 ? 3 : 2,
          color: colors[Math.floor(Math.random() * colors.length)],
          gravity: 135,
          life: 1.2 + Math.random() * 1.6,
          maxLife: 2.8,
        });
      }

      // Confetes caindo do teto da arena!
      for (let i = 0; i < 48; i++) {
        this.particles.push({
          x: 20 + Math.random() * 280,
          y: -4 - Math.random() * 30,
          vx: -18 + Math.random() * 36,
          vy: 24 + Math.random() * 36,
          size: 2,
          color: ['#e02c32', '#3da658', '#f4c95d', '#fcf4e3'][i % 4],
          gravity: 16,
          life: 2.5 + Math.random() * 2.0,
          maxLife: 4.5,
        });
      }

      // Estrela dourada da árvore pulando pelo ringue!
      this.bouncingStar = {
        x: cx,
        y: cy - 10,
        vx: -28,
        vy: -78,
        rot: 0,
      };
    }

    spawnHeartSparkles(cx, cy) {
      const cols = ['#ff8ca2', '#ffe9c6', '#f4c95d', '#ff3b5c', '#ffffff'];
      for (let i = 0; i < 24; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 12 + Math.random() * 36;
        this.particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 12,
          size: Math.random() < 0.4 ? 2 : 1,
          color: cols[i % cols.length],
          gravity: 12,
          life: 0.7 + Math.random() * 0.9,
          maxLife: 1.6,
        });
      }
    }

    /* -------------------------------------------------------------------
       Loop & eventos sincronizados com áudio
       ------------------------------------------------------------------- */
    loop(ts) {
      const dt = this.lastTs ? Math.min(0.05, (ts - this.lastTs) / 1000) : 0.016;
      this.lastTs = ts;
      this.idleClock += dt;

      if (this.started) {
        // Hitstop clássico WWE (congelamento breve no impacto!)
        const inHitstop = this.time >= T.IMPACT && this.time < T.HITSTOP_END;
        this.time += inHitstop ? dt * 0.12 : dt;
        this.updateEvents();
      }

      this.updatePhysics(dt);
      this.render();

      requestAnimationFrame((nts) => this.loop(nts));
    }

    updateEvents() {
      const t = this.time;

      if (t >= T.LIFT_TREE && !this.flags.lift) {
        this.flags.lift = true;
        this.scatterGifts(false);
        if (this.audio) this.audio.triggerCrowdLiftSwell();
      }
      if (t >= T.THROW_TREE && !this.flags.throw) {
        this.flags.throw = true;
        if (this.audio) this.audio.triggerTreeThrow();
      }
      if (t >= T.IMPACT && !this.flags.impact) {
        this.flags.impact = true;
        this.shakeMag = 6.5;
        this.impactFlash = 1.0;
        this.ropeBounce = 1.0;
        this.spawnImpactExplosion(190, 112);
        if (this.audio) this.audio.triggerImpactAndCrowdErupt();
      }
      if (t >= T.TURN_WALK && !this.flags.calm) {
        this.flags.calm = true;
        if (this.audio) this.audio.triggerCalmWarmth();
      }
      if (t >= T.BLOW_KISS && !this.flags.kiss) {
        this.flags.kiss = true;
        this.spawnHeartSparkles(160, 74);
        if (this.audio) this.audio.triggerKiss();
      }
      if (t >= T.PULL_LETTER && !this.flags.letter) {
        this.flags.letter = true;
        this.spawnHeartSparkles(148, 86);
        if (this.audio) this.audio.triggerLetterChime();
      }
      if (t >= T.LETTER_READY && !this.ctaShown) {
        this.showCTA();
      }

      // Energia da torcida
      if (t < T.LIFT_TREE) this.crowdEnergy = lerp(this.crowdEnergy, 0.2, 0.08);
      else if (t < T.IMPACT) this.crowdEnergy = lerp(this.crowdEnergy, 0.62, 0.12);
      else if (t < T.TURN_WALK) this.crowdEnergy = lerp(this.crowdEnergy, 1.0, 0.25);
      else if (t < T.PULL_LETTER) this.crowdEnergy = lerp(this.crowdEnergy, 0.45, 0.05);
      else this.crowdEnergy = lerp(this.crowdEnergy, 0.28, 0.04);
    }

    updatePhysics(dt) {
      this.shakeMag = Math.max(0, this.shakeMag - dt * 11.5);
      this.impactFlash = Math.max(0, this.impactFlash - dt * 4.5);
      this.ropeBounce = Math.max(0, this.ropeBounce - dt * 2.2);

      // Neve
      for (const s of this.snow) {
        s.y += s.vy * dt;
        s.x += (s.vx + Math.sin(this.idleClock + s.y * 0.05) * 4) * dt;
        if (s.y > H) { s.y = -2; s.x = Math.random() * W; }
        if (s.x < -2) s.x = W + 2;
        if (s.x > W + 2) s.x = -2;
      }

      // Presentes voando quando ela arranca a árvore
      for (const g of this.gifts) {
        if (g.vx !== 0 || g.vy !== 0) {
          g.x += g.vx * dt;
          g.y += g.vy * dt;
          g.vy += 120 * dt;
          if (g.y > 129) {
            g.y = 129;
            g.vy = -g.vy * 0.35;
            g.vx *= 0.65;
            if (Math.abs(g.vy) < 8) { g.vy = 0; g.vx = 0; }
          }
        }
      }

      // Estrela pulando no ringue
      if (this.bouncingStar) {
        const st = this.bouncingStar;
        st.x += st.vx * dt;
        st.y += st.vy * dt;
        st.vy += 165 * dt;
        st.rot += dt * 7;
        if (st.y > 130) {
          st.y = 130;
          st.vy = -st.vy * 0.45;
          st.vx *= 0.72;
          if (Math.abs(st.vy) < 10) st.vy = 0;
        }
      }

      // Partículas
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += p.gravity * dt;
        if (p.y > 138 && p.gravity > 50 && p.vy > 0) {
          p.y = 138;
          p.vy = -p.vy * 0.28;
          p.vx *= 0.6;
        }
        if (p.life <= 0) this.particles.splice(i, 1);
      }

      // Flashes de câmera da torcida (muito mais fortes na loucura do estádio!)
      const flashChance = 0.08 + this.crowdEnergy * 0.62;
      if (Math.random() < flashChance) {
        this.flashes.push({
          x: Math.random() * W,
          y: 34 + Math.random() * 112,
          life: 0.14 + Math.random() * 0.08,
        });
      }
      for (let i = this.flashes.length - 1; i >= 0; i--) {
        this.flashes[i].life -= dt;
        if (this.flashes[i].life <= 0) this.flashes.splice(i, 1);
      }
    }

    /* -------------------------------------------------------------------
       Renderização completa na resolução pixel art 320x180
       ------------------------------------------------------------------- */
    render() {
      const c = this.bctx;
      const t = this.time;

      c.save();
      c.clearRect(0, 0, W, H);

      // Zoom cinematográfico sutil quando ela vira para nós e entrega a carta!
      let zoom = 1;
      let camX = W / 2;
      let camY = H / 2;
      if (this.started && t >= T.TURN_WALK) {
        const zt = easeInOutQuad((t - T.TURN_WALK) / 2.2);
        zoom = lerp(1, 1.32, zt);
        camX = lerp(W / 2, 160, zt);
        camY = lerp(H / 2, 114, zt);
      }

      // Tremor WWE no impacto!
      const sx = this.shakeMag > 0 ? (Math.random() - 0.5) * 2 * this.shakeMag : 0;
      const sy = this.shakeMag > 0 ? (Math.random() - 0.5) * 2 * this.shakeMag : 0;

      c.translate(Math.round(W / 2 + sx), Math.round(H / 2 + sy));
      c.scale(zoom, zoom);
      c.translate(Math.round(-camX), Math.round(-camY));

      // 1) Fundo da arena e teto
      this.drawArenaBackdrop(c);
      // 2) Palco de Natal RAW ao fundo direito
      this.drawEntranceStage(c);
      // 3) Arquibancadas + público vibrante
      this.drawBleachersAndCrowd(c);
      // 4) Barricadas decoradas com guirlandas
      this.drawBarricades(c);
      // 5) Feixes de holofote volumétricos
      this.drawSpotlights(c);
      // 6) Mesa de comentaristas e escada do ringue
      this.drawRingsideProps(c);
      // 7) Ringue (parte de trás, postes, lona, saia RAW e cordas de trás)
      this.drawRingBase(c);
      // 8) Presentes na lona
      this.drawGifts(c);
      // 9) Atores (árvore, lutadora de preto, lutadora de vermelho)
      this.drawSceneActors(c);
      // 10) Cordas laterais / frontais sutis
      this.drawRingFrontRopes(c);
      // 11) Estrela pulando e partículas (bolinhas, pinheiro, confete)
      this.drawParticles(c);
      // 12) Treliças de luz no teto (primeiro plano alto)
      this.drawTrusses(c);
      // 13) Neve caindo + flashes de câmera
      this.drawSnowAndFlashes(c);
      // 14) Efeito "FATALITY!" no impacto
      if (this.started && t >= T.IMPACT && t < T.IMPACT + 1.35) {
        this.drawImpactBanner(c, t - T.IMPACT);
      }

      c.restore();

      // Holofote quente focado quando ela vira pra nós
      if (this.started && t >= T.FACE_US) {
        const warmth = clamp((t - T.FACE_US) / 0.8, 0, 1) * 0.22;
        const grad = c.createRadialGradient(W * 0.5, H * 0.42, 24, W * 0.5, H * 0.5, 165);
        grad.addColorStop(0, `rgba(255, 224, 155, ${warmth * 0.35})`);
        grad.addColorStop(1, `rgba(18, 8, 12, ${warmth * 1.9})`);
        c.fillStyle = grad;
        c.fillRect(0, 0, W, H);
      }

      // 15) Coração saindo do beijo em direção à câmera (espaço de tela!)
      if (this.started && t >= T.BLOW_KISS && t < T.PULL_LETTER + 0.45) {
        this.drawFloatingKissHeart(c, t - T.BLOW_KISS);
      }

      // 16) Carta selada entregue na frente da tela!
      if (this.started && t >= T.PULL_LETTER) {
        this.drawDeliveredLetter(c, t - T.PULL_LETTER);
      }

      // Flash branco rápido no impacto WWE
      if (this.impactFlash > 0.02) {
        c.fillStyle = `rgba(255, 248, 228, ${this.impactFlash * 0.55})`;
        c.fillRect(0, 0, W, H);
      }

      // Blit final nítido para o canvas exibido
      this.ctx.imageSmoothingEnabled = false;
      this.ctx.clearRect(0, 0, W, H);
      this.ctx.drawImage(this.buf, 0, 0);
    }

    drawArenaBackdrop(c) {
      // Gradiente escuro noturno de estádio
      px(c, 0, 0, W, 38, '#0c080a');
      px(c, 0, 38, W, 42, '#140e12');
      px(c, 0, 80, W, 100, '#1c1518');

      // Chão da arena (concreto escuro)
      px(c, 0, 122, W, 58, '#2b2427');
      px(c, 0, 134, W, 46, '#231c1f');

      // Passarelas nas arquibancadas
      px(c, 0, 35, 198, 2, '#2d2427');
      px(c, 0, 81, 118, 2, '#2b2326');
    }

    drawEntranceStage(c) {
      // Telão gigante RAW Natalino (lado superior direito, como na referência!)
      px(c, 204, 18, 92, 32, '#231719');
      px(c, 206, 20, 88, 28, '#5a1216');
      // Pulso festivo no telão
      const pulse = Math.sin(this.idleClock * (3 + this.crowdEnergy * 10));
      px(c, 208, 22, 84, 24, pulse > 0 ? '#a81e24' : '#85161c');
      // Detalhe luminoso e logo RAW no telão
      for (let i = 0; i < 84; i += 8) {
        px(c, 208 + i, 22, 2, 2, i % 16 === 0 ? '#f4c95d' : '#40b868');
        px(c, 208 + i, 44, 2, 2, i % 16 === 0 ? '#40b868' : '#f4c95d');
      }
      drawMiniText(c, 'RAW', 235, 29, '#fcf3df', 2, 2);

      // Pórtico verde natalino com guirlandas e laços
      px(c, 202, 52, 96, 30, '#295738');
      px(c, 204, 54, 92, 26, '#39734c');
      // Entrada vermelha central
      px(c, 232, 56, 36, 26, '#6e1419');
      px(c, 234, 58, 32, 24, '#b8252a');
      // Brilho dourado na entrada
      px(c, 244, 62, 12, 18, '#f05f46');
      px(c, 247, 66, 6, 12, '#fbd27c');

      // Duas coroas de Natal (wreaths)
      [216, 282].forEach((wx) => {
        px(c, wx - 5, 60, 10, 10, '#1e4a2d');
        px(c, wx - 4, 61, 8, 8, '#3d8f53');
        px(c, wx - 2, 63, 4, 4, '#5a181c');
        px(c, wx - 2, 59, 4, 2, '#e02c32'); // laço
        px(c, wx - 1, 61, 2, 2, '#f4c95d');
      });

      // Bengalas doces (candy canes) nos lados da entrada
      [196, 300].forEach((ccx) => {
        for (let i = 0; i < 14; i++) {
          px(c, ccx, 66 + i, 3, 1, i % 2 === 0 ? '#fcf4e3' : '#d6262c');
        }
        px(c, ccx + 1, 64, 3, 2, '#d6262c');
        px(c, ccx + 3, 65, 2, 2, '#fcf4e3');
      });

      // Rampa com neve nas bordas
      c.fillStyle = '#53474a';
      c.beginPath();
      c.moveTo(222, 82);
      c.lineTo(276, 82);
      c.lineTo(256, 112);
      c.lineTo(208, 112);
      c.closePath();
      c.fill();
      // Neve nas laterais do palco
      px(c, 200, 80, 24, 4, '#ede6d8');
      px(c, 274, 80, 26, 4, '#ede6d8');
      // Luzinhas na entrada
      for (let x = 204; x < 296; x += 6) {
        const col = ((Math.floor(this.idleClock * 4) + x) % 3 === 0) ? '#f4c95d' : ((x % 12 === 0) ? '#ff4a4f' : '#53d177');
        px(c, x, 53, 2, 2, col);
      }
    }

    drawBleachersAndCrowd(c) {
      // Degraus das arquibancadas
      for (let r = 0; r < 5; r++) {
        px(c, 0, 34 + r * 9, 122 - r * 3, 9, r % 2 === 0 ? '#1b1518' : '#251d20');
      }
      for (let r = 0; r < 4; r++) {
        px(c, 122, 40 + r * 8, 80, 8, r % 2 === 0 ? '#191316' : '#221b1e');
      }
      for (let r = 0; r < 5; r++) {
        px(c, 254, 86 + r * 12, 66, 12, r % 2 === 0 ? '#1c1518' : '#261e21');
      }

      // Espectadores pulando conforme a energia do estádio!
      const clk = this.idleClock;
      const e = this.crowdEnergy;
      for (const f of this.fans) {
        const bounceFreq = 2.6 + e * 11.5;
        const rawWave = Math.sin(clk * bounceFreq * f.speed + f.phase);
        const hop = rawWave > 0 ? rawWave * (0.6 + e * 4.4) * f.jumpBias : 0;
        const fx = f.x;
        const fy = Math.round(f.y - hop);

        // Corpo
        px(c, fx - 2, fy, 5, 5, f.shirt);
        // Cabeça
        px(c, fx - 2, fy - 4, 4, 4, f.skin);
        // Cabelo ou gorrinho de Natal!
        if (f.santaHat) {
          px(c, fx - 2, fy - 6, 4, 2, '#d4262c');
          px(c, fx - 2, fy - 5, 4, 1, '#fcf4e3');
          px(c, fx + 2, fy - 6, 1, 1, '#fcf4e3');
        } else {
          px(c, fx - 2, fy - 5, 4, 1, f.hair);
        }

        // Braços levantados na hora da loucura!
        const armsUp = e > 0.48 || rawWave > 0.4;
        if (armsUp) {
          px(c, fx - 3, fy - 2 - (e > 0.7 ? 2 : 0), 1, 4, f.skin);
          px(c, fx + 3, fy - 2 - (e > 0.7 ? 2 : 0), 1, 4, f.skin);
        }

        // Plaquinha da torcida balançando
        if (f.hasSign && (e > 0.35 || rawWave > 0.25)) {
          const sx = fx - 5;
          const sy = fy - 12 - (e > 0.7 ? Math.round(hop * 0.5) : 0);
          px(c, sx, sy, 11, 6, f.signColor);
          px(c, sx, sy, 11, 1, '#3b241c');
          if (f.signText === '♥') {
            px(c, sx + 4, sy + 2, 1, 1, '#d4262c');
            px(c, sx + 6, sy + 2, 1, 1, '#d4262c');
            px(c, sx + 3, sy + 3, 5, 1, '#d4262c');
            px(c, sx + 4, sy + 4, 3, 1, '#d4262c');
            px(c, sx + 5, sy + 5, 1, 1, '#d4262c');
          } else {
            px(c, sx + 2, sy + 2, 7, 2, '#9c1b20');
          }
        }
      }
    }

    drawBarricades(c) {
      // Barricada branca atrás e dos lados
      px(c, 16, 118, 42, 6, '#504749');
      px(c, 260, 118, 46, 6, '#504749');
      // Guirlandinha piscando na barricada esquerda e direita
      for (let x = 20; x < 56; x += 6) {
        px(c, x, 119, 2, 2, '#2d7d47');
        px(c, x + 2, 120, 1, 1, (Math.floor(this.idleClock * 5) + x) % 2 === 0 ? '#ff4a4f' : '#f4c95d');
      }
      for (let x = 264; x < 304; x += 6) {
        px(c, x, 119, 2, 2, '#2d7d47');
        px(c, x + 2, 120, 1, 1, (Math.floor(this.idleClock * 5) + x) % 2 === 0 ? '#f4c95d' : '#ff4a4f');
      }
    }

    drawSpotlights(c) {
      const hype = this.crowdEnergy;
      const sway = Math.sin(this.idleClock * (1.2 + hype * 3.8)) * 18;
      const beams = [
        { tx: 72, ty: 18, bx: 128 + sway, col: `rgba(255, 224, 155, ${0.09 + hype * 0.06})` },
        { tx: 160, ty: 12, bx: 160 - sway * 0.4, col: `rgba(255, 240, 200, ${0.11 + hype * 0.06})` },
        { tx: 248, ty: 18, bx: 196 - sway, col: `rgba(220, 62, 66, ${0.06 + hype * 0.14})` },
        { tx: 112, ty: 14, bx: 174 + sway * 0.7, col: `rgba(52, 191, 98, ${0.05 + hype * 0.12})` },
      ];
      for (const b of beams) {
        c.fillStyle = b.col;
        c.beginPath();
        c.moveTo(b.tx - 4, b.ty);
        c.lineTo(b.tx + 4, b.ty);
        c.lineTo(b.bx + 44, 152);
        c.lineTo(b.bx - 44, 152);
        c.closePath();
        c.fill();
      }
    }

    drawRingsideProps(c) {
      // Mesa de transmissão (canto inferior esquerdo, igual à imagem!)
      px(c, 18, 142, 42, 4, '#6b6568');
      px(c, 18, 146, 42, 12, '#3d373a');
      px(c, 22, 148, 34, 8, '#282325');
      // Monitores
      px(c, 25, 140, 7, 3, '#1e1a1c');
      px(c, 26, 141, 5, 1, '#58c0e8');
      px(c, 42, 140, 7, 3, '#1e1a1c');
      px(c, 43, 141, 5, 1, '#e85858');

      // Escada de aço do ringue (canto inferior direito!)
      px(c, 258, 134, 10, 14, '#7d7a7f');
      px(c, 258, 134, 10, 2, '#b6b3b8');
      px(c, 261, 139, 10, 12, '#6d6a6f');
      px(c, 261, 139, 10, 2, '#a3a0a6');
      px(c, 264, 144, 10, 9, '#57545a');
      px(c, 264, 144, 10, 2, '#928f96');
    }

    drawRingBase(c) {
      const ropeJiggle = this.ropeBounce > 0 ? Math.sin(this.idleClock * 60) * this.ropeBounce * 2.2 : 0;

      // Sombra embaixo do ringue
      px(c, 48, 165, 224, 5, 'rgba(0,0,0,0.45)');

      // Lona branca do ringue (trapézio 2.5D)
      c.fillStyle = '#ece5d8';
      c.beginPath();
      c.moveTo(74, 106);
      c.lineTo(246, 106);
      c.lineTo(268, 144);
      c.lineTo(52, 144);
      c.closePath();
      c.fill();

      // Borda/sombra da lona
      c.fillStyle = '#d3c9b9';
      c.beginPath();
      c.moveTo(74, 106);
      c.lineTo(246, 106);
      c.lineTo(248, 111);
      c.lineTo(72, 111);
      c.closePath();
      c.fill();

      // Logo "W" sutil e achatado em perspectiva no centro da lona (acima dos pés)
      pLine(c, 146, 117, 152, 125, '#a89f94', 2);
      pLine(c, 152, 125, 160, 119, '#a89f94', 2);
      pLine(c, 160, 119, 168, 125, '#a89f94', 2);
      pLine(c, 168, 125, 174, 117, '#a89f94', 2);

      // Saia preta/natalina frontal do ringue (igual ao RAW da imagem!)
      px(c, 52, 144, 216, 22, '#171214');
      px(c, 52, 144, 216, 2, '#d4262c');
      // Listras natalinas diagonais verde/vermelho/branco nos cantos
      for (let i = 0; i < 6; i++) {
        px(c, 54 + i * 5, 147, 3, 18, i % 2 === 0 ? '#2b7341' : '#c92329');
        px(c, 236 + i * 5, 147, 3, 18, i % 2 === 0 ? '#c92329' : '#2b7341');
      }
      // Painel central RAW
      px(c, 106, 146, 108, 18, '#1a0e10');
      drawMiniText(c, 'RAW', 139, 149, '#e02930', 3, 2);
      drawMiniText(c, 'RAW', 138, 148, '#ff4d52', 3, 2);
      // Luzinhas natalinas piscando ao longo da saia!
      for (let x = 56; x < 264; x += 8) {
        const idx = (Math.floor(this.idleClock * 5) + Math.floor(x / 8)) % 3;
        const col = idx === 0 ? '#f4c95d' : idx === 1 ? '#ff4d52' : '#4ec971';
        px(c, x, 145, 2, 2, col);
      }

      // Postes de trás
      px(c, 72, 74, 4, 34, '#241f22');
      px(c, 244, 74, 4, 34, '#241f22');
      // Turnbuckle pads traseiros
      [78, 86, 94].forEach((ry, i) => {
        const pc = i === 0 ? '#d4262c' : i === 1 ? '#fcf4e3' : '#2b7341';
        px(c, 75, ry, 4, 4, pc);
        px(c, 241, ry, 4, 4, pc);
      });

      // Cordas de trás (vermelho / branco / vermelho)
      pLine(c, 76, 80 + ropeJiggle, 244, 80 + ropeJiggle, '#e02930', 2);
      pLine(c, 76, 88 - ropeJiggle * 0.7, 244, 88 - ropeJiggle * 0.7, '#f2ece1', 1);
      pLine(c, 76, 96 + ropeJiggle * 0.8, 244, 96 + ropeJiggle * 0.8, '#e02930', 2);

      // Cordas laterais
      [80, 88, 96].forEach((ry, i) => {
        const col = i === 1 ? '#f2ece1' : '#e02930';
        const frontY = ry + 32 + (i % 2 === 0 ? ropeJiggle * 0.6 : -ropeJiggle * 0.6);
        pLine(c, 74, ry, 52, frontY, col, i === 1 ? 1 : 2);
        pLine(c, 246, ry, 268, frontY, col, i === 1 ? 1 : 2);
      });
    }

    drawRingFrontRopes(c) {
      const ropeJiggle = this.ropeBounce > 0 ? Math.sin(this.idleClock * 60) * this.ropeBounce * 2 : 0;
      // Postes frontais (na frente dos lados, nunca bloqueando o centro)
      px(c, 49, 106, 5, 39, '#1f1b1e');
      px(c, 266, 106, 5, 39, '#1f1b1e');
      [110, 118, 126].forEach((ry, i) => {
        const pc = i === 0 ? '#d4262c' : i === 1 ? '#fcf4e3' : '#2b7341';
        px(c, 53, ry, 4, 4, pc);
        px(c, 263, ry, 4, 4, pc);
      });
      // Cordas frontais translúcidas para deixar beijo/coração/carta 100% livres!
      c.save();
      c.globalAlpha = this.time >= T.TURN_WALK ? 0.16 : 0.42;
      pLine(c, 54, 112 + ropeJiggle, 266, 112 + ropeJiggle, '#e02930', 1);
      pLine(c, 54, 120 - ropeJiggle * 0.5, 266, 120 - ropeJiggle * 0.5, '#fcf4e3', 1);
      pLine(c, 54, 128 + ropeJiggle * 0.6, 266, 128 + ropeJiggle * 0.6, '#e02930', 1);
      c.restore();
    }

    drawGifts(c) {
      for (const g of this.gifts) {
        px(c, g.x, g.y, g.w, g.h, g.col);
        px(c, g.x + Math.floor(g.w / 2), g.y, 1, g.h, g.rib);
        px(c, g.x, g.y + Math.floor(g.h / 2), g.w, 1, g.rib);
        px(c, g.x + Math.floor(g.w / 2) - 1, g.y - 1, 3, 1, g.rib);
      }
    }

    /* -------------------------------------------------------------------
       Coreografia dos personagens + árvore de Natal!
       ------------------------------------------------------------------- */
    drawSceneActors(c) {
      const t = this.time;
      const idle = this.idleClock;

      // Posições padrão
      let redX = 128, redY = 128, redPose = 'idle', redFlip = false;
      let blkX = 186, blkY = 128, blkPose = 'idle', blkFlip = true, blkAngle = 0;
      let treeX = 95, treeY = 126, treeAngle = 0, treeHasStar = true, treeVisible = true;

      if (!this.started || t < T.WALK_TO_TREE) {
        // Face-off inicial!
        redX = 128;
        redY = 128 + Math.round(Math.sin(idle * 6) * 0.8);
        blkX = 186;
        blkY = 128 + Math.round(Math.cos(idle * 6) * 0.8);
      } else if (t < T.GRAB_TREE) {
        // Mulher de vermelho caminha até a árvore!
        const p = easeInOutQuad((t - T.WALK_TO_TREE) / (T.GRAB_TREE - T.WALK_TO_TREE));
        redX = lerp(128, 108, p);
        redFlip = true; // vira pra esquerda rumo à árvore
        redPose = Math.floor(t * 9) % 2 === 0 ? 'walk1' : 'walk2';
        blkX = 186;
        blkPose = 'idle';
      } else if (t < T.LIFT_TREE) {
        // Agarra a árvore!
        redX = 104;
        redFlip = true;
        redPose = 'grab';
        const rattle = Math.sin(t * 45) * 1.4;
        treeX = 95 + rattle;
        blkX = 186;
        blkPose = 'idle';
      } else if (t < T.THROW_TREE) {
        // ERGUE A ÁRVORE INTEIRA ACIMA DA CABEÇA! (igual WWE!)
        const p = easeOutCubic((t - T.LIFT_TREE) / 0.55);
        redX = lerp(104, 122, p);
        redFlip = false; // vira pra oponente com a árvore no alto!
        redPose = 'lift';
        treeX = redX + 2;
        treeY = lerp(124, 90, p) + Math.sin(t * 28) * 1.1;
        treeAngle = lerp(0, -0.18, p) + Math.sin(t * 16) * 0.05;
        blkX = 188;
        blkPose = 'surprised';
      } else if (t < T.IMPACT) {
        // ARREMESSA A ÁRVORE COM TUDO!
        const p = easeInOutQuad((t - T.THROW_TREE) / (T.IMPACT - T.THROW_TREE));
        redX = 122 + (p < 0.3 ? p * 20 : 6);
        redPose = 'throw';
        treeX = lerp(126, 186, p);
        treeY = lerp(90, 108, p) - Math.sin(p * Math.PI) * 18;
        treeAngle = lerp(0.3, 1.85, p);
        blkX = 188;
        blkPose = 'surprised';
      } else if (t < T.TAUNT) {
        // IMPACTO E NOCAUTE!
        const p = clamp((t - T.IMPACT) / 0.72, 0, 1);
        redX = 128;
        redPose = t > T.IMPACT + 0.35 ? 'taunt' : 'throw';

        // Lutadora de preto voa e cai quicando!
        const fall = easeOutCubic(p);
        blkX = lerp(188, 218, fall);
        blkY = 128 - Math.sin(clamp(p / 0.65, 0, 1) * Math.PI) * 20;
        if (p > 0.65) {
          const bp = (p - 0.65) / 0.35;
          blkY = 129 - Math.sin(bp * Math.PI) * 5;
        }
        blkAngle = lerp(0.3, Math.PI * 0.49, fall);
        blkPose = p < 0.25 ? 'hit' : 'cry';

        // Árvore quica caída ao lado/por cima do torso dela (deixando o rosto chorando visível!)
        treeHasStar = false;
        treeX = lerp(186, 198, easeOutCubic(p));
        treeY = lerp(108, 128, easeOutCubic(p)) - Math.sin(clamp(p / 0.55, 0, 1) * Math.PI) * 10;
        treeAngle = lerp(1.85, 1.52, easeOutCubic(p));
      } else if (t < T.TURN_WALK) {
        // Pose de vitória enquanto a arena comemora (e a outra chora embaixo da árvore!)
        redX = 128;
        redPose = 'taunt';
        blkX = 218; blkY = 129; blkAngle = Math.PI * 0.49; blkPose = 'cry';
        treeX = 198; treeY = 128; treeAngle = 1.52; treeHasStar = false;
      } else if (t < T.FACE_US) {
        // Caminha para a frente-centro e vira para nós!
        const p = easeInOutQuad((t - T.TURN_WALK) / (T.FACE_US - T.TURN_WALK));
        redX = lerp(128, 160, p);
        redY = lerp(128, 136, p);
        redPose = Math.floor(t * 8) % 2 === 0 ? 'walk1' : 'walk2';
        blkX = 218; blkY = 129; blkAngle = Math.PI * 0.49; blkPose = 'cry';
        treeX = 198; treeY = 128; treeAngle = 1.52; treeHasStar = false;
      } else if (t < T.BLOW_KISS) {
        // Vira de frente para nós e sorri
        redX = 160; redY = 136; redPose = 'front';
        blkX = 218; blkY = 129; blkAngle = Math.PI * 0.49; blkPose = 'cry';
        treeX = 198; treeY = 128; treeAngle = 1.52; treeHasStar = false;
      } else if (t < T.PULL_LETTER) {
        // Pisca e manda um beijinho!!
        redX = 160; redY = 136; redPose = 'kiss';
        blkX = 218; blkY = 129; blkAngle = Math.PI * 0.49; blkPose = 'cry';
        treeX = 198; treeY = 128; treeAngle = 1.52; treeHasStar = false;
      } else {
        // Dá um passinho pro lado esquerdo e estende a carta ao lado dela!
        const p = easeOutCubic(clamp((t - T.PULL_LETTER) / 0.65, 0, 1));
        redX = lerp(160, 124, p);
        redY = 136;
        redPose = 'letter';
        blkX = 218; blkY = 129; blkAngle = Math.PI * 0.49; blkPose = 'cry';
        treeX = 198; treeY = 128; treeAngle = 1.52; treeHasStar = false;
      }

      // Sombras no tablado
      px(c, redX - 8, redY - 1, 16, 3, 'rgba(20,12,12,0.3)');
      px(c, blkX - 10, (blkPose === 'ko' || blkPose === 'cry') ? 129 : blkY - 1, (blkPose === 'ko' || blkPose === 'cry') ? 24 : 16, 3, 'rgba(20,12,12,0.28)');

      // Ordem de profundidade: árvore caída fica atrás/junto da oponente
      if (t >= T.IMPACT) {
        this.drawBlackWrestler(c, blkX, blkY, blkPose, blkFlip, blkAngle);
        if (treeVisible) this.drawTree(c, treeX, treeY, treeAngle, treeHasStar);
        this.drawRedWrestler(c, redX, redY, redPose, redFlip);
      } else {
        this.drawBlackWrestler(c, blkX, blkY, blkPose, blkFlip, blkAngle);
        this.drawRedWrestler(c, redX, redY, redPose, redFlip);
        if (treeVisible) this.drawTree(c, treeX, treeY, treeAngle, treeHasStar);
      }

      // Speed lines quando a árvore voa!
      if (this.started && t >= T.THROW_TREE && t < T.IMPACT) {
        for (let i = 0; i < 6; i++) {
          const ly = treeY - 12 + i * 5;
          px(c, treeX - 24 - (i % 3) * 6, ly, 16, 1, '#fff6d6');
        }
      }

      // "!" de susto em cima da mulher de preto quando ela vê a árvore levantada!
      if (this.started && t >= T.LIFT_TREE + 0.15 && t < T.IMPACT) {
        const bounce = Math.round(Math.sin(t * 24) * 2);
        px(c, blkX - 3, blkY - 46 + bounce, 7, 9, '#fcf3df');
        px(c, blkX - 1, blkY - 44 + bounce, 3, 4, '#d4262c');
        px(c, blkX - 1, blkY - 39 + bounce, 3, 1, '#d4262c');
      }

      // Gotinhas de lágrima pulando enquanto ela chora triste embaixo da árvore!
      if (this.started && t >= T.IMPACT + 0.55) {
        const weepPulse = Math.floor(idle * 6) % 3;
        const dropOffset = (idle * 18) % 10;
        const tx = blkX + 30; // perto do rostinho caído virado pra cima
        const ty = 123;
        px(c, tx - 1, ty - dropOffset * 0.35 + (dropOffset > 5 ? 3 : 0), 2, 2, '#6bd0ff');
        px(c, tx + 2, ty - ((dropOffset + 4) % 10) * 0.35 + (((dropOffset + 4) % 10) > 5 ? 3 : 0), 2, 2, '#9ce2ff');
        // Pequena poça de lágrimazinha na lona
        if (weepPulse !== 0) {
          px(c, tx - 2, 130, 6, 1, 'rgba(107, 208, 255, 0.72)');
        }
        // Estrelinha de tontura nos primeiros segundos
        if (t < T.TURN_WALK) {
          for (let i = 0; i < 2; i++) {
            const ang = idle * 5 + i * Math.PI;
            px(c, blkX + 26 + Math.cos(ang) * 6, 118 + Math.sin(ang) * 2, 2, 2, '#f4c95d');
          }
        }
      }
    }

    /* -------------------------------------------------------------------
       Árvore de Natal pixel art rica (estrela, luzinhas, bolinhas, tronco)
       ------------------------------------------------------------------- */
    drawTree(c, x, y, angle, hasStar) {
      c.save();
      c.translate(Math.round(x), Math.round(y));
      c.rotate(angle);

      // Tronco marrom
      px(c, -2, -6, 5, 6, '#5c3620');
      px(c, -1, -6, 2, 6, '#7a4b2e');

      // Camadas fofas de pinheiro (do maior embaixo pro topo)
      const tiers = [
        { y: -12, w: 22, h: 6, col: '#184a29', hi: '#2b7843' },
        { y: -18, w: 18, h: 6, col: '#1c542e', hi: '#348c4f' },
        { y: -24, w: 14, h: 6, col: '#1f5e33', hi: '#399956' },
        { y: -30, w: 10, h: 6, col: '#246b3a', hi: '#41a85f' },
        { y: -35, w: 6, h: 5, col: '#2a7842', hi: '#4db86c' },
        { y: -38, w: 2, h: 3, col: '#348c4f', hi: '#61c97f' },
      ];
      for (const tr of tiers) {
        const half = Math.floor(tr.w / 2);
        px(c, -half, tr.y, tr.w, tr.h, tr.col);
        px(c, -half + 2, tr.y + 1, tr.w - 4, 2, tr.hi);
        // Pontinhas festivas
        px(c, -half - 1, tr.y + tr.h - 2, 2, 2, tr.col);
        px(c, half - 1, tr.y + tr.h - 2, 2, 2, tr.col);
      }

      // Guirlandinha dourada
      pLine(c, -7, -11, 6, -13, '#f4c95d', 1);
      pLine(c, -6, -19, 5, -21, '#f4c95d', 1);
      pLine(c, -4, -27, 3, -29, '#f4c95d', 1);

      // Bolinhas e luzinhas piscando!
      const blink = Math.floor(this.idleClock * 6);
      const ornaments = [
        [-7, -9, '#e02930'], [4, -10, '#f4c95d'], [-2, -14, '#4c99e6'],
        [6, -15, '#e02930'], [-5, -17, '#f4c95d'], [2, -21, '#e02930'],
        [-3, -24, '#ff73b8'], [3, -26, '#f4c95d'], [-1, -31, '#e02930'],
      ];
      ornaments.forEach(([ox, oy, col], i) => {
        px(c, ox, oy, 2, 2, (blink + i) % 4 === 0 ? '#fff5cf' : col);
      });

      // Estrela dourada no topo
      if (hasStar) {
        px(c, -1, -44, 3, 5, '#f4c95d');
        px(c, -3, -42, 7, 1, '#fff3bf');
        px(c, -2, -43, 5, 3, '#f7d56e');
        px(c, 0, -42, 1, 1, '#ffffff');
      }

      c.restore();
    }

    /* -------------------------------------------------------------------
       Mulher de Vermelho (boné vermelho pra trás, cabelo castanho longo,
       top vermelho brilhante, short vermelho, botas vermelhas altas!)
       ------------------------------------------------------------------- */
    drawRedWrestler(c, x, y, pose, flipX) {
      c.save();
      c.translate(Math.round(x), Math.round(y));
      if (flipX) c.scale(-1, 1);

      const skin = '#dc9f74';
      const skinHi = '#ebb38a';
      const red = '#d92229';
      const redDark = '#94141a';
      const hair = '#592e1a';
      const hairHi = '#874c2c';
      const white = '#fcf4e3';
      const sparkle = '#ff8c8c';

      const walkOff = pose === 'walk1' ? 2 : pose === 'walk2' ? -2 : 0;
      const frontView = pose === 'front' || pose === 'kiss' || pose === 'letter';

      // Pernas e botas altas vermelhas!
      px(c, -5 + walkOff, -14, 4, 5, skin); // coxa esq
      px(c, 1 - walkOff, -14, 4, 5, skin);  // coxa dir
      // Botas altas vermelhas com detalhe branco
      px(c, -5 + walkOff, -10, 4, 10, red);
      px(c, -5 + walkOff, -2, 5, 2, redDark);
      px(c, -4 + walkOff, -8, 1, 5, white); // cadarço
      px(c, 1 - walkOff, -10, 4, 10, red);
      px(c, 1 - walkOff, -2, 5, 2, redDark);
      px(c, 2 - walkOff, -8, 1, 5, white);

      // Short vermelho com faixa branca
      px(c, -6, -18, 12, 5, red);
      px(c, -6, -18, 12, 1, white);
      px(c, -2, -16, 4, 1, sparkle);

      // Cintura / barriga
      px(c, -4, -21, 8, 3, skin);
      // Cabelo longo castanho caindo atrás dos ombros
      px(c, -8, -32, 4, 14, hair);
      px(c, -7, -30, 2, 10, hairHi);
      if (frontView) {
        px(c, 4, -32, 4, 14, hair);
        px(c, 5, -30, 2, 10, hairHi);
      }

      // Top vermelho brilhante
      px(c, -5, -26, 10, 5, red);
      px(c, -4, -25, 8, 2, sparkle);
      px(c, -3, -24, 6, 1, white); // detalhe estampado

      // Braços conforme pose
      if (pose === 'lift') {
        // Erguendo a árvore bem alto!
        px(c, -8, -35, 3, 10, skin);
        px(c, 5, -35, 3, 10, skin);
        px(c, -8, -36, 3, 2, red);
        px(c, 5, -36, 3, 2, red);
      } else if (pose === 'throw') {
        // Jogando com força pra direita!
        px(c, -7, -25, 3, 7, skin);
        px(c, 5, -27, 8, 3, skin);
        px(c, 11, -27, 2, 3, red);
      } else if (pose === 'taunt') {
        // Comemorando com os braços erguidos!
        const pump = Math.round(Math.sin(this.idleClock * 16) * 1.5);
        px(c, -8, -34 + pump, 3, 9, skin);
        px(c, 5, -34 - pump, 3, 9, skin);
        px(c, -8, -35 + pump, 3, 2, red);
        px(c, 5, -35 - pump, 3, 2, red);
      } else if (pose === 'grab') {
        px(c, 5, -25, 6, 3, skin);
        px(c, -6, -24, 3, 6, skin);
      } else if (pose === 'kiss') {
        // Mão esquerda na cintura, mão direita soprando o beijo!
        px(c, -8, -24, 3, 7, skin);
        px(c, 4, -28, 4, 3, skin);
        px(c, 5, -31, 3, 3, skinHi); // perto da boca
      } else if (pose === 'letter') {
        // Mão esquerda na cintura, direita estendida entregando a carta!
        px(c, -8, -24, 3, 7, skin);
        px(c, 5, -26, 8, 3, skin);
        px(c, 11, -27, 4, 5, '#fcf4e3'); // mini carta saindo da mão
        px(c, 12, -25, 2, 1, '#d4262c');
      } else {
        // Idle / walk
        px(c, -7, -25, 3, 8, skin);
        px(c, 4, -25, 3, 8, skin);
        px(c, 5, -19, 2, 2, red);
      }

      // Cabeça & rosto
      px(c, -4, -34, 8, 8, skin);
      px(c, -3, -33, 6, 6, skinHi);

      // Expressões faciais
      if (frontView) {
        if (pose === 'kiss') {
          // Piscadinha + olhinho fofo + boquinha de beijo!
          px(c, -3, -31, 2, 1, '#1d1210'); // piscando
          px(c, 1, -31, 2, 2, '#1d1210');
          px(c, 2, -31, 1, 1, '#ffffff');
          px(c, -1, -28, 2, 2, '#d92f42'); // beijinho!
          px(c, -4, -29, 1, 1, '#f08989'); // bochecha corada
          px(c, 3, -29, 1, 1, '#f08989');
        } else {
          // Sorriso doce olhando pra gente
          px(c, -3, -31, 2, 2, '#1d1210');
          px(c, 1, -31, 2, 2, '#1d1210');
          px(c, -1, -28, 3, 1, '#c93440');
          px(c, -4, -29, 1, 1, '#f08989');
          px(c, 3, -29, 1, 1, '#f08989');
        }
      } else {
        // Olhando pro lado (oponente)
        px(c, 1, -31, 2, 2, '#1d1210');
        px(c, -1, -28, 3, 1, '#b62b38');
      }

      // Boné vermelho pra trás (marca registrada da referência!)
      px(c, -5, -37, 10, 4, red);
      px(c, -4, -38, 8, 2, '#f03e44');
      px(c, -9, -35, 5, 2, redDark); // aba virada pra trás!
      px(c, -1, -36, 3, 1, white);   // detalhe frontal do boné

      c.restore();
    }

    /* -------------------------------------------------------------------
       Mulher de Preto (cabelo preto longo, top preto com estampa rosa,
       short jeans, pulseiras rosa, botas pretas com detalhe rosa!)
       ------------------------------------------------------------------- */
    drawBlackWrestler(c, x, y, pose, flipX, angle) {
      c.save();
      c.translate(Math.round(x), Math.round(y));
      if (angle) c.rotate(angle);
      if (flipX) c.scale(-1, 1);

      const skin = '#e6bd9d';
      const hair = '#16131c';
      const hairHi = '#322b40';
      const black = '#221f26';
      const denim = '#3d5c85';
      const pink = '#ff5ca8';

      // Flash branco no instante do impacto!
      const hitWhite = pose === 'hit' && Math.floor(this.idleClock * 30) % 2 === 0;

      // Pernas e botas pretas com detalhes rosa
      px(c, -5, -14, 4, 6, hitWhite ? '#fff' : skin);
      px(c, 1, -14, 4, 6, hitWhite ? '#fff' : skin);
      px(c, -5, -9, 4, 9, hitWhite ? '#fff' : black);
      px(c, -4, -7, 2, 1, pink); // joelheira / cadarço rosa
      px(c, -4, -4, 2, 1, pink);
      px(c, 1, -9, 4, 9, hitWhite ? '#fff' : black);
      px(c, 2, -7, 2, 1, pink);
      px(c, 2, -4, 2, 1, pink);

      // Short jeans azul
      px(c, -5, -18, 10, 5, hitWhite ? '#fff' : denim);
      px(c, -5, -18, 10, 1, '#263a54');

      // Cintura
      px(c, -4, -21, 8, 3, hitWhite ? '#fff' : skin);

      // Cabelo preto longo ondulado
      px(c, -8, -32, 4, 15, hair);
      px(c, -7, -29, 2, 10, hairHi);

      // Top preto com detalhe rosa
      px(c, -5, -26, 10, 5, hitWhite ? '#fff' : black);
      px(c, -2, -25, 4, 3, pink);
      px(c, -1, -24, 2, 1, '#ffd0e6');

      // Braços com pulseiras rosa
      if (pose === 'surprised' || pose === 'hit') {
        px(c, -8, -32, 3, 9, skin);
        px(c, -8, -30, 3, 2, pink);
        px(c, 5, -32, 3, 9, skin);
        px(c, 5, -30, 3, 2, pink);
      } else if (pose === 'cry') {
        // Mãozinhas enxugando as lágrimas soluçando!
        const sob = Math.round(Math.sin(this.idleClock * 16) * 0.9);
        px(c, -7, -28 + sob, 3, 6, skin);
        px(c, -7, -26 + sob, 3, 2, pink);
        px(c, 4, -29 - sob, 3, 6, skin);
        px(c, 4, -27 - sob, 3, 2, pink);
      } else if (pose === 'ko') {
        px(c, -8, -24, 3, 7, skin);
        px(c, -8, -20, 3, 2, pink);
        px(c, 5, -24, 3, 7, skin);
        px(c, 5, -20, 3, 2, pink);
      } else {
        px(c, -7, -25, 3, 7, skin);
        px(c, -7, -21, 3, 2, pink);
        px(c, 4, -26, 4, 4, skin);
        px(c, 6, -26, 2, 2, pink);
      }

      // Cabeça & cabelo no topo
      const headSob = pose === 'cry' ? Math.round(Math.sin(this.idleClock * 15) * 0.6) : 0;
      px(c, -4, -34 + headSob, 8, 8, hitWhite ? '#fff' : skin);
      px(c, -5, -36 + headSob, 10, 4, hair);
      px(c, -3, -35 + headSob, 3, 1, hairHi);

      if (pose === 'cry') {
        // Olhinhos tristes apertados chorando rios de lágrimas azuis!
        const tearStream = (Math.floor(this.idleClock * 10) % 2);
        px(c, -2, -31 + headSob, 2, 1, '#1d1210');
        px(c, 1, -31 + headSob, 2, 1, '#1d1210');
        // Lágrimas escorrendo do cantinho dos olhos
        px(c, -2, -30 + headSob, 1, 3 + tearStream, '#58caff');
        px(c, 2, -30 + headSob, 1, 4 - tearStream, '#8ce0ff');
        px(c, -3, -29 + headSob, 1, 1, '#f08fa8');
        // Boquinha aberta chorando / soluçando
        px(c, -1, -28 + headSob, 3, 2, '#91293d');
        px(c, 0, -28 + headSob, 1, 1, '#ffd4e0');
      } else if (pose === 'ko') {
        // Olhinhos X X clássicos de nocaute!
        px(c, 0, -31, 1, 1, '#1d1210'); px(c, 2, -31, 1, 1, '#1d1210');
        px(c, 1, -30, 1, 1, '#1d1210');
        px(c, 0, -29, 1, 1, '#1d1210'); px(c, 2, -29, 1, 1, '#1d1210');
        px(c, 0, -27, 2, 1, '#8b3e4c');
      } else if (pose === 'surprised' || pose === 'hit') {
        // Olhos arregalados + boca em O!
        px(c, 0, -32, 3, 3, '#fff');
        px(c, 1, -31, 1, 1, '#111');
        px(c, 1, -28, 2, 2, '#9e2b3f');
      } else {
        px(c, 1, -31, 2, 2, '#1d1210');
        px(c, 0, -28, 3, 1, '#8c3b4c');
      }

      c.restore();
    }

    drawParticles(c) {
      for (const p of this.particles) {
        c.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
        px(c, p.x, p.y, p.size, p.size, p.color);
      }
      c.globalAlpha = 1;

      if (this.bouncingStar) {
        const s = this.bouncingStar;
        c.save();
        c.translate(Math.round(s.x), Math.round(s.y));
        c.rotate(s.rot);
        px(c, -1, -3, 3, 7, '#f4c95d');
        px(c, -3, -1, 7, 3, '#fff3bf');
        px(c, -1, -1, 3, 3, '#ffffff');
        c.restore();
      }
    }

    drawTrusses(c) {
      // Treliças metálicas superiores com luzinhas de Natal (idênticas à referência!)
      px(c, 24, 4, 272, 4, '#2f2c30');
      for (let x = 28; x < 292; x += 12) {
        px(c, x, 4, 2, 7, '#4d484f');
        const mod = (Math.floor(this.idleClock * 4) + x) % 3;
        px(c, x + 4, 8, 2, 2, mod === 0 ? '#ff4a4f' : mod === 1 ? '#45cc71' : '#f4c95d');
      }
      // Canhões de luz
      [68, 112, 158, 206, 248].forEach((lx) => {
        px(c, lx - 3, 10, 6, 4, '#1a171a');
        px(c, lx - 1, 13, 2, 2, '#fff0c2');
      });
    }

    drawSnowAndFlashes(c) {
      // Flocos de neve
      for (const s of this.snow) {
        c.globalAlpha = s.alpha;
        px(c, s.x, s.y, s.size, s.size, '#fcf4e3');
      }
      c.globalAlpha = 1;

      // Flashes de câmera da multidão
      for (const f of this.flashes) {
        const a = clamp(f.life / 0.18, 0, 1);
        c.globalAlpha = a * 0.85;
        px(c, f.x - 1, f.y - 1, 3, 3, '#ffffff');
        px(c, f.x - 3, f.y, 7, 1, '#fff6cc');
        px(c, f.x, f.y - 3, 1, 7, '#fff6cc');
      }
      c.globalAlpha = 1;
    }

    drawImpactBanner(c, dt) {
      // Starburst estilo Mortal Kombat / WWE anunciando FATALITY!
      const scale = dt < 0.14 ? lerp(0.45, 1.12, dt / 0.14) : lerp(1.12, 0.98, clamp((dt - 0.14) / 0.4, 0, 1));
      const alpha = dt > 0.92 ? clamp(1 - (dt - 0.92) / 0.43, 0, 1) : 1;
      c.save();
      c.globalAlpha = alpha;
      c.translate(160, 62);
      c.scale(scale, scale);

      // Faixa dramática escura com borda vermelha e dourada
      px(c, -66, -12, 132, 24, '#1b0709');
      px(c, -68, -10, 136, 20, '#d4222c');
      px(c, -64, -9, 128, 18, '#26080b');
      px(c, -64, -9, 128, 1, '#f4c95d');
      px(c, -64, 8, 128, 1, '#f4c95d');

      // "FATALITY!" nítido em pixel art (width = 33*2 = 66px -> começa em -33)
      drawMiniText(c, 'FATALITY!', -32, -4, '#8c0f15', 2, 1);
      drawMiniText(c, 'FATALITY!', -33, -5, '#ff333b', 2, 1);
      drawMiniText(c, 'FATALITY!', -33, -6, '#fff0c4', 2, 1);
      c.restore();
    }

    drawFloatingKissHeart(c, dt) {
      // Coração pixelado subindo bem acima do boné (rosto e beijo 100% visíveis!)
      const p = clamp(dt / 1.4, 0, 1);
      const scale = dt < 0.75 ? Math.max(1, Math.round(lerp(1, 3, easeOutBack(dt / 0.65)))) : 3;
      const hx = 160 + Math.sin(dt * 4.8) * 6;
      const hy = lerp(66, 30, easeOutCubic(p)) - Math.sin(dt * 7) * 1.8;
      const alpha = dt > 1.55 ? clamp(1 - (dt - 1.55) / 0.55, 0, 1) : 1;

      c.save();
      c.globalAlpha = alpha;
      const drawW = HEART_BIG[0].length * scale;
      const drawH = HEART_BIG.length * scale;
      drawMap(c, HEART_BIG, HEART_PAL, hx - drawW / 2, hy - drawH / 2, false, scale);

      // Mini coraçõezinhos satélites
      if (dt > 0.2) {
        const sOff = Math.sin(dt * 6) * 4;
        drawMap(c, HEART_SMALL, HEART_PAL, hx - drawW * 0.7 - 6, hy - 4 + sOff, false, 1);
        drawMap(c, HEART_SMALL, HEART_PAL, hx + drawW * 0.62, hy - 8 - sOff, false, 1);
      }
      c.restore();
    }

    drawDeliveredLetter(c, dt) {
      // Envelope de Natal sai da mão dela (esq) e flutua ao lado direito (sem cobrir o rosto!)
      const tPop = clamp(dt / 0.85, 0, 1);
      const pop = easeOutBack(tPop);
      const hover = Math.sin(dt * 3.1) * 2.2;
      const cx = lerp(136, 198, easeOutCubic(tPop));
      const cy = lerp(90, 72, easeOutCubic(tPop)) + hover;

      const ew = Math.round(lerp(14, 74, pop));
      const eh = Math.round(lerp(10, 50, pop));
      const x = Math.round(cx - ew / 2);
      const y = Math.round(cy - eh / 2);

      // Trilha cintilante ligando a mão estendida dela à carta
      if (dt > 0.35) {
        for (let i = 0; i < 4; i++) {
          const sx = 132 + i * 7;
          const sy = 87 - i * 3 + Math.sin(this.idleClock * 6 + i) * 1.4;
          px(c, sx, sy, 2, 2, i % 2 === 0 ? '#f4c95d' : '#fff5cf');
        }
      }

      // Halo suave dourado atrás da carta
      c.save();
      const grad = c.createRadialGradient(cx, cy, 8, cx, cy, 62);
      grad.addColorStop(0, 'rgba(255, 224, 130, 0.36)');
      grad.addColorStop(1, 'rgba(255, 224, 130, 0)');
      c.fillStyle = grad;
      c.fillRect(0, 0, W, H);
      c.restore();

      // Sombra
      px(c, x + 3, y + 4, ew, eh, 'rgba(12,6,8,0.45)');

      // Envelope creme com borda listrada natalina (vermelho/verde/creme)
      px(c, x - 2, y - 2, ew + 4, eh + 4, '#296b3e');
      for (let i = 0; i < ew + 4; i += 8) {
        px(c, x - 2 + i, y - 2, 4, 2, '#d4262c');
        px(c, x - 2 + i, y + eh, 4, 2, '#d4262c');
      }
      px(c, x, y, ew, eh, '#fcf4e3');
      px(c, x, y + eh - 4, ew, 4, '#eadbc2');

      // Aba triangular superior do envelope
      c.fillStyle = '#e7d6ba';
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + ew, y);
      c.lineTo(cx, y + eh * 0.54);
      c.closePath();
      c.fill();
      c.fillStyle = '#f5ead6';
      c.beginPath();
      c.moveTo(x + 2, y + 1);
      c.lineTo(x + ew - 2, y + 1);
      c.lineTo(cx, y + eh * 0.49);
      c.closePath();
      c.fill();

      // Selo de cera vermelho com coração dourado no centro!
      if (ew > 28) {
        const sr = Math.max(5, Math.round(ew * 0.12));
        px(c, cx - sr, cy - sr + 2, sr * 2, sr * 2, '#9e151b');
        px(c, cx - sr + 1, cy - sr + 1, sr * 2 - 2, sr * 2, '#d9262d');
        // Coraçãozinho no selo
        drawMap(c, HEART_SMALL, { r: '#f4c95d', R: '#fff3bf', p: '#ffffff', W: '#fff' }, cx - 3, cy - 1, false, 1);
      }

      // Brilhos cintilantes ao redor da carta
      const sparklePositions = [
        [x - 8, y + 4], [x + ew + 6, y + 8], [x - 6, y + eh - 6], [x + ew + 7, y + eh - 4],
      ];
      sparklePositions.forEach(([sx, sy], i) => {
        if ((Math.floor(this.idleClock * 5) + i) % 2 === 0) {
          px(c, sx, sy, 2, 2, '#fff5bf');
          px(c, sx - 2, sy, 6, 1, '#f4c95d');
          px(c, sx, sy - 2, 1, 6, '#f4c95d');
        }
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    window.christmasShow = new ChristmasWWEShow();
  });
})();
