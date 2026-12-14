const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '../app.js'), 'utf8');

function setup({ splash = false, readyState = 'complete' } = {}) {
  const elements = new Map(), storage = new Map(), listeners = {}, timers = new Map();
  let nextTimer = 0;
  function element(id) {
    if (id === 'splash' && !splash) return null;
    if (!elements.has(id)) {
      const classes = new Set();
      elements.set(id, { id, value: '', innerHTML: '', textContent: '', options: [],
        classList: { add: x => classes.add(x), remove: x => classes.delete(x),
          contains: x => classes.has(x), toggle: (x, on) => on ? classes.add(x) : classes.delete(x) },
        style: {}, append() {}, contains() { return false; }, setAttribute(k,v) { this[k] = String(v); }, addEventListener() {}, focus() {}, showModal() { this.open = true; }, close() { this.open = false; }, remove() { this.removed = true; },
      });
    }
    return elements.get(id);
  }
  const sandbox = {
    document: { readyState, getElementById: element, querySelectorAll: () => [],
      querySelector: element, addEventListener: (type, fn) => (listeners[type] ||= []).push(fn) },
    localStorage: { getItem: k => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, v), removeItem: k => storage.delete(k) },
    setTimeout: (fn, delay) => { const id = ++nextTimer; timers.set(id, { fn, delay }); return id; },
    clearTimeout: id => timers.delete(id), setInterval: () => 0,
    window: { addEventListener() {}, scrollTo() {}, innerWidth: 390 },
    confirm: () => true,
    FileReader: class { readAsText(file) { this.result = file.text; this.onload(); } },
  };
  vm.createContext(sandbox);
  vm.runInContext(source, sandbox);
  const run = code => vm.runInContext(code, sandbox);
  run("todayStr = () => '2026-11-10'; state.data = defaultData(); state.profiles = { current: '默认', names: ['默认'] };");
  return { sandbox, run, element, storage, listeners, timers };
}
function record(id, date, cents = 1000, type = 'expense') {
  return { id, date, amountCents: cents, type, category: 'other', note: '', createdAt: 1, updatedAt: 1 };
}
function test(name, fn) { fn(); console.log('PASS ' + name); }

test('daily budget excludes today and future records; today reduces daily remainder', () => {
  const c = setup();
  c.sandbox.records = [record('past', '2026-11-09', 90000), record('today', '2026-11-10', 1000),
    record('future', '2026-11-11', 50000), record('income', '2026-11-08', 100000, 'income')];
  c.run("state.data.records = records; state.data.settings.monthlyBudget = 300000; state.viewDate = '2026-11-10'; renderDay();");
  assert.ok(c.element('day-summary-card').innerHTML.includes('日预算 ¥70.00 · 已用 14% · 剩余 ¥60.00'));
});

test('saving a record selects its custom billing period', () => {
  for (const [start, date, expected] of [[1, '2026-11-01', '2026-11'], [15, '2026-11-10', '2026-10'], [28, '2027-01-01', '2026-12']]) {
    const c = setup();
    c.run(`state.data.settings.monthStartOn = true; state.data.settings.monthStartDay = ${start}; state.sheetCat = 'food'; renderAll = () => {};`);
    c.element('amount-input').value = '12.50'; c.element('date-input').value = date;
    c.run('saveSheet();');
    assert.equal(c.run('state.viewMonth'), expected);
    assert.equal(c.run('state.data.records[0].amountCents'), 1250);
  }
});

test('initializing, switching and importing use the active account billing period', () => {
  const c = setup();
  const data = { records: [], settings: { monthlyBudget: 200000, monthStartOn: true, monthStartDay: 15 } };
  c.storage.set('ledger.profiles.v1', JSON.stringify({ current: '默认', names: ['默认', '旅行'] }));
  c.storage.set('ledger.data.v1::默认', JSON.stringify(data));
  c.storage.set('ledger.data.v1::旅行', JSON.stringify(data));
  c.run('initWallpaper = initMusic = renderAll = renderSyncCard = initAutoSync = () => {}; init();');
  assert.equal(c.run('state.viewMonth'), '2026-10');
  c.run("state.viewMonth = '2030-01'; switchProfile('旅行');");
  assert.equal(c.run('state.viewMonth'), '2026-10');
  c.sandbox.backupEvent = { target: { value: 'file', files: [{ text: JSON.stringify(data) }] } };
  c.run("state.viewMonth = '2030-01'; importJSON(backupEvent);");
  assert.equal(c.run('state.viewMonth'), '2026-10');
  c.run("state.viewMonth = '2030-01'; deleteProfile('旅行');");
  assert.equal(c.run('state.viewMonth'), '2026-10');
});

test('batch deletion cannot delete selected records outside the visible period', () => {
  const c = setup();
  c.sandbox.records = [record('oct', '2026-10-20'), record('nov', '2026-11-10')];
  c.run("state.tab = 'list'; state.data.records = records; state.viewMonth = '2026-11'; state.manageMode = true; state.selectedIds = new Set(['oct', 'nov']); batchDeleteArmed = true; renderAll = () => {}; onBatchDeleteClick();");
  assert.equal(c.run('state.data.records.length'), 1);
  assert.equal(c.run('state.data.records[0].id'), 'oct');
  assert.equal(c.run('state.data.deleted.oct'), undefined);
  assert.equal(c.run('state.selectedIds.size'), 0);
});

