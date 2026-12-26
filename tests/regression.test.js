'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const SEED_PATH = path.join(__dirname, '..', 'project', 'assets', 'seed.js');
const APP_PATH = path.join(__dirname, '..', 'project', 'assets', 'app.js');
const SEED_CODE = fs.readFileSync(SEED_PATH, 'utf8');
const APP_CODE = fs.readFileSync(APP_PATH, 'utf8');

function decodeHtml(s) {
  return String(s)
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&gt;/g, '>')
    .replace(/&lt;/g, '<')
    .replace(/&amp;/g, '&');
}

function makeClassList(initial = []) {
  const set = new Set(initial);
  return {
    add(c) { set.add(c); },
    remove(c) { set.delete(c); },
    toggle(c, force) {
      if (force === undefined) {
        if (set.has(c)) { set.delete(c); return false; }
        set.add(c); return true;
      }
      if (force) set.add(c); else set.delete(c);
      return !!force;
    },
    contains(c) { return set.has(c); }
  };
}

function makeElement(id, initialClasses = []) {
  return {
    id,
    innerHTML: '',
    textContent: '',
    value: '',
    checked: false,
    scrollTop: 0,
    clientWidth: 320,
    style: {},
    dataset: {},
    className: '',
    classList: makeClassList(initialClasses),
    addEventListener() {},
    setAttribute() {},
    getContext() {
      return {
        scale() {}, beginPath() {}, moveTo() {}, lineTo() {},
        quadraticCurveTo() {}, arc() {}, closePath() {}, stroke() {},
        fill() {}, fillText() {}, measureText(t) { return { width: String(t).length * 7 }; }
      };
    },
    querySelectorAll() { return []; },
    click() {}
  };
}

function createApp(opts = {}) {
  const storage = new Map();
  if (opts.rawState !== undefined) storage.set('myacct_v1', opts.rawState);
  else if (opts.initialState !== undefined) storage.set('myacct_v1', JSON.stringify(opts.initialState));

  const elements = new Map();
  for (const id of [
    'app', 'tabbar', 'fab', 'sheet-mask', 'sheet',
    'picker-mask', 'picker', 'dialog-mask', 'dialog',
    'toast', 'import-file', 'icon-file'
  ]) {
    const hidden = ['sheet-mask', 'sheet', 'picker-mask', 'picker', 'dialog-mask', 'dialog', 'toast', 'import-file', 'icon-file'].includes(id);
    elements.set(id, makeElement(id, hidden ? ['hidden'] : []));
  }

  let querySelectorAllImpl = () => [];
  const savedFiles = [];
  const scheduledReminders = [];
  const cancelledReminders = [];
  const notifications = [];

  const localStorage = {
    getItem(k) { return storage.has(k) ? storage.get(k) : null; },
    setItem(k, v) { storage.set(k, String(v)); },
    removeItem(k) { storage.delete(k); }
  };

  const Android = opts.android === false ? undefined : {
    scheduleReminder(id, title, body, at) { scheduledReminders.push({ id, title, body, at }); },
    cancelReminder(id) { cancelledReminders.push(id); },
    notifyNow(id, title, body) { notifications.push({ id, title, body }); },
    hasNotifyPermission() { return true; },
    requestNotifyPermission() {},
    saveFile(name, content, mime) { savedFiles.push({ name, content, mime }); }
  };

  const timers = [];
  const sandbox = {
    console,
    Math,
    Date,
    JSON,
    Object,
    Array,
    String,
    Number,
    Boolean,
    RegExp,
    Error,
    parseInt,
    parseFloat,
    isNaN,
    isFinite,
    encodeURIComponent,
    decodeURIComponent,
    localStorage,
    navigator: {},
    document: {
      body: { className: '' },
      getElementById(id) { return elements.get(id) || null; },
      querySelectorAll(sel) { return querySelectorAllImpl(sel); },
      createElement(tag) { return makeElement(tag); }
    },
    window: null,
    scrollTo() {},
    setTimeout(fn) {
      timers.push(fn);
      return timers.length;
    },
    clearTimeout() {},
    setInterval() { return 0; },
    clearInterval() {},
    fetch: opts.fetch || undefined,
    FileReader: function () {},
    Blob: function () {},
    URL: { createObjectURL() { return 'blob:test'; }, revokeObjectURL() {} }
  };
  sandbox.window = sandbox;
  sandbox.devicePixelRatio = 1;
  if (Android) sandbox.Android = Android;

  const ctx = vm.createContext(sandbox);
  vm.runInContext(SEED_CODE, ctx, { filename: 'seed.js' });
  vm.runInContext(APP_CODE, ctx, { filename: 'app.js' });

  return {
    ctx,
    sandbox,
    storage,
    elements,
    timers,
    savedFiles,
    scheduledReminders,
    cancelledReminders,
    notifications,
    setElement(id, el) { elements.set(id, el); },
    setQuerySelectorAll(fn) { querySelectorAllImpl = fn; },
    run(code) { return vm.runInContext(code, ctx); },
    getState() { return vm.runInContext('S', ctx); }
  };
}

