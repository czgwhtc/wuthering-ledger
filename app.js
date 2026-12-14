'use strict';

/* ==================== 常量与分类 ==================== */
const STORAGE_KEY = 'ledger.data.v1';
const PROFILE_KEY = 'ledger.profiles.v1';

/* 分类配置：icon 是图片缺失时的 emoji 兜底；chara/avatar 是角色头像 */
const CATEGORIES = {
  expense: [
    { key: 'food',      name: '餐饮', icon: '🍜', color: '#f97316', chara: '爱弥斯',   avatar: 'assets/chara/av-food.png' },
    { key: 'transport', name: '交通', icon: '🚗', color: '#3b82f6', chara: '绯雪',     avatar: 'assets/chara/av-transport.png' },
    { key: 'shopping',  name: '购物', icon: '🛒', color: '#ec4899', chara: '卡提希娅', avatar: 'assets/chara/av-shopping.png' },
    { key: 'housing',   name: '居住', icon: '🏠', color: '#8b5cf6', chara: '守岸人',   avatar: 'assets/chara/av-housing.png' },
    { key: 'fun',       name: '娱乐', icon: '🎮', color: '#14b8a6', chara: '心',       avatar: 'assets/chara/av-fun.png' },
    { key: 'medical',   name: '医疗', icon: '💊', color: '#ef4444', chara: '莫宁',     avatar: 'assets/chara/av-medical.png' },
    { key: 'study',     name: '学习', icon: '📚', color: '#6366f1', chara: '弗洛洛',   avatar: 'assets/chara/av-study.png' },
    { key: 'other',     name: '其他', icon: '📦', color: '#94a3b8', chara: '嘉贝莉娜', avatar: 'assets/chara/av-other.png' },
  ],
  income: [
    { key: 'salary',  name: '工资', icon: '💰', color: '#22c55e', chara: '景燃',     avatar: 'assets/chara/av-salary.png' },
    { key: 'bonus',   name: '奖金', icon: '🎁', color: '#eab308', chara: '锁暝',     avatar: 'assets/chara/av-bonus.png' },
    { key: 'invest',  name: '理财', icon: '📈', color: '#06b6d4', chara: '坎特蕾拉', avatar: 'assets/chara/av-invest.png' },
    { key: 'sidejob', name: '兼职', icon: '💼', color: '#a855f7', chara: '清宵',     avatar: 'assets/chara/av-sidejob.png' },
    { key: 'other',   name: '其他', icon: '📥', color: '#94a3b8', chara: '尤诺',     avatar: 'assets/chara/av-income-other.png' },
  ],
};

/* 记一笔弹层的角色立绘池（27 位 2.x 角色·官网全身渲染图；1.x 老角色只在壁纸轮换中出现），每次打开随机展示一张 */
const CHARA_ARTS = [
  { file: 'assets/chara/art-7.webp', name: '爱弥斯' },
  { file: 'assets/chara/art-8.webp', name: '心' },
  { file: 'assets/chara/art-9.webp', name: '尤诺' },
  { file: 'assets/chara/art-10.webp', name: '弗洛洛' },
  { file: 'assets/chara/art-17.webp', name: '布兰特' },
  { file: 'assets/chara/art-18.webp', name: '赞妮' },
  { file: 'assets/chara/art-19.webp', name: '夏空' },
  { file: 'assets/chara/art-20.webp', name: '卡提希娅' },
  { file: 'assets/chara/art-21.webp', name: '露帕' },
  { file: 'assets/chara/art-22.webp', name: '奥古斯塔' },
  { file: 'assets/chara/art-23.webp', name: '嘉贝莉娜' },
  { file: 'assets/chara/art-24.webp', name: '仇远' },
  { file: 'assets/chara/art-25.webp', name: '千咲' },
  { file: 'assets/chara/art-26.webp', name: '琳奈' },
  { file: 'assets/chara/art-27.webp', name: '莫宁' },
  { file: 'assets/chara/art-28.webp', name: '西格莉卡' },
  { file: 'assets/chara/art-29.webp', name: '绯雪' },
  { file: 'assets/chara/art-30.webp', name: '达妮娅' },
  { file: 'assets/chara/art-31.webp', name: '丽贝卡' },
  { file: 'assets/chara/art-32.webp', name: '露西' },
  { file: 'assets/chara/art-33.webp', name: '洛瑟菈' },
  { file: 'assets/chara/art-34.webp', name: '穗穗' },
  { file: 'assets/chara/art-35.webp', name: '清宵' },
  { file: 'assets/chara/art-36.webp', name: '景燃' },
  { file: 'assets/chara/art-37.webp', name: '秧秧·玄翎' },
  { file: 'assets/chara/art-38.webp', name: '陆赫斯' },
  { file: 'assets/chara/art-39.webp', name: '锁暝' },
];

function catOf(type, key) {
  return (CATEGORIES[type] || []).find(c => c.key === key) ||
    { key: 'other', name: '未知', icon: '❔', color: '#94a3b8' };
}

/* ==================== 背景图（固定或随机轮换） ==================== */
const BACKGROUNDS = [
  { file: 'assets/bg-01.jpg', pos: '50% 30%', name: '忌炎' },
  { file: 'assets/bg-02.jpg', pos: '50% 30%', name: '吟霖' },
  { file: 'assets/bg-03.jpg', pos: '50% 30%', name: '今汐' },
  { file: 'assets/bg-04.jpg', pos: '50% 30%', name: '长离' },
  { file: 'assets/bg-05.jpg', pos: '50% 30%', name: '折枝' },
  { file: 'assets/bg-06.jpg', pos: '50% 30%', name: '相里要' },
  { file: 'assets/bg-07.jpg', pos: '50% 30%', name: '椿' },
  { file: 'assets/bg-08.jpg', pos: '50% 30%', name: '守岸人' },
  { file: 'assets/bg-09.jpg', pos: '50% 30%', name: '珂莱塔' },
  { file: 'assets/bg-10.jpg', pos: '50% 30%', name: '洛可可' },
  { file: 'assets/bg-11.jpg', pos: '50% 30%', name: '菲比' },
  { file: 'assets/bg-12.jpg', pos: '50% 30%', name: '布兰特' },
  { file: 'assets/bg-13.jpg', pos: '50% 30%', name: '坎特蕾拉' },
  { file: 'assets/bg-14.webp', pos: '50% 30%', name: '赞妮' },
  { file: 'assets/bg-15.webp', pos: '50% 30%', name: '夏空' },
  { file: 'assets/bg-16.webp', pos: '50% 30%', name: '卡提希娅' },
  { file: 'assets/bg-17.webp', pos: '50% 30%', name: '露帕' },
  { file: 'assets/bg-18.webp', pos: '50% 30%', name: '弗洛洛' },
  { file: 'assets/bg-19.webp', pos: '50% 30%', name: '奥古斯塔' },
  { file: 'assets/bg-20.webp', pos: '50% 30%', name: '尤诺' },
  { file: 'assets/bg-21.webp', pos: '50% 30%', name: '嘉贝莉娜' },
  { file: 'assets/bg-22.webp', pos: '50% 30%', name: '仇远' },
  { file: 'assets/bg-23.webp', pos: '50% 30%', name: '千咲' },
  { file: 'assets/bg-24.webp', pos: '50% 30%', name: '琳奈' },
  { file: 'assets/bg-25.webp', pos: '50% 30%', name: '莫宁' },
  { file: 'assets/bg-26.webp', pos: '50% 30%', name: '爱弥斯' },
  { file: 'assets/bg-27.webp', pos: '50% 30%', name: '陆赫斯' },
  { file: 'assets/bg-28.webp', pos: '50% 30%', name: '西格莉卡' },
  { file: 'assets/bg-29.webp', pos: '50% 30%', name: '绯雪' },
  { file: 'assets/bg-30.webp', pos: '50% 30%', name: '达妮娅' },
  { file: 'assets/bg-31.webp', pos: '50% 30%', name: '丽贝卡' },
  { file: 'assets/bg-32.webp', pos: '50% 30%', name: '露西' },
  { file: 'assets/bg-33.webp', pos: '50% 30%', name: '洛瑟菈' },
  { file: 'assets/bg-34.webp', pos: '50% 30%', name: '穗穗' },
  { file: 'assets/bg-35.webp', pos: '50% 30%', name: '清宵' },
  { file: 'assets/bg-36.webp', pos: '50% 30%', name: '景燃' },
  { file: 'assets/bg-37.webp', pos: '50% 30%', name: '心' },
  { file: 'assets/bg-38.webp', pos: '50% 30%', name: '秧秧·玄翎' },
  { file: 'assets/bg-39.webp', pos: '50% 30%', name: '锁暝' },
];

const WALLPAPER_KEY = 'ledger.wallpaper.v1';
const BG_ROTATE_MS = 10000;
const wallpaperDefaults = { fixed: '', transparency: 91, brightness: 100 };
let wallpaper = { ...wallpaperDefaults };
let bgCurrentFile = '', bgTimer = null, bgRequest = 0;

function saveWallpaper() {
  try { localStorage.setItem(WALLPAPER_KEY, JSON.stringify(wallpaper)); }
  catch (e) { toast('背景设置仅本次有效，浏览器未能保存'); }
}

function renderWallpaper() {
  const current = BACKGROUNDS.find(bg => bg.file === bgCurrentFile);
  const mode = wallpaper.fixed ? 'fixed' : 'random';
  document.getElementById('wallpaper-current').textContent = current ? current.name : '正在加载壁纸';
  document.getElementById('wallpaper-summary').textContent =
    (wallpaper.fixed ? '固定 · ' + (current?.name || '加载中') : '随机轮换') + ' · 透明度 ' + wallpaper.transparency + '%';
  for (const button of document.querySelectorAll('#wallpaper-mode button')) {
    const active = button.dataset.mode === mode;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', active);
  }
  for (const button of document.querySelectorAll('#wallpaper-strip button')) {
    button.setAttribute('aria-pressed', button.dataset.file === bgCurrentFile);
  }
}

function applyWallpaperLevels() {
  const { transparency, brightness } = wallpaper;
  const style = document.documentElement.style;
  style.setProperty('--glass-bg', 'rgba(7,11,20,' + (100 - transparency) / 100 + ')');
  style.setProperty('--bg-brightness', brightness + '%');
  document.getElementById('glass-transparency').value = transparency;
  document.getElementById('glass-value').textContent = transparency + '%';
  document.getElementById('bg-brightness').value = brightness;
  document.getElementById('brightness-value').textContent = brightness + '%';
  renderWallpaper();
}

function scheduleWallpaper() {
  clearInterval(bgTimer);
  bgTimer = null;
  if (!wallpaper.fixed && !document.hidden) bgTimer = setInterval(randomWallpaper, BG_ROTATE_MS);
}

function showBackground(bg, pin = false) {
  // 只展示最近一次选择，慢速图片不能覆盖后来固定的壁纸。
  const request = ++bgRequest;
  const img = new Image();
  img.onload = () => {
    if (request !== bgRequest) return;
    const a = document.getElementById('bg-layer'), b = document.getElementById('bg-alt');
    const [front, back] = a.classList.contains('show') ? [a, b] : [b, a];
    back.style.backgroundImage = 'url("' + bg.file + '")';
    back.style.backgroundPosition = `var(--landscape-position, ${bg.pos})`;
    back.classList.add('show');
    front.classList.remove('show');
    bgCurrentFile = bg.file;
    if (pin) {
      wallpaper.fixed = bg.file;
      saveWallpaper();
    }
    renderWallpaper();
    scheduleWallpaper();
  };
  img.onerror = () => {
    if (request !== bgRequest) return;
    if (pin || wallpaper.fixed) toast('壁纸加载失败，请联网后重试或换一张');
    if (!bgCurrentFile) document.getElementById('wallpaper-current').textContent = '暂时无法加载壁纸';
    scheduleWallpaper();
  };
  clearInterval(bgTimer);
  img.src = bg.file;
}

function randomWallpaper() {
  const pool = BACKGROUNDS.filter(bg => bg.file !== bgCurrentFile);
  showBackground(pool[Math.floor(Math.random() * pool.length)], !!wallpaper.fixed);
}

function renderWallpaperStrip() {
  const strip = document.getElementById('wallpaper-strip');
  if (!strip.childElementCount) {
    strip.innerHTML = BACKGROUNDS.map(bg =>
      '<button type="button" data-file="' + bg.file + '"><img loading="lazy" alt="" src="' + bg.file + '"><span>' + bg.name + '</span></button>'
    ).join('');
  }
  renderWallpaper();
  const selected = strip.querySelector('[aria-pressed="true"]');
  if (selected) strip.scrollLeft = selected.offsetLeft - (strip.clientWidth - selected.offsetWidth) / 2;
}

function initWallpaperViewer() {
  const viewer = document.getElementById('wallpaper-viewer');
  const show = () => {
    viewer.showModal();
    document.body.classList.add('viewing-wallpaper');
  };
  document.getElementById('wallpaper-preview').addEventListener('click', show);
  viewer.addEventListener('close', () => document.body.classList.remove('viewing-wallpaper'));
  let lastTap = null;
  document.addEventListener('click', e => {
    const prev = lastTap;
    lastTap = null;
    if (viewer.open && e.target !== viewer) return;
    if (!viewer.open && (state.manageMode || e.target.closest(
      'button, a, input, label, select, textarea, summary, [role="button"], .sheet-wrap, .yb-wrap, dialog, #record-menu'
    ))) return;
    if (!viewer.open && (document.getElementById('sheet-wrap').classList.contains('open') ||
        document.getElementById('yb-wrap').classList.contains('open'))) return;
    // 使用 click 兼容触屏，滑动不会产生点击，连续点按钮也不会切换壁纸模式。
    if (prev && e.timeStamp - prev.time < 350 && Math.hypot(e.clientX - prev.x, e.clientY - prev.y) < 30) {
      if (viewer.open) viewer.close();
      else show();
    } else {
      lastTap = { time: e.timeStamp, x: e.clientX, y: e.clientY };
    }
  });
}

function initWallpaper() {
  initWallpaperViewer();
  try {
    const saved = JSON.parse(localStorage.getItem(WALLPAPER_KEY));
    if (BACKGROUNDS.some(bg => bg.file === saved?.fixed)) wallpaper.fixed = saved.fixed;
    for (const [key, min, max] of [['transparency', 0, 100], ['brightness', 20, 120]]) {
      if (Number.isInteger(saved?.[key])) wallpaper[key] = Math.max(min, Math.min(max, saved[key]));
    }
  } catch (e) { /* 使用默认值 */ }
  applyWallpaperLevels();
  const fixed = BACKGROUNDS.find(bg => bg.file === wallpaper.fixed);
  if (fixed) showBackground(fixed);
  else randomWallpaper();
  document.addEventListener('visibilitychange', scheduleWallpaper);
  document.getElementById('wallpaper-mode').addEventListener('click', e => {
    const mode = e.target.closest('button')?.dataset.mode;
    if (!mode) return;
    if (mode === 'fixed' && !bgCurrentFile) return toast('请先选择一张壁纸');
    ++bgRequest;
    wallpaper.fixed = mode === 'fixed' ? bgCurrentFile : '';
    saveWallpaper();
    scheduleWallpaper();
    renderWallpaper();
    if (!bgCurrentFile) randomWallpaper();
  });
  document.getElementById('wallpaper-next').addEventListener('click', randomWallpaper);
  document.getElementById('wallpaper-strip').addEventListener('click', e => {
    const file = e.target.closest('button')?.dataset.file;
    const bg = BACKGROUNDS.find(item => item.file === file);
    if (bg) showBackground(bg, true);
  });
  for (const [id, key] of [['glass-transparency', 'transparency'], ['bg-brightness', 'brightness']]) {
    const slider = document.getElementById(id);
    slider.addEventListener('input', () => {
      wallpaper[key] = +slider.value;
      applyWallpaperLevels();
    });
    slider.addEventListener('change', saveWallpaper);
  }
  document.getElementById('wallpaper-reset').addEventListener('click', () => {
    ++bgRequest;
    wallpaper = { ...wallpaperDefaults };
    applyWallpaperLevels();
    saveWallpaper();
    scheduleWallpaper();
    if (!bgCurrentFile) randomWallpaper();
  });
}

/* 月度版式是本机显示偏好，不随账本同步覆盖。 */
let monthlyLayout = 'list';
try { if (localStorage.getItem('ledger.monthly.layout') === 'calendar') monthlyLayout = 'calendar'; } catch (e) { /* keep default */ }
let calendarDate = null;
function setMonthlyLayout(value) {
  monthlyLayout = value === 'calendar' ? 'calendar' : 'list';
  try { localStorage.setItem('ledger.monthly.layout', monthlyLayout); } catch (e) { toast('本次已切换，浏览器未能保存版式'); }
  exitManageMode();
  updateSettingsUI();
  renderList();
}

/* ==================== 状态 ==================== */
const state = {
  tab: 'day',
  viewDate: todayStr(),
  viewMonth: todayStr().slice(0, 7),
  editingId: null,   // 正在编辑的记录 id，null 表示新增
  sheetType: 'expense',
  sheetCat: null,
  storageOk: true,
  profileName: '默认',
  profiles: null,    // { current, names: [] }
  manageMode: false, // 批量管理模式
  selectedIds: new Set(),
  sheetFromTab: 'day',  // 记一笔是从哪个页面打开的，保存后回去
  data: null,
};

/* ==================== 工具函数 ==================== */
function pad(n) { return n < 10 ? '0' + n : '' + n; }

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function fmtYuan(cents, withSymbol = true) {
  const neg = cents < 0;
  const yuan = (Math.abs(cents) / 100).toLocaleString('zh-CN', {
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  });
  return (neg ? '-' : '') + (withSymbol ? '¥' + yuan : yuan);
}

function fmtCompact(cents) {
  const yuan = cents / 100;
  if (yuan >= 10000) {
    const w = yuan / 10000;
    return (w >= 10 ? Math.round(w) : Math.round(w * 10) / 10) + '万';
  }
  return Math.round(yuan).toLocaleString('zh-CN');
}

function parseYuanToCents(s) {
  const n = parseFloat(s);
  if (!isFinite(n) || n <= 0 || n >= 1e9) return null;
  return Math.round(n * 100);
}

function monthAdd(m, delta) {
  const d = new Date(+m.slice(0, 4), +m.slice(5, 7) - 1 + delta, 1);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
}

