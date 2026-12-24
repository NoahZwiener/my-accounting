'use strict';
/* 我的记账 v3 — 本地数据版（兼容 v1/v2 数据迁移） */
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
var CAT_BG={'居住':'rgba(163,230,190,.45)','餐饮食品':'rgba(255,205,180,.5)','交通出行':'rgba(180,212,255,.5)','购物消费':'rgba(255,194,220,.5)','健康医疗':'rgba(178,240,226,.5)','休闲娱乐':'rgba(212,196,255,.5)','人情社交':'rgba(255,205,232,.5)','学习成长':'rgba(255,231,170,.55)','宠物':'rgba(255,220,180,.55)','金融保险':'rgba(200,216,238,.55)','其他支出':'rgba(232,222,196,.55)'};
var CHART_COLORS=['#f5a623','#f2795c','#34c759','#5aa9e9','#af7ee8','#f2c14e','#e88bb0','#8bc34a','#2ec4b6','#a1887f','#90a4ae'];
var CURRENCIES=['CNY','USD','EUR','JPY','HKD','GBP','AUD','CAD','SGD','KRW','TWD','THB'];
var CUR_SYM={CNY:'¥',USD:'$',EUR:'€',JPY:'¥',HKD:'HK$',GBP:'£',AUD:'A$',CAD:'C$',SGD:'S$',KRW:'₩',TWD:'NT$',THB:'฿'};
var CUR_NAME={CNY:'人民币',USD:'美元',EUR:'欧元',JPY:'日元',HKD:'港币',GBP:'英镑',AUD:'澳元',CAD:'加元',SGD:'新加坡元',KRW:'韩元',TWD:'新台币',THB:'泰铢'};
var ACCT_TYPES=['储蓄账户','信贷账户','投资理财','充值账户','境外账户'];
var ACCT_COLORS=['#e0492f','#f59a1d','#34c759','#5aa9e9','#af7ee8','#e88bb0','#2ec4b6','#8a7a5c'];
var ACCT_ICONS=['🏦','💳','📱','💰','🌏','📈','🧧','🐷','🚗','🏠','✈️','🎓'];
var GOAL_ICONS=['🚗','🏠','✈️','🎓','💍','📱','💻','🏖️','🎯','🐷'];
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
/* 节假日：固定 + 2024-2027 农历节日实际日期；rest=法定假日标注点 */
var HOLIDAYS={};
(function(){
  var fixed={'01-01':['元旦',1],'02-14':['情人节',0],'03-08':['妇女节',0],'05-01':['劳动节',1],'05-04':['青年节',0],'06-01':['儿童节',0],'10-01':['国庆节',1],'10-02':['国庆',1],'10-03':['国庆',1],'12-24':['平安夜',0],'12-25':['圣诞节',0]};
  [2024,2025,2026,2027].forEach(function(y){for(var k in fixed)HOLIDAYS[y+'-'+k]=fixed[k];});
  var lunar={
   '2024-02-09':['除夕',1],'2024-02-10':['春节',1],'2024-02-24':['元宵节',0],'2024-04-04':['清明节',1],'2024-06-10':['端午节',1],'2024-09-17':['中秋节',1],'2024-12-21':['冬至',0],
   '2025-01-28':['除夕',1],'2025-01-29':['春节',1],'2025-02-12':['元宵节',0],'2025-04-04':['清明节',1],'2025-05-31':['端午节',1],'2025-10-06':['中秋节',1],'2025-12-21':['冬至',0],
   '2026-02-16':['除夕',1],'2026-02-17':['春节',1],'2026-03-03':['元宵节',0],'2026-04-05':['清明节',1],'2026-06-19':['端午节',1],'2026-09-25':['中秋节',1],'2026-12-22':['冬至',0],
   '2027-02-05':['除夕',1],'2027-02-06':['春节',1],'2027-02-20':['元宵节',0],'2027-04-05':['清明节',1],'2027-06-09':['端午节',1],'2027-09-15':['中秋节',1],'2027-12-22':['冬至',0]
  };
  for(var k2 in lunar)HOLIDAYS[k2]=lunar[k2];
  /* 2027 官方放假调休（国办发明电〔2026〕10号）：放假区间 + 补班日 */
  var rest2027={'2027-01-02':'元旦假期','2027-01-03':'元旦假期',
   '2027-02-07':'春节假期','2027-02-08':'春节假期','2027-02-09':'春节假期','2027-02-10':'春节假期','2027-02-11':'春节假期','2027-02-12':'春节假期','2027-02-13':'春节假期',
   '2027-04-03':'清明假期','2027-04-04':'清明假期',
   '2027-05-02':'劳动节假期','2027-05-03':'劳动节假期','2027-05-04':'劳动节假期','2027-05-05':'劳动节假期',
   '2027-10-04':'国庆假期','2027-10-05':'国庆假期','2027-10-06':'国庆假期','2027-10-07':'国庆假期'};
  for(var k3 in rest2027)if(!HOLIDAYS[k3])HOLIDAYS[k3]=[rest2027[k3],1];
})();
var WORKDAYS={'2027-01-31':1,'2027-02-14':1,'2027-05-08':1,'2027-09-26':1,'2027-10-09':1};
function defaultAccounts(){
  function a(name,type,balance,extra){var o={id:'a_'+name,name:name,type:type,currency:'CNY',rate:1,balance:balance,limit:0,include:true,hidden:false,archived:false,icon:'',color:''};if(extra)for(var k in extra)o[k]=extra[k];return o;}
  return [
   a('银行账户','储蓄账户',0,{icon:'🏦',color:'#e0492f'}),a('微信账户','储蓄账户',0,{icon:'📱',color:'#34c759'}),a('万事达visa','储蓄账户',0,{icon:'💳',color:'#5aa9e9'}),
   a('境外账户','境外账户',0,{currency:'USD',rate:7.2,include:false,icon:'🌏',color:'#5aa9e9'}),
   a('花呗','信贷账户',0,{limit:0,icon:'💳',color:'#5aa9e9'}),a('招商银行','信贷账户',0,{limit:0,icon:'🏦',color:'#e0492f'}),
   a('余额宝','投资理财',0,{icon:'📈',color:'#f59a1d'}),a('房租水电','投资理财',0,{icon:'🏠',color:'#f59a1d'}),a('旅游','投资理财',0,{icon:'✈️',color:'#f59a1d'}),a('宠物','投资理财',0,{icon:'🐱',color:'#f59a1d'}),
   a('压箱底','投资理财',0,{include:false,hidden:true,icon:'🐷',color:'#e88bb0'}),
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
    return {id:'s'+i,origId:r[10]||'',date:r[0],type:r[1],amount:r[2],cat1:r[3],cat2:r[4],account:r[5],remark:r[6],merchant:r[7],tags:r[8]?r[8].split(','):[],toAccount:r[9],reimburse:'none'};
  });
  return migrate({version:3,accounts:defaultAccounts(),txs:txs,rules:{},budgets:{},
    goals:[{id:'g_default',name:'攒钱目标',target:100000,deadline:'2027-12-31',icon:'🎯',color:'#f59a1d',allocations:[]}],
    investments:[],deposits:[],customExp:{},customInc:{},seq:txs.length,
    settings:{statTab:'overview',chartType:'wave',compare:'mom',showExp:true,showInc:true,showNet:true}});
}
/* v1 -> v2 兼容迁移：只补默认值，绝不覆盖用户已有数据 */
function migrate(s){
  if(!s||typeof s!=='object')return seedState();
  s.accounts=s.accounts||[];s.txs=s.txs||[];s.rules=s.rules||{};s.budgets=s.budgets||{};
  s.customExp=s.customExp||{};s.customInc=s.customInc||{};
  if(typeof s.seq!=='number')s.seq=s.txs.length;
  s.accounts.forEach(function(a){
    if(a.icon===undefined)a.icon='';if(a.color===undefined)a.color='';
    if(a.rate===undefined)a.rate=1;if(a.limit===undefined)a.limit=0;
    if(a.include===undefined)a.include=true;
    if(a.hidden===undefined)a.hidden=false;if(a.archived===undefined)a.archived=false;
    if(!a.currency)a.currency='CNY';
  });
  s.txs.forEach(function(t){
    if(!t.tags)t.tags=[];if(t.reimburse===undefined)t.reimburse='none';
    if(t.merchant===undefined)t.merchant='';if(t.remark===undefined)t.remark='';
    if(t.toAccount===undefined)t.toAccount='';if(t.cat2===undefined)t.cat2='';
    if(t.refundOf===undefined)t.refundOf='';
    if(t.noMatch===undefined)t.noMatch=false;
  });
  if(!s.refundMatchV){matchRefunds(s.txs);s.refundMatchV=1;}
  if(!Array.isArray(s.goals)){
    s.goals=[];
    if(s.goal&&s.goal.target){
      s.goals.push({id:'g_car',name:s.goal.name||'攒钱目标',target:s.goal.target,deadline:s.goal.deadline||'2027-12-31',
        icon:'🚗',color:'#f59a1d',allocations:s.goal.saved>0?[{account:'',amount:s.goal.saved}]:[]});
    }
  }
  s.goals.forEach(function(g){
    if(!g.id)g.id='g'+Math.random().toString(36).slice(2,9);
    if(!g.icon)g.icon='🎯';if(!g.color)g.color='#f59a1d';
    if(!Array.isArray(g.allocations))g.allocations=[];
  });
  if(!Array.isArray(s.investments))s.investments=[];
  if(!Array.isArray(s.deposits))s.deposits=[];
  if(!s.settings)s.settings={};
  var dft={statTab:'overview',chartType:'wave',compare:'mom',showExp:true,showInc:true,showNet:true};
  for(var k in dft)if(s.settings[k]===undefined)s.settings[k]=dft[k];
  s.version=3;
  return s;
}
var S=null;
function save(){try{localStorage.setItem('myacct_v1',JSON.stringify(S));}catch(e){toast('保存失败：本地空间不足');}}
function load(){
  try{var raw=localStorage.getItem('myacct_v1');
    if(raw){S=migrate(JSON.parse(raw));save();return;}}catch(e){}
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
function shiftMonth(m,delta){var y=+m.slice(0,4),mo=+m.slice(5,7)+delta;while(mo<1){mo+=12;y--;}while(mo>12){mo-=12;y++;}return y+'-'+pad(mo);}
function toast(msg){var t=$('toast');t.textContent=msg;t.classList.remove('hidden');clearTimeout(t._h);t._h=setTimeout(function(){t.classList.add('hidden');},2400);}
function acctByName(name){for(var i=0;i<S.accounts.length;i++)if(S.accounts[i].name===name)return S.accounts[i];return null;}
function acctById(id){for(var i=0;i<S.accounts.length;i++)if(S.accounts[i].id===id)return S.accounts[i];return null;}
function uid(p){return p+Date.now().toString(36)+'_'+(++S.seq);}
function loanNet(){var n=0;S.txs.forEach(function(t){if(t.type!=='loan')return;if(t.cat2==='借入流水'||t.cat2==='收款')n+=t.amount;else if(t.cat2==='还款'||t.cat2==='借出流水')n-=t.amount;});return Math.round(n*100)/100;}
/* ---------- 退款匹配 ----------
   按金额接近/相等、时间接近、同账户、同分类、同商家、备注关键词打分，
   贪心分配；一笔支出可对应多笔部分退款，累计不超过原金额。 */
function refundScore(r,e){
  if(e.date>r.date)return -1;
  var days=(new Date(r.date.replace(' ','T'))-new Date(e.date.replace(' ','T')))/864e5;
  if(days>365)return -1;
  if(r.amount>e.amount+0.005)return -1;
  var s=0;
  if(Math.abs(r.amount-e.amount)<0.005)s+=50;
  else s+=(r.amount/e.amount)*25;
  s+=Math.max(0,20-days*0.2);
  if(r.account&&r.account===e.account)s+=15;
  if(r.cat1&&r.cat1===e.cat1&&r.cat1!=='其他支出')s+=12;
  if(r.cat2&&r.cat2===e.cat2)s+=8;
  if(r.merchant&&r.merchant===e.merchant)s+=15;
  var rr=(r.remark||'').replace(/退款|退货|退押金|报销/g,'').trim();
  if(rr.length>=2&&e.remark&&e.remark.indexOf(rr)>=0)s+=20;
  else if(e.remark&&e.remark.length>=2&&r.remark&&r.remark.indexOf(e.remark)>=0)s+=20;
  return s;
}
function matchRefunds(txs){
  var exps=txs.filter(function(t){return t.type==='expense';});
  var used={};
  txs.forEach(function(t){if(t.type==='refund'&&t.refundOf)used[t.refundOf]=(used[t.refundOf]||0)+t.amount;});
  var pairs=[];
  txs.forEach(function(r){
    if(r.type!=='refund'||r.refundOf||r.noMatch)return;
    exps.forEach(function(e){
      var sc=refundScore(r,e);
      if(sc>=35)pairs.push([sc,r,e]);
    });
  });
  pairs.sort(function(a,b){return b[0]-a[0];});
  var matched=0;
  pairs.forEach(function(p){
    var r=p[1],e=p[2];
    if(r.refundOf)return;
    var u=used[e.id]||0;
    if(u+r.amount<=e.amount+0.005){
      r.refundOf=e.id;used[e.id]=u+r.amount;matched++;
    }
  });
  return matched;
}
/* expenseId -> {total, list}，render 前刷新 */
var RMAP={};
function refreshRefundMap(){
  RMAP={};
  S.txs.forEach(function(t){
    if(t.type==='refund'&&t.refundOf){
      if(!RMAP[t.refundOf])RMAP[t.refundOf]={total:0,list:[]};
      RMAP[t.refundOf].total=Math.round((RMAP[t.refundOf].total+t.amount)*100)/100;
      RMAP[t.refundOf].list.push(t);
    }
  });
}
function refundedOf(t){var m=RMAP[t.id];return m?m.total:0;}
function netExp(t){return Math.round((t.amount-refundedOf(t))*100)/100;}
function txById(id){for(var i=0;i<S.txs.length;i++)if(S.txs[i].id===id)return S.txs[i];return null;}
function periodSum(filter){
  /* 支出按净额计（原金额-已关联退款）；未关联退款在退款当期冲减；退款永不计入收入 */
  var exp=0,inc=0,refund=0,count=0;
  S.txs.forEach(function(t){if(!filter(t))return;
    if(t.type==='expense'){exp+=netExp(t);refund+=refundedOf(t);count++;}
    else if(t.type==='refund'&&!t.refundOf){exp-=t.amount;refund+=t.amount;count++;}
    else if(t.type==='income'){inc+=t.amount;count++;}
  });
  return {exp:exp,refund:refund,inc:inc,net:inc-exp,count:count};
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
  var freq={};
  S.txs.forEach(function(t){if(t.remark===remark&&(t.type==='expense'||t.type==='income')){var key=t.cat1+'|'+t.cat2;freq[key]=(freq[key]||0)+1;}});
  var best=null,bn=0;for(var key in freq)if(freq[key]>bn){bn=freq[key];best=key;}
  if(best)return best.split('|');
  return null;
}
function expCats(){var o={};for(var k in EXP_CATS)o[k]=EXP_CATS[k].slice();for(var k2 in S.customExp){if(!o[k2])o[k2]=[];S.customExp[k2].forEach(function(c){if(o[k2].indexOf(c)<0)o[k2].push(c);});}return o;}
function incCats(){var o={};for(var k in INC_CATS)o[k]=INC_CATS[k].slice();for(var k2 in S.customInc){if(!o[k2])o[k2]=[];S.customInc[k2].forEach(function(c){if(o[k2].indexOf(c)<0)o[k2].push(c);});}return o;}
function allTags(){var m={};S.txs.forEach(function(t){(t.tags||[]).forEach(function(x){m[x]=1;});});return Object.keys(m).sort();}
function sortedTxs(){return S.txs.slice().sort(function(a,b){return a.date<b.date?1:(a.date>b.date?-1:0);});}
function dateLabel(ds){
  var today=todayStr();
  var y=new Date();y.setDate(y.getDate()-1);
  var yStr=y.getFullYear()+'-'+pad(y.getMonth()+1)+'-'+pad(y.getDate());
  var d=new Date(ds+'T00:00:00');
  var wk='日一二三四五六'[d.getDay()];
  var hol=HOLIDAYS[ds];
  var base=ds===today?'今天':(ds===yStr?'昨天':(+ds.slice(5,7))+'月'+(+ds.slice(8,10))+'日');
  return base+' 周'+wk+(hol?' · '+hol[0]:'')+(WORKDAYS[ds]?' · 补班':'');
}
function txRow(t,showDate){
  var sign='',cls='oth';
  if(t.type==='expense'){sign='-';cls='exp';}
  else if(t.type==='income'||t.type==='refund'){sign='+';cls='inc';}
  var title=t.cat1+(t.cat2?' · '+t.cat2:'');
  if(t.type==='transfer')title='转账 → '+(t.toAccount||'');
  if(t.type==='loan')title='借款 · '+t.cat2;
  if(t.type==='refund')title='退款 · '+t.cat1+(t.cat2?' · '+t.cat2:'');
  if(t.type==='adjust')title='余额调整';
  var parts=[showDate?t.date.slice(0,16):t.date.slice(11,16),t.account,t.merchant,t.remark].filter(Boolean);
  var tags=(t.tags||[]).map(function(x){return '<span class="tag">'+esc(x)+'</span>';}).join('');
  if(t.reimburse==='pending')tags+='<span class="tag blue">待报销</span>';
  if(t.reimburse==='done')tags+='<span class="tag blue">已报销</span>';
  var amtHtml=sign+fmt(t.amount);
  if(t.type==='expense'&&refundedOf(t)>0){
    var net=netExp(t);
    amtHtml='-'+fmt(net);
    if(net<=0.005)tags+='<span class="tag" style="background:rgba(52,199,89,.18);color:#1f9d55">已全额退款</span>';
    else tags+='<span class="tag" style="background:rgba(52,199,89,.18);color:#1f9d55">已退 '+fmt(refundedOf(t))+'</span>';
    parts.push('原价 '+fmt(t.amount));
  }
  if(t.type==='refund'&&t.refundOf){
    var orig=txById(t.refundOf);
    if(orig)parts.push('关联 '+orig.date.slice(5,10)+' '+orig.cat1+(orig.cat2?'·'+orig.cat2:''));
  }
  return '<div class="tx" onclick="openTx(\''+t.id+'\')"><div class="ic" style="background:'+(CAT_BG[t.cat1]||'rgba(255,231,170,.55)')+'">'+(CAT_ICON[t.cat1]||'🧾')+'</div>'+
    '<div class="mid"><div class="t1">'+esc(title)+tags+'</div><div class="t2">'+esc(parts.join('  '))+'</div></div>'+
    '<div class="amt '+cls+'">'+amtHtml+'</div></div>';
}
/* 按日期分组的账单 HTML */
function groupedTxHtml(list,limit){
  if(!list.length)return '<div class="empty">没有符合条件的账单</div>';
  var shown=limit?list.slice(0,limit):list;
  var html='',curDay=null,dayExp=0,dayInc=0,buf='';
  function flush(){
    if(curDay===null)return;
    html+='<div class="date-head">'+dateLabel(curDay)+'<span class="sum">'+
      (dayInc>0?'收 '+fmt(dayInc)+'  ':'')+(dayExp!==0?'支 '+fmt(Math.max(0,dayExp)):'')+'</span></div>'+buf;
  }
  shown.forEach(function(t){
    var d=t.date.slice(0,10);
    if(d!==curDay){flush();curDay=d;dayExp=0;dayInc=0;buf='';}
    if(t.type==='expense')dayExp+=netExp(t);
    else if(t.type==='refund'&&!t.refundOf)dayExp-=t.amount;
    else if(t.type==='income')dayInc+=t.amount;
    buf+=txRow(t);
  });
  flush();
  if(limit&&list.length>limit)html+='<div class="small" style="text-align:center;padding:12px 0 4px">仅显示最近 '+limit+' 笔，共 '+list.length+' 笔</div>';
  return html;
}

/* ---------- navigation ---------- */
var view='home', calMonth=curMonth(), calSel=todayStr();
var navStack=[];
var statMode='month', statCursor=curMonth(), statType='expense';
var listTitle='全部账单';
var F={type:'all',cat1:'',tag:'',account:'',month:'',q:''};
function go(v){
  if(v===view){render();return;}
  var isTab=['home','calendar','assets','mine'].indexOf(v)>=0;
  if(isTab)navStack=[];
  else if(view&&view!==v)navStack.push(view);
  view=v;render();window.scrollTo(0,0);
}
function goBack(){
  if(!$('picker').classList.contains('hidden')){closePicker();return true;}
  if(!$('sheet').classList.contains('hidden')){closeSheet();return true;}
  if(navStack.length){view=navStack.pop();render();window.scrollTo(0,0);return true;}
  if(view!=='home'){view='home';render();window.scrollTo(0,0);return true;}
  return false;
}
var lastBackAt=0;
window.__onBack=function(){
  if(goBack()){lastBackAt=0;return 'handled';}
  var now=Date.now();
  if(now-lastBackAt<2000)return 'exit';
  lastBackAt=now;toast('再按一次退出');return 'handled';
};
function render(){
  refreshRefundMap();
  var tabOf={home:'home',list:'home',calendar:'calendar',stats:'calendar',assets:'assets',acctManage:'assets',acctDetail:'assets',loans:'assets',reimburse:'assets',invest:'assets',deposits:'assets',archived:'assets',mine:'mine',goals:'mine'};
  var cur=tabOf[view]||'home';
  var tabs=[['home','🏛️','首页'],['calendar','📅','日历'],['assets','👛','资产'],['mine','👤','我的']];
  $('tabbar').innerHTML=tabs.map(function(t){
    return '<button class="'+(cur===t[0]?'on':'')+'" onclick="go(\''+t[0]+'\')"><span class="ti">'+t[1]+'</span>'+t[2]+'</button>';
  }).join('');
  if(view==='home')renderHome();
  else if(view==='list')renderList();
  else if(view==='calendar')renderCalendar();
  else if(view==='stats')renderStats();
  else if(view==='assets')renderAssets();
  else if(view==='acctManage')renderAcctManage();
  else if(view==='acctDetail')renderAcctDetail();
  else if(view==='loans')renderLoans();
  else if(view==='reimburse')renderReimburse();
  else if(view==='invest')renderInvest();
  else if(view==='deposits')renderDeposits();
  else if(view==='archived')renderArchived();
  else if(view==='goals')renderGoals();
  else if(view==='mine')renderMine();
}
function backBar(title,sub,backView){
  return '<div class="topbar"><button class="icon-btn" onclick="go(\''+backView+'\')">‹</button>'+
   '<div style="flex:1;margin-left:12px"><div class="title" style="font-size:22px">'+esc(title)+'</div>'+
   (sub?'<div class="sub">'+esc(sub)+'</div>':'')+'</div></div>';
}

/* ---------- sheet & picker ---------- */
function openSheet(html){
  var el=$('sheet'),wasOpen=!el.classList.contains('hidden'),st=el.scrollTop;
  el.innerHTML='<div class="grab"></div>'+html;
  el.classList.remove('hidden');$('sheet-mask').classList.remove('hidden');
  el.scrollTop=wasOpen?st:0;
}
function closeSheet(){$('sheet').classList.add('hidden');$('sheet-mask').classList.add('hidden');}
function openPicker(html){
  var el=$('picker'),wasOpen=!el.classList.contains('hidden'),st=el.scrollTop;
  el.innerHTML='<div class="grab"></div>'+html;
  el.classList.remove('hidden');$('picker-mask').classList.remove('hidden');
  el.scrollTop=wasOpen?st:0;
}
function closePicker(){$('picker').classList.add('hidden');$('picker-mask').classList.add('hidden');}
$('sheet-mask').onclick=closeSheet;
$('picker-mask').onclick=closePicker;
/* 通用选项弹层：options=[{v,label,sub,icon}], cbName 全局函数名 */
var pickerCb=null,pickerOpts=[];
function pickOption(title,options,current,cb){
  pickerCb=cb;pickerOpts=options;
  openPicker('<div class="sheet-title">'+esc(title)+'<button onclick="closePicker()">✕</button></div>'+
   options.map(function(o,i){
     return '<div class="pick-row" onclick="pickerChoose('+i+')">'+(o.icon?'<span style="font-size:20px">'+o.icon+'</span>':'')+
      '<div><div>'+esc(o.label)+'</div>'+(o.sub?'<div class="small">'+esc(o.sub)+'</div>':'')+'</div>'+
      (o.v===current?'<span class="check">✓</span>':'')+'</div>';
   }).join(''));
}
function pickerChoose(i){
  var o=pickerOpts[i],cb=pickerCb;
  pickerCb=null;pickerOpts=[];
  closePicker();
  if(o&&cb)cb(o.v);
}
/* 账户选择弹层 */
function pickAccount(title,current,cb,includeArchived){
  var list=S.accounts.filter(function(a){return includeArchived||(!a.archived&&!a.hidden);});
  pickOption(title,list.map(function(a){
    return {v:a.name,label:a.name,icon:a.icon||'👛',
      sub:a.type+' · '+a.currency+' '+(CUR_SYM[a.currency]||'')+fmt(a.balance)};
  }),current,cb);
}
/* 日期时间弹层：日历 + 时分步进 */
var dpState=null;
function pickDateTime(current,cb){
  var d=current?current.slice(0,10):todayStr();
  var tm=current&&current.length>10?current.slice(11,16):'12:00';
  dpState={month:d.slice(0,7),sel:d,hour:+tm.slice(0,2),min:+tm.slice(3,5),cb:cb};
  drawDatePicker();
}
function drawDatePicker(){
  var y=+dpState.month.slice(0,4),mo=+dpState.month.slice(5,7);
  var first=new Date(y,mo-1,1),startDow=first.getDay(),days=new Date(y,mo,0).getDate();
  var cells='';
  for(var i=0;i<startDow;i++)cells+='<div class="cal-day dim"></div>';
  for(var d=1;d<=days;d++){
    var ds=dpState.month+'-'+pad(d),hol=HOLIDAYS[ds];
    var dEl=ds===todayStr()?'<span class="today">'+d+'</span>':'<span class="d">'+d+'</span>';
    cells+='<div class="cal-day '+(ds===dpState.sel?'sel':'')+'" style="min-height:48px" onclick="dpState.sel=\''+ds+'\';drawDatePicker()">'+dEl+
      (hol?'<div class="hol">'+hol[0]+'</div>':'')+'</div>';
  }
  function stepper(label,val,fn){
    return '<div style="flex:1;text-align:center"><div class="small" style="margin-bottom:5px">'+label+'</div>'+
     '<div style="display:flex;align-items:center;justify-content:center;gap:12px">'+
     '<button class="icon-btn" onclick="'+fn+'(-1)">−</button><b style="font-size:21px;min-width:34px">'+pad(val)+'</b>'+
     '<button class="icon-btn" onclick="'+fn+'(1)">＋</button></div></div>';
  }
  openPicker('<div class="sheet-title">选择日期<button onclick="closePicker()">✕</button></div>'+
   '<div class="cal-head"><button onclick="dpState.month=shiftMonth(dpState.month,-1);drawDatePicker()">‹</button>'+y+'年'+mo+'月<button onclick="dpState.month=shiftMonth(dpState.month,1);drawDatePicker()">›</button></div>'+
   '<div class="cal-week"><div class="we">日</div><div>一</div><div>二</div><div>三</div><div>四</div><div>五</div><div class="we">六</div></div>'+
   '<div class="cal-grid">'+cells+'</div>'+
   '<div style="display:flex;gap:10px;margin:16px 0 6px">'+stepper('时',dpState.hour,'dpHour')+stepper('分',dpState.min,'dpMin')+'</div>'+
   '<div style="display:flex;gap:10px;margin-top:12px"><button class="btn ghost" style="flex:1" onclick="dpToday()">今天</button>'+
   '<button class="btn" style="flex:2" onclick="dpConfirm()">确定 · '+dpState.sel.slice(5)+' '+pad(dpState.hour)+':'+pad(dpState.min)+'</button></div>');
}
function dpHour(d){dpState.hour=(dpState.hour+d+24)%24;drawDatePicker();}
function dpMin(d){dpState.min=(dpState.min+d*5+60)%60;drawDatePicker();}
function dpToday(){var n=nowStr();dpState.sel=todayStr();dpState.month=curMonth();dpState.hour=+n.slice(11,13);dpState.min=+n.slice(14,16);drawDatePicker();}
function dpConfirm(){var v=dpState.sel+' '+pad(dpState.hour)+':'+pad(dpState.min);var cb=dpState.cb;closePicker();if(cb)cb(v);}
/* 月份选择弹层 */
function pickMonth(current,cb){
  var months={},list=[];
  S.txs.forEach(function(t){months[monthOf(t.date)]=1;});
  months[curMonth()]=1;
  Object.keys(months).sort().reverse().forEach(function(m){list.push(m);});
  pickOption('选择月份',[{v:'',label:'全部月份'}].concat(list.map(function(m){
    return {v:m,label:m.replace('-','年')+'月'};})),current,cb);
}
function switchHtml(on,onclick){
  return '<button class="switch '+(on?'on':'')+'" onclick="'+onclick+'"><i></i></button>';
}

/* ---------- home ---------- */
function goalSaved(g){return (g.allocations||[]).reduce(function(s,a){return s+(+a.amount||0);},0);}
function goalCard(g){
  var saved=goalSaved(g),pct=g.target>0?Math.min(100,saved/g.target*100):0;
  var monthsLeft=g.deadline?Math.max(0,(new Date(g.deadline+'T00:00:00')-new Date())/(30.44*864e5)):0;
  var perMonth=monthsLeft>0?Math.max(0,g.target-saved)/monthsLeft:0;
  var alloc=(g.allocations||[]).filter(function(a){return a.amount>0;}).map(function(a){
    return esc(a.account||'已攒现金')+' '+fmt0(a.amount);}).join(' · ');
  return '<div class="goal-card" onclick="openGoalEdit(\''+g.id+'\')">'+
   '<div style="display:flex;align-items:center;gap:8px"><span style="font-size:21px">'+g.icon+'</span><b style="font-size:16.5px">'+esc(g.name)+'</b>'+
   '<span class="small" style="margin-left:auto">'+(g.deadline?g.deadline+' 前':'')+'</span></div>'+
   '<div style="margin-top:9px">已攒 <b style="font-size:19px">'+fmt0(saved)+'</b> <span class="small">/ '+fmt0(g.target)+' 元 · '+pct.toFixed(0)+'%</span></div>'+
   '<div class="progress"><i style="width:'+pct+'%;background:linear-gradient(90deg,'+g.color+',#ff7a45)"></i></div>'+
   '<div class="small">还差 '+fmt0(Math.max(0,g.target-saved))+' 元'+(monthsLeft>0?' · 约 '+monthsLeft.toFixed(1)+' 个月 · 每月至少存 '+fmt0(perMonth)+' 元':'')+'</div>'+
   (alloc?'<div class="small" style="margin-top:5px">💳 '+alloc+'</div>':'')+'</div>';
}
function renderHome(){
  var m=curMonth();
  var s=periodSum(function(t){return monthOf(t.date)===m;});
  var recent=sortedTxs().slice(0,15);
  var goalsHtml='';
  if(S.goals.length){
    goalsHtml='<div style="display:flex;align-items:center;padding:2px 2px 9px"><b style="font-size:16.5px">🎯 攒钱目标</b>'+
     '<button class="fchip" style="margin-left:auto" onclick="go(\'goals\')">目标管理 ›</button></div>'+
     '<div class="goal-scroll">'+S.goals.map(goalCard).join('')+'</div><div style="height:6px"></div>';
  }
  $('app').innerHTML=
   '<div class="topbar"><div><div class="title">我的记账</div><div class="sub">'+m.replace('-','年')+'月 · 共 '+S.txs.length+' 笔账</div></div></div>'+
   '<div class="card"><h3>¥ 本月总览<button class="more" onclick="openList({type:\'all\',month:\''+m+'\'},\'本月全部账单\')">查看全部 ›</button></h3><div class="row3">'+
   '<div class="tap" onclick="openList({type:\'expense\',month:\''+m+'\'},\'本月支出\')"><div class="lab">支出 ›</div><div class="val exp">'+fmt(s.exp)+'</div></div>'+
   '<div class="tap" onclick="openList({type:\'income\',month:\''+m+'\'},\'本月收入\')"><div class="lab">收入 ›</div><div class="val inc">'+fmt(s.inc)+'</div></div>'+
   '<div><div class="lab">结余</div><div class="val '+(s.net<0?'neg':'')+'">'+fmt(s.net)+'</div></div></div>'+
   (s.refund>0?'<div class="small" style="text-align:center;margin-top:8px">含退款冲减 '+fmt(s.refund)+'</div>':'')+'</div>'+
   goalsHtml+
   '<div class="card"><h3>🧾 最近账单<button class="more" onclick="openList({},\'全部账单\')">查看全部 ›</button></h3>'+
   groupedTxHtml(recent,15)+'</div>';
}

/* ---------- filtered list ---------- */
function openList(preset,title){
  F={type:'all',cat1:'',tag:'',account:'',month:'',q:''};
  if(preset)for(var k in preset)F[k]=preset[k];
  listTitle=title||'全部账单';
  go('list');
}
function filteredTxs(){
  return sortedTxs().filter(function(t){
    if(F.type==='expense'&&t.type!=='expense'&&t.type!=='refund')return false;
    if(F.type==='income'&&t.type!=='income')return false;
    if(F.type!=='all'&&F.type!=='expense'&&F.type!=='income'&&t.type!==F.type)return false;
    if(F.cat1&&t.cat1!==F.cat1)return false;
    if(F.tag&&(t.tags||[]).indexOf(F.tag)<0)return false;
    if(F.account&&t.account!==F.account&&t.toAccount!==F.account)return false;
    if(F.month&&monthOf(t.date)!==F.month)return false;
    if(F.q){
      var hay=t.remark+' '+t.cat1+' '+t.cat2+' '+t.merchant+' '+t.account+' '+(t.tags||[]).join(' ');
      if(hay.indexOf(F.q)<0)return false;
    }
    return true;
  });
}
var TYPE_NAMES={all:'全部类型',expense:'支出',income:'收入',transfer:'转账',loan:'借款',refund:'退款',adjust:'余额调整'};
function renderList(){
  var list=filteredTxs();
  var s=periodSum(function(t){return list.indexOf(t)>=0;});
  function chip(label,on,fn){return '<button class="fchip '+(on?'on':'')+'" onclick="'+fn+'">'+esc(label)+' ▾</button>';}
  var hasFilter=F.type!=='all'||F.cat1||F.tag||F.account||F.month||F.q;
  $('app').innerHTML=
   backBar(listTitle,'共 '+list.length+' 笔 · 支 '+fmt(Math.max(0,s.exp))+' · 收 '+fmt(s.inc),'home')+
   '<input class="search" id="tx-search" placeholder="搜索备注 / 分类 / 商家 / 账户" value="'+esc(F.q)+'" oninput="F.q=this.value.trim();refreshListBody()">'+
   '<div class="filter-bar">'+
   chip(TYPE_NAMES[F.type]||'全部类型',F.type!=='all','filterType()')+
   chip(F.cat1||'全部分类',!!F.cat1,'filterCat()')+
   chip(F.month?F.month.replace('-','年')+'月':'全部月份',!!F.month,'filterMonth()')+
   chip(F.tag?'🏷️ '+F.tag:'全部标签',!!F.tag,'filterTag()')+
   chip(F.account||'全部账户',!!F.account,'filterAccount()')+
   (hasFilter?'<button class="fchip" onclick="clearFilters()">✕ 清除筛选</button>':'')+
   '</div><div class="card" id="list-body">'+groupedTxHtml(list,300)+'</div>';
}
function refreshListBody(){
  var list=filteredTxs();
  var el=$('list-body');if(el)el.innerHTML=groupedTxHtml(list,300);
}
function clearFilters(){F={type:'all',cat1:'',tag:'',account:'',month:'',q:''};renderList();}
function filterType(){
  pickOption('账单类型',Object.keys(TYPE_NAMES).map(function(k){return{v:k,label:TYPE_NAMES[k]};}),F.type,
    function(v){F.type=v;renderList();});
}
function filterCat(){
  var cats=Object.keys(expCats()).concat(Object.keys(incCats()));
  pickOption('选择分类',[{v:'',label:'全部分类'}].concat(cats.map(function(c){
    return {v:c,label:c,icon:CAT_ICON[c]||'🧾'};})),F.cat1,function(v){F.cat1=v;renderList();});
}
function filterMonth(){pickMonth(F.month,function(v){F.month=v;renderList();});}
function filterTag(){
  pickOption('选择标签',[{v:'',label:'全部标签'}].concat(allTags().map(function(t){
    return {v:t,label:t,icon:'🏷️'};})),F.tag,function(v){F.tag=v;renderList();});
}
function filterAccount(){
  pickOption('选择账户',[{v:'',label:'全部账户'}].concat(S.accounts.map(function(a){
    return {v:a.name,label:a.name,icon:a.icon||'👛',sub:a.type};})),F.account,
    function(v){F.account=v;renderList();});
}

/* ---------- goals ---------- */
function renderGoals(){
  $('app').innerHTML=
   backBar('目标管理','有目标时首页才会展示目标模块','mine')+
   (S.goals.length?S.goals.map(function(g){
      return '<div style="margin-bottom:14px">'+goalCard(g)+'</div>';
    }).join(''):'<div class="card"><div class="empty">还没有攒钱目标<br>新增一个，首页就会展示进度</div></div>')+
   '<button class="btn" onclick="openGoalEdit(null)">＋ 新增目标</button>';
}
var goalForm=null;
function openGoalEdit(id){
  var g=id?S.goals.filter(function(x){return x.id===id;})[0]:null;
  goalForm=g?JSON.parse(JSON.stringify(g)):{id:'',name:'',target:'',deadline:'',icon:'🎯',color:'#f59a1d',allocations:[]};
  drawGoalForm(!!g);
}
function drawGoalForm(isEdit){
  var allocRows=goalForm.allocations.map(function(a,i){
    return '<div class="ios-row"><span class="k">'+(a.account?esc(a.account):'已攒现金')+'</span>'+
     '<input type="number" inputmode="decimal" value="'+a.amount+'" placeholder="负责金额" onchange="goalForm.allocations['+i+'].amount=parseFloat(this.value)||0;drawGoalForm('+(isEdit?'true':'false')+')">'+
     '<button class="icon-btn" style="width:30px;height:30px;font-size:13px" onclick="goalForm.allocations.splice('+i+',1);drawGoalForm('+(isEdit?'true':'false')+')">✕</button></div>';
  }).join('');
  var saved=goalForm.allocations.reduce(function(s,a){return s+(+a.amount||0);},0);
  openSheet('<div class="sheet-title">'+(isEdit?'编辑目标':'新增目标')+'<button onclick="closeSheet()">✕</button></div>'+
   '<div class="field"><label>图标</label><div class="icon-pick">'+
     GOAL_ICONS.map(function(ic){return '<button class="'+(goalForm.icon===ic?'on':'')+'" onclick="goalForm.icon=\''+ic+'\';drawGoalForm('+(isEdit?'true':'false')+')">'+ic+'</button>';}).join('')+'</div></div>'+
   '<div class="field"><label>颜色</label><div class="color-pick">'+
     ACCT_COLORS.map(function(c){return '<button class="'+(goalForm.color===c?'on':'')+'" style="background:'+c+'" onclick="goalForm.color=\''+c+'\';drawGoalForm('+(isEdit?'true':'false')+')"></button>';}).join('')+'</div></div>'+
   '<div class="ios-list">'+
   '<div class="ios-row"><span class="k">目标名称</span><input id="gf-name" value="'+esc(goalForm.name)+'" placeholder="如：买车 / 旅行基金"></div>'+
   '<div class="ios-row"><span class="k">目标金额</span><input id="gf-target" type="number" inputmode="decimal" value="'+goalForm.target+'" placeholder="元"></div>'+
   '<div class="ios-row" onclick="pickGoalDeadline()"><span class="k">截止日期</span><span class="v">'+(goalForm.deadline||'未设置')+'</span><span class="chev">›</span></div>'+
   '</div>'+
   '<h3 style="margin:4px 0 9px;font-size:15.5px">💳 账户分配 <span class="small">已分配 '+fmt0(saved)+' 元</span></h3>'+
   '<div class="small" style="margin-bottom:9px">选择哪个账户负责这个目标、负责多少金额，进度按分配汇总计算。</div>'+
   (allocRows?'<div class="ios-list">'+allocRows+'</div>':'')+
   '<button class="btn ghost" onclick="addGoalAlloc()">＋ 添加账户分配</button>'+
   '<div style="height:12px"></div><button class="btn" onclick="saveGoalForm()">保存目标</button>'+
   (isEdit?'<div style="height:10px"></div><button class="btn danger" onclick="deleteGoal()">删除目标</button>':''));
}
function pickGoalDeadline(){
  syncGoalForm();
  pickDateTime((goalForm.deadline||todayStr())+' 12:00',function(v){
    goalForm.deadline=v.slice(0,10);drawGoalForm(!!goalForm.id);});
}
function syncGoalForm(){
  if($('gf-name'))goalForm.name=$('gf-name').value.trim();
  if($('gf-target'))goalForm.target=parseFloat($('gf-target').value)||'';
}
function addGoalAlloc(){
  syncGoalForm();
  var opts=[{v:'',label:'已攒现金（不对应账户）',icon:'💵'}].concat(
    S.accounts.filter(function(a){return !a.archived;}).map(function(a){
      return {v:a.name,label:a.name,icon:a.icon||'👛',sub:a.type+' · 余额 '+fmt(a.balance)};}));
  pickOption('选择负责账户',opts,null,function(v){
    goalForm.allocations.push({account:v,amount:''});drawGoalForm(!!goalForm.id);});
}
function saveGoalForm(){
  syncGoalForm();
  if(!goalForm.name){toast('请填写目标名称');return;}
  if(!(goalForm.target>0)){toast('请填写目标金额');return;}
  goalForm.allocations=goalForm.allocations.filter(function(a){return a.amount>0;});
  if(goalForm.id){
    var g=S.goals.filter(function(x){return x.id===goalForm.id;})[0];
    for(var k in goalForm)g[k]=goalForm[k];
  }else{
    goalForm.id=uid('g');S.goals.push(JSON.parse(JSON.stringify(goalForm)));
  }
  save();closeSheet();render();toast('目标已保存');
}
function deleteGoal(){
  if(!confirm('确定删除这个目标？'))return;
  S.goals=S.goals.filter(function(g){return g.id!==goalForm.id;});
  save();closeSheet();render();toast('目标已删除');
}

/* ---------- calendar ---------- */
function renderCalendar(){
  var y=+calMonth.slice(0,4),mo=+calMonth.slice(5,7);
  var first=new Date(y,mo-1,1),startDow=first.getDay(),days=new Date(y,mo,0).getDate();
  var byDay={};
  S.txs.forEach(function(t){if(monthOf(t.date)!==calMonth)return;var d=t.date.slice(0,10);
    if(!byDay[d])byDay[d]={exp:0,inc:0};
    if(t.type==='expense')byDay[d].exp+=netExp(t);
    else if(t.type==='refund'&&!t.refundOf)byDay[d].exp-=t.amount;
    else if(t.type==='income')byDay[d].inc+=t.amount;});
  var s=periodSum(function(t){return monthOf(t.date)===calMonth;});
  var cells='';
  for(var i=0;i<startDow;i++)cells+='<div class="cal-day dim"></div>';
  for(var d=1;d<=days;d++){
    var ds=calMonth+'-'+pad(d),v=byDay[ds],bg='rgba(255,255,255,.5)',inner='';
    if(v){
      var net=v.inc-v.exp;
      if(net>0)bg='rgba(52,199,89,.28)';
      else if(v.exp>3000)bg='rgba(255,59,48,.34)';
      else if(v.exp>800)bg='rgba(255,99,99,.24)';
      else if(v.exp>0)bg='rgba(255,150,150,.17)';
      if(v.inc>0)inner+='<div style="color:#1f9d55">+'+fmt0(v.inc)+'</div>';
      if(v.exp>0)inner+='<div style="color:#d93a2b">-'+fmt0(v.exp)+'</div>';
      if(v.exp<0)inner+='<div style="color:#1f9d55">+'+fmt0(-v.exp)+'</div>';
    }
    var hol=HOLIDAYS[ds];
    var dEl=ds===todayStr()?'<span class="today">'+d+'</span>':'<span class="d">'+d+'</span>';
    cells+='<div class="cal-day '+(ds===calSel?'sel':'')+'" style="background:'+bg+'" onclick="calSel=\''+ds+'\';renderCalendar()">'+dEl+
      (WORKDAYS[ds]?'<div class="hol" style="color:#8e8e93">补班</div>':(hol?'<div class="hol">'+hol[0]+'</div>':'<div class="hol">&nbsp;</div>'))+
      (hol&&hol[1]?'<div class="dot"></div>':'')+
      '<div class="m">'+inner+'</div></div>';
  }
  var dayTxs=sortedTxs().filter(function(t){return t.date.slice(0,10)===calSel;});
  var daySum=periodSum(function(t){return t.date.slice(0,10)===calSel;});
  var elapsed=(calMonth===curMonth())?new Date().getDate():days;
  var selHol=HOLIDAYS[calSel];
  $('app').innerHTML=
   '<div class="topbar"><div><div class="title">日历</div><div class="sub">点日期看当日账单</div></div>'+
   '<button class="icon-btn" onclick="calMonth=curMonth();calSel=todayStr();renderCalendar()">今</button></div>'+
   '<div class="card"><div class="cal-head"><button onclick="calMonth=shiftMonth(calMonth,-1);renderCalendar()">‹</button>'+y+'年'+mo+'月<button onclick="calMonth=shiftMonth(calMonth,1);renderCalendar()">›</button></div>'+
   '<div class="cal-week"><div class="we">日</div><div>一</div><div>二</div><div>三</div><div>四</div><div>五</div><div class="we">六</div></div>'+
   '<div class="cal-grid">'+cells+'</div>'+
   '<div style="display:flex;justify-content:space-between;margin-top:13px;font-size:13.5px"><span>本月结余 <b>'+fmt(s.net)+'</b></span><span>日均支出 <b>'+fmt(elapsed?Math.max(0,s.exp)/elapsed:0)+'</b></span></div>'+
   '<div class="small" style="margin-top:7px">🟠 圆点为法定节假日 · 灰字「补班」为调休上班日</div></div>'+
   '<div class="card"><h3>📌 '+dateLabel(calSel)+(selHol?'':'')+'<span class="more">支 '+fmt(Math.max(0,daySum.exp))+' · 收 '+fmt(daySum.inc)+'</span></h3>'+
   (dayTxs.length?dayTxs.map(function(t){return txRow(t);}).join(''):'<div class="empty">这天没有账单</div>')+'</div>';
}

/* ---------- stats ---------- */
function statRange(){
  if(statMode==='all')return{label:'全部时间',test:function(){return true;},prev:null,yoy:null};
  if(statMode==='year'){var y=statCursor.slice(0,4);
    return{label:y+'年',test:function(t){return t.date.slice(0,4)===y;},
      prev:function(t){return t.date.slice(0,4)===String(+y-1);},
      yoy:function(t){return t.date.slice(0,4)===String(+y-1);}};}
  if(statMode==='week'){
    var base=new Date(statCursor+'T00:00:00');var dow=(base.getDay()+6)%7;
    var mon=new Date(base);mon.setDate(base.getDate()-dow);
    var sun=new Date(mon);sun.setDate(mon.getDate()+6);
    function ds(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}
    var a=ds(mon),b=ds(sun);
    var pm=new Date(mon);pm.setDate(mon.getDate()-7);var ps=new Date(sun);ps.setDate(sun.getDate()-7);
    var pa=ds(pm),pb=ds(ps);
    var ym=new Date(mon);ym.setDate(mon.getDate()-364);var ys=new Date(sun);ys.setDate(sun.getDate()-364);
    var ya=ds(ym),yb=ds(ys);
    return{label:a.slice(5)+' ~ '+b.slice(5),
      test:function(t){var d=t.date.slice(0,10);return d>=a&&d<=b;},
      prev:function(t){var d=t.date.slice(0,10);return d>=pa&&d<=pb;},
      yoy:function(t){var d=t.date.slice(0,10);return d>=ya&&d<=yb;}};}
  var m=statCursor,pm2=shiftMonth(m,-1),ym2=shiftMonth(m,-12);
  return{label:m.replace('-','年')+'月',test:function(t){return monthOf(t.date)===m;},
    prev:function(t){return monthOf(t.date)===pm2;},
    yoy:function(t){return monthOf(t.date)===ym2;}};
}
function statShift(delta){
  if(statMode==='month')statCursor=shiftMonth(statCursor,delta);
  else if(statMode==='year')statCursor=(+statCursor.slice(0,4)+delta)+'-01';
  else if(statMode==='week'){var d=new Date(statCursor+'T00:00:00');d.setDate(d.getDate()+delta*7);
    statCursor=d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}
  renderStats();
}
function openStatSettings(){
  var st=S.settings;
  function segRow(label,key,opts){
    return '<div class="field"><label>'+label+'</label><div class="seg" style="margin:0">'+
     opts.map(function(o){return '<button class="'+(st[key]===o[0]?'on':'')+'" onclick="S.settings.'+key+'=\''+o[0]+'\';save();openStatSettings();renderStats()">'+o[1]+'</button>';}).join('')+'</div></div>';
  }
  openSheet('<div class="sheet-title">⚙️ 统计设置<button onclick="closeSheet()">✕</button></div>'+
   segRow('分页形式','statTab',[['overview','总览'],['category','分类'],['tags','标签']])+
   segRow('趋势图样式','chartType',[['wave','波形图'],['line','折线图']])+
   segRow('分类对比','compare',[['mom','环比'],['yoy','同比'],['none','不显示']])+
   '<div class="ios-list">'+
   '<div class="ios-row"><span class="k">趋势显示支出</span>'+switchHtml(st.showExp,"S.settings.showExp=!S.settings.showExp;save();openStatSettings();renderStats()")+'</div>'+
   '<div class="ios-row"><span class="k">趋势显示收入</span>'+switchHtml(st.showInc,"S.settings.showInc=!S.settings.showInc;save();openStatSettings();renderStats()")+'</div>'+
   '<div class="ios-row"><span class="k">趋势显示结余</span>'+switchHtml(st.showNet,"S.settings.showNet=!S.settings.showNet;save();openStatSettings();renderStats()")+'</div>'+
   '</div><button class="btn" onclick="closeSheet()">完成</button>');
}
function renderStats(){
  var st=S.settings;
  var modes=[['all','总'],['year','年'],['month','月'],['week','周']];
  var tabs=[['overview','总览'],['category','分类'],['tags','标签']];
  var r=statRange(),s=periodSum(r.test);
  var head='<div class="topbar"><div><div class="title">统计</div><div class="sub">'+r.label+'</div></div>'+
   '<button class="icon-btn" onclick="openStatSettings()">⚙️</button></div>'+
   '<div class="seg">'+tabs.map(function(t){return '<button class="'+(st.statTab===t[0]?'on':'')+'" onclick="S.settings.statTab=\''+t[0]+'\';save();renderStats()">'+t[1]+'</button>';}).join('')+'</div>'+
   '<div class="seg">'+modes.map(function(m){return '<button class="'+(statMode===m[0]?'on':'')+'" onclick="statMode=\''+m[0]+'\';if(statMode===\'week\')statCursor=todayStr();renderStats()">'+m[1]+'</button>';}).join('')+'</div>'+
   (statMode==='all'?'':'<div class="cal-head"><button onclick="statShift(-1)">‹</button>'+r.label+'<button onclick="statShift(1)">›</button></div>');
  var body='';
  if(st.statTab==='overview'){
    /* 月账单汇总：最近12个月 */
    var months=[];
    for(var i=0;i<12;i++)months.push(shiftMonth(curMonth(),-i));
    var monthRows=months.map(function(m){
      var ms=periodSum(function(t){return monthOf(t.date)===m;});
      return '<div class="month-row" onclick="openList({month:\''+m+'\'},\''+m.replace('-','年')+'月账单\')">'+
       '<div><b>'+m.replace('-','年')+'月</b><div class="small">'+ms.count+' 笔</div></div>'+
       '<div class="mv"><div>支 <b style="color:#e0492f">'+fmt(Math.max(0,ms.exp))+'</b> · 收 <b style="color:#1f9d55">'+fmt(ms.inc)+'</b></div>'+
       '<div class="small">结余 '+fmt(ms.net)+'</div></div><span class="chev" style="margin-left:8px;color:#c7bda6">›</span></div>';
    }).join('');
    body='<div class="card"><h3>¥ 收支总览</h3><div class="row3">'+
     '<div class="tap" onclick="openList({type:\'expense\'},\'全部支出\')"><div class="lab">支出 ›</div><div class="val exp">'+fmt(s.exp)+'</div></div>'+
     '<div class="tap" onclick="openList({type:\'income\'},\'全部收入\')"><div class="lab">收入 ›</div><div class="val inc">'+fmt(s.inc)+'</div></div>'+
     '<div><div class="lab">结余</div><div class="val '+(s.net<0?'neg':'')+'">'+fmt(s.net)+'</div></div></div>'+
     '<div class="small" style="text-align:center;margin-top:8px">共 '+s.count+' 笔'+(s.refund>0?' · 退款冲减 '+fmt(s.refund):'')+'</div></div>'+
     '<div class="card"><h3>📈 '+(st.chartType==='wave'?'波形':'折线')+'趋势<button class="more" onclick="openStatSettings()">设置</button></h3>'+
     '<canvas class="chart" id="trend" height="170"></canvas>'+
     '<div class="legend-line">'+
     (st.showExp?'<span><i style="background:#ff3b30"></i>支出</span>':'')+
     (st.showInc?'<span><i style="background:#34c759"></i>收入</span>':'')+
     (st.showNet?'<span><i style="background:#f59a1d"></i>结余</span>':'')+'</div></div>'+
     '<div class="card"><h3>🗓️ 月账单汇总</h3>'+monthRows+'</div>';
  }else if(st.statTab==='category'){
    var agg={},cmpAgg={};
    var cmpTest=st.compare==='mom'?r.prev:(st.compare==='yoy'?r.yoy:null);
    function add(map,t){
      var v=t.type==='expense'?netExp(t):(t.type==='refund'?-t.amount:t.amount);
      map[t.cat1]=(map[t.cat1]||0)+v;}
    S.txs.forEach(function(t){
      var match=statType==='expense'?(t.type==='expense'||(t.type==='refund'&&!t.refundOf)):(t.type==='income');
      if(!match)return;
      if(r.test(t))add(agg,t);
      if(cmpTest&&cmpTest(t))add(cmpAgg,t);
    });
    var cats=Object.keys(agg).map(function(k){return{name:k,val:agg[k]};}).filter(function(c){return c.val>0;}).sort(function(a,b){return b.val-a.val;});
    var total=cats.reduce(function(a,c){return a+c.val;},0);
    var legend=cats.slice(0,7).map(function(c,i){
      return '<div><i style="background:'+CHART_COLORS[i%CHART_COLORS.length]+'"></i>'+esc(c.name)+'<b>'+(total?(c.val/total*100).toFixed(1):0)+'%</b></div>';}).join('');
    var cmpLabel=st.compare==='mom'?'环比':(st.compare==='yoy'?'同比':'');
    var rows=cats.map(function(c){
      var chg='';
      if(cmpTest){
        var pv=cmpAgg[c.name]||0;
        if(pv>0){var p=(c.val-pv)/pv*100;
          chg=Math.abs(p)<0.05?'<span class="flat">— 0%</span>':
            '<span class="'+(p>0?'up':'down')+'">'+(p>0?'▲':'▼')+' '+Math.abs(p).toFixed(1)+'%</span>';}
        else chg='<span class="flat">'+cmpLabel+' —</span>';
        chg='<div class="small">'+cmpLabel+' '+chg+'</div>';
      }
      return '<div class="cat-row" onclick="openList({type:\''+statType+'\',cat1:\''+c.name+'\'},\''+c.name+'账单\')">'+
       '<div class="ic" style="width:40px;height:40px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:19px;background:'+(CAT_BG[c.name]||'rgba(255,231,170,.55)')+'">'+(CAT_ICON[c.name]||'🧾')+'</div>'+
       '<div style="flex:1;min-width:0"><div>'+esc(c.name)+' <span class="small">('+(total?(c.val/total*100).toFixed(1):0)+'%)</span></div>'+
       '<div class="bar"><i style="width:'+(total?c.val/total*100:0)+'%"></i></div></div>'+
       '<div style="text-align:right"><b>'+fmt(c.val)+'</b>'+chg+'</div><span style="color:#c7bda6">›</span></div>';
    }).join('');
    body='<div class="card"><h3>🍩 分类统计<button class="more" onclick="openStatSettings()">设置</button></h3>'+
     '<div class="seg"><button class="'+(statType==='expense'?'on':'')+'" onclick="statType=\'expense\';renderStats()">支出</button>'+
     '<button class="'+(statType==='income'?'on':'')+'" onclick="statType=\'income\';renderStats()">收入</button></div>'+
     (cats.length?'<div class="donut-wrap"><canvas id="donut" width="150" height="150"></canvas><div class="legend">'+legend+'</div></div>'+rows:'<div class="empty">这个时段没有数据</div>')+'</div>';
    $('app').innerHTML=head+body;
    drawDonut(cats,total);
    return;
  }else{
    var tagAgg={};
    S.txs.forEach(function(t){if(!r.test(t))return;(t.tags||[]).forEach(function(tag){
      if(!tagAgg[tag])tagAgg[tag]={n:0,exp:0,inc:0};
      tagAgg[tag].n++;
      if(t.type==='expense')tagAgg[tag].exp+=netExp(t);
      if(t.type==='refund'&&!t.refundOf)tagAgg[tag].exp-=t.amount;
      if(t.type==='income')tagAgg[tag].inc+=t.amount;});});
    var tagKeys=Object.keys(tagAgg).sort(function(a,b){return tagAgg[b].exp-tagAgg[a].exp;});
    body='<div class="card"><h3>🏷️ 标签统计</h3>'+
     (tagKeys.length?tagKeys.map(function(k){
       var a=tagAgg[k];
       return '<div class="cat-row" onclick="openList({tag:\''+esc(k)+'\'},\'🏷️ '+esc(k)+' 账单\')">'+
        '<div class="ic" style="width:40px;height:40px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:19px;background:rgba(255,231,170,.55)">🏷️</div>'+
        '<div style="flex:1"><div><b>'+esc(k)+'</b> <span class="small">'+a.n+' 笔</span></div>'+
        '<div class="small">支出 '+fmt(Math.max(0,a.exp))+(a.inc>0?' · 收入 '+fmt(a.inc):'')+' · 净支出 '+fmt(a.exp-a.inc)+'</div></div>'+
        '<span style="color:#c7bda6">›</span></div>';
     }).join(''):'<div class="empty">这个时段没有带标签的账单<br>记账时可填「旅行」等标签</div>')+'</div>'+
     '<div class="small" style="text-align:center">点标签可看该标签下按日期分组的详细账单</div>';
  }
  $('app').innerHTML=head+body;
  if(st.statTab==='overview')drawTrend(r);
}
function drawTrend(r){
  var cv=$('trend');if(!cv)return;
  var st=S.settings;
  var buckets={};
  S.txs.forEach(function(t){if(!r.test(t))return;
    var k=statMode==='all'||statMode==='year'?t.date.slice(0,7):t.date.slice(0,10);
    if(!buckets[k])buckets[k]={exp:0,inc:0};
    if(t.type==='expense')buckets[k].exp+=netExp(t);
    else if(t.type==='refund'&&!t.refundOf)buckets[k].exp-=t.amount;
    else if(t.type==='income')buckets[k].inc+=t.amount;});
  var keys=Object.keys(buckets).sort();
  if(statMode==='month'){keys=[];var y=+statCursor.slice(0,4),mo=+statCursor.slice(5,7),days=new Date(y,mo,0).getDate();
    for(var d=1;d<=days;d++)keys.push(statCursor+'-'+pad(d));}
  if(statMode==='year'){keys=[];for(var m2=1;m2<=12;m2++)keys.push(statCursor.slice(0,4)+'-'+pad(m2));}
  var series=[];
  if(st.showExp)series.push({color:'#ff3b30',vals:keys.map(function(k){return Math.max(0,(buckets[k]||{}).exp||0);})});
  if(st.showInc)series.push({color:'#34c759',vals:keys.map(function(k){return (buckets[k]||{}).inc||0;})});
  if(st.showNet)series.push({color:'#f59a1d',vals:keys.map(function(k){var b=buckets[k]||{exp:0,inc:0};return b.inc-b.exp;})});
  var dpr=window.devicePixelRatio||1,W=cv.clientWidth||320,H=170;
  cv.width=W*dpr;cv.height=H*dpr;var ctx=cv.getContext('2d');ctx.scale(dpr,dpr);
  var max=1,min=0;
  series.forEach(function(sr){sr.vals.forEach(function(v){if(v>max)max=v;if(v<min)min=v;});});
  var top=16,bottom=H-24;
  function Y(v){return bottom-(v-min)/(max-min)*(bottom-top);}
  ctx.strokeStyle='rgba(120,100,60,.18)';ctx.lineWidth=1;
  ctx.beginPath();ctx.moveTo(0,Y(0));ctx.lineTo(W,Y(0));ctx.stroke();
  series.forEach(function(sr){
    if(sr.vals.length<2)return;
    var pts=sr.vals.map(function(v,i){return [i/(sr.vals.length-1)*(W-10)+5,Y(v)];});
    ctx.beginPath();
    if(st.chartType==='wave'){
      ctx.moveTo(pts[0][0],pts[0][1]);
      for(var i=0;i<pts.length-1;i++){
        var mx=(pts[i][0]+pts[i+1][0])/2,my=(pts[i][1]+pts[i+1][1])/2;
        ctx.quadraticCurveTo(pts[i][0],pts[i][1],mx,my);
      }
      ctx.lineTo(pts[pts.length-1][0],pts[pts.length-1][1]);
    }else{
      pts.forEach(function(p,i){i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]);});
    }
    ctx.strokeStyle=sr.color;ctx.lineWidth=2.2;ctx.lineJoin='round';ctx.stroke();
    if(st.chartType==='wave'){
      ctx.lineTo(pts[pts.length-1][0],Y(0));ctx.lineTo(pts[0][0],Y(0));ctx.closePath();
      ctx.fillStyle=sr.color+'22';ctx.fill();
    }
  });
  ctx.fillStyle='#a2947a';ctx.font='11px sans-serif';
  ctx.fillText('最大 '+fmt0(max),2,12);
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
  ctx.fillStyle='#8e8e93';ctx.font='12px sans-serif';ctx.textAlign='center';ctx.fillText('合计',75,72);
  ctx.fillStyle='#1c1c1e';ctx.font='bold 15px sans-serif';ctx.fillText(fmt0(total),75,92);
}

