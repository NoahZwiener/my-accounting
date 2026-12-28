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
  assert.match(goalHtml, /onclick="openGoalDetail\(this\.dataset\.id\)"/);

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
  assert.match(budHtml, /class="bud-input num-input"/);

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
  assert.match(rHtml, /↩️ 退款.*\$10\.00 USD/);
  assert.match(rHtml, /净 \$90\.00 USD/);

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
  app.run(`S.goals=[{id:'g_car',name:'买车',target:130000,deadline:'2027-06-21',icon:'🚗',color:'#f59a1d',allocations:[]}];`);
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
  app.run(`S.goals=[{id:'g_car',name:'买车',target:130000,deadline:'2027-06-21',icon:'🚗',color:'#f59a1d',allocations:[]}];`);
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
  app.run(`S.goals=[{id:'g_car',name:'买车',target:130000,deadline:'2027-06-21',icon:'🚗',color:'#f59a1d',allocations:[]}];`);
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
  assert.match(app.elements.get('sheet').innerHTML, /移除上传图标/);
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
  assert.match(html, /买车目标 ¥3,200\.00 · 32%/);
  assert.match(html, /旅行 ¥800\.00 · 8%/);
  assert.match(html, /goal-mark-bar/);
  assert.match(html, /width:32\.00%/);
  // 无标记账户不显示
  assert.equal(app.run("goalMarksHtml(S.accounts.filter(x=>x.name==='微信账户')[0])"), '');
  // 超余额：条封顶 100%，文字标注超余额
  app.run("S.goals[0].allocations[0].amount = 12800;");
  const over = app.run("goalMarksHtml(S.accounts.filter(x=>x.name==='银行账户')[0])");
  assert.match(over, /128%/);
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
  assert.match(app.elements.get('app').innerHTML, /editManualRate/);
  // 归档页可打开
  app.run("go('archived')");
  assert.match(app.elements.get('app').innerHTML, /归档 \/ 隐藏/);
});