/* ==================== 账期（可配置起始日） ==================== */
function periodStartDay() {
  const s = state.data.settings;
  return (s.monthStartOn === true && s.monthStartDay >= 1 && s.monthStartDay <= 28)
    ? s.monthStartDay : 1;
}

/* 日期 → 所属账期（用起始月 YYYY-MM 表示） */
function periodOfDate(dateStr) {
  const d0 = periodStartDay();
  if (d0 === 1) return dateStr.slice(0, 7);
  return +dateStr.slice(8, 10) >= d0 ? dateStr.slice(0, 7) : monthAdd(dateStr.slice(0, 7), -1);
}

function currentPeriodKey() { return periodOfDate(todayStr()); }

/* 期 → [起始日, 结束日] */
function periodRange(pk) {
  const d0 = periodStartDay();
  const start = `${pk}-${pad(d0)}`;
  const end = dayAdd(`${monthAdd(pk, 1)}-${pad(d0)}`, -1);
  return [start, end];
}

function periodLabel(pk) {
  const d0 = periodStartDay();
  if (d0 === 1) return `${+pk.slice(0, 4)}年${+pk.slice(5, 7)}月`;
  const [s, e] = periodRange(pk);
  return `${s.slice(0, 4)}.${+s.slice(5, 7)}.${+s.slice(8, 10)}–${+e.slice(5, 7)}.${+e.slice(8, 10)}`;
}

/* 图表用的短标签：自然月 "10月"，自定义 "9.15" */
function periodBarLabel(pk) {
  const d0 = periodStartDay();
  return d0 === 1 ? `${+pk.slice(5, 7)}月` : `${+pk.slice(5, 7)}.${d0}`;
}

const WEEK = ['日', '一', '二', '三', '四', '五', '六'];
function dayLabel(dateStr) {
  const [y, mo, da] = dateStr.split('-').map(Number);
  const w = new Date(y, mo - 1, da).getDay();
  let s = `${mo}月${da}日 周${WEEK[w]}`;
  if (dateStr === todayStr()) s += ' · 今天';
  return s;
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }

function stamp() {
  const d = new Date();
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}`;
}

/* ==================== 多账本（每人数据独立） ==================== */
function dataKey(name) { return STORAGE_KEY + '::' + (name || state.profileName); }

function loadProfiles() {
  let p = null;
  try {
    p = JSON.parse(localStorage.getItem(PROFILE_KEY));
  } catch (e) { /* ignore */ }
  if (p && Array.isArray(p.names) && p.names.length && p.names.includes(p.current)) {
    state.profiles = p;
  } else {
    // 首次升级：把旧的单账本数据迁移到「默认」账本
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try { localStorage.setItem(STORAGE_KEY + '::默认', raw); } catch (e) { /* ignore */ }
    }
    state.profiles = { current: '默认', names: ['默认'] };
    saveProfiles();
  }
  state.profileName = state.profiles.current;
}

function saveProfiles() {
  try { localStorage.setItem(PROFILE_KEY, JSON.stringify(state.profiles)); }
  catch (e) { state.storageOk = false; }
}

function switchProfile(name) {
  exitManageMode();
  saveData();  // 保存当前账本
  state.profileName = name;
  state.profiles.current = name;
  saveProfiles();
  loadData();
  state.viewMonth = currentPeriodKey();
  state.viewDate = todayStr();
  closeSheet();
  switchTab('day');
  renderAll();
  toast(`已切换到「${name}」账本`);
}

function createProfile(name) {
  name = name.trim().slice(0, 12);
  if (!name) { toast('请输入账本名字'); return; }
  if (state.profiles.names.includes(name)) { toast('这个名字已存在'); return; }
  state.profiles.names.push(name);
  saveProfiles();
  switchProfile(name);
  toast(`已创建「${name}」账本`);
}

function deleteProfile(name) {
  if (state.profiles.names.length <= 1) { toast('至少保留一个账本'); return; }
  exitManageMode();
  state.profiles.names = state.profiles.names.filter(n => n !== name);
  try { localStorage.removeItem(dataKey(name)); } catch (e) { /* ignore */ }
  try { localStorage.removeItem(backupKey(name)); } catch (e) { /* ignore */ }
  if (state.profileName === name) {
    state.profileName = state.profiles.names[0];
    state.profiles.current = state.profileName;
    saveProfiles();
    loadData();
    state.viewMonth = currentPeriodKey();
    state.viewDate = todayStr();
  } else {
    saveProfiles();
  }
  renderAll();
  toast(`已删除「${name}」账本`);
}

/* ==================== 存储层（按账本分键） ==================== */
function defaultData() {
  return {
    version: 1, records: [], deleted: {}, trash: [],
    settings: { monthlyBudget: 0, recurring: [], recurringOn: true, quickEntries: [] },
  };
}

function isValidRecord(r) {
  return r && (r.type === 'expense' || r.type === 'income') &&
    isFinite(+r.amountCents) && +r.amountCents > 0 &&
    typeof r.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.date);
}

function normalizeRecord(r) {
  return {
    id: String(r.id || uid()),
    type: r.type,
    amountCents: Math.round(+r.amountCents),
    category: String(r.category),
    date: r.date,
    note: String(r.note || '').slice(0, 100),
    createdAt: +r.createdAt || Date.now(),
    updatedAt: +r.updatedAt || +r.createdAt || Date.now(),
    recurringId: r.recurringId ? String(r.recurringId) : undefined,
    extId: r.extId ? String(r.extId).slice(0, 64) : undefined,  // 微信/支付宝交易单号，用于导入去重
  };
}

const TRASH_TTL = 30 * 86400000;

function validTrash(data, now = Date.now()) {
  const used = new Set(data.records.map(r => r.id));
  return (data.trash || []).filter(r => {
    if (used.has(r.id) || data.deleted[r.id] !== r.deletedAt ||
        !(r.deletedAt > now - TRASH_TTL)) return false;
    used.add(r.id);
    return true;
  });
}

// 不把本机回收站内的账单内容写入导出文件或同步数据。
function portableData({ trash, ...data }) { return data; }

function normalizeData(obj) {
  const data = defaultData();
  if (obj && Array.isArray(obj.records)) {
    data.records = obj.records.filter(isValidRecord).map(normalizeRecord);
  }
  if (obj && obj.settings && isFinite(+obj.settings.monthlyBudget)) {
    data.settings.monthlyBudget = Math.max(0, Math.round(+obj.settings.monthlyBudget));
    data.settings.budgetUpdatedAt = +obj.settings.budgetUpdatedAt || 0;
    data.settings.quickEntries = normalizeQuickEntries(obj.settings.quickEntries);
    data.settings.quickUpdatedAt = +obj.settings.quickUpdatedAt || 0;
    data.settings.recurringOn = obj.settings.recurringOn !== false;
    data.settings.monthStartOn = obj.settings.monthStartOn === true;
    data.settings.monthStartDay = Math.min(28, Math.max(1, +obj.settings.monthStartDay || 1));
    if (Array.isArray(obj.settings.recurring)) {
      data.settings.recurring = obj.settings.recurring
        .filter(b => b && +b.amountCents > 0 && +b.day >= 1 && +b.day <= 28)
        .map(b => ({
          id: String(b.id || uid()),
          name: String(b.name || '周期账单').slice(0, 12),
          amountCents: Math.round(+b.amountCents),
          category: String(b.category || 'other'),
          day: Math.round(+b.day),
          lastGen: b.lastGen || null,
        }));
    }
  }
  if (obj && obj.deleted && typeof obj.deleted === 'object') {
    data.deleted = {};
    for (const [id, t] of Object.entries(obj.deleted)) {
      if (+t) data.deleted[id] = +t;
    }
  }
  if (Array.isArray(obj?.trash)) {
    data.trash = obj.trash.filter(isValidRecord).map(r => ({ ...normalizeRecord(r), deletedAt: +r.deletedAt }));
    data.trash = validTrash(data);
  }
  return data;
}

function loadData() {
  clearDeleteUndo();
  try {
    const raw = localStorage.getItem(dataKey());
    const stored = raw && JSON.parse(raw);
    state.data = stored ? normalizeData(stored) : defaultData();
    if (stored?.trash?.length > state.data.trash.length) persistLocal();
  } catch (e) {
    state.storageOk = false;
    state.data = defaultData();
  }
}

function persistLocal(data = state.data) {
  try {
    localStorage.setItem(dataKey(), JSON.stringify(data));
    return true;
  } catch (e) {
    state.storageOk = false;
    return false;
  }
}

function saveData() {
  if (persistLocal()) scheduleAutoSync();
}

/* ==================== 查询 ==================== */
function recordsOfMonth(pk) {
  return state.data.records
    .filter(r => periodOfDate(r.date) === pk)
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
}

function sumsOf(records) {
  let income = 0, expense = 0;
  for (const r of records) {
    if (r.type === 'income') income += r.amountCents;
    else expense += r.amountCents;
  }
  return { income, expense };
}

/* ==================== 渲染 ==================== */
function dayAdd(dateStr, delta) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d + delta);
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
}

/* ==================== 每日明细（今日页） ==================== */
/* ==================== 周期账单 ==================== */
function initRecurring() {
  const s = state.data.settings;
  if (!s.recurringOn || !Array.isArray(s.recurring) || !s.recurring.length) return;
  const today = todayStr();
  const pk = currentPeriodKey();
  const d0 = periodStartDay();
  let added = 0;
  for (const b of s.recurring) {
    if (!(+b.day >= 1 && +b.day <= 28) || !+b.amountCents) continue;
    // 账单日落在本期内的具体日期：日 ≥ 起始日 → 本月，否则 → 下月
    const occur = +b.day >= d0 ? `${pk}-${pad(+b.day)}` : `${monthAdd(pk, 1)}-${pad(+b.day)}`;
    if (occur > today) continue;          // 本期还没到日子
    if (b.lastGen === pk) continue;       // 本期已生成过
    const exists = state.data.records.some(r => r.recurringId === b.id && periodOfDate(r.date) === pk);
    if (!exists) {
      state.data.records.push({
        id: uid(), type: 'expense', amountCents: b.amountCents, category: b.category,
        date: occur, note: b.name,
        createdAt: Date.now(), updatedAt: Date.now(), recurringId: b.id,
      });
      added++;
    }
    b.lastGen = pk;
  }
  if (added) { saveData(); toast(`周期账单已自动记入 ${added} 笔`); }
}

/* ==================== 设置页 ==================== */
let recDeleteArmed = null;
let recDeleteTimer = null;

function updateSettingsUI() {
  const layout = document.getElementById('monthly-layout');
  if (layout) layout.value = monthlyLayout;
  const s = state.data.settings;
  const swR = document.getElementById('sw-recurring');
  const swM = document.getElementById('sw-monthstart');
  if (swR) swR.classList.toggle('on', s.recurringOn !== false);
  if (swM) swM.classList.toggle('on', s.monthStartOn === true);
  const msInput = document.getElementById('ms-day');
  if (msInput && document.activeElement !== msInput) {
    msInput.value = s.monthStartOn === true ? (s.monthStartDay || 1) : '';
  }
  renderRecurringList();
  fillRecCatOptions();
}

function fillRecCatOptions() {
  const sel = document.getElementById('rec-cat');
  if (!sel || sel.options.length) return;
  sel.innerHTML = CATEGORIES.expense.map(c => `<option value="${c.key}">${c.icon} ${c.name}</option>`).join('');
}

function renderRecurringList() {
  const box = document.getElementById('recurring-list');
  if (!box) return;
  const list = state.data.settings.recurring || [];
  if (!list.length) {
    box.innerHTML = `<div class="set-desc" style="padding:8px 0 2px">还没有周期账单，用下面一行添加</div>`;
    return;
  }
  box.innerHTML = list.map(b => {
    const c = catOf('expense', b.category);
    const armed = recDeleteArmed === b.id;
    return `
    <div class="rec-row">
      <div class="cat-badge" style="--c:${c.color}">${catAvatarHTML(c)}</div>
      <div class="rec-info">
        <div class="rec-title-line">${esc(b.name)}</div>
        <div class="rec-sub-line">每月 ${b.day} 号 · ${fmtYuan(b.amountCents)}</div>
      </div>
      <button class="profile-btn danger ${armed ? 'armed' : ''}" data-rec="${b.id}">${armed ? '确认' : '删除'}</button>
    </div>`;
  }).join('');
}

function addRecurring() {
  const name = document.getElementById('rec-name').value.trim();
  const cents = parseYuanToCents(document.getElementById('rec-amount').value.trim());
  const day = Math.round(+document.getElementById('rec-day').value);
  const category = document.getElementById('rec-cat').value;
  if (!name) { toast('请填名称'); return; }
  if (!cents) { toast('请填正确的金额'); return; }
  if (!(day >= 1 && day <= 28)) { toast('日期请填 1-28 号'); return; }
  const s = state.data.settings;
  s.recurring = s.recurring || [];
  s.recurring.push({ id: uid(), name, amountCents: cents, category, day, lastGen: null });
  s.recurringOn = true;
  saveData();
  document.getElementById('rec-name').value = '';
  document.getElementById('rec-amount').value = '';
  document.getElementById('rec-day').value = '';
  initRecurring();
  updateSettingsUI();
  renderAll();
  toast('已添加周期账单');
}

function onRecDeleteClick(btn) {
  const id = btn.dataset.rec;
  if (recDeleteArmed !== id) {
    recDeleteArmed = id;
    clearTimeout(recDeleteTimer);
    recDeleteTimer = setTimeout(() => { recDeleteArmed = null; renderRecurringList(); }, 2500);
    renderRecurringList();
  } else {
    recDeleteArmed = null;
    clearTimeout(recDeleteTimer);
    const s = state.data.settings;
    s.recurring = (s.recurring || []).filter(b => b.id !== id);
    saveData();
    renderRecurringList();
    renderAll();
    toast('已删除周期账单（已生成的历史账单保留）');
  }
}

function dailyBudgetDetails(date) {
  const budget = state.data.settings.monthlyBudget;
  const pk = periodOfDate(date);
  const [start, end] = periodRange(pk);
  const days = Math.round((new Date(end) - new Date(start)) / 86400000) + 1;
  const records = recordsOfMonth(pk);
  const priorExpense = sumsOf(records.filter(r => r.date < date)).expense;
  const expense = sumsOf(records.filter(r => r.date === date)).expense;
  const remaining = Math.max(0, budget - priorExpense);
  return { budget, start, end, days, priorExpense, expense, remaining,
    dayBudget: Math.round(remaining / days), periodExpense: priorExpense + expense };
}

function openBudgetDetails() {
  const d = dailyBudgetDetails(state.viewDate);
  if (!(d.budget > 0)) return;
  const monthlyOver = Math.max(0, d.periodExpense - d.budget);
  const dayRemaining = d.dayBudget - d.expense;
  document.getElementById('budget-detail-content').innerHTML = `
    <p class="budget-detail-date">${esc(state.viewDate)} · 账期 ${d.start} 至 ${d.end}</p>
    <dl class="budget-breakdown">
      <div><dt>本期预算</dt><dd>${fmtYuan(d.budget)}</dd></div>
      <div><dt>截至前一天已支出</dt><dd>${fmtYuan(d.priorExpense)}</dd></div>
      <div><dt>用于计算的剩余预算</dt><dd>${fmtYuan(d.remaining)}</dd></div>
      <div><dt>本期总天数</dt><dd>${d.days} 天</dd></div>
    </dl>
    <p class="budget-equation">${fmtYuan(d.remaining)} ÷ ${d.days} 天 = <strong>日预算 ${fmtYuan(d.dayBudget)}</strong></p>
    <p class="budget-detail-note">仅扣除所选日期之前的支出，收入、当天及之后的支出不参与日预算计算。按分四舍五入。</p>
    <dl class="budget-breakdown">
      <div><dt>当天支出</dt><dd>${fmtYuan(d.expense)}</dd></div>
      <div class="${dayRemaining < 0 ? 'c-expense' : ''}"><dt>${dayRemaining < 0 ? '当日超支' : '当日剩余'}</dt><dd>${fmtYuan(Math.abs(dayRemaining))}</dd></div>
    </dl>
    ${monthlyOver > 0 ? `<p class="budget-over-note">本期截至所选日期已超预算 ${fmtYuan(monthlyOver)}，日预算最低为 ¥0.00。</p>` : ''}`;
  const dialog = document.getElementById('budget-detail');
  if (!dialog.open) dialog.showModal();
}

function summaryHTML(income, expense, period) {
  const amount = fmtYuan(expense);
  return `<div class="summary-grid${amount.length > 9 ? ' wide-amount' : ''}">
    <div class="sum-main"><span class="sum-label">${period}支出</span><strong>${amount}</strong></div>
    <div class="sum-item"><span class="sum-label">收入</span><b class="c-income">${fmtYuan(income)}</b></div>
    <div class="sum-item"><span class="sum-label">结余</span><b class="${income < expense ? 'c-expense' : ''}">${fmtYuan(income - expense)}</b></div>
  </div>`;
}

const emptyIcon = `<svg class="empty-icon" width="44" height="44" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
  <path d="M23 15v13l-4-3-4 3-4-3-4 3V5h10M11 11h5m-5 5h8m-8 5h4"/>
  <path d="M24 2q0 6 6 6-6 0-6 6 0-6-6-6 6 0 6-6Z"/>