/* ---------- assets ---------- */
function netWorth(){
  var assets=0,liab=0;
  S.accounts.forEach(function(a){if(!a.include)return;var v=a.balance*(a.rate||1);
    if(v>=0)assets+=v;else liab+=-v;});
  var ln=loanNet();if(ln>0)liab+=ln;else assets+=-ln;
  return{assets:assets,liab:liab,net:assets-liab,loan:ln};
}
var ACCT_TYPE_COLOR={'储蓄账户':'#e0492f','信贷账户':'#5aa9e9','投资理财':'#f59a1d','充值账户':'#34c759','境外账户':'#5b8def'};
function acctIconHtml(a){
  var bg=a.color||ACCT_TYPE_COLOR[a.type]||'#f59a1d';
  return '<div class="ic" style="background:linear-gradient(145deg,'+bg+','+bg+'cc)">'+(a.icon||esc(a.name.slice(0,1)))+'</div>';
}
function acctRow(a,onclick){
  var sym=CUR_SYM[a.currency]||'';
  var cny=a.currency!=='CNY'?'<div class="small">≈ ¥'+fmt(a.balance*(a.rate||1))+'（汇率 '+a.rate+'）</div>':'';
  var lim=a.type==='信贷账户'&&a.limit?'<div class="small">额度 '+fmt0(a.limit)+' · 可用 '+fmt0(a.limit+a.balance)+'</div>':'';
  return '<div class="acct" onclick="'+onclick+'">'+acctIconHtml(a)+
   '<div style="min-width:0"><div>'+esc(a.name)+(a.include?'':'<span class="badge">不计入</span>')+(a.hidden?'<span class="badge">隐藏</span>':'')+(a.archived?'<span class="badge">已归档</span>':'')+'</div>'+lim+cny+'</div>'+
   '<div class="bal">'+(a.balance<0?'-':'')+sym+fmt(Math.abs(a.balance))+'<div class="small">'+a.currency+'</div></div></div>';
}
function renderAssets(){
  var nw=netWorth();
  var visible=S.accounts.filter(function(a){return !a.hidden&&!a.archived;});
  var hiddenCount=S.accounts.length-visible.length;
  var pending=S.txs.filter(function(t){return t.reimburse==='pending';});
  var pendingSum=pending.reduce(function(s,t){return s+netExp(t);},0);
  var invTotal=S.investments.reduce(function(s,x){return s+(+x.amount||0)*(+x.rate||1);},0);
  var depTotal=S.deposits.reduce(function(s,x){return s+(+x.principal||0)*(+x.rate||1);},0);
  var groups=ACCT_TYPES.map(function(type){
    var list=visible.filter(function(a){return a.type===type;});
    if(!list.length)return'';
    var sum=list.filter(function(a){return a.include;}).reduce(function(s,a){return s+a.balance*(a.rate||1);},0);
    return '<div class="card"><h3>'+type+' <span class="small">('+list.length+')</span><span class="more" style="background:none">¥'+fmt(sum)+'</span></h3>'+
     list.map(function(a){return acctRow(a,"openAcctDetail('"+a.id+"')");}).join('')+'</div>';
  }).join('');
  function mod(icon,title,sub,fn){
    return '<button class="mod-card" onclick="'+fn+'"><span class="mi">'+icon+'</span><span class="mt">'+title+'</span><div class="ms">'+sub+'</div></button>';
  }
  $('app').innerHTML=
   '<div class="topbar"><div><div class="title">资产</div><div class="sub">多币种按汇率折算人民币</div></div>'+
   '<button class="icon-btn" onclick="openAccount(null)">＋</button></div>'+
   '<div class="card" style="background:linear-gradient(135deg,rgba(255,227,174,.88),rgba(255,205,120,.78))"><div class="small" style="color:#8a6d3b">净资产（人民币）</div>'+
   '<div style="font-size:32px;font-weight:800;margin:4px 0 10px;letter-spacing:-.5px">'+fmt(nw.net)+'</div>'+
   '<div style="display:flex;gap:26px;font-size:13.5px"><span>总资产 <b>'+fmt(nw.assets)+'</b></span><span>总负债 <b>'+fmt(nw.liab)+'</b></span></div></div>'+
   '<div class="mod-grid" style="margin-bottom:14px">'+
   mod('👛','账户管理',S.accounts.length+' 个账户 · 增删调整',"go('acctManage')")+
   mod('🤝','借入借出','净借入 '+fmt(Math.max(0,nw.loan)),"go('loans')")+
   mod('🧾','报销','待报销 '+pending.length+' 笔 · '+fmt(pendingSum),"go('reimburse')")+
   mod('📈','投资','基金/股票/黄金 · ¥'+fmt0(invTotal),"go('invest')")+
   mod('🏦','定期','定期存款 · ¥'+fmt0(depTotal),"go('deposits')")+
   mod('🗄️','归档/隐藏',hiddenCount+' 个账户',"go('archived')")+
   '</div>'+groups+
   '<button class="btn" onclick="openAccount(null)">＋ 新建账户</button>';
}
var acctDetailId=null;
function openAcctDetail(id){acctDetailId=id;go('acctDetail');}
function renderAcctDetail(){
  var a=acctById(acctDetailId);
  if(!a){go('assets');return;}
  var list=sortedTxs().filter(function(t){return t.account===a.name||t.toAccount===a.name;});
  $('app').innerHTML=
   backBar(a.name,a.type+' · '+a.currency+' '+(CUR_NAME[a.currency]||''),'assets')+
   '<div class="card"><div class="small">当前余额</div>'+
   '<div style="font-size:30px;font-weight:800;margin:4px 0">'+(a.balance<0?'-':'')+(CUR_SYM[a.currency]||'')+fmt(Math.abs(a.balance))+'</div>'+
   (a.currency!=='CNY'?'<div class="small">≈ ¥'+fmt(a.balance*(a.rate||1))+'（汇率 '+a.rate+'）</div>':'')+
   (a.type==='信贷账户'&&a.limit?'<div class="small">额度 '+fmt0(a.limit)+' · 可用 '+fmt0(a.limit+a.balance)+'</div>':'')+
   '<div style="display:flex;gap:10px;margin-top:14px">'+
   '<button class="btn ghost" style="flex:1" onclick="openAccount(\''+a.id+'\')">编辑账户</button>'+
   '<button class="btn" style="flex:1" onclick="openAdjust(\''+a.id+'\')">调整余额</button></div></div>'+
   '<div class="card"><h3>🧾 账户账单 <span class="small">共 '+list.length+' 笔</span></h3>'+groupedTxHtml(list,300)+'</div>';
}
function renderAcctManage(){
  $('app').innerHTML=
   backBar('账户管理','增删账户、调整余额、换头像','assets')+
   ACCT_TYPES.map(function(type){
     var list=S.accounts.filter(function(a){return a.type===type;});
     if(!list.length)return'';
     return '<div class="card"><h3>'+type+' <span class="small">('+list.length+')</span></h3>'+
      list.map(function(a){return acctRow(a,"openAccount('"+a.id+"')");}).join('')+'</div>';
   }).join('')+
   '<button class="btn" onclick="openAccount(null)">＋ 新建账户</button>';
}
function renderArchived(){
  var list=S.accounts.filter(function(a){return a.hidden||a.archived;});
  $('app').innerHTML=
   backBar('归档 / 隐藏账户','这些账户不在资产主页显示','assets')+
   '<div class="card">'+(list.length?list.map(function(a){return acctRow(a,"openAccount('"+a.id+"')");}).join('')
     :'<div class="empty">没有归档或隐藏的账户</div>')+'</div>';
}
/* 账户表单 */
var acctForm=null;
function openAccount(id){
  var a=id?acctById(id):null;
  acctForm=a?JSON.parse(JSON.stringify(a)):
    {id:'',name:'',type:'储蓄账户',currency:'CNY',rate:1,balance:0,limit:0,include:true,hidden:false,archived:false,icon:'🏦',color:'#f59a1d'};
  drawAccountForm(!!a);
}
function drawAccountForm(isEdit){
  var f=acctForm;
  function rowPick(label,value,fn){
    return '<div class="ios-row" onclick="'+fn+'"><span class="k">'+label+'</span><span class="v">'+esc(value)+'</span><span class="chev">›</span></div>';
  }
  openSheet('<div class="sheet-title">'+(isEdit?'编辑账户':'新建账户')+'<button onclick="closeSheet()">✕</button></div>'+
   '<div style="display:flex;align-items:center;gap:14px;margin-bottom:14px">'+acctIconHtml(f)+
   '<div><b style="font-size:17px">'+esc(f.name||'新账户')+'</b><div class="small">'+f.type+' · '+f.currency+'</div></div></div>'+
   '<div class="field"><label>账户头像</label><div class="icon-pick">'+
     ACCT_ICONS.map(function(ic){return '<button class="'+(f.icon===ic?'on':'')+'" onclick="acctForm.icon=\''+ic+'\';syncAcctForm();drawAccountForm('+(isEdit?'true':'false')+')">'+ic+'</button>';}).join('')+'</div></div>'+
   '<div class="field"><label>头像颜色</label><div class="color-pick">'+
     ACCT_COLORS.map(function(c){return '<button class="'+(f.color===c?'on':'')+'" style="background:'+c+'" onclick="acctForm.color=\''+c+'\';syncAcctForm();drawAccountForm('+(isEdit?'true':'false')+')"></button>';}).join('')+'</div></div>'+
   '<div class="ios-list">'+
   '<div class="ios-row"><span class="k">账户名称</span><input id="ac-name" value="'+esc(f.name)+'" placeholder="如：招商银行 / 香港汇丰"></div>'+
   rowPick('账户类型',f.type,'pickAcctType()')+
   rowPick('币种',f.currency+' · '+(CUR_NAME[f.currency]||''),'pickAcctCurrency()')+
   (f.currency!=='CNY'?'<div class="ios-row"><span class="k">对人民币汇率</span><input id="ac-rate" type="number" step="0.0001" inputmode="decimal" value="'+f.rate+'"></div>':'')+
   '<div class="ios-row"><span class="k">当前余额</span><input id="ac-bal" type="number" step="0.01" inputmode="decimal" value="'+f.balance+'" placeholder="信贷欠款填负数"></div>'+
   (f.type==='信贷账户'?'<div class="ios-row"><span class="k">信用额度</span><input id="ac-limit" type="number" step="0.01" inputmode="decimal" value="'+(f.limit||0)+'"></div>':'')+
   '</div>'+
   '<div class="ios-list">'+
   '<div class="ios-row"><span class="k">计入净资产</span>'+switchHtml(f.include,"acctForm.include=!acctForm.include;syncAcctForm();drawAccountForm("+(isEdit?'true':'false')+")")+'</div>'+
   '<div class="ios-row"><span class="k">隐藏账户</span>'+switchHtml(f.hidden,"acctForm.hidden=!acctForm.hidden;syncAcctForm();drawAccountForm("+(isEdit?'true':'false')+")")+'</div>'+
   '<div class="ios-row"><span class="k">归档账户</span>'+switchHtml(f.archived,"acctForm.archived=!acctForm.archived;syncAcctForm();drawAccountForm("+(isEdit?'true':'false')+")")+'</div>'+
   '</div>'+
   '<button class="btn" onclick="saveAccount()">保存账户</button>'+
   (isEdit?'<div style="height:10px"></div><button class="btn ghost" onclick="openAdjust(\''+f.id+'\')">调整余额（生成记录）</button>'+
     '<div style="height:10px"></div><button class="btn danger" onclick="deleteAccount()">删除账户</button>':''));
}
function syncAcctForm(){
  if($('ac-name'))acctForm.name=$('ac-name').value.trim();
  if($('ac-bal'))acctForm.balance=parseFloat($('ac-bal').value)||0;
  if($('ac-rate'))acctForm.rate=parseFloat($('ac-rate').value)||1;
  if($('ac-limit'))acctForm.limit=parseFloat($('ac-limit').value)||0;
}
function pickAcctType(){
  syncAcctForm();
  pickOption('账户类型',ACCT_TYPES.map(function(t){return{v:t,label:t};}),acctForm.type,function(v){
    acctForm.type=v;
    if(v==='境外账户'&&acctForm.currency==='CNY'){acctForm.currency='USD';acctForm.rate=7.2;}
    drawAccountForm(!!acctForm.id);});
}
function pickAcctCurrency(){
  syncAcctForm();
  pickOption('选择币种',CURRENCIES.map(function(c){
    return {v:c,label:c+' · '+CUR_NAME[c],sub:'符号 '+(CUR_SYM[c]||'')};}),acctForm.currency,function(v){
    acctForm.currency=v;if(v==='CNY')acctForm.rate=1;
    drawAccountForm(!!acctForm.id);});
}
function saveAccount(){
  syncAcctForm();
  var f=acctForm;
  if(!f.name){toast('请填写账户名称');return;}
  if(f.currency==='CNY')f.rate=1;
  if(f.id){
    var a=acctById(f.id),oldName=a.name;
    for(var k in f)a[k]=f[k];
    if(oldName!==f.name){
      S.txs.forEach(function(t){if(t.account===oldName)t.account=f.name;if(t.toAccount===oldName)t.toAccount=f.name;});
      S.goals.forEach(function(g){(g.allocations||[]).forEach(function(al){if(al.account===oldName)al.account=f.name;});});
    }
  }else{
    if(acctByName(f.name)){toast('已有同名账户');return;}
    f.id=uid('a');S.accounts.push(JSON.parse(JSON.stringify(f)));
  }
  save();closeSheet();render();toast('账户已保存');
}
function deleteAccount(){
  if(!confirm('确定删除这个账户？历史账单会保留账户名。'))return;
  S.accounts=S.accounts.filter(function(a){return a.id!==acctForm.id;});
  save();closeSheet();go('assets');toast('账户已删除');
}
/* 调整余额：自动生成记录，类型可选 */
var adjustForm=null;
function openAdjust(id){
  var a=acctById(id);if(!a)return;
  adjustForm={id:id,newBalance:a.balance,type:'adjust',remark:''};
  drawAdjust();
}
function drawAdjust(){
  var a=acctById(adjustForm.id);
  var diff=Math.round((adjustForm.newBalance-a.balance)*100)/100;
  var types=[['adjust','余额调整'],['income','收入'],['expense','支出']];
  openSheet('<div class="sheet-title">⚖️ 调整余额 · '+esc(a.name)+'<button onclick="closeSheet()">✕</button></div>'+
   '<div class="ios-list">'+
   '<div class="ios-row"><span class="k">当前余额</span><span class="v">'+fmt(a.balance)+' '+a.currency+'</span></div>'+
   '<div class="ios-row"><span class="k">调整后余额</span><input id="adj-bal" type="number" step="0.01" inputmode="decimal" value="'+adjustForm.newBalance+'" onchange="adjustForm.newBalance=parseFloat(this.value)||0;drawAdjust()"></div>'+
   '<div class="ios-row"><span class="k">差额</span><span class="v" style="color:'+(diff>=0?'#1f9d55':'#e0492f')+'">'+(diff>0?'+':'')+fmt(diff)+'</span></div>'+
   '<div class="ios-row"><span class="k">备注</span><input id="adj-remark" value="'+esc(adjustForm.remark)+'" placeholder="可选，如：对账修正"></div>'+
   '</div>'+
   '<div class="field"><label>生成记录的类型</label><div class="seg" style="margin:0">'+
   types.map(function(t){return '<button class="'+(adjustForm.type===t[0]?'on':'')+'" onclick="adjustForm.type=\''+t[0]+'\';adjustForm.remark=document.getElementById(\'adj-remark\').value;drawAdjust()">'+t[1]+'</button>';}).join('')+'</div></div>'+
   '<div class="small" style="margin-bottom:12px">保存后会自动生成一条'+({adjust:'余额调整',income:'收入',expense:'支出'}[adjustForm.type])+'记录，金额为差额绝对值。</div>'+
   '<button class="btn" onclick="saveAdjust()">确认调整</button>');
}
function saveAdjust(){
  var a=acctById(adjustForm.id);if(!a)return;
  adjustForm.newBalance=parseFloat($('adj-bal').value)||0;
  adjustForm.remark=$('adj-remark').value.trim();
  var diff=Math.round((adjustForm.newBalance-a.balance)*100)/100;
  if(diff===0){toast('余额没有变化');return;}
  var type=adjustForm.type;
  if(type==='income'&&diff<0)type='expense';
  if(type==='expense'&&diff>0)type='income';
  var cat1=type==='adjust'?'余额调整':(type==='income'?'其他收入':'其他支出');
  S.txs.push({id:uid('t'),origId:'',date:nowStr(),type:type,amount:Math.abs(diff),
    cat1:cat1,cat2:'',account:a.name,toAccount:'',remark:adjustForm.remark||'手动调整余额',
    merchant:'',tags:[],reimburse:'none'});
  a.balance=Math.round(adjustForm.newBalance*100)/100;
  save();closeSheet();render();toast('余额已调整，并生成记录');
}

