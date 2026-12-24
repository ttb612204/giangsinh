/* ==========================================================================
   LUSH PASTEL CHRISTMAS WONDERLAND VILLAGE ENGINE
   Pastel Gingerbread Houses, Candy-Cane Forest, 3-Tier Cream Snow Hills,
   Festive Bunting & Fairy Lights, Crisp 3-Layer Snow, 2-Way Santa Sleigh
   + 8 BIG Adorable Chibi Animals Auto-Hopping & Wishing every ~3s!
   ========================================================================== */
(function () {
  'use strict';

  const ANIMAL_WISHES = [
    'Meow~ Merry Christmas Thảo nha! 🍓',
    'Gâu gâu! Chúc Thảo Noel siêu vui nha 🎄',
    'Noel ngọt như bánh dâu kem nhé Thảo~',
    'Hôm nay Thảo xinh quá trời luôn ✨',
    'Chúc Thảo mùa đông thật ấm áp nha 🎀',
    'Nhớ ăn ngon ngủ kỹ đó Thảo ơi~ 🍰',
    'Cười thật tươi đón Noel nhé Thảo! ♥',
    'Cụt cụt! Tuyết rơi đẹp quá Thảo ơi~ ❄'
  ];

  class PastelEffects {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.onGiftCatch = null;

      this.snowFar = [];
      this.snowMid = [];
      this.snowNear = [];
      this.bursts = [];
      this.fireworks = [];
      this.trail = [];
      this.heartsSmoke = [];

      // 2-Way Santa Sleigh + 4 Reindeer + Parachute Gifts
      this.santa = { dir: 1, progress: 0.06, wake: [], dropped: 0 };
      this.gifts = [];

      // 8 BIG Adorable Pastel Animals standing proudly on the Cream Snow Hills!
      this.animals = [
        { id: 'mochi',   type: 'cat',     body: '#fffaf5', ear: '#ffb8cc', hat: '#f05a74', xfD: 0.06, xfM: 0.11, yf: 0.91, scD: 1.28, scM: 0.84, jump: 0, x: 0, y: 0, r: 44, mob: true },
        { id: 'corgi',   type: 'corgi',   body: '#f7c588', ear: '#e39e54', hat: '#ef5b7a', xfD: 0.17, xfM: 0.34, yf: 0.93, scD: 1.25, scM: 0.82, jump: 0, x: 0, y: 0, r: 44, mob: true },
        { id: 'bunny',   type: 'bunny',   body: '#ffe6ef', ear: '#ff9cb8', hat: '#53b888', xfD: 0.28, xfM: 0.42, yf: 0.90, scD: 1.22, scM: 0.80, jump: 0, x: 0, y: 0, r: 42, mob: false },
        { id: 'snowman', type: 'snowman', body: '#ffffff', ear: '#ff8fab', hat: '#f05a74', xfD: 0.39, xfM: 0.50, yf: 0.94, scD: 1.22, scM: 0.80, jump: 0, x: 0, y: 0, r: 42, mob: false },
        { id: 'penguin', type: 'penguin', body: '#495e82', ear: '#ff9cb8', hat: '#ff6b8b', xfD: 0.61, xfM: 0.58, yf: 0.94, scD: 1.22, scM: 0.80, jump: 0, x: 0, y: 0, r: 42, mob: false },
        { id: 'bear',    type: 'bear',    body: '#ffffff', ear: '#ffc2d4', hat: '#53b888', xfD: 0.72, xfM: 0.66, yf: 0.90, scD: 1.24, scM: 0.82, jump: 0, x: 0, y: 0, r: 42, mob: true },
        { id: 'hamster', type: 'hamster', body: '#ffe0b5', ear: '#f4b378', hat: '#f05a74', xfD: 0.83, xfM: 0.78, yf: 0.93, scD: 1.22, scM: 0.80, jump: 0, x: 0, y: 0, r: 42, mob: false },
        { id: 'berry',   type: 'cat',     body: '#ffe0ec', ear: '#ff8fab', hat: '#53b888', xfD: 0.94, xfM: 0.89, yf: 0.91, scD: 1.28, scM: 0.84, jump: 0, x: 0, y: 0, r: 44, mob: true }
      ];
      this.cheerTimer = 2.4;
      this.lastAnimal = '';
      this.bubble = null;

      this.time = 0;
      this.lastT = performance.now();
      this.audioCtx = null;
      this.analyser = null;
      this.audioData = null;
      this.audioConnected = false;

      this.resize();
      this.initSnow();
      this.bindEvents();
      this.loop(performance.now());
    }

    connectAudio(audioEl) {
      if (this.audioConnected || !audioEl) return;
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      try {
        if (!this.audioCtx) this.audioCtx = new Ctx();
        if (this.audioCtx.state === 'suspended') this.audioCtx.resume().catch(() => {});
        const src = this.audioCtx.createMediaElementSource(audioEl);
        this.analyser = this.audioCtx.createAnalyser();
        this.analyser.fftSize = 128;
        this.analyser.smoothingTimeConstant = 0.78;
        src.connect(this.analyser);
        this.analyser.connect(this.audioCtx.destination);
        this.audioData = new Uint8Array(this.analyser.frequencyBinCount);
        this.audioConnected = true;
      } catch (_) {}
    }

    getBeat() {
      if (!this.analyser || !this.audioData) return 0;
      this.analyser.getByteFrequencyData(this.audioData);
      let s = 0;
      for (let i = 0; i < 14; i++) s += this.audioData[i];
      return Math.min(1, s / (14 * 220));
    }

    playMusicBoxChime() {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      try {
        if (!this.audioCtx) this.audioCtx = new Ctx();
        if (this.audioCtx.state === 'suspended') this.audioCtx.resume().catch(() => {});
        const now = this.audioCtx.currentTime;
        [783.99, 987.77, 1174.66, 1567.98].forEach((f, idx) => {
          const osc = this.audioCtx.createOscillator();
          const g = this.audioCtx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(f, now + idx * 0.065);
          g.gain.setValueAtTime(0.001, now + idx * 0.065);
          g.gain.linearRampToValueAtTime(0.055, now + idx * 0.065 + 0.015);
          g.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.065 + 0.6);
          osc.connect(g).connect(this.audioCtx.destination);
          osc.start(now + idx * 0.065);
          osc.stop(now + idx * 0.065 + 0.65);
        });
      } catch (_) {}
    }

    resize() {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
    }

    initSnow() {
      const mob = this.width < 640;
      this.snowFar = Array.from({ length: mob ? 54 : 100 }, () => ({
        x: Math.random() * this.width, y: Math.random() * this.height,
        r: 1.8 + Math.random() * 2.2, vy: 20 + Math.random() * 22,
        phase: Math.random() * Math.PI * 2, alpha: 0.72 + Math.random() * 0.25
      }));
      this.snowMid = Array.from({ length: mob ? 30 : 58 }, () => ({
        x: Math.random() * this.width, y: Math.random() * this.height,
        r: 4.5 + Math.random() * 4.2, vy: 34 + Math.random() * 28,
        rot: Math.random() * Math.PI, vRot: (Math.random() - 0.5) * 1.2,
        phase: Math.random() * Math.PI * 2, alpha: 0.85 + Math.random() * 0.15
      }));
      this.snowNear = Array.from({ length: mob ? 8 : 16 }, () => ({
        x: Math.random() * this.width,
        y: Math.random() * this.height, r: 7 + Math.random() * 6,
        vy: 56 + Math.random() * 34, alpha: 0.42 + Math.random() * 0.26
      }));
    }

    spawnCandyBurst(x, y, count = 28) {
      const cols = ['#ff6b8b', '#ffd166', '#53b888', '#ff9cb3', '#ffffff', '#ffa98d'];
      const chars = ['♥', '✦', '❄', '🎀', '🍓'];
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 60 + Math.random() * 175;
        this.bursts.push({
          x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 70,
          size: 11 + Math.random() * 10, alpha: 1, decay: 0.78 + Math.random() * 0.5,
          color: cols[i % cols.length], char: chars[i % chars.length]
        });
      }
    }

    spawnPastelFirework(x, y) {
      const cols = ['#ff6b8b', '#ffd166', '#53b888', '#ff9cb3', '#9ad0ff', '#ffa98d'];
      const base = cols[Math.floor(Math.random() * cols.length)];
      for (let i = 0; i < 34; i++) {
        const a = (Math.PI * 2 * i) / 34 + (Math.random() - 0.5) * 0.14;
        const sp = 85 + Math.random() * 145;
        this.fireworks.push({
          x, y, px: x, py: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
          r: 2.2 + Math.random() * 1.8, alpha: 1, decay: 0.8 + Math.random() * 0.4,
          color: i % 3 === 0 ? '#ffffff' : base
        });
      }
      this.spawnCandyBurst(x, y, 16);
    }

    triggerCandyShower() {
      this.playMusicBoxChime();
      for (let k = 0; k < 4; k++) {
        setTimeout(() => {
          const fx = this.width * (0.18 + k * 0.21);
          const fy = this.height * (0.22 + (k % 2) * 0.1);
          this.spawnPastelFirework(fx, fy);
        }, k * 180);
      }
    }

    spawnParachuteGift(x, y) {
      if (this.gifts.length >= 3) return;
      const cols = ['#f05a74', '#53b888', '#f0a648', '#e5749e'];
      this.gifts.push({
        x, y, vy: 42 + Math.random() * 16, phase: Math.random() * Math.PI * 2,
        color: cols[Math.floor(Math.random() * cols.length)],
        state: 'falling', landTimer: 7.5, alpha: 1
      });
    }

    dropBonusGift() {
      const p = Math.max(0.18, Math.min(0.82, this.santa.progress));
      const sx = this.santa.dir === 1 ? -190 + p * (this.width + 400) : (this.width + 190) - p * (this.width + 400);
      this.spawnParachuteGift(Math.max(this.width * 0.14, Math.min(this.width * 0.86, sx)), 96);
      this.spawnCandyBurst(sx, 86, 22);
      this.playMusicBoxChime();
    }

    cheerAnimal(a, withSound) {
      a.jump = 1;
      this.lastAnimal = a.id;
      this.spawnCandyBurst(a.x, a.y - 22, withSound ? 24 : 14);
      if (withSound) this.playMusicBoxChime();
      this.bubble = {
        id: a.id,
        text: ANIMAL_WISHES[Math.floor(Math.random() * ANIMAL_WISHES.length)],
        timer: 2.7
      };
    }

    bindEvents() {
      window.addEventListener('resize', () => {
        this.resize();
        this.initSnow();
      }, { passive: true });

      window.addEventListener('pointermove', (e) => {
        if (this.reduced || Math.random() > 0.35 || this.trail.length > 26) return;
        this.trail.push({
          x: e.clientX, y: e.clientY, alpha: 0.9,
          char: Math.random() > 0.5 ? '❄' : '♥',
          color: Math.random() > 0.5 ? '#ff7a9c' : '#ffffff',
          size: 10 + Math.random() * 6
        });
      }, { passive: true });

      window.addEventListener('pointerup', (e) => {
        if (document.body.classList.contains('is-intro')) return;
        const cx = e.clientX, cy = e.clientY;

        for (let i = this.gifts.length - 1; i >= 0; i--) {
          const g = this.gifts[i];
          if ((cx - g.x) ** 2 + (cy - g.y) ** 2 <= 48 * 48) {
            this.playMusicBoxChime();
            this.spawnCandyBurst(g.x, g.y, 40);
            this.gifts.splice(i, 1);
            if (typeof this.onGiftCatch === 'function') this.onGiftCatch();
            return;
          }
        }

        const mob = this.width < 640;
        for (let i = 0; i < this.animals.length; i++) {
          const a = this.animals[i];
          if (mob && !a.mob) continue;
          if ((cx - a.x) ** 2 + (cy - a.y) ** 2 <= a.r * a.r) {
            this.cheerAnimal(a, true);
            this.cheerTimer = 3.2;
            return;
          }
        }
      }, { passive: true });
    }

    // =========================================================================
    // LUSH PASTEL CHRISTMAS VILLAGE (FILLS LEFT, RIGHT & BOTTOM WITH CUTE ART!)
    // =========================================================================
    drawPastelVillage(ctx, w, h, dt, time, beat) {
      const mob = w < 640;

      // 1. Soft Fluffy Cream Clouds drifting slowly across upper sky
      const drawCloud = (cx, cy, sc) => {
        ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
        ctx.beginPath();
        ctx.arc(-28, 6, 20, 0, Math.PI * 2);
        ctx.arc(0, -4, 28, 0, Math.PI * 2);
        ctx.arc(30, 5, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      };
      drawCloud((w * 0.14 + Math.sin(time * 0.12) * 18), h * 0.16, mob ? 0.7 : 1.1);
      drawCloud((w * 0.85 + Math.cos(time * 0.10) * 20), h * 0.18, mob ? 0.65 : 1.05);
      drawCloud((w * 0.08 + Math.sin(time * 0.09 + 2) * 14), h * 0.34, mob ? 0.5 : 0.85);
      drawCloud((w * 0.92 + Math.cos(time * 0.11 + 1) * 14), h * 0.36, mob ? 0.5 : 0.88);

      // 2. Cute Pastel Bunting Flags & Twinkling Fairy Lights along top corners!
      const drawCornerGarland = (x0, y0, x1, y1, sag) => {
        const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + sag;
        ctx.strokeStyle = 'rgba(220, 130, 160, 0.45)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke();
        const fCols = ['#ff7a9c', '#68c796', '#ffd166', '#9ad0ff', '#ffa98d'];
        const steps = mob ? 5 : 8;
        for (let i = 1; i < steps; i++) {
          const u = i / steps;
          const bx = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * mx + u * u * x1;
          const by = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * my + u * u * y1;
          // Mini pastel triangle flag
          ctx.fillStyle = fCols[i % fCols.length];
          ctx.beginPath(); ctx.moveTo(bx - 7, by); ctx.lineTo(bx + 7, by); ctx.lineTo(bx, by + 13); ctx.closePath(); ctx.fill();
          // Glowing bulb
          const tw = 0.55 + 0.45 * Math.sin(time * 3 + i * 1.2);
          ctx.save(); ctx.globalAlpha = Math.min(1, tw + beat * 0.3);
          ctx.fillStyle = '#fff5cc'; ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 8 + beat * 8;
          ctx.beginPath(); ctx.arc(bx, by + 2, 3.2, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
      };
      drawCornerGarland(0, 12, w * 0.28, 12, mob ? 28 : 42);
      drawCornerGarland(w * 0.72, 12, w, 12, mob ? 28 : 42);

      // 3. Back Pastel Snow Hills (gives lush cozy depth from 64% down!)
      ctx.beginPath();
      ctx.moveTo(0, h * 0.72);
      ctx.bezierCurveTo(w * 0.22, h * 0.63, w * 0.44, h * 0.74, w * 0.68, h * 0.65);
      ctx.bezierCurveTo(w * 0.84, h * 0.61, w * 0.94, h * 0.69, w, h * 0.68);
      ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath();
      const hb = ctx.createLinearGradient(0, h * 0.63, 0, h);
      hb.addColorStop(0, 'rgba(255, 240, 246, 0.85)');
      hb.addColorStop(1, 'rgba(255, 224, 236, 0.92)');
      ctx.fillStyle = hb; ctx.fill();

      // 4. Pastel Mint Christmas Trees & Giant Candy Canes framing Left & Right!
      const drawPastelTree = (tx, ty, th, tint) => {
        ctx.save(); ctx.translate(tx, ty);
        ctx.fillStyle = '#c48b66'; ctx.fillRect(-6, -12, 12, 16);
        for (let i = 0; i < 3; i++) {
          const y0 = -th + i * (th * 0.25);
          const y1 = y0 + th * 0.42;
          const hw = (i + 1.1) * (th * 0.16);
          ctx.beginPath(); ctx.moveTo(0, y0); ctx.lineTo(hw, y1); ctx.quadraticCurveTo(0, y1 + 10, -hw, y1); ctx.closePath();
          ctx.fillStyle = tint; ctx.fill();
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(-hw * 0.9, y1 - 1); ctx.quadraticCurveTo(0, y1 + 8, hw * 0.9, y1 - 1); ctx.stroke();
        }
        // Cute pastel ornaments on tree
        ctx.fillStyle = '#ff6b8b'; ctx.beginPath(); ctx.arc(-th * 0.12, -th * 0.35, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(th * 0.14, -th * 0.28, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffd166'; ctx.font = `${Math.round(th * 0.2)}px serif`; ctx.textAlign = 'center'; ctx.fillText('★', 0, -th + 4);
        ctx.restore();
      };

      const drawCandyCane = (cx, cy, s, rot) => {
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(s, s);
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 9; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -34); ctx.arc(10, -34, 10, Math.PI, 0, false); ctx.stroke();
        ctx.strokeStyle = '#f25c78'; ctx.lineWidth = 5; ctx.setLineDash([7, 7]); ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      };

      if (!mob) {
        drawPastelTree(w * 0.04, h * 0.77, 130, '#7ccda2');
        drawPastelTree(w * 0.16, h * 0.73, 98, '#8ed8b1');
        drawPastelTree(w * 0.84, h * 0.73, 104, '#8ed8b1');
        drawPastelTree(w * 0.96, h * 0.77, 134, '#7ccda2');
        drawCandyCane(w * 0.22, h * 0.79, 1.15, -0.18);
        drawCandyCane(w * 0.78, h * 0.79, 1.15, 0.18);
      } else {
        drawPastelTree(w * 0.07, h * 0.79, 82, '#7ccda2');
        drawPastelTree(w * 0.93, h * 0.79, 82, '#7ccda2');
      }

      // 5. Adorable Gingerbread & Strawberry Bakery Cottages on Left & Right!
      const drawGingerHouse = (hx, hy, sc, roofCol) => {
        ctx.save(); ctx.translate(hx, hy); ctx.scale(sc, sc);
        // Chimney
        ctx.fillStyle = '#e57b92'; ctx.fillRect(18, -74, 14, 24);
        // House Body (Gingerbread Caramel)
        ctx.fillStyle = '#e2a16f'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(-42, -48, 84, 52, 8); ctx.fill(); ctx.stroke();
        // Pitched Frosted Roof
        ctx.fillStyle = roofCol;
        ctx.beginPath(); ctx.moveTo(-52, -44); ctx.lineTo(0, -86); ctx.lineTo(52, -44); ctx.closePath(); ctx.fill(); ctx.stroke();
        // Cream Icing Scallops along roof edge
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 7; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-50, -44); ctx.quadraticCurveTo(-25, -36, 0, -44); ctx.quadraticCurveTo(25, -36, 50, -44);
        ctx.stroke();
        // Warm Glowing Arched Door & Round Windows
        ctx.fillStyle = '#fff0b3'; ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 12;
        ctx.beginPath(); ctx.roundRect(-11, -24, 22, 28, [11, 11, 0, 0]); ctx.fill();
        ctx.beginPath(); ctx.arc(-26, -24, 8, 0, Math.PI * 2); ctx.arc(26, -24, 8, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
        // Cute Peppermint Candy on Gable
        ctx.fillStyle = '#ff6b8b'; ctx.beginPath(); ctx.arc(0, -61, 7, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
        ctx.restore();
      };

      if (!mob) {
        drawGingerHouse(w * 0.10, h * 0.78, 1.05, '#f05a74');
        drawGingerHouse(w * 0.90, h * 0.78, 1.05, '#53b888');
        // Heart-shaped chimney smoke!
        if (Math.random() < dt * 1.4) {
          const left = Math.random() > 0.5;
          this.heartsSmoke.push({
            x: (left ? w * 0.10 : w * 0.90) + 25,
            y: h * 0.78 - 82,
            alpha: 0.75, size: 10
          });
        }
        this.heartsSmoke = this.heartsSmoke.filter((s) => {
          s.y -= 18 * dt; s.x += Math.sin(time * 2 + s.y * 0.05) * 8 * dt; s.alpha -= 0.25 * dt; s.size += 3 * dt;
          if (s.alpha <= 0) return false;
          ctx.save(); ctx.globalAlpha = s.alpha; ctx.fillStyle = '#ff8fab';
          ctx.font = `${s.size}px serif`; ctx.fillText('♥', s.x, s.y);
          ctx.restore();
          return true;
        });
      }

      // 6. Main Foreground Cream Snow Hills (plush white snow where our 8 animals stand!)
      ctx.beginPath();
      ctx.moveTo(0, h * 0.82);
      ctx.bezierCurveTo(w * 0.22, h * 0.76, w * 0.42, h * 0.85, w * 0.58, h * 0.80);
      ctx.bezierCurveTo(w * 0.78, h * 0.75, w * 0.90, h * 0.83, w, h * 0.80);
      ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath();
      const fg = ctx.createLinearGradient(0, h * 0.78, 0, h);
      fg.addColorStop(0, '#ffffff');
      fg.addColorStop(0.55, '#fff6f9');
      fg.addColorStop(1, '#ffe6ef');
      ctx.fillStyle = fg; ctx.fill();
      ctx.strokeStyle = 'rgba(245, 190, 210, 0.65)'; ctx.lineWidth = 3; ctx.stroke();

      // 7. Cute Little Pastel Gift Piles nestled between the animals!
      const drawTinyGift = (gx, gy, col, rib) => {
        ctx.save(); ctx.translate(gx, gy);
        ctx.fillStyle = col; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(-14, -12, 28, 22, 5); ctx.fill(); ctx.stroke();
        ctx.fillStyle = rib; ctx.fillRect(-3, -12, 6, 22); ctx.fillRect(-14, -3, 28, 5);
        ctx.restore();
      };
      drawTinyGift(w * 0.48, h * 0.94, '#ff7a9c', '#ffe49e');
      drawTinyGift(w * 0.52, h * 0.95, '#68c796', '#ffffff');
    }

    drawSnowflake(ctx, x, y, r, rot, a) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
      ctx.strokeStyle = `rgba(255, 255, 255, ${a.toFixed(2)})`;
      ctx.shadowColor = 'rgba(220, 120, 158, 0.65)';
      ctx.shadowBlur = 5;
      ctx.lineWidth = Math.max(1.4, r * 0.24);
      ctx.lineCap = 'round';
      for (let k = 0; k < 3; k++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath();
        ctx.moveTo(-r, 0); ctx.lineTo(r, 0);
        if (r > 3.8) {
          const b = r * 0.55, t = r * 0.32;
          ctx.moveTo(b, 0); ctx.lineTo(b + t * 0.7, -t * 0.7);
          ctx.moveTo(b, 0); ctx.lineTo(b + t * 0.7, t * 0.7);
          ctx.moveTo(-b, 0); ctx.lineTo(-b - t * 0.7, -t * 0.7);
          ctx.moveTo(-b, 0); ctx.lineTo(-b - t * 0.7, t * 0.7);
        }
        ctx.stroke();
      }
      ctx.restore();
    }

    drawReindeer(ctx, x, y, sc, phase, isRudolph) {
      ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
      const legA = Math.sin(phase) * 5.2, legB = Math.cos(phase) * 5.2;
      ctx.fillStyle = '#c88052'; ctx.strokeStyle = '#9c5a32';
      ctx.beginPath(); ctx.ellipse(0, 0, 10, 4.6, -0.08, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(7, -2); ctx.lineTo(13, -10); ctx.lineTo(19, -9); ctx.lineTo(14.5, -5); ctx.lineTo(9.5, 1); ctx.closePath(); ctx.fill();
      ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(13, -10); ctx.lineTo(11, -17); ctx.moveTo(12, -13.5); ctx.lineTo(15, -16); ctx.stroke();
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(6, 2); ctx.lineTo(10 + legA, 11); ctx.moveTo(4, 2); ctx.lineTo(5 - legB, 11);
      ctx.moveTo(-6, 2); ctx.lineTo(-10 - legA, 11); ctx.moveTo(-4, 2); ctx.lineTo(-4 + legB, 10);
      ctx.stroke();
      if (isRudolph) {
        ctx.fillStyle = '#ff4460'; ctx.shadowColor = '#ff4460'; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.arc(19.5, -8.8, 2.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    drawSanta(ctx, w, h, dt, time) {
      const sp = this.reduced ? 0.3 : 1;
      this.santa.progress += (dt / 9.2) * sp;
      const p = this.santa.progress;
      if (p >= 1.15) {
        this.santa.dir = this.santa.dir === 1 ? -1 : 1;
        this.santa.progress = -0.05;
        this.santa.dropped = 0;
        return;
      }
      const dir = this.santa.dir;
      const sx = dir === 1 ? -190 + p * (w + 400) : (w + 190) - p * (w + 400);
      const sy = (dir === 1 ? 82 : 64) - Math.sin(Math.max(0, Math.min(1, p)) * Math.PI) * 24;
      const sc = w < 640 ? 0.62 : 0.88;

      this.santa.wake.push({ x: sx - dir * 24 * sc, y: sy + (Math.random() - 0.5) * 10, r: 2.2 + Math.random() * 2, alpha: 0.9, pink: Math.random() > 0.5 });
      if (this.santa.dropped === 0 && p > 0.34 && p < 0.68 && this.gifts.length < 2 && !document.body.classList.contains('is-intro')) {
        this.santa.dropped = 1;
        const dropX = dir === 1 ? Math.max(w * 0.14, Math.min(w * 0.25, sx)) : Math.max(w * 0.75, Math.min(w * 0.86, sx));
        this.spawnParachuteGift(dropX, sy + 18);
      }

      this.santa.wake = this.santa.wake.filter((pt) => {
        pt.alpha -= dt * 0.9; pt.y += 10 * dt;
        if (pt.alpha <= 0) return false;
        ctx.fillStyle = pt.pink ? `rgba(255, 130, 168, ${pt.alpha.toFixed(2)})` : `rgba(245, 185, 80, ${pt.alpha.toFixed(2)})`;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
        return true;
      });

      ctx.save(); ctx.translate(sx, sy);
      if (dir === -1) ctx.scale(-1, 1);

      ctx.save(); ctx.scale(sc, sc);
      ctx.strokeStyle = '#e5a43b'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(-24, 8); ctx.quadraticCurveTo(0, 11, 22, 8); ctx.quadraticCurveTo(28, 7, 29, 1); ctx.stroke();
      ctx.fillStyle = '#e84d68';
      ctx.beginPath(); ctx.moveTo(-20, 6); ctx.lineTo(-22, -8); ctx.quadraticCurveTo(-10, -4, 4, -4); ctx.quadraticCurveTo(15, -4, 21, -9); ctx.lineTo(17, 6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(-7, -11, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e84d68'; ctx.beginPath(); ctx.arc(4, -12, 4.6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      const r1 = 50 * sc, r2 = 86 * sc, r3 = 122 * sc, r4 = 158 * sc;
      ctx.strokeStyle = 'rgba(229, 164, 59, 0.72)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(16 * sc, -5 * sc); ctx.quadraticCurveTo(86 * sc, 2 * sc, r4 + 12 * sc, -9 * sc); ctx.stroke();
      this.drawReindeer(ctx, r1, -2 * sc, sc, time * 12, false);
      this.drawReindeer(ctx, r2, -4 * sc, sc, time * 12 + 1, false);
      this.drawReindeer(ctx, r3, -6 * sc, sc, time * 12 + 2, false);
      this.drawReindeer(ctx, r4, -8 * sc, sc, time * 12 + 3, true);
      ctx.restore();
    }

    drawAnimal(ctx, a, time, beat) {
      const blink = ((time + a.xfD * 8) % 4.0) > 3.84;
      ctx.rotate(Math.sin(time * 2.4 + a.xfD * 6) * (0.04 + beat * 0.04));

      ctx.fillStyle = 'rgba(210, 120, 155, 0.22)';
      ctx.beginPath(); ctx.ellipse(0, 4, 22, 5.5, 0, 0, Math.PI * 2); ctx.fill();

      if (a.type === 'penguin') {
        ctx.fillStyle = '#f5a623';
        ctx.beginPath(); ctx.ellipse(-6, 1, 5, 2.8, 0, 0, Math.PI * 2); ctx.ellipse(6, 1, 5, 2.8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#495e82'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.ellipse(0, -21, 16, 20, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.ellipse(0, -18, 11, 14, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#242b38';
        ctx.beginPath(); ctx.arc(-5, -28, 2.2, 0, Math.PI * 2); ctx.arc(5, -28, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255, 130, 168, 0.65)';
        ctx.beginPath(); ctx.ellipse(-9, -25, 3.2, 1.8, 0, 0, Math.PI * 2); ctx.ellipse(9, -25, 3.2, 1.8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f5a623';
        ctx.beginPath(); ctx.moveTo(-3.5, -25.5); ctx.lineTo(3.5, -25.5); ctx.lineTo(0, -21); ctx.closePath(); ctx.fill();
        ctx.fillStyle = a.hat;
        ctx.beginPath(); ctx.arc(0, -37, 10, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.roundRect(-11, -38.5, 22, 4, 2); ctx.fill();
        ctx.beginPath(); ctx.arc(0, -48, 3.6, 0, Math.PI * 2); ctx.fill();
        return;
      }

      if (a.type === 'snowman') {
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#e2b6c8'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, -13, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, -34, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = a.hat; ctx.beginPath(); ctx.roundRect(-12, -25, 24, 5.5, 3); ctx.fill();
        ctx.beginPath(); ctx.roundRect(4, -21, 5.5, 11, 2.5); ctx.fill();
        ctx.fillStyle = '#2d2430';
        ctx.beginPath(); ctx.arc(-4.5, -36, 2, 0, Math.PI * 2); ctx.arc(4.5, -36, 2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,130,168,0.62)';
        ctx.beginPath(); ctx.ellipse(-8, -33, 3, 1.7, 0, 0, Math.PI * 2); ctx.ellipse(8, -33, 3, 1.7, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f5923e';
        ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(8, -32.5); ctx.lineTo(0, -31); ctx.closePath(); ctx.fill();
        ctx.fillStyle = a.hat;
        ctx.beginPath(); ctx.moveTo(-10, -43); ctx.quadraticCurveTo(0, -60, 12, -46); ctx.lineTo(10, -43); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.roundRect(-11, -45, 22, 4.2, 2); ctx.fill();
        ctx.beginPath(); ctx.arc(10, -52, 3.8, 0, Math.PI * 2); ctx.fill();
        return;
      }

      // Body for Cat / Corgi / Bunny / Bear / Hamster
      ctx.fillStyle = a.body; ctx.strokeStyle = a.type === 'corgi' ? '#c98848' : '#e5adc0'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, -14, 17, 14.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      if (a.type === 'cat') {
        const wag = Math.sin(time * 4.2) * 5;
        ctx.strokeStyle = a.body; ctx.lineWidth = 5.5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(15, -8); ctx.quadraticCurveTo(28, -14 + wag, 24, -26 + wag); ctx.stroke();
        ctx.fillStyle = a.body; ctx.strokeStyle = '#e5adc0'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-14, -34); ctx.lineTo(-19, -49); ctx.lineTo(-5, -40); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(14, -34); ctx.lineTo(19, -49); ctx.lineTo(5, -40); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = a.ear;
        ctx.beginPath(); ctx.moveTo(-13, -36); ctx.lineTo(-16, -45); ctx.lineTo(-8, -39); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(13, -36); ctx.lineTo(16, -45); ctx.lineTo(8, -39); ctx.closePath(); ctx.fill();
      } else if (a.type === 'corgi') {
        ctx.fillStyle = a.body; ctx.strokeStyle = '#c98848'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(-13, -44, 6.5, 11, -0.32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(13, -44, 6.5, 11, 0.32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffe6d0'; ctx.beginPath(); ctx.ellipse(0, -11, 10, 10, 0, 0, Math.PI * 2); ctx.fill();
      } else if (a.type === 'bunny') {
        const ew = Math.sin(time * 3.6) * 0.14;
        ctx.fillStyle = a.body; ctx.strokeStyle = '#e5adc0'; ctx.lineWidth = 2;
        ctx.save(); ctx.translate(-6, -42); ctx.rotate(-0.18 + ew); ctx.beginPath(); ctx.ellipse(0, -9, 5, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
        ctx.save(); ctx.translate(6, -42); ctx.rotate(0.18 - ew); ctx.beginPath(); ctx.ellipse(0, -9, 5, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
      } else {
        ctx.fillStyle = a.body; ctx.strokeStyle = '#e5adc0'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(-13, -42, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(13, -42, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = a.ear; ctx.beginPath(); ctx.arc(-13, -42, 3, 0, Math.PI * 2); ctx.arc(13, -42, 3, 0, Math.PI * 2); ctx.fill();
      }

      ctx.fillStyle = a.body; ctx.strokeStyle = a.type === 'corgi' ? '#c98848' : '#e5adc0'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, -32, 17.5, 14.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (a.type === 'corgi' || a.type === 'hamster') {
        ctx.fillStyle = '#fff9f2'; ctx.beginPath(); ctx.ellipse(0, -28, 10, 7.5, 0, 0, Math.PI * 2); ctx.fill();
      }

      ctx.fillStyle = a.hat;
      ctx.beginPath(); ctx.moveTo(-9, -44); ctx.quadraticCurveTo(0, -60, 13, -46); ctx.lineTo(9, -44); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.roundRect(-11, -46, 22, 4.4, 2.2); ctx.fill();
      ctx.beginPath(); ctx.arc(13, -51, 3.8, 0, Math.PI * 2); ctx.fill();

      if (blink) {
        ctx.strokeStyle = '#3a2530'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(-9, -34); ctx.lineTo(-4, -34); ctx.moveTo(4, -34); ctx.lineTo(9, -34); ctx.stroke();
      } else {
        ctx.fillStyle = '#3a2530';
        ctx.beginPath(); ctx.arc(-6.4, -34, 2.4, 0, Math.PI * 2); ctx.arc(6.4, -34, 2.4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(-7.1, -34.8, 0.9, 0, Math.PI * 2); ctx.arc(5.7, -34.8, 0.9, 0, Math.PI * 2); ctx.fill();
      }

      ctx.fillStyle = 'rgba(255, 126, 165, 0.58)';
      ctx.beginPath(); ctx.ellipse(-11, -30.5, 3.6, 2.1, 0, 0, Math.PI * 2); ctx.ellipse(11, -30.5, 3.6, 2.1, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#5a3644'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(-4, -29); ctx.quadraticCurveTo(-2, -26, 0, -29); ctx.quadraticCurveTo(2, -26, 4, -29); ctx.stroke();

      ctx.fillStyle = a.hat; ctx.beginPath(); ctx.roundRect(-12.5, -22, 25, 5.2, 2.6); ctx.fill();
    }

    loop(now) {
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastT) / 1000));
      this.lastT = now;
      this.time += dt;

      if (!document.hidden) {
        const ctx = this.ctx;
        const w = this.width, h = this.height;
        const beat = this.getBeat();

        ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);

        // 1. LUSH PASTEL CHRISTMAS VILLAGE (Fills entire background!)
        this.drawPastelVillage(ctx, w, h, dt, this.time, beat);

        // 2. Continuous 2-Way Santa Sleigh + 4 Reindeer
        this.drawSanta(ctx, w, h, dt, this.time);

        // 3. 3-Layer Crisp Snowfall
        const sp = this.reduced ? 0.25 : 1;
        for (let i = 0; i < this.snowFar.length; i++) {
          const f = this.snowFar[i];
          f.y += f.vy * dt * sp; f.x += Math.sin(this.time + f.phase) * 9 * dt * sp;
          if (f.y > h + 8) { f.y = -8; f.x = Math.random() * w; }
          ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha})`;
          ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
        }
        for (let i = 0; i < this.snowMid.length; i++) {
          const f = this.snowMid[i];
          f.y += f.vy * dt * sp; f.x += Math.sin(this.time * 1.3 + f.phase) * 16 * dt * sp; f.rot += f.vRot * dt * sp;
          if (f.y > h + 12) { f.y = -12; f.x = Math.random() * w; }
          this.drawSnowflake(ctx, f.x, f.y, f.r, f.rot, f.alpha);
        }
        for (let i = 0; i < this.snowNear.length; i++) {
          const f = this.snowNear[i];
          f.y += f.vy * dt * sp;
          if (f.y > h + 16) { f.y = -16; f.x = Math.random() * w; }
          const g = ctx.createRadialGradient(f.x, f.y, 0.5, f.x, f.y, f.r);
          g.addColorStop(0, `rgba(255, 255, 255, ${f.alpha})`); g.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
        }

        // 4. Dropping Parachute Gifts
        const landY = h * 0.88;
        this.gifts = this.gifts.filter((g) => {
          if (g.state === 'falling') {
            g.y += g.vy * dt; g.x += Math.sin(this.time * 2.2 + g.phase) * 20 * dt;
            if (g.y >= landY) { g.y = landY; g.state = 'landed'; }
          } else {
            g.landTimer -= dt;
            if (g.landTimer < 1.2) g.alpha = Math.max(0, g.landTimer / 1.2);
            if (g.landTimer <= 0) return false;
          }
          ctx.save(); ctx.translate(g.x, g.y); ctx.globalAlpha = g.alpha;
          if (g.state === 'falling') {
            ctx.strokeStyle = 'rgba(220, 120, 150, 0.8)'; ctx.lineWidth = 1.4;
            ctx.beginPath(); ctx.moveTo(-16, -24); ctx.lineTo(-6, -4); ctx.moveTo(16, -24); ctx.lineTo(6, -4); ctx.stroke();
            ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#f5a8be'; ctx.lineWidth = 1.8;
            ctx.beginPath(); ctx.arc(0, -24, 17, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
          }
          ctx.fillStyle = g.color; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.roundRect(-14, -12, 28, 24, 6); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffe49e'; ctx.fillRect(-3, -12, 6, 24); ctx.fillRect(-14, -2.5, 28, 5);
          ctx.restore();
          return true;
        });

        // 5. 8 BIG Adorable Pastel Animals on the Cream Snow Hills!
        const mob = w < 640;
        const vis = this.animals.filter((a) => !mob || a.mob);
        if (!this.reduced && vis.length && !document.body.classList.contains('is-intro')) {
          this.cheerTimer -= dt;
          if (this.cheerTimer <= 0) {
            const pool = vis.filter((a) => a.id !== this.lastAnimal);
            this.cheerAnimal(pool[Math.floor(Math.random() * pool.length)] || vis[0], false);
            this.cheerTimer = 2.8 + Math.random() * 0.55;
          }
        }
        if (this.bubble) { this.bubble.timer -= dt; if (this.bubble.timer <= 0) this.bubble = null; }

        for (let i = 0; i < vis.length; i++) {
          const a = vis[i];
          if (a.jump > 0) a.jump = Math.max(0, a.jump - dt * 2.1);
          const hop = Math.sin(a.jump * Math.PI) * 32;
          const sc = mob ? a.scM : a.scD;
          const gy = h * a.yf;
          a.x = w * (mob ? a.xfM : a.xfD);
          a.y = gy - 26 * sc;
          a.r = 44 * sc;

          ctx.save(); ctx.translate(a.x, gy - hop); ctx.scale(sc, sc);
          this.drawAnimal(ctx, a, this.time, beat);
          ctx.restore();
        }

        if (this.bubble && !document.body.classList.contains('is-intro')) {
          const anc = this.animals.find((a) => a.id === this.bubble.id);
          if (anc && anc.x > 0) {
            const hop = Math.sin(anc.jump * Math.PI) * 32;
            const bx = Math.max(130, Math.min(w - 130, anc.x));
            const by = anc.y - 54 - hop * 0.55;
            ctx.save();
            ctx.globalAlpha = Math.min(1, this.bubble.timer * 2.2);
            ctx.font = '800 13px "Nunito", sans-serif';
            const tw = ctx.measureText(this.bubble.text).width + 28;
            ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#f5a8be'; ctx.lineWidth = 2.2;
            ctx.shadowColor = 'rgba(200, 90, 125, 0.25)'; ctx.shadowBlur = 14;
            ctx.beginPath(); ctx.roundRect(bx - tw / 2, by - 17, tw, 34, 17); ctx.fill(); ctx.stroke();
            ctx.shadowBlur = 0; ctx.fillStyle = '#5c3440'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(this.bubble.text, bx, by);
            ctx.restore();
          }
        }

        // 6. Pastel Starlight Fireworks, Trail & Candy Bursts
        this.fireworks = this.fireworks.filter((s) => {
          s.px = s.x; s.py = s.y; s.vx *= 0.95; s.vy = s.vy * 0.95 + 58 * dt;
          s.x += s.vx * dt; s.y += s.vy * dt; s.alpha -= s.decay * dt;
          if (s.alpha <= 0) return false;
          ctx.save(); ctx.globalAlpha = Math.max(0, s.alpha); ctx.strokeStyle = s.color;
          ctx.lineWidth = s.r; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(s.px, s.py); ctx.lineTo(s.x, s.y); ctx.stroke();
          ctx.restore();
          return true;
        });

        this.trail = this.trail.filter((t) => {
          t.alpha -= dt * 1.8; t.y -= 14 * dt;
          if (t.alpha <= 0) return false;
          ctx.save(); ctx.globalAlpha = t.alpha; ctx.fillStyle = t.color;
          ctx.font = `${t.size}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(t.char, t.x, t.y);
          ctx.restore();
          return true;
        });

        this.bursts = this.bursts.filter((b) => {
          b.vx *= 0.96; b.vy = b.vy * 0.96 + 150 * dt;
          b.x += b.vx * dt; b.y += b.vy * dt; b.alpha -= b.decay * dt;
          if (b.alpha <= 0) return false;
          ctx.save(); ctx.globalAlpha = Math.max(0, b.alpha); ctx.fillStyle = b.color;
          ctx.font = `${b.size}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(b.char, b.x, b.y);
          ctx.restore();
          return true;
        });
      }

      requestAnimationFrame((t) => this.loop(t));
    }
  }

  window.PastelEffects = PastelEffects;
})();