</svg>`;

function renderDay() {
  const sw = document.getElementById('day-switcher');
  const records = state.data.records
    .filter(r => r.date === state.viewDate)
    .sort((a, b) => b.updatedAt - a.updatedAt);
  const isToday = state.viewDate === todayStr();

  sw.innerHTML = `
    <button class="ms-btn" data-act="dprev" aria-label="前一天">‹</button>
    <div class="ms-label">
      <label class="day-picker">${state.viewDate.slice(0, 4)}年${dayLabel(state.viewDate).replace(' · 今天', '')}
        <input type="date" id="day-jump" value="${state.viewDate}" aria-label="选择日期">
      </label>
      ${isToday ? '' : '<button class="ms-now" data-act="dnow">回今天</button>'}
    </div>
    <button class="ms-btn" data-act="dnext" aria-label="后一天">›</button>`;

  const { income, expense } = sumsOf(records);

  // 日预算：本期截至前一天的剩余预算 ÷ 本期总天数，不扣当天及之后的支出
  let dayBudgetHTML = '';
  const budget = state.data.settings.monthlyBudget;
  if (budget > 0) {
    const { dayBudget } = dailyBudgetDetails(state.viewDate);
    const pct = dayBudget > 0
      ? Math.min(999, Math.round(expense / dayBudget * 100))
      : (expense > 0 ? 999 : 0);
    const cls = pct >= 100 ? 'over' : pct >= 80 ? 'warn' : 'ok';
    const remain = dayBudget - expense;
    const txt = remain >= 0
      ? `日预算 ${fmtYuan(dayBudget)} · 已用 ${pct}% · 剩余 ${fmtYuan(remain)}`
      : `日预算 ${fmtYuan(dayBudget)} · 已超支 ${fmtYuan(-remain)}`;
    dayBudgetHTML = `
      <button type="button" class="budget budget-open" aria-label="查看日预算计算明细" aria-haspopup="dialog">
        <div class="budget-text ${cls}">${txt}</div>
        <div class="bbar"><div class="bfill ${cls}" style="width:${Math.min(100, pct)}%"></div></div>
        <span class="budget-detail-link">查看预算计算明细 ›</span>
      </button>`;
  }

  document.getElementById('day-summary-card').innerHTML = `
    ${summaryHTML(income, expense, isToday ? "今日" : "当日")}${dayBudgetHTML}`;

  const box = document.getElementById('day-record-list');
  box.innerHTML = (records.length || state.manageMode ? manageBarHTML(records, false) : '') + (records.length
    ? records.map(rowHTML).join('')
    : `<div class="empty">${emptyIcon}<div>${isToday ? '今天还没有账单' : '这一天没有账单'}</div><div class="empty-hint">点「＋」悬浮球记一笔吧</div></div>`);
}

function renderAll() {
  if (document.getElementById('sheet-wrap').classList.contains('open')) {
    renderQuickList();
    updateQuickToggle();
  }
  renderDay();
  renderMonthSwitchers();
  renderList();
  renderCharts();
  renderSearch();
  renderMe();
  renderProfiles();
  updateSettingsUI();
}

/* ==================== 搜索页 ==================== */
let searchHistory = [];
try { searchHistory = JSON.parse(localStorage.getItem('ledger.search.history')) || []; } catch (e) { /* ignore */ }

function saveSearchHistory() {
  try { localStorage.setItem('ledger.search.history', JSON.stringify(searchHistory)); } catch (e) { /* ignore */ }
}

function commitSearchHistory(q) {
  q = q.trim();
  if (!q) return;
  searchHistory = [q, ...searchHistory.filter(h => h !== q)].slice(0, 7);
  saveSearchHistory();
  renderSearchHistory();
}

function renderSearchHistory() {
  const box = document.getElementById('search-history');
  if (!box) return;
  box.innerHTML = searchHistory.length ? `
    <div class="search-drop-title">最近搜索</div>
    ${searchHistory.slice(0, 7).map(h =>
      `<button class="search-drop-item" data-q="${esc(h)}">${esc(h)}</button>`).join('')}
    <button class="search-drop-clear" id="btn-search-hist-clear">清空历史</button>` : '';
}

function showSearchDrop() {
  const box = document.getElementById('search-history');
  const input = document.getElementById('search-input');
  if (!box || !input || !searchHistory.length || input.value.trim()) return;
  renderSearchHistory();
  box.classList.remove('hidden');
}

function hideSearchDrop() {
  const box = document.getElementById('search-history');
  if (box) box.classList.add('hidden');
}

/* 匹配：备注 / 分类名 / 角色名 / 日期 / 金额（元） */
function searchRecords(q) {
  q = q.trim().toLowerCase();
  if (!q) return [];
  const num = parseFloat(q);
  return state.data.records.filter(r => {
    const c = catOf(r.type, r.category);
    const amt = r.amountCents / 100;
    return (r.note || '').toLowerCase().includes(q) ||
      c.name.toLowerCase().includes(q) ||
      (c.chara || '').toLowerCase().includes(q) ||
      r.date.includes(q) ||
      (isFinite(num) && num > 0 && Math.abs(amt - num) < 0.005);
  }).sort((a, b) => b.date.localeCompare(a.date) || b.updatedAt - a.updatedAt);
}

function renderSearchResults() {
  const box = document.getElementById('search-results');
  if (!box) return;
  const view = document.getElementById('view-search');
  const card = document.getElementById('search-results-card');
  const hint = document.getElementById('search-hint');
  const q = (document.getElementById('search-input').value || '').trim();
  if (!q) {
    box.innerHTML = '';
    card.classList.add('hidden');
    if (hint) hint.classList.remove('hidden');
    view.classList.remove('has-results');
    return;
  }
  card.classList.remove('hidden');
  if (hint) hint.classList.add('hidden');
  view.classList.add('has-results');
  const rows = searchRecords(q);
  if (!rows.length) {
    box.innerHTML = `<div class="empty">${emptyIcon}<div>没找到与「${esc(q)}」相关的账单</div></div>`;
    return;
  }
  const { income, expense } = sumsOf(rows);
  const groups = [];
  let cur = null;
  for (const r of rows) {
    if (!cur || cur.date !== r.date) {
      cur = { date: r.date, records: [] };
      groups.push(cur);
    }
    cur.records.push(r);
  }
  box.innerHTML = `
    ${state.manageMode ? manageBarHTML(rows) : ''}
    <div class="search-summary">共 <b>${rows.length}</b> 笔 · 支出 <b class="c-expense">${fmtYuan(expense, false)}</b> · 收入 <b class="c-income">${fmtYuan(income, false)}</b></div>
    ${groups.map(g => `
      <div class="day-group">
        <div class="day-head"><span>${dayLabel(g.date)}</span><span>支出 ${fmtYuan(sumsOf(g.records).expense)}</span></div>
        ${g.records.map(rowHTML).join('')}
      </div>`).join('')}`;
}

function renderSearch() {
  const shortcuts = document.getElementById('search-shortcuts');
  if (!shortcuts.innerHTML) {
    shortcuts.innerHTML = CATEGORIES.expense.map(c =>
      `<button type="button" data-q="${c.name}" aria-label="搜索${c.name}">${catAvatarHTML(c)}${c.name}</button>`
    ).join('');
  }
  renderSearchHistory();
  renderSearchResults();
}

function monthSwitcherHTML() {
  const custom = periodStartDay() !== 1;
  const isNow = state.viewMonth === currentPeriodKey();
  return `
    <button class="ms-btn" data-act="prev" aria-label="上一期">‹</button>
    <div class="ms-label">${periodLabel(state.viewMonth)}
      ${isNow ? '' : `<button class="ms-now" data-act="now">${custom ? '回本期' : '回本月'}</button>`}
    </div>
    <button class="ms-btn" data-act="next" aria-label="下一期">›</button>`;
}

function renderMonthSwitchers() {
  document.querySelectorAll('.month-switcher:not(.day-switcher)')
    .forEach(el => { el.innerHTML = monthSwitcherHTML(); });
}

/* ==================== 批量删除 ==================== */
let batchDeleteArmed = false;
let batchDeleteTimer = null;

function visibleRecords() {
  if (state.tab === 'day') return state.data.records.filter(r => r.date === state.viewDate);
  if (state.tab === 'search') return searchRecords(document.getElementById('search-input').value || '');
  return recordsOfMonth(state.viewMonth);
}

function renderRecordViews() { renderDay(); renderList(); renderSearchResults(); }

function enterManageMode(id) {
  closeCalendarDay();
  state.manageMode = true;
  state.selectedIds.clear();
  if (typeof id === 'string' && visibleRecords().some(r => r.id === id)) state.selectedIds.add(id);
  resetBatchDelete();
  document.getElementById('fab-add').classList.add('hidden');
  renderRecordViews();
}

function exitManageMode() {
  if (!state.manageMode) return;
  state.manageMode = false;
  state.selectedIds.clear();
  resetBatchDelete();
  document.getElementById('fab-add').classList.remove('hidden');
  renderList();
  renderDay();
  renderSearch();
}

function resetBatchDelete() {
  batchDeleteArmed = false;
  clearTimeout(batchDeleteTimer);
}

function toggleSelect(id) {
  if (state.selectedIds.has(id)) state.selectedIds.delete(id);
  else state.selectedIds.add(id);
  resetBatchDelete();
  renderRecordViews();
}

function toggleSelectAll(records) {
  const allSel = records.every(r => state.selectedIds.has(r.id));
  if (allSel) records.forEach(r => state.selectedIds.delete(r.id));
  else records.forEach(r => state.selectedIds.add(r.id));
  resetBatchDelete();
  renderRecordViews();
}

function onBatchDeleteClick() {
  // 只删除当前视图可见的勾选记录，防止残留选择造成误删。
  const ids = new Set(visibleRecords()
    .filter(r => state.selectedIds.has(r.id)).map(r => r.id));
  const n = ids.size;
  if (!n) { toast('请先选择要删除的账单'); return; }
  if (!batchDeleteArmed) {
    batchDeleteArmed = true;
    clearTimeout(batchDeleteTimer);
    batchDeleteTimer = setTimeout(() => { batchDeleteArmed = false; renderRecordViews(); }, 2500);
    renderRecordViews();
    return;
  }
  deleteRecordsWithUndo(ids);
  exitManageMode();
  renderAll();
}

function manageBarHTML(records, monthly = true) {
  if (!state.manageMode) {
    return `<div class="manage-bar">
      <span class="manage-hint">${monthly ? '本期' : '当日'}共 ${records.length} 笔</span>
      <span class="manage-group">
        ${monthly ? `<button type="button" class="manage-btn layout-toggle" data-toggle-layout>切换${monthlyLayout === 'calendar' ? '列表' : '日历'}</button>` : ''}
        ${records.length ? '<button class="manage-btn" data-manage="enter">批量删除</button>' : ''}
      </span>
    </div>`;
  }
  const n = records.filter(r => state.selectedIds.has(r.id)).length;
  const allSel = n === records.length && n > 0;
  return `<div class="manage-bar managing">
    <button class="manage-btn" data-manage="all">${allSel ? '取消全选' : '全选'}</button>
    <span class="manage-hint">已选 ${n} 笔</span>
    <span class="manage-group">
      <button class="manage-btn danger ${batchDeleteArmed ? 'armed' : ''}" data-manage="delete" ${n ? '' : 'disabled'}>${batchDeleteArmed ? '确认删除' : '删除'}</button>
      <button class="manage-btn" data-manage="exit">完成</button>
    </span>
  </div>`;
}

function calendarHTML(records) {
  const [start, end] = periodRange(state.viewMonth);
  if (!calendarDate || calendarDate < start || calendarDate > end) {
    const today = todayStr();
    calendarDate = today >= start && today <= end ? today : start;
  }
  const days = new Map();
  for (const r of records) {
    if (!days.has(r.date)) days.set(r.date, new Map());
    const groups = days.get(r.date), key = `${r.type}:${r.category}`;
    const group = groups.get(key) || { type: r.type, category: r.category, cents: 0 };
    group.cents += r.amountCents;
    groups.set(key, group);
  }
  const weekday = new Date(+start.slice(0, 4), +start.slice(5, 7) - 1, +start.slice(8, 10)).getDay();
  let cells = '<span class="calendar-blank" aria-hidden="true"></span>'.repeat((weekday + 6) % 7);
  let count = (weekday + 6) % 7;
  for (let date = start; date <= end; date = dayAdd(date, 1)) {
    const groups = [...(days.get(date) || new Map()).values()];
    const label = date.slice(5, 7) !== start.slice(5, 7) || date === start ? `${+date.slice(5, 7)}/${+date.slice(8, 10)}` : `${+date.slice(8, 10)}`;
    const weekdayLabel = '周' + WEEK[(count + 1) % 7];
    cells += `<button type="button" class="calendar-day${date === todayStr() ? ' is-today' : ''}" data-calendar-date="${date}" aria-haspopup="dialog" aria-pressed="${date === calendarDate}" aria-label="${date} ${weekdayLabel}${date === todayStr() ? ' 今天' : ''}">
      <span class="calendar-date">${label}<small class="calendar-weekday">${weekdayLabel}</small></span>${groups.length ? groups.map(g => {
        const c = catOf(g.type, g.category);
        return `<span class="calendar-category ${g.type === 'income' ? 'calendar-income' : 'calendar-expense'}"><span class="calendar-category-label">${c.avatar ? `<img class="calendar-category-avatar" src="${c.avatar}" alt="" title="${c.chara}" loading="lazy" onerror="this.outerHTML='${c.icon}'">` : `<span class="calendar-category-avatar-fallback" aria-hidden="true">${c.icon}</span>`}<span>${esc(c.name)}</span></span><strong>${g.type === 'income' ? '+' : '-'}${fmtYuan(g.cents, false)}</strong></span>`;
      }).join('') : '<span class="calendar-none">—</span>'}</button>`;
    count++;
  }
  cells += '<span class="calendar-blank" aria-hidden="true"></span>'.repeat((7 - count % 7) % 7);

  return `<div class="calendar-hint">分类合计（元） · 点日期查看明细或补账</div>
    <div class="ledger-calendar"><div class="calendar-week">${['一','二','三','四','五','六','日'].map(d => `<span>${d}</span>`).join('')}</div><div class="calendar-grid">${cells}</div></div>`;
}

function closeCalendarDay() {
  const dialog = document.getElementById('calendar-dialog');
  if (dialog.open) dialog.close();
}

function openCalendarDay(date) {
  calendarDate = date;
  document.querySelectorAll('[data-calendar-date]').forEach(button =>
    button.setAttribute('aria-pressed', String(button.dataset.calendarDate === date)));
  const dialog = document.getElementById('calendar-dialog');
  const rows = recordsOfMonth(state.viewMonth).filter(r => r.date === date);
  const { income, expense } = sumsOf(rows);
  document.getElementById('calendar-title').textContent = dayLabel(date);
  document.getElementById('calendar-totals').innerHTML =
    `<span>${rows.length} 笔</span><span>支出 <b class="c-expense">${fmtYuan(expense)}</b></span><span>收入 <b class="c-income">${fmtYuan(income)}</b></span>`;
  const list = document.getElementById('calendar-rows');
  list.innerHTML = rows.map(rowHTML).join('') || '<div class="calendar-empty">这一天还没有账单</div>';
  list.scrollTop = 0;
  document.getElementById('calendar-add').textContent = `＋ 记在 ${+date.slice(5, 7)} 月 ${+date.slice(8)} 日`;
  // 原生弹窗打开后，长按菜单也必须位于弹窗内才能交互。
  if (!dialog.open) {
    dialog.append(document.getElementById('record-menu'));
    dialog.showModal();
  }
}

// 在两期内截取同样多的自然日，避免把短月和长月多出的日期作比较。
function periodComparison(pk) {
  const [start, end] = periodRange(pk);
  const [prev, prevEnd] = periodRange(monthAdd(pk, -1));
  const today = todayStr();
  if (start > today) return '';
  const cutoff = today < end ? today : end;
  let a = start, b = prev;
  while (a < cutoff && b < prevEnd) {
    a = dayAdd(a, 1);
    b = dayAdd(b, 1);
  }
  let total = 0, prior = 0, hasPrior = false;
  for (const r of state.data.records) {
    if (r.type !== 'expense') continue;
    if (r.date >= start && r.date <= a) total += r.amountCents;
    if (r.date >= prev && r.date <= b) { prior += r.amountCents; hasPrior = true; }
  }
  const label = periodStartDay() === 1 ? '上月同期' : '上期同期';
  const diff = total - prior;
  const amount = diff === 0 ? '持平' : (diff > 0 ? '多花 ' : '少花 ') + fmtYuan(Math.abs(diff));
  const short = d => `${+d.slice(5, 7)}/${+d.slice(8)}`;
  return `<details class="period-comparison">
    <summary>${hasPrior ? `比${label} <b class="${diff > 0 ? 'c-expense' : diff < 0 ? 'c-income' : ''}">${amount}</b>` : label + '暂无支出记录'}</summary>
    <div>${short(start)} – ${short(a)}<strong>${fmtYuan(total)}</strong></div>
    <div>${short(prev)} – ${short(b)}<strong>${hasPrior ? fmtYuan(prior) : '无记录'}</strong></div>
  </details>`;
}

function renderList() {
  const records = recordsOfMonth(state.viewMonth);
  const { income, expense } = sumsOf(records);
  const budget = state.data.settings.monthlyBudget;

  let budgetHTML = '';
  if (budget > 0) {
    const pct = Math.min(999, Math.round(expense / budget * 100));
    const cls = pct >= 100 ? 'over' : pct >= 80 ? 'warn' : 'ok';
    const remain = budget - expense;
    const txt = remain >= 0
      ? `预算 ${fmtYuan(budget)} · 已用 ${pct}% · 剩余 ${fmtYuan(remain)}`
      : `预算 ${fmtYuan(budget)} · 已超支 ${fmtYuan(-remain)}`;
    budgetHTML = `
      <div class="budget">
        <div class="budget-text ${cls}">${txt}</div>
        <div class="bbar"><div class="bfill ${cls}" style="width:${Math.min(100, pct)}%"></div></div>
      </div>`;
  }

  document.getElementById('summary-card').innerHTML = `
    ${summaryHTML(income, expense, periodStartDay() === 1 ? "当月" : "本期")}${budgetHTML}${periodComparison(state.viewMonth)}`;

  const listBox = document.getElementById('record-list');
  document.getElementById('list-card').classList.toggle('calendar-card', monthlyLayout === 'calendar' && !state.manageMode);
  if (monthlyLayout === 'calendar' && !state.manageMode) {
    listBox.innerHTML = manageBarHTML(records) + calendarHTML(records);
    if (document.getElementById('calendar-dialog').open) openCalendarDay(calendarDate);
    return;
  }
  if (records.length === 0) {
    listBox.innerHTML = manageBarHTML(records) + `
      <div class="empty">
        ${emptyIcon}
        <div>本月还没有账单</div>
        <div class="empty-hint">点「＋」悬浮球记一笔吧</div>
      </div>`;
    return;
  }

  const groups = [];
  let cur = null;
  for (const r of records) {
    if (!cur || cur.date !== r.date) {
      cur = { date: r.date, records: [] };
      groups.push(cur);
    }
    cur.records.push(r);
  }
  listBox.innerHTML = manageBarHTML(records) + groups.map(g => {
    const dayExpense = sumsOf(g.records).expense;
    return `
      <div class="day-group">
        <div class="day-head"><span>${dayLabel(g.date)}</span><span>支出 ${fmtYuan(dayExpense)}</span></div>
        ${g.records.map(rowHTML).join('')}
      </div>`;
  }).join('');
}

function catAvatarHTML(c) {
  if (!c.avatar) return `<span aria-hidden="true">${c.icon}</span>`;
  return `<img src="${c.avatar}" alt="${c.name}" title="${c.chara}" loading="lazy" onerror="this.outerHTML='${c.icon}'">`;
}

function rowHTML(r) {
  const c = catOf(r.type, r.category);
  const sign = r.type === 'income' ? '+' : '-';
  const title = r.note ? esc(r.note) : c.name;
  const sub = r.note ? c.name : '';
  const checked = state.manageMode && state.selectedIds.has(r.id);
  const check = state.manageMode
    ? `<div class="sel-check ${checked ? 'on' : ''}">${checked ? '✓' : ''}</div>` : '';
  return `
    <div class="record-row ${state.manageMode ? 'selectable' : ''}" data-id="${esc(r.id)}" role="button" tabindex="0">
      ${check}
      <div class="cat-badge" style="--c:${c.color}" title="${c.chara}">${catAvatarHTML(c)}</div>
      <div class="rec-main">
        <div class="rec-title">${r.recurringId ? '<span class="rec-flag" title="周期账单">🔁</span>' : ''}${title}</div>
        ${sub ? `<div class="rec-sub">${sub}</div>` : ''}
      </div>
      <div class="rec-amount ${r.type === 'income' ? 'c-income' : 'c-expense'}">${sign}${fmtYuan(r.amountCents)}</div>
    </div>`;
}

function renderCharts() {
  renderYbBanner();
  const records = recordsOfMonth(state.viewMonth);
  const expense = sumsOf(records).expense;
  const donutTitle = periodBarLabel(state.viewMonth);

  // 分类占比环形图
  const byCat = {};
  for (const r of records) {
    if (r.type === 'expense') byCat[r.category] = (byCat[r.category] || 0) + r.amountCents;
  }
  const items = Object.entries(byCat)
    .map(([key, cents]) => ({ ...catOf('expense', key), cents }))
    .sort((a, b) => b.cents - a.cents);

  document.getElementById('donut-card').innerHTML = `
    <div class="card-title">支出分类 · ${donutTitle}</div>
    ${expense ? donutSVG(items, expense, donutTitle) : `<div class="empty">${emptyIcon}<div>本期暂无支出</div></div>`}
    <div class="legend">${items.map(it => `
      <div class="legend-row" style="--tone:${it.color};--share:${expense ? it.cents / expense * 100 : 0}%">
        <span class="dot" style="background:${it.color}"></span>
        <img class="legend-ava" src="${it.avatar}" alt="" loading="lazy" onerror="this.remove()">
        <span class="legend-name">${it.name}</span>
        <span class="legend-val">${fmtYuan(it.cents)}</span>
        <span class="legend-pct">${expense ? (it.cents / expense * 100).toFixed(1) : 0}%</span>
      </div>`).join('')}
    </div>`;

  // 近 6 期收支趋势
  const rows = [];
  for (let i = 5; i >= 0; i--) {
    const pk = monthAdd(state.viewMonth, -i);
    const s = sumsOf(recordsOfMonth(pk));
    rows.push({ m: pk, label: periodBarLabel(pk), income: s.income, expense: s.expense });
  }
  document.getElementById('bars-card').innerHTML = `
    <div class="card-title">${periodStartDay() === 1 ? '近 6 个月' : '近 6 期'}收支趋势</div>
    ${barsSVG(rows)}
    <div class="chart-legend">
      <span><i class="dot" style="background:var(--income)"></i>收入</span>
      <span><i class="dot" style="background:var(--expense)"></i>支出</span>
    </div>`;
}

function donutSVG(items, totalCents, monthNum) {
  const C = 2 * Math.PI * 78;
  let body = '';
  if (!items.length) {
    body = `<circle cx="100" cy="100" r="78" fill="none" stroke="#ffffff24" stroke-width="30"/>`;
  } else {
    let acc = 0;
    for (const it of items) {
      const len = it.cents / totalCents * C;
      body += `<circle cx="100" cy="100" r="78" fill="none" stroke="${it.color}" stroke-width="30"
        stroke-dasharray="${len} ${C}" stroke-dashoffset="${-acc}" transform="rotate(-90 100 100)"/>`;
      acc += len;
    }
  }
  return `
  <svg class="donut" viewBox="0 0 200 200" role="img" aria-label="支出分类占比">
    ${body}
    <text x="100" y="92" text-anchor="middle" class="svg-label">${monthNum} · 支出</text>
    <text x="100" y="116" text-anchor="middle" class="svg-total" style="font-size:${Math.min(18, 190 / fmtYuan(totalCents).length)}px">${fmtYuan(totalCents)}</text>
  </svg>`;
}

function barsSVG(rows) {
  const W = 344, H = 190, x0 = 44, x1 = 338, yBase = 150, yTop = 14;
  const plotH = yBase - yTop;
  const maxVal = Math.max(0, ...rows.map(r => Math.max(r.income, r.expense)));
  if (maxVal === 0) return `<div class="empty-chart">近 6 个月暂无账单</div>`;

  const slot = (x1 - x0) / rows.length;
  const barW = 14, gap = 4, groupW = barW * 2 + gap;
  let out = '';
  [1, 0.5].forEach(t => {
    const y = yBase - plotH * t;
    out += `<line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" class="grid"/>`;
    out += `<text x="${x0 - 4}" y="${y + 3}" text-anchor="end" class="svg-tick">¥${fmtCompact(maxVal * t)}</text>`;
  });
  out += `<line x1="${x0}" y1="${yBase}" x2="${x1}" y2="${yBase}" class="axis"/>`;

  rows.forEach((r, i) => {
    const cx = x0 + slot * i + slot / 2;
    const hIn = Math.max(r.income > 0 ? 3 : 0, r.income / maxVal * plotH);
    const hEx = Math.max(r.expense > 0 ? 3 : 0, r.expense / maxVal * plotH);
    const mLabel = r.label || (+r.m.slice(5, 7) + '月');
    out += `
      <rect x="${(cx - groupW / 2).toFixed(1)}" y="${(yBase - hIn).toFixed(1)}" width="${barW}" height="${hIn.toFixed(1)}" rx="3" class="bar-income"><title>${mLabel}收入 ${fmtYuan(r.income)}</title></rect>
      <rect x="${(cx - groupW / 2 + barW + gap).toFixed(1)}" y="${(yBase - hEx).toFixed(1)}" width="${barW}" height="${hEx.toFixed(1)}" rx="3" class="bar-expense"><title>${mLabel}支出 ${fmtYuan(r.expense)}</title></rect>
      <text x="${cx.toFixed(1)}" y="${yBase + 16}" text-anchor="middle" class="svg-month">${mLabel}</text>`;
  });
  return `<svg class="bars" viewBox="0 0 ${W} ${H}" role="img" aria-label="近6期收支趋势">${out}</svg>`;
}