/* ---------- loans ---------- */
function renderLoans(){
  var list=sortedTxs().filter(function(t){return t.type==='loan';});
  var borrowed=0,lent=0;
  S.txs.forEach(function(t){if(t.type!=='loan')return;
    if(t.cat2==='借入流水')borrowed+=t.amount;
    else if(t.cat2==='还款')borrowed-=t.amount;
    else if(t.cat2==='借出流水')lent+=t.amount;
    else if(t.cat2==='收款')lent-=t.amount;});
  $('app').innerHTML=
   backBar('借入借出','借款与还款流水','assets')+
   '<div class="card"><div class="row3">'+
   '<div><div class="lab">待还借入</div><div class="val">'+fmt(Math.max(0,borrowed))+'</div></div>'+
   '<div><div class="lab">待收借出</div><div class="val">'+fmt(Math.max(0,lent))+'</div></div>'+
   '<div><div class="lab">净借入</div><div class="val">'+fmt(loanNet())+'</div></div></div></div>'+
   '<div class="card"><h3>🤝 借款流水 <span class="small">共 '+list.length+' 笔</span></h3>'+groupedTxHtml(list,200)+'</div>'+
   '<button class="btn" onclick="openLoanForm()">＋ 新增借款 / 还款</button>';
}
var loanForm=null;
function openLoanForm(){
  loanForm={kind:'借入流水',amount:'',account:(S.accounts.filter(function(a){return !a.archived;})[0]||{}).name||'',date:nowStr(),remark:''};
  drawLoanForm();
}
function drawLoanForm(){
  var kinds=['借入流水','借出流水','还款','收款'];
  openSheet('<div class="sheet-title">🤝 新增借款记录<button onclick="closeSheet()">✕</button></div>'+
   '<div class="seg">'+kinds.map(function(k){return '<button class="'+(loanForm.kind===k?'on':'')+'" onclick="loanForm.kind=\''+k+'\';syncLoanForm();drawLoanForm()">'+k.replace('流水','')+'</button>';}).join('')+'</div>'+
   '<div class="ios-list">'+
   '<div class="ios-row"><span class="k">金额</span><input id="ln-amount" type="number" step="0.01" inputmode="decimal" value="'+loanForm.amount+'" placeholder="0.00"></div>'+
   '<div class="ios-row" onclick="syncLoanForm();pickAccount(\'选择账户\',loanForm.account,function(v){loanForm.account=v;drawLoanForm();})"><span class="k">账户</span><span class="v">'+esc(loanForm.account||'请选择')+'</span><span class="chev">›</span></div>'+
   '<div class="ios-row" onclick="syncLoanForm();pickDateTime(loanForm.date,function(v){loanForm.date=v;drawLoanForm();})"><span class="k">日期</span><span class="v">'+loanForm.date+'</span><span class="chev">›</span></div>'+
   '<div class="ios-row"><span class="k">对方 / 备注</span><input id="ln-remark" value="'+esc(loanForm.remark)+'" placeholder="如：借给朋友"></div>'+
   '</div><button class="btn" onclick="saveLoanForm()">保存</button>');
}
function syncLoanForm(){
  if($('ln-amount'))loanForm.amount=$('ln-amount').value;
  if($('ln-remark'))loanForm.remark=$('ln-remark').value.trim();
}
function saveLoanForm(){
  syncLoanForm();
  var amount=parseFloat(loanForm.amount);
  if(!(amount>0)){toast('请填写金额');return;}
  var t={id:uid('t'),origId:'',date:loanForm.date,type:'loan',amount:Math.round(amount*100)/100,
    cat1:'借款',cat2:loanForm.kind,account:loanForm.account,toAccount:'',remark:loanForm.remark,
    merchant:'',tags:[],reimburse:'none'};
  S.txs.push(t);applyBalance(t,1);
  save();closeSheet();render();toast('借款记录已保存');
}

