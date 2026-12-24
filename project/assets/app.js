'use strict';
/* 我的记账 demo — 本地数据版 */
var EXP_CATS={
 '居住':['房租','水电燃气','物业宽带','家居维修','家具家电','住宿酒店'],
 '餐饮食品':['正餐','外卖','咖啡茶饮','零食','生鲜食材'],
 '交通出行':['公共交通','打车','火车飞机','共享出行','停车过路','车辆费用'],
 '购物消费':['服饰鞋包','数码电子','日用百货','美妆个护','运动户外'],
 '健康医疗':['门诊检查','药品','保健'],
 '休闲娱乐':['会员订阅','游戏','影音演出','健身运动'],
 '人情社交':['礼物','礼金红包','请客聚餐','伴侣','孝敬父母'],
 '学习成长':['学费课程','书籍资料','软件工具'],
 '宠物':['食品','用品','医疗'],
 '金融保险':['手续费利息','保险','税费'],
 '其他支出':[]
};
var INC_CATS={'工资薪金':[],'奖金补贴':[],'兼职外快':[],'投资收益':[],'红包礼金':[],'家庭支持':[],'二手出售':[],'其他收入':[]};
var CAT_ICON={'居住':'🏠','餐饮食品':'🍜','交通出行':'🚇','购物消费':'🛍️','健康医疗':'💊','休闲娱乐':'🎮','人情社交':'💝','学习成长':'📚','宠物':'🐱','金融保险':'🏦','其他支出':'📦','工资薪金':'💼','奖金补贴':'🎁','兼职外快':'🧑‍💻','投资收益':'📈','红包礼金':'🧧','家庭支持':'👨‍👩‍👦','二手出售':'♻️','其他收入':'💰','转账':'🔁','借款':'🤝','余额调整':'⚖️'};
var CAT_BG={'居住':'#e3f2e8','餐饮食品':'#fde8e0','交通出行':'#e0ecfd','购物消费':'#fde3ec','健康医疗':'#e6f4f1','休闲娱乐':'#ece4fb','人情社交':'#fde8f0','学习成长':'#fff3d6','宠物':'#fdeeda','金融保险':'#e8eef5','其他支出':'#f0ead9'};
var CHART_COLORS=['#f5a623','#f2795c','#7fc8a9','#6aa9e9','#b39ddb','#f2c14e','#e88bb0','#8bc34a','#4db6ac','#a1887f','#90a4ae'];
var CURRENCIES=['CNY','USD','EUR','JPY','HKD','GBP','AUD','CAD','SGD','KRW','TWD','THB'];
var CUR_SYM={CNY:'¥',USD:'$',EUR:'€',JPY:'¥',HKD:'HK$',GBP:'£',AUD:'A$',CAD:'C$',SGD:'S$',KRW:'₩',TWD:'NT$',THB:'฿'};
var ACCT_TYPES=['储蓄账户','信贷账户','投资理财','充值账户','境外账户'];
var KEYWORDS=[
 [['宝宝','对象','女朋友','男朋友'],'人情社交','伴侣'],
 [['奶茶','咖啡','星巴克','瑞幸','果茶','柠檬茶'],'餐饮食品','咖啡茶饮'],
 [['外卖'],'餐饮食品','外卖'],
 [['打车','滴滴','出租车'],'交通出行','打车'],
 [['地铁','公交'],'交通出行','公共交通'],
 [['共享单车','共享电动车'],'交通出行','共享出行'],
 [['机票','火车','高铁','动车'],'交通出行','火车飞机'],
 [['加油','停车','高速','充电'],'交通出行','车辆费用'],
 [['酒店','民宿'],'居住','住宿酒店'],
 [['房租','租金'],'居住','房租'],
 [['电费','水费','燃气','宽带','话费'],'居住','水电燃气'],
 [['耳机','手机','电脑','键盘','鼠标','充电器','平板','相机'],'购物消费','数码电子'],
 [['衣服','裤子','鞋','外套','裙子'],'购物消费','服饰鞋包'],
 [['猫砂','猫粮','狗粮'],'宠物','用品'],
 [['药品','买药'],'健康医疗','药品'],
 [['医院','门诊','体检'],'健康医疗','门诊检查'],
 [['会员','vpn','VPN','订阅'],'休闲娱乐','会员订阅'],
 [['健身','瑜伽','游泳'],'休闲娱乐','健身运动'],
 [['游戏','steam'],'休闲娱乐','游戏'],
 [['电影','演出','演唱会','门票'],'休闲娱乐','影音演出'],
 [['红包','礼金','份子'],'人情社交','礼金红包'],
 [['礼物','生日'],'人情社交','礼物'],
 [['学费','课程','培训','考试'],'学习成长','学费课程'],
 [['超市','盒马','鸡蛋','酸奶','面包','蔬菜','水果'],'餐饮食品','生鲜食材'],
 [['零食','薯片','饼干','冰激凌'],'餐饮食品','零食'],
 [['理发','剪发','护肤','化妆'],'购物消费','美妆个护'],
 [['早餐','午餐','晚餐','吃饭','食堂','面馆','火锅','烧烤'],'餐饮食品','正餐'],
 [['工资'],'工资薪金',''],[['奖金'],'奖金补贴',''],[['利息','收益'],'投资收益','']
];
function defaultAccounts(){
  function a(name,type,balance,extra){var o={id:'a_'+name,name:name,type:type,currency:'CNY',rate:1,balance:balance,limit:0,include:true,hidden:false,archived:false};if(extra)for(var k in extra)o[k]=extra[k];return o;}
  return [
   a('银行账户','储蓄账户',0),a('微信账户','储蓄账户',0),a('万事达visa','储蓄账户',0),
   a('境外账户','境外账户',0,{currency:'USD',rate:7.2,include:false}),
   a('花呗','信贷账户',0,{limit:0}),a('招商银行','信贷账户',0,{limit:0}),
   a('余额宝','投资理财',0),a('房租水电','投资理财',0),a('旅游','投资理财',0),a('宠物','投资理财',0),
   a('压箱底','投资理财',0,{include:false,hidden:true}),
   a('税务','储蓄账户',0,{include:false,archived:true}),
   a('饭卡','充值账户',0,{archived:true}),a('美团','信贷账户',0,{limit:0,archived:true}),
   a('亲情卡','储蓄账户',0,{include:false,archived:true}),a('京东白条','信贷账户',0,{limit:0,archived:true}),
   a('抖音钱包','信贷账户',0,{limit:0,archived:true}),a('沙县','充值账户',0,{include:false,archived:true}),
   a('理发卡','充值账户',0,{include:false,archived:true}),a('活钱宝','投资理财',0,{archived:true}),
   a('铁路e卡通','充值账户',0,{archived:true})
  ];
}
function seedState(){
  var txs=(window.SEED_TXS||[]).map(function(r,i){
    return {id:'s'+i,origId:r[10]||'',date:r[0],type:r[1],amount:r[2],cat1:r[3],cat2:r[4],account:r[5],remark:r[6],merchant:r[7],tags:r[8]?r[8].split(','):[],toAccount:r[9]};
  });
  return {version:1,accounts:defaultAccounts(),txs:txs,rules:{},budgets:{},
    goal:{name:'攒钱目标',target:100000,deadline:'2027-12-31',saved:0},
    customExp:{},customInc:{},seq:txs.length};
}
var S=null;
function save(){try{localStorage.setItem('myacct_v1',JSON.stringify(S));}catch(e){toast('保存失败：本地空间不足');}}
function load(){
  try{var raw=localStorage.getItem('myacct_v1');if(raw){S=JSON.parse(raw);return;}}catch(e){}
  S=seedState();save();
}
/* utils */
function $(id){return document.getElementById(id);}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function fmt(n){var v=Math.round(Math.abs(n)*100)/100;var p=v.toFixed(2).split('.');p[0]=p[0].replace(/\B(?=(\d{3})+(?!\d))/g,',');return (n<0?'-':'')+p.join('.');}
function fmt0(n){return fmt(Math.round(n));}
function pad(n){return (n<10?'0':'')+n;}
function todayStr(){var d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}
function nowStr(){var d=new Date();return todayStr()+' '+pad(d.getHours())+':'+pad(d.getMinutes());}
function monthOf(dateStr){return dateStr.slice(0,7);}
function curMonth(){return todayStr().slice(0,7);}
function toast(msg){var t=$('toast');t.textContent=msg;t.classList.remove('hidden');clearTimeout(t._h);t._h=setTimeout(function(){t.classList.add('hidden');},2400);}
function acctByName(name){for(var i=0;i<S.accounts.length;i++)if(S.accounts[i].name===name)return S.accounts[i];return null;}
function loanNet(){var n=0;S.txs.forEach(function(t){if(t.type!=='loan')return;if(t.cat2==='借入流水'||t.cat2==='收款')n+=t.amount;else if(t.cat2==='还款'||t.cat2==='借出流水')n-=t.amount;});return Math.round(n*100)/100;}
function periodSum(filter){
  var exp=0,inc=0,refund=0,count=0;
  S.txs.forEach(function(t){if(!filter(t))return;
    if(t.type==='expense'){exp+=t.amount;count++;}
    else if(t.type==='refund'){refund+=t.amount;count++;}
    else if(t.type==='income'){inc+=t.amount;count++;}
  });
  return {exp:exp-refund,expGross:exp,refund:refund,inc:inc,net:inc-(exp-refund),count:count};
}
function recommend(remark,type){
  if(!remark)return null;
  if(S.rules[remark])return S.rules[remark];
  var i,j;
  for(i=0;i<KEYWORDS.length;i++){var k=KEYWORDS[i];
    for(j=0;j<k[0].length;j++)if(remark.indexOf(k[0][j])>=0){
      var isInc=!!INC_CATS[k[1]];
      if(type==='income'&&isInc)return[k[1],k[2]];
      if(type!=='income'&&!isInc)return[k[1],k[2]];
    }}
  /* history: same remark most frequent category */
  var freq={};
  S.txs.forEach(function(t){if(t.remark===remark&&(t.type==='expense'||t.type==='income')){var key=t.cat1+'|'+t.cat2;freq[key]=(freq[key]||0)+1;}});
  var best=null,bn=0;for(var key in freq)if(freq[key]>bn){bn=freq[key];best=key;}
  if(best)return best.split('|');
  return null;
}
function expCats(){var o={};for(var k in EXP_CATS)o[k]=EXP_CATS[k].slice();for(var k2 in S.customExp){if(!o[k2])o[k2]=[];S.customExp[k2].forEach(function(c){if(o[k2].indexOf(c)<0)o[k2].push(c);});}return o;}
function incCats(){var o={};for(var k in INC_CATS)o[k]=INC_CATS[k].slice();for(var k2 in S.customInc){if(!o[k2])o[k2]=[];S.customInc[k2].forEach(function(c){if(o[k2].indexOf(c)<0)o[k2].push(c);});}return o;}