test('leaving details clears selection and restores add button and daily rows', () => {
  const c = setup();
  c.sandbox.records = [record('nov', '2026-11-10')];
  c.run("state.data.records = records; state.viewDate = '2026-11-10'; state.viewMonth = '2026-11'; state.tab = 'list'; enterManageMode(); state.selectedIds.add('nov'); renderAll(); switchTab('day');");
  assert.equal(c.run('state.manageMode'), false);
  assert.equal(c.run('state.selectedIds.size'), 0);
  assert.equal(c.element('fab-add').classList.contains('hidden'), false);
  assert.ok(!c.element('day-record-list').innerHTML.includes('sel-check'));
});

test('month navigation clears selection, including entering an empty month', () => {
  const c = setup();
  c.run('initWallpaper = initMusic = initAutoSync = () => {}; init();');
  c.sandbox.records = [record('nov', '2026-11-10')];
  c.run("state.data.records = records; state.viewMonth = '2026-11'; state.tab = 'list'; enterManageMode(); state.selectedIds.add('nov');");
  const button = { dataset: { act: 'next' } };
  const event = { target: { closest: selector => selector === '.ms-btn, .ms-now' ? button : null } };
  c.listeners.click.forEach(fn => fn(event));
  assert.equal(c.run('state.viewMonth'), '2026-12');
  assert.equal(c.run('state.manageMode'), false);
  assert.equal(c.run('state.selectedIds.size'), 0);
  assert.equal(c.element('fab-add').classList.contains('hidden'), false);
});

test('opening monthly details defaults to the current period while navigation inside stays selected', () => {
  for (const [start, today, expected] of [[1, '2026-11-10', '2026-11'], [15, '2026-11-10', '2026-10'], [15, '2026-11-15', '2026-11'], [28, '2027-01-01', '2026-12']]) {
    const c = setup();
    c.run(`todayStr = () => '${today}'; state.data.settings.monthStartOn = true; state.data.settings.monthStartDay = ${start}; state.viewMonth = '2030-01'; switchTab('list');`);
    assert.equal(c.run('state.viewMonth'), expected);
    assert.ok(c.element('summary-card').innerHTML.includes('支出'));
    c.run("state.viewMonth = '2025-08'; switchTab('list');");
    assert.equal(c.run('state.viewMonth'), '2025-08');
    c.run("switchTab('charts'); switchTab('list');");
    assert.equal(c.run('state.viewMonth'), expected);
  }
});

(async () => {
  for (const [start, month, expected] of [[1, '2026-11', '2026-10'], [1, '2026-08', '2026-07'], [15, '2026-10', '2026-11']]) {
    const c = setup();
    c.sandbox.remote = { records: [], settings: { monthlyBudget: 0, monthStartOn: start === 1, monthStartDay: 15, budgetUpdatedAt: 10 } };
    c.run(`state.data.settings.monthStartOn = true; state.data.settings.monthStartDay = ${start}; state.viewMonth = '${month}';
      saveSyncStore({token:'test-only', pass:'test-only'});
      fetchCloudPayload = async () => ({profiles: {'默认': remote}}); pushPayload = async () => {}; renderSyncCard = () => {};`);
    await c.run('runSync(false)');
    assert.equal(c.run('syncLastError'), '');
    assert.equal(c.run('state.viewMonth'), expected);
  }
  console.log('PASS sync realigns current periods and preserves the date in a historical period');
})().catch(error => { console.error(error); process.exitCode = 1; });

test('unknown imported categories remain searchable and use a fallback icon', () => {
  const c = setup();
  c.sandbox.records = [{ ...record('old', '2026-11-10', 1250), category: 'legacy', note: 'coffee' }];
  c.run('state.data.records = records;');
  assert.equal(c.run("searchRecords('xyz').length"), 0);
  for (const q of ['coffee', '2026-11', '12.5']) assert.equal(c.run(`searchRecords('${q}').length`), 1);
  assert.ok(!c.run("catAvatarHTML(catOf('expense', 'legacy'))").includes('undefined'));
});

test('multi-select works for a day and across months in search results', () => {
  for (const tab of ['day', 'search']) {
    const c = setup();
    c.sandbox.records = [record('a', '2026-11-10'), record('b', tab === 'day' ? '2026-11-10' : '2026-10-10'), record('hidden', '2026-09-01')];
    c.sandbox.records[0].note = c.sandbox.records[1].note = 'coffee';
    c.element('search-input').value = 'coffee';
    c.run(`state.tab = '${tab}'; state.viewDate = '2026-11-10'; state.data.records = records; enterManageMode('a'); toggleSelect('b');`);
    assert.equal(c.run('state.selectedIds.size'), 2);
    const html = c.element(tab === 'day' ? 'day-record-list' : 'search-results').innerHTML;
    assert.ok(html.includes('已选 2 笔'));
    c.run('onBatchDeleteClick();');
    assert.equal(c.run('state.data.records.length'), 3);
    c.run('onBatchDeleteClick();');
    assert.equal(c.run('state.data.records.length'), 1);
    assert.equal(c.run('state.data.records[0].id'), 'hidden');
  }
});