/* ---------- reimburse ---------- */
function renderReimburse(){
  var pending=sortedTxs().filter(function(t){return t.reimburse==='pending';});
  var done=sortedTxs().filter(function(t){return t.reimburse==='done';});
  var sum=pending.reduce(function(s,t){return s+netExp(t);},0);
  function row(t){
    return '<div class="tx"><div class="ic" style="background:'+(CAT_BG[t.cat1]||'rgba(255,231,170,.55)')+'">'+(CAT_ICON[t.cat1]||'🧾')+'</div>'+
     '<div class="mid" onclick="openTx(\''+t.id+'\')"><div class="t1">'+esc(t.cat1+(t.cat2?' · '+t.cat2:''))+'</div>'+
     '<div class="t2">'+esc([t.date.slice(0,10),t.account,t.remark].filter(Boolean).join('  '))+'</div></div>'+
     '<div class="amt exp">-'+fmt(netExp(t))+'</div>'+
     (t.reimburse==='pending'
       ?'<button class="btn sm" style="margin-left:8px" onclick="markReimbursed(\''+t.id+'\')">已报销</button>'
       :'<button class="btn sm ghost" style="margin-left:8px" onclick="markPending(\''+t.id+'\')">撤销</button>')+'</div>';
  }
  $('app').innerHTML=
   backBar('报销','待报销项目与状态','assets')+
   '<div class="card"><div class="small">待报销合计</div><div style="font-size:29px;font-weight:800;margin:4px 0">'+fmt(sum)+'</div>'+
   '<div class="small">'+pending.length+' 笔待报销 · '+done.length+' 笔已报销</div></div>'+
   '<div class="card"><h3>⏳ 待报销</h3>'+(pending.length?pending.map(row).join(''):'<div class="empty">没有待报销项目</div>')+'</div>'+
   (done.length?'<div class="card"><h3>✅ 已报销</h3>'+done.slice(0,50).map(row).join('')+'</div>':'')+
   '<button class="btn" onclick="openReimburseForm()">＋ 新增待报销支出</button>'+
   '<div class="small" style="text-align:center;margin-top:10px">也可以在任意支出账单编辑页打开「待报销」开关</div>';
}
function markReimbursed(id){
  var t=S.txs.filter(function(x){return x.id===id;})[0];
  if(t){t.reimburse='done';save();render();toast('已标记为已报销');}
}
function markPending(id){
  var t=S.txs.filter(function(x){return x.id===id;})[0];
  if(t){t.reimburse='pending';save();render();}
}
var reimbForm=null;
function openReimburseForm(){
  reimbForm={amount:'',cat1:'交通出行',cat2:'',account:(S.accounts.filter(function(a){return !a.archived;})[0]||{}).name||'',date:nowStr(),remark:''};
  drawReimburseForm();
}
function drawReimburseForm(){
  openSheet('<div class="sheet-title">🧾 新增待报销支出<button onclick="closeSheet()">✕</button></div>'+
   '<div class="ios-list">'+
   '<div class="ios-row"><span class="k">金额</span><input id="rb-amount" type="number" step="0.01" inputmode="decimal" value="'+reimbForm.amount+'" placeholder="0.00"></div>'+
   '<div class="ios-row" onclick="syncReimbForm();pickOption(\'选择分类\',Object.keys(expCats()).map(function(c){return{v:c,label:c,icon:CAT_ICON[c]};}),reimbForm.cat1,function(v){reimbForm.cat1=v;drawReimburseForm();})"><span class="k">分类</span><span class="v">'+esc(reimbForm.cat1)+'</span><span class="chev">›</span></div>'+
   '<div class="ios-row" onclick="syncReimbForm();pickAccount(\'选择账户\',reimbForm.account,function(v){reimbForm.account=v;drawReimburseForm();})"><span class="k">账户</span><span class="v">'+esc(reimbForm.account||'请选择')+'</span><span class="chev">›</span></div>'+
   '<div class="ios-row" onclick="syncReimbForm();pickDateTime(reimbForm.date,function(v){reimbForm.date=v;drawReimburseForm();})"><span class="k">日期</span><span class="v">'+reimbForm.date+'</span><span class="chev">›</span></div>'+
   '<div class="ios-row"><span class="k">备注</span><input id="rb-remark" value="'+esc(reimbForm.remark)+'" placeholder="如：出差打车"></div>'+
   '</div><button class="btn" onclick="saveReimburseForm()">保存为待报销</button>');
}
function syncReimbForm(){
  if($('rb-amount'))reimbForm.amount=$('rb-amount').value;
  if($('rb-remark'))reimbForm.remark=$('rb-remark').value.trim();
}
function saveReimburseForm(){
  syncReimbForm();
  var amount=parseFloat(reimbForm.amount);
  if(!(amount>0)){toast('请填写金额');return;}
  var t={id:uid('t'),origId:'',date:reimbForm.date,type:'expense',amount:Math.round(amount*100)/100,
    cat1:reimbForm.cat1,cat2:'',account:reimbForm.account,toAccount:'',remark:reimbForm.remark,
    merchant:'',tags:[],reimburse:'pending'};
  S.txs.push(t);applyBalance(t,1);
  save();closeSheet();render();toast('已添加待报销支出');
}