/* ---------- navigation ---------- */
var view='home', calMonth=curMonth(), calSel=todayStr();
var statMode='month', statCursor=curMonth(), statType='expense';
function go(v){view=v;render();window.scrollTo(0,0);}
function render(){
  var tabs=[['home','🏛️','首页'],['calendar','📅','日历'],['assets','👛','资产'],['mine','👤','我的']];
  $('tabbar').innerHTML=tabs.map(function(t){
    return '<button class="'+(view===t[0]||(view==='stats'&&t[0]==='calendar')?'on':'')+'" onclick="go(\''+t[0]+'\')"><span class="ti">'+t[1]+'</span>'+t[2]+'</button>';
  }).join('');
  if(view==='home')renderHome();
  else if(view==='calendar')renderCalendar();
  else if(view==='stats')renderStats();
  else if(view==='assets')renderAssets();
  else if(view==='mine')renderMine();
  else if(view==='alltx')renderAllTx();
}
function txRow(t){
  var sign='',cls='oth';
  if(t.type==='expense'){sign='-';cls='exp';}
  else if(t.type==='income'||t.type==='refund'){sign='+';cls='inc';}
  var title=t.cat1+(t.cat2?' · '+t.cat2:'');
  if(t.type==='transfer')title='转账 → '+(t.toAccount||'');
  if(t.type==='loan')title='借款 · '+t.cat2;
  if(t.type==='refund')title='退款 · '+t.cat1+(t.cat2?' · '+t.cat2:'');
  var sub=[t.date.slice(5,16),t.account,t.merchant,t.remark].filter(Boolean).join('  ');
  var tags=(t.tags||[]).map(function(x){return '<span class="tag">'+esc(x)+'</span>';}).join('');
  return '<div class="tx" onclick="openTx(\''+t.id+'\')"><div class="ic" style="background:'+(CAT_BG[t.cat1]||'#fdf0d7')+'">'+(CAT_ICON[t.cat1]||'🧾')+'</div>'+
    '<div class="mid"><div class="t1">'+esc(title)+tags+'</div><div class="t2">'+esc(sub)+'</div></div>'+
    '<div class="amt '+cls+'">'+sign+fmt(t.amount)+'</div></div>';
}
function sortedTxs(){return S.txs.slice().sort(function(a,b){return a.date<b.date?1:-1;});}

/* ---------- home ---------- */
function renderHome(){
  var m=curMonth();
  var s=periodSum(function(t){return monthOf(t.date)===m;});
  var g=S.goal, pct=g.target>0?Math.min(100,g.saved/g.target*100):0;
  var monthsLeft=Math.max(0,(new Date(g.deadline)-new Date())/(30.44*864e5));
  var perMonth=monthsLeft>0?Math.max(0,g.target-g.saved)/monthsLeft:0;
  var recent=sortedTxs().slice(0,8);
  $('app').innerHTML=
   '<div class="topbar"><div><div class="title">我的记账</div><div class="sub">'+m.replace('-','年')+'月 · 共 '+S.txs.length+' 笔账</div></div>'+
   '<button class="icon-btn" onclick="go(\'stats\')">📊</button></div>'+
   '<div class="card"><h3>¥ 本月总览<span class="more" onclick="go(\'stats\')">统计 ›</span></h3><div class="row3">'+
   '<div><div class="lab">支出</div><div class="val exp">'+fmt(s.exp)+'</div></div>'+
   '<div><div class="lab">收入</div><div class="val inc">'+fmt(s.inc)+'</div></div>'+
   '<div><div class="lab">结余</div><div class="val '+(s.net<0?'neg':'')+'">'+fmt(s.net)+'</div></div></div>'+
   (s.refund>0?'<div class="small" style="text-align:center;margin-top:8px">含退款冲减 '+fmt(s.refund)+'</div>':'')+'</div>'+
   '<div class="card" onclick="openGoal()"><h3>🚗 '+esc(g.name)+'目标<span class="more">编辑 ›</span></h3>'+
   '<div style="display:flex;justify-content:space-between"><span>已攒 <b>'+fmt0(g.saved)+'</b> / '+fmt0(g.target)+' 元</span><span class="small">'+g.deadline+' 前</span></div>'+
   '<div class="progress"><i style="width:'+pct+'%"></i></div>'+
   '<div class="small">还差 '+fmt0(Math.max(0,g.target-g.saved))+' 元 · 约 '+monthsLeft.toFixed(1)+' 个月 · 每月至少存 '+fmt0(perMonth)+' 元</div></div>'+
   '<div class="card"><h3>🧾 最近账单<span class="more" onclick="go(\'alltx\')">全部 ›</span></h3>'+
   (recent.length?recent.map(txRow).join(''):'<div class="empty">还没有账单，点右下角记一笔</div>')+'</div>';
}