// ---------- 用户图标包 + 主页订阅/目标 ----------
test('user icon pack: 71 badges mapped, new badges, removed hidden with fallback', () => {
  const app = createApp();
  assert.equal(app.run('Object.keys(USER_PACK_BADGES).length'), 71);
  // 新增徽章在清单且可渲染、自动匹配
  for (const [id, label] of [['googlepay','Google Pay'],['huaqibank','花旗银行'],['rcc','农村信用社'],['zabank','众安银行'],['zhadabank','渣打银行'],['transit','交通卡']]) {
    assert.equal(app.run(`badgeById('${id}').label`), label);
    assert.match(app.run(`badgeArt(badgeById('${id}'))`), /^<svg /);
  }
  assert.equal(app.run("badgeForName('花旗银行信用卡')"), 'huaqibank');
  assert.equal(app.run("badgeForName('众安银行')"), 'zabank');
  assert.equal(app.run("badgeForName('渣打银行')"), 'zhadabank');
  assert.equal(app.run("badgeForName('Google Pay')"), 'googlepay');
  assert.equal(app.run("badgeForName('农村信用社')"), 'rcc');
  // 面板: 新徽章出现, 被删 5 个不出现; 六列网格
  app.run("acctForm={badge:'',color:'#f59a1d'}; badgeQuery='';");
  const grid = app.run('badgeGridHtml(true)');
  assert.match(grid, /badge-grid6/);
  for (const label of ['Google Pay','花旗银行','农村信用社','众安银行','渣打银行','交通卡']) assert.ok(grid.includes(label), label);
  for (const label of ['饿了么','小金罐','信用卡','公交卡','境外账户']) assert.ok(!grid.includes('>'+label+'<'), label+' should be removed from panel');
  // 被删徽章已选账户仍可渲染兜底
  for (const id of ['eleme','xiaojinguan','credit','buscard','overseas']) {
    assert.equal(app.run(`badgeById('${id}').hidden`), true);
    assert.match(app.run(`acctIconHtml({name:'x',type:'储蓄账户',badge:'${id}'})`), /<svg /);
  }
  // 全部面板徽章 SVG 互不相同且无脚本/外链
  const svgs = app.run("ACCT_BADGES.filter(b=>!b.hidden).map(b=>badgeArt(b))");
  assert.equal(new Set(svgs).size, svgs.length);
  for (const svg of svgs) { assert.doesNotMatch(svg, /<script|on\w+=|href="http/); }
});

test('home: subscription module only within 7 days; goal card single, arrow management', () => {
  const app = createApp();
  app.run(`S.goals=[{id:'g_car',name:'买车',target:130000,deadline:'2027-06-21',icon:'🚗',color:'#f59a1d',allocations:[]}];`);
  // 无订阅 / 7 天内无到期: 主页整块隐藏省空间
  app.run("S.subs=[]; go('home');");
  let html = app.elements.get('app').innerHTML;
  assert.doesNotMatch(html, /home-subs/);
  app.run(`(function(){var d=new Date(),now=new Date();d.setDate(d.getDate()+20);var gen=(d.getMonth()!==now.getMonth())?[now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')]:[];S.subs=[{id:'s_far',name:'Spotify',amount:15,currency:'CNY',period:'month',day:d.getDate(),account:'微信账户',active:true,autoCharge:true,generatedPeriods:gen,autoSince:'2020-01-01',icon:''}];})(); go('home');`);
  html = app.elements.get('app').innerHTML;
  assert.doesNotMatch(html, /home-subs/);
  // 目标卡点击进单个目标详情, 只有右上角箭头进目标管理(全部)
  const homeCard = app.run('goalCard(S.goals[0],true)');
  assert.match(homeCard, /onclick="openGoalDetail\(this\.dataset\.id\)"/);
  assert.doesNotMatch(homeCard, /openGoalEdit/);
  html = app.elements.get('app').innerHTML;
  assert.match(html, /goal-card[^>]*onclick="openGoalDetail\(this\.dataset\.id\)"/);
  assert.match(html, /onclick="go\('goals'\)" aria-label="目标管理"/, 'arrow to management');
  app.run("go('goals');");
  html = app.elements.get('app').innerHTML;
  assert.match(html, /goalMenu/, 'goal dots menu');
  assert.match(html, /goal-card[^>]*onclick="openGoalDetail\(this\.dataset\.id\)"/);
  assert.match(html, /攒一笔/);
  // 管理页攒一笔入口打开 save 表单
  app.run('openSaveRecord();');
  assert.equal(app.run('form.type'), 'save');
  assert.match(app.elements.get('sheet').innerHTML, /攒一笔/);
});

// ---------- 本轮: 主页订阅7天/折叠 + 目标压缩 + 导航/订阅图标 + 多币种 + 无红点 ----------
test('home subs: due<=7 sorted, max 3, fold expands; goal-home compact', () => {
  const app = createApp();
  app.run(`
    function mkSub(id,name,inDays,extra){
      var d=new Date(); d.setDate(d.getDate()+inDays);
      var now=new Date();
      var gen=(d.getMonth()!==now.getMonth()||d.getFullYear()!==now.getFullYear())
        ? [now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')] : [];
      var s={id:id,name:name,amount:10,currency:'CNY',period:'month',day:d.getDate(),
        account:'微信账户',active:true,autoCharge:true,generatedPeriods:gen,autoSince:'2020-01-01',icon:''};
      if(extra)for(var k in extra)s[k]=extra[k];
      return s;
    }
    // 故意乱序: 5,1,3,6,7 天到期 + 20 天(不显示) + 停用(不显示)
    S.subs=[mkSub('a','宽带',5),mkSub('b','Spotify',1),mkSub('c','健身房',3),
            mkSub('d','iCloud',6),mkSub('e','88VIP',7),mkSub('f','房租',20),
            mkSub('g','停车费',2,{active:false})];
    S.goals=[{id:'g_car',name:'买车',target:130000,deadline:'2027-06-21',icon:'🚗',color:'#f59a1d',allocations:[]}];
    homeSubsExpanded=false; go('home');
  `);
  let html = app.elements.get('app').innerHTML;
  assert.match(html, /home-subs/);
  assert.match(html, /🔁 订阅/);
  // 排序: Spotify(1) < 健身房(3) < 宽带(5)，第 4/5 个折叠
  const seg = html.slice(html.indexOf('home-subs'), html.indexOf('🎯 目标'));
  assert.ok(seg.indexOf('Spotify') < seg.indexOf('健身房'), seg.slice(0,400));
  assert.ok(seg.indexOf('健身房') < seg.indexOf('宽带'));
  assert.ok(!seg.includes('iCloud'), '4th folded');
  assert.ok(!seg.includes('房租'), '>7 days hidden');
  assert.ok(!seg.includes('停车费'), 'inactive hidden');
  assert.match(html, /还有 2 个 ▾/);
  assert.match(html, /homeSubsExpanded=!homeSubsExpanded/);
  app.run('homeSubsExpanded=true; renderHome();');
  html = app.elements.get('app').innerHTML;
  assert.ok(html.slice(html.indexOf('home-subs'),html.indexOf('攒钱目标')).includes('iCloud'));
  assert.match(html, /收起/);
  // 目标主页卡压缩类 + 点击进单个目标
  assert.match(html, /goal-card goal-mini goal-home/);
  assert.match(html, /goal-home[^>]*onclick="openGoalDetail\(this\.dataset\.id\)"/);
});

test('nav icons + sub icons: pack2 replaces, auto match, manual pick, persist', () => {
  const app = createApp();
  // 导航栏 4 个 SVG 图标, 选中态 class
  app.run("go('home');");
  const nav = app.elements.get('tabbar').innerHTML;
  assert.equal((nav.match(/<svg /g) || []).length, 4);
  assert.match(nav, /class="on" onclick="go\('home'\)"/);
  for (const label of ['首页','日历','资产','我的']) assert.ok(nav.includes(label));
  assert.doesNotMatch(nav, /🏛️|📅|👛|👤/);
  // 账户图标 5 个已替换为包2
  for (const id of ['googlepay','ctcc','yuebao','xiaobao','lingqiantong']) {
    assert.equal(app.run(`badgeArt(badgeById('${id}'))===USER_PACK2_BADGES['${id}']`), true, id);
  }
  // 订阅图标 23 个, 无脚本/外链
  assert.equal(app.run('SUB_ICONS.length'), 23);
  const svgs = app.run('SUB_ICONS.map(x=>x.svg)');
  assert.equal(new Set(svgs).size, 23);
  for (const svg of svgs) assert.doesNotMatch(svg, /<script|on\w+=|href="http|<image/);
  // 自动匹配
  const cases = [['Spotify','spotify'],['88VIP','88vip'],['247健身卡','gym'],['iCloud+','icloud'],
    ['Apple Music','applemusic'],['ChatGPT Plus','chatgpt'],['哔哩哔哩大会员','bilibili'],
    ['京东PLUS','jdplus'],['盒马X会员','hema'],['宽带费','broadband'],['房租','rent'],
    ['VPN','vpn'],['网易云音乐','netease'],['未知会员','']];
  for (const [name, id] of cases) assert.equal(app.run(`subIconForName(${JSON.stringify(name)})`), id, name);
  // 手动选择优先于自动; 表单有图标行; 选择面板 23+自动
  app.run(`S.subs=[{id:'s1',name:'Spotify',amount:15,currency:'CNY',period:'month',day:1,account:'微信账户',active:true,autoCharge:true,generatedPeriods:[],autoSince:'2020-01-01',icon:'youtube'}];`);
  assert.equal(app.run('subIconId(S.subs[0])'), 'youtube');
  app.run("openSubForm('s1');");
  assert.match(app.elements.get('sheet').innerHTML, /更多设置/, 'advanced fields collapsed');
  assert.doesNotMatch(app.elements.get('sheet').innerHTML, /pickSubIcon/);
  app.run("subFormMore=true; drawSubForm(true);");
  assert.match(app.elements.get('sheet').innerHTML, /pickSubIcon\(true\)/);
  assert.match(app.elements.get('sheet').innerHTML, /YouTube/);
  app.run('pickSubIcon(true);');
  const picker = app.elements.get('sheet').innerHTML;
  assert.match(picker, /自动匹配/);
  assert.equal((picker.match(/badge-cell/g) || []).length, 24);
  // 保存/导出保留 icon; migrate 清理非法 icon
  app.run("subForm.icon='claude'; saveSubForm();");
  assert.equal(app.run('S.subs[0].icon'), 'claude');
  app.run('exportJSON()');
  const saved = app.savedFiles[app.savedFiles.length - 1];
  assert.equal(JSON.parse(saved.content).subs[0].icon, 'claude');
  app.run("S.subs[0].icon='bogus'; S=migrate(S);");
  assert.equal(app.run('S.subs[0].icon'), '');
  // 订阅管理列表显示图标
  app.run("S.subs[0].icon=''; go('subs');");
  assert.match(app.elements.get('app').innerHTML, /sub-ic/);
});

test('assets: multi-currency total black + gray breakdown; no archived red badge', () => {
  const app = createApp();
  app.run(`
    var a=S.accounts.filter(x=>x.name==='境外账户')[0];
    a.hidden=false; a.archived=false; a.currency='USD';
    a.balances={USD:100,HKD:780}; a.balance=100;
    S.fx.rates={USD:7.2,HKD:0.92}; S.fx.manual={};
    var w=S.accounts.filter(x=>x.name==='微信账户')[0]; w.balances={CNY:7.83}; w.balance=7.83;
    go('assets');
  `);
  const html = app.elements.get('app').innerHTML;
  // 总计 100*7.2+780*0.92=1437.60 黑色主金额
  assert.match(html, /color:#1c1c1e">¥1,437\.60 CNY/);
  assert.match(html, /color:#8e8e93[^>]*>USD \$100\.00</);
  assert.match(html, /color:#8e8e93[^>]*>HKD HK\$780\.00</);
  // 归档入口无红点角标
  assert.doesNotMatch(html, /icon-badge/);
  assert.match(html, /aria-label="归档\/隐藏账户"/);
  // 单币种保持原样
  const row = app.run("acctRow(S.accounts.filter(x=>x.name==='微信账户')[0],'openAcctDetail')");
  assert.match(row, /¥7\.83 CNY/);
  assert.doesNotMatch(row, /color:#8e8e93/);
  // 汇率缺失兜底
  app.run("S.accounts.filter(x=>x.name==='境外账户')[0].balances={USD:100,XXX:50};");
  const row2 = app.run("acctRow(S.accounts.filter(x=>x.name==='境外账户')[0],'openAcctDetail')");
  assert.match(row2, /XXX 汇率缺失/);
});

// ---------- 本轮: 木木 MUMU xlsx 导入 ----------
test('mumu import: sheet mapping, categories, refund/adjust/loan, dedupe', () => {
  const app = createApp();
  app.run('S.txs=[];');
  const parsed = app.run(`parseMumuSheets({
    '收支':[
      ['MUMU_IMPORT_EXPORT','2','roundTrip','{}'],
      ['时间','类型','金额','账本','一级分类','二级分类','账户','优惠','备注','标签','成员分摊','付款/收款人','联系人','商家','记录类型','导入标识'],
      ['billTime','income','amount','bookName','category1','category2','cashName','discount','remark','tagNames','memberShares','payerName','contactName','merchantName','__kind','__key'],
      ['2026-01-01 12:00:00','支出','-35','日常生活','餐饮','午餐','微信账户',null,'午餐',null,null,null,null,null,'bill','DS:bill:1'],
      ['2026-01-02 12:00:00','支出','-200','日常生活','购物','淘宝','支付宝',null,'宝宝的礼物',null,null,null,null,null,'bill','DS:bill:2'],
      ['2026-01-03 12:00:00','收入','24900','日常生活','工资',null,'银行账户',null,'工资',null,null,null,null,null,'bill','DS:bill:3'],
      ['2026-01-04 12:00:00','退款','35','日常生活','餐饮','午餐','微信账户',null,'午餐退款',null,null,null,null,null,'bill','DS:bill:4'],
      ['2026-01-05 12:00:00','收入','0.55','日常生活','其他',null,'余额宝',null,'账户余额变更',null,null,null,null,null,'bill','DS:bill:5'],
      ['2026-01-06 12:00:00','支出','-500','日常生活','旅行','酒店住宿','银行账户',null,'酒店',null,null,null,null,null,'bill','DS:bill:6']
    ],
    '转账':[
      ['MUMU_IMPORT_EXPORT','2','roundTrip','{}'],
      ['时间','类型','金额','账本','转出账户','转入账户','备注','标签','记录类型','导入标识'],
      ['billTime','income','amount','bookName','cashName','toCashName','remark','tagNames','__kind','__key'],
      ['2026-01-07 12:00:00','转账','100','日常生活','微信账户','支付宝','',null,'bill','DS:bill:7']
    ],
    '借款':[
      ['MUMU_IMPORT_EXPORT','2','roundTrip','{}'],
      ['时间','类型','金额','账本','联系人','账户','到期时间','备注','记录类型','导入标识'],
      ['billTime','income','amount','bookName','contactName','cashName','backDate','remark','__kind','__key'],
      ['2026-01-08 12:00:00','借入流水','1000','日常生活',null,'银行账户',null,'', 'bill','DS:bill:8'],
      ['2026-01-08 12:00:00','借入','1000','日常生活',null,'银行账户',null,'', 'loan','DS:loan:1']
    ]
  })`);
  assert.equal(parsed.items.length, 8);
  assert.deepEqual({ ...parsed.counts }, { expense: 3, income: 1, refund: 1, adjust: 1, transfer: 1, loan: 1 });
  const byOrig = Object.fromEntries(parsed.items.map(t => [t.origId, t]));
  assert.equal(byOrig['1'].cat1, '餐饮食品');
  assert.equal(byOrig['2'].cat1, '人情社交'); assert.equal(byOrig['2'].cat2, '伴侣');
  assert.equal(byOrig['3'].cat1, '工资薪金');
  assert.equal(byOrig['4'].type, 'refund');
  assert.equal(byOrig['5'].type, 'adjust'); assert.equal(byOrig['5'].adjustSign, 1);
  assert.deepEqual([...byOrig['6'].tags], ['旅行']); assert.equal(byOrig['6'].cat2, '住宿酒店');
  assert.equal(byOrig['7'].toAccount, '支付宝');
  assert.equal(byOrig['8'].cat2, '借入流水');
  // 提交后重复导入全部跳过; 缺失账户自动创建
  app.run(`window.__p=${JSON.stringify({ items: [], pendingLinks: [], skipped: 0 })};`);
  const res = app.run(`(function(){
    var sheets={'收支':[['MUMU_IMPORT_EXPORT'],[],[],
      ['2026-02-01 12:00:00','支出','-10','日常生活','餐饮','午餐','新账户X',null,'午餐',null,null,null,null,null,'bill','DS:bill:99']]};
    var p=parseMumuSheets(sheets);
    commitImportCSV(p,true);
    var p2=parseMumuSheets(sheets);
    return {created:!!acctByName('新账户X'),bal:acctBal(acctByName('新账户X'),'CNY'),again:p2.items.length,skipped:p2.skipped};
  })()`);
  assert.equal(res.created, true);
  assert.equal(res.bal, -10);
  assert.equal(res.again, 0); assert.equal(res.skipped, 1);
  // 非 MUMU 格式报错
  assert.throws(() => app.run("parseMumuSheets({'收支':[['nope']]})"), /MUMU/);
});

// ---------- 铁拳账本改名 + 推荐更新检测 ----------
test('rename: 铁拳账本 everywhere, package/version constants in sync', () => {
  const app = createApp();
  assert.equal(app.run('APP_NAME'), '铁拳账本');
  // 主页标题
  const home = app.elements.get('app').innerHTML;
  assert.match(home, /铁拳账本/);
  assert.doesNotMatch(home, /账房先生/);
  // 我的页脚注 + 设置页（当前版本/自动检查/检查更新）
  app.run("go('mine')");
  assert.match(app.elements.get('app').innerHTML, /铁拳账本 1\.3\.6/);
  app.run('openSettings()');
  const sheet = app.elements.get('sheet').innerHTML;
  assert.match(sheet, /当前版本/);
  assert.match(sheet, /铁拳账本 1\.3\.6/);
  assert.match(sheet, /自动检查推荐更新/);
  assert.match(sheet, /checkForUpdate\(true\)/);
  assert.equal(app.getState().settings.autoCheckUpdate, true);
  // 导出文件名
  app.run('exportJSON()');
  assert.match(app.savedFiles[app.savedFiles.length - 1].name, /^铁拳账本-备份-\d{4}-\d{2}-\d{2}\.json$/);
  app.run('exportCSV()');
  assert.match(app.savedFiles[app.savedFiles.length - 1].name, /^铁拳账本-账单-\d{4}-\d{2}-\d{2}\.csv$/);
  // 原生侧与工程文件
  const read = p => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
  const manifest = read('project/AndroidManifest.xml');
  assert.match(manifest, /android:label="铁拳账本"/);
  assert.match(manifest, /package="com\.noah\.tiequanzhangben"/);
  assert.equal(Number(manifest.match(/android:versionCode="(\d+)"/)[1]), app.run('APP_VERSION_CODE'));
  assert.equal(manifest.match(/android:versionName="([^"]+)"/)[1], app.run('APP_VERSION_NAME'));
  assert.match(read('project/res/values/strings.xml'), />铁拳账本</);
  assert.match(read('project/assets/index.html'), /<title>铁拳账本<\/title>/);
  for (const f of ['project/src/com/noah/tiequanzhangben/NotifyReceiver.java',
                   'project/src/com/noah/tiequanzhangben/ReminderStore.java']) {
    assert.match(read(f), /铁拳账本/);
    assert.doesNotMatch(read(f), /账房先生/);
  }
  assert.match(read('project/src/com/noah/tiequanzhangben/MainActivity.java'), /public void openUrl/);
  assert.match(read('preview.py'), /铁拳账本-预览\.html/);
  assert.match(read('build.sh'), /铁拳账本v1\.3\.6\.apk/);
  // 预置清单：推荐版本不高于当前已交付版，不会误弹；含静默迭代规则
  const upd = JSON.parse(read('update.json'));
  assert.ok(upd.versionCode <= app.run('APP_VERSION_CODE'));
  assert.match(upd._rule, /静默迭代/);
  assert.match(read('README.md'), /默认静默迭代/);
});

test('update check: decision, dismiss 24h, manual bypass, fetch fail silent', async () => {
  const app = createApp();
  const now = Date.now();
  const dec = (m, cur, dis, manual) =>
    app.run(`updateDecision(${JSON.stringify(m)},${cur},${JSON.stringify(dis)},${now},${manual})`);
  assert.equal(dec({ versionCode: 10 }, 9, null, false).action, 'show');
  assert.equal(dec({ versionCode: 9 }, 9, null, false).reason, 'up-to-date');
  assert.equal(dec({ versionCode: 8 }, 9, null, true).reason, 'up-to-date');
  assert.equal(dec(null, 9, null, false).reason, 'invalid');
  assert.equal(dec({ versionCode: '10' }, 9, null, false).reason, 'invalid');
  // 同版本关闭后 24 小时内自动不再弹，过期或手动则弹
  assert.equal(dec({ versionCode: 10 }, 9, { code: 10, at: now - 3600e3 }, false).reason, 'dismissed');
  assert.equal(dec({ versionCode: 10 }, 9, { code: 10, at: now - 25 * 3600e3 }, false).action, 'show');
  assert.equal(dec({ versionCode: 10 }, 9, { code: 10, at: now - 3600e3 }, true).action, 'show');
  assert.equal(dec({ versionCode: 11 }, 9, { code: 10, at: now - 3600e3 }, false).action, 'show');

  const manifest = { recommendedVersion: '1.3.7', versionCode: 13,
    notes: '修复若干问题', downloadUrl: 'https://example.com/app.apk' };
  // 有推荐版本 → 弹窗（版本号/说明/去更新/暂不更新）
  app.run(`handleUpdateManifest(${JSON.stringify(manifest)}, false)`);
  const dlg = app.elements.get('dialog');
  assert.equal(dlg.classList.contains('hidden'), false);
  assert.match(dlg.innerHTML, /发现推荐更新/);
  assert.match(dlg.innerHTML, /1\.3\.7/);
  assert.match(dlg.innerHTML, /修复若干问题/);
  assert.match(dlg.innerHTML, /去更新/);
  assert.match(dlg.innerHTML, /暂不更新/);
  // 暂不更新 → 记录关闭，自动检查不再弹，手动检查仍弹
  app.run('closeDialog()');
  assert.equal(JSON.parse(app.storage.get('myacct_v1_update')).code, 13);
  app.run(`handleUpdateManifest(${JSON.stringify(manifest)}, false)`);
  assert.equal(dlg.classList.contains('hidden'), true);
  app.run(`handleUpdateManifest(${JSON.stringify(manifest)}, true)`);
  assert.equal(dlg.classList.contains('hidden'), false);
  // 去更新 → 打开下载地址并记录关闭（不重复触发取消回调）
  app.run('window.__opened="";Android.openUrl=function(u){window.__opened=u;};');
  app.run('dlgConfirm()');
  assert.equal(app.run('window.__opened'), 'https://example.com/app.apk');
  assert.equal(dlg.classList.contains('hidden'), true);
  // 无推荐版本手动检查 → 已是最新提示
  app.run(`handleUpdateManifest({recommendedVersion:'1.3.4-demo',versionCode:10}, true)`);
  assert.match(app.elements.get('toast').textContent, /已是最新推荐版本/);

  // 网络失败：自动静默（无弹窗无提示），手动有失败提示
  const failApp = createApp({ fetch: url => String(url).includes('raw.githubusercontent')
    ? Promise.reject(new Error('offline'))
    : Promise.resolve({ ok: true, json: async () => ({ rates: {} }) }) });
  failApp.run('checkForUpdate(false)');
  await new Promise(r => setTimeout(r, 10));
  assert.equal(failApp.elements.get('dialog').classList.contains('hidden'), true);
  assert.equal(failApp.elements.get('toast').textContent, '');
  failApp.run('checkForUpdate(true)');
  await new Promise(r => setTimeout(r, 10));
  assert.match(failApp.elements.get('toast').textContent, /检查更新失败/);

  // 拉取成功且有推荐版本 → 自动弹窗；清单 URL 指向仓库 main 的 update.json
  let fetchedUrl = '';
  const okApp = createApp({ fetch: url => {
    if (String(url).includes('raw.githubusercontent')) {
      fetchedUrl = String(url);
      return Promise.resolve({ ok: true, json: async () => manifest });
    }
    return Promise.resolve({ ok: true, json: async () => ({ rates: {} }) });
  } });
  okApp.run('checkForUpdate(false)');
  await new Promise(r => setTimeout(r, 10));
  assert.match(fetchedUrl, /raw\.githubusercontent\.com\/NoahZwiener\/my-accounting\/main\/update\.json/);
  assert.equal(okApp.elements.get('dialog').classList.contains('hidden'), false);
  assert.match(okApp.elements.get('dialog').innerHTML, /发现推荐更新/);
});

// ---------- 1.3.4 新包名：干净全新安装 + 旧版 JSON 全量迁移 ----------
test('fresh install: empty seed, zero balances, no preset goal, import guidance on home', () => {
  const app = createApp();
  const S = app.getState();
  assert.equal(app.run('window.SEED_TXS.length'), 0);
  assert.equal(S.txs.length, 0);
  assert.equal(S.goals.length, 0);
  assert.equal(S.subs.length, 0);
  for (const a of S.accounts) {
    assert.equal(a.balance, 0, a.name);
    for (const c in a.balances) assert.equal(a.balances[c], 0, a.name + c);
    assert.equal(a.limit || 0, 0, a.name);
  }
  const home = app.elements.get('app').innerHTML;
  assert.match(home, /导入旧版数据/);
  assert.match(home, /go\('dataManage'\)/);
});

test('migration: old-version JSON export imports into new app without loss or duplication', () => {
  const img = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8Xw8AAwMCAO+ip1sAAAAASUVORK5CYII=';
  // 模拟旧版（1.3.3）账本状态
  const oldApp = createApp();
  oldApp.run(`
    S.accounts = [
      {id:'a_bank',name:'银行账户',type:'储蓄账户',currency:'CNY',rate:1,balance:10000,balances:{CNY:10000},limit:0,include:true,hidden:false,archived:false,icon:'🏦',color:'#e0492f',badge:'cmb',iconImg:${JSON.stringify(img)}},
      {id:'a_fx',name:'境外账户',type:'境外账户',currency:'USD',rate:7.2,balance:100,balances:{USD:100,HKD:780,CNY:50},limit:0,include:true,hidden:false,archived:false,icon:'🌏',color:'#5aa9e9',badge:'hsbc',iconImg:''},
      {id:'a_wx',name:'微信账户',type:'储蓄账户',currency:'CNY',rate:1,balance:66.6,balances:{CNY:66.6},limit:0,include:true,hidden:false,archived:false,icon:'📱',color:'#34c759',badge:'wechat',iconImg:''}
    ];
    S.cats.exp.push({name:'自定义支出',icon:'🧪',subs:['实验品']});
    S.goals = [{id:'g_car',name:'买车',target:130000,deadline:'2027-06-21',icon:'🚗',color:'#f59a1d',
      allocations:[{account:'银行账户',amount:3200,currency:'CNY',txId:'tx_save'}]}];
    S.subs = [{id:'sub_sp',name:'Spotify',amount:15,currency:'CNY',period:'month',day:5,account:'微信账户',
      cat1:'休闲娱乐',cat2:'会员订阅',remark:'',tags:['Spotify'],active:true,autoCharge:true,icon:'spotify',
      remindDays:null,generatedPeriods:['2026-12'],autoSince:'2026-12-01'}];
    function tx(o){return Object.assign({origId:'',merchant:'',tags:[],toAccount:'',reimburse:'none',refundOf:'',
      goalId:'',noMatch:false,currency:'CNY',rate:1,settleCurrency:'CNY',toCurrency:'CNY',toSettleCurrency:'CNY'},o);}
    S.txs = [
      tx({id:'tx_exp',date:'2026-12-01 10:00',type:'expense',amount:200,settleAmount:200,toAmount:200,toSettleAmount:200,cat1:'自定义支出',cat2:'实验品',account:'银行账户',remark:'买实验品'}),
      tx({id:'tx_ref',date:'2026-12-03 10:00',type:'refund',amount:50,settleAmount:50,toAmount:50,toSettleAmount:50,cat1:'自定义支出',cat2:'实验品',account:'银行账户',remark:'部分退款',refundOf:'tx_exp'}),
      tx({id:'tx_inc',date:'2026-12-05 10:00',type:'income',amount:24900,settleAmount:24900,toAmount:24900,toSettleAmount:24900,cat1:'工资薪金',cat2:'',account:'银行账户',remark:'工资'}),
      tx({id:'tx_tr',date:'2026-12-06 10:00',type:'transfer',amount:500,settleAmount:500,toAmount:500,toSettleAmount:500,cat1:'转账',cat2:'',account:'银行账户',toAccount:'微信账户',remark:'转入微信'}),
      tx({id:'tx_save',date:'2026-12-07 10:00',type:'save',amount:3200,settleAmount:3200,toAmount:3200,toSettleAmount:3200,cat1:'攒钱目标',cat2:'买车',account:'银行账户',remark:'攒一笔',goalId:'g_car'}),
      tx({id:'tx_fx',date:'2026-12-08 10:00',type:'expense',amount:10,currency:'USD',rate:7.2,settleCurrency:'USD',settleAmount:10,toCurrency:'USD',toAmount:10,toSettleCurrency:'USD',toSettleAmount:10,cat1:'购物消费',cat2:'数码电子',account:'境外账户',remark:'美元消费'})
    ];
    S.settings.ai.key = 'sk-test-secret';
    S.settings.ai.model = 'gpt-4o';
    S.settings.chartPalette = 'morandi';
    S.refundMatchV = 1;
    save();
  `);
  // 旧版导出 JSON：AI Key 必须被剥离，其余完整
  oldApp.run('exportJSON()');
  const exported = oldApp.savedFiles[oldApp.savedFiles.length - 1].content;
  assert.ok(!exported.includes('sk-test-secret'), 'export must strip AI key');
  const data = JSON.parse(exported);
  assert.equal(data.txs.length, 6);
  assert.equal(data.settings.ai.key, '');

  // 新 app 全新安装后导入（与 handleImport 的 JSON 分支一致：migrate 全量覆盖）
  const newApp = createApp();
  assert.equal(newApp.getState().txs.length, 0);
  newApp.sandbox.__imported = exported;
  newApp.run('S = migrate(JSON.parse(__imported)); save(); render();');
  const S = newApp.getState();
  assert.equal(S.txs.length, 6);
  assert.equal(new Set(S.txs.map(x => x.id)).size, 6, 'no duplicated tx ids');
  assert.equal(S.accounts.length, 3);
  const bank = S.accounts.find(a => a.name === '银行账户');
  assert.equal(bank.balances.CNY, 10000);
  assert.equal(bank.iconImg, img, 'custom icon preserved');
  const fx = S.accounts.find(a => a.name === '境外账户');
  assert.deepEqual({ ...fx.balances }, { USD: 100, HKD: 780, CNY: 50 });
  const ref = S.txs.find(x => x.id === 'tx_ref');
  assert.equal(ref.refundOf, 'tx_exp', 'refund stays linked as sub-entry');
  assert.equal(newApp.run("refundedOf(txById('tx_exp'))"), 50);
  assert.equal(newApp.run("netExp(txById('tx_exp'))"), 150);
  assert.equal(S.txs.find(x => x.id === 'tx_tr').toAccount, '微信账户');
  assert.equal(S.txs.find(x => x.id === 'tx_save').goalId, 'g_car');
  assert.equal(S.goals.length, 1);
  assert.equal(S.goals[0].allocations[0].amount, 3200);
  assert.equal(S.subs.length, 1);
  assert.equal(S.subs[0].icon, 'spotify');
  assert.ok(S.cats.exp.find(c => c.name === '自定义支出'), 'custom category preserved');
  assert.equal(S.settings.ai.key, '', 'AI key not migrated (stripped at export)');
  assert.equal(S.settings.ai.model, 'gpt-4o');
  // 金额合计无丢失
  const sum = S.txs.reduce((s, x) => s + x.amount, 0);
  assert.equal(Math.round(sum * 100) / 100, 200 + 50 + 24900 + 500 + 3200 + 10);
  // 重复导入同一 JSON：全量覆盖，条数不变、不翻倍
  newApp.run('S = migrate(JSON.parse(__imported)); save(); render();');
  assert.equal(newApp.getState().txs.length, 6);
  assert.equal(newApp.getState().accounts.length, 3);
  // 导入后主页不再显示导入引导
  assert.doesNotMatch(newApp.elements.get('app').innerHTML, /导入旧版数据/);
});

// ---------- 订阅历史账单: 别名/标签识别 + 疑似候选 + 手动关联管理 ----------
test('sub history: alias/tag recognition, candidates, manual link/unlink, stats, picker', () => {
  const app = createApp();
  app.run(`
    function mkTx(id,date,amount,remark,tags,account){
      return {id:id,origId:'',date:date,type:'expense',amount:amount,currency:'CNY',rate:1,
        settleCurrency:'CNY',settleAmount:amount,toCurrency:'CNY',toAmount:amount,
        toSettleCurrency:'CNY',toSettleAmount:amount,cat1:'休闲娱乐',cat2:'会员订阅',
        account:account||'银行账户',toAccount:'',remark:remark,merchant:'',tags:tags||[],
        reimburse:'none',refundOf:'',noMatch:false};
    }
    S.txs.push(
      mkTx('g1','2026-09-02 09:35',458,'健身卡',[]),
      mkTx('g2','2026-10-02 08:58',458,'健身卡',[]),
      mkTx('g3','2026-11-02 08:38',458,'247健身卡',['订阅','247']),
      mkTx('g4','2026-12-02 08:37',458,'247健身卡',[]),
      mkTx('g5','2026-08-12 18:56',295,'健身卡',[]),
      mkTx('g6','2026-12-05 10:00',15,'Spotify会员',['订阅'])
    );
  `);
  // 建订阅「247健身」别名 247: 备注含全名/别名、标签 247+订阅 的 2 笔被识别并打标签
  app.run("openSubForm(null,{name:'247健身',aliases:['247'],amount:458,account:'银行账户',period:'month',day:2,autoCharge:false,cat1:'休闲娱乐',cat2:'会员订阅'}); saveSubForm();");
  const subId = app.getState().subs[0].id;
  assert.deepEqual(Array.from(app.run('S.subs[0].aliases')), ['247']);
  assert.equal(app.run('subHistory(S.subs[0]).length'), 2, 'only Nov/Dec recognized');
  assert.equal(app.run("txSubMatchReason(txById('g3'),S.subs[0])"), 'tag');
  assert.equal(app.run("txSubMatchReason(txById('g4'),S.subs[0])"), 'tag', 'auto-tagged on save');
  app.run("S.txs.push(mkTx('g7','2026-07-02 09:00',458,'247月卡',[]));");
  assert.equal(app.run("txSubMatchReason(txById('g7'),S.subs[0])"), 'remark', 'alias in remark');
  app.run("S.txs=S.txs.filter(function(t){return t.id!=='g7';});");
  assert.ok(app.run("txById('g4').tags").includes('订阅'), 'save auto-tags recognized history');
  // 备注只有「健身卡」的 9/10 月: 不自动误认, 但同账户同金额同扣款日 -> 疑似候选; 295 的不入选
  assert.equal(app.run("txMatchesSub(txById('g1'),S.subs[0])"), false);
  const candIds = Array.from(app.run('subCandidates(S.subs[0]).map(function(c){return c.tx.id;})'));
  assert.deepEqual(candIds.sort(), ['g1', 'g2']);
  // 历史页: 统计 + 疑似提示 + 取消关联入口
  app.run(`openSubHistory('${subId}')`);
  let sheet = app.elements.get('sheet').innerHTML;
  assert.match(sheet, /2 次 · ¥916\.00/);
  assert.match(sheet, /疑似 2/); assert.match(sheet, /dismissSubCandidate/);
  assert.match(sheet, /aria-label="取消关联"/);
  assert.match(sheet, /subCardMenu/, 'history dots menu');
  // 添加历史账单: 疑似置顶, 搜索筛选, 多选批量关联
  app.run(`openSubLinkPicker('${subId}')`);
  sheet = app.elements.get('sheet').innerHTML;
  assert.match(sheet, /疑似/);
  assert.ok(sheet.indexOf('2026-10-02') < sheet.indexOf('2026-08-12'), 'candidates first');
  app.run("subLinkState.kw='健身卡';");
  const filtered = Array.from(app.run('subLinkCandidates().map(function(x){return x.tx.id;})'));
  assert.deepEqual(filtered.sort(), ['g1', 'g2', 'g5']);
  app.run("subLinkState.kw=''; subLinkState.min='400'; subLinkState.max='500';");
  assert.deepEqual(Array.from(app.run('subLinkCandidates().map(function(x){return x.tx.id;})')).sort(), ['g1', 'g2']);
  app.run("subLinkState.min=''; subLinkState.max=''; toggleSubLinkSel('g1'); toggleSubLinkSel('g2'); confirmSubLink();");
  assert.equal(app.run('subHistory(S.subs[0]).length'), 4, 'batch linked');
  assert.equal(app.run("txSubMatchReason(txById('g1'),S.subs[0])"), 'manual');
  assert.ok(app.run("txById('g1').tags").includes('247健身'));
  const st = app.run('subHistoryStats(S.subs[0])');
  assert.equal(st.count, 4);
  assert.equal(st.total, 1832);
  assert.equal(st.last, '2026-12-02');
  assert.equal(st.avgDays, 30.3);
  assert.equal(app.run('subCandidates(S.subs[0]).length'), 0);
  // 去重: 已手动关联且带标签的账单只计一次
  assert.equal(app.run("subHistory(S.subs[0]).filter(function(t){return t.id==='g1';}).length"), 1);
  // 取消关联: 标签规则不再误认 (subNoLink), 可再手动关联回来
  app.run(`unlinkSubTx('g3','${subId}')`);
  assert.equal(app.run('subHistory(S.subs[0]).length'), 3);
  assert.equal(app.run("txMatchesSub(txById('g3'),S.subs[0])"), false, 'unlinked stays unlinked despite 247 tag');
  app.run(`linkTxToSub('g3','${subId}'); save();`);
  assert.equal(app.run('subHistory(S.subs[0]).length'), 4);
  // 账单详情关联/取消订阅
  app.run("openTx('g6'); form.subId=S.subs[0].id; saveTx();");
  assert.equal(app.run("txById('g6').subId"), subId);
  assert.equal(app.run('subHistory(S.subs[0]).length'), 5);
  app.run("openTx('g6'); delete form.subId; saveTx();");
  assert.equal(app.run("txById('g6').subId"), undefined);
  assert.equal(app.run("txMatchesSub(txById('g6'),S.subs[0])"), false);
  assert.equal(app.run('subHistory(S.subs[0]).length'), 4);
  // migrate 给旧订阅补 aliases; 删除订阅解除关联不留悬空 subId
  app.run("delete S.subs[0].aliases; S=migrate(S);");
  assert.deepEqual(Array.from(app.run('S.subs[0].aliases')), []);
  app.run(`openSubForm('${subId}'); deleteSub(); dlgConfirm();`);
  assert.equal(app.getState().subs.length, 0);
  assert.equal(app.run("txById('g1').subId"), undefined);
});

test('running balance: reverse from current, transfer both sides, refund/adjust/loan/save, credit, multi-currency, toggle', () => {
  const app = createApp();
  app.run(`
    function mkAcct(name,type,balances,extra){
      var a={id:'a_'+name,name:name,type:type,currency:Object.keys(balances)[0],rate:1,
        balance:balances[Object.keys(balances)[0]],balances:balances,limit:0,include:true,
        hidden:false,archived:false,icon:'',color:'',badge:'',iconImg:''};
      if(extra)for(var k in extra)a[k]=extra[k];
      return a;
    }
    function mkTx(id,date,type,amount,account,extra){
      var t={id:id,origId:'',date:date,type:type,amount:amount,currency:'CNY',rate:1,
        settleCurrency:'CNY',settleAmount:amount,toCurrency:'CNY',toAmount:amount,
        toSettleCurrency:'CNY',toSettleAmount:amount,cat1:'餐饮食品',cat2:'正餐',
        account:account,toAccount:'',remark:'',merchant:'',tags:[],
        reimburse:'none',refundOf:'',noMatch:false};
      if(extra)for(var k in extra)t[k]=extra[k];
      return t;
    }
    S.accounts=[
      mkAcct('银行账户','储蓄账户',{CNY:870}),
      mkAcct('支付宝','储蓄账户',{CNY:220}),
      mkAcct('招行信用卡','信贷账户',{CNY:-300},{limit:10000}),
      mkAcct('境外账户','境外账户',{USD:850,HKD:780,CNY:1200})
    ];
    S.txs=[
      mkTx('b1','2026-01-01 09:00','income',500,'银行账户'),
      mkTx('b2','2026-01-02 09:00','expense',100,'银行账户'),
      mkTx('c2','2026-01-01 10:00','expense',200,'招行信用卡'),
      mkTx('c1','2026-01-03 10:00','expense',100,'招行信用卡'),
      mkTx('b4','2026-01-03 09:00','transfer',200,'银行账户',{toAccount:'支付宝',cat1:'转账',cat2:''}),
      mkTx('s1','2026-01-03 12:00','save',500,'银行账户',{cat1:'攒钱目标',cat2:'买车',goalId:'g1'}),
      mkTx('b3','2026-01-04 09:00','refund',30,'银行账户',{refundOf:'b2'}),
      mkTx('b5','2026-01-05 09:00','expense',50,'支付宝'),
      mkTx('l1','2026-01-05 10:00','loan',100,'银行账户',{cat1:'借款',cat2:'借出流水'}),
      mkTx('a1','2026-01-06 09:00','adjust',20,'支付宝',{cat1:'余额调整',cat2:'',adjustSign:1}),
      mkTx('n1','2026-01-06 10:00','expense',999,'银行账户',{balanceApplied:false}),
      mkTx('o1','2026-01-02 11:00','expense',25,'境外账户',{currency:'USD',settleCurrency:'USD',settleAmount:25}),
      mkTx('o2','2026-01-03 11:00','income',500,'境外账户',{currency:'HKD',settleCurrency:'HKD',settleAmount:500}),
      mkTx('o3','2026-01-04 11:00','expense',50,'境外账户',{currency:'USD',settleCurrency:'USD',settleAmount:50}),
      mkTx('d1','2026-01-06 11:00','expense',10,'已删账户'),
      mkTx('t1','2026-01-07 10:00','expense',10,'银行账户'),
      mkTx('t2','2026-01-07 10:00','expense',20,'银行账户')
    ];
    refreshRefundMap(); save();
  `);
  const bal = id => app.run(`(runningBalances()['${id}']||[]).map(function(e){return e.account+'|'+e.cur+'|'+e.balance;}).join(';')`);
  // 倒序回推: 银行 起点770 +500-100-200(转账) +30(退款) -100(借出) -10 -20 = 870 当前
  assert.equal(bal('b1'), '银行账户|CNY|1270');
  assert.equal(bal('b2'), '银行账户|CNY|1170', 'expense row balance is after gross expense');
  assert.equal(bal('b3'), '银行账户|CNY|1000', 'refund counted on its own date');
  assert.equal(bal('s1'), '银行账户|CNY|970', 'save does not move balance');
  assert.equal(bal('l1'), '银行账户|CNY|900');
  assert.equal(bal('n1'), '银行账户|CNY|900', 'balanceApplied=false unchanged');
  assert.equal(bal('t1'), '银行账户|CNY|890', 'same timestamp: earlier inserted first');
  assert.equal(bal('t2'), '银行账户|CNY|870');
  // 转账双边
  assert.equal(bal('b4'), '银行账户|CNY|970;支付宝|CNY|250');
  assert.equal(bal('b5'), '支付宝|CNY|200');
  assert.equal(bal('a1'), '支付宝|CNY|220', 'adjust sign applied');
  // 信贷与多币种
  assert.equal(bal('c2'), '招行信用卡|CNY|-200');
  assert.equal(bal('o1'), '境外账户|USD|900');
  assert.equal(bal('o2'), '境外账户|HKD|780');
  assert.equal(bal('o3'), '境外账户|USD|850');
  assert.equal(bal('d1'), '', 'deleted account has no balance to reverse from');
  // 正序累计与倒序回推一致 (以回推的期初为起点正序重放, 每笔结果相同且终点=当前余额)
  const forwardOk = app.run(`
    (function(){
      var rb=runningBalances(),bal={},known={};
      S.accounts.forEach(function(a){known[a.name]=1;bal[a.name]={};
        var b=acctBalances(a);for(var c in b)bal[a.name][c]=b[c];});
      var order=S.txs.map(function(t,i){return [t,i];}).sort(function(x,y){
        if(x[0].date!==y[0].date)return x[0].date<y[0].date?1:-1;return y[1]-x[1];});
      order.forEach(function(p){txBalanceDeltas(p[0]).forEach(function(d){
        if(known[d.account])bal[d.account][d.cur]=Math.round(((bal[d.account][d.cur]||0)-d.delta)*100)/100;});});
      var asc=order.slice().reverse(),ok=true;
      asc.forEach(function(p){
        txBalanceDeltas(p[0]).forEach(function(d){
          if(!known[d.account])return;
          bal[d.account][d.cur]=Math.round(((bal[d.account][d.cur]||0)+d.delta)*100)/100;
          var e=(rb[p[0].id]||[]).filter(function(x){return x.account===d.account&&x.cur===d.cur;})[0];
          if(!e||e.balance!==bal[d.account][d.cur])ok=false;
        });
      });
      S.accounts.forEach(function(a){var b=acctBalances(a);
        for(var c in b)if(bal[a.name][c]!==Math.round(b[c]*100)/100)ok=false;});
      return ok;
    })()`);
  assert.equal(forwardOk, true, 'forward replay matches reverse computation');
  // 渲染: txRow 余额小字 / 退款子条目 / 转账双边带账户名 / 信贷欠款+可用 / 多币种符号
  assert.match(app.run("txRow(txById('b2'))"), /amt-bal">余额 ¥1,170\.00</);
  assert.match(app.run("txRow(txById('b2'))"), /rs-bal">余额 ¥1,000\.00</, 'refund sub-entry balance');
  const trHtml = app.run("txRow(txById('b4'))");
  assert.doesNotMatch(trHtml, /amt-bal/, 'transfer shows no balance line (either side)');
  assert.match(app.run("txRow(txById('c2'))"), /欠款 ¥200\.00 · 可用 ¥9,800\.00/);
  assert.match(app.run("txRow(txById('o1'))"), /余额 \$900\.00 USD/);
  assert.match(app.run("txRow(txById('o2'))"), /余额 HK\$780\.00 HKD/);
  assert.doesNotMatch(app.run("txRow(txById('d1'))"), /amt-bal/);
  // 筛选视图仍是真实时点余额 (只筛支付宝支出, 余额不按筛选累计)
  assert.match(app.run("groupedTxHtml([txById('b5')])"), /余额 ¥200\.00/);
  // 设置开关默认开, 关掉后不显示; migrate 给旧数据补默认值
  assert.equal(app.run('S.settings.showTxBalance'), true);
  app.run('S.settings.showTxBalance=false; save();');
  assert.doesNotMatch(app.run("txRow(txById('b2'))"), /amt-bal/);
  app.run('delete S.settings.showTxBalance; S=migrate(S);');
  assert.equal(app.run('S.settings.showTxBalance'), true, 'migrate defaults on');
  // 缓存失效: 改余额并 save 后重算
  app.run("acctByName('银行账户').balances.CNY=1870; acctByName('银行账户').balance=1870; save();");
  assert.equal(bal('t2'), '银行账户|CNY|1870', 'cache invalidated on save');
});

// ---------- 2026-12-28 十条反馈 ----------
test('10items-1/2/3: hidden/archived adjust, interest category, countInStats totals', () => {
  const app = createApp();
  app.run(`
    S.accounts.push({id:'a_hidden',name:'压箱底',type:'储蓄账户',currency:'CNY',rate:1,
      balance:1000,balances:{CNY:1000},limit:0,include:true,hidden:true,archived:false,icon:'',color:'',badge:'',iconImg:''});
    S.accounts.push({id:'a_arch',name:'旧饭卡',type:'充值账户',currency:'CNY',rate:1,
      balance:20,balances:{CNY:20},limit:0,include:true,hidden:false,archived:true,icon:'',color:'',badge:'',iconImg:''});
    renderArchived();
  `);
  assert.match(app.elements.get('app').innerHTML, /openAcctDetail/, 'archived/hidden rows go to detail');
  // 隐藏账户调整余额 + 选利息收入分类
  app.run("openAdjust('a_hidden'); adjustForm.newBalance=1012.34; setAdjustMode('income'); saveAdjust();");
  let st = app.getState();
  assert.equal(st.accounts.find(a => a.id === 'a_hidden').balances.CNY, 1012.34);
  const interest = st.txs[st.txs.length - 1];
  assert.equal(interest.type, 'income');
  assert.equal(interest.cat1, '投资收益');
  assert.equal(interest.cat2, '利息');
  assert.equal(interest.amount, 12.34);
  assert.equal(interest.countInStats, true);
  assert.equal(app.run("periodSum(function(){return true;}).inc"), 12.34, 'interest counts in income');
  // 归档账户同样可调整（余额调整不计收支）
  app.run("openAdjust('a_arch'); adjustForm.newBalance=25; saveAdjust();");
  st = app.getState();
  assert.equal(st.accounts.find(a => a.id === 'a_arch').balances.CNY, 25);
  const adj = st.txs[st.txs.length - 1];
  assert.equal(adj.type, 'adjust');
  assert.equal(adj.adjustSign, 1);
  assert.equal(adj.countInStats, false);
  // 不计收支支出：余额照常、总计/日合计排除、列表有标记
  app.run(`
    S.txs.push({id:'nc1',origId:'',date:todayStr()+' 10:00',type:'expense',amount:200,currency:'CNY',rate:1,
      settleCurrency:'CNY',settleAmount:200,toCurrency:'CNY',toAmount:200,toSettleCurrency:'CNY',toSettleAmount:200,
      cat1:'人情社交',cat2:'请客聚餐',account:'银行账户',toAccount:'',remark:'代付',merchant:'',tags:[],
      reimburse:'none',refundOf:'',noMatch:false,countInStats:false});
    S.txs.push({id:'nc2',origId:'',date:todayStr()+' 11:00',type:'expense',amount:50,currency:'CNY',rate:1,
      settleCurrency:'CNY',settleAmount:50,toCurrency:'CNY',toAmount:50,toSettleCurrency:'CNY',toSettleAmount:50,
      cat1:'餐饮食品',cat2:'正餐',account:'银行账户',toAccount:'',remark:'午餐',merchant:'',tags:[],
      reimburse:'none',refundOf:'',noMatch:false,countInStats:true});
  `);
  const sum = app.run('periodSum(function(){return true;})');
  assert.equal(sum.exp, 50, 'non-counted expense excluded from totals');
  assert.match(app.run("txRow(txById('nc1'))"), /不计收支/);
  assert.match(app.run("groupedTxHtml([txById('nc1'),txById('nc2')])"), /支 ¥50\.00/, 'day total excludes non-counted');
  // 旧数据迁移默认：支出/收入计入，转账/调整不计
  app.run("delete txById('nc2').countInStats; S=migrate(S);");
  assert.equal(app.run("txById('nc2').countInStats"), true);
  // 记一笔表单有计入收支开关
  app.run("openTx('nc1');");
  assert.match(app.elements.get('sheet').innerHTML, /计入收支/);
  assert.match(app.elements.get('sheet').innerHTML, /txFormMenu/, 'delete/copy in dots menu');
  assert.doesNotMatch(app.elements.get('sheet').innerHTML, /删除这笔/);
});

test('10items-4: sub anchor/nextDue/custom interval/skip/mark/dismiss', () => {
  const app = createApp();
  // 电话卡例子：2026-12-13 开卡花 50，每年充 15 保号 -> 下次 2027-12-13，不已到期
  app.run(`
    S.txs.push({id:'ph1',origId:'',date:'2026-12-13 10:00',type:'expense',amount:50,currency:'CNY',rate:1,
      settleCurrency:'CNY',settleAmount:50,toCurrency:'CNY',toAmount:50,toSettleCurrency:'CNY',toSettleAmount:50,
      cat1:'居住',cat2:'物业宽带',account:'支付宝',toAccount:'',remark:'电话卡开卡',merchant:'',tags:[],
      reimburse:'none',refundOf:'',noMatch:false,countInStats:true});
    S.subs.push({id:'sub_phone',name:'电话卡保号',aliases:['电话卡'],amount:15,currency:'CNY',period:'year',
      day:13,month:12,account:'支付宝',cat1:'居住',cat2:'物业宽带',tags:[],remark:'',active:true,
      autoCharge:false,remindDays:7,generatedPeriods:[],autoSince:'2026-12-28',icon:'',
      anchorDate:'2026-12-13',nextDueDate:'',intervalN:1,intervalUnit:'year',skippedPeriods:[],paidPeriods:[]});
  `);
  assert.deepEqual(Array.from(app.run("subDueDates(S.subs[0],'2026-12-01','2028-06-01')")), ['2027-12-13']);
  assert.equal(app.run("subPeriodPaid(S.subs[0],'2027-12-13')"), false, 'opening 50 does not pay the 15 renewal');
  // 自定义每 50 天：起始 10 天前 -> 下次 40 天后；自动扣费补生成已到期一期
  app.run(`
    S.subs.push({id:'sub_50',name:'电话卡充值',aliases:[],amount:30,currency:'CNY',period:'custom',
      day:1,month:1,account:'银行账户',cat1:'居住',cat2:'物业宽带',tags:[],remark:'',active:true,
      autoCharge:true,remindDays:3,generatedPeriods:[],autoSince:addDaysStr(todayStr(),-60),icon:'',
      anchorDate:addDaysStr(todayStr(),-60),nextDueDate:'',intervalN:50,intervalUnit:'day',
      skippedPeriods:[],paidPeriods:[]});
  `);
  assert.equal(app.run('subNextDue(S.subs[1]).date'), app.run('addDaysStr(todayStr(),-10)'));
  assert.equal(app.run('subNextDue(S.subs[1]).overdue'), true);
  const gen = app.run('processSubscriptions().length');
  assert.equal(gen, 1, 'custom interval auto-charge generates due period');
  assert.equal(app.run('subNextDue(S.subs[1]).date'), app.run('addDaysStr(todayStr(),40)'));
  assert.equal(app.run('processSubscriptions().length'), 0, 'no duplicate generation');
  assert.ok(Math.abs(app.run('subMonthlyCNY(S.subs[1])') - 30 * 365.25 / 12 / 50) < 0.01);
  // 标记本期已付推进排期（旧 skip 入口已合并）；改下次扣款日清除已到期
  app.run(`
    S.subs.push({id:'sub_m',name:'月付',aliases:[],amount:99,currency:'CNY',period:'month',day:1,month:1,
      account:'银行账户',cat1:'休闲娱乐',cat2:'会员订阅',tags:[],remark:'',active:true,autoCharge:false,
      remindDays:null,generatedPeriods:[],autoSince:addDaysStr(todayStr(),-90),icon:'',
      anchorDate:addDaysStr(todayStr(),-40),nextDueDate:'',intervalN:1,intervalUnit:'month',
      skippedPeriods:[],paidPeriods:[]});
  `);
  const due1 = app.run('subNextDue(S.subs[2]).date');
  app.run("markSubPaid('sub_m');");
  assert.notEqual(app.run('subNextDue(S.subs[2]).date'), due1, 'mark paid advances');
  assert.equal(app.run('S.subs[2].lastMarkPaid.prevDueDate'), due1, 'undo snapshot');
  app.run("undoMarkSubPaid('sub_m');");
  assert.equal(app.run('subNextDue(S.subs[2]).date'), due1, 'undo restores exactly');
  app.run("markSubPaid('sub_m');");
  const due2 = app.run('subNextDue(S.subs[2]).date');
  app.run("markSubPeriod('sub_m','paid');");
  assert.notEqual(app.run('subNextDue(S.subs[2]).date'), due2, 'mark paid advances');
  app.run("S.subs[2].nextDueDate=addDaysStr(todayStr(),20);");
  assert.equal(app.run('subNextDue(S.subs[2]).date'), app.run('addDaysStr(todayStr(),20)'));
  assert.equal(app.run('subNextDue(S.subs[2]).overdue'), false);
  // 疑似忽略：不再推荐，导出/导入后仍忽略
  app.run(`
    S.txs.push({id:'cand1',origId:'',date:todayStr()+' 09:00',type:'expense',amount:99,currency:'CNY',rate:1,
      settleCurrency:'CNY',settleAmount:99,toCurrency:'CNY',toAmount:99,toSettleCurrency:'CNY',toSettleAmount:99,
      cat1:'休闲娱乐',cat2:'会员订阅',account:'银行账户',toAccount:'',remark:'健身卡',merchant:'',tags:[],
      reimburse:'none',refundOf:'',noMatch:false,countInStats:true});
    S.subs[2].nextDueDate=''; S.subs[2].anchorDate=''; S.subs[2].day=+todayStr().slice(8,10);
  `);
  assert.ok(app.run('subCandidates(S.subs[2]).length') >= 1, 'candidate suggested');
  app.run("dismissSubCandidate('cand1','sub_m');");
  assert.equal(app.run("subCandidates(S.subs[2]).some(function(c){return c.tx.id==='cand1';})"), false);
  app.run('exportJSON();');
  const exported = JSON.parse(app.savedFiles[app.savedFiles.length - 1].content);
  assert.ok(exported.txs.find(t => t.id === 'cand1').subNoLink.includes('sub_m'), 'dismissal exported');
  assert.equal(exported.subs.find(x => x.id === 'sub_50').intervalN, 50);
  assert.ok(exported.subs.find(x => x.id === 'sub_m').paidPeriods.length >= 1);
});

test('10items-5: sub link picker date filter, >100 pagination, sticky save bar', () => {
  const app = createApp();
  app.run(`
    for(var i=0;i<130;i++){
      var d=addDaysStr(todayStr(),-i);
      S.txs.push({id:'p'+i,origId:'',date:d+' 10:00',type:'expense',amount:10+i,currency:'CNY',rate:1,
        settleCurrency:'CNY',settleAmount:10+i,toCurrency:'CNY',toAmount:10+i,toSettleCurrency:'CNY',toSettleAmount:10+i,
        cat1:'餐饮食品',cat2:'零食',account:'微信账户',toAccount:'',remark:'小额'+i,merchant:'',tags:[],
        reimburse:'none',refundOf:'',noMatch:false,countInStats:true});
    }
    S.subs.push({id:'sub_p',name:'测试订阅',aliases:[],amount:999,currency:'CNY',period:'month',day:1,month:1,
      account:'银行账户',cat1:'休闲娱乐',cat2:'会员订阅',tags:[],remark:'',active:true,autoCharge:false,
      remindDays:null,generatedPeriods:[],autoSince:todayStr(),icon:'',anchorDate:'',nextDueDate:'',
      intervalN:1,intervalUnit:'month',skippedPeriods:[],paidPeriods:[]});
    openSubLinkPicker('sub_p');
  `);
  let sheet = app.elements.get('sheet').innerHTML;
  assert.match(sheet, /sticky-bar/, 'sticky save bar present');
  assert.match(sheet, /sl-confirm-top/);
  assert.doesNotMatch(sheet, /开始日期/, 'filters collapsed by default');
  app.run('subLinkState.showFilters=true; drawSubLinkPicker();');
  sheet = app.elements.get('sheet').innerHTML;
  assert.match(sheet, /开始日期/);
  assert.match(sheet, /加载更多/);
  assert.equal(app.run('subLinkCandidates().length'), 130);
  assert.match(app.run('subLinkListHtml()'), /已显示 50 笔/);
  app.run('subLinkState.shown+=50;');
  assert.match(app.run('subLinkListHtml()'), /已显示 100 笔/);
  app.run('subLinkState.shown+=50;');
  assert.match(app.run('subLinkListHtml()'), /已显示 130 笔/, 'all >100 reachable');
  assert.doesNotMatch(app.run('subLinkListHtml()'), /加载更多/);
  // 具体日期范围筛选
  app.run("subLinkState.from=addDaysStr(todayStr(),-9); subLinkState.to=todayStr();");
  assert.equal(app.run('subLinkCandidates().length'), 10);
  app.run("subLinkQuickRange('all');");
  assert.equal(app.run('subLinkCandidates().length'), 130);
});

test('10items-6: goal breakdown by account', () => {
  const app = createApp();
  app.run(`
    S.goals.push({id:'g1',name:'买车',target:130000,deadline:'',icon:'🚗',color:'#f59a1d',
      allocations:[{account:'银行账户',amount:20000,currency:'CNY',txId:'s1'},
                   {account:'支付宝',amount:10000,currency:'CNY',txId:'s2'},
                   {account:'',amount:5000,currency:'CNY'}]});
    openGoalDetail('g1');
  `);
  const rows = app.run('goalAllocByAccount(S.goals[0])');
  assert.equal(rows.length, 3);
  assert.equal(rows[0].account, '银行账户');
  assert.ok(Math.abs(rows[0].share - 20000 / 35000 * 100) < 0.01);
  let html = app.elements.get('app').innerHTML;
  assert.doesNotMatch(html, /已攒金额在哪些账户/);
  assert.match(html, /账户分布/, 'distribution header');
  assert.doesNotMatch(html, /57%/, 'distribution collapsed by default');
  app.run("toggleGoalBreakdown('g1');");
  html = app.elements.get('app').innerHTML;
  assert.match(html, /银行账户/);
  assert.match(html, /57%/);
  assert.match(html, /goalMenu/, 'goal dots menu');
  assert.match(html, /openAcctDetail/, 'tap account goes to account detail');
  assert.match(html, /已攒现金/);
});

test('10items-7/8: credit cycle, current due, repay default account, annual fee, menu', () => {
  const app = createApp();
  app.run(`
    var billDay=+addDaysStr(todayStr(),-5).slice(8,10);
    S.accounts.push({id:'a_credit',name:'招行信用卡',type:'信贷账户',currency:'CNY',rate:1,
      balance:-1088,balances:{CNY:-1088},limit:30000,include:true,hidden:false,archived:false,
      icon:'',color:'',badge:'',iconImg:'',billingDay:billDay,
      repayDay:+addDaysStr(todayStr(),15).slice(8,10),
      annualFeeAmount:300,annualFeeMonth:3,annualFeeDay:15,lastRepayAccount:''});
    function ctx(id,daysAgo,type,amount,extra){
      var t={id:id,origId:'',date:addDaysStr(todayStr(),-daysAgo)+' 10:00',type:type,amount:amount,
        currency:'CNY',rate:1,settleCurrency:'CNY',settleAmount:amount,toCurrency:'CNY',toAmount:amount,
        toSettleCurrency:'CNY',toSettleAmount:amount,cat1:'购物消费',cat2:'数码电子',
        account:'招行信用卡',toAccount:'',remark:'消费',merchant:'',tags:[],reimburse:'none',
        refundOf:'',noMatch:false,countInStats:true};
      if(extra)for(var k in extra)t[k]=extra[k];
      return t;
    }
    S.txs.push(ctx('c1',20,'expense',500),ctx('c2',8,'expense',888),
      ctx('c3',2,'transfer',300,{account:'银行账户',toAccount:'招行信用卡',cat1:'转账',
        cat2:'信用卡还款',creditRepay:true,countInStats:false,remark:'还款'}));
    openAcctDetail('a_credit');
  `);
  const info = app.run("creditInfo(acctById('a_credit'))");
  assert.equal(info.cycleCharges, 1388);
  assert.equal(info.repaidSince, 300);
  assert.equal(info.currentDue, 1088, 'last cycle charges minus repayments since billing');
  assert.equal(info.totalDebt, 1088);
  assert.equal(info.avail, 30000 - 1088);
  let html = app.elements.get('app').innerHTML;
  assert.match(html, /剩余应还/);
  assert.doesNotMatch(html, /本期应还/);
  assert.match(html, /总欠款/);
  assert.match(html, /可用 ¥28,912/, 'small meta line');
  assert.match(html, /credit-meta/);
  assert.doesNotMatch(html, /credit-split/, 'no split column card');
  assert.match(html, /额度 ¥30,000/);
  assert.match(html, /credit-hero/, 'gradient hero card');
  assert.match(html, /自然月/); assert.match(html, /账单日/);
  assert.match(html, /cycle-card/, 'bills grouped in cycle cards');
  assert.match(html, /未出账/); assert.match(html, /已出账/);
  assert.match(html, /credit-actions/, 'floating action bar');
  assert.match(html, /去还款/);
  assert.match(html, /acctMenu/, 'three-dot menu');
  assert.match(html, /openBillSearchBtn/, 'search button');
  assert.match(html, /年费/);
  // 月末出账日 31 号在 2 月钳制
  app.run("acctById('a_credit').billingDay=31;");
  const feb = app.run("creditInfo(acctById('a_credit'),'2027-02-15')");
  assert.equal(feb.lastBilling, '2027-01-31');
  assert.equal(feb.nextBilling, '2027-02-28');
  app.run("acctById('a_credit').billingDay=+addDaysStr(todayStr(),-5).slice(8,10);");
  // 还款：默认上次还款账户，金额=剩余应还，生成不计收支转账
  assert.equal(app.run("lastRepayAccountOf(acctById('a_credit'))"), '银行账户');
  const bankBefore = app.run("acctByName('银行账户').balances.CNY");
  app.run("openRepay('a_credit');");
  assert.equal(app.run('repayForm.account'), '银行账户');
  assert.equal(parseFloat(app.run('repayForm.amount')), 1088);
  app.run('saveRepay();');
  const st = app.getState();
  const repay = st.txs[st.txs.length - 1];
  assert.equal(repay.type, 'transfer');
  assert.equal(repay.creditRepay, true);
  assert.equal(repay.countInStats, false);
  assert.equal(st.accounts.find(a => a.id === 'a_credit').balances.CNY, 0, 'debt cleared');
  assert.equal(app.run("acctByName('银行账户').balances.CNY"), bankBefore - 1088);
  assert.equal(st.accounts.find(a => a.id === 'a_credit').lastRepayAccount, '银行账户');
  // 三点菜单与年费
  app.run("acctMenu('a_credit');");
  const picker = app.elements.get('picker').innerHTML;
  for (const label of ['编辑账户', '设置年费', '归档', '隐藏', '删除']) assert.match(picker, new RegExp(label));
  assert.equal(app.run("annualFeeNextDate({annualFeeAmount:300,annualFeeMonth:2,annualFeeDay:31},'2027-01-01')"), '2027-02-28');
  assert.equal(app.run("annualFeeNextDate({annualFeeAmount:0,annualFeeMonth:3,annualFeeDay:15})"), '');
  // 信贷字段随导出保留
  app.run('exportJSON();');
  const exported = JSON.parse(app.savedFiles[app.savedFiles.length - 1].content);
  const credit = exported.accounts.find(a => a.id === 'a_credit');
  assert.ok(credit.billingDay && credit.repayDay && credit.annualFeeAmount === 300);
});

test('10items-9/10: search buttons on bill surfaces, built-in keypad everywhere', () => {
  const app = createApp();
  const surfaces = [
    ['renderHome()', /openBillSearchBtn/],
    ['renderCalendar()', /openBillSearchBtn/],
    ["openList({},'全部账单')", /focusListSearch/],
    ['renderStats()', /openBillSearchBtn/],
    ["go('loans')", /openBillSearchBtn/],
    ["go('reimburse')", /openBillSearchBtn/],
    ["go('goals')", /openBillSearchBtn/],
    ["go('subs')", /openBillSearchBtn/],
  ];
  for (const [code, re] of surfaces) {
    app.run(code);
    assert.match(app.elements.get('app').innerHTML, re, code + ' has search button');
  }
  // 搜索范围过滤与清除
  app.run(`
    S.txs.push({id:'q1',origId:'',date:todayStr()+' 10:00',type:'expense',amount:42,currency:'CNY',rate:1,
      settleCurrency:'CNY',settleAmount:42,toCurrency:'CNY',toAmount:42,toSettleCurrency:'CNY',toSettleAmount:42,
      cat1:'餐饮食品',cat2:'正餐',account:'银行账户',toAccount:'',remark:'牛肉面',merchant:'',tags:[],
      reimburse:'none',refundOf:'',noMatch:false,countInStats:true});
    openBillSearch({account:'银行账户',title:'搜索'});
    billSearchState.q='牛肉';
  `);
  assert.equal(app.run('billSearchResults().length'), 1);
  app.run("billSearchState.q='不存在的词';");
  assert.equal(app.run('billSearchResults().length'), 0);
  // 键盘：表达式计算、回填、触发 oninput、保持 sheet 滚动
  app.elements.get('sheet').classList.remove('hidden');
  app.elements.get('sheet').scrollTop = 123;
  app.run(`
    window.__kpEl={value:'10',dataset:{decimals:'2',numTitle:'金额'},fired:0,
      oninput:function(){this.fired++;}};
    openNumPadInput(window.__kpEl);
    numPadPress('+'); numPadPress('5'); numPadPress('×'); numPadPress('2'); numPadPress('完成');
  `);
  assert.equal(app.run('window.__kpEl.value'), '20', '10+5x2 evaluated');
  assert.equal(app.run('window.__kpEl.fired'), 1, 'input event fired for sync handlers');
  assert.equal(app.elements.get('sheet').scrollTop, 123, 'scroll preserved');
  // 负数与整数钳制
  app.run(`
    window.__kpEl2={value:'',dataset:{decimals:'0',min:'1',max:'31'},oninput:function(){}};
    openNumPadInput(window.__kpEl2);
    numPadPress('9'); numPadPress('9'); numPadPress('完成');
  `);
  assert.equal(app.run('window.__kpEl2.value'), '31', 'clamped to max');
  // 源码审计：无原生数字键盘/对话框/下拉/日期输入
  assert.doesNotMatch(APP_CODE, /type="number"/);
  assert.doesNotMatch(APP_CODE, /<select/);
  assert.doesNotMatch(APP_CODE, /type="(date|datetime-local|time)"/);
  assert.doesNotMatch(APP_CODE, /(^|[^a-zA-Z])alert\(/);
  assert.doesNotMatch(APP_CODE, /(^|[^a-zA-Z])prompt\(/);
  assert.ok((APP_CODE.match(/openNumPadInput\(this\)/g) || []).length >= 31, 'all amount fields use keypad');
});


// ---------- UI 降密度轮: 剩余应还/信贷参考图/三点菜单 ----------
test('ui-density: credit tabs+collapse, sub/goal menus, no old label', () => {
  assert.doesNotMatch(APP_CODE, /本期应还/, 'old label gone from source');
  assert.match(APP_CODE, /剩余应还/);
  const app = createApp();
  app.run(`
    S.accounts.push({id:'a_cr',name:'测试信用卡',type:'信贷账户',currency:'CNY',rate:1,
      balance:-500,balances:{CNY:-500},limit:10000,include:true,hidden:false,archived:false,
      icon:'',color:'#c8102e',badge:'',iconImg:'',billingDay:23,repayDay:12,
      annualFeeAmount:0,annualFeeMonth:0,annualFeeDay:0,lastRepayAccount:''});
    function ctx(id,date,amount){
      return {id:id,origId:'',date:date,type:'expense',amount:amount,currency:'CNY',rate:1,
        settleCurrency:'CNY',settleAmount:amount,toCurrency:'CNY',toAmount:amount,
        toSettleCurrency:'CNY',toSettleAmount:amount,cat1:'购物消费',cat2:'数码电子',
        account:'测试信用卡',toAccount:'',remark:'消费'+id,merchant:'',tags:[],reimburse:'none',
        refundOf:'',noMatch:false,countInStats:true};
    }
    S.txs.push(ctx('u1','2026-12-25 10:00',200),ctx('u2','2026-12-10 10:00',300),
      ctx('u3','2026-11-10 10:00',100));
    creditTab='billing'; creditExpanded={};
    openAcctDetail('a_cr');
  `);
  let html = app.elements.get('app').innerHTML;
  assert.match(html, /剩余应还 ›/);
  assert.match(html, /还款日 1月12日|还款日 12月12日/);
  assert.match(html, /2027年1月/);
  assert.match(html, /12月24日 ~ 1月23日/);
  assert.match(html, /未出账/);
  assert.ok(html.includes('消费u1'), 'current cycle expanded by default');
  assert.ok(!html.includes('消费u2'), 'past cycle collapsed by default');
  // 展开过去周期
  const pastKey = app.run("creditGroups(acctById('a_cr'),displayTxs().filter(function(t){return t.account==='测试信用卡';}))[1].key");
  app.run(`toggleCreditGroup('${pastKey}');`);
  html = app.elements.get('app').innerHTML;
  assert.ok(html.includes('消费u2'), 'tap expands past cycle');
  // 收起全部 / 展开全部
  app.run('toggleCreditAll();');
  html = app.elements.get('app').innerHTML;
  assert.ok(!html.includes('消费u1') && !html.includes('消费u2'), 'collapse all');
  app.run('toggleCreditAll();');
  html = app.elements.get('app').innerHTML;
  assert.ok(html.includes('消费u1') && html.includes('消费u3'), 'expand all');
  // 自然月页签
  app.run("setCreditTab('month');");
  html = app.elements.get('app').innerHTML;
  assert.match(html, /2026年12月/);
  assert.match(html, /12月1日 ~ 12月31日/);
  assert.equal(app.run('creditTab'), 'month');
  app.run("setCreditTab('billing');");
  // 订阅卡: 无按钮行, 编辑在三点菜单, 菜单动作可达
  app.run(`
    S.subs.push({id:'sub_ui',name:'云盘会员',aliases:[],amount:21,currency:'CNY',period:'month',
      day:5,month:1,account:'银行账户',cat1:'休闲娱乐',cat2:'会员订阅',tags:[],remark:'',
      active:true,autoCharge:true,remindDays:null,generatedPeriods:[],autoSince:todayStr(),
      icon:'',anchorDate:'',nextDueDate:'',intervalN:1,intervalUnit:'month',
      skippedPeriods:[],paidPeriods:[]});
    go('subs');
  `);
  html = app.elements.get('app').innerHTML;
  assert.match(html, /subCardMenu/, 'sub dots menu');
  assert.match(html, /月均 ¥/, 'streamlined info line back');
  assert.match(html, /历史账单/, 'history action row back');
  assert.doesNotMatch(html, /标记本期已付/, 'mark paid hidden in menu');
  app.run("subCardMenu('sub_ui');");
  const picker = app.elements.get('picker').innerHTML;
  for (const label of ['编辑订阅','历史账单','标记本期已付','改下次扣款日','停用订阅','删除订阅'])
    assert.match(picker, new RegExp(label), label);
  app.run("toggleSubActive('sub_ui');");
  assert.equal(app.run("subById('sub_ui').active"), false);
  app.run("toggleSubActive('sub_ui');");
  assert.equal(app.run("subById('sub_ui').active"), true);
  // 目标菜单
  app.run(`
    S.goals.push({id:'g_ui',name:'旅行',target:20000,deadline:'',icon:'✈️',color:'#5b8def',allocations:[]});
    goalMenu('g_ui');
  `);
  const gp = app.elements.get('picker').innerHTML;
  for (const label of ['攒一笔','更换封面','编辑目标','删除目标']) assert.match(gp, new RegExp(label), label);
  // 还款弹层简洁: 剩余应还大字, 无说明段落
  app.run("openRepay('a_cr');");
  const sheet = app.elements.get('sheet').innerHTML;
  assert.match(sheet, /剩余应还/);
  assert.doesNotMatch(sheet, /不计入收支，信贷欠款同步减少/);
});

test('goal-cover-credit-sub: single goal, covers+opacity, credit type, merged mark-paid undo', () => {
  const app = createApp();
  // --- 目标：点卡只看单个，管理页才看全部；封面+透明度持久化/导出 ---
  app.run(`
    S.goals=[
      {id:'g_a',name:'买车',target:130000,deadline:'2027-06-21',icon:'🚗',color:'#f59a1d',
       cover:'preset:sunset',coverOpacity:90,
       allocations:[{account:'银行账户',amount:30000,currency:'CNY',txId:'sv1'}]},
      {id:'g_b',name:'旅行基金',target:24000,deadline:'',icon:'✈️',color:'#2ec4b6',
       cover:'',coverOpacity:85,allocations:[]}];
    S.txs.push({id:'sv1',origId:'',date:todayStr()+' 10:00',type:'save',amount:30000,currency:'CNY',rate:1,
      settleCurrency:'CNY',settleAmount:30000,toCurrency:'CNY',toAmount:30000,toSettleCurrency:'CNY',
      toSettleAmount:30000,cat1:'攒钱目标',cat2:'买车',account:'银行账户',toAccount:'',remark:'攒一笔',
      merchant:'',tags:[],reimburse:'none',refundOf:'',noMatch:false,countInStats:false,goalId:'g_a'});
    go('home');
  `);
  let html = app.elements.get('app').innerHTML;
  assert.match(html, /goal-home has-cover/, 'home card cover bg');
  assert.match(html, /cover-layer/, 'cover layer rendered');
  assert.match(html, /onclick="go\('goals'\)" aria-label="目标管理"/, 'arrow = all goals');
  app.run("openGoalDetail('g_a');");
  html = app.elements.get('app').innerHTML;
  assert.equal(app.run('view'), 'goalDetail');
  assert.match(html, /goal-hero has-cover/);
  assert.match(html, /买车/);
  assert.doesNotMatch(html, /旅行基金/, 'single goal only, other goal hidden');
  assert.match(html, /银行账户/, 'per-account breakdown on detail');
  assert.match(html, /攒一笔记录/);
  assert.match(html, /openSaveRecord\(this\.dataset\.id\)/, 'primary save button');
  app.run("go('goals');");
  html = app.elements.get('app').innerHTML;
  assert.match(html, /买车/); assert.match(html, /旅行基金/, 'management shows all');
  // 封面选择器：预设/上传/透明度滑杆/移除，保存生效
  app.run("openCoverPicker('goal','g_b');");
  let sheet = app.elements.get('sheet').innerHTML;
  assert.match(sheet, /更换封面/);
  assert.match(sheet, /cover-grid/);
  assert.match(sheet, /上传图片/);
  assert.match(sheet, /type="range"/, 'transparency slider');
  assert.match(sheet, /透明度/);
  app.run("pickCoverPreset('preset:ocean'); coverTranspInput(30); saveCoverPicker();");
  assert.equal(app.run("goalById('g_b').cover"), 'preset:ocean');
  assert.equal(app.run("goalById('g_b').coverOpacity"), 70, 'transparency 30 -> opacity 70');
  // 非法封面被迁移清洗，合法上传图保留
  const tinyPng = 'data:image/png;base64,iVBORw0KGgo=';
  app.run(`S.goals[0].cover='${tinyPng}'; S.goals[1].cover='javascript:alert(1)';
    S.accounts[0].cover='preset:nope'; S.accounts[0].coverOpacity=999; S=migrate(S);`);
  assert.equal(app.run('S.goals[0].cover'), tinyPng);
  assert.equal(app.run("S.goals[1].cover"), '', 'invalid cover sanitized');
  assert.equal(app.run("S.accounts[0].cover"), '');
  assert.equal(app.run('S.accounts[0].coverOpacity'), 100, 'opacity clamped');
  app.run("S.goals[0].cover='preset:sunset'; exportJSON();");
  let exported = JSON.parse(app.savedFiles[app.savedFiles.length - 1].content);
  assert.equal(exported.goals[0].cover, 'preset:sunset', 'goal cover exported');
  assert.equal(exported.goals[0].coverOpacity, 90);
  // --- 账户封面 + 信贷字号纪律 ---
  app.run(`
    S.accounts.push({id:'a_cr2',name:'测试信用卡',type:'信贷账户',currency:'CNY',rate:1,
      balance:-800,balances:{CNY:-800},limit:20000,include:true,hidden:false,archived:false,
      icon:'',color:'#c8102e',badge:'',iconImg:'',cover:'preset:night',coverOpacity:80,
      billingDay:23,repayDay:12,annualFeeAmount:0,annualFeeMonth:0,annualFeeDay:0,lastRepayAccount:''});
    openAcctDetail('a_cr2');
  `);
  html = app.elements.get('app').innerHTML;
  assert.match(html, /credit-hero/, 'credit hero');
  assert.match(html, /cover-layer/, 'account cover on credit hero');
  assert.match(html, /剩余应还/);
  assert.match(html, /credit-hero-inner/);
  app.run("acctMenu('a_cr2');");
  assert.match(app.elements.get('picker').innerHTML, /更换封面/, 'account cover in dots menu');
  app.run("openCoverPicker('account','a_cr2'); pickCoverPreset('preset:berry'); coverTranspInput(0); saveCoverPicker();");
  assert.equal(app.run("acctById('a_cr2').cover"), 'preset:berry');
  assert.equal(app.run("acctById('a_cr2').coverOpacity"), 100);
  const css = fs.readFileSync(path.join(__dirname, '..', 'project', 'assets', 'style.css'), 'utf8');
  assert.match(css, /\.credit-hero-amt\{font-size:37px/, 'only due amount huge');
  assert.match(css, /\.credit-hero-top\{font-size:12px/, 'small labels');
  assert.match(css, /\.credit-meta\{font-size:12px/, 'credit meta small text');
  assert.match(css, /\.cycle-amt b\{font-size:15px/, 'cycle amounts 15');
  assert.match(css, /\.ctx-day b\{font-size:17px/, 'day number smaller');
  assert.match(css, /\.ctx \.t1\{font-size:13\.5px/, 'bill title 13.5');
  // 普通账户封面
  app.run("S.accounts[0].cover='preset:mint'; S.accounts[0].coverOpacity=75; openAcctDetail(S.accounts[0].id);");
  assert.match(app.elements.get('app').innerHTML, /acct-hero has-cover/, 'normal account cover header');
  // --- 订阅：信息行、合并标记已付、toast 撤销 + 菜单撤回、自定义间隔 ---
  app.run(`
    S.subs.push({id:'sub_u',name:'电话卡充值',aliases:[],amount:30,currency:'CNY',period:'custom',
      day:1,month:1,account:'银行账户',cat1:'居住',cat2:'物业宽带',tags:[],remark:'',active:true,
      autoCharge:false,remindDays:3,generatedPeriods:[],autoSince:addDaysStr(todayStr(),-60),icon:'',
      anchorDate:addDaysStr(todayStr(),-60),nextDueDate:'',intervalN:50,intervalUnit:'day',
      skippedPeriods:[],paidPeriods:[],lastMarkPaid:null});
    S.txs.push({id:'su1',origId:'',date:addDaysStr(todayStr(),-10)+' 09:00',type:'expense',amount:30,
      currency:'CNY',rate:1,settleCurrency:'CNY',settleAmount:30,toCurrency:'CNY',toAmount:30,
      toSettleCurrency:'CNY',toSettleAmount:30,cat1:'居住',cat2:'物业宽带',account:'银行账户',
      toAccount:'',remark:'电话卡充值',merchant:'',tags:['订阅','电话卡充值'],reimburse:'none',
      refundOf:'',noMatch:false,countInStats:true});
    go('subs');
  `);
  html = app.elements.get('app').innerHTML;
  assert.match(html, /月均 ¥/, 'info line: monthly');
  assert.match(html, /已扣 1 次/, 'info line: count');
  assert.match(html, /累计 ¥30\.00/, 'info line: total');
  assert.match(html, /历史账单/, 'history action');
  assert.doesNotMatch(html, /跳过本期/, 'skip entry merged away');
  const dueBefore = app.run("subNextDue(subById('sub_u')).date");
  app.run("markSubPaid('sub_u');");
  const dueAfter = app.run("subNextDue(subById('sub_u')).date");
  assert.equal(dueAfter, app.run(`addDaysStr('${dueBefore}',50)`), 'custom 50d advance');
  assert.match(app.elements.get('toast').innerHTML, /撤销/, 'toast undo button');
  assert.equal(app.run("subById('sub_u').lastMarkPaid.prevDueDate"), dueBefore);
  // toast 撤销路径
  app.run('toastActionClick();');
  assert.equal(app.run("subNextDue(subById('sub_u')).date"), dueBefore, 'toast undo restores');
  assert.equal(app.run("subById('sub_u').lastMarkPaid"), null);
  // 菜单撤回路径（快照随导出保留）
  app.run("markSubPaid('sub_u'); exportJSON();");
  exported = JSON.parse(app.savedFiles[app.savedFiles.length - 1].content);
  assert.equal(exported.subs.find(x => x.id === 'sub_u').lastMarkPaid.prevDueDate, dueBefore,
    'undo snapshot exported');
  app.run("subCardMenu('sub_u');");
  const picker = app.elements.get('picker').innerHTML;
  assert.match(picker, /撤回标记已付/, 'menu undo item');
  assert.doesNotMatch(picker, /跳过本期/, 'no skip in menu');
  app.run("undoMarkSubPaid('sub_u');");
  assert.equal(app.run("subNextDue(subById('sub_u')).date"), dueBefore, 'menu undo restores');
});

test('5items: sub-currency fold, icon default cover, goal bar bottom, sub monthly toggle, no long-press', () => {
  const app = createApp();
  app.run(`
    S.accounts.push({id:'a_fx',name:'境外账户',type:'境外账户',currency:'USD',rate:7.18,
      balance:850,balances:{USD:850,HKD:780,CNY:1200},limit:0,include:true,hidden:false,
      archived:false,icon:'',color:'',badge:'cmb',iconImg:'',cover:'',coverOpacity:85});
    S.goals.push({id:'g_fx',name:'旅行',target:10000,deadline:'',icon:'✈️',color:'#2ec4b6',
      allocations:[{account:'境外账户',amount:2000,currency:'CNY'}]});
    openAcctDetail('a_fx');
  `);
  let html = app.elements.get('app').innerHTML;
  // 默认封面=图标色半透明 + 图标在右侧；进度条贴封面底
  assert.match(html, /acct-hero default-cover/, 'default cover class');
  assert.match(html, /acct-default-cover/, 'icon-color translucent layer');
  assert.match(html, /#d32f2f/, 'cmb badge color drives cover');
  assert.match(html, /acct-cover-icon/, 'icon on right');
  assert.match(html, /goal-cover-bar/, 'progress bar at cover bottom');
  assert.ok(html.indexOf('goal-cover-bar') > html.indexOf('acct-hero-amt'), 'bar after amount, at bottom');
  // 子币种默认折叠
  assert.match(html, /币种 3/, 'currency dropdown header');
  assert.doesNotMatch(html, /HKD 780|HK\$780|780\.00/, 'sub balances hidden by default');
  app.run("toggleAcctCurrencies('a_fx');");
  html = app.elements.get('app').innerHTML;
  assert.match(html, /HKD/, 'expanded shows sub-currencies');
  assert.match(html, /openAdjust/, 'adjust entries in dropdown');
  app.run("toggleAcctCurrencies('a_fx');");
  assert.doesNotMatch(app.elements.get('app').innerHTML, /780\.00/, 'collapses again');
  // 自定义封面覆盖默认，移除回默认
  app.run("acctById('a_fx').cover='preset:ocean'; openAcctDetail('a_fx');");
  html = app.elements.get('app').innerHTML;
  assert.match(html, /acct-hero has-cover/);
  assert.doesNotMatch(html, /acct-default-cover/);
  assert.match(html, /acct-cover-icon/, 'icon right with custom cover too');
  app.run("acctById('a_fx').cover=''; openAcctDetail('a_fx');");
  assert.match(app.elements.get('app').innerHTML, /acct-default-cover/, 'remove returns to icon default');
  // 单币种账户无币种下拉
  app.run("openAcctDetail(S.accounts[0].id);");
  assert.doesNotMatch(app.elements.get('app').innerHTML, /acct-cur-head/, 'single currency: no dropdown');

  // 订阅计入月均开关：聚合排除、卡片徽章、表单开关、迁移默认、导出保留
  app.run(`
    S.subs.push(
      {id:'sub_m1',name:'月均甲',amount:100,currency:'CNY',period:'month',day:1,account:'银行账户',
       cat1:'休闲娱乐',cat2:'会员订阅',active:true,autoCharge:true,aliases:[],tags:[]},
      {id:'sub_m2',name:'月均乙',amount:50,currency:'CNY',period:'month',day:2,account:'银行账户',
       cat1:'休闲娱乐',cat2:'会员订阅',active:true,autoCharge:true,aliases:[],tags:[],countInMonthly:false});
    go('subs');
  `);
  assert.equal(app.run('subMonthlyTotal()'), 100, 'aggregate excludes opted-out sub');
  html = app.elements.get('app').innerHTML;
  assert.match(html, /不计月均/, 'badge visible');
  assert.match(html, /月均 ¥50\.00/, 'own monthly still on card');
  app.run("openSubForm('sub_m2');");
  assert.match(app.elements.get('sheet').innerHTML, /计入月均支出/, 'form toggle');
  app.run('exportJSON();');
  const exported = JSON.parse(app.savedFiles[app.savedFiles.length - 1].content);
  assert.equal(exported.subs.find(x => x.id === 'sub_m2').countInMonthly, false, 'export keeps toggle');
  assert.equal(app.run("migrate(JSON.parse(JSON.stringify(S))).subs.find(function(x){return x.id==='sub_m1';}).countInMonthly"),
    true, 'migration defaults on');
  app.run("go('assets');");
  assert.match(app.elements.get('app').innerHTML, /¥100\.00\/月/, 'assets module uses same aggregate');

  // 长按已取消 + 手势误触防护 + 详情菜单复制/删除
  const src = fs.readFileSync(APP_PATH, 'utf8');
  assert.doesNotMatch(src, /txPress|txRowMenu|oncontextmenu="return txRow/, 'no long-press handlers');
  app.run(`
    S.txs.push({id:'tx_lp',origId:'',date:todayStr()+' 10:00',type:'expense',amount:9,
      currency:'CNY',rate:1,settleCurrency:'CNY',settleAmount:9,toCurrency:'CNY',toAmount:9,
      toSettleCurrency:'CNY',toSettleAmount:9,cat1:'餐饮食品',cat2:'咖啡茶饮',account:'银行账户',
      toAccount:'',remark:'误触测试',merchant:'',tags:[],reimburse:'none',refundOf:'',noMatch:false,
      countInStats:true});
    refreshRefundMap(); go('home');
  `);
  html = app.elements.get('app').innerHTML;
  assert.doesNotMatch(html, /ontouchstart|oncontextmenu/, 'rows have no long-press attrs');
  assert.match(html, /onpointerdown="txTapStart/, 'tap guard wired');
  // 无 pointerdown 的合成 click（手势返回）不打开详情
  app.run("txTapGuard={id:'',x:0,y:0,t:0,blocked:false}; txRowClick('tx_lp',{detail:1});");
  assert.doesNotMatch(app.elements.get('sheet').innerHTML, /编辑账单/, 'synthetic click ignored');
  // 位移超阈值（滚动/手势）不打开
  app.run("txTapStart({clientX:200,clientY:300},'tx_lp'); txTapMove({clientX:120,clientY:300}); txRowClick('tx_lp',{detail:1});");
  assert.doesNotMatch(app.elements.get('sheet').innerHTML, /编辑账单/, 'moved tap ignored');
  // 边缘手势区起点不打开
  app.run("window.innerWidth=390; txTapStart({clientX:6,clientY:300},'tx_lp'); txRowClick('tx_lp',{detail:1});");
  assert.doesNotMatch(app.elements.get('sheet').innerHTML, /编辑账单/, 'edge gesture ignored');
  // 干净点按打开详情，… 菜单有复制/删除
  app.run("txTapStart({clientX:200,clientY:300},'tx_lp'); txRowClick('tx_lp',{detail:1});");
  assert.match(app.elements.get('sheet').innerHTML, /编辑账单/, 'clean tap opens detail');
  app.run('txFormMenu();');
  const picker = app.elements.get('picker').innerHTML;
  assert.match(picker, /复制账单/);
  assert.match(picker, /删除账单/);
});


test('cover3: transfer/repay no balance, line pencil, credit meta inside tall cover, icon translucent', () => {
  const app = createApp();
  app.run(`
    S.accounts.push({id:'a_cr3',name:'测试信用卡',type:'信贷账户',currency:'CNY',rate:1,
      balance:-800,balances:{CNY:-800},limit:20000,include:true,hidden:false,archived:false,
      icon:'',color:'#c8102e',badge:'cmb',iconImg:'',cover:'',coverOpacity:85,
      billingDay:23,repayDay:12,annualFeeAmount:100,annualFeeMonth:6,annualFeeDay:1,lastRepayAccount:''});
    S.accounts.push({id:'a_fx3',name:'境外账户',type:'境外账户',currency:'USD',rate:7.18,
      balance:850,balances:{USD:850,HKD:780},limit:0,include:true,hidden:false,
      archived:false,icon:'',color:'',badge:'',iconImg:'',cover:'',coverOpacity:85});
    function mk(id,type,amt,extra){
      S.txs.push(Object.assign({id:id,origId:'',date:todayStr()+' 10:00',type:type,amount:amt,
        currency:'CNY',rate:1,settleCurrency:'CNY',settleAmount:amt,toCurrency:'CNY',toAmount:amt,
        toSettleCurrency:'CNY',toSettleAmount:amt,cat1:'转账',cat2:'',account:'银行账户',
        toAccount:'支付宝',remark:'',merchant:'',tags:[],reimburse:'none',refundOf:'',noMatch:false,
        countInStats:false},extra||{}));
    }
    mk('tr3','transfer',200);
    mk('rp3','transfer',300,{toAccount:'测试信用卡',creditRepay:true});
    mk('ex3','expense',50,{cat1:'餐饮食品',cat2:'咖啡茶饮',toAccount:'',countInStats:true});
    refreshRefundMap(); save();
  `);
  // 1) 转账/还款无余额小字（通用行 + 信贷行），支出仍有
  assert.doesNotMatch(app.run("txRow(txById('tr3'))"), /amt-bal/, 'transfer row: no balance');
  assert.doesNotMatch(app.run("txRow(txById('rp3'))"), /amt-bal/, 'repay row: no balance');
  assert.equal(app.run("txBalanceText(txById('tr3'))"), '', 'transfer balance text empty');
  assert.equal(app.run("txBalanceText(txById('rp3'))"), '', 'repay balance text empty');
  assert.match(app.run("txRow(txById('ex3'))"), /amt-bal/, 'expense keeps balance line');
  assert.match(app.run("creditTxRow(txById('rp3'),acctById('a_cr3'))"), /还款/);
  assert.doesNotMatch(app.run("creditTxRow(txById('rp3'),acctById('a_cr3'))"), /amt-bal/,
    'credit repay row: no balance');
  // 内部回推不变
  assert.equal(app.run("runningBalances()['tr3'].length"), 2, 'internal running balance unchanged');

  // 2)+3) 信贷：小字在封面内、封面拉高、线条铅笔、无 emoji 铅笔
  app.run("openAcctDetail('a_cr3');");
  let html = app.elements.get('app').innerHTML;
  assert.match(html, /credit-hero credit-hero-tall/, 'taller credit cover');
  const heroEnd = html.indexOf('credit-tabs');
  assert.ok(html.indexOf('credit-meta') > html.indexOf('credit-hero-amt'), 'meta after amount');
  assert.ok(html.indexOf('credit-meta') < heroEnd, 'meta inside hero, before tabs');
  assert.match(html, /总欠款 ¥800\.00 · 可用 ¥19,200\.00 · 额度 ¥20,000\.00/, 'meta line content');
  assert.match(html, /年费 ¥100\.00/, 'annual fee in meta line');
  assert.match(html, /pencil-ic/, 'line pencil svg');
  assert.match(html, /adj-pencil-btn credit-meta-edit/, 'pencil button class');
  assert.doesNotMatch(html, /✏️/, 'no emoji pencil on credit detail');
  assert.match(html, /acct-cover-icon/, 'cover icon present');
  // 普通账户 + 子币种行铅笔
  app.run("openAcctDetail('a_fx3'); toggleAcctCurrencies('a_fx3');");
  html = app.elements.get('app').innerHTML;
  assert.match(html, /pencil-ic/, 'line pencil on normal account');
  assert.doesNotMatch(html, /✏️/, 'no emoji pencil on account detail');
  assert.ok((html.match(/adj-pencil-btn/g) || []).length >= 3, 'hero + sub-currency pencils');
  // CSS: 图标半透明、封面高度、铅笔尺寸对齐
  const css = fs.readFileSync(path.join(__dirname, '..', 'project', 'assets', 'style.css'), 'utf8');
  assert.match(css, /\.acct-cover-icon\{opacity:\.34\}/, 'cover icon semi-transparent');
  assert.match(css, /\.credit-hero-tall\{min-height:172px/, 'tall cover height');
  assert.match(css, /\.pencil-ic\{width:13px;height:13px/, 'tiny pencil');
  assert.match(css, /\.adj-pencil-btn\{display:inline-flex;align-items:center/, 'pencil aligned with text');
  assert.match(css, /\.credit-hero \.credit-meta\{[^}]*color:rgba\(255,255,255,\.85\)/, 'meta small white inside cover');
});