/* ---------- investments & deposits ---------- */
var INV_KINDS=['基金','股票','黄金','其他'];
var INV_ICON={'基金':'📊','股票':'📈','黄金':'🥇','其他':'💎'};
function groupByCurrency(list,amountOf){
  var m={};
  list.forEach(function(x){var c=x.currency||'CNY';m[c]=(m[c]||0)+amountOf(x);});
  return m;
}
function currencySummaryHtml(map,rateOf){
  return Object.keys(map).sort().map(function(c){
    var rate=rateOf?rateOf(c):1;
    return '<div class="ios-row"><span class="k">'+c+' · '+(CUR_NAME[c]||'')+'</span>'+
     '<span class="v">'+(CUR_SYM[c]||'')+fmt(map[c])+(c!=='CNY'?' <span class="small">≈ ¥'+fmt(map[c]*rate)+'</span>':'')+'</span></div>';
  }).join('');
}
function renderInvest(){
  var totalCny=S.investments.reduce(function(s,x){return s+(+x.amount||0)*(+x.rate||1);},0);
  var costCny=S.investments.reduce(function(s,x){return s+(+x.cost||0)*(+x.rate||1);},0);
  var byCur=groupByCurrency(S.investments,function(x){return +x.amount||0;});
  var rates={};S.investments.forEach(function(x){rates[x.currency||'CNY']=+x.rate||1;});
  var groups=INV_KINDS.map(function(kind){
    var list=S.investments.filter(function(x){return x.kind===kind;});
    if(!list.length)return'';
    var sub=list.reduce(function(s,x){return s+(+x.amount||0)*(+x.rate||1);},0);
    return '<div class="card"><h3>'+INV_ICON[kind]+' '+kind+' <span class="small">('+list.length+')</span><span class="more" style="background:none">¥'+fmt(sub)+'</span></h3>'+
     list.map(function(x){
       var profit=(+x.amount||0)-(+x.cost||0);
       return '<div class="acct" onclick="openInvestForm(\''+x.id+'\')"><div class="ic" style="background:linear-gradient(145deg,#f59a1d,#f57c1f)">'+INV_ICON[kind]+'</div>'+
        '<div style="min-width:0"><div>'+esc(x.name)+'<span class="badge">'+x.currency+'</span></div>'+
        '<div class="small">成本 '+(CUR_SYM[x.currency]||'')+fmt(x.cost||0)+
        (x.shares?' · 份额/股数 '+x.shares:'')+(x.price?' · 现价 '+x.price:'')+'</div>'+
        '<div class="small" style="color:'+(profit>=0?'#1f9d55':'#e0492f')+'">浮动盈亏 '+(profit>=0?'+':'')+fmt(profit)+'</div></div>'+
        '<div class="bal">'+(CUR_SYM[x.currency]||'')+fmt(x.amount||0)+
        (x.currency!=='CNY'?'<div class="small">≈ ¥'+fmt((+x.amount||0)*(+x.rate||1))+'</div>':'')+'</div></div>';
     }).join('')+'</div>';
  }).join('');
  $('app').innerHTML=
   backBar('投资','基金 · 股票 · 黄金 · 其他','assets')+
   '<div class="card"><div class="small">投资总市值（折算人民币）</div>'+
   '<div style="font-size:30px;font-weight:800;margin:4px 0">¥'+fmt(totalCny)+'</div>'+
   '<div class="small">总成本 ¥'+fmt(costCny)+' · 浮动盈亏 <b style="color:'+(totalCny-costCny>=0?'#1f9d55':'#e0492f')+'">'+(totalCny-costCny>=0?'+':'')+fmt(totalCny-costCny)+'</b></div>'+
   (S.investments.length?'<div class="ios-list" style="margin:13px 0 0">'+currencySummaryHtml(byCur,function(c){return rates[c]||1;})+'</div>':'')+'</div>'+
   (groups||'<div class="card"><div class="empty">还没有投资记录<br>添加基金、股票、黄金等持仓，支持多币种</div></div>')+
   '<button class="btn" onclick="openInvestForm(null)">＋ 新增投资</button>';
}
var invForm=null;
function openInvestForm(id){
  var x=id?S.investments.filter(function(v){return v.id===id;})[0]:null;
  invForm=x?JSON.parse(JSON.stringify(x)):{id:'',kind:'基金',name:'',currency:'CNY',rate:1,amount:'',cost:'',shares:'',price:''};
  drawInvestForm(!!x);
}
function drawInvestForm(isEdit){
  var f=invForm;
  openSheet('<div class="sheet-title">'+(isEdit?'编辑投资':'新增投资')+'<button onclick="closeSheet()">✕</button></div>'+
   '<div class="seg">'+INV_KINDS.map(function(k){return '<button class="'+(f.kind===k?'on':'')+'" onclick="invForm.kind=\''+k+'\';syncInvForm();drawInvestForm('+(isEdit?'true':'false')+')">'+INV_ICON[k]+' '+k+'</button>';}).join('')+'</div>'+
   '<div class="ios-list">'+
   '<div class="ios-row"><span class="k">名称</span><input id="iv-name" value="'+esc(f.name)+'" placeholder="如：沪深300 / 积存金"></div>'+
   '<div class="ios-row" onclick="syncInvForm();pickOption(\'选择币种\',CURRENCIES.map(function(c){return{v:c,label:c+\' · \'+CUR_NAME[c]};}),invForm.currency,function(v){invForm.currency=v;if(v===\'CNY\')invForm.rate=1;drawInvestForm('+(isEdit?'true':'false')+');})"><span class="k">币种</span><span class="v">'+f.currency+' · '+(CUR_NAME[f.currency]||'')+'</span><span class="chev">›</span></div>'+
   (f.currency!=='CNY'?'<div class="ios-row"><span class="k">对人民币汇率</span><input id="iv-rate" type="number" step="0.0001" inputmode="decimal" value="'+f.rate+'"></div>':'')+
   '<div class="ios-row"><span class="k">持有市值</span><input id="iv-amount" type="number" step="0.01" inputmode="decimal" value="'+f.amount+'" placeholder="当前总市值"></div>'+
   '<div class="ios-row"><span class="k">持有成本</span><input id="iv-cost" type="number" step="0.01" inputmode="decimal" value="'+f.cost+'" placeholder="买入总成本"></div>'+
   '<div class="ios-row"><span class="k">份额 / 股数 / 克</span><input id="iv-shares" type="number" step="0.0001" inputmode="decimal" value="'+f.shares+'" placeholder="可选"></div>'+
   '<div class="ios-row"><span class="k">现价</span><input id="iv-price" type="number" step="0.0001" inputmode="decimal" value="'+f.price+'" placeholder="可选，手动维护"></div>'+
   '</div><button class="btn" onclick="saveInvestForm()">保存投资</button>'+
   (isEdit?'<div style="height:10px"></div><button class="btn danger" onclick="deleteInvest()">删除这条投资</button>':''));
}
function syncInvForm(){
  if($('iv-name'))invForm.name=$('iv-name').value.trim();
  if($('iv-amount'))invForm.amount=$('iv-amount').value;
  if($('iv-cost'))invForm.cost=$('iv-cost').value;
  if($('iv-shares'))invForm.shares=$('iv-shares').value;
  if($('iv-price'))invForm.price=$('iv-price').value;
  if($('iv-rate'))invForm.rate=parseFloat($('iv-rate').value)||1;
}
function saveInvestForm(){
  syncInvForm();
  if(!invForm.name){toast('请填写投资名称');return;}
  invForm.amount=parseFloat(invForm.amount)||0;
  invForm.cost=parseFloat(invForm.cost)||0;
  invForm.shares=parseFloat(invForm.shares)||0;
  invForm.price=parseFloat(invForm.price)||0;
  if(invForm.currency==='CNY')invForm.rate=1;
  if(invForm.id){
    var x=S.investments.filter(function(v){return v.id===invForm.id;})[0];
    for(var k in invForm)x[k]=invForm[k];
  }else{
    invForm.id=uid('iv');S.investments.push(JSON.parse(JSON.stringify(invForm)));
  }
  save();closeSheet();render();toast('投资已保存');
}
function deleteInvest(){
  if(!confirm('确定删除这条投资记录？'))return;
  S.investments=S.investments.filter(function(x){return x.id!==invForm.id;});
  save();closeSheet();render();toast('已删除');
}
function renderDeposits(){
  var totalCny=S.deposits.reduce(function(s,x){return s+(+x.principal||0)*(+x.rate||1);},0);
  var byCur=groupByCurrency(S.deposits,function(x){return +x.principal||0;});
  var rates={};S.deposits.forEach(function(x){rates[x.currency||'CNY']=+x.rate||1;});
  var today=todayStr();
  var list=S.deposits.slice().sort(function(a,b){return (a.end||'')<(b.end||'')?-1:1;});
  $('app').innerHTML=
   backBar('定期','定期存款 · 支持多币种','assets')+
   '<div class="card"><div class="small">定期总本金（折算人民币）</div>'+
   '<div style="font-size:30px;font-weight:800;margin:4px 0">¥'+fmt(totalCny)+'</div>'+
   (S.deposits.length?'<div class="ios-list" style="margin:13px 0 0">'+currencySummaryHtml(byCur,function(c){return rates[c]||1;})+'</div>':'')+'</div>'+
   '<div class="card"><h3>🏦 定期存款 <span class="small">('+list.length+')</span></h3>'+
   (list.length?list.map(function(x){
      var days=x.end?Math.ceil((new Date(x.end+'T00:00:00')-new Date(today+'T00:00:00'))/864e5):null;
      var interest=(x.start&&x.end&&x.annualRate)?
        (+x.principal||0)*(+x.annualRate)/100*((new Date(x.end)-new Date(x.start))/864e5/365):0;
      return '<div class="acct" onclick="openDepositForm(\''+x.id+'\')"><div class="ic" style="background:linear-gradient(145deg,#5aa9e9,#2f6fb2)">🏦</div>'+
       '<div style="min-width:0"><div>'+esc(x.name)+'<span class="badge">'+x.currency+'</span>'+
       (days!==null&&days<0?'<span class="badge" style="background:rgba(255,59,48,.15);color:#d93a2b">已到期</span>':'')+'</div>'+
       '<div class="small">'+(x.bank?esc(x.bank)+' · ':'')+(x.start||'')+' → '+(x.end||'')+
       (x.annualRate?' · 年利率 '+x.annualRate+'%':'')+'</div>'+
       '<div class="small">'+(days!==null?(days>=0?'距到期 '+days+' 天':'已到期 '+(-days)+' 天'):'')+
       (interest?' · 预估利息 '+(CUR_SYM[x.currency]||'')+fmt(interest):'')+'</div></div>'+
       '<div class="bal">'+(CUR_SYM[x.currency]||'')+fmt(x.principal||0)+
       (x.currency!=='CNY'?'<div class="small">≈ ¥'+fmt((+x.principal||0)*(+x.rate||1))+'</div>':'')+'</div></div>';
    }).join(''):'<div class="empty">还没有定期存款记录</div>')+'</div>'+
   '<button class="btn" onclick="openDepositForm(null)">＋ 新增定期存款</button>';
}
var depForm=null;
function openDepositForm(id){
  var x=id?S.deposits.filter(function(v){return v.id===id;})[0]:null;
  depForm=x?JSON.parse(JSON.stringify(x)):{id:'',name:'',bank:'',currency:'CNY',rate:1,principal:'',annualRate:'',start:todayStr(),end:''};
  drawDepositForm(!!x);
}
function drawDepositForm(isEdit){
  var f=depForm;
  openSheet('<div class="sheet-title">'+(isEdit?'编辑定期':'新增定期存款')+'<button onclick="closeSheet()">✕</button></div>'+
   '<div class="ios-list">'+
   '<div class="ios-row"><span class="k">名称</span><input id="dp-name" value="'+esc(f.name)+'" placeholder="如：三年期整存整取"></div>'+
   '<div class="ios-row"><span class="k">银行 / 机构</span><input id="dp-bank" value="'+esc(f.bank)+'" placeholder="可选"></div>'+
   '<div class="ios-row" onclick="syncDepForm();pickOption(\'选择币种\',CURRENCIES.map(function(c){return{v:c,label:c+\' · \'+CUR_NAME[c]};}),depForm.currency,function(v){depForm.currency=v;if(v===\'CNY\')depForm.rate=1;drawDepositForm('+(isEdit?'true':'false')+');})"><span class="k">币种</span><span class="v">'+f.currency+' · '+(CUR_NAME[f.currency]||'')+'</span><span class="chev">›</span></div>'+
   (f.currency!=='CNY'?'<div class="ios-row"><span class="k">对人民币汇率</span><input id="dp-rate" type="number" step="0.0001" inputmode="decimal" value="'+f.rate+'"></div>':'')+
   '<div class="ios-row"><span class="k">本金</span><input id="dp-principal" type="number" step="0.01" inputmode="decimal" value="'+f.principal+'" placeholder="0.00"></div>'+
   '<div class="ios-row"><span class="k">年利率 %</span><input id="dp-annual" type="number" step="0.01" inputmode="decimal" value="'+f.annualRate+'" placeholder="如：2.1"></div>'+
   '<div class="ios-row" onclick="syncDepForm();pickDateTime((depForm.start||todayStr())+\' 12:00\',function(v){depForm.start=v.slice(0,10);drawDepositForm('+(isEdit?'true':'false')+');})"><span class="k">起存日期</span><span class="v">'+(f.start||'请选择')+'</span><span class="chev">›</span></div>'+
   '<div class="ios-row" onclick="syncDepForm();pickDateTime((depForm.end||todayStr())+\' 12:00\',function(v){depForm.end=v.slice(0,10);drawDepositForm('+(isEdit?'true':'false')+');})"><span class="k">到期日期</span><span class="v">'+(f.end||'请选择')+'</span><span class="chev">›</span></div>'+
   '</div><button class="btn" onclick="saveDepositForm()">保存定期</button>'+
   (isEdit?'<div style="height:10px"></div><button class="btn danger" onclick="deleteDeposit()">删除这条定期</button>':''));
}
function syncDepForm(){
  if($('dp-name'))depForm.name=$('dp-name').value.trim();
  if($('dp-bank'))depForm.bank=$('dp-bank').value.trim();
  if($('dp-principal'))depForm.principal=$('dp-principal').value;
  if($('dp-annual'))depForm.annualRate=$('dp-annual').value;
  if($('dp-rate'))depForm.rate=parseFloat($('dp-rate').value)||1;
}
function saveDepositForm(){
  syncDepForm();
  if(!depForm.name){toast('请填写定期名称');return;}
  depForm.principal=parseFloat(depForm.principal)||0;
  depForm.annualRate=parseFloat(depForm.annualRate)||0;
  if(depForm.currency==='CNY')depForm.rate=1;
  if(depForm.id){
    var x=S.deposits.filter(function(v){return v.id===depForm.id;})[0];
    for(var k in depForm)x[k]=depForm[k];
  }else{
    depForm.id=uid('dp');S.deposits.push(JSON.parse(JSON.stringify(depForm)));
  }
  save();closeSheet();render();toast('定期已保存');
}
function deleteDeposit(){
  if(!confirm('确定删除这条定期记录？'))return;
  S.deposits=S.deposits.filter(function(x){return x.id!==depForm.id;});
  save();closeSheet();render();toast('已删除');
}

