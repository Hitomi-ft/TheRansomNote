/* ============================================================
 * THE RANSOM NOTE · 报纸拼贴勒索信生成器
 * 纯前端 Canvas 渲染，无任何依赖
 * ============================================================ */
(function () {
  'use strict';

  /* ---------------- 字体库 ---------------- */
  const FONTS = [
    { id: 'times',   label: 'Times New Roman', css: '"Times New Roman", Times, serif',                 weight: 700 },
    { id: 'georgia', label: 'Georgia',         css: 'Georgia, "Times New Roman", serif',              weight: 700 },
    { id: 'courier', label: 'Courier New',     css: '"Courier New", Courier, monospace',               weight: 700 },
    { id: 'impact',  label: 'Impact',          css: 'Impact, Haettenschweiler, "Arial Narrow Bold", sans-serif', weight: 400 },
    { id: 'arialbl', label: 'Arial Black',     css: '"Arial Black", Arial, sans-serif',                weight: 400 },
    { id: 'playfair',label: 'Playfair Display',css: '"Playfair Display", Georgia, serif',              weight: 700 },
    { id: 'oswald',  label: 'Oswald',          css: '"Oswald", "Arial Narrow", sans-serif',            weight: 500 },
    { id: 'special', label: 'Special Elite',   css: '"Special Elite", "Courier New", monospace',       weight: 400 },
    { id: 'marker',  label: 'Permanent Marker',css: '"Permanent Marker", "Comic Sans MS", cursive',    weight: 400 },
    { id: 'caveat',  label: 'Caveat',          css: '"Caveat", "Segoe Script", cursive',               weight: 600 },
  ];

  /* ---------------- 报纸材质 ---------------- */
  const TEX_W = 512, TEX_H = 512;

  function noiseCtx(ctx, w, h, amount) {
    const img = ctx.getImageData(0, 0, w, h);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const n = (Math.random() - 0.5) * amount * 255;
      d[i] += n; d[i + 1] += n; d[i + 2] += n;
    }
    ctx.putImageData(img, 0, 0);
  }

  function makeNewsprint(w, h, v) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    const bases = ['#f1ece0', '#e7e2d0', '#e2e8df'];
    ctx.fillStyle = bases[v % bases.length]; ctx.fillRect(0, 0, w, h);
    // 细横线（排版行）
    ctx.strokeStyle = 'rgba(70,64,52,0.10)';
    ctx.lineWidth = 1;
    for (let y = 0; y < h; y += 7) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    // 栏目分隔竖线
    ctx.strokeStyle = 'rgba(70,64,52,0.14)';
    for (let x = 40; x < w; x += 150) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    // 几团模糊的“铅字墨迹”
    for (let i = 0; i < 10; i++) {
      const x = Math.random() * w, y = Math.random() * h, r = 14 + Math.random() * 40;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(80,74,60,0.07)'); g.addColorStop(1, 'rgba(80,74,60,0)');
      ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    noiseCtx(ctx, w, h, 0.05);
    return c;
  }

  function makeVintage(w, h, v) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    const sets = [
      ['#efe3c4', '#e6d6ae', '#d9c493'],
      ['#eadfc0', '#dfcf9e', '#cfba82'],
      ['#f0e6cf', '#e8d9b4', '#dcc894'],
    ];
    const s = sets[v % sets.length];
    const g = ctx.createLinearGradient(0, 0, w * 0.7, h);
    g.addColorStop(0, s[0]); g.addColorStop(0.55, s[1]); g.addColorStop(1, s[2]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    // 水渍 / 霉斑
    for (let i = 0; i < 9; i++) {
      const x = Math.random() * w, y = Math.random() * h, r = 30 + Math.random() * 70;
      const rg = ctx.createRadialGradient(x, y, r * 0.1, x, y, r);
      rg.addColorStop(0, 'rgba(133,103,55,0.16)');
      rg.addColorStop(0.7, 'rgba(133,103,55,0.08)');
      rg.addColorStop(1, 'rgba(133,103,55,0)');
      ctx.fillStyle = rg; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    // 边缘做旧
    const vg = ctx.createRadialGradient(w / 2, h / 2, h * 0.35, w / 2, h / 2, w * 0.72);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(72,52,18,0.22)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);
    noiseCtx(ctx, w, h, 0.07);
    return c;
  }

  function makeMagazine(w, h, v) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    const bases = ['#fbfaf7', '#f5f5f1', '#f0f3f7'];
    ctx.fillStyle = bases[v % bases.length]; ctx.fillRect(0, 0, w, h);
    // 高光斜纹
    const g = ctx.createLinearGradient(0, 0, w, h * 0.8);
    g.addColorStop(0, 'rgba(255,255,255,0.85)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(180,180,190,0.14)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    noiseCtx(ctx, w, h, 0.025);
    return c;
  }

  function makeKraft(w, h, v) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    const bases = ['#c7a36b', '#b5925c', '#d2ac74'];
    ctx.fillStyle = bases[v % bases.length]; ctx.fillRect(0, 0, w, h);
    // 纸纤维
    for (let i = 0; i < 420; i++) {
      const x = Math.random() * w, y = Math.random() * h;
      const a = Math.random() * Math.PI, len = 3 + Math.random() * 14;
      ctx.strokeStyle = Math.random() < 0.5 ? 'rgba(96,64,26,0.16)' : 'rgba(238,214,166,0.20)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); ctx.stroke();
    }
    // 不均匀色块
    for (let i = 0; i < 7; i++) {
      const x = Math.random() * w, y = Math.random() * h, r = 40 + Math.random() * 90;
      const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
      rg.addColorStop(0, 'rgba(110,75,30,0.10)'); rg.addColorStop(1, 'rgba(110,75,30,0)');
      ctx.fillStyle = rg; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    noiseCtx(ctx, w, h, 0.06);
    return c;
  }

  function makeTabloid(w, h, v) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    const bases = ['#f4f1ea', '#eef0ea', '#f6f2e8'];
    ctx.fillStyle = bases[v % bases.length]; ctx.fillRect(0, 0, w, h);
    // 彩色照片色块
    const hueSets = [[6, 28, 210, 150, 320], [0, 45, 200, 130, 300], [12, 320, 220, 60, 280]];
    const hues = hueSets[v % hueSets.length];
    for (let i = 0; i < 12; i++) {
      const x = Math.random() * w, y = Math.random() * h, r = 26 + Math.random() * 70;
      const hh = hues[Math.floor(Math.random() * hues.length)];
      const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
      rg.addColorStop(0, 'hsla(' + hh + ',70%,52%,0.30)'); rg.addColorStop(1, 'hsla(' + hh + ',70%,52%,0)');
      ctx.fillStyle = rg; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    noiseCtx(ctx, w, h, 0.045);
    return c;
  }

  const TEXTURES = {
    newsprint: { name: '经典报纸', variants: 3, make: makeNewsprint },
    vintage:   { name: '泛黄旧报', variants: 3, make: makeVintage },
    magazine:  { name: '光滑杂志', variants: 3, make: makeMagazine },
    kraft:     { name: '牛皮纸',   variants: 3, make: makeKraft },
    tabloid:   { name: '彩色小报', variants: 3, make: makeTabloid },
  };
  const texCache = {};
  function getTexture(id, variant) {
    const v = variant || 0;
    const key = id + ':' + v;
    if (!texCache[key]) texCache[key] = TEXTURES[id].make(TEX_W, TEX_H, v);
    return texCache[key];
  }

  /* ---------------- 墨水颜色 ---------------- */
  const INKS = [
    { id: 'black',    name: '黑',   color: '#1a1a1a' },
    { id: 'red',      name: '红',   color: '#a3201c' },
    { id: 'blue',     name: '蓝',   color: '#1f4e9c' },
    { id: 'blueblack',name: '黑蓝', color: '#20284a' },
  ];

  /* ---------------- 布局常量 ---------------- */
  const FONT_SIZE = 54;          // 逻辑字号
  const CARD_H = FONT_SIZE * 1.5; // 卡片高度
  const ROW_GAP = FONT_SIZE * 0.52;
  const MARGIN = 64;
  const PAGE_W = 1280;           // 逻辑画布宽度

  /* ---------------- DOM ---------------- */
  const $ = (id) => document.getElementById(id);
  const els = {
    txt: $('txt'), fontList: $('fontList'), texList: $('texList'),
    inkMainList: $('inkMainList'), inkSecondList: $('inkSecondList'),
    inkDens: $('inkDens'), inkDensOut: $('inkDensOut'),
    paperChaos: $('paperChaos'), paperChaosOut: $('paperChaosOut'),
    sizeRand: $('sizeRand'), sizeRandOut: $('sizeRandOut'),
    rot: $('rot'), rotOut: $('rotOut'), wob: $('wob'), wobOut: $('wobOut'),
    bgTex: $('bgTex'), canvas: $('preview'), sizeInfo: $('sizeInfo'),
    btnGen: $('btnGen'), btnShuffle: $('btnShuffle'), btnSave: $('btnSave'),
    saveName: $('saveName'), btnSaveNote: $('btnSaveNote'), saveList: $('saveList'),
  };

  /* ---------------- 种子随机数 ---------------- */
  // 所有排版随机由种子驱动：改分辨率等非画面设置时沿用同一种子重渲染，
  // 画面不会被打乱；只有「换种随机」/ 快捷键 R 才重掷种子。
  let seed = (Math.random() * 0x7fffffff) >>> 0; // 主种子（当前排版）
  let cur = seed;                                // 随机流状态
  function rand() {
    cur = (cur * 1664525 + 1013904223) >>> 0;
    return cur / 4294967296;
  }
  function reseed() {
    seed = (Math.random() * 0x7fffffff) >>> 0;
    cur = seed;
  }
  // 每次生成都从主种子重新开始，保证同一设置下画面完全一致
  function resetSeed() { cur = seed; }

  /* ---------------- 工具 ---------------- */
  const rnd = (a, b) => a + rand() * (b - a);
  const pick = (arr) => arr[Math.floor(rand() * arr.length)];
  const randInt = (n) => Math.floor(rand() * n);

  // 纸片色调（用于“不同报纸混拼”的效果）
  const TINTS = [
    [247, 240, 220], [219, 202, 162], [214, 222, 214], [204, 213, 222],
    [233, 215, 197], [226, 221, 182], [196, 197, 190], [240, 226, 215],
  ];
  function randomTint(p) {
    const t = pick(TINTS);
    const a = (0.10 + rand() * 0.14) * p;
    return 'rgba(' + t[0] + ',' + t[1] + ',' + t[2] + ',' + a.toFixed(3) + ')';
  }
  const measCtx = document.createElement('canvas').getContext('2d');

  function fontStr(f, size) { return (f.weight ? f.weight + ' ' : '') + (size || FONT_SIZE) + 'px ' + f.css; }
  function measure(text, f, size) {
    measCtx.font = fontStr(f, size);
    return measCtx.measureText(text).width;
  }

  // 锯齿/剪刀剪裁路径（返回 Path2D，保证填充与描边边缘一致）
  function jaggedRect(x, y, w, h, j) {
    const pts = [];
    const step = 10;
    const nT = Math.max(2, Math.round(w / step));
    const nR = Math.max(2, Math.round(h / step));
    for (let i = 0; i <= nT; i++) pts.push([x + w * (i / nT), y + rnd(-j, j)]);
    for (let i = 0; i <= nR; i++) pts.push([x + w + rnd(-j, j), y + h * (i / nR)]);
    for (let i = 0; i <= nT; i++) pts.push([x + w * (1 - i / nT), y + h + rnd(-j, j)]);
    for (let i = 0; i <= nR; i++) pts.push([x + rnd(-j, j), y + h * (1 - i / nR)]);
    const p = new Path2D();
    p.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) p.lineTo(pts[i][0], pts[i][1]);
    p.closePath();
    return p;
  }

  /* ---------------- 生成流程 ---------------- */
  function buildTokens(text, mode, fonts, sizeRandP) {
    const tokens = []; // {space|break|card}
    const lines = text.split('\n');
    // 纸片大小因子：sizeRandP 0~1，0 时全部等大
    const sizeFactor = () => {
      const spread = 0.30;
      return 1 + (rand() * 2 - 1) * spread * sizeRandP;
    };
    const makeCard = (extra) => {
      const hf = sizeFactor();
      const fs = FONT_SIZE * hf;
      return Object.assign({ hf, fs, h: CARD_H * hf }, extra);
    };
    for (const rawLine of lines) {
      const line = rawLine.trimEnd();
      if (mode === 'letter') {
        for (const ch of line) {
          if (ch === ' ') { tokens.push({ space: true, w: FONT_SIZE * 0.42 }); continue; }
          const f = pick(fonts);
          const card = makeCard({ ch, f });
          card.w = measure(ch, f, card.fs) + FONT_SIZE * 0.46 * card.hf;
          tokens.push(card);
        }
      } else if (mode === 'word') {
        const words = line.split(/\s+/).filter(Boolean);
        words.forEach((wd, i) => {
          if (i > 0) tokens.push({ space: true, w: FONT_SIZE * 0.5 });
          const f = pick(fonts);
          const card = makeCard({ text: wd, f });
          card.w = measure(wd, f, card.fs) + FONT_SIZE * 0.42 * card.hf;
          tokens.push(card);
        });
      } else { // line
        const t = line.trim();
        if (t) {
          const f = pick(fonts);
          const card = makeCard({ text: t, f });
          card.w = measure(t, f, card.fs) + FONT_SIZE * 0.6 * card.hf;
          tokens.push(card);
        }
      }
      tokens.push({ brk: true });
    }
    return tokens;
  }

  function wrapRows(tokens, usableW) {
    const rows = [];
    let cur = [];
    for (const t of tokens) {
      if (t.brk) { if (cur.length) { rows.push(cur); cur = []; } continue; }
      if (cur.length && cur.reduce((s, c) => s + c.w, 0) + t.w > usableW) { rows.push(cur); cur = []; }
      cur.push(t);
    }
    if (cur.length) rows.push(cur);
    return rows;
  }

  function generate() {
    resetSeed(); // 从主种子重新开始随机流
    const text = els.txt.value.trim();
    const mode = document.querySelector('input[name="mode"]:checked').value;
    const align = document.querySelector('input[name="align"]:checked').value;
    const fonts = FONTS.filter(f => els.fontList.querySelector('input[data-font="' + f.id + '"]').checked);
    if (!fonts.length) { alert('请至少选择一种字体'); return; }
    const rotMax = parseFloat(els.rot.value);
    const wobMax = parseFloat(els.wob.value);
    const texId = els.texList.querySelector('input[name="tex"]:checked').value;
    const inkMain = INKS.find(i => els.inkMainList.querySelector('input[name="inkMain"]:checked').value === i.id).color;
    const inkSecond = INKS.find(i => els.inkSecondList.querySelector('input[name="inkSecond"]:checked').value === i.id).color;
    const inkDensity = parseFloat(els.inkDens.value);
    const chaosP = parseFloat(els.paperChaos.value) / 100;
    const sizeRandP = parseFloat(els.sizeRand.value) / 100;
    const showBg = els.bgTex.checked;
    const res = parseInt(document.querySelector('input[name="res"]:checked').value, 10);
    const texIds = Object.keys(TEXTURES);
    const texture = getTexture(texId);
    const pat = els.canvas.getContext('2d').createPattern(texture, 'repeat');
    const patCache = {};
    const patFor = (tid, tv) => {
      const k = tid + ':' + tv;
      if (!patCache[k]) patCache[k] = els.canvas.getContext('2d').createPattern(getTexture(tid, tv), 'repeat');
      return patCache[k];
    };

    const usableW = PAGE_W - MARGIN * 2;
    const rows = wrapRows(buildTokens(text, mode, fonts, sizeRandP), usableW);
    // 每行高度 = 行内最大纸片高（行高随随机大小自适应）
    const rowMax = rows.map(row => Math.max(CARD_H, ...row.map(t => t.h || 0)));
    const H = MARGIN * 2 + rowMax.reduce((s, h) => s + h + ROW_GAP, 0) - ROW_GAP;

    const canvas = els.canvas;
    canvas.width = Math.round(PAGE_W * res);
    canvas.height = Math.round(H * res);
    const ctx = canvas.getContext('2d');
    ctx.scale(res, res);

    // 背景
    if (showBg) {
      ctx.fillStyle = pat;
      ctx.fillRect(0, 0, PAGE_W, H);
      // 背景局部晕影
      const vg = ctx.createRadialGradient(PAGE_W / 2, H / 2, Math.min(PAGE_W, H) * 0.3, PAGE_W / 2, H / 2, Math.max(PAGE_W, H) * 0.75);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(40,30,15,0.14)');
      ctx.fillStyle = vg; ctx.fillRect(0, 0, PAGE_W, H);
    } else {
      ctx.fillStyle = '#faf8f2'; ctx.fillRect(0, 0, PAGE_W, H);
    }

    // 逐行绘制卡片（先算行内位置，再按对齐方式整体平移）
    let rowTop = MARGIN;
    rows.forEach((row, ri) => {
      const maxH = rowMax[ri];
      const yBase = rowTop + maxH; // 卡片底边基线
      let x = 0;
      const placed = [];
      for (const t of row) {
        if (t.space) { x += t.w; continue; }
        placed.push({ t, x });
        x += t.w + rnd(0, 5);
      }
      const rowW = x;
      let startX;
      if (align === 'center') startX = Math.max(MARGIN, MARGIN + (usableW - rowW) / 2 + rnd(-6, 6));
      else if (align === 'right') startX = Math.max(MARGIN, PAGE_W - MARGIN - rowW + rnd(-6, 0));
      else startX = MARGIN + rnd(0, 8);
      for (const p of placed) {
        const t = p.t, w = t.w, h = t.h;
        const cx = startX + p.x + w / 2;
        const cy = yBase - h / 2 + rnd(-wobMax, wobMax);
        const rot = rnd(-rotMax, rotMax);
        const ink = rand() * 100 < inkDensity ? inkMain : inkSecond;
        // 纸张混沌：随机换报纸类型/变体，并叠加随机纸色色调
        let texType = texId, variant = 0;
        if (rand() < chaosP) {
          texType = pick(texIds);
          variant = randInt(TEXTURES[texType].variants);
        } else if (rand() < chaosP) {
          variant = randInt(TEXTURES[texId].variants);
        }
        const tint = chaosP > 0 && rand() < chaosP ? randomTint(chaosP) : null;
        // 贴图 UV 随机：u/v 在贴图范围内随机采样（不旋转贴图，纸片长宽比例稳定）
        const uv = { u: rand() * TEX_W, v: rand() * TEX_H };
        drawCard(ctx, patFor(texType, variant), tint, t, cx, cy, w, h, rot, ink, res, uv);
      }
      rowTop += maxH + ROW_GAP;
    });

    // 整体噪点与暗角
    const overlay = document.createElement('canvas');
    overlay.width = Math.round(PAGE_W * res); overlay.height = Math.round(H * res);
    const octx = overlay.getContext('2d');
    octx.scale(res, res);
    octx.fillStyle = 'rgba(255,255,255,0.1)'; octx.fillRect(0, 0, PAGE_W, H);
    const img = octx.getImageData(0, 0, overlay.width, overlay.height);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) { const n = (rand() - 0.5) * 18; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
    octx.putImageData(img, 0, 0);
    ctx.drawImage(overlay, 0, 0, PAGE_W, H);

    els.sizeInfo.textContent = canvas.width + ' × ' + canvas.height + ' px';
    els.sizeInfo.dataset.w = canvas.width;
    els.sizeInfo.dataset.h = canvas.height;
  }

  function drawCard(ctx, pat, tint, t, cx, cy, w, h, rot, ink, res, uv) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot * Math.PI / 180);

    // 贴图 UV 随机：每张纸片采样贴图的不同区域（u/v 随机，贴图不旋转，
    // 保证纸片长宽比例只受纸片自身旋转影响）
    if (uv) {
      ctx.translate(-uv.u, -uv.v);
    }
    const px = uv ? uv.u : 0;
    const py = uv ? uv.v : 0;

    // 纸片本体（剪裁边缘 + 材质）
    ctx.shadowColor = 'rgba(0,0,0,0.35)';
    ctx.shadowBlur = 3 * res;
    ctx.shadowOffsetY = 2 * res;
    const path = jaggedRect(px - w / 2, py - h / 2, w, h, 2.2 * res);
    ctx.fillStyle = pat;
    ctx.fill(path);

    ctx.shadowColor = 'transparent';
    if (tint) { ctx.fillStyle = tint; ctx.fill(path); }
    ctx.strokeStyle = 'rgba(0,0,0,0.20)';
    ctx.lineWidth = 1 * res;
    ctx.stroke(path);

    ctx.restore();

    // 文字（只跟随纸片旋转，不随贴图旋转）
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot * Math.PI / 180);
    ctx.font = fontStr(t.f, t.fs);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = ink;
    const gy = h * 0.08 + rnd(-3, 3);
    ctx.fillText(t.ch !== undefined ? t.ch : t.text, 0, gy);
    ctx.restore();
  }

  /* ---------------- 即时生效（防抖） ---------------- */
  let regenTimer = null;
  function scheduleRegen() {
    clearTimeout(regenTimer);
    regenTimer = setTimeout(generate, 180);
  }

  /* ---------------- 换种随机（重掷种子） ---------------- */
  function shuffle() {
    reseed();
    generate();
  }

  /* ---------------- 存档与预览 ---------------- */
  const STORE_KEY = 'TheRansomNote.saves';
  const OLD_STORE_KEY = 'ransomNote.saves';
  function loadSaves() {
    // 旧存档键自动迁移（ransomNote.saves → TheRansomNote.saves）
    try {
      if (!localStorage.getItem(STORE_KEY) && localStorage.getItem(OLD_STORE_KEY)) {
        localStorage.setItem(STORE_KEY, localStorage.getItem(OLD_STORE_KEY));
        localStorage.removeItem(OLD_STORE_KEY);
      }
    } catch (e) { /* 忽略迁移失败 */ }
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || []; }
    catch (e) { return []; }
  }
  function persistSaves(list) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(list)); }
    catch (e) { alert('保存失败：本地存储空间不足'); }
  }

  function captureState() {
    return {
      text: els.txt.value,
      fonts: FONTS.filter(f => els.fontList.querySelector('input[data-font="' + f.id + '"]').checked).map(f => f.id),
      mode: document.querySelector('input[name="mode"]:checked').value,
      align: document.querySelector('input[name="align"]:checked').value,
      rot: els.rot.value, wob: els.wob.value,
      paperChaos: els.paperChaos.value, sizeRand: els.sizeRand.value,
      tex: els.texList.querySelector('input[name="tex"]:checked').value,
      bgTex: els.bgTex.checked,
      inkMain: els.inkMainList.querySelector('input[name="inkMain"]:checked').value,
      inkSecond: els.inkSecondList.querySelector('input[name="inkSecond"]:checked').value,
      inkDens: els.inkDens.value,
      res: parseInt(document.querySelector('input[name="res"]:checked').value, 10),
      seed: seed,
    };
  }

  function setRadioVal(name, value) {
    const el = document.querySelector('input[name="' + name + '"][value="' + value + '"]');
    if (!el) return;
    (document.querySelectorAll('input[name="' + name + '"]') || []).forEach(i => { i.checked = false; });
    el.checked = true;
  }

  function applyState(raw) {
    const s = Object.assign({
      text: '', fonts: ['times'], mode: 'letter', align: 'left',
      rot: '12', wob: '8', paperChaos: '30', sizeRand: '40',
      tex: 'newsprint', bgTex: true, inkMain: 'black', inkSecond: 'red',
      inkDens: '70', res: 1,
    }, raw || {});
    els.txt.value = s.text;
    FONTS.forEach(f => {
      const cb = els.fontList.querySelector('input[data-font="' + f.id + '"]');
      if (!cb) return;
      cb.checked = s.fonts.indexOf(f.id) !== -1;
      const lab = cb.parentElement || cb.parent;
      if (lab) lab.classList.toggle('selected', cb.checked);
    });
    setRadioVal('mode', s.mode);
    setRadioVal('align', s.align);
    setRadioVal('res', String(s.res));
    setRadioVal('tex', s.tex);
    setRadioVal('inkMain', s.inkMain);
    setRadioVal('inkSecond', s.inkSecond);
    els.bgTex.checked = !!s.bgTex;
    els.rot.value = s.rot; els.wob.value = s.wob;
    els.paperChaos.value = s.paperChaos; els.sizeRand.value = s.sizeRand;
    els.inkDens.value = s.inkDens;
    els.rotOut.textContent = s.rot + '°';
    els.wobOut.textContent = s.wob + 'px';
    els.paperChaosOut.textContent = s.paperChaos + '%';
    els.sizeRandOut.textContent = s.sizeRand + '%';
    els.inkDensOut.textContent = s.inkDens + '%';
    // 材质/墨水选项高亮同步
    [els.texList, els.inkMainList, els.inkSecondList].forEach(list => {
      const items = list.querySelectorAll ? list.querySelectorAll('.tex-opt, .ink-opt') : [];
      items.forEach(l => {
        const cb = l.querySelector('input');
        l.classList.toggle('selected', !!(cb && cb.checked));
      });
    });
    // 恢复存档时的种子，预览与保存时完全一致
    if (typeof s.seed === 'number') seed = s.seed; else reseed();
    generate();
  }

  function makeThumb(canvas) {
    if (!canvas.width || !canvas.height) return '';
    const tw = 260;
    const th = Math.max(1, Math.round(canvas.height * tw / canvas.width));
    const tc = document.createElement('canvas');
    tc.width = tw; tc.height = th;
    tc.getContext('2d').drawImage(canvas, 0, 0, tw, th);
    try { return tc.toDataURL('image/jpeg', 0.7); } catch (e) { return ''; }
  }

  function autoName() {
    const first = (els.txt.value.trim().split('\n')[0] || '未命名').slice(0, 18);
    const d = new Date();
    const pad = n => String(n).padStart(2, '0');
    return first + ' · ' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  function fmtTime(ts) {
    const d = new Date(ts);
    const pad = n => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  function renderSaveList() {
    const saves = loadSaves();
    els.saveList.innerHTML = '';
    if (!saves.length) {
      const p = document.createElement('p');
      p.className = 'hint';
      p.style.margin = '6px 0 0';
      p.textContent = '还没有存档：设置好效果后点击「保存此信」，以后可随时回来预览。';
      els.saveList.appendChild(p);
      return;
    }
    saves.forEach(item => {
      const div = document.createElement('div');
      div.className = 'save-item';
      const img = document.createElement('img');
      if (item.thumb) img.src = item.thumb;
      else img.className = 'no-thumb';
      const meta = document.createElement('div');
      meta.className = 'save-meta';
      const nm = document.createElement('div');
      nm.className = 'save-name';
      nm.textContent = item.name;
      const dt = document.createElement('div');
      dt.className = 'save-date';
      dt.textContent = fmtTime(item.ts);
      meta.append(nm, dt);
      const btns = document.createElement('div');
      btns.className = 'save-btns';
      const bLoad = document.createElement('button');
      bLoad.textContent = '预览';
      bLoad.className = 'btn-mini';
      bLoad.addEventListener('click', (e) => { e.stopPropagation(); applyState(item.state); });
      const bDel = document.createElement('button');
      bDel.textContent = '删除';
      bDel.className = 'btn-mini danger';
      bDel.addEventListener('click', (e) => {
        e.stopPropagation();
        if (confirm('删除存档「' + item.name + '」？')) {
          persistSaves(loadSaves().filter(s => s.id !== item.id));
          renderSaveList();
        }
      });
      btns.append(bLoad, bDel);
      div.append(img, meta, btns);
      div.addEventListener('click', () => applyState(item.state));
      els.saveList.appendChild(div);
    });
  }

  /* ---------------- UI 构建 ---------------- */
  function buildFontOptions() {
    els.fontList.innerHTML = '';
    FONTS.forEach((f, i) => {
      const label = document.createElement('label');
      label.className = 'font-opt' + (i < 6 ? ' selected' : '');
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.dataset.font = f.id;
      cb.checked = i < 6;
      cb.addEventListener('change', () => label.classList.toggle('selected', cb.checked));
      const sample = document.createElement('span');
      sample.className = 'sample';
      sample.style.fontFamily = f.css;
      sample.innerHTML = '<b>Aa</b> ' + f.label;
      label.append(cb, sample);
      els.fontList.appendChild(label);
    });
  }

  function buildTextureOptions() {
    els.texList.innerHTML = '';
    Object.keys(TEXTURES).forEach((id, i) => {
      const label = document.createElement('label');
      label.className = 'tex-opt' + (i === 0 ? ' selected' : '');
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'tex';
      radio.value = id;
      radio.checked = i === 0;
      radio.addEventListener('change', () => {
        if (radio.checked) els.texList.querySelectorAll('.tex-opt').forEach(l => l.classList.toggle('selected', l === label));
      });
      const thumb = document.createElement('canvas');
      thumb.width = 104; thumb.height = 72;
      const tctx = thumb.getContext('2d');
      tctx.drawImage(getTexture(id), 0, 0, 104, 72);
      const name = document.createElement('span');
      name.className = 'tname';
      name.textContent = TEXTURES[id].name;
      label.append(thumb, radio, name);
      els.texList.appendChild(label);
    });
  }

  function buildInkPickers() {
    [['inkMainList', 'inkMain', 0], ['inkSecondList', 'inkSecond', 1]].forEach(([listId, name, defIdx]) => {
      const list = els[listId];
      list.innerHTML = '';
      INKS.forEach((ink, i) => {
        const label = document.createElement('label');
        label.className = 'ink-opt' + (i === defIdx ? ' selected' : '');
        const radio = document.createElement('input');
        radio.type = 'radio';
        radio.name = name;
        radio.value = ink.id;
        radio.checked = i === defIdx;
        radio.addEventListener('change', () => {
          if (radio.checked) list.querySelectorAll('.ink-opt').forEach(l => l.classList.toggle('selected', l === label));
        });
        const dot = document.createElement('span');
        dot.className = 'dot';
        dot.style.background = ink.color;
        const nameEl = document.createElement('span');
        nameEl.textContent = ink.name;
        label.append(radio, dot, nameEl);
        list.appendChild(label);
      });
    });
  }

  /* ---------------- 事件 ---------------- */
  function wireEvents() {
    els.rot.addEventListener('input', () => { els.rotOut.textContent = els.rot.value + '°'; });
    els.wob.addEventListener('input', () => { els.wobOut.textContent = els.wob.value + 'px'; });
    els.inkDens.addEventListener('input', () => { els.inkDensOut.textContent = els.inkDens.value + '%'; });
    els.paperChaos.addEventListener('input', () => { els.paperChaosOut.textContent = els.paperChaos.value + '%'; });
    els.sizeRand.addEventListener('input', () => { els.sizeRandOut.textContent = els.sizeRand.value + '%'; });
    els.btnGen.addEventListener('click', generate);
    els.btnShuffle.addEventListener('click', shuffle);
    els.btnSave.addEventListener('click', () => {
      const w = els.canvas.width, h = els.canvas.height;
      if (!w || !h) { alert('请先生成拼贴'); return; }
      els.canvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = 'TheRansomNote-' + w + 'x' + h + '.png';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
      }, 'image/png');
    });

    // 快捷键 R：重掷随机种子（换种随机）
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'r' && e.key !== 'R') return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target;
      if (t && (t.tagName === 'TEXTAREA' || t.tagName === 'INPUT' || t.isContentEditable)) return;
      shuffle();
    });

    // 保存当前信件
    els.btnSaveNote.addEventListener('click', () => {
      if (!els.canvas.width) { alert('请先生成拼贴再保存'); return; }
      const saves = loadSaves();
      const item = {
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
        name: els.saveName.value.trim() || autoName(),
        ts: Date.now(),
        thumb: makeThumb(els.canvas),
        state: captureState(),
      };
      saves.unshift(item);
      persistSaves(saves);
      els.saveName.value = '';
      renderSaveList();
    });

    // 设置改动即时生效（防抖 180ms）
    [els.txt, els.rot, els.wob, els.paperChaos, els.sizeRand, els.inkDens].forEach(el => {
      el.addEventListener('input', scheduleRegen);
    });
    ['modeGroup', 'alignGroup', 'resGroup'].forEach(id => {
      $(id).addEventListener('change', scheduleRegen);
    });
    [els.fontList, els.texList, els.inkMainList, els.inkSecondList, els.bgTex].forEach(el => {
      el.addEventListener('change', scheduleRegen);
    });
  }

  /* ---------------- 启动 ---------------- */
  function init() {
    buildFontOptions();
    buildTextureOptions();
    buildInkPickers();
    wireEvents();
    renderSaveList();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(generate).catch(generate);
    } else {
      generate();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