function renderMe() {
  document.getElementById('profile-summary').textContent = `${state.profileName} · 共 ${state.data.records.length} 笔`;
  const budget = state.data.settings.monthlyBudget;
  document.getElementById('budget-summary').textContent = budget ? `每期 ${fmtYuan(budget)}` : '设置预算与超支提醒';
  if (state.tab === 'me') renderBackupStatus();
  if (openSubId === 'view-data') renderTrash();
  const input = document.getElementById('budget-input');
  if (document.activeElement !== input) {
    const b = state.data.settings.monthlyBudget;
    input.value = b ? (b / 100) : '';
  }
  const dates = state.data.records.map(r => r.date).sort();
  document.getElementById('me-stats').textContent = dates.length
    ? `账本「${state.profileName}」· 共 ${dates.length} 笔 · ${dates[0]} ~ ${dates[dates.length - 1]}`
    : `账本「${state.profileName}」· 还没有任何账单`;
  document.getElementById('storage-warn').classList.toggle('hidden', state.storageOk);
}

/* ==================== 账单导入（微信 / 支付宝 CSV） ==================== */
/* 关键词 → 分类规则，按顺序匹配，先命中先得（交通/居住等具体词放前面，餐饮这类泛词放最后） */
const BILL_RULES = [
  { cat: 'transport', words: ['美团单车', '哈啰', '哈罗单车', '青桔', '共享单车', '滴滴', '高德', '出租车', '网约车', '花小猪', 't3出行', '曹操出行', '地铁', '公交', '一卡通', '交通卡', '12306', '铁路', '航空', '机票', '南方航空', '东方航空', '国航', '携程', '去哪儿', '同程', '加油', '中国石化', '中国石油', '壳牌', '停车'] },
  { cat: 'housing', words: ['房租', '租房', '物业', '水费', '电费', '燃气', '水电', '宽带', '供暖', '热力', '中国移动', '中国联通', '中国电信', '话费', '充电桩', '自如', '贝壳'] },
  { cat: 'fun', words: ['腾讯视频', '爱奇艺', '优酷', '芒果tv', '哔哩哔哩', 'bilibili', 'b站', '大会员', 'steam', '游戏', '米哈游', '库洛', '鸣潮', '原神', '崩坏', '网易', '猫眼', '淘票票', '电影', '影院', 'ktv', '网吧', '网咖', '密室', '剧本杀', '网易云', 'qq音乐', '酷狗', '抖音', '快手', '喜马拉雅'] },
  { cat: 'study', words: ['当当', '书店', '孔夫子', '新华书店', '学校', '大学', '学费', '住宿费', '考试', '报名费', '网课', '慕课', 'mooc', '得到', '知乎', '樊登', '培训', '文具', '打印', '复印', '知网', '百度文库', 'wps会员', '中国教育考试网'] },
  { cat: 'medical', words: ['医院', '药房', '药店', '诊所', '医药', '药品', '挂号', '体检', '牙科', '口腔', '眼镜', '爱尔', '京东健康', '阿里健康', '口罩'] },
  { cat: 'shopping', words: ['淘宝', '天猫', '京东', '拼多多', '唯品会', '苏宁', '得物', '闲鱼', '小米', '华为商城', '苹果', 'apple', 'app store', '超市', '沃尔玛', '永辉', '盒马', '大润发', '华润万家', '便利店', '名创优品', '优衣库', 'zara', '无印良品', '百货', '商城', '旗舰店', '快递', '顺丰', '圆通', '中通', '韵达', '邮政'] },
  { cat: 'food', words: ['美团', '饿了么', '外卖', '肯德基', '麦当劳', '必胜客', '星巴克', '瑞幸', '库迪', '蜜雪冰城', '喜茶', '古茗', '茶百道', '沪上阿姨', '书亦', '益禾堂', '海底捞', '呷哺', '火锅', '烤肉', '烧烤', '串串', '餐厅', '饭店', '餐馆', '餐饮', '食堂', '咖啡', '奶茶', '饮品', '汉堡', '披萨', '沙县', '兰州', '拉面', '米线', '面条', '快餐', '小吃', '夜宵', '美食', '大众点评'] },
  { cat: 'salary', type: 'income', words: ['工资', '薪资', '薪水', '代发'] },
  { cat: 'bonus', type: 'income', words: ['奖金', '年终奖', '绩效奖'] },
  { cat: 'invest', type: 'income', words: ['余额宝', '零钱通', '理财', '基金', '利息', '收益', '黄金', '股票', '分红'] },
  { cat: 'sidejob', type: 'income', words: ['兼职', '稿费', '稿酬', '劳务', '实习补贴'] },
];

function guessBillCategory(rec) {
  const text = `${rec.counterparty} ${rec.goods} ${rec.rawType}`.toLowerCase();
  for (const rule of BILL_RULES) {
    if (rule.type && rule.type !== rec.type) continue;
    if (rule.words.some(w => text.includes(w))) return rule.cat;
  }
  return 'other';
}

/* 带引号的 CSV 行解析（备注里可能有逗号） */
function parseCSVLine(line) {
  const out = [];
  let cur = '', inQ = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQ) {
      if (ch === '"') {
        if (line[i + 1] === '"') { cur += '"'; i++; }
        else inQ = false;
      } else cur += ch;
    } else if (ch === '"') inQ = true;
    else if (ch === ',') { out.push(cur); cur = ''; }
    else cur += ch;
  }
  out.push(cur);
  return out.map(s => s.trim());
}

/* 微信导出的 CSV 可能是 UTF-8 也可能是 GBK：先用 UTF-8 解，表头特征不对再换 GBK。
   特征检测直接内联（不依赖外部函数），避免任何加载时序差异 */
function decodeBillText(buf) {
  const stripBOM = s => (s.charCodeAt(0) === 0xFEFF ? s.slice(1) : s);
  const looksLikeBill = s => {
    if (!s) return false;
    for (const line of s.split('\n').slice(0, 40)) {
      if (line.includes('交易时间') || line.includes('付款时间') || line.includes('交易创建时间')) return true;
    }
    return false;
  };
  let text = stripBOM(new TextDecoder('utf-8').decode(buf));
  if (!looksLikeBill(text)) {
    try { text = stripBOM(new TextDecoder('gbk').decode(buf)); } catch (e) { /* 浏览器不支持就按 UTF-8 走 */ }
  }
  return text;
}

function findBillHeaderLine(text) {
  const lines = text.split(/\r?\n/);
  for (let i = 0; i < Math.min(lines.length, 40); i++) {
    const cells = parseCSVLine(lines[i]);
    const hasTime = cells.some(c => ['交易时间', '付款时间', '交易创建时间'].includes(c));
    const hasDir = cells.some(c => c === '收/支');
    const hasAmt = cells.some(c => ['金额(元)', '金额（元）', '金额'].includes(c));
    if (hasTime && hasDir && hasAmt) return i;
  }
  return -1;
}

function parseBillCSV(text) {
  const lines = text.split(/\r?\n/);
  const headIdx = findBillHeaderLine(text);
  if (headIdx < 0) return { error: '没认出这是微信/支付宝账单，请选择解压后的 CSV 文件' };
  let cols = parseCSVLine(lines[headIdx]);
  // 微信导出的表头行以 "---------" 分隔线单元格开头，而数据行没有这一列，去掉才对得齐
  if (/^-+$/.test(cols[0] || '')) cols = cols.slice(1);
  const pick = (...names) => { for (const n of names) { const i = cols.indexOf(n); if (i >= 0) return i; } return -1; };
  const iTime = pick('交易时间', '付款时间', '交易创建时间');
  const iType = pick('交易类型', '类型');
  const iWho = pick('交易对方');
  const iGoods = pick('商品', '商品名称');
  const iDir = pick('收/支');
  const iAmt = pick('金额(元)', '金额（元）', '金额');
  const iStatus = pick('当前状态', '交易状态');
  const iTid = pick('交易单号', '支付宝交易号', '交易号', '微信支付单号');
  const iNote = pick('备注');

  const rows = [];
  const skipped = { neutral: 0, refunded: 0, bad: 0 };
  for (let i = headIdx + 1; i < lines.length; i++) {
    if (!lines[i].trim()) continue;
    const cells = parseCSVLine(lines[i]);
    const dir = (cells[iDir] || '').trim();
    const cents = Math.round(parseFloat((cells[iAmt] || '').replace(/[^\d.]/g, '')) * 100);
    const date = (cells[iTime] || '').slice(0, 10);
    if (!dir || !cents || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      if (cells.some(c => c)) skipped.bad++;  // 尾部汇总行等
      continue;
    }
    const status = (iStatus >= 0 ? cells[iStatus] : '') || '';
    if (/退款|失败|关闭|处理中/.test(status)) { skipped.refunded++; continue; }
    let type = null;
    if (dir === '支出') type = 'expense';
    else if (dir === '收入') type = 'income';
    else { skipped.neutral++; continue; }   // "/" 或 不计收支：转账、零钱通等
    rows.push({
      type, amountCents: cents, date,
      counterparty: (iWho >= 0 ? cells[iWho] : '').replace(/^\/$/, '').trim(),
      goods: (iGoods >= 0 ? cells[iGoods] : '').replace(/^\/$/, '').trim(),
      rawType: (iType >= 0 ? cells[iType] : '').trim(),
      tid: (iTid >= 0 ? cells[iTid] : '').trim(),
      note: (iNote >= 0 ? cells[iNote] : '').replace(/^\/$/, '').trim(),
    });
  }
  return { rows, skipped };
}

let billImport = null;  // { items: [{key, rec, dup, cat}], skipped }

function onBillFile(e) {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const res = parseBillCSV(decodeBillText(reader.result));
      if (res.error) { toast(res.error); return; }
      if (!res.rows.length) { toast('没有可导入的记录（转账/退款类流水已自动跳过）'); return; }
      const existIds = new Set(state.data.records.map(r => r.extId).filter(Boolean));
      const seen = new Set();
      billImport = {
        items: res.rows.map((rec, i) => {
          const dup = rec.tid && (existIds.has(rec.tid) || seen.has(rec.tid));
          if (rec.tid) seen.add(rec.tid);
          return { key: rec.tid || 'w' + i, rec, dup, cat: guessBillCategory(rec) };
        }),
        skipped: res.skipped,
      };
      renderBillPreview();
    } catch (err) {
      toast('解析失败：' + (err.message || '文件格式不正确'));
    }
  };
  reader.readAsArrayBuffer(file);
}

