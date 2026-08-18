/* 冒烟测试：用桩 DOM/Canvas 执行 app.js，验证初始化与 generate() 无运行时错误 */
'use strict';
const fs = require('fs');
const vm = require('vm');

/* ---------- 假 DOM ---------- */
class El {
  constructor(tag) {
    this.tagName = String(tag).toUpperCase();
    this.children = [];
    this.style = {};
    this.dataset = {};
    this.listeners = {};
    this.attrs = {};
    this.checked = false;
    this.value = '';
    this.className = '';
    this.textContent = '';
    this.width = 0;
    this.height = 0;
    this.parent = null;
  }
  append(...kids) { kids.forEach(k => { k.parent = this; this.children.push(k); }); return this; }
  appendChild(k) { return this.append(k); }
  prepend(k) { k.parent = this; this.children.unshift(k); return this; }
  addEventListener(t, f) { (this.listeners[t] = this.listeners[t] || []).push(f); }
  dispatchEvent(type, ev) { (this.listeners[type] || []).forEach(f => f(ev || {})); }
  click() { (this.listeners.click || []).forEach(f => f({ preventDefault() {}, stopPropagation() {} })); }
  toDataURL() { return 'data:image/jpeg;base64,STUB'; }
  getContext() {
    const el = this;
    return {
      scale() {}, fillRect() {}, save() {}, restore() {}, translate() {}, rotate() {},
      beginPath() {}, moveTo() {}, lineTo() {}, closePath() {}, fill() {}, stroke() {},
      drawImage() {}, putImageData() {},
      createPattern() { return { pattern: true }; },
      createRadialGradient() { return { addColorStop() {} }; },
      createLinearGradient() { return { addColorStop() {} }; },
      getImageData(x, y, w, h) { return { data: new Uint8ClampedArray(w * h * 4) }; },
      measureText(t) { return { width: Math.max(10, t.length * 24) }; },
      fillText() {},
      set font(v) {}, set textAlign(v) {}, set textBaseline(v) {}, set fillStyle(v) {},
      set strokeStyle(v) {}, set lineWidth(v) {}, set shadowColor(v) {}, set shadowBlur(v) {}, set shadowOffsetY(v) {},
    };
  }
  set innerHTML(v) { this._innerHTML = v; this.children = []; }
  get innerHTML() { return this._innerHTML || ''; }
}

const ids = ['txt', 'fontList', 'texList', 'inkMainList', 'inkSecondList', 'inkDens', 'inkDensOut',
  'rot', 'rotOut', 'wob', 'wobOut', 'paperChaos', 'paperChaosOut',
  'sizeRand', 'sizeRandOut', 'bgTex', 'preview', 'sizeInfo', 'btnGen', 'btnShuffle', 'btnSave',
  'modeGroup', 'alignGroup', 'resGroup', 'saveName', 'btnSaveNote', 'saveList'];
const byId = {};
ids.forEach(id => { byId[id] = new El('div'); });

const inputs = [];
function mkInput(name, checked, value) {
  const el = new El('input');
  el.attrs.name = name;
  el.checked = !!checked;
  el.value = value;
  inputs.push(el);
  return el;
}
mkInput('mode', true, 'letter');
mkInput('mode', false, 'word');
mkInput('mode', false, 'line');
mkInput('align', true, 'left');
mkInput('align', false, 'center');
mkInput('align', false, 'right');
mkInput('res', true, '1');
mkInput('res', false, '2');
mkInput('res', false, '3');
// 字体复选框：默认前 6 个选中（与 app.js 一致）
const fontInputs = {};
['times', 'georgia', 'courier', 'impact', 'arialbl', 'playfair', 'oswald', 'special', 'marker', 'caveat']
  .forEach((fid, i) => { const el = new El('input'); el.dataset.font = fid; el.checked = i < 6; fontInputs[fid] = el; });
// 材质 / 墨水单选
const texRadio = new El('input'); texRadio.attrs.name = 'tex'; texRadio.checked = true; texRadio.value = 'newsprint';
const inkMainRadio = new El('input'); inkMainRadio.attrs.name = 'inkMain'; inkMainRadio.checked = true; inkMainRadio.value = 'black';
const inkSecondRadio = new El('input'); inkSecondRadio.attrs.name = 'inkSecond'; inkSecondRadio.checked = true; inkSecondRadio.value = 'red';
byId.inkDens.value = '70';
byId.paperChaos.value = '30';
byId.sizeRand.value = '40';

// 通用选择器匹配：input[name="x"]、input[name="x"][value="v"]、:checked
function selMatch(el, sel) {
  if (el.tagName !== 'INPUT') return false;
  const name = sel.match(/name="([^"]+)"/);
  if (name && el.attrs.name !== name[1]) return false;
  const val = sel.match(/value="([^"]+)"/);
  if (val && el.value !== val[1]) return false;
  if (sel.includes(':checked') && !el.checked) return false;
  return true;
}