test('record IDs are escaped in markup and chart period label is not doubled', () => {
  const c = setup();
  c.sandbox.record = record('" onclick="bad', '2026-11-10');
  assert.ok(c.run('rowHTML(record)').includes('data-id="&quot; onclick=&quot;bad"'));
  assert.ok(c.run("donutSVG([], 0, '11月')").includes('11月 · 支出'));
});

(async () => {
  const c = setup({ splash: true, readyState: 'complete' });
  [...c.timers.values()].find(t => t.delay === 650).fn();
  await Promise.resolve(); await Promise.resolve();
  assert.equal(c.element('splash').classList.contains('off'), true);
  assert.ok(![...c.timers.values()].some(t => t.delay === 2500));
  console.log('PASS splash exits after DOM readiness without waiting for images');
  const slow = setup({ splash: true, readyState: 'loading' });
  [...slow.timers.values()].find(t => t.delay === 2500).fn();
  assert.equal(slow.element('splash').classList.contains('off'), true);
  const removals = [...slow.timers.values()].filter(t => t.delay === 650);
  removals.forEach(t => t.fn());
  assert.equal(slow.element('splash').removed, true);
  console.log('PASS splash always exits within bounded fallback');
})().catch(error => { console.error(error); process.exitCode = 1; });

test('deleting and undoing restores single and bulk records with sync-safe timestamps', () => {
  const c = setup();
  c.sandbox.records = [record('a', '2026-11-10'), record('b', '2026-11-10'), record('keep', '2026-11-10')];
  c.run("state.data.records = records; renderAll = () => {}; deleteRecordsWithUndo(new Set(['a', 'b']));");
  assert.equal(c.run('state.data.records.length'), 1);
  assert.equal(c.element('delete-undo').hidden, false);
  assert.equal(c.element('delete-undo-message').textContent, '已删除 2 笔账单');
  c.run('undoRecordDeletion();');
  assert.equal(c.run('state.data.records.length'), 3);
  assert.ok(c.run("state.data.records.find(r => r.id === 'a').updatedAt > state.data.deleted.a"));
  c.run("remote = { records: [], deleted: {...state.data.deleted}, settings: {} }; state.data = mergeProfileData(state.data, remote);");
  assert.equal(c.run('state.data.records.length'), 3);
  assert.equal(c.element('delete-undo').hidden, true);
  c.run('undoRecordDeletion();');
  assert.equal(c.run('state.data.records.length'), 3);
  c.run("deleteRecordsWithUndo(new Set(['a'])); undoRecordDeletion();");
  assert.equal(c.run('state.data.records.length'), 3);
});

test('undo expires, replaces only the most recent deletion, and never crosses accounts or imports', () => {
  const c = setup();
  c.sandbox.records = [record('a', '2026-11-10'), record('b', '2026-11-10')];
  c.run("state.data.records = records; renderAll = () => {}; deleteRecordsWithUndo(new Set(['a'])); deleteRecordsWithUndo(new Set(['b'])); undoRecordDeletion();");
  assert.equal(c.run('state.data.records.length'), 1);
  assert.equal(c.run('state.data.records[0].id'), 'b');
  c.run("deleteRecordsWithUndo(new Set(['b'])); deleteUndo.expiresAt = 0; undoRecordDeletion();");
  assert.equal(c.run('state.data.records.length'), 0);
  c.run("state.data.records = records; deleteRecordsWithUndo(new Set(['a'])); state.profileName = '旅行'; undoRecordDeletion();");
  assert.equal(c.run("state.data.records.some(r => r.id === 'a')"), false);
  c.run("state.profileName = '默认'; state.data.records = records; deleteRecordsWithUndo(new Set(['a'])); loadData();");
  assert.equal(c.element('delete-undo').hidden, true);
  c.run("state.data.records = records; deleteRecordsWithUndo(new Set(['a']));");
  c.sandbox.backupEvent = { target: { value: 'file', files: [{ text: JSON.stringify({ records: [] }) }] } };
  c.run('importJSON(backupEvent); undoRecordDeletion();');
  assert.equal(c.run('state.data.records.length'), 0);
});

test('undo preserves newer sync changes and does not duplicate already restored records', () => {
  const c = setup();
  c.sandbox.records = [record('a', '2026-11-10'), record('b', '2026-11-10')];
  c.run("state.data.records = records; renderAll = () => {}; deleteRecordsWithUndo(new Set(['a', 'b'])); state.data.deleted.a++; state.data.records.push({...records[1], note:'其他设备恢复'}); undoRecordDeletion();");
  assert.equal(c.run('state.data.records.length'), 1);
  assert.equal(c.run('state.data.records[0].note'), '其他设备恢复');
});