/* ---------- calendar ---------- */
function shiftMonth(m,delta){var y=+m.slice(0,4),mo=+m.slice(5,7)+delta;while(mo<1){mo+=12;y--;}while(mo>12){mo-=12;y++;}return y+'-'+pad(mo);}
function renderCalendar(){
  var y=+calMonth.slice(0,4),mo=+calMonth.slice(5,7);
  var first=new Date(y,mo-1,1),startDow=first.getDay(),days=new Date(y,mo,0).getDate();
  var byDay={};
  S.txs.forEach(function(t){if(monthOf(t.date)!==calMonth)return;var d=t.date.slice(0,10);
    if(!byDay[d])byDay[d]={exp:0,inc:0};
    if(t.type==='expense')byDay[d].exp+=t.amount;
    else if(t.type==='refund')byDay[d].exp-=t.amount;
    else if(t.type==='income')byDay[d].inc+=t.amount;});
  var s=periodSum(function(t){return monthOf(t.date)===calMonth;});
  var cells='';
  for(var i=0;i<startDow;i++)cells+='<div class="cal-day dim"></div>';
  for(var d=1;d<=days;d++){
    var ds=calMonth+'-'+pad(d),v=byDay[ds],bg='#fff',inner='';
    if(v){
      var net=v.inc-v.exp;
      if(net>0)bg=v.exp>0?'#cdeeda':'#b7e6c8';
      else if(v.exp>3000)bg='#f6b8c1';else if(v.exp>800)bg='#fbd3d9';else if(v.exp>0)bg='#fde7ea';
      if(v.inc>0)inner+='<div style="color:#2e9e5b">+'+fmt0(v.inc)+'</div>';
      if(v.exp>0)inner+='<div style="color:#c0392b">-'+fmt0(v.exp)+'</div>';
      if(v.exp<0)inner+='<div style="color:#2e9e5b">+'+fmt0(-v.exp)+'</div>';
    }
    var dEl=ds===todayStr()?'<span class="today">今</span>':'<span class="d">'+d+'</span>';
    cells+='<div class="cal-day '+(ds===calSel?'sel':'')+'" style="background:'+bg+'" onclick="calSel=\''+ds+'\';renderCalendar()">'+dEl+'<div class="m">'+inner+'</div></div>';
  }
  var dayTxs=sortedTxs().filter(function(t){return t.date.slice(0,10)===calSel;});
  var daySum=periodSum(function(t){return t.date.slice(0,10)===calSel;});
  var elapsed=(calMonth===curMonth())?new Date().getDate():days;
  $('app').innerHTML=
   '<div class="cal-head"><button onclick="calMonth=shiftMonth(calMonth,-1);renderCalendar()">‹</button>'+y+'年'+mo+'月<button onclick="calMonth=shiftMonth(calMonth,1);renderCalendar()">›</button>'+
   '<button onclick="go(\'stats\')" title="统计">📊</button></div>'+
   '<div class="card"><div class="cal-week"><div>日</div><div>一</div><div>二</div><div>三</div><div>四</div><div>五</div><div>六</div></div>'+
   '<div class="cal-grid">'+cells+'</div>'+
   '<div style="display:flex;justify-content:space-between;margin-top:12px;font-size:13.5px"><span>结余 <b>'+fmt(s.net)+'</b></span><span>日均支出 <b>'+fmt(elapsed?Math.max(0,s.exp)/elapsed:0)+'</b></span></div></div>'+
   '<div class="card"><h3>📌 '+calSel.slice(5).replace('-','月')+'日<span class="more">支 '+fmt(Math.max(0,daySum.exp))+' · 收 '+fmt(daySum.inc)+'</span></h3>'+
   (dayTxs.length?dayTxs.map(txRow).join(''):'<div class="empty">这天没有账单</div>')+'</div>';
}