const document = {
  readyState: 'complete',
  fonts: { ready: Promise.resolve() },
  createElement(tag) {
    if (String(tag).toLowerCase() === 'canvas') return new El('canvas');
    return new El(tag);
  },
  getElementById(id) { return byId[id]; },
  querySelector(sel) { return inputs.find(i => selMatch(i, sel)) || null; },
  querySelectorAll(sel) { return inputs.filter(i => selMatch(i, sel)); },
};
// fontList.querySelector('input[data-font="X"]')
byId.fontList.querySelector = (sel) => {
  const m = sel.match(/data-font="([^"]+)"/);
  return m ? fontInputs[m[1]] : null;
};
byId.texList.querySelector = () => texRadio;
byId.inkMainList.querySelector = () => inkMainRadio;
byId.inkSecondList.querySelector = () => inkSecondRadio;

// 键盘事件桩：记录 document 级监听器，便于模拟快捷键
document._listeners = {};
document.addEventListener = (t, f) => { (document._listeners[t] = document._listeners[t] || []).push(f); };
document.dispatchKey = (key, target) => {
  (document._listeners.keydown || []).forEach(f => f({ key, ctrlKey: false, metaKey: false, altKey: false, target: target || null }));
};

// localStorage 桩
const localStorageStub = {
  _d: {},
  getItem(k) { return Object.prototype.hasOwnProperty.call(this._d, k) ? this._d[k] : null; },
  setItem(k, v) { this._d[k] = String(v); },
  removeItem(k) { delete this._d[k]; },
};

class Path2D { moveTo() {} lineTo() {} closePath() {} }

/* ---------- 执行 ---------- */
const code = fs.readFileSync(require('path').join(__dirname, 'app.js'), 'utf8');
let asyncError = null;
process.on('unhandledRejection', (e) => { asyncError = e; });

const fn = new Function('document', 'Path2D', 'alert', 'confirm', 'localStorage', code);
try {
  fn(document, Path2D, () => {}, () => true, localStorageStub);
} catch (e) {
  console.error('SYNC ERROR:', e.message);
  console.error(e.stack.split('\n').slice(0, 6).join('\n'));
  process.exit(1);
}

