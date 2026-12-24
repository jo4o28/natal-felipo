/* =====================================================================
   Contracapa em Pixel Art (160x100) — Mulher de vermelho e mulher de
   preto se abraçando em um cantinho acolhedor de Natal!
   ===================================================================== */

(function () {
  'use strict';

  const W = 160;
  const H = 100;

  function px(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  const HEART_TINY = [
    '.r.r.',
    'rRPRr',
    'rRRRr',
    '.rRr.',
    '..r..',
  ];

  const HEART_PAL = {
    r: '#a31830',
    R: '#ef3f5e',
    P: '#ff9fb0',
  };

  function drawMap(ctx, map, pal, x, y, scale = 1) {
    for (let r = 0; r < map.length; r++) {
      for (let c = 0; c < map[r].length; c++) {
        const ch = map[r][c];
        if (ch === '.') continue;
        const col = pal[ch];
        if (!col) continue;
        ctx.fillStyle = col;
        ctx.fillRect(Math.round(x + c * scale), Math.round(y + r * scale), scale, scale);
      }
    }
  }

  function initHugCanvas() {
    const canvas = document.getElementById('hug-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    const snow = Array.from({ length: 28 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      vy: 6 + Math.random() * 9,
      vx: -2 + Math.random() * 4,
      size: Math.random() < 0.25 ? 2 : 1,
      a: 0.35 + Math.random() * 0.45,
    }));

    const hearts = Array.from({ length: 6 }, (_, i) => ({
      x: 56 + Math.random() * 48,
      y: 20 + Math.random() * 42,
      vy: 7 + Math.random() * 6,
      phase: i * 1.15,
      scale: i % 3 === 0 ? 2 : 1,
    }));

    let lastTs = 0;
    let clock = 0;

    function drawTree(cx, baseY) {
      px(ctx, cx - 2, baseY - 5, 5, 5, '#59331e');
      const tiers = [
        [-9, -10, 18, 5, '#19472b', '#2d7548'],
        [-7, -15, 14, 5, '#1d5232', '#358552'],
        [-5, -20, 10, 5, '#225d39', '#3d945c'],
        [-3, -24, 6, 4, '#276940', '#48a669'],
        [-1, -27, 2, 3, '#358552', '#5cc280'],
      ];
      for (const [ox, oy, w, h, c1, c2] of tiers) {
        px(ctx, cx + ox, baseY + oy, w, h, c1);
        px(ctx, cx + ox + 2, baseY + oy + 1, w - 4, 2, c2);
      }
      const b = Math.floor(clock * 4);
      [[-5, -8, '#e33b4a'], [4, -9, '#f4c95d'], [-2, -13, '#ff7cb2'], [3, -17, '#f4c95d'], [-1, -20, '#e33b4a']].forEach(([ox, oy, col], i) => {
        px(ctx, cx + ox, baseY + oy, 2, 2, (b + i) % 3 === 0 ? '#fff6d1' : col);
      });
      // Estrela
      px(ctx, cx - 1, baseY - 31, 3, 4, '#f4c95d');
      px(ctx, cx - 2, baseY - 30, 5, 2, '#fff1b5');
    }

    function drawHuggingCouple(cx, baseY) {
      const sway = Math.sin(clock * 2.1) * 1.1;
      const breathe = Math.sin(clock * 2.6) > 0.35 ? -1 : 0;
      const blink = Math.sin(clock * 1.7) > 0.96;

      // Sombra quentinha
      px(ctx, cx - 18, baseY - 1, 36, 4, 'rgba(15, 7, 10, 0.42)');

      const gx = Math.round(cx + sway);
      const gy = Math.round(baseY);

      // ==== MULHER DE PRETO (direita, encostando a cabeça com carinho!) ====
      const bx = gx + 7;
      const by = gy;
      // Pernas e botas pretas com rosa
      px(ctx, bx - 4, by - 13, 4, 5, '#e6bd9d');
      px(ctx, bx + 1, by - 13, 4, 5, '#e6bd9d');
      px(ctx, bx - 4, by - 8, 4, 8, '#221d26');
      px(ctx, bx + 1, by - 8, 4, 8, '#221d26');
      px(ctx, bx - 3, by - 6, 2, 1, '#ff5ca8');
      px(ctx, bx + 2, by - 6, 2, 1, '#ff5ca8');
      // Short jeans
      px(ctx, bx - 5, by - 17, 10, 5, '#3b5a82');
      // Cintura
      px(ctx, bx - 4, by - 20 + breathe, 8, 3, '#e6bd9d');
      // Cabelo preto longo
      px(ctx, bx + 2, by - 31 + breathe, 5, 16, '#17131e');
      px(ctx, bx + 3, by - 28 + breathe, 2, 10, '#332b42');
      // Top preto com detalhe rosa
      px(ctx, bx - 5, by - 25 + breathe, 10, 6, '#221d26');
      px(ctx, bx - 2, by - 23 + breathe, 4, 2, '#ff5ca8');
      // Cabeça inclinada pro ombro da amiga
      px(ctx, bx - 5, by - 33 + breathe, 8, 8, '#e6bd9d');
      px(ctx, bx - 6, by - 35 + breathe, 10, 4, '#17131e');
      px(ctx, bx - 4, by - 34 + breathe, 4, 1, '#332b42');
      // Olhinhos fechados felizes & bochecha corada!
      px(ctx, bx - 4, by - 30 + breathe, 2, 1, '#1c1114');
      px(ctx, bx - 1, by - 30 + breathe, 2, 1, '#1c1114');
      px(ctx, bx - 3, by - 28 + breathe, 1, 1, '#ef8d9e');
      px(ctx, bx + 1, by - 28 + breathe, 1, 1, '#ef8d9e');
      px(ctx, bx - 2, by - 27 + breathe, 2, 1, '#c4455d');

      // ==== MULHER DE VERMELHO (esquerda, abraçando firme!) ====
      const rx = gx - 7;
      const ry = gy;
      // Pernas e botas altas vermelhas
      px(ctx, rx - 5, ry - 13, 4, 5, '#dc9f74');
      px(ctx, rx, ry - 13, 4, 5, '#dc9f74');
      px(ctx, rx - 5, ry - 8, 4, 8, '#d4222c');
      px(ctx, rx, ry - 8, 4, 8, '#d4222c');
      px(ctx, rx - 4, ry - 6, 1, 4, '#fcf4e3');
      px(ctx, rx + 1, ry - 6, 1, 4, '#fcf4e3');
      // Short vermelho com faixa branca
      px(ctx, rx - 5, ry - 17, 11, 5, '#d4222c');
      px(ctx, rx - 5, ry - 17, 11, 1, '#fcf4e3');
      // Cintura
      px(ctx, rx - 4, ry - 20 + breathe, 8, 3, '#dc9f74');
      // Cabelo castanho longo
      px(ctx, rx - 8, ry - 31 + breathe, 5, 16, '#592e1a');
      px(ctx, rx - 7, ry - 28 + breathe, 2, 10, '#874c2c');
      // Top vermelho
      px(ctx, rx - 4, ry - 25 + breathe, 10, 6, '#d4222c');
      px(ctx, rx - 2, ry - 23 + breathe, 6, 1, '#fcf4e3');
      // Cabeça
      px(ctx, rx - 3, ry - 33 + breathe, 8, 8, '#dc9f74');
      px(ctx, rx - 2, ry - 32 + breathe, 6, 6, '#ebb38a');
      // Olhinhos felizes (pisca doce ou fechados no abraço!)
      if (blink) {
        px(ctx, rx - 2, ry - 29 + breathe, 2, 1, '#1c1114');
        px(ctx, rx + 2, ry - 29 + breathe, 2, 1, '#1c1114');
      } else {
        px(ctx, rx - 2, ry - 30 + breathe, 2, 2, '#1c1114');
        px(ctx, rx + 2, ry - 30 + breathe, 2, 2, '#1c1114');
        px(ctx, rx - 1, ry - 30 + breathe, 1, 1, '#ffffff');
        px(ctx, rx + 3, ry - 30 + breathe, 1, 1, '#ffffff');
      }
      px(ctx, rx - 3, ry - 28 + breathe, 1, 1, '#ef8d9e');
      px(ctx, rx + 4, ry - 28 + breathe, 1, 1, '#ef8d9e');
      px(ctx, rx, ry - 27 + breathe, 3, 1, '#b82a3b');
      // Boné vermelho pra trás
      px(ctx, rx - 4, ry - 36 + breathe, 10, 4, '#d4222c');
      px(ctx, rx - 3, ry - 37 + breathe, 8, 2, '#f03e44');
      px(ctx, rx - 8, ry - 34 + breathe, 5, 2, '#91141c');
      px(ctx, rx, ry - 35 + breathe, 3, 1, '#fcf4e3');

      // ==== BRAÇOS ABRAÇANDO POR CIMA (conecta as duas!) ====
      // Braço da mulher de vermelho passando nas costas da de preto
      px(ctx, rx + 4, ry - 24 + breathe, 11, 3, '#dc9f74');
      px(ctx, rx + 13, ry - 24 + breathe, 2, 3, '#d4222c'); // munhequeira vermelha
      // Braço da mulher de preto abraçando a cintura/ombro da de vermelho
      px(ctx, bx - 10, by - 21 + breathe, 9, 3, '#e6bd9d');
      px(ctx, bx - 11, by - 21 + breathe, 2, 3, '#ff5ca8'); // pulseira rosa!
    }

    function frame(ts) {
      const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;
      clock += dt;

      // Fundo romântico noturno vinho-escuro
      px(ctx, 0, 0, W, 24, '#1b0e16');
      px(ctx, 0, 24, W, 26, '#261420');
      px(ctx, 0, 50, W, 26, '#331b26');
      px(ctx, 0, 76, W, 24, '#3d2226'); // chão aconchegante

      // Halo suave dourado atrás do abraço
      const glow = ctx.createRadialGradient(80, 62, 6, 80, 62, 54);
      glow.addColorStop(0, 'rgba(244, 201, 93, 0.28)');
      glow.addColorStop(0.55, 'rgba(217, 68, 99, 0.14)');
      glow.addColorStop(1, 'rgba(27, 14, 22, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);

      // Tapetinho/lona clara no chão
      px(ctx, 20, 79, 120, 12, '#efe3ce');
      px(ctx, 20, 91, 120, 3, '#cbb99d');
      px(ctx, 18, 79, 2, 15, '#a6283d');
      px(ctx, 140, 79, 2, 15, '#a6283d');

      // Varal de luzinhas no topo
      for (let x = 6; x < W - 6; x += 10) {
        const arc = Math.round(Math.sin((x / W) * Math.PI) * 9);
        const mod = (Math.floor(clock * 3) + Math.floor(x / 10)) % 3;
        px(ctx, x, 5 + arc, 2, 2, mod === 0 ? '#f7d279' : mod === 1 ? '#f0637a' : '#58b377');
        if (x + 10 < W - 6) {
          const arc2 = Math.round(Math.sin(((x + 5) / W) * Math.PI) * 9);
          px(ctx, x + 5, 4 + arc2, 5, 1, 'rgba(244, 201, 93, 0.32)');
        }
      }

      // Árvore de Natal de pé e linda à esquerda + presente à direita!
      drawTree(30, 84);
      // Presentinhos à direita
      px(ctx, 122, 77, 10, 8, '#b8253a');
      px(ctx, 126, 77, 2, 8, '#f4c95d');
      px(ctx, 122, 80, 10, 2, '#f4c95d');
      px(ctx, 114, 80, 7, 5, '#2f6d46');
      px(ctx, 117, 80, 1, 5, '#fcf3df');
      px(ctx, 114, 82, 7, 1, '#fcf3df');

      // As duas se abraçando no centro!
      drawHuggingCouple(80, 85);

      // Coraçõezinhos subindo em volta do abraço
      for (const h of hearts) {
        h.y -= h.vy * dt;
        if (h.y < 8) {
          h.y = 58 + Math.random() * 14;
          h.x = 58 + Math.random() * 44;
        }
        const sx = h.x + Math.sin(clock * 2.4 + h.phase) * 4;
        const alpha = h.y < 22 ? Math.max(0, (h.y - 8) / 14) : 1;
        ctx.globalAlpha = alpha;
        drawMap(ctx, HEART_TINY, HEART_PAL, sx, h.y, h.scale);
      }
      ctx.globalAlpha = 1;

      // Neve delicada
      for (const s of snow) {
        s.y += s.vy * dt;
        s.x += s.vx * dt;
        if (s.y > H) { s.y = -2; s.x = Math.random() * W; }
        if (s.x < -2) s.x = W + 2;
        if (s.x > W + 2) s.x = -2;
        ctx.globalAlpha = s.a;
        px(ctx, s.x, s.y, s.size, s.size, '#fcf3e3');
      }
      ctx.globalAlpha = 1;

      requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  window.initHugCanvas = initHugCanvas;
})();