// ---------- P0-1: Category Icon Picker ----------
test('P0-1: openCatEdit + pickCatEditIcon preserves typed name and selected icon', () => {
  const app = createApp();
  app.run("openCatEdit('expense', -1, -1)");
  const nameInput = makeElement('ce-name');
  nameInput.value = '精品咖啡';
  app.setElement('ce-name', nameInput);

  app.run("pickCatEditIcon('☕')");
  const sheetHtml = app.elements.get('sheet').innerHTML;
  assert.match(sheetHtml, /value="精品咖啡"/);
  assert.equal(app.run('catEdit.icon'), '☕');

  // Re-entering saveCatEdit commits the chosen icon and name
  nameInput.value = '精品咖啡';
  app.run('saveCatEdit()');
  const added = app.getState().cats.exp.find(c => c.name === '精品咖啡');
  assert.ok(added, 'new category should be added');
  assert.equal(added.icon, '☕');

  // Editing an existing category should also keep the newly selected icon
  const idx = app.getState().cats.exp.findIndex(c => c.name === '餐饮食品');
  app.run(`openCatEdit('expense', ${idx}, -1)`);
  nameInput.value = '餐饮美食';
  app.run("pickCatEditIcon('🍰')");
  assert.equal(app.run('catEdit.icon'), '🍰');
  assert.equal(app.run('catEdit.name'), '餐饮美食');
  app.run('saveCatEdit()');
  assert.equal(app.getState().cats.exp[idx].name, '餐饮美食');
  assert.equal(app.getState().cats.exp[idx].icon, '🍰');
});

// ---------- P0-2: Weekly -> Monthly Stats Cursor ----------
test('P0-2: switching stats mode from week back to month preserves YYYY-MM cursor and totals', () => {
  const app = createApp();
  const ym = app.run('curMonth()');
  const day = app.run('todayStr()');
  app.run(`
    S.txs.push({
      id: 'tx_m1', origId: '', date: '${day} 12:00', type: 'expense', amount: 88,
      currency: 'CNY', rate: 1, settleCurrency: 'CNY', settleAmount: 88,
      toCurrency: 'CNY', toAmount: 88, toSettleCurrency: 'CNY', toSettleAmount: 88,
      cat1: '餐饮食品', cat2: '正餐', account: '银行账户', toAccount: '',
      remark: '午饭', merchant: '', tags: [], reimburse: 'none', refundOf: '', noMatch: false
    });
  `);
  app.run("setStatMode('week')");
  assert.match(app.run('statCursor'), /^\d{4}-\d{2}-\d{2}$/);
  app.run("setStatMode('month')");
  assert.equal(app.run('statCursor'), ym);
  assert.equal(app.run('statRange().label'), ym.replace('-', '年') + '月');
  assert.equal(app.run('statRange().test(S.txs[0])'), true);
  assert.match(app.elements.get('app').innerHTML, /88\.00/);
  assert.doesNotMatch(app.elements.get('app').innerHTML, /\d{4}年\d{2}-\d{2}月/);
});