/* ---------- stats ---------- */
function statRange(){
  if(statMode==='all')return{label:'全部时间',test:function(){return true;},prev:null};
  if(statMode==='year'){var y=statCursor.slice(0,4);
    return{label:y+'年',test:function(t){return t.date.slice(0,4)===y;},
      prev:function(t){return t.date.slice(0,4)===String(+y-1);}};}
  if(statMode==='week'){
    var base=new Date(statCursor+'T00:00:00');var dow=(base.getDay()+6)%7;
    var mon=new Date(base);mon.setDate(base.getDate()-dow);
    var sun=new Date(mon);sun.setDate(mon.getDate()+6);
    function ds(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}
    var a=ds(mon),b=ds(sun);
    var pm=new Date(mon);pm.setDate(mon.getDate()-7);var ps=new Date(sun);ps.setDate(sun.getDate()-7);
    var pa=ds(pm),pb=ds(ps);
    return{label:a.slice(5)+' ~ '+b.slice(5),
      test:function(t){var d=t.date.slice(0,10);return d>=a&&d<=b;},
      prev:function(t){var d=t.date.slice(0,10);return d>=pa&&d<=pb;}};}
  var m=statCursor,pm2=shiftMonth(m,-1);
  return{label:m.replace('-','年')+'月',test:function(t){return monthOf(t.date)===m;},
    prev:function(t){return monthOf(t.date)===pm2;}};
}
function statShift(delta){
  if(statMode==='month')statCursor=shiftMonth(statCursor,delta);
  else if(statMode==='year')statCursor=(+statCursor.slice(0,4)+delta)+'-01';
  else if(statMode==='week'){var d=new Date(statCursor+'T00:00:00');d.setDate(d.getDate()+delta*7);
    statCursor=d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}
  renderStats();
}
function renderStats(){
  var modes=[['all','总'],['year','年'],['month','月'],['week','周']];
  var r=statRange(),s=periodSum(r.test);
  /* category aggregation */
  var agg={},prevAgg={};
  function add(map,t){var v=t.type==='refund'?-t.amount:t.amount;map[t.cat1]=(map[t.cat1]||0)+v;}
  S.txs.forEach(function(t){
    if(statType==='expense'&&(t.type==='expense'||t.type==='refund')&&r.test(t))add(agg,t);
    if(statType==='income'&&t.type==='income'&&r.test(t))add(agg,t);
    if(r.prev){
      if(statType==='expense'&&(t.type==='expense'||t.type==='refund')&&r.prev(t))add(prevAgg,t);
      if(statType==='income'&&t.type==='income'&&r.prev(t))add(prevAgg,t);
    }});
  var cats=Object.keys(agg).map(function(k){return{name:k,val:agg[k]};}).filter(function(c){return c.val>0;}).sort(function(a,b){return b.val-a.val;});
  var total=cats.reduce(function(a,c){return a+c.val;},0);
  var legend=cats.slice(0,7).map(function(c,i){
    return '<div><i style="background:'+CHART_COLORS[i%CHART_COLORS.length]+'"></i>'+esc(c.name)+'<b>'+(total?(c.val/total*100).toFixed(1):0)+'%</b></div>';}).join('');
  var rows=cats.map(function(c,i){
    var pv=prevAgg[c.name]||0,chg='';
    if(r.prev&&pv>0){var p=(c.val-pv)/pv*100;chg='<span class="'+(p>=0?'up':'down')+'">'+(p>=0?'▲':'▼')+' '+Math.abs(p).toFixed(1)+'%</span>';}
    return '<div class="cat-row"><div class="ic" style="width:38px;height:38px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:18px;background:'+(CAT_BG[c.name]||'#fdf0d7')+'">'+(CAT_ICON[c.name]||'🧾')+'</div>'+
     '<div style="flex:1"><div>'+esc(c.name)+' <span class="small">('+(total?(c.val/total*100).toFixed(1):0)+'%)</span></div>'+
     '<div class="bar"><i style="width:'+(total?c.val/total*100:0)+'%"></i></div></div>'+
     '<div style="text-align:right"><b>'+fmt(c.val)+'</b><div>'+chg+'</div></div></div>';}).join('');
  $('app').innerHTML=
   '<div class="seg">'+modes.map(function(m){return '<button class="'+(statMode===m[0]?'on':'')+'" onclick="statMode=\''+m[0]+'\';if(statMode===\'week\')statCursor=todayStr();renderStats()">'+m[1]+'</button>';}).join('')+'</div>'+
   '<div class="cal-head"><button onclick="statShift(-1)">‹</button>'+r.label+'<button onclick="statShift(1)">›</button></div>'+
   '<div class="card"><h3>¥ 收支总览</h3><div class="row3">'+
   '<div><div class="lab">支出</div><div class="val exp">'+fmt(s.exp)+'</div></div>'+
   '<div><div class="lab">收入</div><div class="val inc">'+fmt(s.inc)+'</div></div>'+
   '<div><div class="lab">结余</div><div class="val '+(s.net<0?'neg':'')+'">'+fmt(s.net)+'</div></div></div>'+
   '<div class="small" style="text-align:center;margin-top:8px">共 '+s.count+' 笔'+(s.refund>0?' · 退款冲减 '+fmt(s.refund):'')+'</div></div>'+
   '<div class="card"><h3>📈 支出趋势</h3><canvas class="chart" id="trend" height="150"></canvas></div>'+
   '<div class="card"><h3>🍩 分类统计<span class="more">一级分类</span></h3>'+
   '<div class="seg" style="margin-bottom:10px"><button class="'+(statType==='expense'?'on':'')+'" onclick="statType=\'expense\';renderStats()">支出</button>'+
   '<button class="'+(statType==='income'?'on':'')+'" onclick="statType=\'income\';renderStats()">收入</button></div>'+
   (cats.length?'<div class="donut-wrap"><canvas id="donut" width="150" height="150"></canvas><div class="legend">'+legend+'</div></div>'+rows:'<div class="empty">这个时段没有数据</div>')+'</div>';
  drawTrend(r);drawDonut(cats,total);
}
function drawTrend(r){
  var cv=$('trend');if(!cv)return;
  var buckets={},keys=[];
  S.txs.forEach(function(t){if(!r.test(t))return;if(t.type!=='expense'&&t.type!=='refund')return;
    var k=statMode==='all'||statMode==='year'?t.date.slice(0,7):t.date.slice(0,10);
    buckets[k]=(buckets[k]||0)+(t.type==='refund'?-t.amount:t.amount);});
  keys=Object.keys(buckets).sort();
  if(statMode==='month'){keys=[];var y=+statCursor.slice(0,4),mo=+statCursor.slice(5,7),days=new Date(y,mo,0).getDate();
    for(var d=1;d<=days;d++)keys.push(statCursor+'-'+pad(d));}
  var vals=keys.map(function(k){return Math.max(0,buckets[k]||0);});
  var dpr=window.devicePixelRatio||1,W=cv.clientWidth||320,H=150;
  cv.width=W*dpr;cv.height=H*dpr;var ctx=cv.getContext('2d');ctx.scale(dpr,dpr);
  var max=Math.max.apply(null,vals.concat([1]));
  ctx.strokeStyle='#f0e2c8';ctx.beginPath();ctx.moveTo(0,H-22);ctx.lineTo(W,H-22);ctx.stroke();
  if(vals.length>1){
    ctx.beginPath();
    vals.forEach(function(v,i){var x=i/(vals.length-1)*(W-8)+4,y=H-26-(v/max)*(H-48);i?ctx.lineTo(x,y):ctx.moveTo(x,y);});
    ctx.strokeStyle='#e0492f';ctx.lineWidth=2;ctx.stroke();
    ctx.lineTo(W-4,H-22);ctx.lineTo(4,H-22);ctx.closePath();
    ctx.fillStyle='rgba(224,73,47,.14)';ctx.fill();
  }
  ctx.fillStyle='#a2947a';ctx.font='11px sans-serif';
  ctx.fillText('最大 '+fmt0(max),2,13);
  if(keys.length){ctx.fillText(keys[0].slice(5),2,H-6);
    var last=keys[keys.length-1].slice(5);ctx.fillText(last,W-ctx.measureText(last).width-2,H-6);}
}
function drawDonut(cats,total){
  var cv=$('donut');if(!cv||!total)return;
  var dpr=window.devicePixelRatio||1;cv.width=150*dpr;cv.height=150*dpr;
  cv.style.width='150px';cv.style.height='150px';
  var ctx=cv.getContext('2d');ctx.scale(dpr,dpr);
  var a=-Math.PI/2;
  cats.forEach(function(c,i){var sweep=c.val/total*Math.PI*2;
    ctx.beginPath();ctx.arc(75,75,66,a,a+sweep);ctx.arc(75,75,42,a+sweep,a,true);ctx.closePath();
    ctx.fillStyle=CHART_COLORS[i%CHART_COLORS.length];ctx.fill();a+=sweep;});
  ctx.fillStyle='#9a8c74';ctx.font='12px sans-serif';ctx.textAlign='center';ctx.fillText('合计',75,72);
  ctx.fillStyle='#33302a';ctx.font='bold 15px sans-serif';ctx.fillText(fmt0(total),75,92);
}