function renderBillPreview() {
  const box = document.getElementById('bill-preview');
  if (!billImport) { box.innerHTML = ''; return; }
  const fresh = billImport.items.filter(it => !it.dup);
  const dups = billImport.items.length - fresh.length;
  const { neutral, refunded } = billImport.skipped;
  if (!fresh.length) {
    box.innerHTML = `<div class="imp-summary">这批账单以前都导入过了，<b>${dups}</b> 笔重复自动跳过</div>`;
    return;
  }
  const skipTxt = (dups ? `重复 ${dups} 笔跳过` : '') +
    (neutral + refunded ? `${dups ? '，' : ''}转账/退款等 ${neutral + refunded} 笔不计` : '');
  box.innerHTML = `
    <div class="imp-summary">解析出 <b>${fresh.length}</b> 笔${skipTxt ? '（' + skipTxt + '）' : ''}，分类可逐笔调整</div>
    <div class="imp-list">${fresh.map(it => {
      const rec = it.rec;
      const cats = CATEGORIES[rec.type];
      if (!cats.some(c => c.key === it.cat)) it.cat = cats[cats.length - 1].key;
      return `
      <div class="imp-row">
        <div class="imp-info">
          <div class="imp-title">${esc(rec.goods || rec.counterparty || rec.rawType || '账单')}</div>
          <div class="imp-sub">${rec.date}${rec.counterparty && rec.goods ? ' · ' + esc(rec.counterparty) : ''}</div>
        </div>
        <span class="imp-amt ${rec.type === 'income' ? 'c-income' : 'c-expense'}">${rec.type === 'income' ? '+' : '-'}${fmtYuan(rec.amountCents, false)}</span>
        <select class="imp-cat" data-k="${esc(it.key)}">${cats.map(c =>
          `<option value="${c.key}" ${c.key === it.cat ? 'selected' : ''}>${c.name}</option>`).join('')}</select>
      </div>`;
    }).join('')}</div>
    <div class="imp-actions">
      <button class="manage-btn" id="btn-bill-cancel">取消</button>
      <button class="btn-mini" id="btn-bill-go">导入 ${fresh.length} 笔</button>
    </div>`;
}

function doBillImport() {
  if (!billImport) return;
  const items = billImport.items.filter(it => !it.dup);
  let n = 0;
  for (const it of items) {
    const rec = it.rec;
    state.data.records.push({
      id: uid(), type: rec.type, amountCents: rec.amountCents, category: it.cat,
      date: rec.date, note: (rec.goods || rec.counterparty || rec.rawType || '').slice(0, 50),
      createdAt: Date.now(), updatedAt: Date.now(),
      extId: rec.tid || undefined,
    });
    n++;
  }
  saveData();
  billImport = null;
  renderBillPreview();
  renderAll();
  toast(`已导入 ${n} 笔账单`);
}

/* ==================== 年度账单 ==================== */
const yb = { page: 0, stats: null, month: 0, masked: false };
const ybChapters = [
  { name: '序章', label: '序章', path: 'M12 2 15 9 22 12 15 15 12 22 9 15 2 12 9 9Z', art: 7 },
  { name: '记账足迹', label: '足迹', path: 'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16m-12 5 3 3 5-5', art: 15 },
  { name: '月度收支', label: '收支', path: 'M4 20V11h3v9zm7 0V4h3v16zm7 0V8h3v12z', art: 19 },
  { name: '年度结余', label: '结余', path: 'M20 8H5a2 2 0 0 1 0-4h13v4M3 6v12a2 2 0 0 0 2 2h15v-4m0-4V8m1 4h-5a2 2 0 0 0 0 4h5z', art: 25 },
  { name: '分类排行', label: '分类', path: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z', art: 28 },
  { name: '单笔之最', label: '单笔', path: 'M5 3h14v18l-4-2-3 2-3-2-4 2zM9 8h6m-6 5h4', art: 2 },
  { name: '年度小结', label: '小结', path: 'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14', art: 7 },
];

function yearsWithData() {
  const today = todayStr();
  return [...new Set(state.data.records.filter(r => r.date <= today).map(r => r.date.slice(0, 4)))].sort().reverse();
}

function yearStats(year) {
  // 按自然年统计，日期差用 UTC 计算，避免夏令时影响天数。
  const start = year + '-01-01', today = todayStr();
  const end = today < year + '-12-31' ? today : year + '-12-31';
  const elapsed = Math.max(0, (Date.parse(end) - Date.parse(start)) / 86400000 + 1);
  const months = Array.from({ length: 12 }, () => ({ expense: 0, income: 0, count: 0 }));
  const daily = new Map(), groups = { income: new Map(), expense: new Map() };
  const largest = { expense: null, income: null };
  const lastMonth = Number(end.slice(5, 7)) - 1;
  const s = { year, end, elapsed, lastMonth, months, daily, expense: 0, income: 0, count: 0, bestStreak: 0 };
  for (const r of state.data.records) {
    if (r.date < start || r.date > end) continue;
    const { type, date, category, amountCents } = r;
    const m = months[+date.slice(5, 7) - 1];
    if (!m) continue;
    m.count++;
    m[type] += amountCents;
    s.count++;
    s[type] += amountCents;
    daily.set(date, (daily.get(date) || 0) + 1);
    const group = groups[type].get(category) || {
      ...catOf(type, category), cents: 0, n: 0, monthly: Array(12).fill(0), largest: r,
    };
    group.monthly[+date.slice(5, 7) - 1] += amountCents;
    if (amountCents > group.largest.amountCents) group.largest = r;
    group.cents += amountCents;
    group.n++;
    groups[type].set(category, group);
    if (!largest[type] || amountCents > largest[type].amountCents) largest[type] = r;
  }
  const dates = [...daily.keys()].sort();
  s.days = dates.length;
  s.first = dates[0];
  s.last = dates[dates.length - 1];
  let streak = 0;
  dates.forEach((date, i) => {
    streak = i && dayAdd(dates[i - 1], 1) === date ? streak + 1 : 1;
    if (streak > s.bestStreak) {
      s.bestStreak = streak;
      s.streakStart = dates[i - streak + 1];
      s.streakEnd = date;
    }
  });
  s.average = elapsed ? Math.round(s.expense / elapsed) : 0;
  s.balance = s.income - s.expense;
  s.type = largest.expense ? 'expense' : 'income';
  s.largest = largest[s.type];
  s.categories = [...groups[s.type].values()].sort((a, b) => b.cents - a.cents);
  s.frequent = [...s.categories].sort((a, b) => b.n - a.n)[0];
  s.peak = months.reduce((best, m, i) => m[s.type] > months[best][s.type] ? i : best, 0);
  s.sources = [...groups.income.values()].sort((a, b) => b.cents - a.cents);
  return s;
}

function renderYbBanner() {
  const el = document.getElementById('yb-banner');
  const year = yearsWithData()[0];
  el.classList.toggle('hidden', !year);
  if (!year) return;
  el.innerHTML = `<span class="yb-kicker">${year}　年度账单</span>
    <strong>时光回响</strong><span class="yb-enter">查看年度回顾<i class="yb-arrow"></i></span>`;
}

function openYearBill(year = yearsWithData()[0]) {
  const s = year && yearStats(year);
  if (!s?.count) return toast('还没有账单，先记几笔再来吧');
  yb.stats = s;
  yb.page = 0;
  yb.month = s.peak;
  const select = document.getElementById('yb-yearsel');
  select.innerHTML = yearsWithData().map(y => `<option value="${y}">${y} 年</option>`).join('');
  select.value = year;
  const dialog = document.getElementById('yb-wrap');
  dialog.classList.add('open');
  renderYearBill();
  if (!dialog.open) dialog.showModal();
}

function ybDate(date) {
  return +date.slice(5, 7) + '月' + +date.slice(8) + '日';
}

function ybHeatmap(s) {
  const rows = s.months.map((_, i) => {
    const prefix = s.year + '-' + pad(i + 1) + '-';
    const length = new Date(+s.year, i + 1, 0).getDate();
    const cells = Array.from({ length }, (_, d) => {
      const date = prefix + pad(d + 1);
      const count = s.daily.get(date) || 0;
      return `<i class="lv${Math.min(4, count)}" title="${date} · ${count} 笔"></i>`;
    });
    return `<div><span>${pad(i + 1)}</span>${cells.join('')}</div>`;
  });
  return `<div class="yb-heat" role="img" aria-label="各月每日记账笔数，全年共记账 ${s.days} 天">${rows.join('')}</div>
    <div class="yb-scale">每行一个月，每格一天<span>0 笔<i></i><i class="lv1"></i><i class="lv2"></i><i class="lv3"></i><i class="lv4"></i>4 笔以上</span></div>`;
}

function ybMetric(label, value) {
  return `<div${String(value).length > 11 ? ' class="yb-wide"' : ''}><small>${label}</small><strong>${value}</strong></div>`;
}

function ybMonthDetail(s) {
  const m = s.months[yb.month];
  return `<div class="yb-month-title"><strong>${yb.month + 1} 月</strong> · ${m.count} 笔</div>
    <div class="yb-pair">${ybMetric('支出', fmtYuan(m.expense))}${ybMetric('收入', fmtYuan(m.income))}</div>
    <div class="yb-line">本月结余<strong>${fmtYuan(m.income - m.expense)}</strong></div>`;
}

function ybMonths(s) {
  const max = Math.max(1, ...s.months.flatMap(m => [m.expense, m.income]));
  const bars = s.months.map((m, i) => {
    const bar = key => `<i class="${key}" style="height:${m[key] ? Math.max(2, m[key] / max * 100) : 0}%"></i>`;
    return `<button data-ybmonth="${i}" aria-label="${i + 1}月" aria-pressed="${i === yb.month}" ${i > s.lastMonth ? 'disabled' : ''}>
      <span>${bar('expense')}${bar('income')}</span>${i + 1}</button>`;
  });
  return `<div class="yb-line">月度收支（元）<span class="yb-legend"><i class="expense"></i>支出<i class="income"></i>收入</span></div>
    <div class="yb-bars">${bars.join('')}</div><div class="yb-panel yb-month-panel">
      <button data-ybshift="-1" aria-label="上个月" ${yb.month === 0 ? 'disabled' : ''}><span class="yb-arrow"></span></button>
      <div id="yb-detail" aria-live="polite">${ybMonthDetail(s)}</div>
      <button data-ybshift="1" aria-label="下个月" ${yb.month >= s.lastMonth ? 'disabled' : ''}><span class="yb-arrow"></span></button>
    </div>`;
}

function ybRank(items, total) {
  return items.map(c => {
    const share = total ? (c.cents / total * 100).toFixed(1) : '0.0';
    const peak = Math.max(...c.monthly);
    return `<details class="yb-category"><summary class="yb-rank"><span class="yb-avatar" aria-hidden="true">${catAvatarHTML(c)}</span>
      <div><div class="yb-line"><b>${c.name} <small>${c.n} 笔</small></b><strong>${fmtYuan(c.cents)}</strong></div>
      <div class="yb-track"><i style="width:${share}%;background:${c.color}"></i></div></div><small>${share}%<i class="yb-arrow"></i></small></summary>
      <div class="yb-breakdown">
        <div class="yb-line">平均每笔<strong>${fmtYuan(Math.round(c.cents / c.n))}</strong></div>
        <div class="yb-line">最高月份 · ${c.monthly.indexOf(peak) + 1} 月<strong>${fmtYuan(peak)}</strong></div>
        <div class="yb-line">最大单笔 · ${ybDate(c.largest.date)}<strong>${fmtYuan(c.largest.amountCents)}</strong></div>
      </div></details>`;
  }).join('');
}

function ybPageHTML(i) {
  const s = yb.stats;
  const kind = s.type === 'expense' ? '支出' : '收入';
  const pair = (a, b) => `<div class="yb-pair">${a}${b}</div>`;
  const money = cents => {
    const value = fmtYuan(cents);
    return `<div class="yb-number" style="--digits:${value.length}">${value}</div>`;
  };
  const range = s.first === s.last ? ybDate(s.first) : ybDate(s.first) + ' 至 ' + ybDate(s.last);
  const stamp = `<div class="yb-kicker">${ybChapters[i].name}</div>`;
  switch (i) {
    case 0:
      return `<div class="yb-year">${s.year}</div><h2>时光回响</h2>
        <div class="yb-owner">${esc(state.profileName)} · 年度账单</div>
        <div class="yb-facts"><span>记账 <b>${s.days}</b> 天</span><span>共 <b>${s.count}</b> 笔</span></div>
        <small>${range}</small>
        <button class="yb-action" data-ybstart>翻开年度账单<i class="yb-arrow"></i></button>`;
    case 1:
      return stamp + `<h2>记下了 <em>${s.days}</em> 天</h2>
        <p>从 ${ybDate(s.first)} 的第一笔开始，共记了 ${s.count} 笔。</p>
        ${ybHeatmap(s)}
        ${pair(ybMetric('最长连续记账', s.bestStreak + ' 天'), ybMetric('单日最多记录', Math.max(...s.daily.values()) + ' 笔'))}
        <small>${s.bestStreak > 1 ? '连续记账时间　' + ybDate(s.streakStart) + ' 至 ' + ybDate(s.streakEnd) : '最近一次记账　' + ybDate(s.last)}</small>`;
    case 2:
      return stamp + `<h2>累计${kind}</h2>${money(s[s.type])}
        <p>${s.peak + 1} 月${kind}最多，合计 ${fmtYuan(s.months[s.peak][s.type])}。<br>截至 ${ybDate(s.end)}，日均${kind} ${fmtYuan(Math.round(s[s.type] / s.elapsed))}。</p>${ybMonths(s)}`;
    case 3: {
      const positive = s.months.filter(m => m.income > m.expense).length;
      return stamp + `<h2>${s.balance < 0 ? '支出比收入多' : '收支结余'}</h2>${money(Math.abs(s.balance))}
        ${pair(ybMetric('累计收入', fmtYuan(s.income)), ybMetric('累计支出', fmtYuan(s.expense)))}
        ${s.sources.length ? `<p>${positive ? '有 ' + positive + ' 个月收入高于支出。' : '还没有收入高于支出的月份。'}</p>
          <div class="yb-line">收入来源<span>占总收入</span></div>${ybRank(s.sources, s.income)}`
          : '<p>这一年只记录了支出。<br>录入收入后，这里会显示每一项收入的占比。</p>'}`;
    }
    case 4: {
      const top = s.categories[0];
      return stamp + `<h2>${kind}最多的是<em>${top.name}</em></h2>
        <p>${s.frequent.name}记录最频繁，共 ${s.frequent.n} 笔，平均每笔 ${fmtYuan(Math.round(s.frequent.cents / s.frequent.n))}。</p>
        <div class="yb-line">${s.categories.length} 项${kind}分类<span>占总${kind}</span></div>${ybRank(s.categories, s[s.type])}`;
    }
    case 5: {
      const r = s.largest, cat = catOf(r.type, r.category);
      const month = +r.date.slice(5, 7);
      const total = s.months[month - 1][s.type];
      const share = s[s.type] ? (r.amountCents / s[s.type] * 100).toFixed(1) : 0;
      return stamp + `<h2>最大一笔${kind}</h2>${money(r.amountCents)}
        <div class="yb-panel yb-ticket">
          <div class="yb-line"><b><span class="yb-avatar" aria-hidden="true">${catAvatarHTML(cat)}</span>${cat.name}</b>
          <time>${r.date.replaceAll('-', ' . ')}</time></div>
          ${r.note ? `<p>${esc(r.note)}</p>` : ''}
          ${pair(ybMetric('占全年' + kind, share + '%'), ybMetric('当天共记录', s.daily.get(r.date) + ' 笔'))}
        </div><p>${month} 月共${kind} ${fmtYuan(total)}，这笔占了 ${total ? (r.amountCents / total * 100).toFixed(1) : 0}%。</p>`;
    }
    case 6: {
      const amount = cents => yb.masked ? '••••' : fmtYuan(cents);
      const balance = amount(s.balance);
      return `<div class="yb-panel yb-summary">
          <div class="yb-kicker">${s.year} 年度小结</div>
          <small>1月1日 至 ${ybDate(s.end)}</small>
          <h2>收支结余</h2>
          <div class="yb-number" style="--digits:${balance.length}">${balance}</div>
          ${pair(ybMetric('累计收入', amount(s.income)), ybMetric('累计支出', amount(s.expense)))}
          ${pair(ybMetric('记账天数', s.days + ' 天'), ybMetric('账单总数', s.count + ' 笔'))}
          ${pair(ybMetric('最长连续记账', s.bestStreak + ' 天'), ybMetric('日均支出', amount(s.average)))}
          <div class="yb-line">${kind}最多的分类<b><span class="yb-avatar" aria-hidden="true">${catAvatarHTML(s.categories[0])}</span>${s.categories[0].name}</b></div>
        </div>
        <div class="yb-tools"><button data-ybmask>${yb.masked ? '显示金额' : '隐藏金额'}</button><button data-ybreplay>重新回顾</button></div>`;
    }
  }
}

function renderYearBill() {
  const { page, stats } = yb;
  const stage = document.getElementById('yb-stage');
  const art = BACKGROUNDS.find(bg => bg.file === wallpaper.fixed) || BACKGROUNDS[ybChapters[page].art];
  document.getElementById('yb-art').style.backgroundImage = `url("${art.file}")`;
  const keepFocus = stage.contains(document.activeElement);
  stage.innerHTML = `<article class="yb-page yb-page-${page}">${ybPageHTML(page)}</article>`;
  stage.scrollTop = 0;
  if (keepFocus) stage.focus({ preventScroll: true });
  document.getElementById('yb-step').textContent = `${pad(page + 1)} / ${pad(ybChapters.length)}`;
  document.getElementById('yb-status').textContent = `${stats.year} 年，第 ${page + 1} 页，${ybChapters[page].name}`;
  const nav = document.getElementById('yb-dots');
  const focusChapter = nav.contains(document.activeElement);
  nav.innerHTML = ybChapters.map(({ name, label, path }, i) =>
    `<button data-ybpage="${i}" aria-label="${name}" aria-current="${page === i ? 'step' : 'false'}">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>${label}</button>`).join('');
  if (focusChapter) nav.querySelector('[aria-current="step"]').focus({ preventScroll: true });
  document.getElementById('yb-prev').disabled = !page;
  const next = document.getElementById('yb-next');
  const last = page === ybChapters.length - 1;
  next.setAttribute('aria-label', last ? '完成' : '下一页');
  next.innerHTML = last ? '完成' : '<span class="yb-arrow"></span>';
}

function ybGo(delta) {
  const next = yb.page + delta;
  if (next < 0 || next >= ybChapters.length || next === yb.page) return;
  yb.page = next;
  renderYearBill();
}

function initYearBill() {
  const dialog = document.getElementById('yb-wrap');
  const stage = document.getElementById('yb-stage');
  document.getElementById('yb-banner').addEventListener('click', () => openYearBill());
  document.getElementById('yb-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    dialog.classList.remove('open');
    yb.stats = null;
    stage.innerHTML = '';
  });
  document.getElementById('yb-yearsel').addEventListener('change', e => openYearBill(e.target.value));
  document.getElementById('yb-prev').addEventListener('click', () => ybGo(-1));
  document.getElementById('yb-next').addEventListener('click', () => {
    if (yb.page === ybChapters.length - 1) dialog.close();
    else ybGo(1);
  });
  document.getElementById('yb-dots').addEventListener('click', e => {
    const b = e.target.closest('[data-ybpage]');
    if (!b) return;
    ybGo(+b.dataset.ybpage - yb.page);
  });
  stage.addEventListener('click', e => {
    if (e.target.closest('details')) return;
    const b = e.target.closest('button');
    if (b?.matches('[data-ybmonth], [data-ybshift]')) {
      const month = b.hasAttribute('data-ybmonth') ? +b.dataset.ybmonth : yb.month + Number(b.dataset.ybshift);
      const last = yb.stats.lastMonth;
      if (month < 0 || month > last) return;
      yb.month = month;
      stage.querySelectorAll('[data-ybmonth]').forEach(el => el.setAttribute('aria-pressed', +el.dataset.ybmonth === month));
      stage.querySelector('[data-ybshift="-1"]').disabled = month === 0;
      stage.querySelector('[data-ybshift="1"]').disabled = month === last;
      document.getElementById('yb-detail').innerHTML = ybMonthDetail(yb.stats);
    } else if (b?.hasAttribute('data-ybmask')) {
      yb.masked = !yb.masked;
      const top = stage.scrollTop;
      stage.querySelector('.yb-page').innerHTML = ybPageHTML(yb.page);
      stage.scrollTop = top;
      stage.querySelector('[data-ybmask]').focus({ preventScroll: true });
    } else if (b?.hasAttribute('data-ybreplay')) ybGo(-yb.page);
    else if (b?.hasAttribute('data-ybstart')) ybGo(1);
  });
  let start = null;
  stage.addEventListener('touchstart', e => {
    start = e.touches.length === 1 && !e.target.closest('button') ? e.touches[0] : null;
  }, { passive: true });
  stage.addEventListener('touchcancel', () => { start = null; });
  stage.addEventListener('touchend', e => {
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      if (e.cancelable) e.preventDefault();
      ybGo(dx < 0 ? 1 : -1);
    }
  }, { passive: false });
  dialog.addEventListener('keydown', e => {
    if (e.target.tagName === 'SELECT') return;
    if (e.key === 'ArrowRight') ybGo(1);
    if (e.key === 'ArrowLeft') ybGo(-1);
  });
}