// ---------- P0-3: XSS / Inline Handler Safety & safeColor ----------
test('P0-3: dynamic strings with quotes and HTML payloads render safely via data-* attributes', () => {
  const app = createApp();
  const evil = `O'Brien"><img src=x onerror=alert(1)>`;
  const evilId = `id'"><script>x</script>`;
  const evilTag = `tag'<b>bold</b>`;

  app.sandbox.__evil = evil;
  app.sandbox.__evilId = evilId;
  app.sandbox.__evilTag = evilTag;

  assert.equal(app.run("safeColor('#f59a1d', '#000')"), '#f59a1d');
  assert.equal(app.run("safeColor('rgba(255,0,0,0.5)', '#000')"), 'rgba(255,0,0,0.5)');
  assert.equal(app.run("safeColor('red;background:url(javascript:alert(1))', '#123456')"), '#123456');

  app.run(`
    S.accounts.push({
      id: __evilId, name: __evil, type: '储蓄账户', currency: 'CNY', rate: 1,
      balance: 100, balances: { CNY: 100 }, limit: 0, include: true,
      hidden: false, archived: false, icon: '<b>!</b>', color: 'url(x);alert(1)', badge: ''
    });
    S.cats.exp.push({ name: __evil, icon: '<i>x</i>', subs: [__evil] });
    S.goals.push({
      id: __evilId, name: __evil, target: 500, deadline: '2027-01-01',
      icon: '<u>g</u>', color: 'red;expression(alert(1))', allocations: []
    });
    S.txs.push({
      id: __evilId, origId: '', date: todayStr() + ' 10:00', type: 'expense', amount: 42,
      currency: 'CNY', rate: 1, settleCurrency: 'CNY', settleAmount: 42,
      toCurrency: 'CNY', toAmount: 42, toSettleCurrency: 'CNY', toSettleAmount: 42,
      cat1: __evil, cat2: __evil, account: __evil, toAccount: '',
      remark: __evil, merchant: '', tags: [__evilTag], reimburse: 'none', refundOf: '', noMatch: false
    });
    refreshRefundMap();
  `);

  // drawPickAccount
  app.run("pickAccount('选择账户', '', function(){})");
  const pickHtml = app.elements.get('picker').innerHTML;
  assert.doesNotMatch(pickHtml, /<img\s+src=x/i);
  assert.doesNotMatch(pickHtml, /<script>/i);
  assert.match(pickHtml, /onclick="pickAccountChoose\(this\.dataset\.name\)"/);
  const dataNameMatch = pickHtml.match(/data-name="([^"]+)"/g).find(m => m.includes('Brien'));
  assert.ok(dataNameMatch);
  assert.equal(decodeHtml(dataNameMatch.slice(11, -1)), evil);

  // txRow
  const txHtml = app.run('txRow(S.txs[0], true)');
  assert.doesNotMatch(txHtml, /<img\s+src=x/i);
  assert.doesNotMatch(txHtml, /<script>/i);
  assert.doesNotMatch(txHtml, /<i>x<\/i>/i);
  assert.match(txHtml, /onclick="txRowClick\(this\.dataset\.txid,event\)"/);

  // goalCard
  const goalHtml = app.run('goalCard(S.goals[S.goals.length - 1])');
  assert.doesNotMatch(goalHtml, /expression\(alert/i);
  assert.doesNotMatch(goalHtml, /<u>g<\/u>/i);
  assert.match(goalHtml, /onclick="openGoalEdit\(this\.dataset\.id\)"/);

  // catSectionHtml
  app.run("form = { type: 'expense', cat1: __evil, cat2: __evil };");
  const catHtml = app.run('catSectionHtml(false)');
  assert.doesNotMatch(catHtml, /<img\s+src=x/i);
  assert.match(catHtml, /onclick="pickCat1\(this\.dataset\.cat,false\)"/);
  assert.match(catHtml, /onclick="pickCat2\(this\.dataset\.sub,false\)"/);

  // openCats
  app.run('openCats()');
  const catsHtml = app.elements.get('sheet').innerHTML;
  assert.doesNotMatch(catsHtml, /<img\s+src=x/i);
  assert.match(catsHtml, /onclick="toggleCatMgr\(this\.dataset\.name\)"/);

  // openBudget
  app.run('openBudget()');
  const budHtml = app.elements.get('sheet').innerHTML;
  assert.doesNotMatch(budHtml, /<img\s+src=x/i);
  assert.match(budHtml, /class="bud-input"/);

  // renderStats category & tags tabs
  app.run("S.settings.statTab='category'; setStatMode('all');");
  const statCatHtml = app.elements.get('app').innerHTML;
  assert.doesNotMatch(statCatHtml, /<img\s+src=x/i);
  assert.match(statCatHtml, /onclick="openList\(\{type:this\.dataset\.type,cat1:this\.dataset\.cat\}/);

  app.run("S.settings.statTab='tags'; setStatMode('all');");
  const statTagHtml = app.elements.get('app').innerHTML;
  assert.doesNotMatch(statTagHtml, /<b>bold<\/b>/i);
  assert.match(statTagHtml, /onclick="openList\(\{tag:this\.dataset\.tag\}/);

  // customBadge strips ':'
  app.run("acctForm = { badge: '', color: '#f59a1d', currency: 'CNY', balances: { CNY: 0 } };");
  const badgeTextEl = makeElement('dlg-badge-text');
  badgeTextEl.value = 'a:b';
  app.setElement('dlg-badge-text', badgeTextEl);
  app.run('customBadge(false)');
  app.run('dlgConfirm()');
  assert.equal(app.run('acctForm.badge'), 'custom:ab:#f59a1d');
});

// ---------- P0-4: load() Corruption Protection ----------
test('P0-4: corrupt localStorage is preserved, backed up, and protected from overwrite on save()', () => {
  const corrupt = '{"accounts":[BROKEN_JSON';
  const app = createApp({ rawState: corrupt });

  assert.equal(app.storage.get('myacct_v1'), corrupt);
  assert.equal(app.storage.get('myacct_v1_backup_corrupt'), corrupt);
  assert.equal(app.run('loadCorruptRaw'), corrupt);
  assert.equal(app.elements.get('dialog').classList.contains('hidden'), false);
  assert.match(app.elements.get('dialog').innerHTML, /exportCorruptBackup/);

  // save() must be a no-op while corrupt state is active
  app.run("S.txs.push({id:'should_not_persist'}); save();");
  assert.equal(app.storage.get('myacct_v1'), corrupt);

  // exportCorruptBackup exports exact raw string
  app.run('exportCorruptBackup()');
  assert.equal(app.savedFiles.length, 1);
  assert.equal(app.savedFiles[0].content, corrupt);

  // Explicit reset clears guard and writes valid JSON
  app.run('resetAfterCorrupt()');
  assert.equal(app.run('loadCorruptRaw'), null);
  assert.equal(app.storage.get('myacct_v1_backup_corrupt'), corrupt);
  assert.doesNotThrow(() => JSON.parse(app.storage.get('myacct_v1')));
});

// ---------- P1-5: Investment & Deposit FX Isolation & Negative Interest ----------
test('P1-5: investment/deposit currency switch resets rate without polluting global S.fx.manual; negative deposit span yields 0 interest', () => {
  const app = createApp();
  app.run("S.fx.rates = { USD: 7.2, EUR: 7.8 }; S.fx.manual = {};");

  // Investment: CNY -> USD -> EUR
  app.run('openInvestForm(null)');
  const ivName = makeElement('iv-name'); ivName.value = '全球ETF';
  const ivAmt = makeElement('iv-amount'); ivAmt.value = '1000';
  const ivCost = makeElement('iv-cost'); ivCost.value = '900';
  const ivRate = makeElement('iv-rate'); ivRate.value = '7.2';
  app.setElement('iv-name', ivName);
  app.setElement('iv-amount', ivAmt);
  app.setElement('iv-cost', ivCost);
  // Switch to USD
  app.run("invForm.currency='USD'; invForm.rate=rateOf('USD'); invForm.customRate=0; drawInvestForm(false);");
  assert.equal(app.run('invForm.rate'), 7.2);
  app.setElement('iv-rate', ivRate);
  // Simulate picking EUR through drawInvestForm currency callback
  app.run('drawInvestForm(false)');
  assert.match(app.elements.get('sheet').innerHTML, /invForm\.rate=rateOf\(v\);invForm\.customRate=0;/);
  app.run("invForm.currency='EUR'; invForm.rate=rateOf('EUR'); invForm.customRate=0; drawInvestForm(false);");
  assert.equal(app.run('invForm.rate'), 7.8);
  // User enters a custom per-item rate; save must NOT touch S.fx.manual
  ivRate.value = '8.1';
  app.run('saveInvestForm()');
  assert.equal(app.getState().fx.manual.EUR, undefined);
  assert.equal(app.getState().investments[0].customRate, 8.1);
  assert.equal(app.run('itemRate(S.investments[0])'), 8.1);

  // Deposit: same isolation + end < start gives 0 interest
  app.run('openDepositForm(null)');
  const dpName = makeElement('dp-name'); dpName.value = '外币定期';
  const dpPrin = makeElement('dp-principal'); dpPrin.value = '1000';
  const dpAnn = makeElement('dp-annual'); dpAnn.value = '4';
  const dpRate = makeElement('dp-rate'); dpRate.value = '7.5';
  app.setElement('dp-name', dpName);
  app.setElement('dp-principal', dpPrin);
  app.setElement('dp-annual', dpAnn);
  app.setElement('dp-rate', dpRate);
  app.run("depForm.currency='USD'; depForm.start='2027-06-01'; depForm.end='2027-01-01'; saveDepositForm();");
  assert.equal(app.getState().fx.manual.USD, undefined);
  assert.equal(app.getState().deposits[0].customRate, 7.5);
  app.run('renderDeposits()');
  assert.doesNotMatch(app.elements.get('app').innerHTML, /预估利息/);
});

// ---------- P1-6: Account Rename Duplicate Check & Emoji Preservation ----------
test('P1-6: saveAccount blocks duplicate rename and preserves explicitly chosen emoji icon', () => {
  const app = createApp();
  const a1 = app.getState().accounts[0];
  const a2 = app.getState().accounts[1];
  app.run(`
    S.txs.push({
      id: 'tx_a1', origId: '', date: todayStr() + ' 09:00', type: 'expense', amount: 10,
      currency: 'CNY', rate: 1, settleCurrency: 'CNY', settleAmount: 10,
      toCurrency: 'CNY', toAmount: 10, toSettleCurrency: 'CNY', toSettleAmount: 10,
      cat1: '餐饮食品', cat2: '', account: '${a1.name}', toAccount: '',
      remark: '', merchant: '', tags: [], reimburse: 'none', refundOf: '', noMatch: false
    });
  `);

  // Attempt to rename a1 to a2.name
  app.run(`openAccount('${a1.id}')`);
  const acName = makeElement('ac-name');
  acName.value = a2.name;
  app.setElement('ac-name', acName);
  app.run('saveAccount()');
  assert.equal(app.getState().accounts.find(a => a.id === a1.id).name, a1.name);
  assert.equal(app.getState().txs[0].account, a1.name);
  assert.match(app.elements.get('toast').textContent, /已有同名账户/);

  // Explicit emoji icon on account named '微信零钱' must NOT be overwritten by badgeForName
  app.run('openAccount(null)');
  acName.value = '微信零钱';
  app.run("acctForm.badge=''; acctForm.icon='🐷'; acctForm._iconChosen=true; saveAccount();");
  const created = app.getState().accounts.find(a => a.name === '微信零钱');
  assert.ok(created);
  assert.equal(created.badge, '');
  assert.equal(created.icon, '🐷');
});

// ---------- P1-7: Refunds, Multi-Currency, Type Change Orphan, Save FX ----------
test('P1-7: refund multi-currency conversion, matchRefunds CNY compare, over-refund guard, type change guard, save skips resolveSettle', () => {
  const app = createApp();
  app.run(`
    S.fx.rates = { USD: 7.0, JPY: 0.05 };
    S.accounts.push({
      id: 'a_cny_only', name: '纯人民币卡', type: '储蓄账户', currency: 'CNY', rate: 1,
      balance: 1000, balances: { CNY: 1000 }, limit: 0, include: true,
      hidden: false, archived: false, icon: '💳', color: '#5aa9e9', badge: ''
    });
    S.txs.push(
      {
        id: 'e_usd', origId: '', date: '2026-12-01 10:00', type: 'expense', amount: 100,
        currency: 'USD', rate: 7.0, settleCurrency: 'USD', settleAmount: 100,
        toCurrency: 'USD', toAmount: 100, toSettleCurrency: 'USD', toSettleAmount: 100,
        cat1: '购物消费', cat2: '', account: '境外账户', toAccount: '',
        remark: '海淘', merchant: 'Store', tags: [], reimburse: 'none', refundOf: '', noMatch: false
      },
      {
        id: 'r_cny', origId: '', date: '2026-12-02 10:00', type: 'refund', amount: 70,
        currency: 'CNY', rate: 1, settleCurrency: 'CNY', settleAmount: 70,
        toCurrency: 'CNY', toAmount: 70, toSettleCurrency: 'CNY', toSettleAmount: 70,
        cat1: '购物消费', cat2: '', account: '境外账户', toAccount: '',
        remark: '退款', merchant: 'Store', tags: [], reimburse: 'none', refundOf: 'e_usd', noMatch: false
      }
    );
  `);

  // refundSectionHtml shows converted USD amounts (70 CNY / 7.0 = 10 USD refunded, 90 USD net)
  app.run("form = JSON.parse(JSON.stringify(txById('e_usd')));");
  const rHtml = app.run('refundSectionHtml()');
  assert.match(rHtml, /已退 \$10\.00 USD/);
  assert.match(rHtml, /净支出 \$90\.00 USD/);

  // matchRefunds compares in CNY (100 JPY = 5 CNY must NOT exact-match 100 USD = 700 CNY)
  const score = app.run(`refundScore(
    { date: '2026-12-02 10:00', amount: 100, currency: 'JPY', rate: 0.05, account: '境外账户', cat1: '购物消费' },
    { date: '2026-12-01 10:00', amount: 100, currency: 'USD', rate: 7.0, account: '境外账户', cat1: '购物消费' }
  )`);
  assert.ok(score < 60, `expected partial CNY ratio score (<60), got ${score}`);

  // saveRefundForm blocks over-refund when user raises FX rate in resolveSettle dialog
  app.run("openRefundForm('e_usd')");
  const rfAmt = makeElement('rf-amount'); rfAmt.value = '50';
  const rfRem = makeElement('rf-remark'); rfRem.value = '超额测试';
  app.setElement('rf-amount', rfAmt);
  app.setElement('rf-remark', rfRem);
  app.run("refundForm.account='纯人民币卡'; refundForm.currency='USD'; saveRefundForm();");
  const fxRateEl = makeElement('dlg-fx-rate'); fxRateEl.value = '20';
  const fxSettleEl = makeElement('dlg-fx-settle'); fxSettleEl.value = '1000';
  app.setElement('dlg-fx-rate', fxRateEl);
  app.setElement('dlg-fx-settle', fxSettleEl);
  app.run('dlgConfirm()');
  assert.equal(app.getState().txs.filter(t => t.type === 'refund').length, 1);
  assert.match(app.elements.get('toast').textContent, /累计退款超过原支出/);

  // saveTx blocks changing type away from expense when linked refund exists
  app.run("openTx('e_usd'); form.type='income'; saveTx();");
  assert.equal(app.run("txById('e_usd').type"), 'expense');
  assert.match(app.elements.get('toast').textContent, /有关联退款/);

  // saveTx for type==='save' in USD on CNY-only account skips resolveSettle dialog & preserves balance
  app.elements.get('dialog').classList.add('hidden');
  app.run("openTx(null); form.type='save'; form.account='纯人民币卡'; form.currency='USD'; formExpr='25'; form.goalId=S.goals[0].id; saveTx();");
  assert.equal(app.elements.get('dialog').classList.contains('hidden'), true);
  assert.equal(app.run("acctBal(acctByName('纯人民币卡'), 'CNY')"), 1000);
  assert.equal(app.getState().goals[0].allocations.length, 1);
  assert.equal(app.getState().goals[0].allocations[0].amount, 25);
});

// ---------- P1-8: Subscriptions Matching, Early Yearly Pay, Reminder Cancel ----------
test('P1-8: subscription matching avoids generic substring false positives, cancels stale reminders, and advances early yearly payment', () => {
  const app = createApp();
  app.run(`
    S.txs.push(
      {
        id: 't_openai', origId: '', date: '2026-12-01 10:00', type: 'expense', amount: 140,
        currency: 'CNY', rate: 1, settleCurrency: 'CNY', settleAmount: 140,
        toCurrency: 'CNY', toAmount: 140, toSettleCurrency: 'CNY', toSettleAmount: 140,
        cat1: '学习成长', cat2: '软件工具', account: '银行账户', toAccount: '',
        remark: 'OpenAI API 充值', merchant: 'OpenAI', tags: [], reimburse: 'none', refundOf: '', noMatch: false
      },
      {
        id: 't_mail', origId: '', date: '2026-12-02 10:00', type: 'expense', amount: 20,
        currency: 'CNY', rate: 1, settleCurrency: 'CNY', settleAmount: 20,
        toCurrency: 'CNY', toAmount: 20, toSettleCurrency: 'CNY', toSettleAmount: 20,
        cat1: '休闲娱乐', cat2: '会员订阅', account: '银行账户', toAccount: '',
        remark: 'iCloud Mail', merchant: 'Apple', tags: [], reimburse: 'none', refundOf: '', noMatch: false
      }
    );
  `);

  // Creating sub named 'AI' must NOT tag 'OpenAI' or 'iCloud Mail'
  app.run("openSubForm(null, { name: 'AI', amount: 20, account: '银行账户', period: 'month', day: 28, autoCharge: false }); saveSubForm();");
  assert.deepEqual(Array.from(app.run("txById('t_openai').tags")), []);
  assert.deepEqual(Array.from(app.run("txById('t_mail').tags")), []);

  const scheduledFirst = app.scheduledReminders.length;
  assert.ok(scheduledFirst > 0, 'expected reminders to be scheduled');
  const savedIds = app.getState().scheduledReminderIds.slice();
  assert.ok(savedIds.length > 0);

  // Deleting sub must cancel previously scheduled reminder IDs
  const aiSubId = app.getState().subs[0].id;
  app.run(`openSubForm('${aiSubId}'); deleteSub(); dlgConfirm();`);
  for (const rid of savedIds) {
    assert.ok(app.cancelledReminders.includes(rid), `expected reminder ${rid} to be cancelled`);
  }

  // Early payment of yearly sub due Jan 2 (simulated on 2026-12-28)
  app.run(`
    todayStr = function(){ return '2026-12-28'; };
    S.subs.push({
      id: 'sub_yr', name: 'CloudDrive', amount: 100, currency: 'CNY',
      period: 'year', month: 1, day: 2, account: '银行账户',
      cat1: '休闲娱乐', cat2: '会员订阅', tags: [], remark: '',
      active: true, autoCharge: false, remindDays: 3, generatedPeriods: ['2026'], autoSince: '2026-01-01'
    });
  `);
  assert.equal(app.run("subNextDue(S.subs[0]).date"), '2027-01-02');
  app.run("subQuickRecord('sub_yr'); dlgConfirm();");
  const yrTx = app.getState().txs.find(t => t.subId === 'sub_yr');
  assert.ok(yrTx);
  assert.equal(yrTx.subPeriod, '2027');
  assert.equal(app.run("subNextDue(S.subs[0]).date"), '2028-01-02');
});

// ---------- P1-9: CSV Formula Safety, Dedup, Validation, goalId & Balance Consistency ----------
test('P1-9: CSV export neutralizes formulas and keeps goalId; import validates headers, deduplicates internally, and honors balanceApplied', () => {
  const app = createApp();
  // Missing '金额' header throws clear error
  assert.throws(() => app.run("parseImportCSV('foo,bar,baz,qux\\n1,2,3,4')"), /缺少「金额」列/);

  // Formula neutralization on exportCSV
  assert.equal(app.run("csvCell('=SUM(A1:A2)')"), "'=SUM(A1:A2)");
  assert.equal(app.run("csvCell('+1+1')"), "'+1+1");
  assert.equal(app.run("csvCell('-10.5')"), '-10.5');
  assert.equal(app.run("csvCell('-abc')"), "'-abc");

  // Round-trip exportCSV preserves goalId
  app.run(`
    S.txs.push({
      id: 'sv1', origId: '', date: '2026-12-10 08:00', type: 'save', amount: 500,
      currency: 'CNY', rate: 1, settleCurrency: 'CNY', settleAmount: 500,
      toCurrency: 'CNY', toAmount: 500, toSettleCurrency: 'CNY', toSettleAmount: 500,
      cat1: '攒钱目标', cat2: S.goals[0].name, account: '银行账户', toAccount: '',
      remark: '存钱', merchant: '', tags: [], reimburse: 'none', goalId: S.goals[0].id, refundOf: '', noMatch: false
    });
    exportCSV();
  `);
  assert.equal(app.savedFiles.length, 1);
  const exported = app.savedFiles[0].content;
  assert.match(exported, /目标id/);
  assert.match(exported, new RegExp(app.getState().goals[0].id));

  // Internal dedup & balanceApplied: false leaves balance intact on import and delete
  const csvWithDup = [
    'id,日期,类型,金额,币种,汇率,扣款币种,扣款金额,入账币种,入账金额,一级分类,二级分类,账户,转入账户,备注,商家,标签,报销状态,退款关联id,已退款金额,净支出,目标id',
    'dup_1,2026-12-11 12:00,支出,30,CNY,1,CNY,30,CNY,30,餐饮食品,正餐,银行账户,,测试1,,,,,0,30,',
    'dup_1,2026-12-11 12:00,支出,30,CNY,1,CNY,30,CNY,30,餐饮食品,正餐,银行账户,,测试重复,,,,,0,30,'
  ].join('\n');
  app.sandbox.__csv = csvWithDup;
  const parsed = app.run('parseImportCSV(__csv)');
  assert.equal(parsed.items.length, 1);
  assert.equal(parsed.skipped, 1);

  const startBal = app.run("acctBal(acctByName('银行账户'), 'CNY')");
  app.run('commitImportCSV(parseImportCSV(__csv), false)');
  assert.equal(app.run("acctBal(acctByName('银行账户'), 'CNY')"), startBal);
  const imported = app.getState().txs.find(t => t.origId === 'dup_1');
  assert.equal(imported.balanceApplied, false);
  // Deleting an imported-without-balance row must NOT mutate balance
  app.run(`deleteTxById('${imported.id}'); dlgConfirm();`);
  assert.equal(app.run("acctBal(acctByName('银行账户'), 'CNY')"), startBal);

  // Importing WITH balance update mutates balance and rolls back on delete
  app.run('commitImportCSV(parseImportCSV(__csv), true)');
  assert.equal(app.run("acctBal(acctByName('银行账户'), 'CNY')"), startBal - 30);
  const imported2 = app.getState().txs.find(t => t.origId === 'dup_1');
  app.run(`deleteTxById('${imported2.id}'); dlgConfirm();`);
  assert.equal(app.run("acctBal(acctByName('银行账户'), 'CNY')"), startBal);
});

// ---------- P1-10: formManualCat, evalExpr, Category & Goal Consistency ----------
test('P1-10: formManualCat protects manual category, evalExpr rejects malformed inputs, and category/goal renames stay consistent', () => {
  const app = createApp();

  // formManualCat prevents onRemarkInput, saveTx, and delayed aiClassifyRemark from overwriting manual category
  let aiCb = null;
  app.run(`
    S.settings.ai = { baseUrl: 'https://example.com/v1', key: 'sk-test', model: 'm' };
    openTx(null);
    pickCat1('宠物', false);
  `);
  const fRem = makeElement('f-remark');
  fRem.value = '买奶茶';
  app.setElement('f-remark', fRem);
  app.run('formExpr = "20"; onRemarkInput(false);');
  app.timers.splice(0).forEach(fn => fn());
  assert.equal(app.run('form.cat1'), '宠物');

  app.run('aiChat = function(msgs, cb){ globalThis.__aiCb = cb; };');
  app.run("aiClassifyRemark(false, '买奶茶')");
  assert.equal(app.sandbox.__aiCb, undefined, 'aiClassifyRemark should abort when formManualCat is true');

  app.run('saveTx()');
  const savedTx = app.getState().txs[app.getState().txs.length - 1];
  assert.equal(savedTx.cat1, '宠物');

  // evalExpr strict checks
  assert.equal(app.run("evalExpr('12+3.5*2')"), 19);
  assert.equal(app.run("evalExpr('(10+5)/3')"), 5);
  assert.ok(Number.isNaN(app.run("evalExpr('1.2.3')")));
  assert.ok(Number.isNaN(app.run("evalExpr('(10+5')")));
  assert.ok(Number.isNaN(app.run("evalExpr('.')")));
  assert.ok(Number.isNaN(app.run("evalExpr('10/0')")));

  // Income category rename must NOT touch expense refund with same cat1 name;
  // expense sub rename updates S.rules & S.subs; goal rename updates save tx cat2
  app.run(`
    S.cats.inc.push({ name: '同名分类', icon: '💰', subs: [] });
    S.budgets['同名分类'] = 999;
    S.subs.push({
      id: 's_cat', name: 'SubX', amount: 10, currency: 'CNY', period: 'month', day: 1,
      account: '银行账户', cat1: '餐饮食品', cat2: '外卖', tags: [], active: true, autoCharge: false, generatedPeriods: []
    });
    S.rules['黄焖鸡'] = ['餐饮食品', '外卖'];
    S.txs.push({
      id: 'ref_same', origId: '', date: '2026-12-01 09:00', type: 'refund', amount: 5,
      currency: 'CNY', rate: 1, settleCurrency: 'CNY', settleAmount: 5,
      toCurrency: 'CNY', toAmount: 5, toSettleCurrency: 'CNY', toSettleAmount: 5,
      cat1: '同名分类', cat2: '', account: '银行账户', toAccount: '',
      remark: '退款', merchant: '', tags: [], reimburse: 'none', refundOf: '', noMatch: false
    });
  `);
  const incIdx = app.getState().cats.inc.findIndex(c => c.name === '同名分类');
  app.run(`openCatEdit('income', ${incIdx}, -1)`);
  const ceName = makeElement('ce-name');
  ceName.value = '同名新收入';
  app.setElement('ce-name', ceName);
  app.run('saveCatEdit()');
  assert.equal(app.run("txById('ref_same').cat1"), '同名分类');
  assert.equal(app.getState().budgets['同名分类'], 999);

  // Rename 2nd-level expense category 餐饮食品 -> 外卖 => 闪送
  const expIdx = app.getState().cats.exp.findIndex(c => c.name === '餐饮食品');
  const subIdx = app.getState().cats.exp[expIdx].subs.indexOf('外卖');
  app.run(`openCatEdit('expense', ${expIdx}, ${subIdx})`);
  ceName.value = '闪送';
  app.run('saveCatEdit()');
  assert.deepEqual(Array.from(app.getState().rules['黄焖鸡']), ['餐饮食品', '闪送']);
  assert.equal(app.getState().subs.find(s => s.id === 's_cat').cat2, '闪送');

  // Rename goal syncs save tx cat2
  const gid = app.getState().goals[0].id;
  app.run(`
    S.txs.push({
      id: 'save_g1', origId: '', date: '2026-12-05 09:00', type: 'save', amount: 100,
      currency: 'CNY', rate: 1, settleCurrency: 'CNY', settleAmount: 100,
      toCurrency: 'CNY', toAmount: 100, toSettleCurrency: 'CNY', toSettleAmount: 100,
      cat1: '攒钱目标', cat2: S.goals[0].name, account: '银行账户', toAccount: '',
      remark: '', merchant: '', tags: [], reimburse: 'none', goalId: '${gid}', refundOf: '', noMatch: false
    });
    openGoalEdit('${gid}');
  `);
  const gfName = makeElement('gf-name'); gfName.value = '买房首付';
  const gfTarget = makeElement('gf-target'); gfTarget.value = '200000';
  app.setElement('gf-name', gfName);
  app.setElement('gf-target', gfTarget);
  app.run('saveGoalForm()');
  assert.equal(app.run("txById('save_g1').cat2"), '买房首付');
});

// ---------- 1.3.3续: 上传自定义图标 ----------
test('uploaded icon: validIconImg, render priority, migrate sanitize, export roundtrip', () => {
  const app = createApp();
  const img = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8Xw8AAwMCAO+ip1sAAAAASUVORK5CYII=';
  assert.equal(app.run(`validIconImg(${JSON.stringify(img)})`), true);
  assert.equal(app.run(`validIconImg('data:text/html;base64,PHNjcmlwdD4=')`), false);
  assert.equal(app.run(`validIconImg('https://example.com/x.png')`), false);
  assert.equal(app.run(`validIconImg('data:image/png;base64,' + 'A'.repeat(300000))`), false);
  const html = app.run(`acctIconHtml({name:'测试',type:'储蓄账户',badge:'wechat',iconImg:${JSON.stringify(img)}})`);
  assert.match(html, /acct-img/);
  assert.match(html, /<img src="data:image\/png;base64,/);
  // migrate: 非法 iconImg 被清掉，合法保留
  app.run(`S.accounts[0].iconImg = ${JSON.stringify(img)}; S.accounts[1].iconImg = 'javascript:alert(1)'; S = migrate(S);`);
  assert.equal(app.getState().accounts[0].iconImg, img);
  assert.equal(app.getState().accounts[1].iconImg, '');
  // 导出 JSON 含自定义图标，导入 migrate 可恢复
  app.run('exportJSON()');
  const saved = app.savedFiles[app.savedFiles.length - 1];
  assert.ok(saved && saved.content.includes('data:image/png;base64,'), 'export should contain iconImg');
  const restored = JSON.parse(saved.content);
  assert.equal(restored.accounts[0].iconImg, img);
  // 选择面板有上传入口，移除后回内置
  app.run('openAccount(S.accounts[0].id)');
  assert.match(app.elements.get('sheet').innerHTML, /上传图片/);
  assert.match(app.elements.get('sheet').innerHTML, /移除，改用内置图标/);
  app.run('removeAcctIconImg(true)');
  assert.equal(app.run('acctForm.iconImg'), '');
});

// ---------- 1.3.3续: 攒一笔账户标注 ----------
test('goal marks: percent of balance, segmented thin bar, over-balance cap, delete rollback', () => {
  const app = createApp();
  app.run(`
    var a = S.accounts.filter(x => x.name === '银行账户')[0];
    a.balances = {CNY: 10000}; a.balance = 10000; a.currency = 'CNY';
    S.goals = [
      {id:'g1',name:'买车目标',target:130000,icon:'🚗',color:'#f59a1d',allocations:[{account:'银行账户',amount:3200,currency:'CNY',txId:'sv1'}]},
      {id:'g2',name:'旅行',target:20000,icon:'✈️',color:'#5b8def',allocations:[{account:'银行账户',amount:800,currency:'CNY',txId:'sv2'}]}
    ];
  `);
  const html = app.run("goalMarksHtml(S.accounts.filter(x=>x.name==='银行账户')[0])");
  assert.match(html, /买车目标 ¥3,200\.00 · 占 32%/);
  assert.match(html, /旅行 ¥800\.00 · 占 8%/);
  assert.match(html, /goal-mark-bar/);
  assert.match(html, /width:32\.00%/);
  // 无标记账户不显示
  assert.equal(app.run("goalMarksHtml(S.accounts.filter(x=>x.name==='微信账户')[0])"), '');
  // 超余额：条封顶 100%，文字标注超余额
  app.run("S.goals[0].allocations[0].amount = 12800;");
  const over = app.run("goalMarksHtml(S.accounts.filter(x=>x.name==='银行账户')[0])");
  assert.match(over, /占 128%（超余额）/);
  assert.match(over, /width:100\.00%/);
  // 攒一笔流水删除回滚标注（syncSaveAllocation dir=-1）
  app.run(`
    S.goals[0].allocations[0].amount = 3200;
    syncSaveAllocation({type:'save',id:'sv1',goalId:'g1',account:'银行账户',amount:3200,currency:'CNY'}, -1);
  `);
  const after = app.run("goalMarksHtml(S.accounts.filter(x=>x.name==='银行账户')[0])");
  assert.doesNotMatch(after, /买车目标/);
  assert.match(after, /旅行/);
  // 资产页账户行带标注
  app.run("go('assets')");
  assert.match(app.elements.get('app').innerHTML, /goal-marks/);
});

// ---------- 1.3.3续: 资产页右上角入口 ----------
test('assets topbar: fx and archived icon buttons, no fx card / archived module in body', () => {
  const app = createApp();
  app.run("go('assets')");
  const html = app.elements.get('app').innerHTML;
  assert.match(html, /topbar-actions/);
  assert.match(html, /aria-label="实时汇率" onclick="go\('fx'\)"/);
  assert.match(html, /aria-label="归档\/隐藏账户" onclick="go\('archived'\)"/);
  assert.doesNotMatch(html, /<h3>💱 实时汇率/);
  assert.doesNotMatch(html, /mod-card[^>]*go\('archived'\)/);
  // 汇率页可打开且含汇率卡
  app.run("go('fx')");
  assert.match(app.elements.get('app').innerHTML, /实时汇率/);
  assert.match(app.elements.get('app').innerHTML, /手动改汇率/);
  // 归档页可打开
  app.run("go('archived')");
  assert.match(app.elements.get('app').innerHTML, /归档 \/ 隐藏账户/);
});