/* ---------- assets ---------- */
function netWorth(){
  var assets=0,liab=0;
  S.accounts.forEach(function(a){if(!a.include)return;var v=a.balance*(a.rate||1);
    if(v>=0)assets+=v;else liab+=-v;});
  var ln=loanNet();if(ln>0)liab+=ln;else assets+=-ln;
  return{assets:assets,liab:liab,net:assets-liab,loan:ln};
}
var ACCT_COLOR={'储蓄账户':'#e0492f','信贷账户':'#6aa9e9','投资理财':'#f5a623','充值账户':'#7fc8a9','境外账户':'#5b8def'};
function acctRow(a){
  var sym=CUR_SYM[a.currency]||'';
  var cny=a.currency!=='CNY'?'<div class="small">≈ ¥'+fmt(a.balance*(a.rate||1))+'（汇率 '+a.rate+'）</div>':'';
  var lim=a.type==='信贷账户'&&a.limit?'<div class="small">额度 '+fmt0(a.limit)+' · 可用 '+fmt0(a.limit+a.balance)+'</div>':'';
  return '<div class="acct" onclick="openAccount(\''+a.id+'\')"><div class="ic" style="background:'+(ACCT_COLOR[a.type]||'#f5a623')+'">'+esc(a.name.slice(0,1))+'</div>'+
   '<div><div>'+esc(a.name)+(a.include?'':'<span class="badge">不计入</span>')+(a.hidden?'<span class="badge">隐藏</span>':'')+(a.archived?'<span class="badge">已归档</span>':'')+'</div>'+lim+cny+'</div>'+
   '<div class="bal">'+(a.balance<0?'-':'')+sym+fmt(Math.abs(a.balance))+'<div class="small">'+a.currency+'</div></div></div>';
}
function renderAssets(){
  var nw=netWorth();
  var groups=ACCT_TYPES.map(function(type){
    var list=S.accounts.filter(function(a){return a.type===type;});
    if(!list.length)return'';
    var sum=list.filter(function(a){return a.include;}).reduce(function(s,a){return s+a.balance*(a.rate||1);},0);
    return '<div class="card"><h3>'+type+' <span class="small">('+list.length+')</span><span class="more">¥'+fmt(sum)+'</span></h3>'+list.map(acctRow).join('')+'</div>';
  }).join('');
  $('app').innerHTML=
   '<div class="topbar"><div><div class="title">资产账户</div><div class="sub">多币种按汇率折算人民币</div></div>'+
   '<button class="icon-btn" onclick="openAccount(null)">＋</button></div>'+
   '<div class="card" style="background:linear-gradient(135deg,#ffe3ae,#ffd98a)"><div class="small" style="color:#8a6d3b">净资产（人民币）</div>'+
   '<div style="font-size:30px;font-weight:800;margin:4px 0 10px">'+fmt(nw.net)+'</div>'+
   '<div style="display:flex;gap:26px;font-size:13.5px"><span>总资产 <b>'+fmt(nw.assets)+'</b></span><span>总负债 <b>'+fmt(nw.liab)+'</b></span></div></div>'+
   '<div class="card"><div class="row3"><div><div class="lab">借入</div><div class="val">'+fmt(Math.max(0,nw.loan))+'</div></div>'+
   '<div><div class="lab">账户数</div><div class="val">'+S.accounts.length+'</div></div>'+
   '<div><div class="lab">币种数</div><div class="val">'+Object.keys(S.accounts.reduce(function(o,a){o[a.currency]=1;return o;},{})).length+'</div></div></div></div>'+
   groups+
   '<button class="btn" onclick="openAccount(null)">＋ 新建账户</button>';
}
function openAccount(id){
  var a=id?S.accounts.filter(function(x){return x.id===id;})[0]:null;
  var isNew=!a;
  if(isNew)a={id:'',name:'',type:'储蓄账户',currency:'CNY',rate:1,balance:0,limit:0,include:true,hidden:false,archived:false};
  openSheet('<div class="sheet-title">'+(isNew?'新建账户':'编辑账户')+'<button onclick="closeSheet()">✕</button></div>'+
   '<div class="field"><label>账户名称</label><input id="ac-name" value="'+esc(a.name)+'" placeholder="如：招商银行 / 香港汇丰"></div>'+
   '<div class="frow"><div class="field"><label>账户类型</label><select id="ac-type" onchange="acctTypeChange()">'+
     ACCT_TYPES.map(function(t){return '<option '+(a.type===t?'selected':'')+'>'+t+'</option>';}).join('')+'</select></div>'+
   '<div class="field"><label>币种</label><select id="ac-cur" onchange="acctCurChange()">'+
     CURRENCIES.map(function(c){return '<option '+(a.currency===c?'selected':'')+'>'+c+'</option>';}).join('')+'</select></div></div>'+
   '<div class="field" id="ac-rate-wrap"><label>对人民币汇率（1 单位外币 = ? 人民币）</label><input id="ac-rate" type="number" step="0.0001" value="'+a.rate+'"></div>'+
   '<div class="frow"><div class="field"><label>当前余额（信贷欠款填负数）</label><input id="ac-bal" type="number" step="0.01" value="'+a.balance+'"></div>'+
   '<div class="field" id="ac-limit-wrap"><label>信用额度（信贷类）</label><input id="ac-limit" type="number" step="0.01" value="'+(a.limit||0)+'"></div></div>'+
   '<div class="switch-row">计入净资产<input type="checkbox" id="ac-include" '+(a.include?'checked':'')+'></div>'+
   '<div class="switch-row">隐藏账户<input type="checkbox" id="ac-hidden" '+(a.hidden?'checked':'')+'></div>'+
   '<div class="switch-row">归档账户<input type="checkbox" id="ac-archived" '+(a.archived?'checked':'')+'></div>'+
   '<button class="btn" onclick="saveAccount(\''+a.id+'\')">保存账户</button>'+
   (isNew?'':'<div style="height:10px"></div><button class="btn danger" onclick="deleteAccount(\''+a.id+'\')">删除账户</button>'));
  acctTypeChange();acctCurChange();
}
function acctTypeChange(){
  var t=$('ac-type').value;
  $('ac-limit-wrap').style.display=t==='信贷账户'?'':'none';
  if(t==='境外账户'&&$('ac-cur').value==='CNY'){$('ac-cur').value='USD';}
  acctCurChange();
}
function acctCurChange(){$('ac-rate-wrap').style.display=$('ac-cur').value==='CNY'?'none':'';}
function saveAccount(id){
  var name=$('ac-name').value.trim();
  if(!name){toast('请填写账户名称');return;}
  var data={name:name,type:$('ac-type').value,currency:$('ac-cur').value,
    rate:$('ac-cur').value==='CNY'?1:(parseFloat($('ac-rate').value)||1),
    balance:parseFloat($('ac-bal').value)||0,limit:parseFloat($('ac-limit').value)||0,
    include:$('ac-include').checked,hidden:$('ac-hidden').checked,archived:$('ac-archived').checked};
  if(id){
    var a=S.accounts.filter(function(x){return x.id===id;})[0];
    var oldName=a.name;
    for(var k in data)a[k]=data[k];
    if(oldName!==name)S.txs.forEach(function(t){if(t.account===oldName)t.account=name;if(t.toAccount===oldName)t.toAccount=name;});
  }else{
    if(acctByName(name)){toast('已有同名账户');return;}
    data.id='a'+Date.now();S.accounts.push(data);
  }
  save();closeSheet();render();toast('账户已保存');
}
function deleteAccount(id){
  if(!confirm('确定删除这个账户？历史账单会保留账户名。'))return;
  S.accounts=S.accounts.filter(function(a){return a.id!==id;});
  save();closeSheet();render();toast('账户已删除');
}