/* ==================== 记一笔弹层 ==================== */
let deleteArmed = false;
let deleteTimer = null;

function normalizeQuickEntries(list) {
  if (!Array.isArray(list)) return [];
  return list.filter(e => e && (e.type === 'income' || e.type === 'expense') &&
    Number.isSafeInteger(e.amountCents) && e.amountCents > 0 && e.amountCents < 1e11 &&
    CATEGORIES[e.type].some(c => c.key === e.category))
    .map(({ type, amountCents, category, note }) =>
      ({ type, amountCents, category, note: String(note || '').trim().slice(0, 100) }));
}

function quickDraft() {
  return {
    type: state.sheetType, category: state.sheetCat,
    amountCents: parseYuanToCents(document.getElementById('amount-input').value.trim()),
    note: document.getElementById('note-input').value.trim(),
  };
}

function quickIndex(draft) {
  return (state.data.settings.quickEntries || []).findIndex(e =>
    e.type === draft.type && e.category === draft.category &&
    e.amountCents === draft.amountCents && e.note === draft.note);
}

function updateQuickToggle() {
  const button = document.getElementById('quick-toggle');
  const saved = quickIndex(quickDraft()) >= 0;
  button.textContent = saved ? '★ 已收藏' : '☆ 收藏';
  button.setAttribute('aria-pressed', String(saved));
  button.title = saved ? '取消收藏' : '收藏这笔收支，方便下次填写';
}

function renderQuickList() {
  const list = document.getElementById('quick-list');
  const entries = state.data.settings.quickEntries || [];
  list.hidden = !!state.editingId || !entries.length;
  list.innerHTML = list.hidden ? '' : entries.map((entry, i) => {
    const cat = catOf(entry.type, entry.category);
    const sign = entry.type === 'income' ? '+' : '-';
    return `<button type="button" class="quick-chip" data-quick="${i}">${catAvatarHTML(cat)}<span>${esc(entry.note || cat.name)}</span><b>${sign}${fmtYuan(entry.amountCents)}</b></button>`;
  }).join('');
}

function toggleQuickEntry() {
  const draft = quickDraft();
  if (!draft.amountCents) { toast('先填好金额再收藏'); shake('amount-input'); return; }
  const settings = state.data.settings;
  const index = quickIndex(draft);
  if (index < 0) (settings.quickEntries ||= []).unshift(draft);
  else settings.quickEntries.splice(index, 1);
  settings.quickUpdatedAt = Math.max(Date.now(), (settings.quickUpdatedAt || 0) + 1);
  saveData();
  renderQuickList();
  updateQuickToggle();
  toast(!state.storageOk ? '本机存储失败，请及时备份' : index < 0 ? '已收藏，下次记账可直接填入' : '已取消收藏');
}

function applyQuickEntry(index) {
  const entry = state.data.settings.quickEntries?.[index];
  if (!entry || state.editingId) return;
  state.sheetType = entry.type;
  document.getElementById('amount-input').value = (entry.amountCents / 100).toFixed(2);
  document.getElementById('note-input').value = entry.note;
  renderCatGrid(entry.category);
}

function openSheet(record) {
  state.editingId = record ? record.id : null;
  state.sheetFromTab = state.tab;
  state.sheetType = record ? record.type : 'expense';
  document.getElementById('sheet-title').textContent = record ? '编辑账单' : '记一笔';
  document.getElementById('amount-input').value = record ? String(record.amountCents / 100) : '';
  closeCalendarDay();
  const fromCalendar = state.tab === 'list' && monthlyLayout === 'calendar' &&
    calendarDate && periodOfDate(calendarDate) === state.viewMonth;
  const selectedDate = fromCalendar ? calendarDate : state.tab === 'day' ? state.viewDate : todayStr();
  document.getElementById('date-input').value = record ? record.date : selectedDate;
  document.getElementById('note-input').value = record ? record.note : '';
  document.getElementById('btn-delete').classList.toggle('hidden', !record);
  resetDeleteBtn();
  renderCatGrid(record ? record.category : null);
  renderQuickList();
  document.getElementById('sheet').scrollTop = 0;
  pickRandomCharaArt();
  const wrap = document.getElementById('sheet-wrap');
  wrap.inert = false;
  wrap.classList.add('open');
  if (document.getElementById('quick-list').hidden) setTimeout(() => {
    if (document.getElementById('sheet-wrap').classList.contains('open')) document.getElementById('amount-input').focus();
  }, 260);
}

function pickRandomCharaArt() {
  const img = document.getElementById('chara-art');
  let art;
  do {
    art = CHARA_ARTS[Math.floor(Math.random() * CHARA_ARTS.length)];
  } while (CHARA_ARTS.length > 1 && art.file === img.getAttribute('src'));
  img.src = art.file;
  document.getElementById('chara-name').textContent = art.name;
  // 重新触发入场动画
  img.style.animation = 'none';
  void img.offsetHeight;
  img.style.animation = '';
}

function closeSheet() {
  const wrap = document.getElementById('sheet-wrap');
  wrap.inert = true;
  wrap.classList.remove('open');
  state.editingId = null;
  resetDeleteBtn();
}

function renderCatGrid(selectedKey) {
  const cats = CATEGORIES[state.sheetType];
  if (!selectedKey || !cats.some(c => c.key === selectedKey)) selectedKey = cats[0].key;
  state.sheetCat = selectedKey;
  document.getElementById('cat-grid').innerHTML = cats.map(c => `
    <button type="button" class="cat-item ${c.key === selectedKey ? 'selected' : ''}" data-key="${c.key}" style="--c:${c.color}" title="${c.chara}">
      <span class="cat-icon">${catAvatarHTML(c)}</span><span class="cat-name">${c.name}</span>
    </button>`).join('');
  document.querySelectorAll('#sheet-type button')
    .forEach(b => b.classList.toggle('active', b.dataset.type === state.sheetType));
  updateQuickToggle();
}

function saveSheet() {
  const cents = parseYuanToCents(document.getElementById('amount-input').value.trim());
  if (!cents) { toast('请输入正确的金额'); shake('amount-input'); return; }
  const date = document.getElementById('date-input').value;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) { toast('请选择日期'); return; }
  const note = document.getElementById('note-input').value.trim();

  if (state.editingId) {
    const r = state.data.records.find(r => r.id === state.editingId);
    if (r) Object.assign(r, { type: state.sheetType, amountCents: cents, category: state.sheetCat, date, note, updatedAt: Math.max(Date.now(), recTime(r) + 1) });
  } else {
    state.data.records.push({
      id: uid(), type: state.sheetType, amountCents: cents,
      category: state.sheetCat, date, note, createdAt: Date.now(), updatedAt: Date.now(),
    });
  }
  saveData();
  state.viewMonth = periodOfDate(date);
  state.viewDate = date;
  if (state.sheetFromTab === 'list' && monthlyLayout === 'calendar') calendarDate = date;
  switchTab(state.sheetFromTab || 'day');
  closeSheet();
  renderAll();
  toast('已保存');
}

function resetDeleteBtn() {
  deleteArmed = false;
  clearTimeout(deleteTimer);
  const btn = document.getElementById('btn-delete');
  btn.textContent = '删除';
  btn.classList.remove('armed');
}

function onDeleteClick() {
  if (!state.editingId) return;
  if (!deleteArmed) {
    deleteArmed = true;
    const btn = document.getElementById('btn-delete');
    btn.textContent = '确认删除';
    btn.classList.add('armed');
    deleteTimer = setTimeout(resetDeleteBtn, 2500);
    return;
  }
  deleteRecordsWithUndo(new Set([state.editingId]));
  closeSheet();
  renderAll();
}

/* ==================== 数据导入导出 ==================== */
function downloadFile(name, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}

// 本机导出记录独立于云同步数据，按账单版本比对，补记以前的日期也会计入。
function backupKey(name = state.profileName) { return 'ledger.backup.v1::' + name; }

function renderBackupStatus() {
  let saved = new Map(), time;
  try {
    const marker = JSON.parse(localStorage.getItem(backupKey()));
    if (marker?.time && Array.isArray(marker.records)) {
      saved = new Map(marker.records);
      time = new Date(marker.time);
    }
  } catch (e) { /* 没有可用的导出记录 */ }
  let pending = 0;
  for (const r of state.data.records) {
    if (saved.get(r.id) !== recTime(r)) pending++;
    saved.delete(r.id);
  }
  const last = time ? `上次备份导出 ${time.getFullYear()}/${pad(time.getMonth() + 1)}/${pad(time.getDate())} ${pad(time.getHours())}:${pad(time.getMinutes())}` : '本机暂无备份导出记录';
  const status = last + '\n' + pending + ' 笔待备份' + (saved.size ? ' · 另有 ' + saved.size + ' 笔删除待备份' : '');
  document.getElementById('backup-status').textContent = status;
  document.getElementById('backup-detail').textContent = status +
    '\n按本机发起的 JSON 导出统计新增和修改的账单。请确认文件已下载，云同步和表格导出不计入。';
}

function exportJSON() {
  downloadFile(`记账备份_${state.profileName}_${stamp()}.json`, JSON.stringify(portableData(state.data), null, 2), 'application/json');
  try {
    localStorage.setItem(backupKey(), JSON.stringify({
      time: Date.now(), records: state.data.records.map(r => [r.id, recTime(r)]),
    }));
  } catch (e) { toast('已发起导出，未能保存备份时间'); return; }
  renderBackupStatus();
  toast('已发起导出，请确认文件已下载');
}

function exportCSV() {
  const rows = [['日期', '类型', '分类', '金额(元)', '备注']];
  for (const r of [...state.data.records].sort((a, b) => a.date.localeCompare(b.date))) {
    rows.push([r.date, r.type === 'income' ? '收入' : '支出', catOf(r.type, r.category).name,
      (r.amountCents / 100).toFixed(2), r.note]);
  }
  const csv = '\ufeff' + rows
    .map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))
    .join('\r\n');
  downloadFile(`记账明细_${stamp()}.csv`, csv, 'text/csv;charset=utf-8');
  toast('已导出 CSV 文件');
}

function importJSON(e) {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const obj = JSON.parse(reader.result);
      if (!obj || !Array.isArray(obj.records)) throw new Error('bad format');
      const normalized = normalizeData(portableData(obj));
      if (!confirm(`备份中有 ${normalized.records.length} 笔账单，导入后将覆盖当前全部数据并清空本机当前账本的回收站，确定继续吗？`)) return;
      exitManageMode();
      clearDeleteUndo();
      state.data = normalized;
      saveData();
      state.viewMonth = currentPeriodKey();
      renderAll();
      toast('导入成功');
    } catch (err) {
      alert('导入失败：文件格式不正确');
    }
  };
  reader.readAsText(file);
}

/* ==================== 云同步（GitHub 私密 Gist + 端到端加密） ==================== */
const SYNC_KEY = 'ledger.sync.v1';
const GIST_DESC = 'ledger-sync-store';

function loadSyncStore() {
  try { return JSON.parse(localStorage.getItem(SYNC_KEY)) || {}; } catch (e) { return {}; }
}
function saveSyncStore(s) { localStorage.setItem(SYNC_KEY, JSON.stringify(s)); }

function b64(u8) { return btoa(String.fromCharCode(...u8)); }
function ub64(s) { return Uint8Array.from(atob(s), c => c.charCodeAt(0)); }

async function ghGist(method, path, token, body) {
  const s = loadSyncStore();
  const provider = s.provider || 'github';
  let url, init;
  if (provider === 'gitee') {
    const sep = path.includes('?') ? '&' : '?';
    url = 'https://gitee.com/api/v5' + path + sep + 'access_token=' + encodeURIComponent(token);
    if (method === 'GET') {
      init = { method };
    } else {
      init = { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) };
    }
  } else {
    url = 'https://api.github.com' + path;
    init = { method, headers: { Authorization: 'token ' + token, Accept: 'application/vnd.github+json' } };
    if (body) init.body = JSON.stringify(body);
  }
  const r = await fetch(url, init);
  if (!r.ok) {
    let msg = 'HTTP ' + r.status;
    try { const d = await r.json(); msg = d.message || msg; } catch (e) { /* ignore */ }
    if (r.status === 401) msg = '令牌无效或已过期';
    else if (r.status === 403) msg = '令牌权限不足（' + (provider === 'gitee' ? 'Gitee 令牌需勾选 gists 权限' : '需要 gist 权限，请用软件里的链接重新生成') + '）';
    else if (r.status === 404 && method === 'GET') msg = '云端还没有同步数据（先在一台设备上上传）';
    else if (r.status === 404) msg = '云端拒绝写入（令牌可能没有 gist/代码片段权限，请重新生成）';
    throw new Error(msg);
  }
  return r.json();
}

function gistFileContent(gist, name) {
  const f = (gist.files || {})[name];
  return f ? (f.content != null ? f.content : f.text) : null;
}

async function deriveKey(pass, salt) {
  const km = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: 150000, hash: 'SHA-256' },
    km, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

async function encryptForSync(pass, text) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(pass, salt);
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(text));
  return { v: 1, salt: b64(salt), iv: b64(iv), ct: b64(new Uint8Array(ct)) };
}

async function decryptForSync(pass, env) {
  const key = await deriveKey(pass, ub64(env.salt));
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: ub64(env.iv) }, key, ub64(env.ct));
  return new TextDecoder().decode(pt);
}

async function findSyncGist(token) {
  const store = loadSyncStore();
  if (store.gistId) {
    try { return await ghGist('GET', '/gists/' + store.gistId, token); }
    catch (e) { if (!String(e.message).includes('还没有同步数据')) throw e; }
  }
  const gists = await ghGist('GET', '/gists?per_page=100', token);
  const hit = gists.find(g => g.description === GIST_DESC);
  if (hit) { store.gistId = hit.id; saveSyncStore(store); }
  return hit || null;
}

function buildSyncPayload() {
  const payload = { time: Date.now(), profiles: {}, deletedProfiles: state.profiles.deletedProfiles || {} };
  for (const name of state.profiles.names) {
    const raw = name === state.profileName
      ? state.data
      : JSON.parse(localStorage.getItem(dataKey(name)) || 'null');
    if (raw) payload.profiles[name] = portableData(raw);
  }
  return payload;
}

/* ---------- 合并：并集 + 新者胜 + 墓碑 ---------- */
const recTime = r => +r.updatedAt || +r.createdAt || 0;
const TOMBSTONE_TTL = 90 * 24 * 3600 * 1000;

function mergeProfileData(local, remote) {
  if (!remote) return local;
  if (!local) return normalizeData(portableData(remote));
  const deleted = {};
  for (const source of [local.deleted, remote.deleted]) {
    for (const [id, t] of Object.entries(source || {})) {
      if (+t > (deleted[id] || 0) && Date.now() - +t < TOMBSTONE_TTL) deleted[id] = +t;
    }
  }
  const map = new Map();
  for (const r of [...(local.records || []), ...(remote.records || [])]) {
    const prev = map.get(r.id);
    if (!prev || recTime(r) >= recTime(prev)) map.set(r.id, r);
  }
  const records = [...map.values()].filter(r => {
    const t = deleted[r.id];
    return !(t && t >= recTime(r));
  });
  const lt = +(local.settings || {}).budgetUpdatedAt || 0;
  const rt = +(remote.settings || {}).budgetUpdatedAt || 0;
  const settings = rt > lt ? { ...(remote.settings || {}) } : { ...(local.settings || {}) };
  // 预算和收藏分别合并，调整预算不会覆盖另一台设备上的收藏。
  const quick = (+remote.settings?.quickUpdatedAt || 0) > (+local.settings?.quickUpdatedAt || 0)
    ? remote.settings : local.settings;
  settings.quickEntries = normalizeQuickEntries(quick?.quickEntries);
  settings.quickUpdatedAt = +quick?.quickUpdatedAt || 0;
  const trash = validTrash({ records, deleted, trash: local.trash });
  return { version: 1, records, settings, deleted, trash };
}

let syncBusy = false, syncQueued = false, syncDebounceTimer = null, syncLastError = '';

