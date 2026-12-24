/* ==========================================================================
   PASTEL CHRISTMAS POP-UP BOOK CONTROLLER — DÀNH CHO NGUYỄN BÍCH THẢO
   Cake Gift Box Intro, 3 Flavors, 4 Sticker Tabs, 5 Full Polaroids,
   Strawberry Cream Scratch Card, Wish Sticker Board & PNG Postcard Export
   ========================================================================== */
(function () {
  'use strict';

  const PHOTOS = [
    {
      tag: 'Polaroid 01 • Dâu Kem Đêm Đông',
      title: 'Dịu Dàng & Ngọt Ngào',
      sub: 'Ánh mắt trong trẻo, bình yên',
      wish: 'Chúc Nguyễn Bích Thảo một mùa Giáng Sinh thật bình yên, luôn giữ được ánh mắt trong trẻo và nụ cười dịu dàng sưởi ấm cả ngày đông.'
    },
    {
      tag: 'Polaroid 02 • Cacao Ấm Áp',
      title: 'Chăm Chỉ & Tự Tin',
      sub: 'Nhiệt huyết và bản lĩnh',
      wish: 'Mong rằng mọi nỗ lực, công việc và dự định của Thảo trong năm mới sắp tới đều nở hoa rực rỡ và suôn sẻ như ý muốn.'
    },
    {
      tag: 'Polaroid 03 • Kẹo Bông Noel',
      title: 'Thanh Lịch & Rạng Rỡ',
      sub: 'Nét duyên dáng, tươi tắn',
      wish: 'Giữa mùa Giáng Sinh lung linh, chúc cậu lúc nào cũng tỏa sáng theo cách riêng thật tự nhiên, duyên dáng và cuốn hút.'
    },
    {
      tag: 'Polaroid 04 • Bánh Quy Ngôi Sao',
      title: 'E Ấp & Duyên Dáng',
      sub: 'Đáng yêu tựa bông tuyết đầu mùa',
      wish: 'Gửi đến Thảo thật nhiều niềm vui nhỏ bé nhưng ấm lòng — ăn ngon, ngủ yên và luôn được yêu thương thật nhiều.'
    },
    {
      tag: 'Polaroid 05 • Chuông Vàng 24/12',
      title: 'Tinh Nghịch & Rạng Ngời',
      sub: 'Năng lượng tích cực ngập tràn',
      wish: 'Cảm ơn Thảo vì luôn mang lại nguồn năng lượng tích cực, ấm áp cho mọi người xung quanh. Merry Christmas 24/12! 🍓🎄✨'
    }
  ];

  const LYRICS = [
    { t: 0.4, s: '♪ Last Christmas ♪' },
    { t: 2.0, s: '♪ Last Christmas, I gave you my heart...' },
    { t: 5.2, s: '♪ But the very next day, you gave it away...' },
    { t: 8.9, s: '♪ This year, to save me from tears...' },
    { t: 12.3, s: "♪ I'll give it to someone special ✨" },
    { t: 15.8, s: '♪ Last Christmas, I gave you my heart ♥' },
    { t: 19.3, s: '♪ But the very next day, you gave it away...' },
    { t: 23.0, s: '♪ This year, to save me from tears...' },
    { t: 26.4, s: "♪ I'll give it to someone special 🎄" },
    { t: 30.8, s: '♪ Once bitten and twice shy...' },
    { t: 34.2, s: '♪ I keep my distance, but you still catch my eye' },
    { t: 44.8, s: '🍓 Merry Christmas 24/12 — Nguyễn Bích Thảo 🎄' },
    { t: 75.8, s: '♪ Last Christmas, I gave you my heart ♥' }
  ];

  const WISH_KEY = 'noel_pastel_thao_wishes_v1';
  const DEFAULT_WISHES = [
    'Chúc Thảo mùa Giáng Sinh ngọt ngào & ấm áp nhất nha~ 🍓',
    'Mong năm mới mọi dự định của Thảo đều suôn sẻ rực rỡ ✨',
    'Luôn xinh xắn, vui vẻ và cười thật tươi nhé Thảo ơi! 🎀'
  ];

  document.addEventListener('DOMContentLoaded', () => {
    const fx = new window.PastelEffects(document.getElementById('pastel-canvas'));
    const bgAudio = document.getElementById('bg-audio');
    const btnMusic = document.getElementById('btn-music');
    const toastEl = document.getElementById('cute-toast');

    let toastTimer = null;
    function showToast(msg, ms = 3000) {
      if (!toastEl) return;
      toastEl.textContent = msg;
      toastEl.classList.add('is-show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toastEl.classList.remove('is-show'), ms);
    }

    // 1. Audio Controller (Last Christmas Remix)
    const SANTA_WISHES = [
      'Ông già Noel gửi Thảo: Chúc mùa đông này luôn ấm áp và ngọt ngào như bánh dâu kem nha! 🍓🎄',
      'Quà bất ngờ 24/12: Năm mới chúc Thảo vạn sự hanh thông, gặp toàn điều dễ thương! ✨',
      'Bông tuyết may mắn: Mọi mệt mỏi năm cũ để tuyết phủ qua, chỉ giữ lại niềm vui thôi nha Thảo! ❄',
      'Quà từ Bắc Cực: Chúc Thảo lúc nào cũng tự tin, rạng rỡ và được yêu thương thật nhiều! ♥'
    ];
    const surpriseModal = document.getElementById('surprise-modal');
    const surpriseText = document.getElementById('surprise-wish-text');
    function openSurprise() {
      if (surpriseText) surpriseText.textContent = SANTA_WISHES[Math.floor(Math.random() * SANTA_WISHES.length)];
      surpriseModal?.classList.add('is-open');
      surpriseModal?.setAttribute('aria-hidden', 'false');
    }
    function closeSurprise() {
      surpriseModal?.classList.remove('is-open');
      surpriseModal?.setAttribute('aria-hidden', 'true');
    }
    fx.onGiftCatch = openSurprise;
    document.getElementById('btn-surprise-close')?.addEventListener('click', closeSurprise);
    document.getElementById('btn-surprise-ok')?.addEventListener('click', () => {
      closeSurprise();
      fx.triggerCandyShower();
      showToast('Đã nhận quà Noel siêu dễ thương cho Thảo ♥');
    });
    surpriseModal?.addEventListener('click', (e) => { if (e.target === surpriseModal) closeSurprise(); });
    document.getElementById('btn-call-santa')?.addEventListener('click', () => {
      fx.dropBonusGift();
      showToast('Đàn tuần lộc vừa thả hộp quà dù — chạm vào hộp quà rơi để mở nhé! 🎁');
    });

    let isPlaying = false;
    let fadeInt = null;
    function setMusicUI(playing) {
      isPlaying = playing;
      btnMusic?.classList.toggle('is-playing', playing);
    }
    function startMusic() {
      if (!bgAudio || isPlaying) return;
      fx.connectAudio(bgAudio);
      bgAudio.volume = 0.05;
      const p = bgAudio.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          setMusicUI(true);
          clearInterval(fadeInt);
          let v = 0.05;
          fadeInt = setInterval(() => {
            v = Math.min(0.62, v + 0.04);
            bgAudio.volume = v;
            if (v >= 0.62) clearInterval(fadeInt);
          }, 70);
        }).catch(() => {});
      }
    }
    btnMusic?.addEventListener('click', () => {
      if (isPlaying) { clearInterval(fadeInt); bgAudio.pause(); setMusicUI(false); }
      else startMusic();
    });

    // Live Synced Lyrics on Cover
    const lyricStrip = document.getElementById('lyric-strip');
    setInterval(() => {
      if (!lyricStrip || !bgAudio || bgAudio.paused) return;
      const cur = bgAudio.currentTime % 118;
      let line = LYRICS[0].s;
      for (let i = LYRICS.length - 1; i >= 0; i--) {
        if (cur >= LYRICS[i].t) { line = LYRICS[i].s; break; }
      }
      lyricStrip.textContent = line;
    }, 400);

    // 2. Cake Gift Box Opening Choreography
    const introGate = document.getElementById('intro-gate');
    const cakeStage = document.getElementById('cake-gift-stage');
    let opened = false;
    document.getElementById('btn-open-box')?.addEventListener('click', () => {
      if (opened) return;
      opened = true;
      startMusic();
      cakeStage?.classList.add('is-popped');
      fx.triggerCandyShower();
      setTimeout(() => {
        introGate?.classList.remove('is-open');
        document.body.classList.remove('is-intro');
      }, 650);
    });

    // 3. 3 Flavor Palettes (Strawberry / Matcha / Peach)
    const flavorBtns = document.querySelectorAll('.flavor-btn');
    flavorBtns.forEach((b) => {
      b.addEventListener('click', () => {
        const fl = b.getAttribute('data-flavor-pick');
        document.body.setAttribute('data-flavor', fl);
        flavorBtns.forEach((x) => x.classList.toggle('is-active', x === b));
        fx.playMusicBoxChime();
      });
    });

    // 4. 4 Sticker Tabs
    const tabs = document.querySelectorAll('.stab');
    const panes = {
      cover: document.getElementById('pane-cover'),
      album: document.getElementById('pane-album'),
      letter: document.getElementById('pane-letter'),
      wishes: document.getElementById('pane-wishes')
    };
    let scratchReady = false;

    function switchTab(name) {
      tabs.forEach((t) => {
        const active = t.getAttribute('data-tab') === name;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      Object.keys(panes).forEach((k) => panes[k]?.classList.toggle('is-active', k === name));
      if (name === 'letter' && !scratchReady) {
        scratchReady = true;
        setTimeout(drawCreamFrosting, 60);
      }
    }
    tabs.forEach((t) => t.addEventListener('click', () => switchTab(t.getAttribute('data-tab'))));
    document.getElementById('btn-go-album')?.addEventListener('click', () => switchTab('album'));
    document.getElementById('btn-candy-shower')?.addEventListener('click', () => {
      fx.triggerCandyShower();
      showToast('Pháo hoa kẹo ngọt Noel cho Nguyễn Bích Thảo nè~ 🎆🍬');
    });

    // Interactive Cookie Christmas Tree boing + firework on tap!
    const cakeTreeStage = document.getElementById('cake-tree-stage');
    cakeTreeStage?.addEventListener('click', (e) => {
      cakeTreeStage.classList.remove('is-boing');
      void cakeTreeStage.offsetWidth;
      cakeTreeStage.classList.add('is-boing');
      fx.playMusicBoxChime();
      fx.spawnPastelFirework(e.clientX, e.clientY);
      showToast('🎄 Cây thông bánh kem chúc Thảo Noel siêu ngọt ngào~');
    });

    // 5. Render 5 Full Uncropped Polaroid Photos from js/vault.js
    const polaroidGrid = document.getElementById('polaroid-grid');
    if (polaroidGrid) {
      PHOTOS.forEach((p, idx) => {
        const url = typeof window.getThaoPhotoUrl === 'function' ? window.getThaoPhotoUrl(idx + 1) : '';
        const card = document.createElement('article');
        card.className = 'polaroid-card';
        card.setAttribute('role', 'button');
        card.setAttribute('tabindex', '0');
        card.innerHTML = `
          <div class="polaroid-tape" aria-hidden="true"></div>
          <div class="polaroid-img-wrap"><img src="${url}" alt="${p.title}" loading="eager"></div>
          <div class="polaroid-cap">${p.title}</div>
          <div class="polaroid-sub">${p.sub}</div>
        `;
        card.addEventListener('click', () => openViewer(idx));
        card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openViewer(idx); } });
        polaroidGrid.appendChild(card);
      });
    }

    // Full Photo Viewer Modal
    const viewerModal = document.getElementById('photo-viewer');
    const viewerImg = document.getElementById('viewer-img');
    const viewerTag = document.getElementById('viewer-tag');
    const viewerCount = document.getElementById('viewer-count');
    const viewerTitle = document.getElementById('viewer-title');
    const viewerWish = document.getElementById('viewer-wish');
    const btnSlideshow = document.getElementById('btn-slideshow');
    const slideshowBar = document.getElementById('slideshow-bar');
    let curIdx = 0;
    let slideTimer = null;

    function stopSlideshow() {
      clearInterval(slideTimer);
      slideTimer = null;
      slideshowBar?.classList.remove('is-running');
      if (btnSlideshow) btnSlideshow.textContent = '▶ Tự động chiếu ảnh';
    }

    function toggleSlideshow() {
      if (slideTimer) {
        stopSlideshow();
        return;
      }
      slideshowBar?.classList.add('is-running');
      if (btnSlideshow) btnSlideshow.textContent = '⏸ Dừng chiếu ảnh';
      slideTimer = setInterval(() => showPhoto(curIdx + 1, 'next'), 3400);
    }
    btnSlideshow?.addEventListener('click', toggleSlideshow);

    function showPhoto(i, dir = 'next') {
      curIdx = (i + PHOTOS.length) % PHOTOS.length;
      const p = PHOTOS[curIdx];
      const url = typeof window.getThaoPhotoUrl === 'function' ? window.getThaoPhotoUrl(curIdx + 1) : '';
      if (viewerImg && url) {
        viewerImg.classList.remove('anim-next', 'anim-prev');
        void viewerImg.offsetWidth;
        viewerImg.src = url;
        viewerImg.classList.add(dir === 'prev' ? 'anim-prev' : 'anim-next');
      }
      if (viewerTag) viewerTag.textContent = p.tag;
      if (viewerCount) viewerCount.textContent = `${curIdx + 1} / ${PHOTOS.length}`;
      if (viewerTitle) viewerTitle.textContent = p.title;
      if (viewerWish) viewerWish.textContent = p.wish;
      fx.spawnCandyBurst(window.innerWidth / 2, window.innerHeight * 0.42, 16);
    }
    function openViewer(i) {
      stopSlideshow();
      showPhoto(i, 'next');
      viewerModal?.classList.add('is-open');
      viewerModal?.setAttribute('aria-hidden', 'false');
      fx.playMusicBoxChime();
    }
    function closeViewer() {
      stopSlideshow();
      viewerModal?.classList.remove('is-open');
      viewerModal?.setAttribute('aria-hidden', 'true');
    }
    document.getElementById('btn-viewer-close')?.addEventListener('click', closeViewer);
    document.getElementById('btn-viewer-prev')?.addEventListener('click', () => { stopSlideshow(); showPhoto(curIdx - 1, 'prev'); });
    document.getElementById('btn-viewer-next')?.addEventListener('click', () => { stopSlideshow(); showPhoto(curIdx + 1, 'next'); });
    viewerModal?.addEventListener('click', (e) => { if (e.target === viewerModal) closeViewer(); });

    const sw = document.getElementById('viewer-swipe');
    let swX = 0;
    sw?.addEventListener('touchstart', (e) => { swX = e.touches[0].clientX; }, { passive: true });
    sw?.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - swX;
      if (Math.abs(dx) > 40) { stopSlideshow(); showPhoto(curIdx + (dx < 0 ? 1 : -1), dx < 0 ? 'next' : 'prev'); }
    }, { passive: true });

    // 6. Strawberry Cream Scratch Card (Tab 3)
    const scCanvas = document.getElementById('scratch-canvas');
    const scPct = document.getElementById('scratch-pct');
    const scGuide = document.getElementById('scratch-guide');
    const btnScOpen = document.getElementById('btn-scratch-open');
    const btnScReset = document.getElementById('btn-scratch-reset');
    let scDone = false, scDown = false, scLast = null;

    function drawCreamFrosting() {
      if (!scCanvas) return;
      scDone = false;
      const ctx = scCanvas.getContext('2d');
      const w = scCanvas.width, h = scCanvas.height;
      ctx.globalCompositeOperation = 'source-over';
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#ff9cb5'); g.addColorStop(0.5, '#ffb8cb'); g.addColorStop(1, '#f486a5');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)'; ctx.font = '16px serif';
      for (let i = 0; i < 16; i++) ctx.fillText(i % 2 === 0 ? '🍓' : '❄', (i * 63 + 16) % (w - 24), (i * 37 + 26) % (h - 16));
      if (scPct) scPct.textContent = '0%';
      if (scGuide) scGuide.style.opacity = '1';
      if (btnScReset) btnScReset.hidden = true;
    }

    function openScratch() {
      if (!scCanvas || scDone) return;
      scDone = true;
      scCanvas.getContext('2d').clearRect(0, 0, scCanvas.width, scCanvas.height);
      if (scPct) scPct.textContent = '100%';
      if (scGuide) scGuide.style.opacity = '0';
      if (btnScReset) btnScReset.hidden = false;
      fx.triggerCandyShower();
    }

    function scratchMove(cx, cy) {
      if (!scCanvas || scDone) return;
      const rect = scCanvas.getBoundingClientRect();
      const x = ((cx - rect.left) / rect.width) * scCanvas.width;
      const y = ((cy - rect.top) / rect.height) * scCanvas.height;
      if (scGuide) scGuide.style.opacity = '0';
      const ctx = scCanvas.getContext('2d');
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = 36; ctx.lineCap = 'round';
      ctx.beginPath();
      if (scLast) { ctx.moveTo(scLast.x, scLast.y); ctx.lineTo(x, y); }
      else { ctx.moveTo(x, y); ctx.lineTo(x + 0.1, y + 0.1); }
      ctx.stroke();
      scLast = { x, y };

      const d = ctx.getImageData(0, 0, scCanvas.width, scCanvas.height).data;
      let cleared = 0;
      for (let i = 3; i < d.length; i += 4 * 32) if (d[i] < 20) cleared++;
      const pct = Math.min(100, Math.round((cleared / (d.length / (4 * 32))) * 100));
      if (scPct) scPct.textContent = `${pct}%`;
      if (pct >= 50) openScratch();
    }

    if (scCanvas) {
      scCanvas.addEventListener('pointerdown', (e) => {
        scDown = true; scLast = null;
        scCanvas.setPointerCapture(e.pointerId);
        scratchMove(e.clientX, e.clientY);
      });
      scCanvas.addEventListener('pointermove', (e) => { if (scDown) scratchMove(e.clientX, e.clientY); });
      const stop = () => { scDown = false; scLast = null; };
      scCanvas.addEventListener('pointerup', stop);
      scCanvas.addEventListener('pointercancel', stop);
      btnScOpen?.addEventListener('click', openScratch);
      btnScReset?.addEventListener('click', drawCreamFrosting);
    }

    // 7. Wish Sticker Board (Tab 4)
    const board = document.getElementById('sticker-board');
    const wishForm = document.getElementById('wish-form');
    const wishInput = document.getElementById('wish-input');
    const PINS = ['🍓', '🎄', '🎀', '⭐', '🍬'];

    function loadWishes() {
      try {
        const raw = localStorage.getItem(WISH_KEY);
        return raw !== null ? JSON.parse(raw) : DEFAULT_WISHES.slice();
      } catch { return DEFAULT_WISHES.slice(); }
    }
    function saveWishes(arr) {
      try { localStorage.setItem(WISH_KEY, JSON.stringify(arr.slice(-12))); } catch {}
    }
    function renderBoard() {
      if (!board) return;
      board.innerHTML = '';
      loadWishes().forEach((txt, idx) => {
        const div = document.createElement('div');
        div.className = 'wish-note';
        div.innerHTML = `<span class="wish-pin">${PINS[idx % PINS.length]}</span><span>${txt}</span>`;
        board.appendChild(div);
      });
    }
    renderBoard();

    wishForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = wishInput.value.trim();
      if (!val) return;
      const all = loadWishes();
      all.unshift(val);
      saveWishes(all);
      renderBoard();
      wishInput.value = '';
      fx.triggerCandyShower();
      showToast('Đã dán sticker điều ước Noel của Thảo lên bảng! ✨');
    });

    document.getElementById('btn-clear-notes')?.addEventListener('click', () => {
      saveWishes([]);
      renderBoard();
      showToast('Đã dọn sạch bảng sticker điều ước!');
    });

    // 8. Export Cute Pastel Christmas Postcard PNG
    document.getElementById('btn-export-card')?.addEventListener('click', () => {
      const url = typeof window.getThaoPhotoUrl === 'function' ? window.getThaoPhotoUrl(1) : '';
      const img = new Image();
      img.onload = () => {
        const out = document.createElement('canvas');
        out.width = 1080; out.height = 1350;
        const c = out.getContext('2d');
        const bg = c.createLinearGradient(0, 0, 1080, 1350);
        bg.addColorStop(0, '#fff6f8'); bg.addColorStop(0.5, '#ffe4ec'); bg.addColorStop(1, '#ffd4e2');
        c.fillStyle = bg; c.fillRect(0, 0, 1080, 1350);

        // Cream card frame
        c.fillStyle = '#ffffff'; c.strokeStyle = '#f5b8ca'; c.lineWidth = 8;
        c.beginPath(); c.roundRect(70, 70, 940, 1210, 48); c.fill(); c.stroke();

        // Title
        c.fillStyle = '#ef5b7a'; c.font = '700 86px "Dancing Script", cursive'; c.textAlign = 'center';
        c.fillText('Merry Christmas!', 540, 195);
        c.fillStyle = '#4d2c3a'; c.font = '700 36px "Playfair Display", Georgia, serif';
        c.fillText('Gửi Nguyễn Bích Thảo • 24/12', 540, 260);

        // Full uncropped portrait inside Polaroid frame
        const boxW = 680, boxH = 740, bx = 200, by = 310;
        c.fillStyle = '#fff0f4'; c.beginPath(); c.roundRect(bx, by, boxW, boxH, 28); c.fill();
        const scale = Math.min((boxW - 24) / img.naturalWidth, (boxH - 24) / img.naturalHeight);
        const dw = img.naturalWidth * scale, dh = img.naturalHeight * scale;
        c.drawImage(img, bx + (boxW - dw) / 2, by + (boxH - dh) / 2, dw, dh);

        // Footer wish
        c.fillStyle = '#6b3e4f'; c.font = '700 28px "Nunito", sans-serif';
        c.fillText('Chúc Thảo mùa Giáng Sinh thật ngọt ngào & bình an 🍓🎄✨', 540, 1145);

        const a = document.createElement('a');
        a.download = 'thiep-noel-dau-kem-nguyen-bich-thao.png';
        a.href = out.toDataURL('image/png');
        a.click();
        fx.playMusicBoxChime();
        showToast('Đã lưu thiệp Noel Dâu Kem PNG cực xinh! 📸');
      };
      if (url) img.src = url;
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeViewer();
      else if (viewerModal?.classList.contains('is-open')) {
        if (e.key === 'ArrowRight') showPhoto(curIdx + 1);
        else if (e.key === 'ArrowLeft') showPhoto(curIdx - 1);
      }
    });
  });
})();