setTimeout(() => {
  if (asyncError) {
    console.error('ASYNC ERROR:', asyncError && asyncError.message);
    process.exit(1);
  }
  try {
    // 填入默认文本并触发生成
    byId.txt.value = 'HELLO SIR\nWE TOOK YOUR NEWSPAPER\nIF YOU WANT IT BACK\nPAY 1000 DOLLARS\nIN UNMARKED COINS\nNO POLICE';
    byId.btnGen.click();
    const w1 = byId.preview.width, h1 = byId.preview.height;
    console.log('letter mode:', w1 + 'x' + h1, '|', JSON.stringify(byId.sizeInfo.textContent));
    if (!(w1 > 0 && h1 > 300)) { console.error('FAIL: layout too small'); process.exit(1); }

    // 切换到 word 模式再生成
    inputs.find(i => i.attrs.name === 'mode').checked = false;
    inputs.find(i => i.attrs.name === 'mode' && i.value === 'word').checked = true;
    byId.btnShuffle.click();
    const w2 = byId.preview.width, h2 = byId.preview.height;
    console.log('word mode  :', w2 + 'x' + h2, '|', JSON.stringify(byId.sizeInfo.textContent));

    // 三种对齐方式逐一生成
    for (const av of ['center', 'right', 'left']) {
      inputs.filter(i => i.attrs.name === 'align').forEach(i => { i.checked = i.value === av; });
      byId.btnGen.click();
      if (!(byId.preview.width > 0)) { console.error('FAIL: align ' + av); process.exit(1); }
    }
    console.log('align modes:', 'center/right/left OK');

    // 主色密度 0 与 100
    byId.inkDens.value = '0';
    byId.btnGen.click();
    byId.inkDens.value = '100';
    byId.btnGen.click();
    console.log('ink density : 0% / 100% OK');

    // 纸张混沌度 0 / 50 / 100（100 时每张纸片都随机换报纸）
    for (const pc of ['0', '50', '100']) {
      byId.paperChaos.value = pc;
      byId.btnGen.click();
      if (!(byId.preview.width > 0)) { console.error('FAIL: paperChaos ' + pc); process.exit(1); }
    }
    byId.paperChaos.value = '30';
    console.log('paper chaos : 0% / 50% / 100% OK');

    // 纸片大小随机度 0 / 50 / 100
    for (const sr of ['0', '50', '100']) {
      byId.sizeRand.value = sr;
      byId.btnGen.click();
      if (!(byId.preview.width > 0 && byId.preview.height > 0)) { console.error('FAIL: sizeRand ' + sr); process.exit(1); }
    }
    byId.sizeRand.value = '40';
    console.log('size rand   : 0% / 50% / 100% OK');

    // 快捷键 R：重掷随机种子（generate 会同步刷新 sizeInfo）
    byId.sizeInfo.textContent = 'BEFORE';
    document.dispatchKey('r', null);
    if (byId.sizeInfo.textContent === 'BEFORE') { console.error('FAIL: R key did not regenerate'); process.exit(1); }
    // 输入框聚焦时 R 不应触发
    byId.sizeInfo.textContent = 'BEFORE';
    document.dispatchKey('r', { tagName: 'TEXTAREA', isContentEditable: false });
    if (byId.sizeInfo.textContent !== 'BEFORE') { console.error('FAIL: R key fired while typing'); process.exit(1); }
    console.log('hotkey R    : reshuffle OK, typing-safe OK');

    // 3x 分辨率
    const res3 = inputs.find(i => i.attrs.name === 'res' && i.value === '3');
    inputs.find(i => i.attrs.name === 'res').checked = false;
    res3.checked = true;
    byId.btnGen.click();
    const w3 = byId.preview.width;
    console.log('3x res     :', w3 + 'x' + byId.preview.height);
    if (!(w3 >= w2 * 3 - 1)) { console.error('FAIL: 3x resolution not applied'); process.exit(1); }

    // 同一种子下重复生成：画布尺寸完全一致（分辨率等非画面改动不会打乱排版）
    byId.btnGen.click();
    const wA = byId.preview.width, hA = byId.preview.height;
    byId.btnGen.click();
    if (byId.preview.width !== wA || byId.preview.height !== hA) {
      console.error('FAIL: generation not seed-deterministic'); process.exit(1);
    }
    console.log('seeded      : deterministic OK');

    // 保存 → 载入 往返
    inputs.find(i => i.attrs.name === 'mode').checked = false;
    inputs.find(i => i.attrs.name === 'mode' && i.value === 'word').checked = true;
    byId.saveName.value = 'TEST NOTE';
    byId.btnSaveNote.click();
    const saved = JSON.parse(localStorageStub.getItem('TheRansomNote.saves'));
    if (!saved || !saved.length || saved[0].state.mode !== 'word' || saved[0].state.text.indexOf('HELLO') !== 0 || !saved[0].thumb) {
      console.error('FAIL: save did not capture state/thumb'); process.exit(1);
    }
    console.log('save        : state + thumb captured OK');
    inputs.find(i => i.attrs.name === 'mode' && i.value === 'word').checked = false;
    inputs.find(i => i.attrs.name === 'mode' && i.value === 'letter').checked = true;
    byId.txt.value = 'CHANGED TEXT';
    byId.sizeInfo.textContent = 'X';
    byId.saveList.children[0].children[2].children[0].click(); // 预览按钮 → applyState
    if (byId.txt.value !== 'HELLO SIR\nWE TOOK YOUR NEWSPAPER\nIF YOU WANT IT BACK\nPAY 1000 DOLLARS\nIN UNMARKED COINS\nNO POLICE') {
      console.error('FAIL: load did not restore text'); process.exit(1);
    }
    if (inputs.find(i => i.attrs.name === 'mode' && i.checked).value !== 'word') {
      console.error('FAIL: load did not restore mode'); process.exit(1);
    }
    if (byId.sizeInfo.textContent === 'X') { console.error('FAIL: load did not regenerate'); process.exit(1); }
    console.log('save/load   : round-trip OK');

    // 旧存档键（ransomNote.saves）自动迁移到 TheRansomNote.saves
    localStorageStub._d = {};
    localStorageStub.setItem('ransomNote.saves', JSON.stringify([{ id: 'old1', name: 'OLD NOTE', ts: 1, thumb: '', state: {} }]));
    byId.btnSaveNote.click();
    const migrated = JSON.parse(localStorageStub.getItem('TheRansomNote.saves'));
    if (!migrated.some(s => s.id === 'old1')) { console.error('FAIL: old save not migrated'); process.exit(1); }
    if (localStorageStub.getItem('ransomNote.saves') !== null) { console.error('FAIL: old key not removed'); process.exit(1); }
    console.log('migrate     : old saves carried over OK');

    // 即时生效：改文字后防抖自动重生成
    byId.sizeInfo.textContent = 'BEFORE-LIVE';
    byId.txt.dispatchEvent('input');
  } catch (e) {
    console.error('GENERATE ERROR:', e.message);
    process.exit(1);
  }
  setTimeout(() => {
    if (byId.sizeInfo.textContent === 'BEFORE-LIVE') {
      console.error('FAIL: live regen did not fire after input');
      process.exit(1);
    }
    console.log('live regen  : settings change OK');
    console.log('SMOKE TEST PASSED');
    process.exit(0);
  }, 400);
}, 100);