/* ---------- mine ---------- */
function renderMine(){
  var items=[
   ['📥','导入账单','importBills()'],['📤','导出账单','openExport()'],
   ['🗂️','分类管理','openCats()'],['👛','账户管理',"go('acctManage')"],
   ['🎯','目标管理',"go('goals')"],['🎯','预算管理','openBudget()'],
   ['🤝','借入借出',"go('loans')"],['🧾','报销管理',"go('reimburse')"],
   ['📈','投资管理',"go('invest')"],['🏦','定期存款',"go('deposits')"],
   ['📊','统计报表',"go('stats')"],['🏷️','标签统计',"S.settings.statTab='tags';save();go('stats')"],
   ['🧾','全部账单',"openList({},'全部账单')"],['⚙️','设置','openSettings()']
  ];
  $('app').innerHTML=
   '<div class="topbar"><div><div class="title">我的</div><div class="sub">已记录 '+S.txs.length+' 笔 · '+S.accounts.length+' 个账户 · '+S.goals.length+' 个目标</div></div></div>'+
   '<div class="card"><h3>常用功能</h3><div class="grid">'+
   items.map(function(i){return '<button onclick="'+i[2]+'"><span class="gi">'+i[0]+'</span>'+i[1]+'</button>';}).join('')+'</div></div>'+
   '<div class="card"><h3>数据</h3>'+
   '<div class="acct" onclick="importBills()"><div>📥 导入账单</div><div class="bal small">JSON / CSV ›</div></div>'+
   '<div class="acct" onclick="openExport()"><div>📤 导出账单</div><div class="bal small">JSON / CSV ›</div></div>'+
   '<div class="acct" onclick="openSettings()"><div>⚙️ 设置与恢复种子数据</div><div class="bal small">›</div></div></div>'+
   '<div class="small" style="text-align:center">我的记账 1.2-demo · 数据只存在这台手机上</div>';
}
function openBudget(){
  var m=curMonth(),cats=expCats();
  var spent={};
  S.txs.forEach(function(t){if(monthOf(t.date)!==m)return;
    if(t.type==='expense')spent[t.cat1]=(spent[t.cat1]||0)+netExp(t);
    if(t.type==='refund'&&!t.refundOf)spent[t.cat1]=(spent[t.cat1]||0)-t.amount;});
  openSheet('<div class="sheet-title">🎯 本月预算<button onclick="closeSheet()">✕</button></div>'+
   Object.keys(cats).map(function(c){
     var b=S.budgets[c]||'',sp=Math.max(0,spent[c]||0);
     var pct=b?Math.min(100,sp/b*100):0;
     return '<div class="field"><label>'+(CAT_ICON[c]||'')+' '+c+' · 已花 '+fmt(sp)+(b?' / '+fmt(b):'')+'</label>'+
      (b?'<div class="progress"><i style="width:'+pct+'%;'+(sp>b?'background:#e0492f':'')+'"></i></div>':'')+
      '<input type="number" inputmode="decimal" id="bud-'+c+'" value="'+b+'" placeholder="月预算（元），留空为不限"></div>';}).join('')+
   '<button class="btn" onclick="saveBudget()">保存预算</button>');
}
function saveBudget(){
  S.budgets={};
  Object.keys(expCats()).forEach(function(c){var v=parseFloat($('bud-'+c).value);if(v>0)S.budgets[c]=v;});
  save();closeSheet();toast('预算已保存');
}
function openCats(){
  function block(title,cats){return '<h3 style="margin:14px 0 8px">'+title+'</h3><div class="ios-list">'+Object.keys(cats).map(function(c){
    return '<div class="ios-row"><span>'+(CAT_ICON[c]||'🧾')+' '+c+'</span><span class="v small" style="font-weight:400">'+cats[c].join(' · ')+'</span></div>';}).join('')+'</div>';}
  openSheet('<div class="sheet-title">🗂️ 分类管理<button onclick="closeSheet()">✕</button></div>'+
   '<div class="small">按消费目的分类；旅行是标签，不是分类。商家、渠道、人物单独记录。</div>'+
   block('支出分类',expCats())+block('收入分类',incCats())+
   '<h3 style="margin:16px 0 8px">新增二级分类</h3>'+
   '<div class="ios-list">'+
   '<div class="ios-row" onclick="pickOption(\'选择一级分类\',Object.keys(expCats()).concat(Object.keys(incCats())).map(function(c){return{v:c,label:c,icon:CAT_ICON[c]};}),ncParent,function(v){ncParent=v;openCats();})"><span class="k">一级分类</span><span class="v" id="nc-parent-label">'+ncParent+'</span><span class="chev">›</span></div>'+
   '<div class="ios-row"><span class="k">新二级分类</span><input id="nc-name" placeholder="如：咖啡豆"></div></div>'+
   '<button class="btn" onclick="addCat()">添加分类</button>');
}
var ncParent='餐饮食品';
function addCat(){
  var n=$('nc-name').value.trim();
  if(!n){toast('请填写分类名');return;}
  var store=incCats()[ncParent]?S.customInc:S.customExp;
  if(!store[ncParent])store[ncParent]=[];
  if(store[ncParent].indexOf(n)<0)store[ncParent].push(n);
  save();openCats();toast('分类已添加');
}
function openSettings(){
  openSheet('<div class="sheet-title">⚙️ 设置<button onclick="closeSheet()">✕</button></div>'+
   '<div class="ios-list">'+
   '<div class="ios-row"><span class="k">账单总数</span><span class="v">'+S.txs.length+' 笔</span></div>'+
   '<div class="ios-row"><span class="k">账户总数</span><span class="v">'+S.accounts.length+' 个</span></div>'+
   '<div class="ios-row"><span class="k">目标 / 投资 / 定期</span><span class="v">'+S.goals.length+' / '+S.investments.length+' / '+S.deposits.length+'</span></div>'+
   '<div class="ios-row"><span class="k">数据存储</span><span class="v small">本机 localStorage</span></div></div>'+
   '<button class="btn ghost" onclick="openExport()">导出全部数据备份</button><div style="height:10px"></div>'+
   '<button class="btn danger" onclick="restoreSeed()">恢复种子数据（清空当前修改）</button>');
}
function restoreSeed(){
  if(!confirm('恢复到首次导入的历史数据？当前修改会被清空。'))return;
  S=seedState();save();closeSheet();go('home');toast('已恢复种子数据');
}