test('budget detail matches day budget for leap years and custom periods, with distinct overages', () => {
  const c = setup();
  c.sandbox.records = [record('past', '2026-11-09', 320000), record('today', '2026-11-10', 1000), record('future', '2026-11-11', 500000)];
  c.run("state.data.records = records; state.data.settings.monthlyBudget = 300000; state.viewDate = '2026-11-10'; openBudgetDetails();");
  const html = c.element('budget-detail-content').innerHTML;
  assert.ok(html.includes('当日超支'));
  assert.ok(html.includes('本期截至所选日期已超预算 ¥210.00'));
  assert.ok(html.includes('日预算 ¥0.00'));
  assert.equal(c.element('budget-detail').open, true);
  assert.equal(c.run("dailyBudgetDetails('2028-02-29').days"), 29);
  c.run('state.data.settings.monthStartOn = true; state.data.settings.monthStartDay = 15;');
  assert.equal(c.run("dailyBudgetDetails('2026-11-10').start"), '2026-10-15');
  assert.equal(c.run("dailyBudgetDetails('2026-11-10').end"), '2026-11-14');
  assert.equal(c.run("dailyBudgetDetails('2026-11-10').days"), 31);
});


test('calendar aggregates per day and type without combining income with expense', () => {
  const c = setup();
  c.sandbox.records = [
    { ...record('a', '2026-11-10', 1200), category: 'food' },
    { ...record('b', '2026-11-10', 2350), category: 'food' },
    record('c', '2026-11-10', 500), record('d', '2026-11-10', 900, 'income'),
    { ...record('e', '2026-11-11', 600), category: 'food' }
  ];
  c.run("state.data.records = records; state.viewMonth = '2026-11'; monthlyLayout = 'calendar'; renderList();");
  const html = c.element('record-list').innerHTML;
  assert.equal((html.match(/data-calendar-date=/g) || []).length, 30);
  assert.ok(html.includes('-35.50'));
  assert.ok(html.includes('-5.00'));
  assert.ok(html.includes('+9.00'));
  assert.ok(html.includes('-6.00'));
  assert.ok(!html.includes('data-id='));
  c.run("openCalendarDay('2026-11-10')");
  assert.equal(c.element('calendar-dialog').open, true);
  assert.match(c.element('calendar-totals').innerHTML, /4 笔.*40\.50.*9\.00/);
  assert.ok(c.element('calendar-rows').innerHTML.includes('data-id="a"'));
  assert.ok(!c.element('calendar-rows').innerHTML.includes('data-id="e"'));
});

test('calendar includes leap day, custom periods across years and empty periods', () => {
  const c = setup();
  c.run("state.viewMonth = '2024-02'; monthlyLayout = 'calendar'; renderList();");
  assert.equal((c.element('record-list').innerHTML.match(/data-calendar-date=/g) || []).length, 29);
  c.run("state.data.settings.monthStartOn = true; state.data.settings.monthStartDay = 15; state.viewMonth = '2026-12'; renderList();");
  const html = c.element('record-list').innerHTML;
  assert.equal((html.match(/data-calendar-date=/g) || []).length, 31);
  assert.ok(html.includes('data-calendar-date="2026-12-15"'));
  assert.ok(html.includes('data-calendar-date="2027-01-14"'));
  assert.ok(html.includes('12/15<small class="calendar-weekday">周二</small>'));
  assert.ok(html.includes('1/1<small class="calendar-weekday">周五</small>'));
  assert.equal((html.match(/class="calendar-weekday"/g) || []).length, 31);
  assert.ok(!html.includes('data-calendar-date="2027-01-15"'));
  assert.equal(c.run('calendarDate'), '2026-12-15');
});

test('calendar preference persists and multi-select exposes all monthly records', () => {
  const c = setup();
  c.run("state.viewMonth = '2026-11'; setMonthlyLayout('calendar');");
  assert.equal(c.storage.get('ledger.monthly.layout'), 'calendar');
  assert.match(c.element('record-list').innerHTML, /切换列表/);
  assert.equal(c.element('monthly-layout').value, 'calendar');
  c.sandbox.records = [record('a', '2026-11-10'), record('b', '2026-11-11')];
  c.run("state.data.records = records; state.tab = 'list'; enterManageMode('a');");
  const html = c.element('record-list').innerHTML;
  assert.ok(html.includes('data-id="a"'));
  assert.ok(html.includes('data-id="b"'));
  assert.ok(!html.includes('data-calendar-date='));
  c.run('exitManageMode();');
  assert.ok(c.element('record-list').innerHTML.includes('data-calendar-date='));
  c.run("setMonthlyLayout('list');");
  assert.match(c.element('record-list').innerHTML, /切换日历/);
  assert.equal(c.element('monthly-layout').value, 'list');
  assert.equal(c.storage.get('ledger.monthly.layout'), 'list');
});