/* ---------- mine ---------- */
function renderMine(){
  var items=[
   ['📥','导入账单','importBills()'],['📤','导出账单','openExport()'],
   ['🗂️','分类管理','openCats()'],['👛','账户管理',"go('assets')"],
   ['🚗','买车目标','openGoal()'],['🎯','预算管理','openBudget()'],
   ['🤝','借款管理','openLoans()'],['📊','统计报表',"go('stats')"],
   ['🔁','周期/分期',"toast('demo 版暂未实现，后续优化')"],['🏷️','标签管理','openTags()'],
   ['🧾','全部账单',"go('alltx')"],['⚙️','设置','openSettings()']
  ];
  $('app').innerHTML=
   '<div class="topbar"><div><div class="title">我的</div><div class="sub">已记录 '+S.txs.length+' 笔 · '+S.accounts.length+' 个账户</div></div></div>'+
   '<div class="card"><h3>常用功能</h3><div class="grid">'+
   items.map(function(i){return '<button onclick="'+i[2]+'"><span class="gi">'+i[0]+'</span>'+i[1]+'</button>';}).join('')+'</div></div>'+
   '<div class="card"><h3>数据</h3>'+
   '<div class="acct" onclick="importBills()"><div>📥 导入账单</div><div class="bal small">JSON / CSV ›</div></div>'+
   '<div class="acct" onclick="openExport()"><div>📤 导出账单</div><div class="bal small">JSON / CSV ›</div></div>'+
   '<div class="acct" onclick="openSettings()"><div>⚙️ 设置与恢复种子数据</div><div class="bal small">›</div></div></div>'+
   '<div class="small" style="text-align:center">我的记账 demo · 数据只存在这台手机上</div>';
}
function renderAllTx(){
  $('app').innerHTML=
   '<div class="topbar"><div><div class="title">全部账单</div><div class="sub">点任意一笔可编辑</div></div>'+
   '<button class="icon-btn" onclick="go(\'home\')">‹</button></div>'+
   '<input class="search" id="tx-search" placeholder="搜索备注 / 分类 / 商家 / 账户" oninput="filterTxList()">'+
   '<div class="card" id="tx-list"></div>';
  filterTxList();
}
function filterTxList(){
  var q=($('tx-search').value||'').trim();
  var list=sortedTxs().filter(function(t){
    if(!q)return true;
    return (t.remark+' '+t.cat1+' '+t.cat2+' '+t.merchant+' '+t.account+' '+(t.tags||[]).join(' ')).indexOf(q)>=0;}).slice(0,300);
  $('tx-list').innerHTML=list.length?list.map(txRow).join(''):'<div class="empty">没有匹配的账单</div>';
}

/* ---------- sheet ---------- */
function openSheet(html){$('sheet').innerHTML=html;$('sheet').classList.remove('hidden');$('sheet-mask').classList.remove('hidden');}
function closeSheet(){$('sheet').classList.add('hidden');$('sheet-mask').classList.add('hidden');}
$('sheet-mask').onclick=closeSheet;

/* ---------- add / edit tx ---------- */
var form={};
function openTx(id){
  var t=id?S.txs.filter(function(x){return x.id===id;})[0]:null;
  form=t?JSON.parse(JSON.stringify(t)):{id:'',type:'expense',amount:'',cat1:'其他支出',cat2:'',account:(S.accounts.filter(function(a){return !a.archived;})[0]||{}).name||'',toAccount:'',date:nowStr(),remark:'',merchant:'',tags:[]};
  drawTxForm(!!t);
}
function acctOptions(sel){
  return S.accounts.map(function(a){return '<option value="'+esc(a.name)+'" '+(a.name===sel?'selected':'')+'>'+esc(a.name)+'（'+a.currency+'）</option>';}).join('');
}
function drawTxForm(isEdit){
  var types=[['expense','支出'],['income','收入'],['transfer','转账']];
  if(form.type==='loan'||form.type==='refund'||form.type==='adjust')types.push([form.type,{loan:'借款',refund:'退款',adjust:'余额调整'}[form.type]]);
  var cats=form.type==='income'?incCats():expCats();
  var catChips=Object.keys(cats).map(function(c){
    return '<button class="chip '+(form.cat1===c?'on':'')+'" onclick="form.cat1=\''+c+'\';form.cat2=\'\';drawTxForm('+(isEdit?'true':'false')+')">'+(CAT_ICON[c]||'')+' '+c+'</button>';}).join('');
  var subs=(cats[form.cat1]||[]).map(function(c){
    return '<button class="chip '+(form.cat2===c?'on':'')+'" onclick="form.cat2=\''+c+'\';drawTxForm('+(isEdit?'true':'false')+')">'+c+'</button>';}).join('');
  openSheet('<div class="sheet-title">'+(isEdit?'编辑账单':'记一笔')+'<button onclick="closeSheet()">✕</button></div>'+
   '<div class="seg">'+types.map(function(t){return '<button class="'+(form.type===t[0]?'on':'')+'" onclick="form.type=\''+t[0]+'\';if(form.type===\'income\'&&!incCats()[form.cat1]){form.cat1=\'其他收入\';form.cat2=\'\';}if(form.type===\'expense\'&&!expCats()[form.cat1]){form.cat1=\'其他支出\';form.cat2=\'\';}drawTxForm('+(isEdit?'true':'false')+')">'+t[1]+'</button>';}).join('')+'</div>'+
   '<div class="field"><label>备注（先写备注，会自动推荐分类）</label><input id="f-remark" value="'+esc(form.remark)+'" placeholder="如：奶茶 / 宝宝 / 打车" oninput="onRemarkInput()"><div class="rec" id="f-rec"></div></div>'+
   '<div class="field"><label>金额</label><input id="f-amount" class="amt-input" type="number" step="0.01" inputmode="decimal" value="'+form.amount+'" placeholder="0.00"></div>'+
   (form.type==='transfer'
     ? '<div class="frow"><div class="field"><label>转出账户</label><select id="f-account">'+acctOptions(form.account)+'</select></div>'+
       '<div class="field"><label>转入账户</label><select id="f-to">'+acctOptions(form.toAccount)+'</select></div></div>'
     : '<div class="field"><label>分类</label><div class="chips">'+catChips+'</div></div>'+
       (subs?'<div class="field"><label>二级分类</label><div class="chips">'+subs+'</div></div>':'')+
       '<div class="field"><label>账户</label><select id="f-account">'+acctOptions(form.account)+'</select></div>')+
   '<div class="frow"><div class="field"><label>日期时间</label><input id="f-date" type="datetime-local" value="'+form.date.replace(' ','T').slice(0,16)+'"></div>'+
   '<div class="field"><label>商家</label><input id="f-merchant" value="'+esc(form.merchant)+'" placeholder="可选"></div></div>'+
   '<div class="field"><label>标签（逗号分隔，如：旅行）</label><input id="f-tags" value="'+esc((form.tags||[]).join(','))+'" placeholder="可选"></div>'+
   '<button class="btn" onclick="saveTx()">保存</button>'+
   (isEdit?'<div style="height:10px"></div><button class="btn danger" onclick="deleteTx()">删除这笔</button>':''));
}
function onRemarkInput(){
  form.remark=$('f-remark').value.trim();
  if(form.type!=='expense'&&form.type!=='income')return;
  var rec=recommend(form.remark,form.type);
  if(rec&&(rec[0]!==form.cat1||rec[1]!==form.cat2)){
    form.cat1=rec[0];form.cat2=rec[1]||'';
    var amt=$('f-amount').value,mer=$('f-merchant').value,tags=$('f-tags').value,dt=$('f-date').value,acc=$('f-account')?$('f-account').value:form.account;
    drawTxForm(!!form.id);
    $('f-amount').value=amt;$('f-merchant').value=mer;$('f-tags').value=tags;$('f-date').value=dt;
    if($('f-account'))$('f-account').value=acc;
    var r=$('f-rec');if(r)r.textContent='已按备注推荐：'+form.cat1+(form.cat2?' · '+form.cat2:'');
    var inp=$('f-remark');inp.focus();inp.setSelectionRange(inp.value.length,inp.value.length);
  }
}
function applyBalance(t,dir){
  var a=acctByName(t.account),b=acctByName(t.toAccount);
  if(t.type==='expense'&&a)a.balance-=dir*t.amount;
  else if((t.type==='income'||t.type==='refund')&&a)a.balance+=dir*t.amount;
  else if(t.type==='transfer'){if(a)a.balance-=dir*t.amount;if(b)b.balance+=dir*t.amount;}
  else if(t.type==='loan'&&a){
    if(t.cat2==='借入流水'||t.cat2==='收款')a.balance+=dir*t.amount;
    else a.balance-=dir*t.amount;}
  [a,b].forEach(function(x){if(x)x.balance=Math.round(x.balance*100)/100;});
}
function saveTx(){
  var amount=parseFloat($('f-amount').value);
  if(!(amount>0)){toast('请填写金额');return;}
  form.amount=Math.round(amount*100)/100;
  form.remark=$('f-remark').value.trim();
  form.merchant=$('f-merchant').value.trim();
  form.tags=$('f-tags').value.split(/[,，]/).map(function(s){return s.trim();}).filter(Boolean);
  form.date=($('f-date').value||nowStr()).replace('T',' ');
  form.account=$('f-account')?$('f-account').value:form.account;
  if(form.type==='transfer'){form.toAccount=$('f-to').value;form.cat1='转账';form.cat2='';
    if(form.account===form.toAccount){toast('转出和转入不能是同一账户');return;}}
  if(form.remark&&(form.type==='expense'||form.type==='income'))S.rules[form.remark]=[form.cat1,form.cat2];
  if(form.id){
    var old=S.txs.filter(function(x){return x.id===form.id;})[0];
    applyBalance(old,-1);
    for(var k in form)old[k]=form[k];
    applyBalance(old,1);
  }else{
    form.id='t'+Date.now()+'_'+(++S.seq);form.origId='';
    S.txs.push(JSON.parse(JSON.stringify(form)));
    applyBalance(form,1);
  }
  save();closeSheet();render();toast('已保存');
}
function deleteTx(){
  if(!confirm('确定删除这笔账单？'))return;
  var old=S.txs.filter(function(x){return x.id===form.id;})[0];
  if(old)applyBalance(old,-1);
  S.txs=S.txs.filter(function(x){return x.id!==form.id;});
  save();closeSheet();render();toast('已删除');
}