async function pushPayload() {
  const s = loadSyncStore();
  const env = await encryptForSync(s.pass, JSON.stringify(buildSyncPayload()));
  const files = {
    'ledger.enc': { content: JSON.stringify(env) },
    'ledger.meta': { content: JSON.stringify({ app: 'ledger', v: 1, time: Date.now() }) },
  };
  const existing = await findSyncGist(s.token);
  if (existing) {
    await ghGist('PATCH', '/gists/' + existing.id, s.token, { files });
  } else {
    const g = await ghGist('POST', '/gists', s.token, { description: GIST_DESC, public: false, files });
    const st = loadSyncStore(); st.gistId = g.id; saveSyncStore(st);
  }
}

async function runSync(manual) {
  const s = loadSyncStore();
  if (!s.token || !s.pass) return;
  if (syncBusy) { syncQueued = true; return; }
  syncBusy = true;
  try {
    // 拉取远端 → 合并 → 回写本地 → 推送合并结果
    let payload = null;
    try { payload = await fetchCloudPayload(); }
    catch (e) {
      if (!String(e.message).includes('还没有同步数据')) throw e;
    }
    if (payload) {
      const names = new Set(state.profiles.names);
      const delProfiles = { ...(state.profiles.deletedProfiles || {}), ...(payload.deletedProfiles || {}) };
      for (const [name, remote] of Object.entries(payload.profiles)) {
        const local = name === state.profileName
          ? state.data
          : normalizeData(JSON.parse(localStorage.getItem(dataKey(name)) || 'null') || defaultData());
        const merged = mergeProfileData(local, remote);
        if (name === state.profileName && merged !== state.data) {
          localStorage.setItem(dataKey(name), JSON.stringify(merged));
        } else {
          localStorage.setItem(dataKey(name), JSON.stringify(merged));
        }
        names.add(name);
      }
      state.profiles.names = [...names].filter(n => !delProfiles[n]);
      state.profiles.deletedProfiles = delProfiles;
      saveProfiles();
      // 同步可能改变账期起始日：本期跟随今天，历史账期保留其起始日期的归属。
      const wasCurrentPeriod = state.viewMonth === currentPeriodKey();
      const periodAnchor = periodRange(state.viewMonth)[0];
      loadData();
      state.viewMonth = wasCurrentPeriod ? currentPeriodKey() : periodOfDate(periodAnchor);
      renderAll();
    }
    await pushPayload();
    s.lastSync = Date.now();
    syncLastError = '';
    saveSyncStore(s);
    renderSyncCard();
    if (manual) toast('同步完成 ✓');
  } catch (e) {
    let msg = e.message || String(e);
    if (/failed to fetch|networkerror|load failed/i.test(msg)) msg = '网络连不上 api.github.com（手机在大陆网络可能需要代理）';
    syncLastError = msg;
    renderSyncCard();
    if (manual) toast('同步失败：' + msg);
  } finally {
    syncBusy = false;
    if (syncQueued) { syncQueued = false; scheduleAutoSync(800); }
  }
}

function scheduleAutoSync(delay) {
  const s = loadSyncStore();
  if (!s.token || !s.pass || s.auto === false) return;
  clearTimeout(syncDebounceTimer);
  syncDebounceTimer = setTimeout(() => runSync(false), delay || 4000);
}

function initAutoSync() {  const s = loadSyncStore();
  if (!s.token || !s.pass) return;
  if (s.auto === false) return;
  scheduleAutoSync(1500);                 // 启动后先同步一次
  setInterval(() => scheduleAutoSync(10), 5 * 60 * 1000);  // 每 5 分钟
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) scheduleAutoSync(500);
  });
}

async function fetchCloudPayload() {
  const s = loadSyncStore();
  const gist = await findSyncGist(s.token);
  if (!gist) throw new Error('云端还没有同步数据（先在一台设备上上传）');
  const content = gistFileContent(gist, 'ledger.enc');
  if (content == null) throw new Error('云端还没有同步数据（先在一台设备上上传）');
  const env = JSON.parse(content);
  let payload;
  try {
    payload = JSON.parse(await decryptForSync(s.pass, env));
  } catch (e) {
    throw new Error('解密失败，同步密码不对');
  }
  if (!payload || !payload.profiles) throw new Error('云端数据格式不正确');
  return payload;
}

function renderSyncCard() {
  const box = document.getElementById('sync-body');
  if (!box) return;
  const s = loadSyncStore();
  const provider = s.provider || 'github';
  const configured = !!(s.token && s.pass);
  const autoOn = s.auto !== false;
  const fmtT = t => t ? new Date(t).toLocaleString('zh-CN', { hour12: false }) : '从未';
  const tokenLink = provider === 'gitee'
    ? '<a href="https://gitee.com/profile/personal_access_tokens" target="_blank" rel="noopener">去 Gitee 生成令牌（只勾选 gists/代码片段 权限）</a>'
    : '<a href="https://github.com/settings/tokens/new?scopes=gist&description=ledger-sync" target="_blank" rel="noopener">点这里（已预选 gist 权限）</a>';
  box.innerHTML = `
    <div class="profile-form sync-provider-row">
      <label class="sync-label">同步到</label>
      <select id="sync-provider" class="sync-select">
        <option value="github" ${provider === 'github' ? 'selected' : ''}>GitHub</option>
        <option value="gitee" ${provider === 'gitee' ? 'selected' : ''}>Gitee（国内直连，推荐）</option>
      </select>
    </div>
    <div class="profile-form">
      <input id="sync-token" type="password" placeholder="${provider === 'gitee' ? 'Gitee 私人令牌（勾选 gists 权限）' : 'GitHub 令牌（只需 gist 权限）'}" value="${esc(s.token || '')}" autocomplete="off">
      <input id="sync-pass" type="password" placeholder="同步密码（两端一致）" value="${esc(s.pass || '')}" autocomplete="off">
      <button id="btn-sync-save" class="btn-mini">保存</button>
    </div>
    ${configured ? `
    <div class="sync-status">${provider === 'gitee' ? 'Gitee' : 'GitHub'} · ${autoOn ? '🔄 自动同步已开启' : '⏸ 自动同步已暂停'} · 上次同步 ${fmtT(s.lastSync)}${syncLastError ? ' · <b style="color:var(--expense)">失败：' + esc(syncLastError) + '</b>' : ''}</div>
    <div class="sync-actions">
      <button class="manage-btn" id="btn-sync-now">立即同步</button>
      <button class="manage-btn" id="btn-sync-auto">${autoOn ? '暂停自动' : '开启自动'}</button>
      <button class="manage-btn" id="btn-sync-reset">断开</button>
    </div>` : `
    <div class="sync-status">填好令牌和密码并保存后自动开始同步。令牌生成：${tokenLink}</div>`}
    <div class="card-hint">多设备同时记账会自动合并：新增合并、编辑取较新、删除保留。数据加密后存你的私密 Gist，令牌密码只存本机。两台设备要选同一个服务商。</div>`;
}

/* ==================== 背景音乐 ==================== */
const MUSIC_DEFAULT = { id: 'builtin-bgm', file: 'assets/music/bgm.mp3', title: '繁星，新生，与你 Astrum Unicum', artist: '鸣潮先约电台' };
let musicAudio = null;
let musicCatalog = [MUSIC_DEFAULT];
let musicCurrentId = localStorage.getItem('ledger.music.track') || MUSIC_DEFAULT.id;

function loadMusicCatalog() {
  try {
    const saved = JSON.parse(localStorage.getItem('ledger.music.library') || '[]');
    if (Array.isArray(saved)) musicCatalog = [MUSIC_DEFAULT, ...saved.filter(x => x && x.id && x.dataUrl && x.title)];
  } catch (_) { musicCatalog = [MUSIC_DEFAULT]; }
  if (!musicCatalog.some(x => x.id === musicCurrentId)) musicCurrentId = MUSIC_DEFAULT.id;
}
function saveMusicCatalog() {
  try { localStorage.setItem('ledger.music.library', JSON.stringify(musicCatalog.filter(x => x.id !== MUSIC_DEFAULT.id))); }
  catch (_) { toast('音频太大，无法保存到浏览器'); }
}
function selectedMusic() { return musicCatalog.find(x => x.id === musicCurrentId) || MUSIC_DEFAULT; }
function renderMusicLibrary() {
  const box = document.getElementById('music-library');
  if (!box) return;
  box.innerHTML = musicCatalog.map(track => '<button type="button" class="music-track ' + (track.id === musicCurrentId ? 'selected' : '') + '" data-music-id="' + esc(track.id) + '">' +
    '<span class="music-track-icon">♫</span><span class="music-track-main"><b>' + esc(track.title) + '</b><small>' + esc(track.artist || '本地音频') + '</small></span>' +
    '<span class="music-track-check">' + (track.id === musicCurrentId ? '✓' : '') + '</span></button>').join('');
}
function setMusicTrack(id, autoplay = false) {
  const track = musicCatalog.find(x => x.id === id);
  if (!track) return;
  musicCurrentId = track.id;
  localStorage.setItem('ledger.music.track', track.id);
  if (musicAudio) { musicAudio.pause(); musicAudio.src = track.dataUrl || track.file; musicAudio.load(); if (autoplay) musicAudio.play().catch(() => {}); }
  renderMusicLibrary(); renderMusicButton();
}
function renderMusicButton() {
  const btn = document.getElementById('music-btn');
  if (!btn || !musicAudio) return;
  const playing = !musicAudio.paused;
  btn.classList.toggle('playing', playing); btn.classList.toggle('paused', !playing);
  btn.title = (playing ? '暂停：' : '播放：') + selectedMusic().title;
}
function initMusic() {
  const btn = document.getElementById('music-btn');
  if (!btn) return;
  loadMusicCatalog();
  musicAudio = new Audio();
  musicAudio.loop = true;
  musicAudio.volume = Number(localStorage.getItem('ledger.music.volume') || '0.55');
  musicAudio.src = selectedMusic().dataUrl || selectedMusic().file;
  const volume = document.getElementById('music-volume');
  if (volume) volume.value = String(musicAudio.volume);
  const toggle = document.getElementById('music-toggle');
  const syncControls = () => { renderMusicButton(); if (toggle) toggle.textContent = musicAudio.paused ? '播放' : '暂停'; };
  musicAudio.addEventListener('play', syncControls); musicAudio.addEventListener('pause', syncControls);
  musicAudio.addEventListener('error', () => btn.classList.add('hidden'), { once: true });
  const tryPlay = () => { if (localStorage.getItem('ledger.music') !== 'off') musicAudio.play().catch(() => {}); };
  document.addEventListener('pointerdown', tryPlay, { once: true });
  btn.addEventListener('click', e => { e.stopPropagation(); if (musicAudio.paused) { localStorage.setItem('ledger.music', 'on'); musicAudio.play().catch(() => {}); } else { localStorage.setItem('ledger.music', 'off'); musicAudio.pause(); } });
  if (toggle) toggle.addEventListener('click', () => musicAudio.paused ? musicAudio.play().catch(() => {}) : musicAudio.pause());
  if (volume) volume.addEventListener('input', () => { musicAudio.volume = Number(volume.value); localStorage.setItem('ledger.music.volume', volume.value); });
  const library = document.getElementById('music-library');
  if (library) library.addEventListener('click', e => { const item = e.target.closest('[data-music-id]'); if (item) setMusicTrack(item.dataset.musicId, true); });
  const file = document.getElementById('music-file'), importBtn = document.getElementById('music-import');
  if (importBtn && file) {
    importBtn.addEventListener('click', () => file.click());
    file.addEventListener('change', () => {
      [...file.files].forEach(blob => { const reader = new FileReader(); reader.onload = () => {
        musicCatalog.push({ id: 'local-' + Date.now() + '-' + Math.random().toString(36).slice(2), title: blob.name.replace(/\.[^.]+$/, ''), artist: '本地导入', dataUrl: reader.result });
        saveMusicCatalog(); renderMusicLibrary(); toast('已添加：' + blob.name);
      }; reader.readAsDataURL(blob); }); file.value = '';
    });
  }
  renderMusicLibrary(); syncControls();
}

let profileDeleteArmed = null;
let profileDeleteTimer = null;

function renderProfiles() {
  const box = document.getElementById('profile-list');
  if (!box || !state.profiles) return;
  box.innerHTML = state.profiles.names.map(n => {
    const cur = n === state.profileName;
    const armed = profileDeleteArmed === n;
    return `
    <div class="profile-row ${cur ? 'current' : ''}">
      <span class="profile-name">${cur ? '📍 ' : ''}${esc(n)}</span>
      <span class="profile-actions">
        ${cur ? '<span class="profile-cur">当前</span>'
              : `<button class="profile-btn" data-act="use" data-name="${esc(n)}">切换</button>`}
        ${state.profiles.names.length > 1
          ? `<button class="profile-btn danger ${armed ? 'armed' : ''}" data-act="del" data-name="${esc(n)}">${armed ? '确认' : '删除'}</button>` : ''}
      </span>
    </div>`;
  }).join('');
}

function onProfileAction(btn) {
  const act = btn.dataset.act;
  const name = btn.dataset.name;
  if (act === 'use') {
    profileDeleteArmed = null;
    clearTimeout(profileDeleteTimer);
    switchProfile(name);
  } else if (act === 'del') {
    if (profileDeleteArmed !== name) {
      profileDeleteArmed = name;
      clearTimeout(profileDeleteTimer);
      profileDeleteTimer = setTimeout(() => { profileDeleteArmed = null; renderProfiles(); }, 2500);
      renderProfiles();
    } else {
      profileDeleteArmed = null;
      clearTimeout(profileDeleteTimer);
      deleteProfile(name);
    }
  }
}

/* ==================== 交互与初始化 ==================== */
function switchTab(tab) {
  const enteringList = tab === 'list' && state.tab !== 'list';
  if (tab !== state.tab) exitManageMode();
  if (enteringList) {
    calendarDate = null;
    state.viewMonth = currentPeriodKey();
    renderMonthSwitchers();
    renderList();
    renderCharts();
  }
  state.tab = tab;
  if (tab === 'me') renderBackupStatus();
  document.querySelectorAll('.tab-btn')
    .forEach(b => {
      const active = b.dataset.tab === tab;
      b.classList.toggle('active', active);
      if (active) b.setAttribute('aria-current', 'page');
      else b.removeAttribute('aria-current');
    });
  document.querySelectorAll('.view')
    .forEach(v => v.classList.toggle('active', v.id === 'view-' + tab));
  closeSub();  // 切换主页面时收起子页
  if (tab === 'search') {
    renderSearch();
    if (window.matchMedia?.('(pointer: fine)').matches) document.getElementById('search-input').focus();
  }
}

/* 子页（账本/云同步/预算/数据管理/设置，都从「我的」进入，导航栏仍高亮「我的」） */
let openSubId = null;

function openSub(id) {
  switchTab('me');
  document.getElementById('view-me').classList.remove('active');
  const el = document.getElementById(id);
  if (el) {
    el.classList.add('active');
    openSubId = id;
    window.scrollTo(0, 0);
    if (id === 'view-background') renderWallpaperStrip();
    if (id === 'view-data') renderTrash();
  }
}

function closeSub() {
  if (!openSubId) return;
  const el = document.getElementById(openSubId);
  if (el) el.classList.remove('active');
  openSubId = null;
  if (state.tab === 'me') document.getElementById('view-me').classList.add('active');
}

// 只保留最近一次删除，限当前账本；恢复的更新时间晚于删除标记，避免云同步再次删掉。
let deleteUndo = null, deleteUndoTimer = null;
function clearDeleteUndo() {
  deleteUndo = null;
  clearTimeout(deleteUndoTimer);
  document.getElementById('delete-undo').hidden = true;
}

function deleteRecordsWithUndo(ids) {
  const records = state.data.records.filter(r => ids.has(r.id));
  if (!records.length) return;
  closeCalendarDay();
  clearDeleteUndo();
  const deletedAt = records.reduce((latest, r) => Math.max(latest, recTime(r) + 1), Date.now());
  const deleted = { ...state.data.deleted };
  for (const r of records) deleted[r.id] = deletedAt;
  const trash = records.map(r => ({ ...r, deletedAt })).concat(validTrash(state.data));
  const remaining = state.data.records.filter(r => !ids.has(r.id));
  if (!commitTrashChange({ ...state.data, records: remaining, deleted, trash })) return;
  deleteUndo = { key: dataKey(), ids: new Set(records.map(r => r.id)), deletedAt, expiresAt: Date.now() + 8000 };
  renderDeleteUndoCount();
  document.getElementById('delete-undo').hidden = false;
  deleteUndoTimer = setTimeout(clearDeleteUndo, 8000);
}

function renderDeleteUndoCount() {
  if (!deleteUndo.ids.size) return clearDeleteUndo();
  document.getElementById('delete-undo-message').textContent = `已删除 ${deleteUndo.ids.size} 笔账单`;
}

function undoRecordDeletion() {
  const pending = deleteUndo;
  clearDeleteUndo();
  if (!pending || pending.key !== dataKey() || Date.now() >= pending.expiresAt) return;
  restoreTrash(pending.ids, pending.deletedAt);
}

// 同一笔账的删除标记和回收站内容一次写入，存储失败时保留原账单。
function commitTrashChange(next) {
  if (!persistLocal(next)) {
    toast('存储空间不足或不可用，账单未更改');
    return false;
  }
  state.data = next;
  scheduleAutoSync();
  return true;
}

function restoreTrash(ids, expectedTime) {
  const trash = validTrash(state.data);
  const candidates = trash.filter(r => ids.has(r.id) && r.deletedAt === expectedTime);
  if (!candidates.length) {
    renderTrash();
    toast('账单已过期或状态已变化');
    return;
  }
  const imported = new Set(state.data.records.map(r => r.extId).filter(Boolean));
  const restored = [];
  for (const { deletedAt, ...record } of candidates) {
    if (record.extId && imported.has(record.extId)) continue;
    if (record.extId) imported.add(record.extId);
    restored.push({ ...record, updatedAt: Math.max(Date.now(), deletedAt + 1, recTime(record) + 1) });
  }
  if (!restored.length) { toast('已重新导入这笔交易，无需恢复'); return; }
  const done = new Set(restored.map(r => r.id));
  if (!commitTrashChange({ ...state.data, records: state.data.records.concat(restored),
      trash: trash.filter(r => !done.has(r.id)) })) return;
  if (deleteUndo && deleteUndo.key === dataKey() && deleteUndo.deletedAt === expectedTime) {
    for (const id of done) deleteUndo.ids.delete(id);
    renderDeleteUndoCount();
  }
  exitManageMode();
  renderAll();
  toast(`已恢复 ${restored.length} 笔账单`);
}