test('wallpaper and music open from settings and return there without affecting tab navigation', () => {
  const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
  const section = id => html.split('id="' + id + '"')[1].split('</section>')[0];
  const c = setup();
  const back = { dataset: {}, addEventListener(type, fn) { this[type] = fn; } };
  c.sandbox.document.querySelectorAll = selector => selector === '.back-btn' ? [back] : [];
  c.run('initWallpaper = initMusic = renderAll = renderSyncCard = initAutoSync = renderWallpaperStrip = () => {}; init();');
  for (const page of ['view-background', 'view-music']) {
    const entry = 'data-sub="' + page + '"';
    assert.ok(section('view-settings').includes(entry));
    assert.ok(!section('view-me').includes(entry));
    back.dataset.parent = section(page).match(/data-parent="([^"]+)"/)[1];
    c.run("openSub('view-settings'); openSub('" + page + "');");
    assert.equal(c.element('view-settings').classList.contains('active'), false);
    back.click();
    assert.equal(c.run('openSubId'), 'view-settings');
    assert.equal(c.element(page).classList.contains('active'), false);
    delete back.dataset.parent;
    back.click();
    assert.equal(c.element('view-me').classList.contains('active'), true);
    c.run("openSub('" + page + "'); switchTab('day');");
    assert.equal(c.run('openSubId'), null);
    assert.equal(c.element('view-settings').classList.contains('active'), false);
  }
});