/* ---------- add / edit tx ---------- */
var form={},formExpr='',formManualCat=false,formRec=null;
function openTx(id){
  var t=id?S.txs.filter(function(x){return x.id===id;})[0]:null;
  form=t?JSON.parse(JSON.stringify(t)):{id:'',type:'expense',amount:'',cat1:'其他支出',cat2:'',
    account:(S.accounts.filter(function(a){return !a.archived&&!a.hidden;})[0]||{}).name||'',
    toAccount:'',date:nowStr(),remark:'',merchant:'',tags:[],reimburse:'none'};
  formExpr=t?String(t.amount):'';
  formManualCat=!!t;
  formRec=null;
  drawTxForm(!!t);
}
/* 安全表达式计算：数字 + - * / ( ) . */
function evalExpr(expr){
  var s=String(expr||'').replace(/×/g,'*').replace(/÷/g,'/').replace(/\s+/g,'');
  if(!s)return NaN;
  var i=0;
  function parseExpr(){
    var v=parseTerm();
    while(s[i]==='+'||s[i]==='-'){var op=s[i++];var r=parseTerm();v=op==='+'?v+r:v-r;}
    return v;
  }
  function parseTerm(){
    var v=parseFactor();
    while(s[i]==='*'||s[i]==='/'){var op=s[i++];var r=parseFactor();v=op==='*'?v*r:v/r;}
    return v;
  }
  function parseFactor(){
    if(s[i]==='('){i++;var v=parseExpr();if(s[i]===')')i++;return v;}
    if(s[i]==='-'){i++;return -parseFactor();}
    if(s[i]==='+'){i++;return parseFactor();}
    var start=i;
    while(i<s.length&&/[0-9.]/.test(s[i]))i++;
    if(start===i)throw new Error('bad');
    return parseFloat(s.slice(start,i));
  }
  try{
    var v=parseExpr();
    if(i!==s.length||!isFinite(v))return NaN;
    return Math.round(v*100)/100;
  }catch(e){return NaN;}
}
function exprDisplay(){
  var v=evalExpr(formExpr);
  var hasOp=/[+\-×÷*/()]/.test(formExpr.replace(/^-/,''));
  return {expr:hasOp?formExpr:'',value:isNaN(v)?(formExpr||'0'):fmt(v)};
}
function syncTxForm(){
  if($('f-remark'))form.remark=$('f-remark').value.trim();
  if($('f-merchant'))form.merchant=$('f-merchant').value.trim();
  if($('f-tags'))form.tags=$('f-tags').value.split(/[,，]/).map(function(s){return s.trim();}).filter(Boolean);
}
function catSectionHtml(isEdit){
  if(form.type==='transfer')return '';
  var cats=form.type==='income'?incCats():expCats();
  var html='<div class="cat-grid">'+Object.keys(cats).map(function(c){
      return '<button class="cat-tile '+(form.cat1===c?'on':'')+'" onclick="pickCat1(\''+c+'\','+(isEdit?'true':'false')+')">'+
       '<span class="ci" style="background:'+(CAT_BG[c]||'rgba(255,231,170,.55)')+'">'+(CAT_ICON[c]||'🧾')+'</span>'+c+'</button>';
    }).join('')+'</div>';
  var subs=cats[form.cat1]||[];
  if(subs.length){
    html+='<div class="sub-wrap"><div class="small" style="margin-bottom:8px;font-weight:700">'+esc(form.cat1)+' · 二级分类（点选）</div><div class="chips">'+
     subs.map(function(c){
       return '<button class="chip '+(form.cat2===c?'on':'')+'" onclick="pickCat2(\''+c+'\','+(isEdit?'true':'false')+')">'+c+'</button>';
     }).join('')+'</div></div>';
  }
  return html;
}
function recHtml(isEdit){
  if(!formRec)return '';
  if(formManualCat)
    return '<div class="rec" onclick="applyRec('+(isEdit?'true':'false')+')" style="cursor:pointer">✨ 备注识别为 '+esc(formRec[0])+(formRec[1]?' · '+esc(formRec[1]):'')+'，点此应用</div>';
  return '<div class="rec">✨ 已按备注识别：'+esc(formRec[0])+(formRec[1]?' · '+esc(formRec[1]):'')+'（可点上方分类修改）</div>';
}
function refundSectionHtml(){
  if(form.type!=='expense'||!form.id)return '';
  refreshRefundMap();
  var m=RMAP[form.id],list=m?m.list:[],total=m?m.total:0;
  var rows=list.slice().sort(function(a,b){return a.date<b.date?-1:1;}).map(function(r){
    return '<div class="ios-row"><span class="k" style="color:#1f9d55">↩️ 退款</span>'+
     '<span style="flex:1;min-width:0">'+r.date.slice(0,16)+' · '+esc(r.account||'原账户')+(r.remark?' · '+esc(r.remark):'')+'</span>'+
     '<b style="color:#1f9d55">+'+fmt(r.amount)+'</b>'+
     '<button class="icon-btn" style="width:30px;height:30px;font-size:13px" onclick="deleteRefund(\''+r.id+'\')">✕</button></div>';
  }).join('');
  return '<h3 style="margin:4px 0 9px;font-size:15.5px">↩️ 退款 <span class="small">已退 '+fmt(total)+' · 净支出 '+fmt(Math.max(0,form.amount-total))+'</span></h3>'+
   (rows?'<div class="ios-list">'+rows+'</div>':'<div class="small" style="margin-bottom:9px">这笔支出还没有退款记录</div>')+
   '<button class="btn ghost" onclick="openRefundForm(\''+form.id+'\')">＋ 添加退款</button><div style="height:12px"></div>';
}
function linkedRefundHtml(){
  if(form.type!=='refund')return '';
  var orig=form.refundOf?txById(form.refundOf):null;
  if(orig)
    return '<div class="rec" style="margin-bottom:10px">↩️ 已关联支出：'+orig.date.slice(0,10)+' '+esc(orig.cat1)+(orig.cat2?' · '+esc(orig.cat2):'')+' ¥'+fmt(orig.amount)+
     ' <a href="javascript:void(0)" onclick="unlinkRefund()" style="color:#e0492f;font-weight:700">解除关联</a></div>';
  return '<div class="rec" style="margin-bottom:10px">↩️ 未关联到具体支出（在退款当期冲减支出，不计入收入）</div>';
}
function drawTxForm(isEdit){
  var types=[['expense','支出'],['income','收入'],['transfer','转账']];
  if(form.type==='loan'||form.type==='refund'||form.type==='adjust')
    types.push([form.type,{loan:'借款',refund:'退款',adjust:'余额调整'}[form.type]]);
  var disp=exprDisplay();
  var keys=['7','8','9','÷','4','5','6','×','1','2','3','-','0','.','⌫','+','(',')','=','完成'];
  var keypad='<div class="keypad">'+keys.map(function(k){
    var cls='÷×-+'.indexOf(k)>=0?'op':(k==='完成'?'eq':(k==='='?'op':''));
    return '<button class="'+cls+'" onclick="keyPress(\''+k+'\','+(isEdit?'true':'false')+')">'+k+'</button>';
  }).join('')+'</div>';
  openSheet('<div class="sheet-title">'+(isEdit?'编辑账单':'记一笔')+'<button onclick="closeSheet()">✕</button></div>'+
   '<div class="field"><label>📝 备注（先填备注，自动识别分类）</label>'+
   '<input id="f-remark" value="'+esc(form.remark)+'" placeholder="如：奶茶 / 宝宝 / 打车" oninput="onRemarkInput('+(isEdit?'true':'false')+')"></div>'+
   '<div class="seg">'+types.map(function(t){
     return '<button class="'+(form.type===t[0]?'on':'')+'" onclick="switchTxType(\''+t[0]+'\','+(isEdit?'true':'false')+')">'+t[1]+'</button>';
   }).join('')+'</div>'+
   '<div id="cat-section">'+catSectionHtml(isEdit)+'</div>'+
   '<div id="rec-section">'+recHtml(isEdit)+'</div>'+
   '<div class="amt-display"><div class="expr" id="amt-expr">'+esc(disp.expr)+'</div><div class="big" id="amt-value">¥ '+disp.value+'</div></div>'+
   '<div class="ios-list">'+
   (form.type==='transfer'
     ? '<div class="ios-row" onclick="syncTxForm();pickAccount(\'转出账户\',form.account,function(v){form.account=v;drawTxForm('+(isEdit?'true':'false')+');})"><span class="k">转出账户</span><span class="v">'+esc(form.account||'请选择')+'</span><span class="chev">›</span></div>'+
       '<div class="ios-row" onclick="syncTxForm();pickAccount(\'转入账户\',form.toAccount,function(v){form.toAccount=v;drawTxForm('+(isEdit?'true':'false')+');})"><span class="k">转入账户</span><span class="v">'+esc(form.toAccount||'请选择')+'</span><span class="chev">›</span></div>'
     : '<div class="ios-row" onclick="syncTxForm();pickAccount(\'选择账户\',form.account,function(v){form.account=v;drawTxForm('+(isEdit?'true':'false')+');})"><span class="k">账户</span><span class="v">'+esc(form.account||'请选择')+'</span><span class="chev">›</span></div>')+
   '<div class="ios-row" onclick="syncTxForm();pickDateTime(form.date,function(v){form.date=v;drawTxForm('+(isEdit?'true':'false')+');})"><span class="k">日期</span><span class="v">'+form.date+'</span><span class="chev">›</span></div>'+
   '<div class="ios-row"><span class="k">商家</span><input id="f-merchant" value="'+esc(form.merchant)+'" placeholder="可选"></div>'+
   '<div class="ios-row"><span class="k">标签</span><input id="f-tags" value="'+esc((form.tags||[]).join(','))+'" placeholder="逗号分隔，如：旅行"></div>'+
   (form.type==='expense'
     ? '<div class="ios-row"><span class="k">待报销</span>'+switchHtml(form.reimburse==='pending',"form.reimburse=form.reimburse==='pending'?'none':'pending';syncTxForm();drawTxForm("+(isEdit?'true':'false')+")")+'</div>'
     : '')+
   '</div>'+
   linkedRefundHtml()+
   refundSectionHtml()+
   keypad+
   '<div style="height:12px"></div><button class="btn" onclick="saveTx()">保存</button>'+
   (isEdit?'<div style="height:10px"></div><button class="btn danger" onclick="deleteTx()">删除这笔</button>':''));
}
function switchTxType(type,isEdit){
  syncTxForm();
  form.type=type;
  if(type==='income'&&!incCats()[form.cat1]){form.cat1='其他收入';form.cat2='';formManualCat=false;}
  if(type==='expense'&&!expCats()[form.cat1]){form.cat1='其他支出';form.cat2='';formManualCat=false;}
  if(type==='transfer'){form.cat1='转账';form.cat2='';}
  formRec=null;
  drawTxForm(isEdit);
}
function updateCatSection(isEdit){
  var el=$('cat-section');if(el)el.innerHTML=catSectionHtml(isEdit);
  var rc=$('rec-section');if(rc)rc.innerHTML=recHtml(isEdit);
}
function pickCat1(c,isEdit){
  syncTxForm();
  form.cat1=c;form.cat2='';formManualCat=true;
  updateCatSection(isEdit);
}
function pickCat2(c,isEdit){
  syncTxForm();
  form.cat2=(form.cat2===c?'':c);formManualCat=true;
  updateCatSection(isEdit);
}
function applyRec(isEdit){
  syncTxForm();
  if(formRec){form.cat1=formRec[0];form.cat2=formRec[1]||'';formManualCat=false;}
  updateCatSection(isEdit);
}
function onRemarkInput(isEdit){
  form.remark=$('f-remark').value.trim();
  if(form.type!=='expense'&&form.type!=='income')return;
  formRec=recommend(form.remark,form.type);
  if(formRec&&!formManualCat){form.cat1=formRec[0];form.cat2=formRec[1]||'';}
  updateCatSection(isEdit);
}
function keyPress(k,isEdit){
  if(k==='完成'){syncTxForm();saveTx();return;}
  if(k==='⌫'){formExpr=formExpr.slice(0,-1);}
  else if(k==='='){
    var v=evalExpr(formExpr);
    if(isNaN(v)){toast('表达式算不出来，检查一下');return;}
    formExpr=String(v);
  }else{
    if(formExpr.length>=24)return;
    formExpr+=k;
  }
  var disp=exprDisplay();
  if($('amt-expr'))$('amt-expr').textContent=disp.expr;
  if($('amt-value'))$('amt-value').textContent='¥ '+disp.value;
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
  syncTxForm();
  var amount=evalExpr(formExpr);
  if(isNaN(amount)||!(amount>0)){toast('请用键盘输入金额');return;}
  form.amount=Math.round(amount*100)/100;
  if(form.type==='transfer'){
    form.cat1='转账';form.cat2='';
    if(!form.account||!form.toAccount){toast('请选择转出和转入账户');return;}
    if(form.account===form.toAccount){toast('转出和转入不能是同一账户');return;}
  }
  if(form.type!=='expense'&&form.reimburse==='pending')form.reimburse='none';
  if(form.id&&form.type==='expense'){
    refreshRefundMap();
    if(form.amount<refundedOf(form)-0.005){
      toast('金额不能小于已退款 ¥'+fmt(refundedOf(form))+'，请先删除多余退款');return;
    }
  }
  if(form.remark&&(form.type==='expense'||form.type==='income'))S.rules[form.remark]=[form.cat1,form.cat2];
  if(form.id){
    var old=S.txs.filter(function(x){return x.id===form.id;})[0];
    applyBalance(old,-1);
    for(var k in form)old[k]=form[k];
    applyBalance(old,1);
  }else{
    form.id=uid('t');form.origId='';
    S.txs.push(JSON.parse(JSON.stringify(form)));
    applyBalance(form,1);
  }
  save();closeSheet();render();toast('已保存');
}
function deleteTx(){
  refreshRefundMap();
  var linked=form.id&&RMAP[form.id]?RMAP[form.id].list.length:0;
  if(!confirm(linked?'这笔支出有 '+linked+' 条关联退款，删除后退款记录保留但解除关联。确定删除？':'确定删除这笔账单？'))return;
  var old=S.txs.filter(function(x){return x.id===form.id;})[0];
  if(old)applyBalance(old,-1);
  S.txs.forEach(function(x){if(x.refundOf===form.id){x.refundOf='';x.noMatch=true;}});
  S.txs=S.txs.filter(function(x){return x.id!==form.id;});
  save();closeSheet();render();toast('已删除');
}