/* ---------- goal / budget / loans / tags / cats / settings ---------- */
function openGoal(){
  var g=S.goal;
  openSheet('<div class="sheet-title">🚗 买车目标<button onclick="closeSheet()">✕</button></div>'+
   '<div class="field"><label>目标名称</label><input id="g-name" value="'+esc(g.name)+'"></div>'+
   '<div class="frow"><div class="field"><label>目标金额（元）</label><input id="g-target" type="number" value="'+g.target+'"></div>'+
   '<div class="field"><label>已攒金额（元）</label><input id="g-saved" type="number" value="'+g.saved+'"></div></div>'+
   '<div class="field"><label>截止日期</label><input id="g-deadline" type="date" value="'+g.deadline+'"></div>'+
   '<div class="small" style="margin-bottom:12px">把现有存款里打算买车的部分填到「已攒金额」，首页会自动算每月至少存多少。</div>'+
   '<button class="btn" onclick="saveGoal()">保存目标</button>');
}
function saveGoal(){
  S.goal={name:$('g-name').value.trim()||'攒钱目标',target:parseFloat($('g-target').value)||100000,
    saved:parseFloat($('g-saved').value)||0,deadline:$('g-deadline').value||'2027-12-31'};
  save();closeSheet();render();toast('目标已保存');
}
function openBudget(){
  var m=curMonth(),cats=expCats();
  var spent={};
  S.txs.forEach(function(t){if(monthOf(t.date)!==m)return;
    if(t.type==='expense')spent[t.cat1]=(spent[t.cat1]||0)+t.amount;
    if(t.type==='refund')spent[t.cat1]=(spent[t.cat1]||0)-t.amount;});
  openSheet('<div class="sheet-title">🎯 本月预算<button onclick="closeSheet()">✕</button></div>'+
   Object.keys(cats).map(function(c){
     var b=S.budgets[c]||'',sp=Math.max(0,spent[c]||0);
     var pct=b?Math.min(100,sp/b*100):0;
     return '<div class="field"><label>'+(CAT_ICON[c]||'')+' '+c+' · 已花 '+fmt(sp)+(b?' / '+fmt(b):'')+'</label>'+
      (b?'<div class="progress"><i style="width:'+pct+'%;'+(sp>b?'background:#e0492f':'')+'"></i></div>':'')+
      '<input type="number" id="bud-'+c+'" value="'+b+'" placeholder="月预算（元），留空为不限"></div>';}).join('')+
   '<button class="btn" onclick="saveBudget()">保存预算</button>');
}
function saveBudget(){
  S.budgets={};
  Object.keys(expCats()).forEach(function(c){var v=parseFloat($('bud-'+c).value);if(v>0)S.budgets[c]=v;});
  save();closeSheet();toast('预算已保存');
}
function openLoans(){
  var list=sortedTxs().filter(function(t){return t.type==='loan';});
  openSheet('<div class="sheet-title">🤝 借款管理<button onclick="closeSheet()">✕</button></div>'+
   '<div class="card" style="box-shadow:none;background:#fdf0d7"><div class="small">当前净借入</div><div style="font-size:24px;font-weight:800">'+fmt(loanNet())+'</div></div>'+
   (list.length?list.map(txRow).join(''):'<div class="empty">没有借款记录</div>'));
}
function openTags(){
  var agg={};
  S.txs.forEach(function(t){(t.tags||[]).forEach(function(tag){
    if(!agg[tag])agg[tag]={n:0,exp:0};agg[tag].n++;
    if(t.type==='expense')agg[tag].exp+=t.amount;if(t.type==='refund')agg[tag].exp-=t.amount;});});
  var keys=Object.keys(agg).sort(function(a,b){return agg[b].exp-agg[a].exp;});
  openSheet('<div class="sheet-title">🏷️ 标签<button onclick="closeSheet()">✕</button></div>'+
   (keys.length?keys.map(function(k){return '<div class="acct"><div><span class="tag">'+esc(k)+'</span> '+agg[k].n+' 笔</div><div class="bal">'+fmt(agg[k].exp)+'</div></div>';}).join('')
    :'<div class="empty">还没有标签，记账时可填「旅行」等标签</div>'));
}
function openCats(){
  function block(title,cats){return '<h3 style="margin:14px 0 8px">'+title+'</h3>'+Object.keys(cats).map(function(c){
    return '<div class="acct"><div>'+(CAT_ICON[c]||'🧾')+' '+c+'</div><div class="bal small">'+cats[c].join(' · ')+'</div></div>';}).join('');}
  openSheet('<div class="sheet-title">🗂️ 分类管理<button onclick="closeSheet()">✕</button></div>'+
   '<div class="small">按消费目的分类；旅行是标签，不是分类。商家、渠道、人物单独记录。</div>'+
   block('支出分类',expCats())+block('收入分类',incCats())+
   '<h3 style="margin:16px 0 8px">新增二级分类</h3>'+
   '<div class="frow"><div class="field"><label>一级分类</label><select id="nc-parent">'+
     Object.keys(expCats()).concat(Object.keys(incCats())).map(function(c){return '<option>'+c+'</option>';}).join('')+'</select></div>'+
   '<div class="field"><label>新二级分类名</label><input id="nc-name" placeholder="如：咖啡豆"></div></div>'+
   '<button class="btn" onclick="addCat()">添加分类</button>');
}
function addCat(){
  var p=$('nc-parent').value,n=$('nc-name').value.trim();
  if(!n){toast('请填写分类名');return;}
  var store=incCats()[p]?S.customInc:S.customExp;
  if(!store[p])store[p]=[];
  if(store[p].indexOf(n)<0)store[p].push(n);
  save();openCats();toast('分类已添加');
}
function openSettings(){
  openSheet('<div class="sheet-title">⚙️ 设置<button onclick="closeSheet()">✕</button></div>'+
   '<div class="acct"><div>账单总数</div><div class="bal">'+S.txs.length+' 笔</div></div>'+
   '<div class="acct"><div>账户总数</div><div class="bal">'+S.accounts.length+' 个</div></div>'+
   '<div class="acct"><div>数据存储</div><div class="bal small">本机 localStorage</div></div>'+
   '<div style="height:14px"></div>'+
   '<button class="btn ghost" onclick="openExport()">导出全部数据备份</button><div style="height:10px"></div>'+
   '<button class="btn danger" onclick="restoreSeed()">恢复种子数据（清空当前修改）</button>');
}
function restoreSeed(){
  if(!confirm('恢复到首次导入的历史数据？当前修改会被清空。'))return;
  S=seedState();save();closeSheet();go('home');toast('已恢复种子数据');
}