test('mobile calendar hides padding cells and the floating button is outside five navigation tabs', () => {
  const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
  const css = fs.readFileSync(path.join(__dirname, '../style.css'), 'utf8');
  const nav = html.match(/<nav class="tabbar"[\s\S]*?<\/nav>/)[0];
  assert.doesNotMatch(nav, /id="fab-add"/);
  assert.equal(nav.match(/data-tab=/g).length, 5);
  assert.match(html, /<div class="fab-area">\s*<button class="fab" id="fab-add"/);
  assert.equal(html.split('id="fab-add"').length, 2);
  const mobile = css.split(/@media \(max-width: 599px\)[^{]*\{/)[1].split('\n}')[0];
  assert.match(mobile, /\.calendar-blank \{ display: none/);
  assert.match(mobile, /\.calendar-grid \{ grid-template-columns: repeat\(4,/);
  assert.match(mobile, /\.calendar-weekday \{ display: inline/);
});

test('floating add button docks on drag, restores position and ignores the drag click', () => {
  const c = setup();
  const button = c.element('fab-add');
  const events = {};
  button.addEventListener = (name, fn) => { events[name] = fn; };
  button.setPointerCapture = id => assert.equal(id, 1);
  button.parentElement = { getBoundingClientRect: () => ({ left: 40, top: 110, width: 240, height: 400 }) };
  button.getBoundingClientRect = () => ({ left: 254, top: 484, width: 52, height: 52 });
  c.run('let opens = 0; openSheet = () => opens++; initAddButton()');
  function send(type, clientX, clientY) {
    events[type]({ type, pointerId: 1, isPrimary: true, button: 0, clientX, clientY, detail: 1 });
  }
  send('pointerdown', 280, 510);
  send('pointermove', 100, 310);
  assert.equal(button.style.left, '25%');
  send('pointerup', 100, 310);
  send('click');
  assert.equal(c.run('opens'), 0);
  assert.equal(button.style.left, '0%');
  assert.equal(button.style.top, '50%');
  button.style = {};
  c.run('initAddButton()');
  assert.equal(button.style.left, '0%');
  assert.equal(button.style.top, '50%');
  send('pointerdown', 280, 510);
  send('pointermove', 400, -20);
  assert.equal(button.style.top, '0%');
  assert.equal(button.style.left, '100%');
  send('pointercancel');
  assert.equal(button.style.top, '50%');
  assert.equal(button.style.left, '0%');
  send('pointerdown', 280, 510);
  send('pointermove', 278, 507);
  send('pointerup', 278, 507);
  send('click');
  assert.equal(c.run('opens'), 1);
});

test('favorite fills a draft only, keeps the date, persists and can be removed', () => {
  const c = setup();
  c.run("pickRandomCharaArt = () => {}; openSheet(null); renderCatGrid('food')");
  assert.equal(c.element('sheet-wrap').inert, false);
  c.run('closeSheet()');
  assert.equal(c.element('sheet-wrap').inert, true);
  c.run("openSheet(null); renderCatGrid('food')");
  c.element('amount-input').value = '5.10';
  c.element('note-input').value = '早餐<test>';
  c.run("toggleQuickEntry(); loadData(); openSheet(null)");
  assert.equal(c.element('quick-list').hidden, false);
  assert.match(c.element('quick-list').innerHTML, /早餐&lt;test&gt;/);
  c.element('date-input').value = '2026-10-28';
  c.run("state.sheetType = 'income'; applyQuickEntry(0)");
  assert.equal(c.element('date-input').value, '2026-10-28');
  assert.equal(c.run('state.sheetType'), 'expense');
  assert.equal(c.run('state.sheetCat'), 'food');
  assert.equal(c.element('amount-input').value, '5.10');
  assert.equal(c.element('note-input').value, '早餐<test>');
  assert.equal(c.element('quick-toggle')['aria-pressed'], 'true');
  assert.equal(c.run('state.data.records.length'), 0);
  c.sandbox.edit = record('old', '2026-10-20');
  c.run('openSheet(edit); applyQuickEntry(0)');
  assert.equal(c.element('quick-list').hidden, true);
  assert.equal(c.element('note-input').value, '');
  c.run('openSheet(null); applyQuickEntry(0); toggleQuickEntry(); loadData()');
  assert.equal(c.run('state.data.settings.quickEntries.length'), 0);
});

test('favorites are validated and sync independently from budget edits', () => {
  const c = setup();
  c.run(`
    const remote = defaultData();
    remote.settings.quickEntries = [null, {type:'bad'}, {type:'expense',category:'bogus',amountCents:5},
      {type:'expense',category:'food',amountCents:510,note:'早餐'}];
    remote.settings.quickUpdatedAt = 2;
    state.data.settings.monthlyBudget = 1000;
    state.data.settings.budgetUpdatedAt = 3;
    const merged = mergeProfileData(state.data, remote);
  `);
  assert.equal(c.run('merged.settings.quickEntries.length'), 1);
  assert.equal(c.run('merged.settings.monthlyBudget'), 1000);
  assert.equal(c.run('merged.settings.quickEntries[0].amountCents'), 510);
  assert.equal(c.run('state.data.settings.quickUpdatedAt = 4; mergeProfileData(state.data, remote).settings.quickEntries.length'), 0);
});

test('backup marker is per ledger, counts changed and deleted entries, and ignores CSV', () => {
  const c = setup();
  c.sandbox.records = ['a', 'b', 'c'].map(id => record(id, '2026-11-10'));
  const status = () => c.element('backup-status').textContent;
  c.run('downloadFile = () => {}; state.data.records = records; exportCSV(); renderBackupStatus()');
  assert.match(status(), /3 笔待备份/);
  c.run('exportJSON()');
  assert.match(status(), /上次备份导出 .*\n0 笔待备份/);
  c.sandbox.older = record('d', '2024-01-01');
  c.run('records[1].updatedAt = 2; records.pop(); records.push(older); renderBackupStatus()');
  assert.match(status(), /2 笔待备份 · 另有 1 笔删除待备份/);
  c.run("state.profileName = '其他'; renderBackupStatus()");
  assert.match(status(), /暂无备份导出记录\n3 笔待备份/);
  c.run("state.profileName = '默认'; exportJSON()");
  assert.match(status(), /0 笔待备份$/);
});

test('wallpaper pinning ignores late images and persists brightness and transparency', () => {
  const c = setup(), images = [], styles = {};
  c.sandbox.Image = class { constructor() { images.push(this); } };
  c.sandbox.clearInterval = () => {};
  c.sandbox.document.documentElement = { style: { setProperty(k, v) { styles[k] = v; } } };
  c.run('initWallpaper(); wallpaper.brightness = 65; wallpaper.transparency = 80; showBackground(BACKGROUNDS[1], true)');
  images[1].onload();
  images[0].onload();
  assert.ok(c.run('bgCurrentFile === BACKGROUNDS[1].file && wallpaper.fixed === bgCurrentFile && bgTimer === null'));
  c.run('wallpaper = { ...wallpaperDefaults }; initWallpaper()');
  assert.equal(images[2].src, c.run('BACKGROUNDS[1].file'));
  assert.equal(styles['--bg-brightness'], '65%');
  assert.equal(styles['--glass-bg'], 'rgba(7,11,20,0.2)');
  c.run("wallpaper.fixed = ''; scheduleWallpaper()");
  assert.notEqual(c.run('bgTimer'), null);
});

test('calendar selection carries into a new draft and never overwrites an edit date', () => {
  const c = setup();
  c.run(`pickRandomCharaArt = () => {}; state.tab = 'list'; monthlyLayout = 'calendar';
    state.viewMonth = '2026-10'; openCalendarDay('2026-10-04');`);
  assert.match(c.element('calendar-rows').innerHTML, /还没有账单/);
  c.run('openSheet(null)');
  assert.equal(c.element('calendar-dialog').open, false);
  assert.equal(c.element('date-input').value, '2026-10-04');
  c.element('amount-input').value = '5.10';
  c.run('saveSheet()');
  assert.equal(c.run('state.data.records[0].date'), '2026-10-04');
  c.run("openCalendarDay('2026-10-05'); openSheet(state.data.records[0])");
  assert.equal(c.element('date-input').value, '2026-10-04');
  c.run("monthlyLayout = 'list'; openSheet(null)");
  assert.equal(c.element('date-input').value, '2026-11-10');
});

test('comparison uses equal elapsed days, including custom periods and leap months', () => {
  const c = setup();
  c.sandbox.records = [record('a', '2026-11-10', 510), record('b', '2026-10-10', 600),
    record('c', '2026-11-11'), record('d', '2026-10-11'), record('e', '2026-11-03', 300, 'income')];
  c.run('state.data.records = records');
  assert.match(c.run("periodComparison('2026-11')"), /少花 ¥0.90/);
  assert.equal(c.run("periodComparison('2026-12')"), '');
  assert.match(c.run("periodComparison('2024-03')"), /3\/1 – 3\/29/);
  c.run('state.data.settings.monthStartOn = true; state.data.settings.monthStartDay = 15');
  const html = c.run("periodComparison('2026-10')");
  assert.match(html, /比上期同期/);
  assert.match(html, /10\/15 – 11\/10/);
  assert.match(html, /9\/15 – 10\/11/);
});

test('trash survives reload locally and is excluded from backups and cloud payloads', () => {
  const c = setup();
  c.sandbox.records = ['a','b'].map(id => record(id, '2026-11-10'));
  c.run(`state.data.records = records; deleteRecordsWithUndo(new Set(['a','b'])); loadData();
    let backup; downloadFile = (name, text) => backup = JSON.parse(text); exportJSON();
    const cloud = buildSyncPayload().profiles['默认'];`);
  assert.equal(c.run('state.data.trash.length'), 2);
  assert.ok(c.run('!backup.trash && !cloud.trash && cloud.deleted.a && !backup.records.length'));
  c.run("state.profileName = '旅行'; loadData()");
  assert.equal(c.run('state.data.trash.length'), 0);
  c.run("state.profileName = '默认'; loadData(); restoreTrash(new Set(['a']), state.data.deleted.a)");
  assert.equal(c.run('state.data.records[0].id'), 'a');
  assert.equal(c.run('mergeProfileData(state.data, cloud).records.length'), 1);
  assert.equal(c.run('state.data.trash.length'), 1);
  c.run('state.data.deleted.b = state.data.trash[0].deletedAt = Date.now() - TRASH_TTL; saveData(); loadData()');
  assert.equal(c.run('state.data.trash.length'), 0);
  assert.equal(c.run('JSON.parse(localStorage.getItem(dataKey())).trash.length'), 0);
});

test('failed storage writes leave both deletion and recovery unchanged', () => {
  const c = setup();
  c.sandbox.records = [record('a', '2026-11-10')];
  c.run(`state.data.records = records; const write = localStorage.setItem;
    const fail = () => { throw Error('quota'); }; localStorage.setItem = fail;
    deleteRecordsWithUndo(new Set(['a']));`);
  assert.ok(c.run('state.data.records.length === 1 && !state.data.trash.length'));
  c.run(`localStorage.setItem = write; deleteRecordsWithUndo(new Set(['a']));
    localStorage.setItem = fail; restoreTrash(new Set(['a']), state.data.deleted.a)`);
  assert.ok(c.run('!state.data.records.length && state.data.trash.length === 1'));
});

test('wallpaper opens and closes on a nearby double tap, ignoring interactive controls', () => {
  const c = setup(), viewer = c.element('wallpaper-viewer');
  c.sandbox.document.body = c.element('body');
  c.run('initWallpaperViewer()');
  const tap = (timeStamp, target, clientX = 10) => c.listeners.click[0]({timeStamp, target, clientX, clientY: 10});
  const button = {closest: () => true}, blank = {closest: () => null};
  tap(10, button); tap(130, button); tap(200, blank); tap(300, blank, 90);
  assert.ok(!viewer.open);
  tap(700, blank); tap(900, blank);
  assert.ok(viewer.open);
  tap(1200, viewer); tap(1320, viewer);
  assert.ok(!viewer.open);
});

test('manual recovery reduces the active undo count without duplicating restored rows', () => {
  const c = setup();
  c.sandbox.records = ['a','b'].map(id => record(id, '2026-11-10'));
  c.run("state.data.records = records; deleteRecordsWithUndo(new Set(['a','b'])); restoreTrash(new Set(['a']), state.data.deleted.a)");
  assert.equal(c.element('delete-undo-message').textContent, '已删除 1 笔账单');
  c.run('undoRecordDeletion()');
  assert.equal(c.run('state.data.records.length'), 2);
  c.run("deleteRecordsWithUndo(new Set(['a'])); restoreTrash(new Set(['a']), state.data.deleted.a)");
  assert.equal(c.element('delete-undo').hidden, true);
  assert.equal(c.run('deleteUndo'), null);
});

test('annual review uses local today, groups repeated dates and keeps the longest run across months', () => {
  const c = setup();
  c.sandbox.records = [
    record('future', '2026-11-11', 900000), record('later', '2027-01-01'),
    record('a', '2026-11-01', 11000), record('b', '2026-10-31', 10000),
    record('pay', '2026-10-31', 32000, 'income'), record('c', '2026-11-02', 10400),
    record('previous', '2025-12-31'), record('today', '2026-11-10', 100, 'income'),
  ];
  c.run('state.data.records = records; state.data.settings.periodStartDay = 15');
  assert.equal(c.run('yearsWithData().join()'), '2026,2025');
  const s = c.run('yearStats("2026")');
  assert.deepEqual([s.days, s.count, s.elapsed, s.average], [4, 5, 314, 100]);
  assert.deepEqual([s.bestStreak, s.streakStart, s.streakEnd], [3, '2026-10-31', '2026-11-02']);
  assert.deepEqual([s.income, s.expense, s.balance], [32100, 31400, 700]);
  assert.deepEqual([s.months[9].income, s.months[10].expense, s.peak], [32000, 21400, 10]);
  assert.equal(s.daily.get('2026-10-31'), 2);
  assert.equal(s.last, '2026-11-10');
  assert.equal(c.run('yearStats("2025").elapsed'), 365);
});

test('annual heatmap, category ranking and streak include leap day', () => {
  const c = setup();
  c.sandbox.records = [
    {...record('1', '2024-02-28', 510), category: 'food'},
    {...record('2', '2024-02-29', 520), category: 'food'},
    {...record('3', '2024-03-01', 35570), category: 'shopping', note: '<img onerror="x">'},
  ];
  const s = c.run('state.data.records = records; openYearBill("2024"); yb.stats');
  assert.deepEqual([s.elapsed, s.average, s.bestStreak], [366, 100, 3]);
  assert.deepEqual([s.categories[0].key, s.frequent.key, s.frequent.monthly[1], s.frequent.largest.id], ['shopping', 'food', 1030, '2']);
  assert.equal(c.run('ybPageHTML(1)').match(/title="2024-/g).length, 366);
  assert.match(c.run('ybPageHTML(4)'), /av-food.png/);
  assert.match(c.run('ybPageHTML(4)'), /¥5.15/);
  assert.match(c.run('ybPageHTML(5)'), /&lt;img onerror=&quot;x&quot;&gt;/);
  assert.doesNotMatch(c.run('ybPageHTML(5)'), /<img onerror=/);
});

test('annual pages switch years, support income-only records and mask summary amounts', () => {
  const c = setup();
  c.sandbox.records = [record('a', '2025-06-07', 100000, 'income'), record('b', '2026-11-01', 700)];
  c.run('state.data.records = records; state.profileName = "<test>"; openYearBill(); ybGo(-1)');
  assert.match(c.element('yb-stage').innerHTML, /&lt;test&gt;/);
  assert.equal(c.run('yb.page'), 0);
  c.run('ybGo(3)');
  assert.match(c.element('yb-stage').innerHTML, /只记录了支出/);
  c.run('openYearBill("2025")');
  assert.equal(c.run('yb.page'), 0);
  assert.equal(c.run('yb.month'), 5);
  for (let page = 0; page < 7; page++) {
    assert.doesNotMatch(c.element('yb-stage').innerHTML, /NaN|undefined|Infinity/);
    if (page === 5) assert.match(c.element('yb-stage').innerHTML, /最大一笔收入/);
    c.run('ybGo(1)');
  }
  assert.equal(c.run('yb.page'), 6);
  assert.match(c.element('yb-stage').innerHTML, /¥1,000.00/);
  assert.doesNotMatch(c.run('yb.masked = true; ybPageHTML(6)'), /¥|1,000/);
});

test('annual navigation highlights each chapter and limits the month controls to elapsed months', () => {
  const c = setup();
  c.sandbox.records = [record('a', '2026-01-12', 510), record('b', '2026-11-02', 100, 'income')];
  c.run('state.data.records = records; openYearBill(); ybGo(2)');
  const nav = c.element('yb-dots').innerHTML;
  assert.equal((nav.match(/data-ybpage=/g) || []).length, 7);
  assert.match(nav, /aria-label="月度收支" aria-current="step"/);
  const january = c.element('yb-stage').innerHTML;
  assert.match(january, /aria-label="上个月" disabled/);
  assert.doesNotMatch(january, /aria-label="下个月" disabled/);
  const november = c.run('yb.month = 10; ybPageHTML(2)');
  assert.match(november, /aria-label="下个月" disabled/);
  assert.match(november, /aria-label="12月" aria-pressed="false" disabled/);
  assert.match(november, /本月结余<strong>¥1.00/);
  c.run('ybGo(4)');
  assert.equal(c.element('yb-next')['aria-label'], '完成');
});

test('annual entry hides for empty and future-only ledgers', () => {
  const c = setup();
  c.sandbox.records = [record('a', '2027-01-01')];
  c.run('state.data.records = records; renderYbBanner()');
  assert.ok(c.element('yb-banner').classList.contains('hidden'));
  assert.equal(c.run('yearStats("2026").count'), 0);
  c.run('records[0].date = todayStr(); renderYbBanner()');
  assert.equal(c.element('yb-banner').classList.contains('hidden'), false);
  assert.match(c.element('yb-banner').innerHTML, /2026/);
});

test('day summary, category shortcuts and search results agree on the selected expenses', () => {
  const c = setup();
  c.sandbox.records = [
    { ...record('meal', '2026-11-10', 510), category: 'food' },
    record('other', '2026-11-09', 2150)
  ];
  c.run("state.data.records = records; state.viewDate = '2026-11-10'; renderDay(); renderSearch()");
  assert.match(c.element('day-summary-card').innerHTML, /今日支出[\s\S]*5\.10/);
  assert.match(c.element('day-record-list').innerHTML, /data-id="meal"/);
  assert.match(c.element('search-shortcuts').innerHTML, /data-q="餐饮"/);
  c.element('search-input').value = '餐饮';
  c.run('renderSearchResults()');
  assert.match(c.element('search-results').innerHTML, /data-id="meal"/);
  assert.doesNotMatch(c.element('search-results').innerHTML, /data-id="other"/);
  assert.match(c.run("summaryHTML(0, 123456789, '今日')"), /wide-amount/);
});