/* ---------- refund on an expense ---------- */
var refundForm=null;
function openRefundForm(expenseId){
  var e=txById(expenseId);if(!e)return;
  refreshRefundMap();
  var remaining=Math.round((e.amount-refundedOf(e))*100)/100;
  refundForm={expenseId:expenseId,amount:remaining>0?String(remaining):'',
    date:nowStr(),account:e.account||'',remark:''};
  drawRefundForm();
}
function drawRefundForm(){
  var e=txById(refundForm.expenseId);
  refreshRefundMap();
  var remaining=e?Math.round((e.amount-refundedOf(e))*100)/100:0;
  openSheet('<div class="sheet-title">↩️ 添加退款<button onclick="openTx(\''+refundForm.expenseId+'\')">✕</button></div>'+
   (e?'<div class="small" style="margin-bottom:12px">原支出：'+e.date.slice(0,10)+' '+esc(e.cat1)+(e.cat2?' · '+esc(e.cat2):'')+
     ' ¥'+fmt(e.amount)+' · 已退 '+fmt(refundedOf(e))+' · 还可退 '+fmt(Math.max(0,remaining))+'</div>':'')+
   '<div class="ios-list">'+
   '<div class="ios-row"><span class="k">退款金额</span><input id="rf-amount" type="number" step="0.01" inputmode="decimal" value="'+refundForm.amount+'" placeholder="实际到账金额"></div>'+
   '<div class="ios-row" onclick="syncRefundForm();pickDateTime(refundForm.date,function(v){refundForm.date=v;drawRefundForm();})"><span class="k">退款时间</span><span class="v">'+refundForm.date+'</span><span class="chev">›</span></div>'+
   '<div class="ios-row" onclick="syncRefundForm();pickAccount(\'退款账户\',refundForm.account,function(v){refundForm.account=v;drawRefundForm();},true)"><span class="k">退款账户</span><span class="v">'+esc(refundForm.account||'请选择')+'</span><span class="chev">›</span></div>'+
   '<div class="ios-row"><span class="k">备注</span><input id="rf-remark" value="'+esc(refundForm.remark)+'" placeholder="可选，如：退货退款"></div>'+
   '</div>'+
   '<div class="small" style="margin-bottom:12px">退款不计入收入；保存后这笔支出按净额显示，退款金额加回所选账户。</div>'+
   '<button class="btn" onclick="saveRefundForm()">保存退款</button>');
}
function syncRefundForm(){
  if($('rf-amount'))refundForm.amount=$('rf-amount').value;
  if($('rf-remark'))refundForm.remark=$('rf-remark').value.trim();
}
function saveRefundForm(){
  syncRefundForm();
  var e=txById(refundForm.expenseId);if(!e){toast('原支出不存在');return;}
  var amount=Math.round((parseFloat(refundForm.amount)||0)*100)/100;
  if(!(amount>0)){toast('请填写退款金额');return;}
  refreshRefundMap();
  if(refundedOf(e)+amount>e.amount+0.005){
    toast('累计退款不能超过原支出 ¥'+fmt(e.amount));return;
  }
  var t={id:uid('t'),origId:'',date:refundForm.date,type:'refund',amount:amount,
    cat1:e.cat1,cat2:e.cat2,account:refundForm.account||e.account,toAccount:'',
    remark:refundForm.remark||'退款',merchant:e.merchant||'',tags:(e.tags||[]).slice(),
    reimburse:'none',refundOf:e.id,noMatch:false};
  S.txs.push(t);applyBalance(t,1);
  save();refreshRefundMap();render();
  toast('退款已记录，支出已按净额修正');
  openTx(e.id);
}
function deleteRefund(id){
  var t=txById(id);if(!t)return;
  if(!confirm('删除这条退款记录 ¥'+fmt(t.amount)+'？'))return;
  var expenseId=t.refundOf;
  applyBalance(t,-1);
  S.txs=S.txs.filter(function(x){return x.id!==id;});
  save();refreshRefundMap();render();toast('退款记录已删除');
  if(expenseId&&txById(expenseId))openTx(expenseId);else closeSheet();
}
function unlinkRefund(){
  if(!form.id)return;
  var t=txById(form.id);if(!t)return;
  t.refundOf='';t.noMatch=true;form.refundOf='';
  save();refreshRefundMap();render();toast('已解除关联');
  drawTxForm(true);
}

/* ---------- import / export ---------- */
function openExport(){
  openSheet('<div class="sheet-title">📤 导出账单<button onclick="closeSheet()">✕</button></div>'+
   '<div class="small" style="margin-bottom:14px">导出文件会保存到手机「下载」目录。JSON 含账户、目标、投资、定期、报销状态与全部账单，可完整恢复；CSV 可用 Excel 打开。</div>'+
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
  refreshRefundMap();
  var head=['id','日期','类型','金额','一级分类','二级分类','账户','转入账户','备注','商家','标签','报销状态','退款关联id','已退款金额','净支出'];
  var typeName={expense:'支出',income:'收入',transfer:'转账',loan:'借款',refund:'退款',adjust:'余额调整'};
  var reimbName={none:'',pending:'待报销',done:'已报销'};
  var lines=[head.join(',')].concat(sortedTxs().slice().reverse().map(function(t){
    var linked=t.refundOf?txById(t.refundOf):null;
    return [t.origId||t.id,t.date,typeName[t.type]||t.type,t.amount,t.cat1,t.cat2,t.account,t.toAccount||'',t.remark,t.merchant,(t.tags||[]).join(';'),reimbName[t.reimburse]||'',
      linked?(linked.origId||linked.id):'',
      t.type==='expense'?refundedOf(t):'',
      t.type==='expense'?netExp(t):''].map(csvCell).join(',');}));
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
          S=migrate(data);save();render();toast('备份已恢复，共 '+S.txs.length+' 笔');return;
        }
        throw new Error('JSON 格式不对');
      }
      var rows=parseCSV(text),head=rows[0];
      var idx={};head.forEach(function(h,i){idx[h.trim()]=i;});
      var typeMap={'支出':'expense','收入':'income','转账':'transfer','借款':'loan','退款':'refund','余额调整':'adjust'};
      var reimbMap={'待报销':'pending','已报销':'done'};
      var pendingLinks=[];
      for(var i=1;i<rows.length;i++){var r=rows[i];if(r.length<4)continue;
        var id=r[idx['id']]||'';
        if(id&&(exist[id]||exist['o_'+id])){skipped++;continue;}
        var t={id:uid('t'),origId:id,date:r[idx['日期']]||nowStr(),
          type:typeMap[r[idx['类型']]]||'expense',amount:Math.abs(parseFloat(r[idx['金额']])||0),
          cat1:r[idx['一级分类']]||'其他支出',cat2:r[idx['二级分类']]||'',
          account:r[idx['账户']]||'',toAccount:r[idx['转入账户']]||'',
          remark:r[idx['备注']]||'',merchant:r[idx['商家']]||'',
          tags:(r[idx['标签']]||'').split(';').filter(Boolean),
          reimburse:reimbMap[r[idx['报销状态']]]||'none',
          refundOf:'',noMatch:false};
        if(!t.amount){skipped++;continue;}
        S.txs.push(t);added++;
        var linkId=idx['退款关联id']!==undefined?r[idx['退款关联id']]:'';
        if(linkId)pendingLinks.push([t,linkId]);
      }
      pendingLinks.forEach(function(pair){
        var target=S.txs.filter(function(x){return x.id===pair[1]||x.origId===pair[1];})[0];
        if(target&&target.type==='expense')pair[0].refundOf=target.id;
      });
      matchRefunds(S.txs);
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