function renderTrash() {
  const trash = validTrash(state.data);
  if (trash.length !== state.data.trash.length) {
    state.data.trash = trash;
    persistLocal();
  }
  document.getElementById('trash-count').textContent = trash.length ? `· ${trash.length} 笔` : '';
  document.getElementById('trash-list').innerHTML = trash.map(r => {
    const c = catOf(r.type, r.category);
    const days = Math.ceil((r.deletedAt + TRASH_TTL - Date.now()) / 86400000);
    const income = r.type === 'income';
    return `<div class="trash-row">
      <div class="rec-main">
        <div class="rec-title">${esc(r.note || c.name)}</div>
        <div class="rec-sub">${r.date} · ${c.name} · 剩 ${days} 天</div>
      </div>
      <b class="${income ? 'c-income' : 'c-expense'}">${income ? '+' : '-'}${fmtYuan(r.amountCents)}</b>
      <button type="button" class="manage-btn" data-restore="${esc(r.id)}" data-deleted="${r.deletedAt}" aria-label="恢复 ${r.date} ${esc(r.note || c.name)}">恢复</button>
    </div>`;
  }).join('') || '<div class="calendar-empty">回收站为空</div>';
}

let toastTimer = null;
function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 1800);
}

function shake(id) {
  const el = document.getElementById(id);
  el.classList.add('shake');
  setTimeout(() => el.classList.remove('shake'), 400);
}

function initAddButton() {
  const button = document.getElementById('fab-add');
  const key = 'ledger.fab.position';
  const clamp = value => Math.max(0, Math.min(1, value));
  let dock = { x: 1, y: 1 };
  let drag = null;
  let moved = false;

  // 相对位置随视口变化，横竖屏切换时仍留在可操作区域内。
  function place({ x, y }) {
    button.style.left = (x * 100) + '%';
    button.style.top = (y * 100) + '%';
  }
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if ((saved?.x === 0 || saved?.x === 1) && Number.isFinite(saved.y)) {
      dock = { x: saved.x, y: clamp(saved.y) };
      place(dock);
    }
  } catch { /* 本机无法读取偏好时使用右下角 */ }

  button.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0 || drag) return;
    moved = false;
    const rect = button.getBoundingClientRect();
    drag = {
      id: e.pointerId, startX: e.clientX, startY: e.clientY,
      offsetX: e.clientX - rect.left - rect.width / 2,
      offsetY: e.clientY - rect.top - rect.height / 2
    };
    button.setPointerCapture(e.pointerId);
  });

  function position(e) {
    const area = button.parentElement.getBoundingClientRect();
    return {
      x: clamp((e.clientX - drag.offsetX - area.left) / Math.max(1, area.width)),
      y: clamp((e.clientY - drag.offsetY - area.top) / Math.max(1, area.height))
    };
  }
  button.addEventListener('pointermove', e => {
    if (drag?.id !== e.pointerId) return;
    if (!moved && Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) < 7) return;
    moved = true;
    button.classList.add('dragging');
    place(position(e));
  });

  function finish(e) {
    if (drag?.id !== e.pointerId) return;
    if (moved && e.type === 'pointerup') {
      const { x, y } = position(e);
      dock = { x: Math.round(x), y };
      try { localStorage.setItem(key, JSON.stringify(dock)); } catch { /* 本次仍可拖动 */ }
    }
    drag = null;
    button.classList.remove('dragging');
    if (moved) place(dock);
  }
  button.addEventListener('pointerup', finish);
  button.addEventListener('pointercancel', finish);
  button.addEventListener('lostpointercapture', finish);
  button.addEventListener('click', e => {
    // 忽略拖动结束后合成的点击，保留键盘和辅助技术激活。
    if (moved && e.detail !== 0) return;
    openSheet(null);
  });
}

function init() {
  loadProfiles();
  loadData();
  state.viewMonth = currentPeriodKey();
  initRecurring();
  initWallpaper();
  initMusic();

  document.querySelectorAll('.tab-btn')
    .forEach(b => b.addEventListener('click', () => {
      switchTab(b.dataset.tab);
      window.scrollTo(0, 0);
    }));
  initAddButton();
  document.getElementById('sheet-close').addEventListener('click', closeSheet);
  document.getElementById('overlay').addEventListener('click', closeSheet);

  document.querySelectorAll('#sheet-type button').forEach(b =>
    b.addEventListener('click', () => { state.sheetType = b.dataset.type; renderCatGrid(null); }));
  document.getElementById('cat-grid').addEventListener('click', e => {
    const item = e.target.closest('.cat-item');
    if (item) renderCatGrid(item.dataset.key);
  });
  document.getElementById('btn-save').addEventListener('click', saveSheet);
  document.getElementById('quick-toggle').addEventListener('click', toggleQuickEntry);
  document.getElementById('quick-list').addEventListener('click', e => {
    const chip = e.target.closest('[data-quick]');
    if (chip) applyQuickEntry(+chip.dataset.quick);
  });
  for (const id of ['amount-input', 'note-input']) document.getElementById(id).addEventListener('input', updateQuickToggle);
  document.getElementById('btn-delete').addEventListener('click', onDeleteClick);
  document.getElementById('delete-undo-apply').addEventListener('click', undoRecordDeletion);
  document.getElementById('delete-undo-dismiss').addEventListener('click', clearDeleteUndo);
  document.getElementById('day-summary-card').addEventListener('click', e => {
    if (e.target.closest('.budget-open')) openBudgetDetails();
  });
  const budgetDialog = document.getElementById('budget-detail');
  document.getElementById('budget-detail-close').addEventListener('click', () => budgetDialog.close());
  budgetDialog.addEventListener('click', e => { if (e.target === budgetDialog) budgetDialog.close(); });
  document.getElementById('sheet').addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); saveSheet(); }
  });

  // 日期切换（今日页）与月份切换（两处开关共用，事件委托）
  document.addEventListener('click', e => {
    const dsw = e.target.closest('[data-act="dprev"], [data-act="dnext"], [data-act="dnow"]');
    if (dsw) {
      exitManageMode();
      const act = dsw.dataset.act;
      state.viewDate = act === 'dnow' ? todayStr() : dayAdd(state.viewDate, act === 'dprev' ? -1 : 1);
      renderDay();
      return;
    }
    const ms = e.target.closest('.ms-btn, .ms-now');
    if (ms) {
      exitManageMode();
      const act = ms.dataset.act;
      state.viewMonth = act === 'now' ? currentPeriodKey() : monthAdd(state.viewMonth, act === 'prev' ? -1 : 1);
      renderAll();
    }
  });
  document.addEventListener('change', e => {
    if (e.target.id === 'day-jump' && /^\d{4}-\d{2}-\d{2}$/.test(e.target.value)) {
      exitManageMode();
      state.viewDate = e.target.value;
      renderDay();
    }
  });

  // 今日页账单行 → 编辑
  document.getElementById('day-record-list').addEventListener('click', e => {
    if (state.manageMode) return;
    const row = e.target.closest('.record-row');
    if (!row) return;
    const rec = state.data.records.find(r => r.id === row.dataset.id);
    if (rec) openSheet(rec);
  });

  // 点击账单行 → 批量模式下选择，普通模式下编辑；管理条按钮
  document.getElementById('record-list').addEventListener('click', e => {
    const barBtn = e.target.closest('.manage-btn');
    if (barBtn) {
      if (barBtn.id === 'btn-enter-manage') enterManageMode();
      else if (barBtn.id === 'btn-exit-manage') exitManageMode();
      else if (barBtn.id === 'btn-select-all') toggleSelectAll(recordsOfMonth(state.viewMonth));
      else if (barBtn.id === 'btn-batch-del') onBatchDeleteClick();
      return;
    }
    const row = e.target.closest('.record-row');
    if (!row) return;
    if (state.manageMode) { toggleSelect(row.dataset.id); return; }
    const rec = state.data.records.find(r => r.id === row.dataset.id);
    if (rec) openSheet(rec);
  });

  document.getElementById('btn-budget').addEventListener('click', () => {
    const raw = document.getElementById('budget-input').value.trim();
    const cents = raw === '' ? 0 : parseYuanToCents(raw);
    if (raw !== '' && cents === null) { toast('预算金额不正确'); return; }
    state.data.settings.monthlyBudget = cents || 0;
    state.data.settings.budgetUpdatedAt = Date.now();
    saveData();
    renderAll();
    toast(cents ? '预算已保存' : '已关闭预算提醒');
  });

  document.getElementById('trash-list').addEventListener('click', e => {
    const button = e.target.closest('[data-restore]');
    if (button) restoreTrash(new Set([button.dataset.restore]), +button.dataset.deleted);
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && openSubId === 'view-data') renderTrash();
  });
  document.getElementById('btn-export-json').addEventListener('click', exportJSON);
  document.getElementById('btn-export-csv').addEventListener('click', exportCSV);
  document.getElementById('btn-import').addEventListener('click', () =>
    document.getElementById('import-file').click());
  document.getElementById('import-file').addEventListener('change', importJSON);

  // 账本管理
  document.getElementById('profile-list').addEventListener('click', e => {
    const btn = e.target.closest('.profile-btn');
    if (btn) onProfileAction(btn);
  });
  const addProfile = () => {
    const input = document.getElementById('profile-input');
    createProfile(input.value);
    input.value = '';
  };
  document.getElementById('btn-profile-add').addEventListener('click', addProfile);
  document.getElementById('profile-input').addEventListener('keydown', e => {
    if (e.key === 'Enter') addProfile();
  });

  // 云同步
  renderSyncCard();
  document.getElementById('sync-body').addEventListener('click', async e => {
    const btn = e.target.closest('button');
    if (!btn) return;
    if (btn.id === 'btn-sync-save') {
      const s = loadSyncStore();
      const newProvider = document.getElementById('sync-provider').value;
      if ((s.provider || 'github') !== newProvider) s.gistId = null;  // 换服务商后重新发现
      s.provider = newProvider;
      s.token = document.getElementById('sync-token').value.trim();
      s.pass = document.getElementById('sync-pass').value;
      if (!s.token || !s.pass) { toast('令牌和密码都要填'); return; }
      saveSyncStore(s);
      renderSyncCard();
      toast('已保存，自动同步将开始');
      scheduleAutoSync(1500);
    } else if (btn.id === 'btn-sync-now') {
      await runSync(true);
    } else if (btn.id === 'btn-sync-auto') {
      const s = loadSyncStore();
      s.auto = s.auto === false;
      saveSyncStore(s);
      renderSyncCard();
      if (s.auto === false) { clearTimeout(syncDebounceTimer); toast('已暂停自动同步'); }
      else { toast('已开启自动同步'); scheduleAutoSync(500); }
    } else if (btn.id === 'btn-sync-reset') {
      localStorage.removeItem(SYNC_KEY);
      clearTimeout(syncDebounceTimer);
      renderSyncCard();
      toast('已断开（本机令牌已清除，云端数据保留）');
    }
  });

  document.getElementById('monthly-layout').addEventListener('change', e => setMonthlyLayout(e.target.value));
  document.getElementById('record-list').addEventListener('click', e => {
    if (e.target.closest('[data-toggle-layout]')) {
      setMonthlyLayout(monthlyLayout === 'calendar' ? 'list' : 'calendar');
      document.querySelector('[data-toggle-layout]')?.focus({ preventScroll: true });
      return;
    }
    const day = e.target.closest('[data-calendar-date]');
    if (!day) return;
    openCalendarDay(day.dataset.calendarDate);
  });
  const calendarDialog = document.getElementById('calendar-dialog');
  calendarDialog.addEventListener('close', () => {
    if (calendarDialog.open) return;
    const menu = document.getElementById('record-menu');
    menu.hidden = true;
    document.querySelector('.app').append(menu);
  });
  calendarDialog.addEventListener('click', e => {
    if (e.target === calendarDialog) closeCalendarDay();
  });
  document.getElementById('calendar-close').addEventListener('click', closeCalendarDay);
  document.getElementById('calendar-add').addEventListener('click', () => openSheet(null));
  const calendarRows = document.getElementById('calendar-rows');
  calendarRows.addEventListener('click', e => {
    const row = e.target.closest('.record-row');
    if (!row) return;
    const rec = state.data.records.find(r => r.id === row.dataset.id);
    if (rec) openSheet(rec);
  });
  calendarRows.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.target.click(); }
  });

  // 设置页：开关与周期账单
  document.getElementById('sw-recurring').addEventListener('click', () => {
    const s = state.data.settings;
    s.recurringOn = s.recurringOn === false;
    saveData();
    updateSettingsUI();
    if (s.recurringOn !== false) { initRecurring(); renderAll(); }
    toast(s.recurringOn !== false ? '周期账单已开启' : '周期账单已暂停');
  });
  document.getElementById('btn-rec-add').addEventListener('click', addRecurring);
  document.getElementById('recurring-list').addEventListener('click', e => {
    const btn = e.target.closest('[data-rec]');
    if (btn) onRecDeleteClick(btn);
  });
  // 账期起始日
  document.getElementById('sw-monthstart').addEventListener('click', () => {
    const s = state.data.settings;
    s.monthStartOn = s.monthStartOn !== true;
    if (s.monthStartOn === true && !(s.monthStartDay >= 1 && s.monthStartDay <= 28)) s.monthStartDay = 15;
    saveData();
    state.viewMonth = currentPeriodKey();
    updateSettingsUI();
    renderAll();
    toast(s.monthStartOn === true ? `账期已按每月 ${s.monthStartDay} 号开始` : '已恢复自然月');
  });
  document.getElementById('btn-ms-save').addEventListener('click', () => {
    const day = Math.round(+document.getElementById('ms-day').value);
    if (!(day >= 1 && day <= 28)) { toast('起始日请填 1-28'); return; }
    const s = state.data.settings;
    s.monthStartDay = day;
    s.monthStartOn = true;
    saveData();
    state.viewMonth = currentPeriodKey();
    updateSettingsUI();
    renderAll();
    toast(`账期已设为每月 ${day} 号开始`);
  });

  // 搜索页：居中搜索框 + 下拉历史
  const sInput = document.getElementById('search-input');
  const sDrop = document.getElementById('search-history');
  let searchTimer = null;
  function searchByKeyword(q) {
    clearTimeout(searchTimer);
    exitManageMode();
    sInput.value = q;
    hideSearchDrop();
    renderSearchResults();
  }
  document.getElementById('search-shortcuts').addEventListener('click', e => {
    const item = e.target.closest('[data-q]');
    if (item) searchByKeyword(item.dataset.q);
  });
  sInput.addEventListener('input', () => {
    exitManageMode();
    hideSearchDrop();
    clearTimeout(searchTimer);
    searchTimer = setTimeout(renderSearchResults, 200);
  });
  sInput.addEventListener('click', showSearchDrop);
  sInput.addEventListener('blur', () => setTimeout(hideSearchDrop, 160));
  sInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      commitSearchHistory(sInput.value);
      hideSearchDrop();
      renderSearchResults();
    }
  });
  // 防止点历史项时 blur 抢先关掉下拉
  sDrop.addEventListener('mousedown', e => e.preventDefault());
  sDrop.addEventListener('click', e => {
    if (e.target.closest('#btn-search-hist-clear')) {
      searchHistory = [];
      saveSearchHistory();
      hideSearchDrop();
      return;
    }
    const item = e.target.closest('.search-drop-item');
    if (item) searchByKeyword(item.dataset.q);
  });
  // 点搜索结果 → 编辑该笔
  document.getElementById('search-results').addEventListener('click', e => {
    const row = e.target.closest('.record-row');
    if (!row) return;
    const rec = state.data.records.find(r => r.id === row.dataset.id);
    if (rec) openSheet(rec);
  });

  // 账单导入（微信/支付宝 CSV）
  document.getElementById('btn-bill-import').addEventListener('click', () =>
    document.getElementById('bill-file').click());
  document.getElementById('bill-file').addEventListener('change', onBillFile);
  document.getElementById('bill-preview').addEventListener('click', e => {
    if (e.target.id === 'btn-bill-cancel') { billImport = null; renderBillPreview(); }
    else if (e.target.id === 'btn-bill-go') doBillImport();
  });
  document.getElementById('bill-preview').addEventListener('change', e => {
    const sel = e.target.closest('.imp-cat');
    if (!sel || !billImport) return;
    const it = billImport.items.find(x => x.key === sel.dataset.k);
    if (it) it.cat = sel.value;
  });

  initYearBill();

  // 子页入口与返回（账本/云同步/预算/数据管理/设置）
  document.querySelectorAll('.sub-entry').forEach(el => {
    el.addEventListener('click', () => openSub(el.dataset.sub));
    if (el.matches('[role="button"]')) el.addEventListener('keydown', e => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      el.click();
    });
  });
  document.querySelectorAll('.back-btn').forEach(el =>
    el.addEventListener('click', () => {
      if (el.dataset.parent) return openSub(el.dataset.parent);
      closeSub();
      window.scrollTo(0, 0);
    }));

  // 记一笔弹层：点立绘换一张
  document.querySelector('.sheet-chara').addEventListener('click', pickRandomCharaArt);

  switchTab('day');
  renderAll();
  initAutoSync();
  if (!state.storageOk) toast('注意：当前浏览器无法保存数据');
}

document.addEventListener('DOMContentLoaded', init);

/* ==================== 启动页：页面就绪即退出，不等待图片或音乐加载 ==================== */
(function () {
  const splash = document.getElementById('splash');
  if (!splash) return;
  let dismissed = false;
  const dismiss = () => {
    if (dismissed) return;
    dismissed = true;
    clearTimeout(maxTimer);
    splash.classList.add('off');
    splash.addEventListener('transitionend', e => {
      if (e.target === splash) splash.remove();
    });
    setTimeout(() => splash.remove(), 650);
  };
  const maxTimer = setTimeout(dismiss, 2500);
  const minT = new Promise(r => setTimeout(r, 650));
  const ready = document.readyState !== 'loading'
    ? Promise.resolve()
    : new Promise(r => document.addEventListener('DOMContentLoaded', r, { once: true }));
  Promise.all([minT, ready]).then(dismiss);
})();