/* ---------- import / export ---------- */
function openExport(){
  openSheet('<div class="sheet-title">📤 导出账单<button onclick="closeSheet()">✕</button></div>'+
   '<div class="small" style="margin-bottom:14px">导出文件会保存到手机「下载」目录。JSON 含账户与全部账单，可完整恢复；CSV 可用 Excel 打开。</div>'+
   '<button class="btn" onclick="exportJSON()">导出 JSON（完整备份）</button><div style="height:10px"></div>'+
   '<button class="btn ghost" onclick="exportCSV()">导出 CSV（账单明细）</button>');
}
function saveFileNative(name,content,mime){
  if(window.Android&&Android.saveFile){Android.saveFile(name,content,mime);}
  else{
    var a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([content],{type:mime}));
    a.download=name;a.click();setTimeout(function(){URL.revokeObjectURL(a.href);},2000);
    toast('已导出 '+name);
  }
}
function exportJSON(){
  saveFileNative('我的记账-备份-'+todayStr()+'.json',JSON.stringify(S,null,1),'application/json');
  closeSheet();
}
function csvCell(v){v=String(v==null?'':v);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;}
function exportCSV(){
  var head=['id','日期','类型','金额','一级分类','二级分类','账户','转入账户','备注','商家','标签'];
  var typeName={expense:'支出',income:'收入',transfer:'转账',loan:'借款',refund:'退款',adjust:'余额调整'};
  var lines=[head.join(',')].concat(sortedTxs().slice().reverse().map(function(t){
    return [t.origId||t.id,t.date,typeName[t.type]||t.type,t.amount,t.cat1,t.cat2,t.account,t.toAccount||'',t.remark,t.merchant,(t.tags||[]).join(';')].map(csvCell).join(',');}));
  saveFileNative('我的记账-账单-'+todayStr()+'.csv','\ufeff'+lines.join('\n'),'text/csv');
  closeSheet();
}
function importBills(){$('import-file').click();}
function parseCSV(text){
  var rows=[],row=[],cur='',q=false;
  text=text.replace(/^\ufeff/,'');
  for(var i=0;i<text.length;i++){var ch=text[i];
    if(q){if(ch==='"'){if(text[i+1]==='"'){cur+='"';i++;}else q=false;}else cur+=ch;}
    else if(ch==='"')q=true;
    else if(ch===','){row.push(cur);cur='';}
    else if(ch==='\n'){row.push(cur);rows.push(row);row=[];cur='';}
    else if(ch!=='\r')cur+=ch;}
  if(cur||row.length){row.push(cur);rows.push(row);}
  return rows;
}
function handleImport(file){
  var reader=new FileReader();
  reader.onload=function(){
    try{
      var text=reader.result,added=0,skipped=0;
      var exist={};S.txs.forEach(function(t){exist[t.id]=1;if(t.origId)exist['o_'+t.origId]=1;});
      if(/^\s*\{/.test(text)){
        var data=JSON.parse(text);
        if(data.accounts&&data.txs){
          if(!confirm('导入完整备份将覆盖当前全部数据，确定吗？'))return;
          S=data;save();render();toast('备份已恢复，共 '+S.txs.length+' 笔');return;
        }
        throw new Error('JSON 格式不对');
      }
      var rows=parseCSV(text),head=rows[0];
      var idx={};head.forEach(function(h,i){idx[h.trim()]=i;});
      var typeMap={'支出':'expense','收入':'income','转账':'transfer','借款':'loan','退款':'refund','余额调整':'adjust'};
      for(var i=1;i<rows.length;i++){var r=rows[i];if(r.length<4)continue;
        var id=r[idx['id']]||'';
        if(id&&(exist[id]||exist['o_'+id])){skipped++;continue;}
        var t={id:'t'+Date.now()+'_'+(++S.seq),origId:id,date:r[idx['日期']]||nowStr(),
          type:typeMap[r[idx['类型']]]||'expense',amount:Math.abs(parseFloat(r[idx['金额']])||0),
          cat1:r[idx['一级分类']]||'其他支出',cat2:r[idx['二级分类']]||'',
          account:r[idx['账户']]||'',toAccount:r[idx['转入账户']]||'',
          remark:r[idx['备注']]||'',merchant:r[idx['商家']]||'',
          tags:(r[idx['标签']]||'').split(';').filter(Boolean)};
        if(!t.amount){skipped++;continue;}
        S.txs.push(t);added++;
      }
      save();render();toast('导入完成：新增 '+added+' 笔，跳过重复 '+skipped+' 笔');
    }catch(e){toast('导入失败：'+e.message);}
  };
  reader.readAsText(file);
}
$('import-file').addEventListener('change',function(e){
  if(e.target.files&&e.target.files[0])handleImport(e.target.files[0]);
  e.target.value='';
});
$('fab').onclick=function(){openTx(null);};
load();render();
