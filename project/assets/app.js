'use strict';
/* 账房先生 1.3.2 — 本地数据版（兼容旧版数据迁移；包名与本地存储 key 不变，保证覆盖升级不丢数据） */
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
/* 图表配色见 CHART_PALETTES（设置里可选，统计图表全局应用） */
var CURRENCIES=['CNY','USD','EUR','JPY','HKD','GBP','AUD','CAD','SGD','KRW','TWD','THB'];
var CUR_SYM={CNY:'¥',USD:'$',EUR:'€',JPY:'¥',HKD:'HK$',GBP:'£',AUD:'A$',CAD:'C$',SGD:'S$',KRW:'₩',TWD:'NT$',THB:'฿'};
var CUR_NAME={CNY:'人民币',USD:'美元',EUR:'欧元',JPY:'日元',HKD:'港币',GBP:'英镑',AUD:'澳元',CAD:'加元',SGD:'新加坡元',KRW:'韩元',TWD:'新台币',THB:'泰铢'};
var ACCT_TYPES=['储蓄账户','信贷账户','投资理财','充值账户','境外账户'];
var ACCT_COLORS=['#e0492f','#f59a1d','#34c759','#5aa9e9','#af7ee8','#e88bb0','#2ec4b6','#8a7a5c'];
var ACCT_ICONS=['🏦','💳','📱','💰','🌏','📈','🧧','🐷','🚗','🏠','✈️','🎓'];

/* 账户头像徽章：按参考图分组（平台/银行/其他）重新绘制，
   全部为自绘 SVG/CSS 图形与文字，不使用对方 app 或商标图片素材 */
var ACCT_BADGES=[
 /* 平台 */
 {g:'平台',id:'wechat',label:'微信',text:'微',color:'#07c160',kind:'check'},
 {g:'平台',id:'alipay',label:'支付宝',text:'支',color:'#1677ff',kind:'text'},
 {g:'平台',id:'huabei',label:'花呗',text:'花',color:'#2f9bff',kind:'swirl'},
 {g:'平台',id:'jd',label:'京东',text:'JD',color:'#e1251b',kind:'text'},
 {g:'平台',id:'digitalrmb',label:'数字人民币',text:'¥',color:'#d9232e',kind:'coin'},
 {g:'平台',id:'qqwallet',label:'QQ钱包',text:'Q',color:'#12b7f5',kind:'penguin'},
 {g:'平台',id:'meituan',label:'美团',text:'美',color:'#f5b301',kind:'kangaroo'},
 {g:'平台',id:'eleme',label:'饿了么',text:'e',color:'#0097ff',kind:'text'},
 {g:'平台',id:'cmcc',label:'中国移动',text:'移',color:'#2f7fc4',kind:'waves'},
 {g:'平台',id:'ctcc',label:'中国电信',text:'电',color:'#1b4fa0',kind:'telecom'},
 {g:'平台',id:'cucc',label:'中国联通',text:'通',color:'#e60012',kind:'knot'},
 {g:'平台',id:'sinopec',label:'中石化',text:'石',color:'#c8102e',kind:'flame'},
 {g:'平台',id:'petrochina',label:'中石油',text:'油',color:'#e31837',kind:'sun'},
 {g:'平台',id:'sgcc',label:'国家电网',text:'网',color:'#007a6e',kind:'globe'},
 {g:'平台',id:'lingqiantong',label:'零钱通',text:'零',color:'#f5a623',kind:'diamond'},
 {g:'平台',id:'licaitong',label:'理财通',text:'理',color:'#2f9be8',kind:'drop'},
 {g:'平台',id:'yuebao',label:'余额宝',text:'余',color:'#ff6a2b',kind:'fish'},
 {g:'平台',id:'douyin',label:'抖音钱包',text:'抖',color:'#161823',kind:'note'},
 {g:'平台',id:'medical',label:'中国医疗保障',text:'医',color:'#1b7fc1',kind:'cross'},
 {g:'平台',id:'xiaobao',label:'小荷包',text:'荷',color:'#ff7a45',kind:'pouch'},
 {g:'平台',id:'qinmifu',label:'亲密付',text:'亲',color:'#ff6a2b',kind:'hearts'},
 {g:'平台',id:'housingfund',label:'公积金',text:'公',color:'#c8102e',kind:'house'},
 {g:'平台',id:'xiaojinguan',label:'小金罐',text:'罐',color:'#c9a227',kind:'pig'},
 {g:'平台',id:'baitiao',label:'京东白条',text:'京东白条',color:'#e1251b',kind:'text2'},
 {g:'平台',id:'douyinpay',label:'抖音月付',text:'抖',color:'#00b8a9',kind:'note'},
 {g:'平台',id:'taobao',label:'淘宝',text:'淘',color:'#ff5000',kind:'text'},
 {g:'平台',id:'tmall',label:'天猫',text:'猫',color:'#e60023',kind:'cat'},
 {g:'平台',id:'pdd',label:'拼多多',text:'拼',color:'#e02e24',kind:'text'},
 {g:'平台',id:'xianyu',label:'闲鱼',text:'闲',color:'#f5c518',kind:'fish'},
 {g:'平台',id:'vipshop',label:'唯品会',text:'唯',color:'#e4007f',kind:'text'},
 {g:'平台',id:'suning',label:'苏宁',text:'宁',color:'#f7b500',kind:'text'},
 {g:'平台',id:'kuaishou',label:'快手',text:'快',color:'#ff4906',kind:'play'},
 {g:'平台',id:'dewu',label:'得物',text:'得',color:'#00c2a8',kind:'text'},
 {g:'平台',id:'xiaohongshu',label:'小红书',text:'红',color:'#ff2442',kind:'text'},
 {g:'平台',id:'unionpay',label:'云闪付',text:'云',color:'#d9232e',kind:'cloud'},
 {g:'平台',id:'applepay',label:'Apple Pay',text:'Pay',color:'#111111',kind:'text'},
 {g:'平台',id:'cash',label:'现金',text:'现',color:'#34c759',kind:'coin'},
 /* 银行 */
 {g:'银行',id:'citic',label:'中信银行',text:'信',color:'#c8102e',kind:'bank'},
 {g:'银行',id:'ceb',label:'光大银行',text:'光',color:'#6c2bd9',kind:'bank'},
 {g:'银行',id:'abc',label:'农业银行',text:'农',color:'#009174',kind:'bank'},
 {g:'银行',id:'ccb',label:'建设银行',text:'建',color:'#005baa',kind:'bank'},
 {g:'银行',id:'psbc',label:'邮政储蓄银行',text:'邮',color:'#007a3d',kind:'bank'},
 {g:'银行',id:'boc',label:'中国银行',text:'中',color:'#a71e32',kind:'bank'},
 {g:'银行',id:'bocom',label:'交通银行',text:'交',color:'#003a8c',kind:'bank'},
 {g:'银行',id:'cmbc',label:'民生银行',text:'民',color:'#007a87',kind:'bank'},
 {g:'银行',id:'spdb',label:'浦发银行',text:'浦',color:'#004b8d',kind:'bank'},
 {g:'银行',id:'cib',label:'兴业银行',text:'兴',color:'#004ea2',kind:'bank'},
 {g:'银行',id:'pingan',label:'平安银行',text:'平',color:'#f26522',kind:'bank'},
 {g:'银行',id:'icbc',label:'工商银行',text:'工',color:'#c7000b',kind:'bank'},
 {g:'银行',id:'cgb',label:'广发银行',text:'广',color:'#e31837',kind:'bank'},
 {g:'银行',id:'cmb',label:'招商银行',text:'招',color:'#d32f2f',kind:'bank'},
 {g:'银行',id:'mybank',label:'网商银行',text:'网',color:'#1677ff',kind:'bank'},
 {g:'银行',id:'hxb',label:'华夏银行',text:'华',color:'#d22630',kind:'bank'},
 {g:'银行',id:'bob',label:'北京银行',text:'京',color:'#c8102e',kind:'bank'},
 {g:'银行',id:'bosh',label:'上海银行',text:'沪',color:'#b08d3e',kind:'bank'},
 {g:'银行',id:'nbcb',label:'宁波银行',text:'甬',color:'#f26522',kind:'bank'},
 {g:'银行',id:'jsb',label:'江苏银行',text:'苏',color:'#005bac',kind:'bank'},
 {g:'银行',id:'czb',label:'浙商银行',text:'浙',color:'#a6192e',kind:'bank'},
 {g:'银行',id:'cbhb',label:'渤海银行',text:'渤',color:'#00539b',kind:'bank'},
 {g:'银行',id:'hfb',label:'恒丰银行',text:'恒',color:'#8a6d3b',kind:'bank'},
 {g:'银行',id:'hsbc',label:'汇丰银行',text:'汇',color:'#db0011',kind:'bank'},
 /* 其他 */
 {g:'其他',id:'card',label:'银行卡',text:'卡',color:'#5aa9e9',kind:'card'},
 {g:'其他',id:'credit',label:'信用卡',text:'信',color:'#7fb3a8',kind:'cards'},
 {g:'其他',id:'mealcard',label:'饭卡',text:'饭',color:'#7fbf3f',kind:'meal'},
 {g:'其他',id:'wealth',label:'理财',text:'理',color:'#ff8a1e',kind:'pouch'},
 {g:'其他',id:'vipcard',label:'VIP',text:'VIP',color:'#f2795c',kind:'vip'},
 {g:'其他',id:'ecard',label:'电卡',text:'电',color:'#f5a623',kind:'bolt'},
 {g:'其他',id:'buscard',label:'公交卡',text:'公',color:'#e8604c',kind:'bus'},
 {g:'其他',id:'transit',label:'交通卡',text:'行',color:'#2ec4b6',kind:'bus'},
 {g:'其他',id:'overseas',label:'境外账户',text:'外',color:'#5b8def',kind:'globe'},
 {g:'其他',id:'piggy',label:'储蓄罐',text:'存',color:'#e88bb0',kind:'pig'}
];
function validIconImg(v){
  return typeof v==='string'&&v.length<=260000&&
    /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/.test(v);
}
function badgeById(id){
  if(!id)return null;
  if(String(id).indexOf('custom:')===0){
    var parts=String(id).split(':');
    return {id:id,label:'自定义',text:parts[1]||'账',color:parts[2]||'#f59a1d',kind:'text'};
  }
  for(var i=0;i<ACCT_BADGES.length;i++)if(ACCT_BADGES[i].id===id)return ACCT_BADGES[i];
  return null;
}
function badgeForName(name){
  if(!name)return '';
  var map=[['小荷包','xiaobao'],['花呗','huabei'],['支付宝','alipay'],['微信','wechat'],
   ['抖音月付','douyinpay'],['抖音','douyin'],['余额宝','yuebao'],['零钱通','lingqiantong'],
   ['云闪付','unionpay'],['数字人民币','digitalrmb'],['QQ','qqwallet'],['美团','meituan'],
   ['饿了么','eleme'],['中国移动','cmcc'],['中国电信','ctcc'],['中国联通','cucc'],
   ['中石化','sinopec'],['中石油','petrochina'],['国家电网','sgcc'],['理财通','licaitong'],
   ['医疗','medical'],['医保','medical'],['亲密付','qinmifu'],['公积金','housingfund'],
   ['小金罐','xiaojinguan'],['白条','baitiao'],['京东','jd'],
   ['工商','icbc'],['建设','ccb'],['农业','abc'],['中国银行','boc'],['招商','cmb'],
   ['交通银行','bocom'],['邮储','psbc'],['邮政','psbc'],['浦发','spdb'],['中信','citic'],
   ['兴业','cib'],['民生','cmbc'],['光大','ceb'],['平安','pingan'],['华夏','hxb'],
   ['广发','cgb'],['网商','mybank'],['北京银行','bob'],['上海银行','bosh'],['宁波','nbcb'],
   ['江苏银行','jsb'],['浙商','czb'],['渤海','cbhb'],['恒丰','hfb'],['汇丰','hsbc'],
   ['拼多多','pdd'],['闲鱼','xianyu'],['淘宝','taobao'],['天猫','tmall'],['唯品会','vipshop'],
   ['苏宁','suning'],['快手','kuaishou'],['得物','dewu'],['小红书','xiaohongshu'],
   ['饭卡','mealcard'],['公交','buscard'],['电卡','ecard'],['境外','overseas'],['现金','cash']];
  for(var i=0;i<map.length;i++)if(name.indexOf(map[i][0])>=0)return map[i][1];
  return '';
}
/* 账户图标：按参考图六列面板的形状/配色/标志性字形自绘 SVG 复刻，
   不裁剪截图位图、不使用商标图片素材（公开仓库可安全分发） */
function badgeArt(b){
  var c=safeColor(b.color,'#f59a1d');
  function s(inner){return '<svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true">'+inner+'</svg>';}
  function circ(fill,r){return '<circle cx="24" cy="24" r="'+(r||19)+'" fill="'+fill+'"/>';}
  function t(txt,size,fill,y,extra){return '<text x="24" y="'+(y||31)+'" text-anchor="middle" font-size="'+size+'" font-weight="800" fill="'+(fill||'#fff')+'" font-family="inherit" '+(extra||'')+'>'+esc(txt)+'</text>';}
  function note(fill,dx,dy){return '<g transform="translate('+(dx||0)+' '+(dy||0)+')" fill="'+fill+'"><path d="M29 9v20.4c-1.8-1.4-4.1-2-6.5-1.7-4.3.5-7.5 3.7-7.5 7.2 0 3.9 3.7 7.1 8.2 7.1s8.3-3.2 8.3-7.1V18.2c2.2.4 4.2 1.6 5.7 3.4V12.2C34.8 10.3 32 9.2 29 9z"/></g>';}
  switch(b.id){
    /* ---- 平台 ---- */
    case 'wechat':return s('<path d="M24 4.5C34.5 4.5 43 11.9 43 21c0 9.1-8.5 16.5-19 16.5-2.1 0-4.1-.3-6-.9L9.5 42l2.3-7.2C8.1 31.9 5 26.8 5 21 5 11.9 13.5 4.5 24 4.5z" fill="#07c160"/><path d="M13.8 22.2 20.8 29.6 34.5 13.2" fill="none" stroke="#fff" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round"/>');
    case 'alipay':return s(circ('#1677ff')+t('支',22,'#fff',32,'font-style="italic"'));
    case 'huabei':return s('<path d="M36.5 7.5A17.5 17.5 0 1 0 42 27" fill="none" stroke="#2f9bff" stroke-width="6.8" stroke-linecap="round"/><circle cx="37" cy="9" r="5.6" fill="#2f9bff"/><path d="M13.5 36.5q10.5-13 21-3" fill="none" stroke="#2f9bff" stroke-width="6" stroke-linecap="round"/>');
    case 'jd':return s(circ('#e1251b')+t('JD',17,'#fff',30,'font-style="italic" letter-spacing="-1"'));
    case 'digitalrmb':return s(circ('#d9232e')+'<path d="M14.5 11.5 24 23l9.5-11.5M24 23v14.5M14 26.5h20M14 31.5h20" stroke="#fff" stroke-width="3.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>');
    case 'qqwallet':return s('<ellipse cx="17" cy="43.5" rx="6" ry="2.6" fill="#f59a1d"/><ellipse cx="31" cy="43.5" rx="6" ry="2.6" fill="#f59a1d"/><path d="M10 22q-4 8-1 15l5-3zM38 22q4 8 1 15l-5-3z" fill="#1c1c1e"/><ellipse cx="24" cy="24" rx="14.5" ry="18.5" fill="#1c1c1e"/><ellipse cx="24" cy="33" rx="8.6" ry="10.5" fill="#fff"/><ellipse cx="24" cy="17.5" rx="9.6" ry="8.6" fill="#fff"/><circle cx="20" cy="16.5" r="2.1" fill="#1c1c1e"/><circle cx="28" cy="16.5" r="2.1" fill="#1c1c1e"/><circle cx="20.7" cy="15.8" r=".7" fill="#fff"/><circle cx="28.7" cy="15.8" r=".7" fill="#fff"/><path d="M20.8 20.2h6.4L24 23.6z" fill="#f59a1d"/><path d="M11.5 26.5q12.5 6.5 25 0l-1.6 5.4q-10.9 5-21.8 0z" fill="#e0492f"/><path d="M31 30.5l5.5 8-5 .8-2.8-6.4z" fill="#c93a26"/>');
    case 'meituan':return s('<path d="M37 5.5 39.8 1.8l.8 5.2q5.4 1.8 5 6.8l-6 1.4q2.2 5.2-1.2 9.6l7.8 13.4h-7l-7.6-9.4q-5.4 2.4-9.8-.4L17.4 40H9.6l5.8-13.8Q9 23.4 10.8 17.6q1.8-5.4 9.6-6.8l9.8-3.4q3.4-2.6 6.8-1.9z" fill="#ffc300"/><path d="M15.4 26.2q-6.4 2.2-11.4 9.6l3.4 2q4.6-6.4 9.6-8.4z" fill="#ffc300"/><circle cx="40" cy="11.8" r="1.8" fill="#6b4e00"/>');
    case 'eleme':return s(t('e',38,'#0097ff',37,'font-style="italic"'));
    case 'cmcc':return s('<path d="M7 20q17-13 34-4" fill="none" stroke="#2f7fc4" stroke-width="5.6" stroke-linecap="round"/><path d="M7 29q17-13 34-4" fill="none" stroke="#7ac74f" stroke-width="5.6" stroke-linecap="round"/><path d="M10 38q15-11 31-4" fill="none" stroke="#2f7fc4" stroke-width="5.6" stroke-linecap="round"/>');
    case 'ctcc':return s('<path d="M13.5 43q-6-25 13-34.5Q42 1.5 45 12q2.6 9.5-11 12.5-11 2.4-10.5 12" fill="none" stroke="#1b4fa0" stroke-width="6.4" stroke-linecap="round"/><path d="M23.5 36.5q8 3 15-2" fill="none" stroke="#1b4fa0" stroke-width="5.6" stroke-linecap="round"/>');
    case 'cucc':return s('<g fill="none" stroke="#e60012" stroke-width="3.8"><rect x="15" y="15" width="18" height="18" rx="3" transform="rotate(45 24 24)"/><rect x="18.5" y="18.5" width="11" height="11" rx="2" transform="rotate(45 24 24)"/><circle cx="24" cy="8.5" r="4"/><circle cx="24" cy="39.5" r="4"/><circle cx="8.5" cy="24" r="4"/><circle cx="39.5" cy="24" r="4"/></g>');
    case 'sinopec':return s('<circle cx="24" cy="24" r="18.5" fill="none" stroke="#c8102e" stroke-width="2.6"/><path d="M15.5 37V13M20.5 37V11M25.5 37V13" stroke="#1c1c1e" stroke-width="3.2" stroke-linecap="round"/><path d="M12 33.5q12-9 24-3" fill="none" stroke="#c8102e" stroke-width="3.2" stroke-linecap="round"/><text x="31" y="21" font-family="inherit" font-size="6" font-weight="700" fill="#c8102e">中国</text><text x="31" y="29" font-family="inherit" font-size="6" font-weight="700" fill="#c8102e">石化</text>');
    case 'petrochina':return s('<path d="M7 30.5a17 15 0 0 1 34 0z" fill="#ffb02e"/><path d="M24 30.5 24 15M24 30.5 13 19M24 30.5 35 19M24 30.5 8.5 26M24 30.5 39.5 26" stroke="#fff" stroke-width="2.4"/><path d="M6.5 31.5h35l-4.5 10H11z" fill="#e31837"/>');
    case 'sgcc':return s(circ('#007a6e')+'<circle cx="24" cy="24" r="14.5" fill="none" stroke="#fff" stroke-width="2.4"/><ellipse cx="24" cy="24" rx="6.5" ry="14.5" fill="none" stroke="#fff" stroke-width="2"/><path d="M9.5 24h29M12.5 15.5h23M12.5 32.5h23" stroke="#fff" stroke-width="2" fill="none"/><path d="M13 35q11-7 22-14" stroke="#7fd1c0" stroke-width="2.6" fill="none"/>');
    case 'lingqiantong':return s('<path d="M14 8.5h20l9 12L24 41.5 5 20.5z" fill="#f7b500"/><path d="M14 8.5h20l4.5 6h-29z" fill="#ffd34d"/><path d="M5 20.5h38M24 41.5 15.5 20.5 24 8.5l8.5 12z" fill="none" stroke="#fff" stroke-width="2.2"/>');
    case 'licaitong':return s('<path d="M24 4.5q15 17.5 15 28a15 15 0 1 1-30 0q0-10.5 15-28z" fill="#2f9be8"/><path d="M24 24.5l6.5 6.5L24 37.5l-6.5-6.5z" fill="#fff"/><circle cx="24" cy="31" r="2.6" fill="#2f9be8"/>');
    case 'yuebao':return s('<circle cx="34" cy="11" r="6" fill="#ffb02e"/><path d="M4 29q12-14 27-11l13-8q-3.5 10 0 19l-13-6.5Q17 28 4 29z" fill="#ff6a2b"/><path d="M10 33q10 5 21 1" fill="none" stroke="#ff8a4d" stroke-width="3.4" stroke-linecap="round"/><circle cx="15" cy="25.5" r="2.7" fill="#fff"/>');
    case 'douyin':return s(circ('#161823')+note('#25f4ee',-1.6,1.2)+note('#fe2c55',1.6,-1.2)+note('#fff',0,0));
    case 'medical':return s(t('CHS',17,'#1b7fc1',25,'font-style="italic" letter-spacing="1"')+t('中国医疗保障',7.5,'#1b7fc1',36));
    case 'xiaobao':return s('<path d="M24 3.5l1.8 4.6L30.5 10l-4.7 1.8L24 16.5l-1.8-4.7L17.5 10l4.7-1.9z" fill="#ffb02e"/><path d="M16.5 15q7.5-5 15 0l2.5 6.5q6.5 5.5 3.8 13.2Q34.8 43 24 43t-13.8-8.3q-2.7-7.7 3.8-13.2z" fill="#ff7a45"/><circle cx="24" cy="32" r="6" fill="none" stroke="#fff" stroke-width="3.4"/><circle cx="24" cy="32" r="2.2" fill="#fff"/>');
    case 'qinmifu':return s('<path d="M16 39Q3.5 30 7.8 20.2q3.2-7.2 10.7-3.4 1.8 1 2.5 3 .7-2 2.5-3 7.5-3.8 10.7 3.4Q38.5 30 26 39l-5 3.6z" fill="#ff6a2b"/><path d="M33.5 42.5q-10-6.8-6.8-15 2.4-6.2 9.4-3.8 1.6.7 2.2 2.4.6-1.7 2.2-2.4 1.8-.6 3.4-.2" fill="none" stroke="#ff9a3d" stroke-width="4.4" stroke-linecap="round"/>');
    case 'housingfund':return s('<path d="M24 5.5 43 22.5l-6.5.8V42h-7.5V29.5H19V42h-7.5V23.3L5 22.5z" fill="#c8102e"/><path d="M24 13.5 34 22h-5.5v6h-9v-6H14z" fill="#fff"/>');
    case 'xiaojinguan':return s('<g fill="none" stroke="#c9a227" stroke-width="3.3"><ellipse cx="22.5" cy="28.5" rx="15.5" ry="12"/><circle cx="37.5" cy="28" r="5.6"/><path d="M14 18.5q1-6 7.5-5.5M16 40v4M30 40v4"/></g><circle cx="16" cy="25.5" r="2.2" fill="#c9a227"/><path d="M20 17.5h9" stroke="#c9a227" stroke-width="3.4" stroke-linecap="round"/>');
    case 'baitiao':return s(circ('#e1251b')+t('京东',12.5,'#fff',23)+t('白条',12.5,'#fff',37));
    case 'douyinpay':return s(circ('#00b8a9')+note('#fff',0,0));
    case 'taobao':return s(circ('#ff5000')+t('淘',21));
    case 'tmall':return s(circ('#e60023')+'<circle cx="24" cy="27.5" r="11" fill="#fff"/><path d="M15 20.5 13 11l8.5 4.5M33 20.5 35 11l-8.5 4.5" fill="#fff"/><circle cx="20" cy="26.5" r="1.9" fill="#e60023"/><circle cx="28" cy="26.5" r="1.9" fill="#e60023"/><path d="M21 32q3 2.4 6 0" fill="none" stroke="#e60023" stroke-width="2.2" stroke-linecap="round"/>');
    case 'pdd':return s(circ('#e02e24')+t('拼',21));
    case 'xianyu':return s(circ('#f5c518')+'<path d="M8 27q11-11 23-8l9.5-6.5q-2.5 8.5 0 15L31 22q-12 5-23 5z" fill="#fff"/><circle cx="16.5" cy="24.5" r="2.3" fill="#f5c518"/>');
    case 'vipshop':return s(circ('#e4007f')+t('唯',21));
    case 'suning':return s(circ('#f7b500')+t('宁',21,'#7a5200'));
    case 'kuaishou':return s(circ('#ff4906')+'<path d="M19.5 14.5 34.5 24l-15 9.5z" fill="#fff"/>');
    case 'dewu':return s(circ('#00c2a8')+t('得',21));
    case 'xiaohongshu':return s('<rect x="6.5" y="6.5" width="35" height="35" rx="10" fill="#ff2442"/>'+t('红',21));
    case 'unionpay':return s(circ('#d9232e')+'<path d="M13.5 34.5a9.5 9.5 0 0 1 1.5-19 12.5 12.5 0 0 1 23.5 3.5 8.5 8.5 0 0 1-2.5 15.5z" fill="#fff"/>');
    case 'applepay':return s(circ('#111')+t('Pay',13.5));
    case 'cash':return s(circ('#34c759')+t('¥',21));
    /* ---- 银行 ---- */
    case 'citic':return s('<defs><clipPath id="citicClip"><circle cx="24" cy="24" r="19"/></clipPath></defs>'+circ('#c8102e')+'<g clip-path="url(#citicClip)" fill="#fff"><rect x="9" y="4" width="2.7" height="40"/><rect x="14.5" y="4" width="2.7" height="40"/><rect x="20" y="4" width="2.7" height="40"/><rect x="25.5" y="4" width="2.7" height="40"/><rect x="31" y="4" width="2.7" height="40"/><rect x="36.5" y="4" width="2.7" height="40"/></g><path d="M24 17l5 7-5 7-5-7z" fill="#c8102e"/>');
    case 'ceb':return s('<text x="11" y="31" text-anchor="middle" font-size="17" font-weight="800" font-style="italic" fill="#f5b301">E</text><text x="30" y="31" text-anchor="middle" font-size="15" font-weight="800" font-style="italic" fill="#6c2bd9">Bank</text>');
    case 'abc':return s('<circle cx="24" cy="24" r="18" fill="none" stroke="#009174" stroke-width="3.8"/><path d="M24 11v26M16.5 34.5h15" stroke="#009174" stroke-width="3.8" stroke-linecap="round"/><path d="M15 16.5q9 6.5 18 0M15 24.5q9 6.5 18 0" fill="none" stroke="#009174" stroke-width="3.2"/>');
    case 'ccb':return s('<path d="M39.5 12.5a17.5 17.5 0 1 0 0 23" fill="none" stroke="#005baa" stroke-width="7.5" stroke-linecap="round"/><path d="M25 16.5l8.5 7.5L25 31.5l-8.5-7.5z" fill="#005baa"/>');
    case 'psbc':return s('<path d="M8 42V13l11 8.5V11l7.5 6V11l7.5 6.5V42h-9V25.5l-7.5 5V20l-7.5 5.5V42z" fill="#007a3d"/>');
    case 'boc':return s('<circle cx="24" cy="24" r="18" fill="none" stroke="#a71e32" stroke-width="4"/><rect x="17.5" y="17.5" width="13" height="13" fill="none" stroke="#a71e32" stroke-width="3.8"/><path d="M24 6.5v11M24 30.5v11" stroke="#a71e32" stroke-width="4"/>');
    case 'bocom':return s('<path d="M33 7.5a16.5 16.5 0 1 0 9 25" fill="none" stroke="#003a8c" stroke-width="7" stroke-linecap="round"/><circle cx="27.5" cy="27.5" r="6.4" fill="#003a8c"/>');
    case 'cmbc':return s('<path d="M9 33.5q15-21 30-17-6.5 12.5-21 15 12.5 1.5 19 8.5-15 4.5-28-6.5z" fill="#007a87"/><path d="M10.5 17.5q13.5-9 27-4.5" fill="none" stroke="#7ac74f" stroke-width="4.6" stroke-linecap="round"/>');
    case 'spdb':return s(t('pd',27,'#004b8d',34,'font-style="italic" letter-spacing="-3"'));
    case 'cib':return s('<ellipse cx="24" cy="25" rx="19.5" ry="12.5" fill="none" stroke="#004ea2" stroke-width="4.8"/><circle cx="24" cy="25" r="5.8" fill="#004ea2"/><path d="M10 15q14-8 28 0" fill="none" stroke="#004ea2" stroke-width="3.6" stroke-linecap="round"/>');
    case 'pingan':return s('<rect x="2.5" y="14.5" width="43" height="19" rx="3.5" fill="#f26522"/>'+t('中国平安',9.5,'#fff',28));
    case 'icbc':return s('<circle cx="24" cy="24" r="18.5" fill="none" stroke="#c7000b" stroke-width="3.6"/><path d="M15.5 15.5h17M15.5 32.5h17M18.5 24h11M24 15.5v17M15.5 15.5v6M32.5 15.5v6M15.5 26.5v6M32.5 26.5v6" stroke="#c7000b" stroke-width="3.4" stroke-linecap="round"/>');
    case 'cgb':return s('<path d="M24 6.5 42 41.5H31L24 26.5l-7 15H6z" fill="#c8102e"/><path d="M24 6.5 31 41.5h-4.5L24 26.5z" fill="#8f0d20"/>');
    case 'cmb':return s(circ('#d32f2f')+'<path d="M10.5 35 18.5 15l5.5 10.5L29.5 15l8 20h-7.2l-6.3-12-6.3 12z" fill="#fff"/>');
    case 'mybank':return s('<path d="M7.5 41V9.5L24 24 40.5 9.5V41H30.5V24.5L24 31l-6.5-6.5V41z" fill="#1677ff"/>');
    case 'hxb':return s(circ('#d22630')+t('华',20));
    case 'bob':return s(circ('#c8102e')+t('京',20));
    case 'bosh':return s(circ('#b08d3e')+t('沪',20));
    case 'nbcb':return s(circ('#f26522')+t('甬',20));
    case 'jsb':return s(circ('#005bac')+t('苏',20));
    case 'czb':return s(circ('#a6192e')+t('浙',20));
    case 'cbhb':return s(circ('#00539b')+t('渤',20));
    case 'hfb':return s(circ('#8a6d3b')+t('恒',20));
    case 'hsbc':return s('<path d="M7 11.5h34L24 24zM7 36.5h34L24 24z" fill="#db0011"/>');
    /* ---- 其他 ---- */
    case 'card':return s('<rect x="4.5" y="11.5" width="39" height="26" rx="5.5" fill="#5aa9e9"/><rect x="4.5" y="18.5" width="39" height="5.5" fill="#fff" opacity=".9"/><rect x="10.5" y="29" width="11" height="4.2" rx="2.1" fill="#fff"/>');
    case 'credit':return s('<rect x="15.5" y="7.5" width="29" height="21" rx="5" fill="#a8c8be"/><rect x="3.5" y="15.5" width="29" height="21" rx="5" fill="#7fb3a8"/><rect x="3.5" y="21.5" width="29" height="5" fill="#fff" opacity=".9"/><rect x="8.5" y="30" width="9" height="3.6" rx="1.8" fill="#fff"/>');
    case 'mealcard':return s('<path d="M6.5 28.5a17.5 12.5 0 0 0 35 0z" fill="#7fbf3f"/><path d="M11 25.5q3-9 10-6 2-8 9-5 8-2.5 9.5 11" fill="none" stroke="#7fbf3f" stroke-width="4.4" stroke-linecap="round"/><path d="M14 33.5h20" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>');
    case 'wealth':return s('<path d="M16.5 13.5q7.5-6 15 0l2.5 6.5q6.5 5.5 3.8 13.2Q34.8 42 24 42t-13.8-8.8q-2.7-7.7 3.8-13.2z" fill="#ff8a1e"/><circle cx="24" cy="31" r="6" fill="none" stroke="#fff" stroke-width="3.4"/><circle cx="24" cy="31" r="2.2" fill="#fff"/>');
    case 'vipcard':return s('<rect x="4.5" y="11.5" width="39" height="26" rx="6.5" fill="#f2795c"/><rect x="4.5" y="17" width="39" height="4.5" fill="#fff" opacity=".55"/>'+t('VIP',13.5,'#fff',32));
    case 'ecard':return s('<rect x="4.5" y="11.5" width="39" height="26" rx="6.5" fill="#f5a623"/><rect x="4.5" y="17" width="39" height="4.5" fill="#fff" opacity=".55"/><path d="M27.5 14.5 15.5 27.5h7.2l-3.2 9.5L32 23.5h-7.2z" fill="#fff"/>');
    case 'buscard':return s('<rect x="4.5" y="9.5" width="39" height="29" rx="6.5" fill="#e8604c"/><path d="M11.5 18.5h19M11.5 25.5h19" stroke="#fff" stroke-width="3.8" stroke-linecap="round"/>'+t('公',11.5,'#fff',36));
    case 'transit':return s('<rect x="8.5" y="6.5" width="31" height="29" rx="7.5" fill="#2ec4b6"/><rect x="13.5" y="12.5" width="21" height="10.5" rx="2.5" fill="#fff"/><circle cx="16.5" cy="30" r="3" fill="#fff"/><circle cx="31.5" cy="30" r="3" fill="#fff"/>');
    case 'overseas':return s(circ('#5b8def')+'<circle cx="24" cy="24" r="13.5" fill="none" stroke="#fff" stroke-width="2.6"/><ellipse cx="24" cy="24" rx="6.2" ry="13.5" fill="none" stroke="#fff" stroke-width="2.2"/><path d="M10.5 24h27M13.5 15.5h21M13.5 32.5h21" stroke="#fff" stroke-width="2.2" fill="none"/>');
    case 'piggy':return s('<ellipse cx="22.5" cy="28.5" rx="15.5" ry="12" fill="#e88bb0"/><circle cx="37.5" cy="28" r="5.6" fill="#e88bb0"/><circle cx="16" cy="25.5" r="2.2" fill="#fff"/><path d="M14 18.5q1-6 7.5-5.5" fill="none" stroke="#e88bb0" stroke-width="4" stroke-linecap="round"/>');
    default:
      if(String(b.id).indexOf('custom:')===0)return s(circ(c)+t(b.text,b.text.length>1?15:20));
      return s(circ(c)+t(b.text,b.text.length>2?12:(b.text.length>1?16:20)));
  }
}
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
   '2027-02-05':['除夕',1],'2027-02-06':['春节',1],'2027-02-20':['元宵节',0],'2027-04-05':['清明节',1],'2027-06-09':['端午节',1],'2027-09-15':['中秋节',1],'2027-12-22':['冬至',0],
   '2028-01-25':['除夕',1],'2028-01-26':['春节',1],'2028-02-09':['元宵节',0],'2028-04-04':['清明节',1],'2028-05-28':['端午节',1],'2028-10-03':['中秋节',1],'2028-12-21':['冬至',0]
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
/* 农历数据 2019-2036（寿星天文历生成）：[正月初一公历日期, 闰月(0=无), 各月天数] */
var LUNAR_DATA={
2019:['2019-02-05',0,[30,29,30,29,30,29,29,30,29,29,30,30]],2020:['2020-01-25',4,[29,30,30,30,29,30,29,29,30,29,30,29,30]],2021:['2021-02-12',0,[29,30,30,29,30,29,30,29,30,29,30,29]],2022:['2022-02-01',0,[30,29,30,29,30,30,29,30,29,30,29,30]],2023:['2023-01-22',2,[29,30,29,29,30,30,29,30,30,29,30,29,30]],2024:['2024-02-10',0,[29,30,29,29,30,29,30,30,29,30,30,29]],2025:['2025-01-29',6,[30,29,30,29,29,30,29,30,29,30,30,30,29]],2026:['2026-02-17',0,[30,29,30,29,29,30,29,29,30,30,30,29]],2027:['2027-02-06',0,[30,30,29,30,29,29,30,29,29,30,30,29]],2028:['2028-01-26',5,[30,30,30,29,30,29,29,30,29,29,30,30,29]],2029:['2029-02-13',0,[30,30,29,30,29,30,29,30,29,29,30,30]],2030:['2030-02-03',0,[29,30,29,30,30,29,30,29,30,29,30,29]],2031:['2031-01-23',3,[29,30,30,29,30,29,30,30,29,30,29,30,29]],2032:['2032-02-11',0,[30,29,29,30,29,30,30,29,30,30,29,30]],2033:['2033-01-31',11,[29,30,29,29,30,29,30,29,30,30,30,29,30]],2034:['2034-02-19',0,[29,30,29,29,30,29,30,29,30,30,29,30]],2035:['2035-02-08',0,[30,29,30,29,29,30,29,29,30,30,29,30]],2036:['2036-01-28',6,[30,30,29,30,29,29,30,29,29,30,29,30,30]]
};
/* 二十四节气 2019-2036 */
var SOLAR_TERMS={"2019-01-05": "小寒", "2019-01-20": "大寒", "2019-02-04": "立春", "2019-02-19": "雨水", "2019-03-06": "惊蛰", "2019-03-21": "春分", "2019-04-05": "清明", "2019-04-20": "谷雨", "2019-05-06": "立夏", "2019-05-21": "小满", "2019-06-06": "芒种", "2019-06-21": "夏至", "2019-07-07": "小暑", "2019-07-23": "大暑", "2019-08-08": "立秋", "2019-08-23": "处暑", "2019-09-08": "白露", "2019-09-23": "秋分", "2019-10-08": "寒露", "2019-10-24": "霜降", "2019-11-08": "立冬", "2019-11-22": "小雪", "2019-12-07": "大雪", "2019-12-22": "冬至", "2020-01-06": "小寒", "2020-01-20": "大寒", "2020-02-04": "立春", "2020-02-19": "雨水", "2020-03-05": "惊蛰", "2020-03-20": "春分", "2020-04-04": "清明", "2020-04-19": "谷雨", "2020-05-05": "立夏", "2020-05-20": "小满", "2020-06-05": "芒种", "2020-06-21": "夏至", "2020-07-06": "小暑", "2020-07-22": "大暑", "2020-08-07": "立秋", "2020-08-22": "处暑", "2020-09-07": "白露", "2020-09-22": "秋分", "2020-10-08": "寒露", "2020-10-23": "霜降", "2020-11-07": "立冬", "2020-11-22": "小雪", "2020-12-07": "大雪", "2020-12-21": "冬至", "2021-01-05": "小寒", "2021-01-20": "大寒", "2021-02-03": "立春", "2021-02-18": "雨水", "2021-03-05": "惊蛰", "2021-03-20": "春分", "2021-04-04": "清明", "2021-04-20": "谷雨", "2021-05-05": "立夏", "2021-05-21": "小满", "2021-06-05": "芒种", "2021-06-21": "夏至", "2021-07-07": "小暑", "2021-07-22": "大暑", "2021-08-07": "立秋", "2021-08-23": "处暑", "2021-09-07": "白露", "2021-09-23": "秋分", "2021-10-08": "寒露", "2021-10-23": "霜降", "2021-11-07": "立冬", "2021-11-22": "小雪", "2021-12-07": "大雪", "2021-12-21": "冬至", "2022-01-05": "小寒", "2022-01-20": "大寒", "2022-02-04": "立春", "2022-02-19": "雨水", "2022-03-05": "惊蛰", "2022-03-20": "春分", "2022-04-05": "清明", "2022-04-20": "谷雨", "2022-05-05": "立夏", "2022-05-21": "小满", "2022-06-06": "芒种", "2022-06-21": "夏至", "2022-07-07": "小暑", "2022-07-23": "大暑", "2022-08-07": "立秋", "2022-08-23": "处暑", "2022-09-07": "白露", "2022-09-23": "秋分", "2022-10-08": "寒露", "2022-10-23": "霜降", "2022-11-07": "立冬", "2022-11-22": "小雪", "2022-12-07": "大雪", "2022-12-22": "冬至", "2023-01-05": "小寒", "2023-01-20": "大寒", "2023-02-04": "立春", "2023-02-19": "雨水", "2023-03-06": "惊蛰", "2023-03-21": "春分", "2023-04-05": "清明", "2023-04-20": "谷雨", "2023-05-06": "立夏", "2023-05-21": "小满", "2023-06-06": "芒种", "2023-06-21": "夏至", "2023-07-07": "小暑", "2023-07-23": "大暑", "2023-08-08": "立秋", "2023-08-23": "处暑", "2023-09-08": "白露", "2023-09-23": "秋分", "2023-10-08": "寒露", "2023-10-24": "霜降", "2023-11-08": "立冬", "2023-11-22": "小雪", "2023-12-07": "大雪", "2023-12-22": "冬至", "2024-01-06": "小寒", "2024-01-20": "大寒", "2024-02-04": "立春", "2024-02-19": "雨水", "2024-03-05": "惊蛰", "2024-03-20": "春分", "2024-04-04": "清明", "2024-04-19": "谷雨", "2024-05-05": "立夏", "2024-05-20": "小满", "2024-06-05": "芒种", "2024-06-21": "夏至", "2024-07-06": "小暑", "2024-07-22": "大暑", "2024-08-07": "立秋", "2024-08-22": "处暑", "2024-09-07": "白露", "2024-09-22": "秋分", "2024-10-08": "寒露", "2024-10-23": "霜降", "2024-11-07": "立冬", "2024-11-22": "小雪", "2024-12-06": "大雪", "2024-12-21": "冬至", "2025-01-05": "小寒", "2025-01-20": "大寒", "2025-02-03": "立春", "2025-02-18": "雨水", "2025-03-05": "惊蛰", "2025-03-20": "春分", "2025-04-04": "清明", "2025-04-20": "谷雨", "2025-05-05": "立夏", "2025-05-21": "小满", "2025-06-05": "芒种", "2025-06-21": "夏至", "2025-07-07": "小暑", "2025-07-22": "大暑", "2025-08-07": "立秋", "2025-08-23": "处暑", "2025-09-07": "白露", "2025-09-23": "秋分", "2025-10-08": "寒露", "2025-10-23": "霜降", "2025-11-07": "立冬", "2025-11-22": "小雪", "2025-12-07": "大雪", "2025-12-21": "冬至", "2026-01-05": "小寒", "2026-01-20": "大寒", "2026-02-04": "立春", "2026-02-18": "雨水", "2026-03-05": "惊蛰", "2026-03-20": "春分", "2026-04-05": "清明", "2026-04-20": "谷雨", "2026-05-05": "立夏", "2026-05-21": "小满", "2026-06-05": "芒种", "2026-06-21": "夏至", "2026-07-07": "小暑", "2026-07-23": "大暑", "2026-08-07": "立秋", "2026-08-23": "处暑", "2026-09-07": "白露", "2026-09-23": "秋分", "2026-10-08": "寒露", "2026-10-23": "霜降", "2026-11-07": "立冬", "2026-11-22": "小雪", "2026-12-07": "大雪", "2026-12-22": "冬至", "2027-01-05": "小寒", "2027-01-20": "大寒", "2027-02-04": "立春", "2027-02-19": "雨水", "2027-03-06": "惊蛰", "2027-03-21": "春分", "2027-04-05": "清明", "2027-04-20": "谷雨", "2027-05-06": "立夏", "2027-05-21": "小满", "2027-06-06": "芒种", "2027-06-21": "夏至", "2027-07-07": "小暑", "2027-07-23": "大暑", "2027-08-08": "立秋", "2027-08-23": "处暑", "2027-09-08": "白露", "2027-09-23": "秋分", "2027-10-08": "寒露", "2027-10-23": "霜降", "2027-11-07": "立冬", "2027-11-22": "小雪", "2027-12-07": "大雪", "2027-12-22": "冬至", "2028-01-06": "小寒", "2028-01-20": "大寒", "2028-02-04": "立春", "2028-02-19": "雨水", "2028-03-05": "惊蛰", "2028-03-20": "春分", "2028-04-04": "清明", "2028-04-19": "谷雨", "2028-05-05": "立夏", "2028-05-20": "小满", "2028-06-05": "芒种", "2028-06-21": "夏至", "2028-07-06": "小暑", "2028-07-22": "大暑", "2028-08-07": "立秋", "2028-08-22": "处暑", "2028-09-07": "白露", "2028-09-22": "秋分", "2028-10-08": "寒露", "2028-10-23": "霜降", "2028-11-07": "立冬", "2028-11-22": "小雪", "2028-12-06": "大雪", "2028-12-21": "冬至", "2029-01-05": "小寒", "2029-01-20": "大寒", "2029-02-03": "立春", "2029-02-18": "雨水", "2029-03-05": "惊蛰", "2029-03-20": "春分", "2029-04-04": "清明", "2029-04-20": "谷雨", "2029-05-05": "立夏", "2029-05-21": "小满", "2029-06-05": "芒种", "2029-06-21": "夏至", "2029-07-07": "小暑", "2029-07-22": "大暑", "2029-08-07": "立秋", "2029-08-23": "处暑", "2029-09-07": "白露", "2029-09-23": "秋分", "2029-10-08": "寒露", "2029-10-23": "霜降", "2029-11-07": "立冬", "2029-11-22": "小雪", "2029-12-07": "大雪", "2029-12-21": "冬至", "2030-01-05": "小寒", "2030-01-20": "大寒", "2030-02-04": "立春", "2030-02-18": "雨水", "2030-03-05": "惊蛰", "2030-03-20": "春分", "2030-04-05": "清明", "2030-04-20": "谷雨", "2030-05-05": "立夏", "2030-05-21": "小满", "2030-06-05": "芒种", "2030-06-21": "夏至", "2030-07-07": "小暑", "2030-07-23": "大暑", "2030-08-07": "立秋", "2030-08-23": "处暑", "2030-09-07": "白露", "2030-09-23": "秋分", "2030-10-08": "寒露", "2030-10-23": "霜降", "2030-11-07": "立冬", "2030-11-22": "小雪", "2030-12-07": "大雪", "2030-12-22": "冬至", "2031-01-05": "小寒", "2031-01-20": "大寒", "2031-02-04": "立春", "2031-02-19": "雨水", "2031-03-06": "惊蛰", "2031-03-21": "春分", "2031-04-05": "清明", "2031-04-20": "谷雨", "2031-05-06": "立夏", "2031-05-21": "小满", "2031-06-06": "芒种", "2031-06-21": "夏至", "2031-07-07": "小暑", "2031-07-23": "大暑", "2031-08-08": "立秋", "2031-08-23": "处暑", "2031-09-08": "白露", "2031-09-23": "秋分", "2031-10-08": "寒露", "2031-10-23": "霜降", "2031-11-07": "立冬", "2031-11-22": "小雪", "2031-12-07": "大雪", "2031-12-22": "冬至", "2032-01-06": "小寒", "2032-01-20": "大寒", "2032-02-04": "立春", "2032-02-19": "雨水", "2032-03-05": "惊蛰", "2032-03-20": "春分", "2032-04-04": "清明", "2032-04-19": "谷雨", "2032-05-05": "立夏", "2032-05-20": "小满", "2032-06-05": "芒种", "2032-06-21": "夏至", "2032-07-06": "小暑", "2032-07-22": "大暑", "2032-08-07": "立秋", "2032-08-22": "处暑", "2032-09-07": "白露", "2032-09-22": "秋分", "2032-10-08": "寒露", "2032-10-23": "霜降", "2032-11-07": "立冬", "2032-11-22": "小雪", "2032-12-06": "大雪", "2032-12-21": "冬至", "2033-01-05": "小寒", "2033-01-20": "大寒", "2033-02-03": "立春", "2033-02-18": "雨水", "2033-03-05": "惊蛰", "2033-03-20": "春分", "2033-04-04": "清明", "2033-04-20": "谷雨", "2033-05-05": "立夏", "2033-05-21": "小满", "2033-06-05": "芒种", "2033-06-21": "夏至", "2033-07-07": "小暑", "2033-07-22": "大暑", "2033-08-07": "立秋", "2033-08-23": "处暑", "2033-09-07": "白露", "2033-09-23": "秋分", "2033-10-08": "寒露", "2033-10-23": "霜降", "2033-11-07": "立冬", "2033-11-22": "小雪", "2033-12-07": "大雪", "2033-12-21": "冬至", "2034-01-05": "小寒", "2034-01-20": "大寒", "2034-02-04": "立春", "2034-02-18": "雨水", "2034-03-05": "惊蛰", "2034-03-20": "春分", "2034-04-05": "清明", "2034-04-20": "谷雨", "2034-05-05": "立夏", "2034-05-21": "小满", "2034-06-05": "芒种", "2034-06-21": "夏至", "2034-07-07": "小暑", "2034-07-23": "大暑", "2034-08-07": "立秋", "2034-08-23": "处暑", "2034-09-07": "白露", "2034-09-23": "秋分", "2034-10-08": "寒露", "2034-10-23": "霜降", "2034-11-07": "立冬", "2034-11-22": "小雪", "2034-12-07": "大雪", "2034-12-22": "冬至", "2035-01-05": "小寒", "2035-01-20": "大寒", "2035-02-04": "立春", "2035-02-19": "雨水", "2035-03-06": "惊蛰", "2035-03-21": "春分", "2035-04-05": "清明", "2035-04-20": "谷雨", "2035-05-05": "立夏", "2035-05-21": "小满", "2035-06-06": "芒种", "2035-06-21": "夏至", "2035-07-07": "小暑", "2035-07-23": "大暑", "2035-08-07": "立秋", "2035-08-23": "处暑", "2035-09-08": "白露", "2035-09-23": "秋分", "2035-10-08": "寒露", "2035-10-23": "霜降", "2035-11-07": "立冬", "2035-11-22": "小雪", "2035-12-07": "大雪", "2035-12-22": "冬至", "2036-01-06": "小寒", "2036-01-20": "大寒", "2036-02-04": "立春", "2036-02-19": "雨水", "2036-03-05": "惊蛰", "2036-03-20": "春分", "2036-04-04": "清明", "2036-04-19": "谷雨", "2036-05-05": "立夏", "2036-05-20": "小满", "2036-06-05": "芒种", "2036-06-21": "夏至", "2036-07-06": "小暑", "2036-07-22": "大暑", "2036-08-07": "立秋", "2036-08-22": "处暑", "2036-09-07": "白露", "2036-09-22": "秋分", "2036-10-08": "寒露", "2036-10-23": "霜降", "2036-11-07": "立冬", "2036-11-22": "小雪", "2036-12-06": "大雪", "2036-12-21": "冬至"};

var LUNAR_MONTHS=['正月','二月','三月','四月','五月','六月','七月','八月','九月','十月','冬月','腊月'];
var LUNAR_DAYS=['初一','初二','初三','初四','初五','初六','初七','初八','初九','初十','十一','十二','十三','十四','十五','十六','十七','十八','十九','二十','廿一','廿二','廿三','廿四','廿五','廿六','廿七','廿八','廿九','三十'];
function lunarOf(ds){
  var y=+ds.slice(0,4);
  for(var ly=y;ly>=y-1;ly--){
    var rec=LUNAR_DATA[ly];if(!rec)continue;
    var base=new Date(rec[0]+'T00:00:00');
    var diff=Math.round((new Date(ds+'T00:00:00')-base)/864e5);
    if(diff<0)continue;
    var months=rec[2],leap=rec[1],mn=1,idx=0;
    while(idx<months.length){
      if(diff<months[idx])return{year:ly,month:mn,day:diff+1,leap:false,
        monthName:LUNAR_MONTHS[mn-1],dayName:LUNAR_DAYS[diff]};
      diff-=months[idx];idx++;
      if(mn===leap&&idx<months.length){
        if(diff<months[idx])return{year:ly,month:mn,day:diff+1,leap:true,
          monthName:'闰'+LUNAR_MONTHS[mn-1],dayName:LUNAR_DAYS[diff]};
        diff-=months[idx];idx++;
      }
      mn++;
    }
  }
  return null;
}
function lunarCellText(ds){
  var l=lunarOf(ds);if(!l)return'';
  return l.day===1?l.monthName:l.dayName;
}
function lunarFullText(ds){
  var l=lunarOf(ds);if(!l)return'';
  return '农历'+l.monthName+l.dayName;
}
/* ---------- 汇率 ---------- */
var FX_DEFAULT={USD:7.2,EUR:7.8,JPY:0.048,HKD:0.92,GBP:9.1,AUD:4.7,CAD:5.1,SGD:5.4,KRW:0.0052,TWD:0.22,THB:0.21};
function rateOf(cur){
  if(!cur||cur==='CNY')return 1;
  var fx=(typeof S!=='undefined'&&S)?S.fx:null;
  if(fx){
    if(fx.manual&&fx.manual[cur])return fx.manual[cur];
    if(fx.rates&&fx.rates[cur])return fx.rates[cur];
  }
  return FX_DEFAULT[cur]||1;
}
function fxSourceLabel(cur){
  if(!cur||cur==='CNY')return'';
  var fx=S&&S.fx;
  if(fx&&fx.manual&&fx.manual[cur])return'手动汇率';
  if(fx&&fx.rates&&fx.rates[cur]&&fx.updatedAt)return'实时汇率';
  return'参考汇率';
}
function fxUpdatedLabel(){
  var fx=S&&S.fx;
  if(!fx||!fx.updatedAt)return'汇率尚未联网更新（当前为参考/手动汇率）';
  var d=new Date(fx.updatedAt);
  return '实时汇率更新于 '+(d.getMonth()+1)+'月'+d.getDate()+'日 '+pad(d.getHours())+':'+pad(d.getMinutes());
}
var fxFetching=false,fxWaiters=[];
function refreshFx(force,cb){
  if(typeof fetch==='undefined'){if(cb)cb(false);return;}
  if(fxFetching){if(cb)fxWaiters.push(cb);return;}
  if(!force&&S.fx&&S.fx.updatedAt&&Date.now()-S.fx.updatedAt<12*3600e3){if(cb)cb(false);return;}
  fxFetching=true;
  function done(ok){
    fxFetching=false;
    var w=fxWaiters;fxWaiters=[];
    if(cb)cb(ok);
    w.forEach(function(f){f(ok);});
  }
  function apply(rates){
    if(!rates||!Object.keys(rates).length)return false;
    S.fx.rates=rates;S.fx.updatedAt=Date.now();save();return true;
  }
  fetch('https://open.er-api.com/v6/latest/CNY').then(function(r){return r.json();}).then(function(j){
    var rates={};
    if(j&&j.rates)CURRENCIES.forEach(function(c){
      if(c!=='CNY'&&j.rates[c])rates[c]=Math.round(1/j.rates[c]*10000)/10000;});
    if(apply(rates)){done(true);return;}
    throw new Error('empty');
  }).catch(function(){
    var list=CURRENCIES.filter(function(c){return c!=='CNY';}).join(',');
    fetch('https://api.frankfurter.app/latest?from=CNY&to='+list)
      .then(function(r){return r.json();}).then(function(j){
        var rates={};
        if(j&&j.rates)CURRENCIES.forEach(function(c){
          if(c!=='CNY'&&j.rates[c])rates[c]=Math.round(1/j.rates[c]*10000)/10000;});
        done(apply(rates));
      }).catch(function(){done(false);});
  });
}
/* ---------- 多币种子账户 ---------- */
function acctBalances(a){
  if(!a.balances)a.balances={};
  if(a.balances[a.currency]===undefined)a.balances[a.currency]=a.balance||0;
  return a.balances;
}
function acctBal(a,cur){return acctBalances(a)[cur]||0;}
function acctHasCur(a,cur){return Object.prototype.hasOwnProperty.call(acctBalances(a),cur);}
function acctCurrencies(a){return Object.keys(acctBalances(a));}
function acctTotalCNY(a){
  var s=0,b=acctBalances(a);
  for(var c in b)s+=b[c]*rateOf(c);
  return Math.round(s*100)/100;
}
function syncAcctPrimary(a){a.balance=Math.round((acctBalances(a)[a.currency]||0)*100)/100;}
function addToBalance(a,cur,delta){
  var b=acctBalances(a);
  b[cur]=Math.round(((b[cur]||0)+delta)*100)/100;
  syncAcctPrimary(a);
}
function curLabel(cur){return cur+' · '+(CUR_NAME[cur]||'');}
function moneyText(amount,cur){
  cur=cur||'CNY';
  return (amount<0?'-':'')+(CUR_SYM[cur]||'')+fmt(Math.abs(amount))+' '+cur;
}

function defaultAccounts(){
  function a(name,type,balance,extra){var o={id:'a_'+name,name:name,type:type,currency:'CNY',rate:1,balance:balance,limit:0,include:true,hidden:false,archived:false,icon:'',color:''};if(extra)for(var k in extra)o[k]=extra[k];o.balances={};o.balances[o.currency]=balance;return o;}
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
  return migrate({version:6,accounts:defaultAccounts(),txs:txs,rules:{},budgets:{},
    goals:[{id:'g_default',name:'攒钱目标',target:100000,deadline:'2027-12-31',icon:'🎯',color:'#f59a1d',allocations:[]}],
    investments:[],deposits:[],subs:[],customExp:{},customInc:{},seq:txs.length,
    fx:{rates:{},manual:{},updatedAt:0},
    settings:{statTab:'overview',chartType:'wave',compare:'mom',showExp:true,showInc:true,showNet:true,autoSortCats:false,theme:'warm',subRemindDays:3,chartPalette:'morandi',iconStyle:'hand',iconDecor:'default',fabAction:'classic',fabLongAction:'switch',keyboard:{style:'default',height:1,font:20,formula:'calc',order:'789',vibrate:true},ai:{baseUrl:'https://api.openai.com/v1',key:'',model:'gpt-4o-mini'}}});
}
/* 兼容迁移：只补默认值/新字段，绝不覆盖用户已有数据 */
function defaultCats(){
  return {
    exp:Object.keys(EXP_CATS).map(function(n){return{name:n,icon:CAT_ICON[n]||'🧾',subs:EXP_CATS[n].slice()};}),
    inc:Object.keys(INC_CATS).map(function(n){return{name:n,icon:CAT_ICON[n]||'🧾',subs:INC_CATS[n].slice()};})
  };
}
function migrate(s){
  if(!s||typeof s!=='object')return seedState();
  s.accounts=s.accounts||[];s.txs=s.txs||[];s.rules=s.rules||{};s.budgets=s.budgets||{};
  s.customExp=s.customExp||{};s.customInc=s.customInc||{};
  if(typeof s.seq!=='number')s.seq=s.txs.length;
  if(!s.fx||typeof s.fx!=='object')s.fx={rates:{},manual:{},updatedAt:0};
  if(!s.fx.rates)s.fx.rates={};if(!s.fx.manual)s.fx.manual={};
  if(!s.fx.updatedAt)s.fx.updatedAt=0;
  s.accounts.forEach(function(a){
    if(a.icon===undefined)a.icon='';if(a.color===undefined)a.color='';
    if(!validIconImg(a.iconImg))a.iconImg='';
    if(a.badge===undefined)a.badge=badgeForName(a.name);
    if(a.rate===undefined)a.rate=1;if(a.limit===undefined)a.limit=0;
    if(a.include===undefined)a.include=true;
    if(a.hidden===undefined)a.hidden=false;if(a.archived===undefined)a.archived=false;
    if(!a.currency)a.currency='CNY';
    if(!a.balances||typeof a.balances!=='object'){
      a.balances={};a.balances[a.currency]=a.balance||0;
    }
    if(a.balances[a.currency]===undefined)a.balances[a.currency]=a.balance||0;
    a.balance=Math.round((a.balances[a.currency]||0)*100)/100;
    /* 旧版账户手动汇率作为缓存汇率种子，联网更新后被实时汇率取代 */
    if(a.currency!=='CNY'&&a.rate&&a.rate!==1&&!s.fx.rates[a.currency]&&!s.fx.manual[a.currency])
      s.fx.rates[a.currency]=a.rate;
  });
  s.txs.forEach(function(t){
    if(!t.tags)t.tags=[];if(t.reimburse===undefined)t.reimburse='none';
    if(t.merchant===undefined)t.merchant='';if(t.remark===undefined)t.remark='';
    if(t.toAccount===undefined)t.toAccount='';if(t.cat2===undefined)t.cat2='';
    if(t.refundOf===undefined)t.refundOf='';
    if(t.goalId===undefined)t.goalId='';
    if(t.noMatch===undefined)t.noMatch=false;
    if(!t.currency)t.currency='CNY';
    if(!t.rate)t.rate=(t.currency==='CNY'?1:(s.fx.manual[t.currency]||s.fx.rates[t.currency]||FX_DEFAULT[t.currency]||1));
    if(!t.settleCurrency)t.settleCurrency=t.currency;
    if(t.settleAmount===undefined||t.settleAmount===null)t.settleAmount=t.amount;
    if(!t.toCurrency)t.toCurrency=t.currency;
    if(t.toAmount===undefined||t.toAmount===null)t.toAmount=t.amount;
    if(!t.toSettleCurrency)t.toSettleCurrency=t.toCurrency;
    if(t.toSettleAmount===undefined||t.toSettleAmount===null)t.toSettleAmount=t.toAmount;
  });
  if(!s.refundMatchV){matchRefunds(s.txs);s.refundMatchV=1;}
  if(!Array.isArray(s.goals)){
    s.goals=[];
    if(s.goal&&s.goal.target){
      s.goals.push({id:'g_car',name:s.goal.name||'攒钱目标',target:s.goal.target,deadline:s.goal.deadline||'2027-12-31',
        icon:'🚗',color:'#f59a1d',allocations:s.goal.saved>0?[{account:'',amount:s.goal.saved,currency:'CNY'}]:[]});
    }
  }
  s.goals.forEach(function(g){
    if(!g.id)g.id='g'+Math.random().toString(36).slice(2,9);
    if(!g.icon)g.icon='🎯';if(!g.color)g.color='#f59a1d';
    if(!Array.isArray(g.allocations))g.allocations=[];
    g.allocations.forEach(function(al){if(!al.currency)al.currency='CNY';});
  });
  if(!Array.isArray(s.investments))s.investments=[];
  if(!Array.isArray(s.deposits))s.deposits=[];
  if(!Array.isArray(s.subs))s.subs=[];
  s.subs.forEach(function(x){
    if(!x.id)x.id='sub'+Math.random().toString(36).slice(2,9);
    if(!x.currency)x.currency='CNY';if(!x.period)x.period='month';
    if(!x.day)x.day=1;if(x.active===undefined)x.active=true;
    if(!x.tags)x.tags=[];if(x.remark===undefined)x.remark='';
    if(!x.cat1)x.cat1='休闲娱乐';if(x.cat2===undefined)x.cat2='会员订阅';
    if(x.autoCharge===undefined)x.autoCharge=true;
    if(x.remindDays===undefined||x.remindDays===null)x.remindDays=null;
    if(!Array.isArray(x.generatedPeriods))x.generatedPeriods=[];
    if(!x.autoSince)x.autoSince=todayStr();
  });
  /* 分类数据化：旧 customExp/customInc 合并进来，账单里出现过的分类也补齐 */
  if(!s.cats||!Array.isArray(s.cats.exp)||!Array.isArray(s.cats.inc)){
    s.cats=defaultCats();
    [['exp',s.customExp],['inc',s.customInc]].forEach(function(pair){
      var list=s.cats[pair[0]],custom=pair[1]||{};
      Object.keys(custom).forEach(function(name){
        var found=null;
        list.forEach(function(c){if(c.name===name)found=c;});
        if(!found){found={name:name,icon:CAT_ICON[name]||'🧾',subs:[]};list.push(found);}
        (custom[name]||[]).forEach(function(sub){
          if(found.subs.indexOf(sub)<0)found.subs.push(sub);});
      });
    });
    s.txs.forEach(function(t){
      var list=t.type==='income'?s.cats.inc:(t.type==='expense'?s.cats.exp:null);
      if(!list||!t.cat1)return;
      var found=null;
      list.forEach(function(c){if(c.name===t.cat1)found=c;});
      if(!found){found={name:t.cat1,icon:CAT_ICON[t.cat1]||'🧾',subs:[]};list.push(found);}
      if(t.cat2&&found.subs.indexOf(t.cat2)<0)found.subs.push(t.cat2);
    });
  }
  ['exp','inc'].forEach(function(k){
    s.cats[k].forEach(function(c){
      if(!c.icon)c.icon=CAT_ICON[c.name]||'🧾';
      if(!Array.isArray(c.subs))c.subs=[];
    });
  });
  if(!s.settings)s.settings={};
  var dft={statTab:'overview',chartType:'wave',compare:'mom',showExp:true,showInc:true,showNet:true,autoSortCats:false,theme:'warm',subRemindDays:3,chartPalette:'morandi',iconStyle:'hand',iconDecor:'default',fabAction:'classic',fabLongAction:'switch'};
  for(var k in dft)if(s.settings[k]===undefined)s.settings[k]=dft[k];
  if(!s.settings.keyboard||typeof s.settings.keyboard!=='object')s.settings.keyboard={};
  var kbd={style:'default',height:1,font:20,formula:'calc',order:'789',vibrate:true};
  for(var kk in kbd)if(s.settings.keyboard[kk]===undefined)s.settings.keyboard[kk]=kbd[kk];
  if(!s.settings.ai||typeof s.settings.ai!=='object')s.settings.ai={};
  if(!s.settings.ai.baseUrl)s.settings.ai.baseUrl='https://api.openai.com/v1';
  if(s.settings.ai.key===undefined)s.settings.ai.key='';
  if(!s.settings.ai.model)s.settings.ai.model='gpt-4o-mini';
  if(!Array.isArray(s.aiChats))s.aiChats=[];
  if(!s.aiAdvice||typeof s.aiAdvice!=='object')s.aiAdvice=null;
  if(!s.notifiedKeys||typeof s.notifiedKeys!=='object')s.notifiedKeys={};
  if(!Array.isArray(s.scheduledReminderIds))s.scheduledReminderIds=[];
  s.version=6;
  return s;
}
var S=null,loadCorruptRaw=null,loadErrorMsg='';
function save(){
  if(loadCorruptRaw!==null)return;
  try{localStorage.setItem('myacct_v1',JSON.stringify(S));}catch(e){toast('保存失败：本地空间不足');}
}
function load(){
  loadCorruptRaw=null;loadErrorMsg='';
  var raw=null;
  try{raw=localStorage.getItem('myacct_v1');}catch(e){}
  if(raw){
    try{
      S=migrate(JSON.parse(raw));
      save();
      return;
    }catch(e){
      loadCorruptRaw=raw;
      loadErrorMsg=(e&&e.message)?e.message:String(e);
      try{localStorage.setItem('myacct_v1_backup_corrupt',raw);}catch(_){}
      S=seedState();
      return;
    }
  }
  S=seedState();save();
}
function exportCorruptBackup(){
  if(!loadCorruptRaw){toast('没有异常备份数据');return;}
  saveFileNative('账房先生-异常原始备份-'+todayStr()+'.json',loadCorruptRaw,'application/json');
}
function resetAfterCorrupt(){
  loadCorruptRaw=null;loadErrorMsg='';
  S=seedState();save();render();toast('已重置为初始状态（原始数据仍保留在备份键中）');
}
/* utils */
function $(id){return document.getElementById(id);}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function safeColor(c,fallback){
  var s=String(c||'').trim();
  if(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(s))return s;
  if(/^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)$/.test(s))return s;
  return fallback||'#f59a1d';
}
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
function loanNet(){var n=0;S.txs.forEach(function(t){if(t.type!=='loan')return;if(t.cat2==='借入流水'||t.cat2==='收款')n+=amountCNY(t);else if(t.cat2==='还款'||t.cat2==='借出流水')n-=amountCNY(t);});return Math.round(n*100)/100;}
/* ---------- 退款匹配 ----------
   按金额接近/相等、时间接近、同账户、同分类、同商家、备注关键词打分，
   贪心分配；一笔支出可对应多笔部分退款，累计不超过原金额。 */
function refundScore(r,e){
  if(e.date>r.date)return -1;
  var days=(new Date(r.date.replace(' ','T'))-new Date(e.date.replace(' ','T')))/864e5;
  if(isNaN(days)||days<0||days>365)return -1;
  var rCur=r.currency||'CNY',eCur=e.currency||'CNY';
  if(rCur===eCur&&r.amount>e.amount+0.005)return -1;
  var rCny=amountCNY(r),eCny=amountCNY(e);
  if(!(eCny>0)||rCny>eCny+0.01)return -1;
  var s=0;
  if(Math.abs(rCny-eCny)<0.01)s+=50;
  else s+=(rCny/eCny)*25;
  if(rCur===eCur)s+=5;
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
  txs.forEach(function(t){if(t.type==='refund'&&t.refundOf)used[t.refundOf]=(used[t.refundOf]||0)+amountCNY(t);});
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
    var rCny=amountCNY(r);
    if(u+rCny<=amountCNY(e)+0.01){
      r.refundOf=e.id;used[e.id]=u+rCny;matched++;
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
function txRate(t){return t.rate||rateOf(t.currency||'CNY');}
function amountCNY(t){return t.amount*txRate(t);}
function refundedCNY(t){
  var m=RMAP[t.id];if(!m)return 0;
  return m.list.reduce(function(s,r){return s+r.amount*txRate(r);},0);
}
function refundedOf(t){
  /* 以原支出币种计的已退款（退款币种不同则按汇率折算） */
  var m=RMAP[t.id];if(!m)return 0;
  var v=m.list.reduce(function(s,r){return s+r.amount*txRate(r)/txRate(t);},0);
  return Math.round(v*100)/100;
}
function netExp(t){return Math.round((t.amount-refundedOf(t))*100)/100;}
function netExpCNY(t){return Math.round((amountCNY(t)-refundedCNY(t))*100)/100;}
function txById(id){for(var i=0;i<S.txs.length;i++)if(S.txs[i].id===id)return S.txs[i];return null;}
function periodSum(filter){
  /* 支出按净额计（原金额-已关联退款），收入不含退款；
     退款条目本身不计入任何总计（未匹配的也不冲减） */
  var exp=0,inc=0,count=0;
  S.txs.forEach(function(t){if(!filter(t))return;
    if(t.type==='expense'){exp+=netExpCNY(t);count++;}
    else if(t.type==='income'){inc+=amountCNY(t);count++;}
  });
  return {exp:Math.round(exp*100)/100,refund:0,inc:Math.round(inc*100)/100,
    net:Math.round((inc-exp)*100)/100,count:count};
}
function catExists(type,cat1,cat2){
  var list=type==='income'?S.cats.inc:S.cats.exp;
  for(var i=0;i<list.length;i++)
    if(list[i].name===cat1)return !cat2||list[i].subs.indexOf(cat2)>=0;
  return false;
}
function recommend(remark,type){
  if(!remark)return null;
  if(S.rules[remark]&&catExists(type,S.rules[remark][0],S.rules[remark][1]))
    return S.rules[remark];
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
function catList(type){
  var list=(type==='income'?S.cats.inc:S.cats.exp).slice();
  if(S.settings&&S.settings.autoSortCats){
    var counts={};
    S.txs.forEach(function(t){
      if((type==='income'&&t.type==='income')||(type!=='income'&&t.type==='expense'))
        counts[t.cat1]=(counts[t.cat1]||0)+1;
    });
    list.sort(function(a,b){
      var ao=a.name.indexOf('其他')===0?1:0,bo=b.name.indexOf('其他')===0?1:0;
      if(ao!==bo)return ao-bo;
      return (counts[b.name]||0)-(counts[a.name]||0);
    });
  }
  return list;
}
function expCats(){var o={};catList('expense').forEach(function(c){o[c.name]=c.subs.slice();});return o;}
function incCats(){var o={};catList('income').forEach(function(c){o[c.name]=c.subs.slice();});return o;}
function catIcon(name){
  if(S&&S.cats){
    var all=S.cats.exp.concat(S.cats.inc);
    for(var i=0;i<all.length;i++)if(all[i].name===name)return all[i].icon||'🧾';
  }
  return CAT_ICON[name]||'🧾';
}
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
function refundSubsHtml(t){
  var m=RMAP[t.id];
  if(!m||!m.list.length)return'';
  var rows=m.list.slice().sort(function(a,b){return a.date<b.date?-1:1;}).map(function(r){
    return '<div class="refund-sub" data-id="'+esc(r.id)+'" onclick="openTx(this.dataset.id)">'+
     '<span class="rs-ic">↩️</span><span class="rs-mid">退款 · '+esc(r.date.slice(0,16))+' · '+esc(r.account||'原账户')+
     (r.remark&&r.remark!=='退款'?' · '+esc(r.remark):'')+'</span>'+
     '<span class="rs-amt">+'+esc(moneyText(r.amount,r.currency))+'</span></div>';
  }).join('');
  return '<div class="refund-subs hidden" id="rsub-'+esc(t.id)+'">'+rows+'</div>';
}
function toggleRefundSubs(id,ev){
  if(ev)ev.stopPropagation();
  var el=document.getElementById('rsub-'+id);
  if(el)el.classList.toggle('hidden');
}
function txRow(t,showDate){
  var cur=t.currency||'CNY';
  var sign='',cls='oth';
  if(t.type==='expense'){sign='-';cls='exp';}
  else if(t.type==='income'){sign='+';cls='inc';}
  var title=t.cat1+(t.cat2?' · '+t.cat2:'');
  if(t.type==='transfer')title='转账 → '+(t.toAccount||'');
  if(t.type==='save')title='攒一笔 · '+(t.cat2||'攒钱目标');
  if(t.type==='loan')title='借款 · '+t.cat2;
  if(t.type==='adjust')title='余额调整';
  var parts=[showDate?t.date.slice(0,16):t.date.slice(11,16),t.account,t.merchant,t.remark].filter(Boolean);
  var tags=(t.tags||[]).map(function(x){return '<span class="tag">'+esc(x)+'</span>';}).join('');
  if(t.reimburse==='pending')tags+='<span class="tag blue">待报销</span>';
  if(t.reimburse==='done')tags+='<span class="tag blue">已报销</span>';
  var dispAmount=t.type==='expense'?netExp(t):t.amount;
  var amtHtml=sign+moneyText(dispAmount,cur);
  if(cur!=='CNY'&&(t.type==='expense'||t.type==='income')){
    var cny=t.type==='expense'?netExpCNY(t):amountCNY(t);
    amtHtml+='<div class="amt-cny">≈ ¥'+fmt(cny)+' CNY</div>';
  }
  var refundToggle='';
  if(t.type==='expense'&&RMAP[t.id]&&RMAP[t.id].list.length)
    refundToggle='<button class="refund-toggle" data-id="'+esc(t.id)+'" onclick="toggleRefundSubs(this.dataset.id,event)">↩ 退款×'+RMAP[t.id].list.length+' ▾</button>';
  return '<div class="tx" data-txid="'+esc(t.id)+'" onclick="txRowClick(this.dataset.txid,event)" oncontextmenu="return txRowMenu(this.dataset.txid,event)" ontouchstart="txPressStart(event,this.dataset.txid)" ontouchmove="txPressMove(event)" ontouchend="txPressEnd(event)"><div class="ic '+iconStyleClass()+'" style="background:'+safeColor(CAT_BG[t.cat1],'rgba(255,231,170,.55)')+'">'+(t.type==='save'?'🐷':esc(catIcon(t.cat1)))+'</div>'+
    '<div class="mid"><div class="t1">'+esc(title)+tags+'</div><div class="t2">'+esc(parts.join('  '))+'</div>'+refundToggle+'</div>'+
    '<div class="amt '+cls+'">'+amtHtml+'</div></div>'+refundSubsHtml(t);
}
/* 按日期分组的账单 HTML */
function groupedTxHtml(list,limit){
  list=list.filter(function(t){return t.type!=='refund';});
  if(!list.length)return '<div class="empty">没有符合条件的账单</div>';
  var shown=limit?list.slice(0,limit):list;
  var html='',curDay=null,dayExp=0,dayInc=0,buf='';
  function flush(){
    if(curDay===null)return;
    html+='<div class="date-head">'+dateLabel(curDay)+'<span class="sum">'+
      (dayInc>0?'收 ¥'+fmt(dayInc)+'  ':'')+(dayExp!==0?'支 ¥'+fmt(Math.max(0,dayExp)):'')+'</span></div>'+buf;
  }
  shown.forEach(function(t){
    var d=t.date.slice(0,10);
    if(d!==curDay){flush();curDay=d;dayExp=0;dayInc=0;buf='';}
    if(t.type==='expense')dayExp+=netExpCNY(t);
    else if(t.type==='income')dayInc+=amountCNY(t);
    buf+=txRow(t);
  });
  flush();
  if(limit&&list.length>limit)html+='<div class="small" style="text-align:center;padding:12px 0 4px">仅显示最近 '+limit+' 笔，共 '+list.length+' 笔</div>';
  return html;
}
function displayTxs(){return sortedTxs().filter(function(t){return t.type!=='refund';});}


/* 账单长按菜单：复制 / 删除 */
var txPressTimer=null,txPressXY=null,txPressFiredAt=0;
function txRowClick(id,ev){
  if(Date.now()-txPressFiredAt<600)return;
  openTx(id);
}
function txPressStart(ev,id){
  var t=ev.touches&&ev.touches[0];
  txPressXY=t?[t.clientX,t.clientY]:null;
  clearTimeout(txPressTimer);
  txPressTimer=setTimeout(function(){
    txPressFiredAt=Date.now();
    if(navigator.vibrate)navigator.vibrate(15);
    txRowMenu(id);
  },550);
}
function txPressMove(ev){
  var t=ev.touches&&ev.touches[0];
  if(!t||!txPressXY)return;
  if(Math.abs(t.clientX-txPressXY[0])>10||Math.abs(t.clientY-txPressXY[1])>10)
    clearTimeout(txPressTimer);
}
function txPressEnd(){clearTimeout(txPressTimer);}
function txRowMenu(id,ev){
  if(ev){ev.preventDefault();ev.stopPropagation();}
  var t=txById(id);if(!t)return false;
  var title=t.cat1+(t.cat2?' · '+t.cat2:'')+' '+moneyText(t.amount,t.currency);
  pickOption(title,[
    {v:'copy',label:'复制账单',icon:'📋',sub:'复制为新账单，日期为今天，可再编辑'},
    {v:'delete',label:'删除账单',icon:'🗑️',sub:'删除后账户余额同步回滚'}
  ],null,function(v){
    if(v==='copy')copyTx(id);
    else if(v==='delete')deleteTxById(id);
  });
  return false;
}
function copyTx(id){
  var t=txById(id);if(!t)return;
  form=JSON.parse(JSON.stringify(t));
  form.id='';form.origId='';form.refundOf='';form.noMatch=false;
  form.date=nowStr();form.reimburse='none';
  form._recRemark=form.remark||'';
  formExpr=String(form.amount);
  formManualCat=true;formRec=null;
  drawTxForm(false);
  toast('已复制为新账单，检查后保存');
}
function deleteTxById(id){
  var t=txById(id);if(!t)return;
  refreshRefundMap();
  var linked=RMAP[id]?RMAP[id].list.length:0;
  confirmDialog('删除账单',
    (linked?'这笔支出有 '+linked+' 条关联退款，删除后退款子条目会一并删除。':'')+
    (t.type==='save'?'删除后目标已攒金额会同步减少（账户余额本来就没动）。':'')+'确定删除这笔账单？',
    '删除',true,function(){
      syncSaveAllocation(t,-1);
      applyBalance(t,-1);
      S.txs.filter(function(x){return x.refundOf===id;}).forEach(function(x){applyBalance(x,-1);});
      S.txs=S.txs.filter(function(x){return x.id!==id&&x.refundOf!==id;});
      save();render();toast('已删除');
    });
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
  if(!$('dialog').classList.contains('hidden')){closeDialog();return true;}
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
  document.body.className='theme-'+((S.settings&&S.settings.theme)||'warm');
  var tabOf={home:'home',list:'home',calendar:'calendar',stats:'calendar',assets:'assets',acctManage:'assets',acctDetail:'assets',loans:'assets',reimburse:'assets',invest:'assets',deposits:'assets',archived:'assets',fx:'assets',subs:'assets',mine:'mine',goals:'mine',dataManage:'mine'};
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
  else if(view==='fx')renderFxPage();
  else if(view==='goals')renderGoals();
  else if(view==='subs')renderSubs();
  else if(view==='mine')renderMine();
  else if(view==='dataManage')renderDataManage();
}
function backBar(title,sub,backView){
  return '<div class="topbar"><button class="icon-btn" onclick="goBack()">‹</button>'+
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
/* 类苹果磨砂玻璃对话框（替代原生 alert/confirm/prompt） */
var dlgOnOk=null;
function showDialog(opts){
  dlgOnOk=opts.onOk||null;
  $('dialog').innerHTML=
   (opts.title?'<div class="dlg-title">'+esc(opts.title)+'</div>':'')+
   (opts.msg?'<div class="dlg-msg">'+esc(opts.msg)+'</div>':'')+
   (opts.extraHtml||'')+
   '<div class="dlg-btns">'+
   (opts.hideCancel?'':'<button class="dlg-btn cancel" onclick="closeDialog()">'+esc(opts.cancelText||'取消')+'</button>')+
   '<button class="dlg-btn '+(opts.danger?'danger':'ok')+'" onclick="dlgConfirm()">'+esc(opts.okText||'确定')+'</button>'+
   '</div>';
  $('dialog').classList.remove('hidden');
  $('dialog-mask').classList.remove('hidden');
}
function closeDialog(){
  $('dialog').classList.add('hidden');
  $('dialog-mask').classList.add('hidden');
  dlgOnOk=null;
}
function dlgConfirm(){
  var cb=dlgOnOk;
  if(cb&&cb()===false)return; /* 返回 false 表示校验未过，保持打开 */
  closeDialog();
}
function confirmDialog(title,msg,okText,danger,cb){
  showDialog({title:title,msg:msg,okText:okText||'确定',danger:!!danger,onOk:cb});
}
$('sheet-mask').onclick=closeSheet;
$('picker-mask').onclick=closePicker;
/* 通用选项弹层：options=[{v,label,sub,icon}], cbName 全局函数名 */
var pickerCb=null,pickerOpts=[];
function pickOption(title,options,current,cb){
  pickerCb=cb;pickerOpts=options;
  openPicker('<div class="sheet-title">'+esc(title)+'<button onclick="closePicker()">✕</button></div>'+
   options.map(function(o,i){
     return '<div class="pick-row" onclick="pickerChoose('+i+')">'+(o.icon?'<span style="font-size:20px">'+esc(o.icon)+'</span>':'')+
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
/* 账户选择弹层：默认只显示正常账户，下拉箭头展开全部（含隐藏/归档） */
var pickAcctState=null;
function pickAccount(title,current,cb,includeArchived){
  pickAcctState={title:title,current:current,cb:cb,expanded:!!includeArchived};
  drawPickAccount();
}
function drawPickAccount(){
  var st=pickAcctState;if(!st)return;
  var normal=S.accounts.filter(function(a){return !a.archived&&!a.hidden;});
  var others=S.accounts.filter(function(a){return a.archived||a.hidden;});
  function row(a){
    var b=acctBalances(a);
    var sub=Object.keys(b).map(function(c){return c+' '+(CUR_SYM[c]||'')+fmt(b[c]);}).join(' · ');
    var badge=(a.hidden?'<span class="badge">隐藏</span>':'')+(a.archived?'<span class="badge">已归档</span>':'');
    return '<div class="pick-row" data-name="'+esc(a.name)+'" onclick="pickAccountChoose(this.dataset.name)">'+
     acctIconHtml(a,'sm')+
     '<div style="min-width:0"><div>'+esc(a.name)+badge+'</div>'+
     '<div class="small">'+esc(a.type)+' · '+esc(sub)+'</div></div>'+
     (a.name===st.current?'<span class="check">✓</span>':'')+'</div>';
  }
  var html='<div class="sheet-title">'+esc(st.title)+'<button onclick="closePicker()">✕</button></div>'+
   (normal.length?normal.map(row).join(''):'<div class="empty">没有正常账户</div>');
  if(others.length){
    if(st.expanded){
      html+='<div class="pick-expand" onclick="pickAcctState.expanded=false;drawPickAccount()">▴ 收起隐藏/归档账户</div>'+
       others.map(row).join('');
    }else{
      html+='<div class="pick-expand" onclick="pickAcctState.expanded=true;drawPickAccount()">▾ 显示全部账户（含隐藏/归档 '+others.length+' 个）</div>';
    }
  }
  openPicker(html);
}
function pickAccountChoose(name){
  var st=pickAcctState;pickAcctState=null;
  closePicker();
  if(st&&st.cb)st.cb(name);
}
/* 日期时间弹层：类苹果滑动滚轮（年月日时分） */
var wpState=null;
var WHEEL_H=36;
function pickDateTime(current,cb){
  var d=current?current.slice(0,10):todayStr();
  var tm=current&&current.length>10?current.slice(11,16):'12:00';
  wpState={y:+d.slice(0,4),mo:+d.slice(5,7),d:+d.slice(8,10),
    h:+tm.slice(0,2),mi:+tm.slice(3,5),cb:cb};
  drawWheelPicker();
}
function wheelItems(id){
  if(id==='wp-y'){var a=[];for(var y=2015;y<=2035;y++)a.push(y+'年');return a;}
  if(id==='wp-mo'){var b=[];for(var m=1;m<=12;m++)b.push(m+'月');return b;}
  if(id==='wp-d'){var c=[],nd=new Date(wpState.y,wpState.mo,0).getDate();
    for(var d=1;d<=nd;d++)c.push(d+'日');return c;}
  if(id==='wp-h'){var e=[];for(var h=0;h<24;h++)e.push(pad(h)+'时');return e;}
  var f=[];for(var mi=0;mi<60;mi++)f.push(pad(mi)+'分');return f;
}
function wheelIndex(id){
  if(id==='wp-y')return wpState.y-2015;
  if(id==='wp-mo')return wpState.mo-1;
  if(id==='wp-d')return wpState.d-1;
  if(id==='wp-h')return wpState.h;
  return wpState.mi;
}
function wheelColHtml(id){
  var items=wheelItems(id),sel=wheelIndex(id);
  return '<div class="wheel-col" id="'+id+'" onscroll="wheelScroll(\''+id+'\')">'+
   '<div class="wheel-pad"></div>'+
   items.map(function(v,i){
     return '<div class="wheel-item '+(i===sel?'on':'')+'" onclick="wheelTap(\''+id+'\','+i+')">'+v+'</div>';
   }).join('')+'<div class="wheel-pad"></div></div>';
}
function drawWheelPicker(){
  openPicker('<div class="sheet-title">选择日期时间<button onclick="closePicker()">✕</button></div>'+
   '<div class="wheel-wrap"><div class="wheel-band"></div>'+
   wheelColHtml('wp-y')+wheelColHtml('wp-mo')+wheelColHtml('wp-d')+
   wheelColHtml('wp-h')+wheelColHtml('wp-mi')+'</div>'+
   '<div class="small" id="wp-preview" style="text-align:center;margin:10px 0 2px"></div>'+
   '<div style="display:flex;gap:10px;margin-top:12px">'+
   '<button class="btn ghost" style="flex:1" onclick="wheelToday()">今天</button>'+
   '<button class="btn" style="flex:2" id="wp-ok" onclick="wheelConfirm()">确定</button></div>');
  ['wp-y','wp-mo','wp-d','wp-h','wp-mi'].forEach(function(id){
    var el=$(id);if(el)el.scrollTop=wheelIndex(id)*WHEEL_H;
  });
  wheelPreview();
}
function wheelPreview(){
  var ds=wpState.y+'-'+pad(wpState.mo)+'-'+pad(wpState.d);
  var hol=HOLIDAYS[ds],term=SOLAR_TERMS[ds];
  var wk='日一二三四五六'[new Date(ds+'T00:00:00').getDay()];
  var el=$('wp-preview');
  if(el)el.textContent=ds+' 周'+wk+' · '+lunarFullText(ds)+
    (term?' · '+term:'')+(hol?' · '+hol[0]:'')+(WORKDAYS[ds]?' · 补班':'');
  var ok=$('wp-ok');
  if(ok)ok.textContent='确定 · '+ds.slice(5)+' '+pad(wpState.h)+':'+pad(wpState.mi);
}
function wheelHighlight(id,idx){
  var el=$(id);if(!el)return;
  var items=el.querySelectorAll('.wheel-item');
  for(var i=0;i<items.length;i++)items[i].classList.toggle('on',i===idx);
}
function wheelScroll(id){
  var el=$(id);if(!el)return;
  clearTimeout(el._wt);
  el._wt=setTimeout(function(){
    var items=wheelItems(id);
    var idx=Math.max(0,Math.min(items.length-1,Math.round(el.scrollTop/WHEEL_H)));
    el.scrollTop=idx*WHEEL_H;
    wheelHighlight(id,idx);
    var changed=false;
    if(id==='wp-y'&&wpState.y!==2015+idx){wpState.y=2015+idx;changed=true;}
    if(id==='wp-mo'&&wpState.mo!==idx+1){wpState.mo=idx+1;changed=true;}
    if(id==='wp-d')wpState.d=idx+1;
    if(id==='wp-h')wpState.h=idx;
    if(id==='wp-mi')wpState.mi=idx;
    if(changed){
      var nd=new Date(wpState.y,wpState.mo,0).getDate();
      if(wpState.d>nd)wpState.d=nd;
      var dEl=$('wp-d');
      if(dEl){dEl.outerHTML=wheelColHtml('wp-d');
        var ndEl=$('wp-d');if(ndEl)ndEl.scrollTop=(wpState.d-1)*WHEEL_H;}
    }
    wheelPreview();
  },90);
}
function wheelTap(id,i){
  var el=$(id);if(!el)return;
  if(el.scrollTo)el.scrollTo({top:i*WHEEL_H,behavior:'smooth'});
  else el.scrollTop=i*WHEEL_H;
  wheelScroll(id);
}
function wheelToday(){
  var n=new Date();
  wpState.y=n.getFullYear();wpState.mo=n.getMonth()+1;wpState.d=n.getDate();
  wpState.h=n.getHours();wpState.mi=n.getMinutes();
  drawWheelPicker();
}
function wheelConfirm(){
  var v=wpState.y+'-'+pad(wpState.mo)+'-'+pad(wpState.d)+' '+pad(wpState.h)+':'+pad(wpState.mi);
  var cb=wpState.cb;closePicker();if(cb)cb(v);
}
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
function goalSaved(g){return Math.round((g.allocations||[]).reduce(function(s,a){return s+(+a.amount||0)*rateOf(a.currency||'CNY');},0)*100)/100;}
function goalCard(g){
  var saved=goalSaved(g),pct=g.target>0?Math.min(100,saved/g.target*100):0;
  return '<div class="goal-card goal-mini" data-id="'+esc(g.id)+'" onclick="openGoalEdit(this.dataset.id)">'+
   '<div style="display:flex;align-items:center;gap:8px"><span style="font-size:19px">'+esc(g.icon)+'</span><b style="font-size:15.5px">'+esc(g.name)+'</b>'+
   '<span class="small" style="margin-left:auto">'+pct.toFixed(0)+'%</span></div>'+
   '<div style="margin-top:7px"><b style="font-size:18px">'+fmt0(saved)+'</b> <span class="small">/ '+fmt0(g.target)+' 元</span></div>'+
   '<div class="progress" style="margin:7px 0 2px"><i style="width:'+pct+'%;background:linear-gradient(90deg,'+safeColor(g.color,'#f59a1d')+',#ff7a45)"></i></div></div>';
}
function renderHome(){
  var m=curMonth();
  var s=periodSum(function(t){return monthOf(t.date)===m;});
  var recent=displayTxs().slice(0,15);
  var goalsHtml='';
  if(S.goals.length){
    goalsHtml='<div style="display:flex;align-items:center;padding:2px 2px 9px"><b style="font-size:16.5px">🎯 攒钱目标</b>'+
     '<button class="fchip" style="margin-left:auto" onclick="go(\'goals\')">目标管理 ›</button></div>'+
     '<div class="goal-scroll">'+S.goals.map(goalCard).join('')+'</div><div style="height:6px"></div>';
  }
  var dueSubs=(S.subs||[]).filter(function(x){return x.active;})
    .map(function(x){return{sub:x,due:subNextDue(x)};})
    .filter(function(x){return x.due.days<=7;})
    .sort(function(a,b){return a.due.days-b.due.days;});
  var dueHtml='';
  if(dueSubs.length){
    dueHtml='<div class="card"><h3>🔁 订阅扣款提醒<button class="more" onclick="go(\'subs\')">订阅管理 ›</button></h3>'+
     dueSubs.map(function(x){
       return '<div class="ios-row" style="border:none;padding:7px 2px"><span class="k" style="color:#1c1c1e;font-weight:700">'+esc(x.sub.name)+'</span>'+
        '<span class="small">'+esc(moneyText(x.sub.amount,x.sub.currency))+' · '+
        (x.due.overdue?'已到期 '+esc(x.due.date):(x.due.days===0?'今天扣款':x.due.days+' 天后 · '+esc(x.due.date)))+
        ' · '+esc(x.sub.account||'')+'</span>'+
        (x.sub.autoCharge
          ?'<span class="badge" style="margin-left:auto">到期自动记账</span>'
          :'<button class="btn sm" style="margin-left:auto" data-id="'+esc(x.sub.id)+'" onclick="subQuickRecord(this.dataset.id)">一键记账</button>')+'</div>';
     }).join('')+'</div>';
  }
  $('app').innerHTML=
   '<div class="topbar"><div><div class="title">账房先生</div><div class="sub">'+m.replace('-','年')+'月 · 共 '+S.txs.length+' 笔账</div></div></div>'+
   '<div class="card"><h3>¥ 本月总览<button class="more" onclick="openList({type:\'all\',month:\''+m+'\'},\'本月全部账单\')">查看全部 ›</button></h3><div class="row3">'+
   '<div class="tap" onclick="openList({type:\'expense\',month:\''+m+'\'},\'本月支出\')"><div class="lab">支出 ›</div><div class="val exp">'+fmt(s.exp)+'</div></div>'+
   '<div class="tap" onclick="openList({type:\'income\',month:\''+m+'\'},\'本月收入\')"><div class="lab">收入 ›</div><div class="val inc">'+fmt(s.inc)+'</div></div>'+
   '<div><div class="lab">结余</div><div class="val '+(s.net<0?'neg':'')+'">'+fmt(s.net)+'</div></div></div>'+
   '</div>'+
   aiStripHtml()+dueHtml+goalsHtml+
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
  return displayTxs().filter(function(t){
    if(F.type==='expense'&&t.type!=='expense')return false;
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
var TYPE_NAMES={all:'全部类型',expense:'支出',income:'收入',transfer:'转账',save:'攒一笔',loan:'借款',adjust:'余额调整'};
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
    return {v:c,label:c,icon:catIcon(c)||'🧾'};})),F.cat1,function(v){F.cat1=v;renderList();});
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
  var saved=goalForm.allocations.reduce(function(s,a){return s+(+a.amount||0)*rateOf(a.currency||'CNY');},0);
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
   '<div class="small" style="margin-bottom:11px">已攒 ¥'+fmt0(saved)+' CNY。攒钱在记一笔里用「攒一笔」标记某个账户的金额，不挪动资金。</div>'+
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
      var b=acctBalances(a);
      return {v:a.name,label:a.name,icon:a.icon||'👛',
        sub:a.type+' · '+Object.keys(b).map(function(c){return c+' '+fmt(b[c]);}).join(' · ')};}));
  pickOption('选择负责账户',opts,null,function(v){
    if(!v){goalForm.allocations.push({account:'',amount:'',currency:'CNY'});drawGoalForm(!!goalForm.id);return;}
    var a=acctByName(v),curs=a?acctCurrencies(a):['CNY'];
    if(curs.length<=1){
      goalForm.allocations.push({account:v,amount:'',currency:curs[0]||'CNY'});
      drawGoalForm(!!goalForm.id);return;
    }
    pickOption('选择币种子账户',curs.map(function(c){
      return {v:c,label:c+' · '+(CUR_NAME[c]||''),sub:'余额 '+(CUR_SYM[c]||'')+fmt(acctBal(a,c))};
    }),null,function(cur){
      goalForm.allocations.push({account:v,amount:'',currency:cur});
      drawGoalForm(!!goalForm.id);
    });
  });
}
function saveGoalForm(){
  syncGoalForm();
  if(!goalForm.name){toast('请填写目标名称');return;}
  if(!(goalForm.target>0)){toast('请填写目标金额');return;}
  goalForm.allocations=goalForm.allocations.filter(function(a){return a.amount>0;});
  if(goalForm.id){
    var g=S.goals.filter(function(x){return x.id===goalForm.id;})[0];
    if(!g){toast('目标不存在');return;}
    var oldName=g.name;
    for(var k in goalForm)g[k]=goalForm[k];
    if(oldName!==g.name){
      S.txs.forEach(function(t){if(t.type==='save'&&t.goalId===g.id)t.cat2=g.name;});
    }
  }else{
    goalForm.id=uid('g');S.goals.push(JSON.parse(JSON.stringify(goalForm)));
  }
  save();closeSheet();render();toast('目标已保存');
}
function deleteGoal(){
  confirmDialog('删除目标','确定删除这个目标？关联的「攒一笔」标记流水会一并删除（账户余额不受影响）。','删除',true,function(){
    S.txs=S.txs.filter(function(t){return !(t.type==='save'&&t.goalId===goalForm.id);});
    S.goals=S.goals.filter(function(g){return g.id!==goalForm.id;});
    save();closeSheet();render();toast('目标已删除');
  });
}

/* ---------- calendar ---------- */
var calAnim='',calTouchX=null,calSwipedAt=0;
function calSwipe(dir){
  calMonth=shiftMonth(calMonth,dir);
  calAnim=dir>0?'cal-in-left':'cal-in-right';
  renderCalendar();
}
function calTouchStart(e){
  calTouchX=e.touches&&e.touches[0]?e.touches[0].clientX:null;
}
function calTouchEnd(e){
  if(calTouchX===null)return;
  var x=e.changedTouches&&e.changedTouches[0]?e.changedTouches[0].clientX:calTouchX;
  var dx=x-calTouchX;calTouchX=null;
  if(Math.abs(dx)>55){calSwipedAt=Date.now();calSwipe(dx<0?1:-1);}
}
function calDayTap(ds){
  if(Date.now()-calSwipedAt<350)return;
  calSel=ds;renderCalendar();
}
function renderCalendar(){
  var y=+calMonth.slice(0,4),mo=+calMonth.slice(5,7);
  var first=new Date(y,mo-1,1),startDow=first.getDay(),days=new Date(y,mo,0).getDate();
  var byDay={};
  S.txs.forEach(function(t){if(monthOf(t.date)!==calMonth)return;var d=t.date.slice(0,10);
    if(!byDay[d])byDay[d]={exp:0,inc:0};
    if(t.type==='expense')byDay[d].exp+=netExpCNY(t);
    else if(t.type==='income')byDay[d].inc+=amountCNY(t);});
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
    }
    var hol=HOLIDAYS[ds],term=SOLAR_TERMS[ds];
    var sub=WORKDAYS[ds]?'<div class="hol" style="color:#8e8e93">补班</div>'
      :(hol?'<div class="hol">'+hol[0]+'</div>'
      :(term?'<div class="hol term">'+term+'</div>'
      :'<div class="lunar">'+lunarCellText(ds)+'</div>'));
    var dEl=ds===todayStr()?'<span class="today">'+d+'</span>':'<span class="d">'+d+'</span>';
    cells+='<div class="cal-day '+(ds===calSel?'sel':'')+'" style="background:'+bg+'" onclick="calDayTap(\''+ds+'\')">'+dEl+
      sub+(hol&&hol[1]?'<div class="dot"></div>':'')+
      '<div class="m">'+inner+'</div></div>';
  }
  var dayTxs=displayTxs().filter(function(t){return t.date.slice(0,10)===calSel;});
  var daySum=periodSum(function(t){return t.date.slice(0,10)===calSel;});
  var elapsed=(calMonth===curMonth())?new Date().getDate():days;
  var selHol=HOLIDAYS[calSel],selTerm=SOLAR_TERMS[calSel];
  var anim=calAnim;calAnim='';
  $('app').innerHTML=
   '<div class="topbar"><div><div class="title">日历</div><div class="sub">左右滑动切换月份 · 点日期看当日账单</div></div>'+
   '<div style="display:flex;gap:8px;align-items:center">'+
   '<button class="stat-pill" onclick="go(\'stats\')">📊 统计</button>'+
   '<button class="icon-btn" onclick="calMonth=curMonth();calSel=todayStr();renderCalendar()">今</button></div></div>'+
   '<div class="card '+anim+'" ontouchstart="calTouchStart(event)" ontouchend="calTouchEnd(event)">'+
   '<div class="cal-head"><button onclick="calSwipe(-1)">‹</button>'+y+'年'+mo+'月<button onclick="calSwipe(1)">›</button></div>'+
   '<div class="cal-week"><div class="we">日</div><div>一</div><div>二</div><div>三</div><div>四</div><div>五</div><div class="we">六</div></div>'+
   '<div class="cal-grid">'+cells+'</div>'+
   '<div style="display:flex;justify-content:space-between;margin-top:13px;font-size:13.5px"><span>本月结余 <b>¥'+fmt(s.net)+'</b></span><span>日均支出 <b>¥'+fmt(elapsed?Math.max(0,s.exp)/elapsed:0)+'</b></span></div>'+
   '<div class="small" style="margin-top:7px">🟠 圆点为法定节假日 · 灰字「补班」为调休上班日 · 格内小字为农历/节气</div></div>'+
   '<div class="card"><h3>📌 '+dateLabel(calSel)+' <span class="small" style="font-weight:600">'+lunarFullText(calSel)+
   (selTerm?' · '+selTerm:'')+(selHol?' · '+selHol[0]:'')+'</span>'+
   '<span class="more">支 ¥'+fmt(Math.max(0,daySum.exp))+' · 收 ¥'+fmt(daySum.inc)+'</span></h3>'+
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
  var m=/^\d{4}-\d{2}/.test(statCursor)?statCursor.slice(0,7):curMonth();
  var pm2=shiftMonth(m,-1),ym2=shiftMonth(m,-12);
  return{label:m.replace('-','年')+'月',test:function(t){return monthOf(t.date)===m;},
    prev:function(t){return monthOf(t.date)===pm2;},
    yoy:function(t){return monthOf(t.date)===ym2;}};
}
function setStatMode(mode){
  statMode=mode;
  if(mode==='week'){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(statCursor))statCursor=todayStr();
  }else if(mode==='month'){
    statCursor=/^\d{4}-\d{2}/.test(statCursor)?statCursor.slice(0,7):curMonth();
  }else if(mode==='year'){
    statCursor=/^\d{4}/.test(statCursor)?(statCursor.slice(0,4)+'-01'):curMonth();
  }
  renderStats();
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
  var head='<div class="topbar"><button class="icon-btn" onclick="goBack()">‹</button>'+
   '<div style="flex:1;margin-left:10px"><div class="title">统计</div><div class="sub">'+esc(r.label)+'</div></div>'+
   '<button class="icon-btn" onclick="openStatSettings()">⚙️</button></div>'+
   '<div class="seg">'+tabs.map(function(t){return '<button class="'+(st.statTab===t[0]?'on':'')+'" onclick="S.settings.statTab=\''+t[0]+'\';save();renderStats()">'+t[1]+'</button>';}).join('')+'</div>'+
   '<div class="seg">'+modes.map(function(m){return '<button class="'+(statMode===m[0]?'on':'')+'" onclick="setStatMode(\''+m[0]+'\')">'+m[1]+'</button>';}).join('')+'</div>'+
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
    body='<div class="card"><h3>¥ 收支总览<button class="more" onclick="openChartPalette()">🎨 配色 · '+chartPalette().name+'</button></h3><div class="row3">'+
     '<div class="tap" onclick="openList({type:\'expense\'},\'全部支出\')"><div class="lab">支出 ›</div><div class="val exp">'+fmt(s.exp)+'</div></div>'+
     '<div class="tap" onclick="openList({type:\'income\'},\'全部收入\')"><div class="lab">收入 ›</div><div class="val inc">'+fmt(s.inc)+'</div></div>'+
     '<div><div class="lab">结余</div><div class="val '+(s.net<0?'neg':'')+'">'+fmt(s.net)+'</div></div></div>'+
     '<div class="small" style="text-align:center;margin-top:8px">共 '+s.count+' 笔</div></div>'+
     '<div class="card"><h3>📈 '+(st.chartType==='wave'?'波形':'折线')+'趋势<button class="more" onclick="openStatSettings()">设置</button></h3>'+
     '<canvas class="chart" id="trend" height="170"></canvas>'+
     '<div class="legend-line">'+
     (st.showExp?'<span><i style="background:'+chartColors()[3]+'"></i>支出</span>':'')+
     (st.showInc?'<span><i style="background:'+chartColors()[2]+'"></i>收入</span>':'')+
     (st.showNet?'<span><i style="background:'+chartColors()[1]+'"></i>结余</span>':'')+'</div></div>'+
     aiAdviceCardHtml()+
     '<div class="card"><h3>🗓️ 月账单汇总</h3>'+monthRows+'</div>';
  }else if(st.statTab==='category'){
    var agg={},cmpAgg={};
    var cmpTest=st.compare==='mom'?r.prev:(st.compare==='yoy'?r.yoy:null);
    function add(map,t){
      var v=t.type==='expense'?netExpCNY(t):amountCNY(t);
      map[t.cat1]=(map[t.cat1]||0)+v;}
    S.txs.forEach(function(t){
      var match=statType==='expense'?(t.type==='expense'):(t.type==='income');
      if(!match)return;
      if(r.test(t))add(agg,t);
      if(cmpTest&&cmpTest(t))add(cmpAgg,t);
    });
    var cats=Object.keys(agg).map(function(k){return{name:k,val:agg[k]};}).filter(function(c){return c.val>0;}).sort(function(a,b){return b.val-a.val;});
    var total=cats.reduce(function(a,c){return a+c.val;},0);
    var legend=cats.slice(0,7).map(function(c,i){
      return '<div><i style="background:'+chartColors()[i%chartColors().length]+'"></i>'+esc(c.name)+'<b>'+(total?(c.val/total*100).toFixed(1):0)+'%</b></div>';}).join('');
    var cmpLabel=st.compare==='mom'?'环比':(st.compare==='yoy'?'同比':'');
    var rows=cats.map(function(c,ci){
      var chg='';
      if(cmpTest){
        var pv=cmpAgg[c.name]||0;
        if(pv>0){var p=(c.val-pv)/pv*100;
          chg=Math.abs(p)<0.05?'<span class="flat">— 0%</span>':
            '<span class="'+(p>0?'up':'down')+'">'+(p>0?'▲':'▼')+' '+Math.abs(p).toFixed(1)+'%</span>';}
        else chg='<span class="flat">'+cmpLabel+' —</span>';
        chg='<div class="small">'+cmpLabel+' '+chg+'</div>';
      }
      return '<div class="cat-row" data-type="'+esc(statType)+'" data-cat="'+esc(c.name)+'" onclick="openList({type:this.dataset.type,cat1:this.dataset.cat},this.dataset.cat+\'账单\')">'+
       '<div class="ic '+iconStyleClass()+'" style="width:40px;height:40px;display:flex;align-items:center;justify-content:center;font-size:19px;background:'+safeColor(CAT_BG[c.name],'rgba(255,231,170,.55)')+'">'+esc(catIcon(c.name)||'🧾')+'</div>'+
       '<div style="flex:1;min-width:0"><div>'+esc(c.name)+' <span class="small">('+(total?(c.val/total*100).toFixed(1):0)+'%)</span></div>'+
       '<div class="bar"><i style="width:'+(total?c.val/total*100:0)+'%;background:'+chartColors()[ci%chartColors().length]+'"></i></div></div>'+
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
      if(t.type==='expense')tagAgg[tag].exp+=netExpCNY(t);
      if(t.type==='income')tagAgg[tag].inc+=amountCNY(t);});});
    var tagKeys=Object.keys(tagAgg).sort(function(a,b){return tagAgg[b].exp-tagAgg[a].exp;});
    body='<div class="card"><h3>🏷️ 标签统计</h3>'+
     (tagKeys.length?tagKeys.map(function(k){
       var a=tagAgg[k];
       return '<div class="cat-row" data-tag="'+esc(k)+'" onclick="openList({tag:this.dataset.tag},\'🏷️ \'+this.dataset.tag+\' 账单\')">'+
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
    if(t.type==='expense')buckets[k].exp+=netExpCNY(t);
    else if(t.type==='income')buckets[k].inc+=amountCNY(t);});
  var keys=Object.keys(buckets).sort();
  if(statMode==='month'){keys=[];var ym=/^\d{4}-\d{2}/.test(statCursor)?statCursor.slice(0,7):curMonth();
    var y=+ym.slice(0,4),mo=+ym.slice(5,7),days=new Date(y,mo,0).getDate();
    for(var d=1;d<=days;d++)keys.push(ym+'-'+pad(d));}
  if(statMode==='year'){keys=[];for(var m2=1;m2<=12;m2++)keys.push(statCursor.slice(0,4)+'-'+pad(m2));}
  var series=[];
  if(st.showExp)series.push({color:chartColors()[3],vals:keys.map(function(k){return Math.max(0,(buckets[k]||{}).exp||0);})});
  if(st.showInc)series.push({color:chartColors()[2],vals:keys.map(function(k){return (buckets[k]||{}).inc||0;})});
  if(st.showNet)series.push({color:chartColors()[1],vals:keys.map(function(k){var b=buckets[k]||{exp:0,inc:0};return b.inc-b.exp;})});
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
    ctx.fillStyle=chartColors()[i%chartColors().length];ctx.fill();a+=sweep;});
  ctx.fillStyle='#8e8e93';ctx.font='12px sans-serif';ctx.textAlign='center';ctx.fillText('合计',75,72);
  ctx.fillStyle='#1c1c1e';ctx.font='bold 15px sans-serif';ctx.fillText(fmt0(total),75,92);
}

/* ---------- assets ---------- */
function netWorth(){
  var assets=0,liab=0;
  S.accounts.forEach(function(a){if(!a.include)return;var v=acctTotalCNY(a);
    if(v>=0)assets+=v;else liab+=-v;});
  var ln=loanNet();if(ln>0)liab+=ln;else assets+=-ln;
  return{assets:assets,liab:liab,net:assets-liab,loan:ln};
}
var ACCT_TYPE_COLOR={'储蓄账户':'#e0492f','信贷账户':'#5aa9e9','投资理财':'#f59a1d','充值账户':'#34c759','境外账户':'#5b8def'};
function acctIconHtml(a,size){
  var cls='ic acct-badge'+(size==='sm'?' sm':'');
  if(validIconImg(a.iconImg)){
    return '<div class="'+cls+' acct-img"><img src="'+esc(a.iconImg)+'" alt=""></div>';
  }
  var badge=a.badge?badgeById(a.badge):null;
  if(badge){
    return '<div class="'+cls+' badge-art"><span class="badge-svg">'+badgeArt(badge)+'</span></div>';
  }
  var bg=safeColor(a.color||ACCT_TYPE_COLOR[a.type],'#f59a1d');
  var gradEnd=/^#[0-9a-fA-F]{6}$/.test(bg)?(bg+'cc'):bg;
  return '<div class="'+cls+'" style="background:linear-gradient(145deg,'+bg+','+gradEnd+')">'+esc(a.icon||(a.name||'').slice(0,1))+'</div>';
}
var badgeQuery='';
function badgeGridHtml(isEdit){
  var q=badgeQuery.trim();
  var groups=['平台','银行','其他'];
  var html=groups.map(function(g){
    var alias={'工行':'工商银行','建行':'建设银行','农行':'农业银行','中行':'中国银行','招行':'招商银行','交行':'交通银行','邮储':'邮政储蓄银行'};
    var qq=alias[q]||q;
    var items=ACCT_BADGES.filter(function(b){
      return b.g===g&&(!q||b.label.indexOf(q)>=0||b.label.indexOf(qq)>=0||b.text.indexOf(q)>=0);});
    if(!items.length)return '';
    return '<div class="small" style="font-weight:700;margin:10px 0 7px">'+g+'</div>'+
     '<div class="badge-grid6">'+items.map(function(b){
       var preview=acctIconHtml({badge:b.id,name:b.label,type:'储蓄账户'},'sm');
       return '<button class="badge-cell '+(acctForm.badge===b.id?'on':'')+'" onclick="pickBadge(\''+b.id+'\','+(isEdit?'true':'false')+')">'+
        preview+'<span>'+esc(b.label)+'</span></button>';
     }).join('')+'</div>';
  }).join('');
  return html||'<div class="empty">没搜到这个头像，换个关键词或用自定义</div>';
}
function pickBadge(id,isEdit){
  var b=badgeById(id);
  acctForm.badge=id;acctForm.iconImg='';acctForm._iconChosen=false;if(b)acctForm.color=b.color;
  if(b&&!acctForm.name)acctForm.name=b.label;
  syncAcctForm();drawAccountForm(isEdit);
}
function customBadge(isEdit){
  syncAcctForm();
  var colors=['#f59a1d','#e0492f','#07c160','#1677ff','#af7ee8','#e88bb0','#2ec4b6','#5b8def'];
  window._customBadgeColor=window._customBadgeColor||colors[0];
  showDialog({title:'自定义账户头像',msg:'输入 1–2 个字作为头像文字，再选个颜色。',okText:'使用这个头像',
    extraHtml:'<div class="field"><input id="dlg-badge-text" maxlength="2" placeholder="如：房 / 车 / 存"></div>'+
     '<div class="color-pick" style="justify-content:center;margin:4px 0 6px">'+colors.map(function(c){
       return '<button style="background:'+c+'" onclick="window._customBadgeColor=\''+c+'\';this.parentNode.querySelectorAll(\'button\').forEach(function(x){x.classList.remove(\'on\')});this.classList.add(\'on\')"></button>';
     }).join('')+'</div>',
    onOk:function(){
      var t=document.getElementById('dlg-badge-text').value.replace(/:/g,'').trim().slice(0,2);
      if(!t){toast('请填写头像文字');return false;}
      acctForm.badge='custom:'+t+':'+safeColor(window._customBadgeColor,'#f59a1d');
      acctForm.iconImg='';
      acctForm.color=safeColor(window._customBadgeColor,'#f59a1d');
      acctForm._iconChosen=false;
      drawAccountForm(isEdit);
    }});
}
var iconUploadEdit=false;
function uploadAcctIcon(isEdit){
  syncAcctForm();iconUploadEdit=!!isEdit;
  var el=$('icon-file');if(el)el.click();else toast('当前环境不支持选择图片');
}
function removeAcctIconImg(isEdit){
  syncAcctForm();acctForm.iconImg='';acctForm._iconChosen=false;drawAccountForm(isEdit);
}
function handleIconFile(file){
  if(!file)return;
  if(file.type&&file.type.indexOf('image/')!==0){toast('请选择图片文件');return;}
  if(file.size>20*1024*1024){toast('图片太大了，换一张小一点的');return;}
  var reader=new FileReader();
  reader.onerror=function(){toast('图片读取失败');};
  reader.onload=function(){
    var img=new Image();
    img.onerror=function(){toast('图片解析失败，换一张试试');};
    img.onload=function(){
      try{
        var size=128,cv=document.createElement('canvas');
        cv.width=size;cv.height=size;
        var ctx=cv.getContext('2d');
        var side=Math.min(img.naturalWidth||img.width,img.naturalHeight||img.height);
        var sx=((img.naturalWidth||img.width)-side)/2,sy=((img.naturalHeight||img.height)-side)/2;
        ctx.drawImage(img,sx,sy,side,side,0,0,size,size);
        var keepAlpha=/png|webp/.test(file.type||'');
        var url=cv.toDataURL(keepAlpha?'image/png':'image/jpeg',0.85);
        if(url.length>180000)url=cv.toDataURL('image/jpeg',0.72);
        if(url.length>260000){toast('图片压缩后仍太大，换一张试试');return;}
        if(!acctForm)return;
        acctForm.iconImg=url;acctForm.badge='';acctForm._iconChosen=true;
        drawAccountForm(iconUploadEdit);
        toast('已使用上传的图标，保存账户后生效');
      }catch(e){toast('图片处理失败：'+e.message);}
    };
    img.src=reader.result;
  };
  reader.readAsDataURL(file);
}
function badgePickerHtml(f,isEdit){
  return '<div class="field"><label>账户头像</label>'+
   '<div style="display:flex;gap:9px;align-items:center">'+
   '<input class="search" style="margin:0;flex:1" placeholder="🔍 如：微信、工行等" value="'+esc(badgeQuery)+'" '+
   'oninput="badgeQuery=this.value;document.getElementById(\'badge-grid-wrap\').innerHTML=badgeGridHtml('+(isEdit?'true':'false')+')">'+
   '<button class="fchip" onclick="customBadge('+(isEdit?'true':'false')+')">✏️ 自定义</button>'+
   '<button class="fchip" onclick="uploadAcctIcon('+(isEdit?'true':'false')+')">📷 上传图片</button></div>'+
   (validIconImg(f.iconImg)?'<div class="small" style="display:flex;align-items:center;gap:8px;margin-top:8px">当前使用上传的图标<button class="fchip" onclick="removeAcctIconImg('+(isEdit?'true':'false')+')">移除，改用内置图标</button></div>':'')+
   '<div id="badge-grid-wrap">'+badgeGridHtml(isEdit)+'</div>'+
   '<div class="small" style="font-weight:700;margin:12px 0 6px">或用图标</div>'+
   '<div class="icon-pick">'+ACCT_ICONS.map(function(ic){
     return '<button class="'+(!f.badge&&f.icon===ic?'on':'')+'" onclick="acctForm.badge=\'\';acctForm.iconImg=\'\';acctForm.icon=\''+ic+'\';acctForm._iconChosen=true;syncAcctForm();drawAccountForm('+(isEdit?'true':'false')+')">'+ic+'</button>';
   }).join('')+'</div></div>';
}
/* 攒一笔标注：该账户被各攒钱目标标记的金额与占余额百分比 */
function acctGoalMarks(a){
  var byGoal={};
  (S.goals||[]).forEach(function(g){
    (g.allocations||[]).forEach(function(al){
      if(al.account!==a.name)return;
      var amt=(+al.amount||0)*rateOf(al.currency||'CNY');
      if(!amt)return;
      if(!byGoal[g.id])byGoal[g.id]={goal:g,amt:0};
      byGoal[g.id].amt+=amt;
    });
  });
  return Object.keys(byGoal).map(function(k){return byGoal[k];})
    .sort(function(x,y){return y.amt-x.amt;});
}
function goalMarksHtml(a){
  var marks=acctGoalMarks(a);
  if(!marks.length)return '';
  var bal=acctTotalCNY(a);
  var total=marks.reduce(function(s,m){return s+m.amt;},0);
  var segs=marks.map(function(m){
    var w=bal>0?Math.min(100,m.amt/bal*100):100/marks.length;
    return '<span style="width:'+w.toFixed(2)+'%;background:'+safeColor(m.goal.color,'#f59a1d')+'"></span>';
  }).join('');
  var lines=marks.map(function(m){
    var pct=bal>0?Math.round(m.amt/bal*100):null;
    return '<div class="goal-mark-line"><span class="goal-dot" style="background:'+safeColor(m.goal.color,'#f59a1d')+'"></span>'+
     '🐷 '+esc(m.goal.name)+' ¥'+fmt(m.amt)+' · '+(pct===null?'余额不足':('占 '+pct+'%'+(pct>100?'（超余额）':'')))+'</div>';
  }).join('');
  return '<div class="goal-marks"><div class="goal-mark-bar">'+segs+'</div>'+lines+'</div>';
}
function acctRow(a,fnName){
  var b=acctBalances(a),curs=Object.keys(b);
  var subLines=curs.filter(function(c){return c!==a.currency;}).map(function(c){
    return '<div class="small">'+esc(c)+' '+esc(CUR_SYM[c]||'')+fmt(b[c])+
      ' ≈ ¥'+fmt(b[c]*rateOf(c))+'</div>';
  }).join('');
  var total=curs.length>1||a.currency!=='CNY'
    ? '<div class="small">合计 ≈ ¥'+fmt(acctTotalCNY(a))+' CNY</div>':'';
  var lim=a.type==='信贷账户'&&a.limit?'<div class="small">额度 '+fmt0(a.limit)+' · 可用 '+fmt0(a.limit+acctBal(a,a.currency))+'</div>':'';
  return '<div class="acct" data-id="'+esc(a.id)+'" onclick="'+fnName+'(this.dataset.id)">'+acctIconHtml(a)+
   '<div style="min-width:0;flex:1"><div>'+esc(a.name)+(a.include?'':'<span class="badge">不计入</span>')+(a.hidden?'<span class="badge">隐藏</span>':'')+(a.archived?'<span class="badge">已归档</span>':'')+'</div>'+lim+subLines+goalMarksHtml(a)+'</div>'+
   '<div class="bal">'+esc(moneyText(acctBal(a,a.currency),a.currency))+total+'</div></div>';
}
function fxCardHtml(){
  var present={};
  S.accounts.forEach(function(a){acctCurrencies(a).forEach(function(c){if(c!=='CNY')present[c]=1;});});
  S.investments.forEach(function(x){if(x.currency&&x.currency!=='CNY')present[x.currency]=1;});
  S.deposits.forEach(function(x){if(x.currency&&x.currency!=='CNY')present[x.currency]=1;});
  (S.subs||[]).forEach(function(x){if(x.currency&&x.currency!=='CNY')present[x.currency]=1;});
  var curs=Object.keys(present).sort();
  if(!curs.length)curs=['USD'];
  return '<div class="card"><h3>💱 实时汇率<button class="more" onclick="manualRefreshFx()">⟳ 刷新</button></h3>'+
   '<div class="ios-list" style="margin-bottom:8px">'+curs.map(function(c){
     return '<div class="ios-row" data-cur="'+esc(c)+'" onclick="editManualRate(this.dataset.cur)"><span class="k">1 '+esc(c)+' '+esc(CUR_NAME[c]||'')+'</span>'+
      '<span class="v">¥'+esc(rateOf(c))+' <span class="small">'+esc(fxSourceLabel(c))+'</span></span><span class="chev">›</span></div>';
   }).join('')+'</div>'+
   '<div class="small">'+fxUpdatedLabel()+' · 点某一行可手动改汇率（留空恢复实时汇率）</div></div>';
}
function manualRefreshFx(){
  toast('正在查询实时汇率…');
  refreshFx(true,function(ok){
    toast(ok?'实时汇率已更新':'汇率查询失败，已保留缓存/手动汇率');
    render();
  });
}
function editManualRate(cur){
  var manual=S.fx.manual[cur];
  showDialog({title:'手动汇率 · '+cur,
    msg:'1 '+cur+' = 多少人民币？当前 ¥'+rateOf(cur)+'（'+fxSourceLabel(cur)+'）。输入留空则恢复实时汇率。',
    okText:'保存',
    extraHtml:'<div class="field"><input id="dlg-rate" type="number" step="0.0001" inputmode="decimal" value="'+(manual||'')+'" placeholder="如：'+rateOf(cur)+'"></div>',
    onOk:function(){
      var v=parseFloat(document.getElementById('dlg-rate').value);
      if(v>0)S.fx.manual[cur]=v;else delete S.fx.manual[cur];
      save();render();toast(v>0?'手动汇率已保存':'已恢复实时汇率');
      if(document.getElementById('iv-name')){syncInvForm();drawInvestForm(!!invForm.id);}
      if(document.getElementById('dp-name')){syncDepForm();drawDepositForm(!!depForm.id);}
    }});
}
function renderAssets(){
  refreshFx(false,function(ok){if(ok&&view==='assets')renderAssets();});
  var nw=netWorth();
  var visible=S.accounts.filter(function(a){return !a.hidden&&!a.archived;});
  var hiddenCount=S.accounts.length-visible.length;
  var pending=S.txs.filter(function(t){return t.reimburse==='pending';});
  var pendingSum=pending.reduce(function(s,t){return s+netExpCNY(t);},0);
  var invTotal=S.investments.reduce(function(s,x){return s+(+x.amount||0)*itemRate(x);},0);
  var depTotal=S.deposits.reduce(function(s,x){return s+(+x.principal||0)*itemRate(x);},0);
  var subMonthly=(S.subs||[]).filter(function(x){return x.active;})
    .reduce(function(s,x){return s+subMonthlyCNY(x);},0);
  var groups=ACCT_TYPES.map(function(type){
    var list=visible.filter(function(a){return a.type===type;});
    if(!list.length)return'';
    var sum=list.filter(function(a){return a.include;}).reduce(function(s,a){return s+acctTotalCNY(a);},0);
    return '<div class="card asset-group"><h3>'+type+' <span class="small">('+list.length+')</span><span class="more" style="background:none">¥'+fmt(sum)+'</span></h3>'+
     list.map(function(a){return acctRow(a,'openAcctDetail');}).join('')+'</div>';
  }).join('');
  function mod(icon,title,sub,fn){
    return '<button class="mod-card" onclick="'+fn+'"><span class="mi">'+icon+'</span><span class="mt">'+title+'</span><div class="ms">'+sub+'</div></button>';
  }
  $('app').innerHTML=
   '<div class="topbar"><div><div class="title">资产</div><div class="sub">多币种按汇率折算人民币</div></div>'+
   '<div class="topbar-actions">'+
   '<button class="icon-btn" title="实时汇率" aria-label="实时汇率" onclick="go(\'fx\')">💱</button>'+
   '<button class="icon-btn icon-btn-badge" title="归档/隐藏账户" aria-label="归档/隐藏账户" onclick="go(\'archived\')">🗄️'+
   (hiddenCount?'<span class="icon-badge">'+hiddenCount+'</span>':'')+'</button>'+
   '<button class="icon-btn" title="新建账户" aria-label="新建账户" onclick="openAccount(null)">＋</button>'+
   '</div></div>'+
   '<div class="card asset-net" style="background:linear-gradient(135deg,rgba(255,227,174,.88),rgba(255,205,120,.78))"><div class="small" style="color:#8a6d3b">净资产（人民币）</div>'+
   '<div style="font-size:25px;font-weight:800;margin:2px 0 7px;letter-spacing:-.5px">'+fmt(nw.net)+'</div>'+
   '<div style="display:flex;gap:20px;font-size:12.5px"><span>总资产 <b>'+fmt(nw.assets)+'</b></span><span>总负债 <b>'+fmt(nw.liab)+'</b></span></div></div>'+
   '<div class="mod-grid asset-mods">'+
   mod('👛','账户管理',S.accounts.length+' 个账户 · 增删调整',"go('acctManage')")+
   mod('🤝','借入借出','净借入 '+fmt(Math.max(0,nw.loan)),"go('loans')")+
   mod('🧾','报销','待报销 '+pending.length+' 笔 · '+fmt(pendingSum),"go('reimburse')")+
   mod('📈','投资','基金/股票/黄金 · ¥'+fmt0(invTotal),"go('invest')")+
   mod('🏦','定期','定期存款 · ¥'+fmt0(depTotal),"go('deposits')")+
   mod('🔁','订阅','每月约 ¥'+fmt0(subMonthly),"go('subs')")+
   '</div>'+groups+
   '<button class="btn" onclick="openAccount(null)">＋ 新建账户</button>';
}
var acctDetailId=null;
function openAcctDetail(id){acctDetailId=id;go('acctDetail');}
function renderAcctDetail(){
  var a=acctById(acctDetailId);
  if(!a){go('assets');return;}
  var list=displayTxs().filter(function(t){return t.account===a.name||t.toAccount===a.name;});
  var b=acctBalances(a),curs=Object.keys(b);
  var balRows=curs.map(function(c){
    var ec=esc(c);
    return '<div class="ios-row"><span class="k">'+ec+' · '+esc(CUR_NAME[c]||'')+(c===a.currency?'（主币种）':'')+'</span>'+
     '<span class="v">'+esc(moneyText(b[c],c))+
     (c!=='CNY'?'<div class="small">≈ ¥'+fmt(b[c]*rateOf(c))+' · 1 '+ec+' = ¥'+esc(rateOf(c))+'（'+esc(fxSourceLabel(c))+'）</div>':'')+'</span>'+
     '<button class="btn sm ghost" data-id="'+esc(a.id)+'" data-cur="'+ec+'" onclick="openAdjust(this.dataset.id,this.dataset.cur)">调整</button></div>';
  }).join('');
  $('app').innerHTML=
   backBar(a.name,a.type+' · '+curs.length+' 个币种子账户','assets')+
   '<div class="card"><div class="small">账户总资产（折算人民币）</div>'+
   '<div style="font-size:23px;font-weight:800;margin:2px 0">¥'+fmt(acctTotalCNY(a))+' CNY</div>'+
   (a.type==='信贷账户'&&a.limit?'<div class="small">信用额度 '+fmt0(a.limit)+' · 可用 '+fmt0(a.limit+acctBal(a,a.currency))+'</div>':'')+
   goalMarksHtml(a)+
   '<div class="ios-list" style="margin:13px 0 0">'+balRows+'</div>'+
   '<div class="small" style="margin-bottom:12px">'+esc(fxUpdatedLabel())+'</div>'+
   '<div style="display:flex;gap:10px">'+
   '<button class="btn ghost" style="flex:1" data-id="'+esc(a.id)+'" onclick="openAccount(this.dataset.id)">编辑账户 / 币种</button>'+
   '<button class="btn" style="flex:1" data-id="'+esc(a.id)+'" onclick="openAdjust(this.dataset.id)">调整余额</button></div></div>'+
   '<div class="card"><h3>🧾 账户账单 <span class="small">共 '+list.length+' 笔</span></h3>'+groupedTxHtml(list,300)+'</div>';
}
function renderAcctManage(){
  $('app').innerHTML=
   backBar('账户管理','增删账户、调整余额、换头像','assets')+
   ACCT_TYPES.map(function(type){
     var list=S.accounts.filter(function(a){return a.type===type;});
     if(!list.length)return'';
     return '<div class="card"><h3>'+type+' <span class="small">('+list.length+')</span></h3>'+
      list.map(function(a){return acctRow(a,'openAccount');}).join('')+'</div>';
   }).join('')+
   '<button class="btn" onclick="openAccount(null)">＋ 新建账户</button>';
}
function renderFxPage(){
  refreshFx(false,function(ok){if(ok&&view==='fx')renderFxPage();});
  $('app').innerHTML=
   backBar('实时汇率','多币种折算与手动汇率','assets')+fxCardHtml();
}
function renderArchived(){
  var list=S.accounts.filter(function(a){return a.hidden||a.archived;});
  $('app').innerHTML=
   backBar('归档 / 隐藏账户','这些账户不在资产主页显示','assets')+
   '<div class="card">'+(list.length?list.map(function(a){return acctRow(a,'openAccount');}).join('')
     :'<div class="empty">没有归档或隐藏的账户</div>')+'</div>';
}
/* 账户表单 */
var acctForm=null;
function openAccount(id){
  badgeQuery='';
  var a=id?acctById(id):null;
  acctForm=a?JSON.parse(JSON.stringify(a)):
    {id:'',name:'',type:'储蓄账户',currency:'CNY',rate:1,balance:0,balances:{CNY:0},limit:0,include:true,hidden:false,archived:false,icon:'🏦',color:'#f59a1d',badge:'',iconImg:''};
  if(!acctForm.balances){acctForm.balances={};acctForm.balances[acctForm.currency]=acctForm.balance||0;}
  acctForm._iconChosen=!!(a&&!a.badge&&a.icon);
  drawAccountForm(!!a);
}
function drawAccountForm(isEdit){
  var f=acctForm,b=f.balances,curs=Object.keys(b);
  function rowPick(label,value,fn){
    return '<div class="ios-row" onclick="'+fn+'"><span class="k">'+label+'</span><span class="v">'+esc(value)+'</span><span class="chev">›</span></div>';
  }
  var balRows=curs.map(function(c){
    var ec=esc(c);
    return '<div class="ios-row"><span class="k">'+ec+' '+esc(CUR_NAME[c]||'')+(c===f.currency?' ★':'')+'</span>'+
     '<input id="ac-bal-'+ec+'" type="number" step="0.01" inputmode="decimal" value="'+esc(b[c])+'" placeholder="余额">'+
     (c!==f.currency?'<button class="fchip" data-cur="'+ec+'" onclick="syncAcctForm();acctForm.currency=this.dataset.cur;drawAccountForm('+(isEdit?'true':'false')+')">设为主币种</button>':'')+
     (curs.length>1?'<button class="icon-btn" style="width:30px;height:30px;font-size:13px" data-cur="'+ec+'" onclick="removeAcctCurrency(this.dataset.cur,'+(isEdit?'true':'false')+')">✕</button>':'')+
     '</div>'+
     (c!=='CNY'?'<div class="ios-row"><span class="k small">汇率</span><span class="v small">1 '+ec+' = ¥'+esc(rateOf(c))+'（'+esc(fxSourceLabel(c))+'）</span></div>':'');
  }).join('');
  openSheet('<div class="sheet-title">'+(isEdit?'编辑账户':'新建账户')+'<button onclick="closeSheet()">✕</button></div>'+
   '<div style="display:flex;align-items:center;gap:14px;margin-bottom:14px">'+acctIconHtml(f)+
   '<div><b style="font-size:17px">'+esc(f.name||'新账户')+'</b><div class="small">'+esc(f.type)+' · '+esc(curs.join(' / '))+'</div></div></div>'+
   badgePickerHtml(f,isEdit)+
   '<div class="field"><label>头像颜色</label><div class="color-pick">'+
     ACCT_COLORS.map(function(c){return '<button class="'+(f.color===c?'on':'')+'" style="background:'+c+'" onclick="acctForm.color=\''+c+'\';syncAcctForm();drawAccountForm('+(isEdit?'true':'false')+')"></button>';}).join('')+'</div></div>'+
   '<div class="ios-list">'+
   '<div class="ios-row"><span class="k">账户名称</span><input id="ac-name" value="'+esc(f.name)+'" placeholder="如：招商银行 / 香港汇丰"></div>'+
   rowPick('账户类型',f.type,'pickAcctType()')+
   (f.type==='信贷账户'?'<div class="ios-row"><span class="k">信用额度</span><input id="ac-limit" type="number" step="0.01" inputmode="decimal" value="'+(f.limit||0)+'"></div>':'')+
   '</div>'+
   '<h3 style="margin:4px 0 9px;font-size:15.5px">💱 币种子账户 <span class="small">★ 为主币种，一个账户可持有多个币种</span></h3>'+
   '<div class="ios-list">'+balRows+'</div>'+
   '<button class="btn ghost" onclick="addAcctCurrency('+(isEdit?'true':'false')+')">＋ 添加币种子账户</button>'+
   '<div style="height:12px"></div>'+
   '<div class="ios-list">'+
   '<div class="ios-row"><span class="k">计入净资产</span>'+switchHtml(f.include,"acctForm.include=!acctForm.include;syncAcctForm();drawAccountForm("+(isEdit?'true':'false')+")")+'</div>'+
   '<div class="ios-row"><span class="k">隐藏账户</span>'+switchHtml(f.hidden,"acctForm.hidden=!acctForm.hidden;syncAcctForm();drawAccountForm("+(isEdit?'true':'false')+")")+'</div>'+
   '<div class="ios-row"><span class="k">归档账户</span>'+switchHtml(f.archived,"acctForm.archived=!acctForm.archived;syncAcctForm();drawAccountForm("+(isEdit?'true':'false')+")")+'</div>'+
   '</div>'+
   '<button class="btn" onclick="saveAccount()">保存账户</button>'+
   (isEdit?'<div style="height:10px"></div><button class="btn ghost" data-id="'+esc(f.id)+'" onclick="openAdjust(this.dataset.id)">调整余额（生成记录）</button>'+
     '<div style="height:10px"></div><button class="btn danger" onclick="deleteAccount()">删除账户</button>':''));
}
function syncAcctForm(){
  if($('ac-name'))acctForm.name=$('ac-name').value.trim();
  if($('ac-limit'))acctForm.limit=parseFloat($('ac-limit').value)||0;
  Object.keys(acctForm.balances).forEach(function(c){
    var el=$('ac-bal-'+c);
    if(el)acctForm.balances[c]=parseFloat(el.value)||0;
  });
}
function addAcctCurrency(isEdit){
  syncAcctForm();
  var avail=CURRENCIES.filter(function(c){return !acctForm.balances.hasOwnProperty(c);});
  if(!avail.length){toast('已添加全部支持的币种');return;}
  pickOption('添加币种子账户',avail.map(function(c){
    return {v:c,label:c+' · '+CUR_NAME[c],sub:'1 '+c+' = ¥'+rateOf(c)+'（'+fxSourceLabel(c)+'）'};
  }),null,function(v){
    acctForm.balances[v]=0;drawAccountForm(isEdit);
  });
}
function removeAcctCurrency(cur,isEdit){
  syncAcctForm();
  var bal=acctForm.balances[cur]||0;
  confirmDialog('删除币种子账户',
    '确定删除 '+cur+' 子账户？'+(bal?'当前余额 '+moneyText(bal,cur)+' 会一并移除。':''),
    '删除',true,function(){
      delete acctForm.balances[cur];
      if(acctForm.currency===cur)acctForm.currency=Object.keys(acctForm.balances)[0]||'CNY';
      drawAccountForm(isEdit);
    });
}
function pickAcctType(){
  syncAcctForm();
  pickOption('账户类型',ACCT_TYPES.map(function(t){return{v:t,label:t};}),acctForm.type,function(v){
    acctForm.type=v;
    drawAccountForm(!!acctForm.id);});
}
function saveAccount(){
  syncAcctForm();
  var f=acctForm;
  if(!f.name){toast('请填写账户名称');return;}
  var dup=acctByName(f.name);
  if(dup&&dup.id!==f.id){toast('已有同名账户');return;}
  if(!f.badge&&!f._iconChosen)f.badge=badgeForName(f.name);
  if(!Object.keys(f.balances).length){toast('至少保留一个币种子账户');return;}
  if(!f.balances.hasOwnProperty(f.currency))f.currency=Object.keys(f.balances)[0];
  f.balance=Math.round((f.balances[f.currency]||0)*100)/100;
  f.rate=rateOf(f.currency);
  var clean=JSON.parse(JSON.stringify(f));
  delete clean._iconChosen;
  if(clean.id){
    var a=acctById(clean.id);
    if(!a){toast('账户不存在');return;}
    var oldName=a.name;
    for(var k in clean)a[k]=clean[k];
    if(oldName!==clean.name){
      S.txs.forEach(function(t){if(t.account===oldName)t.account=clean.name;if(t.toAccount===oldName)t.toAccount=clean.name;});
      S.goals.forEach(function(g){(g.allocations||[]).forEach(function(al){if(al.account===oldName)al.account=clean.name;});});
      (S.subs||[]).forEach(function(x){if(x.account===oldName)x.account=clean.name;});
    }
  }else{
    clean.id=uid('a');S.accounts.push(clean);
  }
  save();closeSheet();render();toast('账户已保存');
}
function deleteAccount(){
  confirmDialog('删除账户','确定删除这个账户？历史账单会保留账户名。','删除',true,function(){
    S.accounts=S.accounts.filter(function(a){return a.id!==acctForm.id;});
    save();closeSheet();go('assets');toast('账户已删除');
  });
}
/* 调整余额：自动生成记录，类型可选 */
var adjustForm=null;
function openAdjust(id,cur){
  var a=acctById(id);if(!a)return;
  var currency=cur&&acctHasCur(a,cur)?cur:a.currency;
  adjustForm={id:id,currency:currency,newBalance:acctBal(a,currency),type:'adjust',remark:''};
  drawAdjust();
}
function drawAdjust(){
  var a=acctById(adjustForm.id);
  var cur=adjustForm.currency,curBal=acctBal(a,cur);
  var diff=Math.round((adjustForm.newBalance-curBal)*100)/100;
  var types=[['adjust','余额调整'],['income','收入'],['expense','支出']];
  openSheet('<div class="sheet-title">⚖️ 调整余额 · '+esc(a.name)+'<button onclick="closeSheet()">✕</button></div>'+
   '<div class="ios-list">'+
   '<div class="ios-row" onclick="pickAdjustCurrency()"><span class="k">币种子账户</span><span class="v">'+cur+' · '+(CUR_NAME[cur]||'')+'</span><span class="chev">›</span></div>'+
   '<div class="ios-row"><span class="k">当前余额</span><span class="v">'+moneyText(curBal,cur)+'</span></div>'+
   '<div class="ios-row"><span class="k">调整后余额</span><input id="adj-bal" type="number" step="0.01" inputmode="decimal" value="'+adjustForm.newBalance+'" onchange="adjustForm.newBalance=parseFloat(this.value)||0;adjustForm.remark=document.getElementById(\'adj-remark\').value;drawAdjust()"></div>'+
   '<div class="ios-row"><span class="k">差额</span><span class="v" style="color:'+(diff>=0?'#1f9d55':'#e0492f')+'">'+(diff>0?'+':'')+fmt(diff)+' '+cur+'</span></div>'+
   '<div class="ios-row"><span class="k">备注</span><input id="adj-remark" value="'+esc(adjustForm.remark)+'" placeholder="可选，如：对账修正"></div>'+
   '</div>'+
   '<div class="field"><label>生成记录的类型</label><div class="seg" style="margin:0">'+
   types.map(function(t){return '<button class="'+(adjustForm.type===t[0]?'on':'')+'" onclick="adjustForm.type=\''+t[0]+'\';adjustForm.remark=document.getElementById(\'adj-remark\').value;drawAdjust()">'+t[1]+'</button>';}).join('')+'</div></div>'+
   '<div class="small" style="margin-bottom:12px">保存后会自动生成一条'+({adjust:'余额调整',income:'收入',expense:'支出'}[adjustForm.type])+'记录，金额为差额绝对值，币种为 '+cur+'。</div>'+
   '<button class="btn" onclick="saveAdjust()">确认调整</button>');
}
function pickAdjustCurrency(){
  var a=acctById(adjustForm.id);
  adjustForm.remark=$('adj-remark')?$('adj-remark').value:'';
  pickOption('选择币种子账户',acctCurrencies(a).map(function(c){
    return {v:c,label:c+' · '+(CUR_NAME[c]||''),sub:'余额 '+moneyText(acctBal(a,c),c)};
  }),adjustForm.currency,function(v){
    adjustForm.currency=v;adjustForm.newBalance=acctBal(a,v);drawAdjust();
  });
}
function saveAdjust(){
  var a=acctById(adjustForm.id);if(!a)return;
  adjustForm.newBalance=parseFloat($('adj-bal').value)||0;
  adjustForm.remark=$('adj-remark').value.trim();
  var cur=adjustForm.currency;
  var diff=Math.round((adjustForm.newBalance-acctBal(a,cur))*100)/100;
  if(diff===0){toast('余额没有变化');return;}
  var type=adjustForm.type;
  if(type==='income'&&diff<0)type='expense';
  if(type==='expense'&&diff>0)type='income';
  var cat1=type==='adjust'?'余额调整':(type==='income'?'其他收入':'其他支出');
  S.txs.push({id:uid('t'),origId:'',date:nowStr(),type:type,amount:Math.abs(diff),
    currency:cur,rate:rateOf(cur),settleCurrency:cur,settleAmount:Math.abs(diff),
    toCurrency:cur,toAmount:Math.abs(diff),toSettleCurrency:cur,toSettleAmount:Math.abs(diff),
    cat1:cat1,cat2:'',account:a.name,toAccount:'',remark:adjustForm.remark||'手动调整余额',
    merchant:'',tags:[],reimburse:'none',refundOf:'',noMatch:false});
  acctBalances(a)[cur]=Math.round(adjustForm.newBalance*100)/100;
  syncAcctPrimary(a);
  save();closeSheet();render();toast('余额已调整，并生成记录');
}

/* ---------- loans ---------- */
function renderLoans(){
  var list=sortedTxs().filter(function(t){return t.type==='loan';});
  var borrowed=0,lent=0;
  S.txs.forEach(function(t){if(t.type!=='loan')return;
    if(t.cat2==='借入流水')borrowed+=amountCNY(t);
    else if(t.cat2==='还款')borrowed-=amountCNY(t);
    else if(t.cat2==='借出流水')lent+=amountCNY(t);
    else if(t.cat2==='收款')lent-=amountCNY(t);});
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
  loanForm={kind:'借入流水',amount:'',account:(S.accounts.filter(function(a){return !a.archived;})[0]||{}).name||'',date:nowStr(),remark:'',currency:'CNY'};
  drawLoanForm();
}
function drawLoanForm(){
  var kinds=['借入流水','借出流水','还款','收款'];
  openSheet('<div class="sheet-title">🤝 新增借款记录<button onclick="closeSheet()">✕</button></div>'+
   '<div class="seg">'+kinds.map(function(k){return '<button class="'+(loanForm.kind===k?'on':'')+'" onclick="loanForm.kind=\''+k+'\';syncLoanForm();drawLoanForm()">'+k.replace('流水','')+'</button>';}).join('')+'</div>'+
   '<div class="ios-list">'+
   '<div class="ios-row"><span class="k">金额</span><input id="ln-amount" type="number" step="0.01" inputmode="decimal" value="'+loanForm.amount+'" placeholder="0.00"></div>'+
   '<div class="ios-row" onclick="syncLoanForm();pickAccount(\'选择账户\',loanForm.account,function(v){loanForm.account=v;drawLoanForm();})"><span class="k">账户</span><span class="v">'+esc(loanForm.account||'请选择')+'</span><span class="chev">›</span></div>'+
   '<div class="ios-row" onclick="syncLoanForm();pickOption(\'选择币种\',CURRENCIES.map(function(c){return{v:c,label:c+\' · \'+CUR_NAME[c]};}),loanForm.currency,function(v){loanForm.currency=v;drawLoanForm();})"><span class="k">币种</span><span class="v">'+esc(loanForm.currency)+' · '+esc(CUR_NAME[loanForm.currency]||'')+'</span><span class="chev">›</span></div>'+
   '<div class="ios-row" onclick="syncLoanForm();pickDateTime(loanForm.date,function(v){loanForm.date=v;drawLoanForm();})"><span class="k">日期</span><span class="v">'+esc(loanForm.date)+'</span><span class="chev">›</span></div>'+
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
  amount=Math.round(amount*100)/100;
  var cur=loanForm.currency||'CNY';
  var verb=(loanForm.kind==='借入流水'||loanForm.kind==='收款')?'入账':'扣款';
  resolveSettle(loanForm.account,cur,amount,verb,function(st){
    var t={id:uid('t'),origId:'',date:loanForm.date,type:'loan',amount:amount,
      currency:cur,rate:st.rate||rateOf(cur),
      settleCurrency:st.settleCurrency,settleAmount:st.settleAmount,
      toCurrency:cur,toAmount:amount,toSettleCurrency:st.settleCurrency,toSettleAmount:st.settleAmount,
      cat1:'借款',cat2:loanForm.kind,account:loanForm.account,toAccount:'',remark:loanForm.remark,
      merchant:'',tags:[],reimburse:'none',refundOf:'',noMatch:false};
    S.txs.push(t);applyBalance(t,1);
    save();closeSheet();render();toast('借款记录已保存');
  });
}

/* ---------- reimburse ---------- */
function renderReimburse(){
  var pending=sortedTxs().filter(function(t){return t.reimburse==='pending';});
  var done=sortedTxs().filter(function(t){return t.reimburse==='done';});
  var sum=pending.reduce(function(s,t){return s+netExpCNY(t);},0);
  function row(t){
    return '<div class="tx"><div class="ic" style="background:'+safeColor(CAT_BG[t.cat1],'rgba(255,231,170,.55)')+'">'+esc(catIcon(t.cat1)||'🧾')+'</div>'+
     '<div class="mid" data-id="'+esc(t.id)+'" onclick="openTx(this.dataset.id)"><div class="t1">'+esc(t.cat1+(t.cat2?' · '+t.cat2:''))+'</div>'+
     '<div class="t2">'+esc([t.date.slice(0,10),t.account,t.remark].filter(Boolean).join('  '))+'</div></div>'+
     '<div class="amt exp">-'+esc(moneyText(netExp(t),t.currency))+'</div>'+
     (t.reimburse==='pending'
       ?'<button class="btn sm" style="margin-left:8px" data-id="'+esc(t.id)+'" onclick="markReimbursed(this.dataset.id)">已报销</button>'
       :'<button class="btn sm ghost" style="margin-left:8px" data-id="'+esc(t.id)+'" onclick="markPending(this.dataset.id)">撤销</button>')+'</div>';
  }
  $('app').innerHTML=
   backBar('报销','待报销项目与状态','assets')+
   '<div class="card"><div class="small">待报销合计</div><div style="font-size:23px;font-weight:800;margin:4px 0">'+fmt(sum)+'</div>'+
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
  reimbForm={amount:'',cat1:'交通出行',cat2:'',account:(S.accounts.filter(function(a){return !a.archived;})[0]||{}).name||'',date:nowStr(),remark:'',currency:'CNY'};
  drawReimburseForm();
}
function drawReimburseForm(){
  openSheet('<div class="sheet-title">🧾 新增待报销支出<button onclick="closeSheet()">✕</button></div>'+
   '<div class="ios-list">'+
   '<div class="ios-row"><span class="k">金额</span><input id="rb-amount" type="number" step="0.01" inputmode="decimal" value="'+reimbForm.amount+'" placeholder="0.00"></div>'+
   '<div class="ios-row" onclick="syncReimbForm();pickOption(\'选择分类\',Object.keys(expCats()).map(function(c){return{v:c,label:c,icon:catIcon(c)};}),reimbForm.cat1,function(v){reimbForm.cat1=v;drawReimburseForm();})"><span class="k">分类</span><span class="v">'+esc(reimbForm.cat1)+'</span><span class="chev">›</span></div>'+
   '<div class="ios-row" onclick="syncReimbForm();pickAccount(\'选择账户\',reimbForm.account,function(v){reimbForm.account=v;drawReimburseForm();})"><span class="k">账户</span><span class="v">'+esc(reimbForm.account||'请选择')+'</span><span class="chev">›</span></div>'+
   '<div class="ios-row" onclick="syncReimbForm();pickOption(\'选择币种\',CURRENCIES.map(function(c){return{v:c,label:c+\' · \'+CUR_NAME[c]};}),reimbForm.currency,function(v){reimbForm.currency=v;drawReimburseForm();})"><span class="k">币种</span><span class="v">'+esc(reimbForm.currency)+' · '+esc(CUR_NAME[reimbForm.currency]||'')+'</span><span class="chev">›</span></div>'+
   '<div class="ios-row" onclick="syncReimbForm();pickDateTime(reimbForm.date,function(v){reimbForm.date=v;drawReimburseForm();})"><span class="k">日期</span><span class="v">'+esc(reimbForm.date)+'</span><span class="chev">›</span></div>'+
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
  amount=Math.round(amount*100)/100;
  var cur=reimbForm.currency||'CNY';
  resolveSettle(reimbForm.account,cur,amount,'扣款',function(st){
    var t={id:uid('t'),origId:'',date:reimbForm.date,type:'expense',amount:amount,
      currency:cur,rate:st.rate||rateOf(cur),
      settleCurrency:st.settleCurrency,settleAmount:st.settleAmount,
      toCurrency:cur,toAmount:amount,toSettleCurrency:st.settleCurrency,toSettleAmount:st.settleAmount,
      cat1:reimbForm.cat1,cat2:'',account:reimbForm.account,toAccount:'',remark:reimbForm.remark,
      merchant:'',tags:[],reimburse:'pending',refundOf:'',noMatch:false};
    S.txs.push(t);applyBalance(t,1);
    save();closeSheet();render();toast('已添加待报销支出');
  });
}

/* ---------- investments & deposits ---------- */
var INV_KINDS=['基金','股票','黄金','其他'];
var INV_ICON={'基金':'📊','股票':'📈','黄金':'🥇','其他':'💎'};
function itemRate(x){
  if(!x||!x.currency||x.currency==='CNY')return 1;
  if(x.customRate>0)return x.customRate;
  return rateOf(x.currency);
}
function groupByCurrency(list,amountOf){
  var m={};
  list.forEach(function(x){var c=x.currency||'CNY';m[c]=(m[c]||0)+amountOf(x);});
  return m;
}
function currencySummaryHtml(map){
  return Object.keys(map).sort().map(function(c){
    var rate=rateOf(c);
    return '<div class="ios-row"><span class="k">'+c+' · '+(CUR_NAME[c]||'')+'</span>'+
     '<span class="v">'+(CUR_SYM[c]||'')+fmt(map[c])+(c!=='CNY'?' <span class="small">≈ ¥'+fmt(map[c]*rate)+'</span>':'')+'</span></div>';
  }).join('');
}
function renderInvest(){
  var totalCny=S.investments.reduce(function(s,x){return s+(+x.amount||0)*itemRate(x);},0);
  var costCny=S.investments.reduce(function(s,x){return s+(+x.cost||0)*itemRate(x);},0);
  var byCur=groupByCurrency(S.investments,function(x){return +x.amount||0;});
  var groups=INV_KINDS.map(function(kind){
    var list=S.investments.filter(function(x){return x.kind===kind;});
    if(!list.length)return'';
    var sub=list.reduce(function(s,x){return s+(+x.amount||0)*itemRate(x);},0);
    return '<div class="card"><h3>'+INV_ICON[kind]+' '+kind+' <span class="small">('+list.length+')</span><span class="more" style="background:none">¥'+fmt(sub)+'</span></h3>'+
     list.map(function(x){
       var profit=(+x.amount||0)-(+x.cost||0);
       return '<div class="acct" data-id="'+esc(x.id)+'" onclick="openInvestForm(this.dataset.id)"><div class="ic" style="background:linear-gradient(145deg,#f59a1d,#f57c1f)">'+INV_ICON[kind]+'</div>'+
        '<div style="min-width:0"><div>'+esc(x.name)+'<span class="badge">'+esc(x.currency)+'</span></div>'+
        '<div class="small">成本 '+esc(CUR_SYM[x.currency]||'')+fmt(x.cost||0)+
        (x.shares?' · 份额/股数 '+esc(x.shares):'')+(x.price?' · 现价 '+esc(x.price):'')+'</div>'+
        '<div class="small" style="color:'+(profit>=0?'#1f9d55':'#e0492f')+'">浮动盈亏 '+(profit>=0?'+':'')+fmt(profit)+'</div></div>'+
        '<div class="bal">'+esc(CUR_SYM[x.currency]||'')+fmt(x.amount||0)+
        (x.currency!=='CNY'?'<div class="small">≈ ¥'+fmt((+x.amount||0)*itemRate(x))+'</div>':'')+'</div></div>';
     }).join('')+'</div>';
  }).join('');
  $('app').innerHTML=
   backBar('投资','基金 · 股票 · 黄金 · 其他','assets')+
   '<div class="card"><div class="small">投资总市值（折算人民币）</div>'+
   '<div style="font-size:23px;font-weight:800;margin:2px 0">¥'+fmt(totalCny)+'</div>'+
   '<div class="small">总成本 ¥'+fmt(costCny)+' · 浮动盈亏 <b style="color:'+(totalCny-costCny>=0?'#1f9d55':'#e0492f')+'">'+(totalCny-costCny>=0?'+':'')+fmt(totalCny-costCny)+'</b></div>'+
   (S.investments.length?'<div class="ios-list" style="margin:13px 0 0">'+currencySummaryHtml(byCur)+'</div>':'')+'</div>'+
   (groups||'<div class="card"><div class="empty">还没有投资记录<br>添加基金、股票、黄金等持仓，支持多币种</div></div>')+
   '<button class="btn" onclick="openInvestForm(null)">＋ 新增投资</button>';
}
var invForm=null;
function openInvestForm(id){
  var x=id?S.investments.filter(function(v){return v.id===id;})[0]:null;
  invForm=x?JSON.parse(JSON.stringify(x)):{id:'',kind:'基金',name:'',currency:'CNY',rate:1,customRate:0,amount:'',cost:'',shares:'',price:''};
  invForm.rate=invForm.currency==='CNY'?1:(invForm.customRate>0?invForm.customRate:rateOf(invForm.currency));
  drawInvestForm(!!x);
}
function drawInvestForm(isEdit){
  var f=invForm;
  openSheet('<div class="sheet-title">'+(isEdit?'编辑投资':'新增投资')+'<button onclick="closeSheet()">✕</button></div>'+
   '<div class="seg">'+INV_KINDS.map(function(k){return '<button class="'+(f.kind===k?'on':'')+'" onclick="invForm.kind=\''+k+'\';syncInvForm();drawInvestForm('+(isEdit?'true':'false')+')">'+INV_ICON[k]+' '+k+'</button>';}).join('')+'</div>'+
   '<div class="ios-list">'+
   '<div class="ios-row"><span class="k">名称</span><input id="iv-name" value="'+esc(f.name)+'" placeholder="如：沪深300 / 积存金"></div>'+
   '<div class="ios-row" onclick="syncInvForm();pickOption(\'选择币种\',CURRENCIES.map(function(c){return{v:c,label:c+\' · \'+CUR_NAME[c]};}),invForm.currency,function(v){invForm.currency=v;invForm.rate=rateOf(v);invForm.customRate=0;drawInvestForm('+(isEdit?'true':'false')+');})"><span class="k">币种</span><span class="v">'+esc(f.currency)+' · '+esc(CUR_NAME[f.currency]||'')+'</span><span class="chev">›</span></div>'+
   (f.currency!=='CNY'?'<div class="ios-row"><span class="k">对人民币汇率</span><input id="iv-rate" type="number" step="0.0001" inputmode="decimal" value="'+esc(f.rate)+'"></div>':'')+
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
  if(invForm.currency==='CNY'){invForm.rate=1;invForm.customRate=0;}
  else if(invForm.rate>0&&Math.abs(invForm.rate-rateOf(invForm.currency))>1e-6){invForm.customRate=invForm.rate;}
  else{invForm.customRate=0;invForm.rate=rateOf(invForm.currency);}
  if(invForm.id){
    var x=S.investments.filter(function(v){return v.id===invForm.id;})[0];
    if(!x){toast('记录不存在');return;}
    for(var k in invForm)x[k]=invForm[k];
  }else{
    invForm.id=uid('iv');S.investments.push(JSON.parse(JSON.stringify(invForm)));
  }
  save();closeSheet();render();toast('投资已保存');
}
function deleteInvest(){
  confirmDialog('删除投资','确定删除这条投资记录？','删除',true,function(){
    S.investments=S.investments.filter(function(x){return x.id!==invForm.id;});
    save();closeSheet();render();toast('已删除');
  });
}
function renderDeposits(){
  var totalCny=S.deposits.reduce(function(s,x){return s+(+x.principal||0)*itemRate(x);},0);
  var byCur=groupByCurrency(S.deposits,function(x){return +x.principal||0;});
  var today=todayStr();
  var list=S.deposits.slice().sort(function(a,b){return (a.end||'')<(b.end||'')?-1:1;});
  $('app').innerHTML=
   backBar('定期','定期存款 · 支持多币种','assets')+
   '<div class="card"><div class="small">定期总本金（折算人民币）</div>'+
   '<div style="font-size:23px;font-weight:800;margin:2px 0">¥'+fmt(totalCny)+'</div>'+
   (S.deposits.length?'<div class="ios-list" style="margin:13px 0 0">'+currencySummaryHtml(byCur)+'</div>':'')+'</div>'+
   '<div class="card"><h3>🏦 定期存款 <span class="small">('+list.length+')</span></h3>'+
   (list.length?list.map(function(x){
      var days=x.end?Math.ceil((new Date(x.end+'T00:00:00')-new Date(today+'T00:00:00'))/864e5):null;
      var spanDays=(x.start&&x.end)?(new Date(x.end+'T00:00:00')-new Date(x.start+'T00:00:00'))/864e5:0;
      var interest=(x.start&&x.end&&x.annualRate&&spanDays>0)?
        (+x.principal||0)*(+x.annualRate)/100*(spanDays/365):0;
      return '<div class="acct" data-id="'+esc(x.id)+'" onclick="openDepositForm(this.dataset.id)"><div class="ic" style="background:linear-gradient(145deg,#5aa9e9,#2f6fb2)">🏦</div>'+
       '<div style="min-width:0"><div>'+esc(x.name)+'<span class="badge">'+esc(x.currency)+'</span>'+
       (days!==null&&days<0?'<span class="badge" style="background:rgba(255,59,48,.15);color:#d93a2b">已到期</span>':'')+'</div>'+
       '<div class="small">'+(x.bank?esc(x.bank)+' · ':'')+esc(x.start||'')+' → '+esc(x.end||'')+
       (x.annualRate?' · 年利率 '+esc(x.annualRate)+'%':'')+'</div>'+
       '<div class="small">'+(days!==null?(days>=0?'距到期 '+days+' 天':'已到期 '+(-days)+' 天'):'')+
       (interest?' · 预估利息 '+esc(CUR_SYM[x.currency]||'')+fmt(interest):'')+'</div></div>'+
       '<div class="bal">'+esc(CUR_SYM[x.currency]||'')+fmt(x.principal||0)+
       (x.currency!=='CNY'?'<div class="small">≈ ¥'+fmt((+x.principal||0)*itemRate(x))+'</div>':'')+'</div></div>';
    }).join(''):'<div class="empty">还没有定期存款记录</div>')+'</div>'+
   '<button class="btn" onclick="openDepositForm(null)">＋ 新增定期存款</button>';
}
var depForm=null;
function openDepositForm(id){
  var x=id?S.deposits.filter(function(v){return v.id===id;})[0]:null;
  depForm=x?JSON.parse(JSON.stringify(x)):{id:'',name:'',bank:'',currency:'CNY',rate:1,customRate:0,principal:'',annualRate:'',start:todayStr(),end:''};
  depForm.rate=depForm.currency==='CNY'?1:(depForm.customRate>0?depForm.customRate:rateOf(depForm.currency));
  drawDepositForm(!!x);
}
function drawDepositForm(isEdit){
  var f=depForm;
  openSheet('<div class="sheet-title">'+(isEdit?'编辑定期':'新增定期存款')+'<button onclick="closeSheet()">✕</button></div>'+
   '<div class="ios-list">'+
   '<div class="ios-row"><span class="k">名称</span><input id="dp-name" value="'+esc(f.name)+'" placeholder="如：三年期整存整取"></div>'+
   '<div class="ios-row"><span class="k">银行 / 机构</span><input id="dp-bank" value="'+esc(f.bank)+'" placeholder="可选"></div>'+
   '<div class="ios-row" onclick="syncDepForm();pickOption(\'选择币种\',CURRENCIES.map(function(c){return{v:c,label:c+\' · \'+CUR_NAME[c]};}),depForm.currency,function(v){depForm.currency=v;depForm.rate=rateOf(v);depForm.customRate=0;drawDepositForm('+(isEdit?'true':'false')+');})"><span class="k">币种</span><span class="v">'+esc(f.currency)+' · '+esc(CUR_NAME[f.currency]||'')+'</span><span class="chev">›</span></div>'+
   (f.currency!=='CNY'?'<div class="ios-row"><span class="k">对人民币汇率</span><input id="dp-rate" type="number" step="0.0001" inputmode="decimal" value="'+esc(f.rate)+'"></div>':'')+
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
  if(depForm.currency==='CNY'){depForm.rate=1;depForm.customRate=0;}
  else if(depForm.rate>0&&Math.abs(depForm.rate-rateOf(depForm.currency))>1e-6){depForm.customRate=depForm.rate;}
  else{depForm.customRate=0;depForm.rate=rateOf(depForm.currency);}
  if(depForm.id){
    var x=S.deposits.filter(function(v){return v.id===depForm.id;})[0];
    if(!x){toast('记录不存在');return;}
    for(var k in depForm)x[k]=depForm[k];
  }else{
    depForm.id=uid('dp');S.deposits.push(JSON.parse(JSON.stringify(depForm)));
  }
  save();closeSheet();render();toast('定期已保存');
}
function deleteDeposit(){
  confirmDialog('删除定期','确定删除这条定期记录？','删除',true,function(){
    S.deposits=S.deposits.filter(function(x){return x.id!==depForm.id;});
    save();closeSheet();render();toast('已删除');
  });
}

/* ---------- subscriptions ---------- */
function subMonthlyCNY(x){
  var amt=(+x.amount||0)*rateOf(x.currency||'CNY');
  return x.period==='year'?amt/12:(x.period==='week'?amt*52/12:amt);
}
var SUB_GENERIC_NAMES={'会员':1,'订阅':1,'月卡':1,'年卡':1,'周卡':1,'vip':1,'pro':1,'plus':1};
function txMatchesSub(t,sub){
  if(!t||t.type!=='expense')return false;
  if(t.subId)return t.subId===sub.id;
  var tags=t.tags||[];
  if(tags.indexOf('订阅')<0)return false;
  var nameL=String(sub.name||'').trim().toLowerCase();
  if(!nameL)return false;
  if(tags.some(function(x){return String(x).trim().toLowerCase()===nameL;}))return true;
  var remarkL=String(t.remark||'').trim().toLowerCase();
  if(remarkL===nameL)return true;
  return nameL.length>=3&&!SUB_GENERIC_NAMES[nameL]&&remarkL.indexOf(nameL)>=0;
}
function subHistory(sub){
  return displayTxs().filter(function(t){return txMatchesSub(t,sub);});
}
function subPaidCurrent(sub){
  return subPeriodPaid(sub,todayStr());
}
function subNextDue(sub){
  var today=new Date(todayStr()+'T00:00:00');
  function ds(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}
  var due;
  if(sub.period==='week'){
    var diff=((sub.day%7)-today.getDay()+7)%7;
    due=new Date(today);due.setDate(today.getDate()+diff);
    if(subPeriodPaid(sub,ds(due)))due.setDate(due.getDate()+7);
  }else if(sub.period==='year'){
    var mo=(sub.month||1)-1;
    var lastDay=new Date(today.getFullYear(),mo+1,0).getDate();
    due=new Date(today.getFullYear(),mo,Math.min(sub.day||1,lastDay));
    for(var k=0;k<2&&subPeriodPaid(sub,ds(due));k++){
      var ny=due.getFullYear()+1;
      var nldY=new Date(ny,mo+1,0).getDate();
      due=new Date(ny,mo,Math.min(sub.day||1,nldY));
    }
  }else{
    var y=today.getFullYear(),m=today.getMonth();
    var ld=new Date(y,m+1,0).getDate();
    due=new Date(y,m,Math.min(sub.day||1,ld));
    for(var k2=0;k2<2&&subPeriodPaid(sub,ds(due));k2++){
      var nm=new Date(due.getFullYear(),due.getMonth()+1,1);
      var nld=new Date(nm.getFullYear(),nm.getMonth()+1,0).getDate();
      due=new Date(nm.getFullYear(),nm.getMonth(),Math.min(sub.day||1,nld));
    }
  }
  var days=Math.round((due-today)/864e5);
  return{date:ds(due),days:days,overdue:days<0};
}

/* ---------- 订阅自动扣费 + 系统提醒 ---------- */
function remindDaysOf(sub){
  if(sub.remindDays!==null&&sub.remindDays!==undefined)return +sub.remindDays;
  return (S.settings&&S.settings.subRemindDays!==undefined)?+S.settings.subRemindDays:3;
}
function dateStrOf(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}
function subPeriodKey(sub,dueStr){
  if(sub.period==='year')return dueStr.slice(0,4);
  if(sub.period==='week')return dueStr;
  return dueStr.slice(0,7);
}
/* 枚举 [fromStr,toStr] 内的到期日 */
function subDueDates(sub,fromStr,toStr){
  var out=[];
  var from=new Date(fromStr+'T00:00:00'),to=new Date(toStr+'T00:00:00');
  if(from>to)return out;
  if(sub.period==='week'){
    var d=new Date(from);
    while(d<=to){
      if(d.getDay()===(sub.day%7))out.push(dateStrOf(d));
      d.setDate(d.getDate()+1);
    }
  }else if(sub.period==='year'){
    for(var y=from.getFullYear();y<=to.getFullYear();y++){
      var mo=(sub.month||1)-1;
      var ld=new Date(y,mo+1,0).getDate();
      var due=new Date(y,mo,Math.min(sub.day||1,ld));
      if(due>=from&&due<=to)out.push(dateStrOf(due));
    }
  }else{
    var cur=new Date(from.getFullYear(),from.getMonth(),1);
    while(cur<=to){
      var ld2=new Date(cur.getFullYear(),cur.getMonth()+1,0).getDate();
      var due2=new Date(cur.getFullYear(),cur.getMonth(),Math.min(sub.day||1,ld2));
      if(due2>=from&&due2<=to)out.push(dateStrOf(due2));
      cur=new Date(cur.getFullYear(),cur.getMonth()+1,1);
    }
  }
  return out;
}
function subPeriodPaid(sub,dueStr){
  var key=subPeriodKey(sub,dueStr);
  if((sub.generatedPeriods||[]).indexOf(key)>=0)return true;
  var paid=false;
  S.txs.forEach(function(t){
    if(paid||t.type!=='expense')return;
    if(t.subId===sub.id&&t.subPeriod===key){paid=true;return;}
    if(t.subId)return;
    /* 手动记的同周期账目（精确匹配订阅标签/备注）也算已付，防重复生成 */
    if(!txMatchesSub(t,sub))return;
    if(sub.period==='month'&&t.date.slice(0,7)===dueStr.slice(0,7))paid=true;
    else if(sub.period==='year'&&t.date.slice(0,4)===dueStr.slice(0,4))paid=true;
    else if(sub.period==='week'){
      var diff=(new Date(t.date.slice(0,10)+'T00:00:00')-new Date(dueStr+'T00:00:00'))/864e5;
      if(diff>=-3&&diff<=6)paid=true;
    }
  });
  return paid;
}
/* 到期自动生成账目：打开 app 时补齐所有已到期未生成的期次，防重复 */
function processSubscriptions(todayOverride){
  var today=todayOverride||todayStr();
  var generated=[];
  (S.subs||[]).forEach(function(sub){
    if(!sub.active||!sub.autoCharge)return;
    var acct=acctByName(sub.account);
    if(!acct)return; /* 扣款账户不存在时不生成，修好后下次打开补生成 */
    var from=sub.autoSince||today;
    /* 最多回溯 370 天，避免异常数据一次生成海量账目 */
    var floor=new Date(today+'T00:00:00');floor.setDate(floor.getDate()-370);
    if(from<dateStrOf(floor))from=dateStrOf(floor);
    subDueDates(sub,from,today).forEach(function(dueStr){
      if(subPeriodPaid(sub,dueStr))return;
      var cur=sub.currency||'CNY';
      var amount=Math.round((+sub.amount||0)*100)/100;
      if(!(amount>0))return;
      var settleCurrency=cur,settleAmount=amount,rate=rateOf(cur);
      if(!acctHasCur(acct,cur)){
        settleCurrency=acct.currency;
        settleAmount=Math.round(amount*rate/rateOf(settleCurrency)*100)/100;
      }
      var tags=['订阅',sub.name].concat((sub.tags||[]).filter(function(t){
        return t!=='订阅'&&t!==sub.name;}));
      var t={id:uid('t'),origId:'',
        date:dueStr===today?nowStr():(dueStr+' 09:00'),
        type:'expense',amount:amount,currency:cur,rate:rate,
        settleCurrency:settleCurrency,settleAmount:settleAmount,
        toCurrency:cur,toAmount:amount,
        toSettleCurrency:settleCurrency,toSettleAmount:settleAmount,
        cat1:sub.cat1||'休闲娱乐',cat2:sub.cat2||'会员订阅',
        account:sub.account,toAccount:'',remark:sub.name,merchant:'',
        tags:tags,reimburse:'none',refundOf:'',noMatch:false,
        subId:sub.id,subPeriod:subPeriodKey(sub,dueStr),autoGenerated:true};
      S.txs.push(t);applyBalance(t,1);
      if(!sub.generatedPeriods)sub.generatedPeriods=[];
      sub.generatedPeriods.push(t.subPeriod);
      generated.push({sub:sub,tx:t,due:dueStr});
    });
  });
  if(generated.length)save();
  return generated;
}
function reminderIdNum(str){
  var h=0;for(var i=0;i<str.length;i++)h=((h<<5)-h+str.charCodeAt(i))|0;
  return 10000+Math.abs(h)%800000;
}
/* 把未来几期的到期提醒排进系统 AlarmManager（app 关着也能收到） */
function scheduleSubReminders(){
  if(!(window.Android&&Android.scheduleReminder))return;
  if(Android.cancelReminder){
    (S.scheduledReminderIds||[]).forEach(function(rid){
      try{Android.cancelReminder(rid);}catch(e){}
    });
  }
  var nextIds=[],seenIds={};
  function track(rid){if(!seenIds[rid]){seenIds[rid]=1;nextIds.push(rid);}}
  var today=todayStr();
  var horizon=new Date(today+'T00:00:00');horizon.setDate(horizon.getDate()+400);
  (S.subs||[]).forEach(function(sub){
    if(!sub.active)return;
    var dues=subDueDates(sub,today,dateStrOf(horizon)).slice(0,3);
    dues.forEach(function(dueStr){
      var rd=remindDaysOf(sub);
      var at=new Date(dueStr+'T09:00:00');at.setDate(at.getDate()-rd);
      if(at.getTime()>Date.now()){
        var rId=reminderIdNum(sub.id+'|'+subPeriodKey(sub,dueStr)+'|remind');
        Android.scheduleReminder(
          rId,
          '订阅即将扣款：'+sub.name,
          moneyText(sub.amount,sub.currency)+' 将于 '+dueStr+' 从「'+(sub.account||'')+'」扣款'+
            (sub.autoCharge?'，到期会自动记账':''),
          at.getTime());
        track(rId);
      }
      var dueAt=new Date(dueStr+'T09:00:00');
      if(dueAt.getTime()>Date.now()){
        var dId=reminderIdNum(sub.id+'|'+subPeriodKey(sub,dueStr)+'|due');
        Android.scheduleReminder(
          dId,
          '订阅今天扣款：'+sub.name,
          moneyText(sub.amount,sub.currency)+' 今天从「'+(sub.account||'')+'」扣款'+
            (sub.autoCharge?'，打开 app 后自动生成账目':''),
          dueAt.getTime());
        track(dId);
      }
    });
  });
  S.scheduledReminderIds=nextIds;
  save();
}
/* 打开 app 时检查临近到期，补发系统通知（每期只发一次） */
function checkSubRemindersOnOpen(){
  if(!(window.Android&&Android.notifyNow))return;
  (S.subs||[]).forEach(function(sub){
    if(!sub.active)return;
    var due=subNextDue(sub);
    if(due.days>remindDaysOf(sub)||due.days<0)return;
    var key=sub.id+'|'+subPeriodKey(sub,due.date)+'|open';
    if(S.notifiedKeys[key])return;
    S.notifiedKeys[key]=1;save();
    Android.notifyNow(reminderIdNum(key),
      '订阅即将扣款：'+sub.name,
      moneyText(sub.amount,sub.currency)+' 将于 '+due.date+' 从「'+(sub.account||'')+'」扣款'+
        (sub.autoCharge?'，到期会自动记账':''));
  });
}

function renderSubs(){
  var subs=(S.subs||[]).slice().sort(function(a,b){
    return subNextDue(a).days-subNextDue(b).days;});
  var active=subs.filter(function(x){return x.active;});
  var monthly=active.reduce(function(s,x){return s+subMonthlyCNY(x);},0);
  var periodName={month:'每月',year:'每年',week:'每周'};
  var cards=subs.map(function(x){
    var hist=subHistory(x);
    var total=hist.reduce(function(s,t){return s+netExpCNY(t);},0);
    var due=subNextDue(x);
    var when=x.period==='week'?('周'+'日一二三四五六'[x.day%7])
      :(x.period==='year'?((x.month||1)+'月'+x.day+'日'):('每月'+x.day+'日'));
    return '<div class="card"><div style="display:flex;align-items:center;gap:9px">'+
     '<span style="font-size:23px">🔁</span><b style="font-size:16.5px">'+esc(x.name)+'</b>'+
     (x.active?'':'<span class="badge">已停用</span>')+
     '<span style="margin-left:auto;text-align:right"><b>'+moneyText(x.amount,x.currency)+'</b>'+
     '<div class="small">'+periodName[x.period]+' · 月均 ¥'+fmt(subMonthlyCNY(x))+'</div></span></div>'+
     '<div class="small" style="margin-top:9px;line-height:1.65">'+
     '扣款：'+when+' · '+esc(x.account||'未指定账户')+' · '+esc(x.cat1)+(x.cat2?' · '+esc(x.cat2):'')+'<br>'+
     '历史扣款 '+hist.length+' 次 · 累计 ¥'+fmt(total)+
     (hist.length?' · 最近 '+hist[0].date.slice(0,10):'')+'<br>'+
     (x.active?('下次扣款'+(x.autoCharge?'（自动记账）':'')+'：<b style="color:'+(due.overdue?'#e0492f':'#b45309')+'">'+
       (due.overdue?'已到期 '+due.date:(due.days===0?'今天':due.days+' 天后 · '+due.date))+'</b>'):'')+
     '</div>'+
     '<div style="display:flex;gap:9px;margin-top:12px">'+
     (x.active&&!x.autoCharge?'<button class="btn sm" style="flex:1" data-id="'+esc(x.id)+'" onclick="subQuickRecord(this.dataset.id)">一键记账</button>':'')+
     '<button class="btn sm ghost" style="flex:1" data-id="'+esc(x.id)+'" onclick="openSubHistory(this.dataset.id)">扣款记录</button>'+
     '<button class="btn sm ghost" style="flex:1" data-id="'+esc(x.id)+'" onclick="openSubForm(this.dataset.id)">编辑</button></div></div>';
  }).join('');
  $('app').innerHTML=
   backBar('订阅管理','AI 会员、Spotify 等每月订阅一目了然','assets')+
   '<div class="card"><div class="small">每月订阅总支出（折算人民币）</div>'+
   '<div style="font-size:23px;font-weight:800;margin:2px 0">¥'+fmt(monthly)+'</div>'+
   '<div class="small">'+active.length+' 个启用中 · 共 '+subs.length+' 个订阅 · 到期自动生成账目并提前 '+(S.settings.subRemindDays||3)+' 天系统提醒（每个订阅可单独设置）</div></div>'+
   (cards||'<div class="card"><div class="empty">还没有订阅<br>添加 AI 会员、Spotify 等，指定账户和每月扣款日</div></div>')+
   '<button class="btn" onclick="openSubForm(null)">＋ 新增订阅</button>';
}
function addCandidateSub(i){
  var g=(window._subCands||[])[i];if(!g)return;
  openSubForm(null,{name:g.name,amount:g.last.amount,currency:g.last.currency||'CNY',
    account:g.last.account,cat1:g.last.cat1,cat2:g.last.cat2,
    day:+g.last.date.slice(8,10),tagHistory:true});
}
function openSubHistory(id){
  var sub=(S.subs||[]).filter(function(x){return x.id===id;})[0];if(!sub)return;
  var hist=subHistory(sub);
  var total=hist.reduce(function(s,t){return s+netExpCNY(t);},0);
  openSheet('<div class="sheet-title">🔁 '+esc(sub.name)+' 扣款记录<button onclick="closeSheet()">✕</button></div>'+
   '<div class="small" style="margin-bottom:10px">共 '+hist.length+' 次 · 累计 ¥'+fmt(total)+' CNY（带「订阅」标签的账目）</div>'+
   (hist.length?groupedTxHtml(hist,100):'<div class="empty">还没有扣款记录<br>一键记账后会自动打上订阅标签</div>'));
}
function subQuickRecord(id){
  var sub=(S.subs||[]).filter(function(x){return x.id===id;})[0];if(!sub)return;
  confirmDialog('订阅扣款记账',
    sub.name+' '+moneyText(sub.amount,sub.currency)+'，从「'+(sub.account||'未指定账户')+'」扣款并记一笔支出？',
    '确认记账',false,function(){
      var dueDate=subNextDue(sub).date;
      var cur=sub.currency||'CNY',amount=Math.round((+sub.amount||0)*100)/100;
      resolveSettle(sub.account,cur,amount,'扣款',function(st){
        var tags=['订阅',sub.name].concat((sub.tags||[]).filter(function(t){
          return t!=='订阅'&&t!==sub.name;}));
        var t={id:uid('t'),origId:'',date:nowStr(),type:'expense',amount:amount,
          currency:cur,rate:st.rate||rateOf(cur),
          settleCurrency:st.settleCurrency,settleAmount:st.settleAmount,
          toCurrency:cur,toAmount:amount,toSettleCurrency:st.settleCurrency,toSettleAmount:st.settleAmount,
          cat1:sub.cat1||'休闲娱乐',cat2:sub.cat2||'会员订阅',
          account:sub.account,toAccount:'',remark:sub.name,merchant:'',
          tags:tags,reimburse:'none',refundOf:'',noMatch:false,
          subId:sub.id,subPeriod:subPeriodKey(sub,dueDate)};
        S.txs.push(t);applyBalance(t,1);
        if(!sub.generatedPeriods)sub.generatedPeriods=[];
        if(sub.generatedPeriods.indexOf(t.subPeriod)<0)sub.generatedPeriods.push(t.subPeriod);
        save();render();toast('已记账：'+sub.name);
      });
    });
}
var subForm=null;
function openSubForm(id,prefill){
  var x=id?(S.subs||[]).filter(function(v){return v.id===id;})[0]:null;
  subForm=x?JSON.parse(JSON.stringify(x)):Object.assign(
    {id:'',name:'',amount:'',currency:'CNY',period:'month',day:1,month:1,
     account:(S.accounts.filter(function(a){return !a.archived&&!a.hidden;})[0]||{}).name||'',
     cat1:'休闲娱乐',cat2:'会员订阅',tags:[],remark:'',active:true,autoCharge:true,remindDays:null,generatedPeriods:[],autoSince:todayStr()},prefill||{});
  drawSubForm(!!x);
}
function drawSubForm(isEdit){
  var f=subForm;
  var periodName={month:'每月',year:'每年',week:'每周'};
  var dayRow='';
  if(f.period==='month')
    dayRow='<div class="ios-row"><span class="k">每月扣款日</span><input id="sb-day" type="number" inputmode="numeric" min="1" max="31" value="'+f.day+'"><span class="small">日</span></div>';
  else if(f.period==='year')
    dayRow='<div class="ios-row"><span class="k">每年扣款</span><input id="sb-month" type="number" inputmode="numeric" min="1" max="12" value="'+(f.month||1)+'"><span class="small">月</span>'+
     '<input id="sb-day" type="number" inputmode="numeric" min="1" max="31" value="'+f.day+'"><span class="small">日</span></div>';
  else
    dayRow='<div class="ios-row" onclick="syncSubForm();pickOption(\'每周扣款日\',[0,1,2,3,4,5,6].map(function(d){return{v:d,label:\'周\'+\'日一二三四五六\'[d]};}),subForm.day,function(v){subForm.day=v;drawSubForm('+(isEdit?'true':'false')+');})"><span class="k">每周扣款日</span><span class="v">周'+'日一二三四五六'[f.day%7]+'</span><span class="chev">›</span></div>';
  openSheet('<div class="sheet-title">'+(isEdit?'编辑订阅':'新增订阅')+'<button onclick="closeSheet()">✕</button></div>'+
   '<div class="seg">'+['month','year','week'].map(function(p){
     return '<button class="'+(f.period===p?'on':'')+'" onclick="syncSubForm();subForm.period=\''+p+'\';if(subForm.period===\'week\')subForm.day=subForm.day%7;else if(subForm.day<1)subForm.day=1;drawSubForm('+(isEdit?'true':'false')+')">'+periodName[p]+'</button>';
   }).join('')+'</div>'+
   '<div class="ios-list">'+
   '<div class="ios-row"><span class="k">订阅名称</span><input id="sb-name" value="'+esc(f.name)+'" placeholder="如：Spotify / AI 会员"></div>'+
   '<div class="ios-row"><span class="k">金额</span><input id="sb-amount" type="number" step="0.01" inputmode="decimal" value="'+f.amount+'" placeholder="0.00"></div>'+
   '<div class="ios-row" onclick="syncSubForm();pickOption(\'选择币种\',CURRENCIES.map(function(c){return{v:c,label:c+\' · \'+CUR_NAME[c],sub:c===\'CNY\'?\'\':\'1 \'+c+\' = ¥\'+rateOf(c)};}),subForm.currency,function(v){subForm.currency=v;drawSubForm('+(isEdit?'true':'false')+');})"><span class="k">币种</span><span class="v">'+esc(f.currency)+' · '+esc(CUR_NAME[f.currency]||'')+'</span><span class="chev">›</span></div>'+
   dayRow+
   '<div class="ios-row" onclick="syncSubForm();pickAccount(\'扣款账户\',subForm.account,function(v){subForm.account=v;drawSubForm('+(isEdit?'true':'false')+');})"><span class="k">扣款账户</span><span class="v">'+esc(f.account||'请选择')+'</span><span class="chev">›</span></div>'+
   '<div class="ios-row" onclick="syncSubForm();pickOption(\'选择分类\',Object.keys(expCats()).map(function(c){return{v:c,label:c,icon:catIcon(c)};}),subForm.cat1,function(v){subForm.cat1=v;subForm.cat2=(expCats()[v]||[])[0]||\'\';drawSubForm('+(isEdit?'true':'false')+');})"><span class="k">分类</span><span class="v">'+esc(f.cat1)+(f.cat2?' · '+esc(f.cat2):'')+'</span><span class="chev">›</span></div>'+
   '<div class="ios-row"><span class="k">备注</span><input id="sb-remark" value="'+esc(f.remark||'')+'" placeholder="可选"></div>'+
   '<div class="ios-row"><span class="k">启用</span>'+switchHtml(f.active,"syncSubForm();subForm.active=!subForm.active;drawSubForm("+(isEdit?'true':'false')+")")+'</div>'+
   '<div class="ios-row"><span class="k">到期自动扣费记账</span>'+switchHtml(f.autoCharge!==false,"syncSubForm();subForm.autoCharge=!(subForm.autoCharge!==false);drawSubForm("+(isEdit?'true':'false')+")")+'</div>'+
   '<div class="ios-row"><span class="k">到期前提醒</span><input id="sb-remind" type="number" inputmode="numeric" min="0" max="30" value="'+(f.remindDays===null||f.remindDays===undefined?'':f.remindDays)+'" placeholder="默认 '+(S.settings.subRemindDays||3)+'"><span class="small">天发系统通知</span></div>'+
   '</div>'+
   '<div class="small" style="margin-bottom:12px">开启自动扣费后，到期打开 app 会自动生成支出账目（关着 app 期间到期的会补生成，不会重复）；到期前按设定天数发系统提醒。保存后备注包含订阅名的历史账目会自动打上「订阅」标签。</div>'+
   '<button class="btn" onclick="saveSubForm()">保存订阅</button>'+
   (isEdit?'<div style="height:10px"></div><button class="btn danger" onclick="deleteSub()">删除订阅</button>':''));
}
function syncSubForm(){
  if($('sb-name'))subForm.name=$('sb-name').value.trim();
  if($('sb-amount'))subForm.amount=$('sb-amount').value;
  if($('sb-day'))subForm.day=Math.max(1,Math.min(31,parseInt($('sb-day').value)||1));
  if($('sb-month'))subForm.month=Math.max(1,Math.min(12,parseInt($('sb-month').value)||1));
  if($('sb-remark'))subForm.remark=$('sb-remark').value.trim();
  if($('sb-remind')){
    var rv=$('sb-remind').value.trim();
    subForm.remindDays=rv===''?null:Math.max(0,Math.min(30,parseInt(rv)||0));
  }
}
function saveSubForm(){
  syncSubForm();
  if(!subForm.name){toast('请填写订阅名称');return;}
  subForm.amount=Math.round((parseFloat(subForm.amount)||0)*100)/100;
  if(!(subForm.amount>0)){toast('请填写订阅金额');return;}
  if(!subForm.account){toast('请选择扣款账户');return;}
  var isNew=!subForm.id,oldName='';
  if(subForm.id){
    var x=S.subs.filter(function(v){return v.id===subForm.id;})[0];
    if(!x){toast('订阅不存在');return;}
    oldName=x.name;
    for(var k in subForm)x[k]=subForm[k];
  }else{
    subForm.id=uid('sub');
    S.subs.push(JSON.parse(JSON.stringify(subForm)));
  }
  /* 历史账目打订阅标签（仅新建或改名时执行，避免短名/通用名误标） */
  var tagged=0;
  if(isNew||oldName!==subForm.name){
    var nameL=String(subForm.name||'').trim().toLowerCase();
    var allowSubstr=nameL.length>=3&&!SUB_GENERIC_NAMES[nameL];
    S.txs.forEach(function(t){
      if(t.type!=='expense')return;
      if(t.subId&&t.subId!==subForm.id)return;
      var remarkL=String(t.remark||'').trim().toLowerCase();
      var merchantL=String(t.merchant||'').trim().toLowerCase();
      var hit=(remarkL===nameL||merchantL===nameL||
        (allowSubstr&&(remarkL.indexOf(nameL)>=0||merchantL.indexOf(nameL)>=0)));
      if(!hit)return;
      if(!t.tags)t.tags=[];
      if(t.tags.indexOf('订阅')<0){t.tags.push('订阅');tagged++;}
      if(t.tags.indexOf(subForm.name)<0)t.tags.push(subForm.name);
    });
  }
  save();
  var gen=processSubscriptions();
  scheduleSubReminders();
  closeSheet();render();
  toast('订阅已保存'+(tagged?'，'+tagged+' 笔历史账目已打订阅标签':'')+(gen.length?'，已自动生成 '+gen.length+' 笔到期账目':''));
}
function deleteSub(){
  confirmDialog('删除订阅','确定删除这个订阅？已打标签的历史账单会保留。','删除',true,function(){
    S.subs=S.subs.filter(function(x){return x.id!==subForm.id;});
    save();scheduleSubReminders();closeSheet();render();toast('订阅已删除');
  });
}

/* ---------- mine ---------- */
function renderMine(){
  var items=[
   ['🗂️','分类管理','openCats()'],['👛','账户管理',"go('acctManage')"],
   ['🎯','目标管理',"go('goals')"],['🎯','预算管理','openBudget()'],
   ['🤝','借入借出',"go('loans')"],['🧾','报销管理',"go('reimburse')"],
   ['📈','投资管理',"go('invest')"],['🏦','定期存款',"go('deposits')"],
   ['🔁','订阅管理',"go('subs')"],['📊','统计报表',"go('stats')"],
   ['🏷️','标签统计',"S.settings.statTab='tags';save();go('stats')"],['💱','实时汇率',"go('fx')"],
   ['🧾','全部账单',"openList({},'全部账单')"],['⚙️','设置','openSettings()']
  ];
  $('app').innerHTML=
   '<div class="topbar"><div><div class="title">我的</div><div class="sub">已记录 '+S.txs.length+' 笔 · '+S.accounts.length+' 个账户 · '+S.goals.length+' 个目标</div></div></div>'+
   '<div class="card"><h3>常用功能</h3><div class="grid">'+
   items.map(function(i){return '<button onclick="'+i[2]+'"><span class="gi">'+i[0]+'</span>'+i[1]+'</button>';}).join('')+'</div></div>'+
   '<div class="card"><h3>🗄️ 数据管理</h3>'+
   '<div class="acct" onclick="go(\'dataManage\')"><div>数据管理</div><div class="bal small">导入 / 导出 / 备份 ›</div></div></div>'+
   '<div class="small" style="text-align:center">账房先生 1.3.2-demo · 数据只存在这台手机上</div>';
}
/* 数据管理子页面：导入 / 导出 / 备份恢复 */
function renderDataManage(){
  $('app').innerHTML=
   backBar('数据管理','导入、导出与备份恢复','mine')+
   '<div class="card"><h3>📊 数据概览</h3><div class="ios-list" style="margin:0">'+
   '<div class="ios-row"><span class="k">账单总数</span><span class="v">'+S.txs.length+' 笔</span></div>'+
   '<div class="ios-row"><span class="k">账户总数</span><span class="v">'+S.accounts.length+' 个</span></div>'+
   '<div class="ios-row"><span class="k">目标 / 投资 / 定期 / 订阅</span><span class="v">'+S.goals.length+' / '+S.investments.length+' / '+S.deposits.length+' / '+(S.subs||[]).length+'</span></div>'+
   '<div class="ios-row"><span class="k">汇率</span><span class="v small">'+fxUpdatedLabel()+'</span></div>'+
   '<div class="ios-row"><span class="k">数据存储</span><span class="v small">本机 localStorage，卸载会清空</span></div></div></div>'+
   '<div class="card"><h3>📥 导入账单</h3>'+
   '<div class="small" style="margin-bottom:11px">支持本 app 导出的 JSON 完整备份（覆盖恢复）和 CSV 账单明细（增量导入，重复自动跳过）。</div>'+
   '<button class="btn" onclick="importBills()">导入账单（JSON / CSV）</button></div>'+
   '<div class="card"><h3>📤 导出账单</h3>'+
   '<div class="small" style="margin-bottom:11px">JSON 含账户、分类、订阅、目标等全部数据，可完整恢复（不含 AI API Key）；CSV 可用 Excel 打开。文件保存到手机「下载」目录。</div>'+
   '<button class="btn" onclick="exportJSON()">导出 JSON（完整备份）</button><div style="height:9px"></div>'+
   '<button class="btn ghost" onclick="exportCSV()">导出 CSV（账单明细）</button></div>'+
   '<div class="card"><h3>⚠️ 危险操作</h3>'+
   '<button class="btn danger" onclick="restoreSeed()">恢复种子数据（清空当前修改）</button></div>';
}
function openBudget(){
  var m=curMonth(),cats=expCats();
  var spent={};
  S.txs.forEach(function(t){if(monthOf(t.date)!==m)return;
    if(t.type==='expense')spent[t.cat1]=(spent[t.cat1]||0)+netExpCNY(t);});
  openSheet('<div class="sheet-title">🎯 本月预算<button onclick="closeSheet()">✕</button></div>'+
   Object.keys(cats).map(function(c){
     var b=S.budgets[c]||'',sp=Math.max(0,spent[c]||0);
     var pct=b?Math.min(100,sp/b*100):0;
     return '<div class="field"><label>'+esc(catIcon(c)||'')+' '+esc(c)+' · 已花 '+fmt(sp)+(b?' / '+fmt(b):'')+'</label>'+
      (b?'<div class="progress"><i style="width:'+pct+'%;'+(sp>b?'background:#e0492f':'')+'"></i></div>':'')+
      '<input class="bud-input" type="number" inputmode="decimal" data-cat="'+esc(c)+'" value="'+esc(b)+'" placeholder="月预算（元），留空为不限"></div>';}).join('')+
   '<button class="btn" onclick="saveBudget()">保存预算</button>');
}
function saveBudget(){
  S.budgets={};
  var inputs=document.querySelectorAll('.bud-input');
  for(var i=0;i<inputs.length;i++){
    var c=inputs[i].dataset.cat,v=parseFloat(inputs[i].value);
    if(c&&v>0)S.budgets[c]=v;
  }
  save();closeSheet();toast('预算已保存');
}
var catMgr={type:'expense',expanded:''};
var CAT_ICON_CHOICES=['🏠','🍜','🚇','🛍️','💊','🎮','💝','📚','🐱','🏦','📦','💼','🎁','🧑‍💻','📈','🧧','👨‍👩‍👦','♻️','💰','🚗','✈️','🎓','💍','📱','💻','🏖️','🎯','🐷','🍰','☕','🎵','⚽','👶','🌿'];
function catUsage(type,name,sub){
  var n=0;
  S.txs.forEach(function(t){
    if(type==='income'?t.type!=='income':t.type!=='expense')return;
    if(t.cat1!==name)return;
    if(sub!==undefined&&t.cat2!==sub)return;
    n++;
  });
  return n;
}
var SUB_ICON={'正餐':'🍜','外卖':'🛵','咖啡茶饮':'☕','零食':'🍪','生鲜食材':'🥬','房租':'🏠','水电燃气':'💡','物业宽带':'📶','家居维修':'🔧','家具家电':'🛋️','住宿酒店':'🏨','公共交通':'🚇','打车':'🚕','火车飞机':'✈️','共享出行':'🚲','停车过路':'🅿️','车辆费用':'🚗','服饰鞋包':'👗','数码电子':'📱','日用百货':'🧺','美妆个护':'💄','运动户外':'🏃','门诊检查':'🏥','药品':'💊','保健':'🌿','会员订阅':'🔁','游戏':'🎮','影音演出':'🎬','健身运动':'🏋️','礼物':'🎁','礼金红包':'🧧','请客聚餐':'🍻','伴侣':'💝','孝敬父母':'👨‍👩‍👦','学费课程':'🎓','书籍资料':'📚','软件工具':'💻','食品':'🍗','用品':'🧸','医疗':'🩺','手续费利息':'🏦','保险':'🛡️','税费':'🧾'};
function subIcon(c,sub){return SUB_ICON[sub]||c.icon||'🧾';}
function catMenu(i){
  var list=catMgrList(),c=list[i];
  pickOption(c.name,[
    {v:'edit',label:'编辑分类',icon:'✏️'},
    {v:'addsub',label:'新增二级分类',icon:'＋'},
    {v:'up',label:'上移',icon:'↑'},
    {v:'down',label:'下移',icon:'↓'},
    {v:'del',label:'删除分类',icon:'🗑️',sub:'账单会移到「其他」'}
  ],null,function(v){
    if(v==='edit')openCatEdit(catMgr.type,i,-1);
    else if(v==='addsub')openCatEdit(catMgr.type,i,-2);
    else if(v==='up')moveCat1(i,-1);
    else if(v==='down')moveCat1(i,1);
    else if(v==='del')deleteCat1(i);
  });
}
function subMenu(i,j){
  var c=catMgrList()[i],sub=c.subs[j];
  pickOption(c.name+' · '+sub,[
    {v:'edit',label:'编辑二级分类',icon:'✏️'},
    {v:'up',label:'上移',icon:'↑'},
    {v:'down',label:'下移',icon:'↓'},
    {v:'del',label:'删除二级分类',icon:'🗑️'}
  ],null,function(v){
    if(v==='edit')openCatEdit(catMgr.type,i,j);
    else if(v==='up')moveCatSub(i,j,-1);
    else if(v==='down')moveCatSub(i,j,1);
    else if(v==='del')deleteCatSub(i,j);
  });
}
function openCats(){
  var type=catMgr.type;
  var list=type==='income'?S.cats.inc:S.cats.exp;
  var cards=list.map(function(c,i){
    var expanded=catMgr.expanded===c.name;
    var subGrid='';
    if(expanded){
      subGrid='<div class="catmgr-subs">'+c.subs.map(function(sub,j){
        return '<button class="catmgr-sub" onclick="subMenu('+i+','+j+')">'+
         '<span class="cat-ic '+iconStyleClass()+'">'+esc(subIcon(c,sub))+'</span>'+
         '<span class="catmgr-sub-name">'+esc(sub)+'</span></button>';
      }).join('')+
      '<button class="catmgr-sub" onclick="openCatEdit(\''+type+'\','+i+',-2)">'+
       '<span class="catmgr-add">＋</span><span class="catmgr-sub-name">添加</span></button></div>';
    }
    return '<div class="catmgr-card">'+
     '<div class="catmgr-head" data-name="'+esc(c.name)+'" onclick="toggleCatMgr(this.dataset.name)">'+
     '<span class="catmgr-arrow">'+(expanded?'▾':'▸')+'</span>'+
     '<span class="cat-ic '+iconStyleClass()+'" style="background:'+safeColor(CAT_BG[c.name],'rgba(255,231,170,.55)')+'">'+esc(c.icon)+'</span>'+
     '<b>'+esc(c.name)+'</b>'+
     '<span class="small" style="margin-left:auto">'+c.subs.length+'</span>'+
     '<button class="catmgr-dots" onclick="event.stopPropagation();catMenu('+i+')" aria-label="分类菜单">⋮</button></div>'+
     subGrid+'</div>';
  }).join('');
  openSheet('<div class="sheet-title">🗂️ 分类管理<button onclick="closeSheet()">✕</button></div>'+
   '<div class="seg"><button class="'+(type==='expense'?'on':'')+'" onclick="catMgr.type=\'expense\';catMgr.expanded=\'\';openCats()">支出</button>'+
   '<button class="'+(type==='income'?'on':'')+'" onclick="catMgr.type=\'income\';catMgr.expanded=\'\';openCats()">收入</button></div>'+
   '<div class="ios-list"><div class="ios-row"><span class="k">按使用频率自动排序</span>'+
   '<span class="small">常用分类在记一笔里靠前</span>'+
   switchHtml(!!S.settings.autoSortCats,"S.settings.autoSortCats=!S.settings.autoSortCats;save();openCats()")+'</div></div>'+
   cards+
   '<div class="small" style="margin:2px 0 11px">按消费目的分类；旅行是标签，不是分类。改名会自动更新已有账单，删除分类时账单会移到「其他」。点一级分类展开二级，点二级或 ⋮ 可编辑/排序/删除。</div>'+
   '<button class="btn" onclick="openCatEdit(\''+type+'\',-1,-1)">＋ 新增一级分类</button>');
}
function toggleCatMgr(name){catMgr.expanded=(catMgr.expanded===name?'':name);openCats();}
function catMgrList(){return catMgr.type==='income'?S.cats.inc:S.cats.exp;}
function moveCat1(i,dir){
  var list=catMgrList(),j=i+dir;
  if(j<0||j>=list.length)return;
  var t=list[i];list[i]=list[j];list[j]=t;
  save();openCats();
}
function moveCatSub(i,j,dir){
  var subs=catMgrList()[i].subs,k=j+dir;
  if(k<0||k>=subs.length)return;
  var t=subs[j];subs[j]=subs[k];subs[k]=t;
  save();openCats();
}
var catEdit=null;
function openCatEdit(type,index,subIndex){
  var list=type==='income'?S.cats.inc:S.cats.exp;
  catEdit={type:type,index:index,subIndex:subIndex,
    name:subIndex>=0?list[index].subs[subIndex]:(index>=0&&subIndex===-1?list[index].name:''),
    icon:index>=0?list[index].icon:'📦'};
  drawCatEdit();
}
function pickCatEditIcon(ic){
  if(!catEdit)return;
  if($('ce-name'))catEdit.name=$('ce-name').value;
  catEdit.icon=ic;
  drawCatEdit();
}
function drawCatEdit(){
  if(!catEdit)return;
  var subIndex=catEdit.subIndex,index=catEdit.index;
  var title=subIndex===-2?'新增二级分类':(subIndex>=0?'编辑二级分类':(index>=0?'编辑一级分类':'新增一级分类'));
  openSheet('<div class="sheet-title">'+title+'<button onclick="openCats()">✕</button></div>'+
   (subIndex===-1?'<div class="field"><label>图标</label><div class="icon-pick">'+
     CAT_ICON_CHOICES.map(function(ic){
       return '<button class="'+(catEdit.icon===ic?'on':'')+'" data-ic="'+esc(ic)+'" onclick="pickCatEditIcon(this.dataset.ic)">'+esc(ic)+'</button>';
     }).join('')+'</div></div>':'')+
   '<div class="ios-list"><div class="ios-row"><span class="k">分类名称</span>'+
   '<input id="ce-name" value="'+esc(catEdit.name)+'" placeholder="如：咖啡豆"></div></div>'+
   '<button class="btn" onclick="saveCatEdit()">保存分类</button>');
}
function saveCatEdit(){
  var name=$('ce-name').value.trim();
  if(!name){toast('请填写分类名');return;}
  var list=catEdit.type==='income'?S.cats.inc:S.cats.exp;
  var txType=catEdit.type==='income'?'income':'expense';
  if(catEdit.subIndex===-2||catEdit.subIndex>=0){
    var parent=list[catEdit.index];
    if(parent.subs.indexOf(name)>=0&&parent.subs[catEdit.subIndex]!==name){
      toast('已有同名二级分类');return;}
    if(catEdit.subIndex===-2){parent.subs.push(name);}
    else{
      var oldSub=parent.subs[catEdit.subIndex];
      parent.subs[catEdit.subIndex]=name;
      if(oldSub!==name){
        S.txs.forEach(function(t){
          if((t.type===txType||(txType==='expense'&&t.type==='refund'))&&t.cat1===parent.name&&t.cat2===oldSub)t.cat2=name;});
        Object.keys(S.rules).forEach(function(k){
          if(S.rules[k][0]===parent.name&&S.rules[k][1]===oldSub)S.rules[k][1]=name;});
        if(txType==='expense')(S.subs||[]).forEach(function(x){
          if(x.cat1===parent.name&&x.cat2===oldSub)x.cat2=name;});
      }
    }
    catMgr.expanded=parent.name;
  }else if(catEdit.index>=0){
    var cat=list[catEdit.index],oldName=cat.name;
    if(list.some(function(c){return c!==cat&&c.name===name;})){toast('已有同名一级分类');return;}
    cat.name=name;cat.icon=catEdit.icon;
    if(oldName!==name){
      S.txs.forEach(function(t){if(t.cat1===oldName&&(t.type===txType||(txType==='expense'&&t.type==='refund')))t.cat1=name;});
      if(txType==='expense'&&S.budgets[oldName]!==undefined){S.budgets[name]=S.budgets[oldName];delete S.budgets[oldName];}
      Object.keys(S.rules).forEach(function(k){
        if(S.rules[k][0]===oldName)S.rules[k][0]=name;});
      if(txType==='expense')(S.subs||[]).forEach(function(x){if(x.cat1===oldName)x.cat1=name;});
      if(catMgr.expanded===oldName)catMgr.expanded=name;
    }
  }else{
    if(list.some(function(c){return c.name===name;})){toast('已有同名一级分类');return;}
    list.push({name:name,icon:catEdit.icon,subs:[]});
  }
  save();openCats();toast('分类已保存');
}
function deleteCat1(i){
  var list=catMgrList(),cat=list[i];
  var fallback=catMgr.type==='income'?'其他收入':'其他支出';
  if(cat.name===fallback){toast('「'+fallback+'」是默认分类，不能删除');return;}
  var n=catUsage(catMgr.type,cat.name);
  confirmDialog('删除一级分类',
    '确定删除「'+cat.name+'」？'+(n?n+' 笔账单会移到「'+fallback+'」。':''),
    '删除',true,function(){
      var txType=catMgr.type==='income'?'income':'expense';
      S.txs.forEach(function(t){
        if(t.cat1===cat.name&&(t.type===txType||(txType==='expense'&&t.type==='refund'))){t.cat1=fallback;t.cat2='';}});
      if(txType==='expense')delete S.budgets[cat.name];
      Object.keys(S.rules).forEach(function(k){
        if(S.rules[k][0]===cat.name)delete S.rules[k];});
      if(txType==='expense')(S.subs||[]).forEach(function(x){if(x.cat1===cat.name){x.cat1=fallback;x.cat2='';}});
      list.splice(i,1);
      save();openCats();toast('分类已删除');
    });
}
function deleteCatSub(i,j){
  var cat=catMgrList()[i],sub=cat.subs[j];
  var n=catUsage(catMgr.type,cat.name,sub);
  confirmDialog('删除二级分类',
    '确定删除「'+cat.name+' · '+sub+'」？'+(n?n+' 笔账单会保留一级分类、清空二级。':''),
    '删除',true,function(){
      var txType=catMgr.type==='income'?'income':'expense';
      S.txs.forEach(function(t){
        if((t.type===txType||(txType==='expense'&&t.type==='refund'))&&t.cat1===cat.name&&t.cat2===sub)t.cat2='';});
      Object.keys(S.rules).forEach(function(k){
        if(S.rules[k][0]===cat.name&&S.rules[k][1]===sub)S.rules[k][1]='';});
      if(txType==='expense')(S.subs||[]).forEach(function(x){
        if(x.cat1===cat.name&&x.cat2===sub)x.cat2='';});
      cat.subs.splice(j,1);
      save();openCats();toast('二级分类已删除');
    });
}
function openSettings(){
  var st=S.settings;
  var ai=st.ai||{};
  var notifyState=(window.Android&&Android.hasNotifyPermission)
    ?(Android.hasNotifyPermission()?'已开启':'未开启，点此开启'):'系统通知';
  openSheet('<div class="sheet-title">⚙️ 设置<button onclick="closeSheet()">✕</button></div>'+
   '<div class="field"><label>主题</label><div class="seg" style="margin:0">'+
   [['warm','暖阳'],['fresh','清新'],['simple','简约']].map(function(t){
     return '<button class="'+((st.theme||'warm')===t[0]?'on':'')+'" onclick="S.settings.theme=\''+t[0]+'\';save();render();openSettings()">'+t[1]+'</button>';
   }).join('')+'</div></div>'+
   '<h3 style="margin:2px 0 9px;font-size:15px">🔔 提醒</h3>'+
   '<div class="ios-list">'+
   '<div class="ios-row"><span class="k">订阅到期前提醒</span>'+
   '<input id="set-remind" type="number" inputmode="numeric" min="0" max="30" value="'+(st.subRemindDays===undefined?3:st.subRemindDays)+'" onchange="S.settings.subRemindDays=Math.max(0,Math.min(30,parseInt(this.value)||0));save();scheduleSubReminders();toast(\'提醒天数已保存\')">'+
   '<span class="small">天发系统通知</span></div>'+
   '<div class="ios-row" onclick="requestNotify()"><span class="k">系统通知权限</span><span class="v small">'+notifyState+'</span><span class="chev">›</span></div>'+
   '</div>'+
   '<h3 style="margin:2px 0 9px;font-size:15px">✨ AI 助手</h3>'+
   '<div class="ios-list">'+
   '<div class="ios-row" onclick="openAiSettings()"><span class="k">AI 接口配置</span>'+
   '<span class="v small">'+(ai.key?('已配置 · '+esc(ai.model||'')):'未配置，点此填 API Key')+'</span><span class="chev">›</span></div>'+
   '</div>'+
   '<h3 style="margin:2px 0 9px;font-size:15px">🎨 个性化</h3>'+
   '<div class="ios-list">'+
   '<div class="ios-row" onclick="openChartPalette()"><span class="k">图表配色</span><span class="v small">'+chartPalette().name+'</span><span class="chev">›</span></div>'+
   '<div class="ios-row" onclick="openKeyboardSettings()"><span class="k">键盘样式</span><span class="v small">'+({default:'默认',borderless:'无界',grid:'方格',round:'圆角',neu:'拟物',outline:'描边'}[kbSettings().style]||'默认')+'</span><span class="chev">›</span></div>'+
   '<div class="ios-row" onclick="openIconStyle()"><span class="k">图标样式</span><span class="v small">'+fabActionLabel(ICON_STYLES,st.iconStyle||'hand')+' · '+fabActionLabel(ICON_DECORS,st.iconDecor||'default')+'</span><span class="chev">›</span></div>'+
   '<div class="ios-row" onclick="pickFabAction(false)"><span class="k">主按钮动作</span><span class="v small">'+fabActionLabel(FAB_ACTIONS,st.fabAction||'classic')+'</span><span class="chev">›</span></div>'+
   '<div class="ios-row" onclick="pickFabAction(true)"><span class="k">长按主按钮动作</span><span class="v small">'+fabActionLabel(FAB_LONG_ACTIONS,st.fabLongAction||'switch')+'</span><span class="chev">›</span></div>'+
   '</div>'+
   '<h3 style="margin:2px 0 9px;font-size:15px">🧾 记账</h3>'+
   '<div class="ios-list">'+
   '<div class="ios-row"><span class="k">分类按使用频率自动排序</span>'+
   switchHtml(!!st.autoSortCats,"S.settings.autoSortCats=!S.settings.autoSortCats;save();openSettings()")+'</div>'+
   '<div class="ios-row" onclick="openCats()"><span class="k">分类管理</span><span class="chev">›</span></div>'+
   '</div>'+
   '<div class="small" style="text-align:center;margin-top:4px">账房先生 1.3.2-demo<br>导入 / 导出账单在「我的 → 数据管理」</div>');
}
function requestNotify(){
  if(window.Android&&Android.requestNotifyPermission){
    Android.requestNotifyPermission();
    toast('已请求通知权限，请在系统弹窗中允许');
    setTimeout(openSettings,1200);
  }else toast('当前环境不支持系统通知');
}
/* AI 接口配置：用户自备 OpenAI 兼容 API */
function openAiSettings(){
  var ai=S.settings.ai||{};
  openSheet('<div class="sheet-title">✨ AI 接口配置<button onclick="openSettings()">✕</button></div>'+
   '<div class="small" style="margin-bottom:12px">填你自己的 OpenAI 兼容接口（OpenAI / DeepSeek / 通义 / Kimi / 本地服务等）。Key 只存在这台手机上，导出备份时不会带出。不填也能用本地识别和本地账单汇总。</div>'+
   '<div class="field"><label>Base URL</label><input id="ai-base" value="'+esc(ai.baseUrl||'https://api.openai.com/v1')+'" placeholder="https://api.openai.com/v1"></div>'+
   '<div class="field"><label>API Key</label><input id="ai-key" type="password" value="'+esc(ai.key||'')+'" placeholder="sk-..."></div>'+
   '<div class="field"><label>模型名</label><input id="ai-model" value="'+esc(ai.model||'gpt-4o-mini')+'" placeholder="gpt-4o-mini"></div>'+
   '<div id="ai-test-result" class="small" style="margin-bottom:11px"></div>'+
   '<button class="btn ghost" onclick="testAiConnection()">测试连接</button><div style="height:9px"></div>'+
   '<button class="btn" onclick="saveAiSettings()">保存 AI 配置</button>');
}
function readAiForm(){
  return {
    baseUrl:($('ai-base').value.trim()||'https://api.openai.com/v1').replace(/\/+$/,''),
    key:$('ai-key').value.trim(),
    model:$('ai-model').value.trim()||'gpt-4o-mini'
  };
}
function saveAiSettings(){
  S.settings.ai=readAiForm();
  save();toast(S.settings.ai.key?'AI 配置已保存':'AI 配置已保存（未填 Key，将使用本地功能）');
  openSettings();
}
function testAiConnection(){
  var cfg=readAiForm();
  var el=$('ai-test-result');
  if(!cfg.key){el.textContent='请先填写 API Key 再测试。';return;}
  el.textContent='正在测试连接…';
  aiChatWith(cfg,[{role:'user',content:'回复两个字：你好'}],function(err,text){
    el.textContent=err?('连接失败：'+err):('连接成功，模型回复：'+String(text).slice(0,60));
  });
}
function restoreSeed(){
  confirmDialog('恢复种子数据','恢复到首次导入的历史数据？当前修改会被清空。','恢复',true,function(){
    loadCorruptRaw=null;loadErrorMsg='';S=seedState();save();closeSheet();go('home');toast('已恢复种子数据');
  });
}

/* ---------- add / edit tx ---------- */
var form={},formExpr='',formManualCat=false,formRec=null;
function openTx(id){
  var t=id?S.txs.filter(function(x){return x.id===id;})[0]:null;
  form=t?JSON.parse(JSON.stringify(t)):{id:'',type:'expense',amount:'',cat1:'其他支出',cat2:'',
    account:(S.accounts.filter(function(a){return !a.archived&&!a.hidden;})[0]||{}).name||'',
    toAccount:'',date:nowStr(),remark:'',merchant:'',tags:[],reimburse:'none',currency:'CNY',goalId:(S.goals[0]||{}).id||''};
  if(!form.currency)form.currency='CNY';
  form._recRemark=form.remark||'';
  formExpr=t?String(t.amount):'';
  formManualCat=!!t;
  formRec=null;formAiRec=null;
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
    if(s[i]==='('){i++;var v=parseExpr();if(s[i]!==')')throw new Error('unclosed');i++;return v;}
    if(s[i]==='-'){i++;return -parseFactor();}
    if(s[i]==='+'){i++;return parseFactor();}
    var start=i;
    while(i<s.length&&/[0-9.]/.test(s[i]))i++;
    if(start===i)throw new Error('bad');
    var numStr=s.slice(start,i);
    if(!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(numStr))throw new Error('badnum');
    return parseFloat(numStr);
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
  if(form.type==='transfer'||form.type==='save')return '';
  var cats=form.type==='income'?incCats():expCats();
  var html='<div class="cat-grid">'+Object.keys(cats).map(function(c){
      return '<button class="cat-tile '+(form.cat1===c?'on':'')+'" data-cat="'+esc(c)+'" onclick="pickCat1(this.dataset.cat,'+(isEdit?'true':'false')+')">'+
       '<span class="ci '+iconStyleClass()+'" style="background:'+safeColor(CAT_BG[c],'rgba(255,231,170,.55)')+'">'+esc(catIcon(c)||'🧾')+'</span>'+esc(c)+'</button>';
    }).join('')+'</div>';
  var subs=cats[form.cat1]||[];
  if(subs.length){
    html+='<div class="sub-wrap"><div class="small" style="margin-bottom:8px;font-weight:700">'+esc(form.cat1)+' · 二级分类（点选）</div><div class="chips">'+
     subs.map(function(c){
       return '<button class="chip '+(form.cat2===c?'on':'')+'" data-sub="'+esc(c)+'" onclick="pickCat2(this.dataset.sub,'+(isEdit?'true':'false')+')">'+esc(c)+'</button>';
     }).join('')+'</div></div>';
  }
  return html;
}
function recHtml(isEdit){
  var html='';
  if(formRec)
    html+='<div class="rec">✨ 已按备注自动识别：'+esc(formRec[0])+(formRec[1]?' · '+esc(formRec[1]):'')+'（备注改动会重新识别，也可手动改选）</div>';
  if(formAiRec)
    html+='<div class="ai-cat-suggest">🤖 AI 建议新分类：<b>'+esc(formAiRec.cat1)+
     (formAiRec.cat2?' · '+esc(formAiRec.cat2):'')+'</b>'+
     (formAiRec.reason?'（'+esc(formAiRec.reason)+'）':'')+
     '<div style="display:flex;gap:8px;margin-top:8px">'+
     '<button class="btn sm" style="flex:1" onclick="acceptAiCat('+(isEdit?'true':'false')+')">接受并新建分类</button>'+
     '<button class="btn sm ghost" style="flex:1" onclick="dismissAiCat('+(isEdit?'true':'false')+')">不用</button></div></div>';
  return html;
}
function refundSectionHtml(){
  if(form.type!=='expense'||!form.id)return '';
  refreshRefundMap();
  var m=RMAP[form.id],list=m?m.list:[];
  var total=refundedOf(form);
  var net=Math.max(0,Math.round((form.amount-total)*100)/100);
  var rows=list.slice().sort(function(a,b){return a.date<b.date?-1:1;}).map(function(r){
    return '<div class="ios-row"><span class="k" style="color:#1f9d55">↩️ 退款</span>'+
     '<span style="flex:1;min-width:0">'+esc(r.date.slice(0,16))+' · '+esc(r.account||'原账户')+(r.remark?' · '+esc(r.remark):'')+'</span>'+
     '<b style="color:#1f9d55">+'+esc(moneyText(r.amount,r.currency))+'</b>'+
     '<button class="icon-btn" style="width:30px;height:30px;font-size:13px" data-id="'+esc(r.id)+'" onclick="deleteRefund(this.dataset.id)">✕</button></div>';
  }).join('');
  return '<h3 style="margin:4px 0 9px;font-size:15.5px">↩️ 退款子条目 <span class="small">已退 '+esc(moneyText(total,form.currency))+' · 净支出 '+esc(moneyText(net,form.currency))+'</span></h3>'+
   (rows?'<div class="ios-list">'+rows+'</div>':'<div class="small" style="margin-bottom:9px">这笔支出还没有退款记录</div>')+
   '<button class="btn ghost" data-id="'+esc(form.id)+'" onclick="openRefundForm(this.dataset.id)">＋ 添加退款</button><div style="height:12px"></div>';
}
function linkedRefundHtml(){
  if(form.type!=='refund')return '';
  var orig=form.refundOf?txById(form.refundOf):null;
  if(orig)
    return '<div class="rec" style="margin-bottom:10px">↩️ 已关联支出：'+orig.date.slice(0,10)+' '+esc(orig.cat1)+(orig.cat2?' · '+esc(orig.cat2):'')+' '+moneyText(orig.amount,orig.currency)+
     ' <a href="javascript:void(0)" onclick="unlinkRefund()" style="color:#e0492f;font-weight:700">解除关联</a></div>';
  return '<div class="rec" style="margin-bottom:10px">↩️ 未关联到具体支出（不单独显示，不计入收支）</div>';
}
function drawTxForm(isEdit){
  var types=[['expense','支出'],['income','收入'],['transfer','转账'],['save','攒一笔']];
  if(form.type==='loan'||form.type==='refund'||form.type==='adjust')
    types.push([form.type,{loan:'借款',refund:'退款',adjust:'余额调整'}[form.type]]);
  var disp=exprDisplay();
  var keypad=keypadHtml("keyPressWithEdit"+(isEdit?"1":"0"));
  openSheet('<div class="sheet-title">'+(isEdit?'编辑账单':'记一笔')+'<button onclick="closeSheet()">✕</button></div>'+
   '<div class="field"><label>'+(form.type==='save'?'📝 备注（可选，如：工资攒一笔）':'📝 备注（先填备注，自动识别分类）')+'</label>'+
   '<input id="f-remark" value="'+esc(form.remark)+'" placeholder="如：奶茶 / 宝宝 / 打车" oninput="onRemarkInput('+(isEdit?'true':'false')+')"></div>'+
   '<div class="seg">'+types.map(function(t){
     return '<button class="'+(form.type===t[0]?'on':'')+'" onclick="switchTxType(\''+t[0]+'\','+(isEdit?'true':'false')+')">'+t[1]+'</button>';
   }).join('')+'</div>'+
   '<div id="cat-section">'+catSectionHtml(isEdit)+'</div>'+
   '<div id="rec-section">'+recHtml(isEdit)+'</div>'+
   '<div class="amt-display"><div class="expr" id="amt-expr">'+esc(disp.expr)+'</div><div class="big" id="amt-value">'+esc(CUR_SYM[form.currency]||'')+' '+esc(disp.value)+' <span style="font-size:16px;color:#a2947a">'+esc(form.currency)+'</span></div></div>'+
   '<div class="ios-list">'+
   (form.type==='transfer'
     ? '<div class="ios-row" onclick="syncTxForm();pickAccount(\'转出账户\',form.account,function(v){form.account=v;drawTxForm('+(isEdit?'true':'false')+');})"><span class="k">转出账户</span><span class="v">'+esc(form.account||'请选择')+'</span><span class="chev">›</span></div>'+
       '<div class="ios-row" onclick="syncTxForm();pickAccount(\'转入账户\',form.toAccount,function(v){form.toAccount=v;drawTxForm('+(isEdit?'true':'false')+');})"><span class="k">转入账户</span><span class="v">'+esc(form.toAccount||'请选择')+'</span><span class="chev">›</span></div>'
     : form.type==='save'
     ? '<div class="ios-row" onclick="pickSaveGoal('+(isEdit?'true':'false')+')"><span class="k">🎯 攒钱目标</span><span class="v">'+esc((goalById(form.goalId)||{}).name||'请选择目标')+'</span><span class="chev">›</span></div>'+
       '<div class="ios-row" onclick="syncTxForm();pickAccount(\'标记账户\',form.account,function(v){form.account=v;drawTxForm('+(isEdit?'true':'false')+');})"><span class="k">标记账户</span><span class="v">'+esc(form.account||'请选择')+'</span><span class="chev">›</span></div>'+
       '<div class="small" style="padding:9px 13px">仅标记该账户的这笔金额为目标资金，不挪动资金、账户余额不变。</div>'
     : '<div class="ios-row" onclick="syncTxForm();pickAccount(\'选择账户\',form.account,function(v){form.account=v;drawTxForm('+(isEdit?'true':'false')+');})"><span class="k">账户</span><span class="v">'+esc(form.account||'请选择')+'</span><span class="chev">›</span></div>')+
   '<div class="ios-row" onclick="syncTxForm();pickTxCurrency('+(isEdit?'true':'false')+')"><span class="k">币种</span><span class="v">'+esc(form.currency)+' · '+esc(CUR_NAME[form.currency]||'')+(form.currency!=='CNY'?' <span class="small">1 '+esc(form.currency)+' = ¥'+esc(rateOf(form.currency))+'</span>':'')+'</span><span class="chev">›</span></div>'+
   '<div class="ios-row" onclick="syncTxForm();pickDateTime(form.date,function(v){form.date=v;drawTxForm('+(isEdit?'true':'false')+');})"><span class="k">日期</span><span class="v">'+esc(form.date)+'</span><span class="chev">›</span></div>'+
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
  if(type==='save'){form.cat1='攒钱目标';var g=goalById(form.goalId)||S.goals[0];
    form.goalId=g?g.id:'';form.cat2=g?g.name:'';}
  formRec=null;formAiRec=null;
  drawTxForm(isEdit);
}
function updateCatSection(isEdit){
  var el=$('cat-section');if(el)el.innerHTML=catSectionHtml(isEdit);
  var rc=$('rec-section');if(rc)rc.innerHTML=recHtml(isEdit);
}
function pickCat1(c,isEdit){
  syncTxForm();
  form.cat1=c;form.cat2='';formManualCat=true;form._recRemark=form.remark;formAiRec=null;
  updateCatSection(isEdit);
}
function pickCat2(c,isEdit){
  syncTxForm();
  form.cat2=(form.cat2===c?'':c);formManualCat=true;form._recRemark=form.remark;
  updateCatSection(isEdit);
}
function applyRec(isEdit){
  syncTxForm();
  if(formRec){form.cat1=formRec[0];form.cat2=formRec[1]||'';formManualCat=false;}
  updateCatSection(isEdit);
}
var remarkTimer=null;
function recognizeRemark(isEdit){
  if(form.type!=='expense'&&form.type!=='income')return;
  form._recRemark=form.remark;
  formRec=recommend(form.remark,form.type);
  formAiRec=null;
  if(formRec){form.cat1=formRec[0];form.cat2=formRec[1]||'';formManualCat=false;}
  updateCatSection(isEdit);
  clearTimeout(aiRecTimer);
  var snap=form.remark;
  aiRecTimer=setTimeout(function(){aiClassifyRemark(isEdit,snap);},900);
}
function onRemarkInput(isEdit){
  form.remark=$('f-remark').value.trim();
  if(formManualCat||form.remark===form._recRemark)return;
  clearTimeout(remarkTimer);
  remarkTimer=setTimeout(function(){
    if(!$('f-remark')||formManualCat)return;
    form.remark=$('f-remark').value.trim();
    recognizeRemark(isEdit);
  },350);
}
function keyPressWithEdit1(k){keyPress(k,true);}
function keyPressWithEdit0(k){keyPress(k,false);}
function keyPress(k,isEdit){
  if(kbSettings().vibrate&&navigator.vibrate)navigator.vibrate(10);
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
  if($('amt-value'))$('amt-value').innerHTML=(CUR_SYM[form.currency]||'')+' '+disp.value+
    ' <span style="font-size:16px;color:#a2947a">'+form.currency+'</span>';
}
function pickTxCurrency(isEdit){
  pickOption('选择币种',CURRENCIES.map(function(c){
    return {v:c,label:c+' · '+CUR_NAME[c],
      sub:c==='CNY'?'人民币':'1 '+c+' = ¥'+rateOf(c)+'（'+fxSourceLabel(c)+'）'};
  }),form.currency,function(v){form.currency=v;drawTxForm(isEdit);});
}
/* 账户没有交易币种子账户时：先提示、确认后按实时汇率换算，汇率与换算金额可手动调整 */
var fxDlgCtx=null;
function resolveSettle(accountName,currency,amount,verb,cb){
  var a=acctByName(accountName);
  if(!a||acctHasCur(a,currency)){
    cb({settleCurrency:currency,settleAmount:amount});return;
  }
  refreshFx(false);
  var target=a.currency,rate=rateOf(currency);
  var settle=Math.round(amount*rate/rateOf(target)*100)/100;
  fxDlgCtx={amount:amount,currency:currency,target:target};
  showDialog({
    title:'账户没有该币种',
    msg:accountName+' 没有 '+currency+' 币种子账户，将按'+fxSourceLabel(currency)+
      '换算为 '+target+' '+(verb||'扣款')+'。汇率和换算金额都可以手动调整。',
    okText:'确认换算',
    extraHtml:
     '<div class="ios-list" style="margin:12px 0">'+
     '<div class="ios-row"><span class="k">交易金额</span><span class="v">'+moneyText(amount,currency)+'</span></div>'+
     '<div class="ios-row"><span class="k">汇率 1 '+currency+' = ¥</span>'+
     '<input id="dlg-fx-rate" type="number" step="0.0001" inputmode="decimal" value="'+rate+'" oninput="fxDlgRateChange()"></div>'+
     '<div class="ios-row"><span class="k">换算后'+(verb||'扣款')+'</span>'+
     '<input id="dlg-fx-settle" type="number" step="0.01" inputmode="decimal" value="'+settle+'">'+
     '<span class="small">'+target+'</span></div></div>',
    onOk:function(){
      var r=parseFloat(document.getElementById('dlg-fx-rate').value);
      var st=parseFloat(document.getElementById('dlg-fx-settle').value);
      if(!(r>0)||!(st>0)){toast('请填写有效的汇率和换算金额');return false;}
      cb({settleCurrency:target,settleAmount:Math.round(st*100)/100,rate:r});
    }});
}
function fxDlgRateChange(){
  if(!fxDlgCtx)return;
  var r=parseFloat(document.getElementById('dlg-fx-rate').value);
  if(!(r>0))return;
  var st=fxDlgCtx.amount*r/rateOf(fxDlgCtx.target);
  document.getElementById('dlg-fx-settle').value=Math.round(st*100)/100;
}
function applyBalance(t,dir){
  if(!t||t.balanceApplied===false)return;
  var a=acctByName(t.account),b=acctByName(t.toAccount);
  var sc=t.settleCurrency||t.currency||'CNY';
  var sa=(t.settleAmount!==undefined&&t.settleAmount!==null)?t.settleAmount:t.amount;
  var tc=t.toSettleCurrency||sc;
  var ta=(t.toSettleAmount!==undefined&&t.toSettleAmount!==null)?t.toSettleAmount:sa;
  if(t.type==='expense'&&a)addToBalance(a,sc,-dir*sa);
  else if((t.type==='income'||t.type==='refund')&&a)addToBalance(a,sc,dir*sa);
  else if(t.type==='transfer'){
    if(a)addToBalance(a,sc,-dir*sa);
    if(b)addToBalance(b,tc,dir*ta);
  }
  else if(t.type==='loan'&&a){
    if(t.cat2==='借入流水'||t.cat2==='收款')addToBalance(a,sc,dir*sa);
    else addToBalance(a,sc,-dir*sa);
  }
}
function saveTx(){
  syncTxForm();
  if(!formManualCat&&form.remark!==form._recRemark)recognizeRemark(!!form.id);
  var amount=evalExpr(formExpr);
  if(isNaN(amount)||!(amount>0)){toast('请用键盘输入金额');return;}
  form.amount=Math.round(amount*100)/100;
  if(form.type==='transfer'){
    form.cat1='转账';form.cat2='';
    if(!form.account||!form.toAccount){toast('请选择转出和转入账户');return;}
    if(form.account===form.toAccount){toast('转出和转入不能是同一账户');return;}
  }
  if(form.type!=='expense'&&form.reimburse==='pending')form.reimburse='none';
  if(form.type==='save'){
    var sg=goalById(form.goalId);
    if(!sg){toast('请选择攒钱目标（先在目标管理里新增）');return;}
    if(!form.account){toast('请选择标记账户');return;}
    form.cat1='攒钱目标';form.cat2=sg.name;form.toAccount='';
  }
  var orig=form.id?txById(form.id):null;
  if(orig&&orig.type==='expense'&&form.type!=='expense'){
    refreshRefundMap();
    if(RMAP[orig.id]&&RMAP[orig.id].list.length){
      toast('这笔支出有关联退款，请先删除或解除关联退款后再更改类型');return;
    }
  }
  if(form.id&&form.type==='expense'){
    refreshRefundMap();
    var checkTx=Object.assign({},form,{rate:(orig&&(orig.currency||'CNY')===form.currency)?orig.rate:rateOf(form.currency)});
    var refundedAmt=refundedOf(checkTx);
    if(form.amount<refundedAmt-0.005){
      toast('金额不能小于已退款 '+moneyText(refundedAmt,form.currency)+'，请先删除多余退款');return;
    }
  }
  function finish(){
    if(form.remark&&(form.type==='expense'||form.type==='income'))
      S.rules[form.remark]=[form.cat1,form.cat2];
    var clean=JSON.parse(JSON.stringify(form));
    delete clean._recRemark;
    if(clean.id){
      var old=txById(clean.id);
      syncSaveAllocation(old,-1);
      applyBalance(old,-1);
      for(var k in clean)old[k]=clean[k];
      applyBalance(old,1);
      syncSaveAllocation(old,1);
    }else{
      clean.id=uid('t');clean.origId='';
      if(clean.refundOf===undefined)clean.refundOf='';
      if(clean.noMatch===undefined)clean.noMatch=false;
      S.txs.push(clean);
      applyBalance(clean,1);
      syncSaveAllocation(clean,1);
    }
    save();closeSheet();render();toast('已保存');
  }
  var unchanged=orig&&orig.account===form.account&&orig.toAccount===form.toAccount&&
    (orig.currency||'CNY')===form.currency&&orig.amount===form.amount&&orig.type===form.type;
  if(unchanged){
    form.rate=orig.rate;form.settleCurrency=orig.settleCurrency;form.settleAmount=orig.settleAmount;
    form.toCurrency=orig.toCurrency;form.toAmount=orig.toAmount;
    form.toSettleCurrency=orig.toSettleCurrency;form.toSettleAmount=orig.toSettleAmount;
    finish();return;
  }
  if(form.type==='save'){
    form.rate=rateOf(form.currency);
    form.settleCurrency=form.currency;form.settleAmount=form.amount;
    form.toCurrency=form.currency;form.toAmount=form.amount;
    form.toSettleCurrency=form.currency;form.toSettleAmount=form.amount;
    finish();return;
  }
  form.rate=rateOf(form.currency);
  resolveSettle(form.account,form.currency,form.amount,
    form.type==='income'?'入账':'扣款',function(st){
      form.settleCurrency=st.settleCurrency;form.settleAmount=st.settleAmount;
      if(st.rate)form.rate=st.rate;
      if(form.type==='transfer'){
        form.toCurrency=form.currency;form.toAmount=form.amount;
        resolveSettle(form.toAccount,form.currency,form.amount,'入账',function(st2){
          form.toSettleCurrency=st2.settleCurrency;form.toSettleAmount=st2.settleAmount;
          finish();
        });
      }else{
        form.toCurrency=form.currency;form.toAmount=form.amount;
        form.toSettleCurrency=form.settleCurrency;form.toSettleAmount=form.settleAmount;
        finish();
      }
    });
}
function deleteTx(){
  refreshRefundMap();
  var linked=form.id&&RMAP[form.id]?RMAP[form.id].list.length:0;
  confirmDialog('删除账单',linked?'这笔支出有 '+linked+' 条关联退款，删除后退款子条目会一并删除。确定删除？':'确定删除这笔账单？','删除',true,function(){
    var old=S.txs.filter(function(x){return x.id===form.id;})[0];
    if(old){syncSaveAllocation(old,-1);applyBalance(old,-1);}
    S.txs.filter(function(x){return x.refundOf===form.id;}).forEach(function(x){applyBalance(x,-1);});
    S.txs=S.txs.filter(function(x){return x.id!==form.id&&x.refundOf!==form.id;});
    save();closeSheet();render();toast('已删除');
  });
}

/* ---------- refund on an expense ---------- */
var refundForm=null;
function openRefundForm(expenseId){
  var e=txById(expenseId);if(!e)return;
  refreshRefundMap();
  var remaining=Math.round((e.amount-refundedOf(e))*100)/100;
  refundForm={expenseId:expenseId,amount:remaining>0?String(remaining):'',
    date:nowStr(),account:e.account||'',remark:'',currency:e.currency||'CNY'};
  drawRefundForm();
}
function drawRefundForm(){
  var e=txById(refundForm.expenseId);
  refreshRefundMap();
  var remaining=e?Math.round((e.amount-refundedOf(e))*100)/100:0;
  openSheet('<div class="sheet-title">↩️ 添加退款<button data-id="'+esc(refundForm.expenseId)+'" onclick="openTx(this.dataset.id)">✕</button></div>'+
   (e?'<div class="small" style="margin-bottom:12px">原支出：'+e.date.slice(0,10)+' '+esc(e.cat1)+(e.cat2?' · '+esc(e.cat2):'')+
     ' '+moneyText(e.amount,e.currency)+' · 已退 '+moneyText(refundedOf(e),e.currency)+
     ' · 还可退 '+moneyText(Math.max(0,remaining),e.currency)+'</div>':'')+
   '<div class="ios-list">'+
   '<div class="ios-row"><span class="k">退款金额</span><input id="rf-amount" type="number" step="0.01" inputmode="decimal" value="'+refundForm.amount+'" placeholder="实际到账金额"></div>'+
   '<div class="ios-row" onclick="syncRefundForm();pickDateTime(refundForm.date,function(v){refundForm.date=v;drawRefundForm();})"><span class="k">退款时间</span><span class="v">'+esc(refundForm.date)+'</span><span class="chev">›</span></div>'+
   '<div class="ios-row" onclick="syncRefundForm();pickAccount(\'退款账户\',refundForm.account,function(v){refundForm.account=v;drawRefundForm();},true)"><span class="k">退款账户</span><span class="v">'+esc(refundForm.account||'请选择')+'</span><span class="chev">›</span></div>'+
   '<div class="ios-row" onclick="syncRefundForm();pickOption(\'退款币种\',CURRENCIES.map(function(c){return{v:c,label:c+\' · \'+CUR_NAME[c]};}),refundForm.currency,function(v){refundForm.currency=v;drawRefundForm();})"><span class="k">退款币种</span><span class="v">'+esc(refundForm.currency)+' · '+esc(CUR_NAME[refundForm.currency]||'')+'</span><span class="chev">›</span></div>'+
   '<div class="ios-row"><span class="k">备注</span><input id="rf-remark" value="'+esc(refundForm.remark)+'" placeholder="可选，如：退货退款"></div>'+
   '</div>'+
   '<div class="small" style="margin-bottom:12px">退款作为子条目挂在这笔支出下，不单独显示、不计入收入；支出按净额显示，退款金额加回所选账户。</div>'+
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
  var cur=refundForm.currency||e.currency||'CNY';
  refreshRefundMap();
  var amountInOrig=amount*rateOf(cur)/txRate(e);
  if(refundedOf(e)+amountInOrig>e.amount+0.005){
    toast('累计退款不能超过原支出 '+moneyText(e.amount,e.currency));return;
  }
  var account=refundForm.account||e.account;
  resolveSettle(account,cur,amount,'入账',function(st){
    var finalRate=st.rate||rateOf(cur);
    refreshRefundMap();
    var finalInOrig=amount*finalRate/txRate(e);
    if(refundedOf(e)+finalInOrig>e.amount+0.005){
      toast('按所选汇率折算后累计退款超过原支出 '+moneyText(e.amount,e.currency));return;
    }
    var t={id:uid('t'),origId:'',date:refundForm.date,type:'refund',amount:amount,
      currency:cur,rate:finalRate,
      settleCurrency:st.settleCurrency,settleAmount:st.settleAmount,
      toCurrency:cur,toAmount:amount,toSettleCurrency:st.settleCurrency,toSettleAmount:st.settleAmount,
      cat1:e.cat1,cat2:e.cat2,account:account,toAccount:'',
      remark:refundForm.remark||'退款',merchant:e.merchant||'',tags:(e.tags||[]).slice(),
      reimburse:'none',refundOf:e.id,noMatch:false};
    S.txs.push(t);applyBalance(t,1);
    save();refreshRefundMap();render();
    toast('退款已记录为子条目，支出已按净额修正');
    openTx(e.id);
  });
}
function deleteRefund(id){
  var t=txById(id);if(!t)return;
  confirmDialog('删除退款','删除这条退款记录 '+moneyText(t.amount,t.currency)+'？','删除',true,function(){
    var expenseId=t.refundOf;
    applyBalance(t,-1);
    S.txs=S.txs.filter(function(x){return x.id!==id;});
    save();refreshRefundMap();render();toast('退款记录已删除');
    if(expenseId&&txById(expenseId))openTx(expenseId);else closeSheet();
  });
}
function unlinkRefund(){
  if(!form.id)return;
  var t=txById(form.id);if(!t)return;
  t.refundOf='';t.noMatch=true;form.refundOf='';
  save();refreshRefundMap();render();toast('已解除关联');
  drawTxForm(true);
}

/* ---------- AI 助手（用户自备 OpenAI 兼容 API，无 Key 时本地降级） ---------- */
function aiConfigured(){
  var ai=S.settings&&S.settings.ai;
  return !!(ai&&ai.key&&ai.baseUrl&&ai.model);
}
function aiChatWith(cfg,messages,cb){
  var url=cfg.baseUrl.replace(/\/+$/,'')+'/chat/completions';
  var ctrl=(typeof AbortController!=='undefined')?new AbortController():null;
  var timer=ctrl?setTimeout(function(){ctrl.abort();},30000):null;
  fetch(url,{
    method:'POST',
    headers:{'Content-Type':'application/json','Authorization':'Bearer '+cfg.key},
    body:JSON.stringify({model:cfg.model,messages:messages,temperature:0.3}),
    signal:ctrl?ctrl.signal:undefined
  }).then(function(r){
    return r.text().then(function(txt){
      if(timer)clearTimeout(timer);
      if(!r.ok){
        var msg='HTTP '+r.status;
        try{var j=JSON.parse(txt);if(j.error&&j.error.message)msg+=' '+j.error.message;}catch(e){}
        cb(msg);return;
      }
      try{
        var data=JSON.parse(txt);
        var content=data.choices&&data.choices[0]&&data.choices[0].message
          ?data.choices[0].message.content:'';
        if(!content){cb('模型没有返回内容');return;}
        cb(null,content);
      }catch(e){cb('响应解析失败');}
    });
  }).catch(function(e){
    if(timer)clearTimeout(timer);
    cb(e&&e.name==='AbortError'?'请求超时（30 秒）':('网络错误：'+(e&&e.message||e)));
  });
}
function aiChat(messages,cb){
  if(!aiConfigured()){cb('未配置 AI 接口');return;}
  aiChatWith(S.settings.ai,messages,cb);
}
function parseAiJson(text){
  if(!text)return null;
  var m=String(text).match(/\{[\s\S]*\}/);
  if(!m)return null;
  try{return JSON.parse(m[0]);}catch(e){return null;}
}
function monthSummary(m){
  var s=periodSum(function(t){return monthOf(t.date)===m;});
  var prev=periodSum(function(t){return monthOf(t.date)===shiftMonth(m,-1);});
  var agg={};
  S.txs.forEach(function(t){
    if(monthOf(t.date)!==m||t.type!=='expense')return;
    agg[t.cat1]=(agg[t.cat1]||0)+netExpCNY(t);
  });
  var top=Object.keys(agg).map(function(k){return{name:k,val:Math.round(agg[k]*100)/100};})
    .sort(function(a,b){return b.val-a.val;}).slice(0,5);
  return {month:m,exp:s.exp,inc:s.inc,net:s.net,count:s.count,
    prevExp:prev.exp,prevInc:prev.inc,topCats:top};
}
function localMonthlyAdvice(sum){
  var lines=[];
  lines.push(sum.month.replace('-','年')+'月：支出 ¥'+fmt(sum.exp)+'，收入 ¥'+fmt(sum.inc)+
    '，结余 ¥'+fmt(sum.net)+'，共 '+sum.count+' 笔。');
  if(sum.prevExp>0){
    var p=(sum.exp-sum.prevExp)/sum.prevExp*100;
    lines.push('支出比上月'+(p>=0?'多':'少')+' '+Math.abs(p).toFixed(1)+'%（上月 ¥'+fmt(sum.prevExp)+'）。');
  }
  if(sum.topCats.length)
    lines.push('支出大头：'+sum.topCats.map(function(c){
      return c.name+' ¥'+fmt(c.val)+(sum.exp>0?'（'+(c.val/sum.exp*100).toFixed(0)+'%）':'');
    }).join('、')+'。');
  if(sum.net<0)lines.push('本月入不敷出，建议先盯住最大的一类支出，看看有没有可延后的消费。');
  else if(sum.inc>0&&sum.net/sum.inc>=0.3)lines.push('结余率不错，可以把一部分结余转到攒钱目标里。');
  else lines.push('收支基本平衡，月底前留意订阅扣款和大额支出。');
  return lines.join('\n');
}
function greetingText(){
  var h=new Date().getHours();
  if(h<6)return '夜深了';
  if(h<9)return '早上好';
  if(h<12)return '上午好';
  if(h<14)return '中午好';
  if(h<18)return '下午好';
  return '晚上好';
}
function aiStripTip(){
  var today=new Date(),day=today.getDate();
  var daysInMonth=new Date(today.getFullYear(),today.getMonth()+1,0).getDate();
  var due=(S.subs||[]).filter(function(x){return x.active;})
    .map(function(x){return{sub:x,due:subNextDue(x)};})
    .filter(function(x){return x.due.days>=0&&x.due.days<=3;})
    .sort(function(a,b){return a.due.days-b.due.days;})[0];
  if(due)return '「'+due.sub.name+'」'+(due.due.days===0?'今天':due.due.days+' 天后')+
    '扣款 '+moneyText(due.sub.amount,due.sub.currency)+'，记得留够余额。';
  if(S.aiAdvice&&S.aiAdvice.month===curMonth()&&S.aiAdvice.text)
    return String(S.aiAdvice.text).split('\n')[0].slice(0,60);
  if(day>=daysInMonth-5)return '本月接近月底了，快右滑看看本月账单统计吧！';
  var sum=monthSummary(curMonth());
  if(sum.exp>0)return '本月已支出 ¥'+fmt(sum.exp)+'，点我可以分析本月账单，或直接让我帮你记账。';
  return '点我聊聊本月账单，或者直接说一句话让我帮你记账。';
}
function aiStripHtml(){
  return '<div class="ai-strip" onclick="openAiChat()">'+
   '<div class="ai-avatar">✨</div>'+
   '<div style="flex:1;min-width:0"><div class="ai-strip-title">'+greetingText()+'，我是你的记账助手</div>'+
   '<div class="ai-strip-tip">'+esc(aiStripTip())+'</div></div>'+
   '<span class="chev" style="color:#c7bda6;font-weight:700">›</span></div>';
}
function aiAdviceCardHtml(){
  var adv=S.aiAdvice;
  var body='';
  if(adv&&adv.month===curMonth()&&adv.text){
    body='<div class="ai-advice-text">'+esc(adv.text).replace(/\n/g,'<br>')+'</div>'+
     '<div class="small" style="margin-top:8px">'+(adv.byAi?'AI 分析':'本地汇总')+' · '+esc(adv.at||'')+'</div>';
  }else{
    body='<div class="small" style="margin-bottom:11px">默认分析本月账单：收支、分类大头、与上月对比和省钱建议。'+
     (aiConfigured()?'':'未配置 AI 时使用本地汇总，配置后分析更细。')+'</div>';
  }
  return '<div class="card"><h3>✨ AI 本月账单建议</h3>'+body+
   '<div style="display:flex;gap:9px;margin-top:12px">'+
   '<button class="btn sm" style="flex:1" onclick="generateAiAdvice()">'+
   (adv&&adv.month===curMonth()?'重新分析本月':'分析本月账单')+'</button>'+
   '<button class="btn sm ghost" style="flex:1" onclick="openAiChat()">和 AI 聊聊</button></div></div>';
}
function generateAiAdvice(done){
  var sum=monthSummary(curMonth());
  function finish(text,byAi){
    S.aiAdvice={month:curMonth(),text:text,byAi:!!byAi,at:nowStr()};
    save();
    if(view==='stats')renderStats();
    if(done)done(text);
  }
  if(!aiConfigured()){finish(localMonthlyAdvice(sum),false);return;}
  toast('AI 正在分析本月账单…');
  aiChat([
    {role:'system',content:'你是一个记账分析助手。用简洁中文分析用户本月账单，给出：总体评价、支出大头、与上月对比、2-3 条具体可执行建议。不要编造数据，只用给出的数据。'},
    {role:'user',content:'本月数据（人民币）：'+JSON.stringify(sum)}
  ],function(err,text){
    if(err){toast('AI 分析失败，已用本地汇总：'+err);finish(localMonthlyAdvice(sum),false);return;}
    finish(String(text).trim(),true);
  });
}
/* AI 对话（弹窗样式，底部小箭头展开历史） */
var aiSession=null,aiHistOpen=false,aiBusy=false;
function newAiSession(mode){
  return {id:uid('ai'),at:nowStr(),mode:mode||'chat',
    msgs:[{role:'assistant',content:mode==='record'
      ?'好，直接告诉我花了什么、多少钱，比如「午饭花了 35」或「工资到账 12000」，我解析后给你确认再记账。'
      :greetingText()+'！我可以分析本月账单、给省钱建议，也可以直接帮你记账。想先看本月分析，还是记一笔？'}],
    pendingTx:null};
}
function persistAiSession(){
  if(!aiSession||aiSession.msgs.length<=1)return;
  var copy=JSON.parse(JSON.stringify(aiSession));
  delete copy.pendingTx;
  S.aiChats=S.aiChats.filter(function(c){return c.id!==copy.id;});
  S.aiChats.unshift(copy);
  S.aiChats=S.aiChats.slice(0,30);
  save();
}
function openAiChat(mode){
  aiSession=newAiSession(mode);
  aiHistOpen=false;aiBusy=false;
  drawAiChat();
}
function aiMsgHtml(m){
  return '<div class="ai-msg '+m.role+'"><div class="ai-bubble">'+
   esc(m.content).replace(/\n/g,'<br>')+'</div></div>';
}
function drawAiChat(){
  if(!aiSession)aiSession=newAiSession();
  var pending='';
  if(aiSession.pendingTx){
    var t=aiSession.pendingTx;
    var isNewCat=!catExists(t.type,t.cat1,t.cat2);
    pending='<div class="ai-confirm"><b>确认记这笔？</b>'+
     '<div class="small" style="margin:7px 0;line-height:1.7">'+
     (t.type==='income'?'收入':'支出')+' '+moneyText(t.amount,t.currency||'CNY')+'<br>'+
     '分类：'+esc(t.cat1)+(t.cat2?' · '+esc(t.cat2):'')+(isNewCat?'（新分类，确认后自动创建）':'')+'<br>'+
     '账户：'+esc(t.account)+'<br>备注：'+esc(t.remark||'—')+'<br>日期：'+esc(t.date)+'</div>'+
     '<div style="display:flex;gap:9px">'+
     '<button class="btn sm" style="flex:1" onclick="confirmAiTx()">确认记账</button>'+
     '<button class="btn sm ghost" style="flex:1" onclick="cancelAiTx()">取消</button></div></div>';
  }
  var hist='';
  if(aiHistOpen){
    var past=(S.aiChats||[]).filter(function(c){return c.id!==aiSession.id;});
    hist='<div class="ai-history"><div class="small" style="font-weight:700;margin-bottom:7px">对话历史</div>'+
     (past.length?past.map(function(c){
       var first=c.msgs.filter(function(m){return m.role==='user';})[0];
       return '<div class="ios-row" data-id="'+esc(c.id)+'" onclick="loadAiSession(this.dataset.id)">'+
        '<span class="k" style="color:#1c1c1e">'+esc(first?first.content.slice(0,24):'对话')+'</span>'+
        '<span class="v small">'+esc(c.at||'')+'</span><span class="chev">›</span></div>';
     }).join(''):'<div class="small">还没有历史对话</div>')+'</div>';
  }
  openSheet('<div class="sheet-title">✨ AI 记账助手'+
   '<span class="small" style="font-weight:600;margin-left:8px">'+(aiConfigured()?esc(S.settings.ai.model):'本地模式')+'</span>'+
   '<button onclick="closeSheet()">✕</button></div>'+
   '<div class="ai-chat" id="ai-chat">'+aiSession.msgs.map(aiMsgHtml).join('')+
   (aiBusy?'<div class="ai-msg assistant"><div class="ai-bubble">正在思考…</div></div>':'')+
   pending+'</div>'+
   '<div class="chips" style="margin:10px 0">'+
   '<button class="chip" onclick="aiQuick(\'分析本月账单\')">📊 分析本月账单</button>'+
   '<button class="chip" onclick="aiQuick(\'帮我记账\')">🧾 帮我记账</button>'+
   '<button class="chip" onclick="closeSheet();go(\'stats\')">看统计页</button></div>'+
   '<div class="ai-input-row"><input id="ai-input" placeholder="说一句话，如：奶茶花了 18" '+
   'onkeydown="if(event.key===\'Enter\')sendAiMsg()">'+
   '<button class="btn sm" onclick="sendAiMsg()">发送</button></div>'+
   hist+
   '<button class="ai-hist-arrow" onclick="aiHistOpen=!aiHistOpen;drawAiChat()" aria-label="展开对话历史">'+
   (aiHistOpen?'⌃ 收起历史':'⌄ 对话历史')+'</button>');
  var chat=$('ai-chat');
  if(chat)chat.scrollTop=chat.scrollHeight;
}
function loadAiSession(id){
  var c=(S.aiChats||[]).filter(function(x){return x.id===id;})[0];
  if(!c)return;
  aiSession=JSON.parse(JSON.stringify(c));
  aiSession.pendingTx=null;
  aiHistOpen=false;
  drawAiChat();
}
function aiQuick(text){
  if(text==='帮我记账'){
    aiSession.mode='record';
    aiSession.msgs.push({role:'assistant',content:'好，告诉我花了什么、多少钱，比如「打车 42」或「收到工资 12000」。'});
    persistAiSession();drawAiChat();return;
  }
  $('ai-input').value=text;
  sendAiMsg();
}
function pushAi(role,content){
  aiSession.msgs.push({role:role,content:content});
  persistAiSession();
  drawAiChat();
}
function sendAiMsg(){
  if(aiBusy)return;
  var input=$('ai-input');
  var text=input?input.value.trim():'';
  if(!text)return;
  aiSession.msgs.push({role:'user',content:text});
  persistAiSession();
  var wantsAnalysis=/分析|统计|建议|本月.*(花|支出|账单)|省钱/.test(text);
  var wantsRecord=aiSession.mode==='record'||
    /记账|记一笔|花了|买了|付了|支付|到账|收到|工资|收入/.test(text);
  if(wantsAnalysis&&!/\d/.test(text)){
    aiBusy=true;drawAiChat();
    generateAiAdvice(function(advice){
      aiBusy=false;
      pushAi('assistant',advice);
    });
    return;
  }
  if(wantsRecord){
    aiBusy=true;drawAiChat();
    aiParseRecord(text,function(err,parsed){
      aiBusy=false;
      if(err||!parsed){
        pushAi('assistant','我没解析出金额。再说具体一点？比如「午饭 35」或「工资到账 12000」。'+(err?'（'+err+'）':''));
        return;
      }
      aiSession.pendingTx=parsed;
      aiSession.mode='chat';
      pushAi('assistant','解析好了，确认一下这笔账：');
    });
    return;
  }
  if(!aiConfigured()){
    pushAi('assistant','我现在是本地模式：可以帮你记账（说「奶茶 18」）和分析本月账单（点上面的按钮）。'+
      '想自由聊天的话，在「我的 → 设置 → AI 接口配置」填上你的 API Key。');
    return;
  }
  aiBusy=true;drawAiChat();
  var sum=monthSummary(curMonth());
  var msgs=[{role:'system',content:'你是一个记账助手。用简洁中文回答，结合用户本月账单数据（人民币）：'+
    JSON.stringify(sum)+'。如果用户想记账，提醒他说清金额和事项。'}]
    .concat(aiSession.msgs.slice(-10).map(function(m){
      return {role:m.role,content:m.content};}));
  aiChat(msgs,function(err,text2){
    aiBusy=false;
    pushAi('assistant',err?('AI 请求失败：'+err+'。记账和分析功能不受影响，可以继续用。'):String(text2).trim());
  });
}
function localParseRecord(text){
  var m=text.match(/(\d+(?:\.\d{1,2})?)/);
  if(!m)return null;
  var amount=Math.round(parseFloat(m[1])*100)/100;
  if(!(amount>0))return null;
  var type=/工资|到账|收入|收到|奖金|报销到账|退款/.test(text)?'income':'expense';
  var remark=text.replace(m[0],'')
    .replace(/帮我记账|记一笔|记账|花了|买了|付了|支付了?|元|块钱?|人民币/g,'')
    .replace(/[，。,.!！?？\s]+/g,' ').trim();
  var account='';
  S.accounts.forEach(function(a){
    if(!account&&text.indexOf(a.name)>=0)account=a.name;
  });
  if(!account){
    var first=S.accounts.filter(function(a){return !a.archived&&!a.hidden;})[0];
    account=first?first.name:'';
  }
  var rec=recommend(remark,type);
  return {type:type,amount:amount,currency:'CNY',
    cat1:rec?rec[0]:(type==='income'?'其他收入':'其他支出'),
    cat2:rec?(rec[1]||''):'',
    account:account,remark:remark||text,date:nowStr(),tags:[]};
}
function aiParseRecord(text,cb){
  if(!aiConfigured()){cb(null,localParseRecord(text));return;}
  var cats={expense:Object.keys(expCats()),income:Object.keys(incCats())};
  var accounts=S.accounts.filter(function(a){return !a.archived&&!a.hidden;})
    .map(function(a){return a.name;});
  aiChat([
    {role:'system',content:'把用户的话解析成一笔账，只输出 JSON，不要解释。格式：'+
     '{"type":"expense或income","amount":数字,"cat1":"一级分类","cat2":"二级分类","account":"账户名","remark":"备注","tags":[]}。'+
     '优先从现有分类里选：'+JSON.stringify(cats)+'。账户从这些里选：'+JSON.stringify(accounts)+'。'+
     '实在没有合适的分类可以给新分类名。解析不出金额时输出 {"amount":0}。'},
    {role:'user',content:text}
  ],function(err,content){
    if(err){cb(null,localParseRecord(text));return;}
    var j=parseAiJson(content);
    if(!j||!(+j.amount>0)){cb(null,localParseRecord(text));return;}
    var type=j.type==='income'?'income':'expense';
    var account=acctByName(j.account)?j.account:'';
    if(!account){
      var first=S.accounts.filter(function(a){return !a.archived&&!a.hidden;})[0];
      account=first?first.name:'';
    }
    cb(null,{type:type,amount:Math.round(+j.amount*100)/100,currency:'CNY',
      cat1:String(j.cat1||(type==='income'?'其他收入':'其他支出')),
      cat2:String(j.cat2||''),account:account,
      remark:String(j.remark||text),date:nowStr(),
      tags:Array.isArray(j.tags)?j.tags.map(String):[]});
  });
}
function ensureCategory(type,cat1,cat2){
  var list=type==='income'?S.cats.inc:S.cats.exp;
  var found=null;
  list.forEach(function(c){if(c.name===cat1)found=c;});
  if(!found){found={name:cat1,icon:CAT_ICON[cat1]||'🧾',subs:[]};list.push(found);}
  if(cat2&&found.subs.indexOf(cat2)<0)found.subs.push(cat2);
}
function confirmAiTx(){
  var p=aiSession.pendingTx;
  if(!p)return;
  ensureCategory(p.type,p.cat1,p.cat2);
  var cur=p.currency||'CNY';
  resolveSettle(p.account,cur,p.amount,p.type==='income'?'入账':'扣款',function(st){
    var t={id:uid('t'),origId:'',date:p.date||nowStr(),type:p.type,amount:p.amount,
      currency:cur,rate:st.rate||rateOf(cur),
      settleCurrency:st.settleCurrency,settleAmount:st.settleAmount,
      toCurrency:cur,toAmount:p.amount,
      toSettleCurrency:st.settleCurrency,toSettleAmount:st.settleAmount,
      cat1:p.cat1,cat2:p.cat2,account:p.account,toAccount:'',
      remark:p.remark,merchant:'',tags:p.tags||[],
      reimburse:'none',refundOf:'',noMatch:false};
    S.txs.push(t);applyBalance(t,1);
    if(p.remark)S.rules[p.remark]=[p.cat1,p.cat2];
    aiSession.pendingTx=null;
    save();render();
    pushAi('assistant','记好了：'+(p.type==='income'?'收入':'支出')+' '+
      moneyText(p.amount,cur)+'，'+p.cat1+(p.cat2?' · '+p.cat2:'')+'，账户「'+p.account+'」。');
  });
}
function cancelAiTx(){
  aiSession.pendingTx=null;
  pushAi('assistant','好，这笔不记了。');
}
/* 记一笔备注的 AI 分类识别（本地识别先行，AI 结果后到覆盖/建议新分类） */
var formAiRec=null,aiRecTimer=null;
function aiClassifyRemark(isEdit,remarkSnapshot){
  if(formManualCat||!aiConfigured()||!remarkSnapshot||remarkSnapshot.length<2)return;
  var type=form.type;
  if(type!=='expense'&&type!=='income')return;
  var cats=type==='income'?incCats():expCats();
  aiChat([
    {role:'system',content:'根据备注判断记账分类，只输出 JSON：'+
     '{"cat1":"一级分类","cat2":"二级分类","isNew":false,"reason":"一句话理由"}。'+
     '现有'+(type==='income'?'收入':'支出')+'分类：'+JSON.stringify(cats)+'。'+
     '优先用现有分类；确实都不合适时给新的一级/二级分类名并把 isNew 设为 true。'},
    {role:'user',content:'备注：'+remarkSnapshot}
  ],function(err,content){
    if(err)return; /* AI 失败静默降级，本地识别结果保留 */
    if(formManualCat||!$('f-remark')||form.remark!==remarkSnapshot)return;
    var j=parseAiJson(content);
    if(!j||!j.cat1)return;
    var cat1=String(j.cat1),cat2=String(j.cat2||'');
    var exists=catExists(type,cat1,cat2);
    if(exists){
      form.cat1=cat1;form.cat2=cat2;formManualCat=false;
      formRec=[cat1,cat2];formAiRec=null;
    }else{
      formAiRec={cat1:cat1,cat2:cat2,reason:String(j.reason||''),remark:remarkSnapshot};
    }
    updateCatSection(isEdit);
  });
}
function acceptAiCat(isEdit){
  if(!formAiRec)return;
  ensureCategory(form.type,formAiRec.cat1,formAiRec.cat2);
  form.cat1=formAiRec.cat1;form.cat2=formAiRec.cat2;
  formRec=[formAiRec.cat1,formAiRec.cat2];
  formAiRec=null;formManualCat=false;
  save();
  updateCatSection(isEdit);
  toast('已新建分类并应用');
}
function dismissAiCat(isEdit){
  formAiRec=null;
  updateCatSection(isEdit);
}


/* ---------- 1.3.2 账房先生：图表配色 / 键盘 / 图标样式 / 主按钮 / 攒一笔 ---------- */
var CHART_PALETTES=[
 {id:'morandi',name:'莫兰迪',colors:['#e8a598','#f2c48d','#7fc8bc','#8fb8dd','#b8c4d6','#e6c9c9','#cfe0c3','#d9c6e8','#f4d8a8','#a8c3c8']},
 {id:'classic',name:'经典',colors:['#3b5bdb','#66bb6a','#f5a623','#e0492f','#5aa9e9','#af7ee8','#f2795c','#34c759','#e88bb0','#5b8def']},
 {id:'gradient',name:'渐变',colors:['#f57c1f','#f59a1d','#f5b301','#f7c948','#f9d976','#fbe3a1','#fdeec3','#f2795c','#e88bb0','#c86dd7']},
 {id:'macaron',name:'马卡龙',colors:['#ff8fab','#ffb26b','#ffe066','#8ce8c3','#7fd1e8','#a5b8f3','#d3a6e8','#f6a6c1','#9be7c4','#f9c6d3']},
 {id:'deep',name:'深空',colors:['#37474f','#5e35b1','#00897b','#43a047','#fb8c00','#e53935','#3949ab','#00838f','#6d4c41','#546e7a']},
 {id:'candy',name:'糖果',colors:['#ff2e88','#00c2d1','#ff8a00','#7c4dff','#00c853','#ff5252','#448aff','#ffea00','#e040fb','#69f0ae']},
 {id:'cyber',name:'赛博',colors:['#00e5ff','#d500f9','#651fff','#ff1744','#00e676','#2979ff','#ff9100','#f50057','#76ff03','#6200ea']},
 {id:'forest',name:'森林',colors:['#2e7d32','#558b2f','#7cb342','#9ccc65','#33691e','#43a047','#66bb6a','#1b5e20','#aed581','#4e7a3a']},
 {id:'minimal',name:'极简',colors:['#546e7a','#78909c','#90a4ae','#b0bec5','#607d8b','#8d6e63','#a1887f','#7e57c2','#5c6bc0','#26a69a']},
 {id:'retro',name:'复古',colors:['#b08968','#c9a227','#a26769','#7f5539','#9c6644','#b5838d','#6b705c','#cb997e','#ddbea9','#8a817c']},
 {id:'starry',name:'星空',colors:['#283593','#3949ab','#5e35b1','#7b1fa2','#4527a0','#303f9f','#512da8','#673ab7','#9575cd','#b39ddb']},
 {id:'girly',name:'少女心',colors:['#ff8fab','#ffb3c6','#ffc2d1','#ffe5ec','#ff5d8f','#f9a8d4','#fbcfe8','#a5d8ff','#c5f6d5','#fff3b0']}
];
function chartPalette(){
  var id=(S&&S.settings&&S.settings.chartPalette)||'morandi';
  for(var i=0;i<CHART_PALETTES.length;i++)if(CHART_PALETTES[i].id===id)return CHART_PALETTES[i];
  return CHART_PALETTES[0];
}
function chartColors(){return chartPalette().colors;}
function drawPalettePreview(){
  var cv=$('palette-preview');if(!cv)return;
  var cols=chartColors(),dpr=window.devicePixelRatio||1;
  cv.width=170*dpr;cv.height=170*dpr;cv.style.width='170px';cv.style.height='170px';
  var ctx=cv.getContext('2d');ctx.scale(dpr,dpr);
  var vals=[24,20,16,12,10,8,6,4],total=100,a=-Math.PI/2;
  vals.forEach(function(v,i){var sweep=v/total*Math.PI*2;
    ctx.beginPath();ctx.arc(85,85,74,a,a+sweep);ctx.arc(85,85,46,a+sweep,a,true);ctx.closePath();
    ctx.fillStyle=cols[i%cols.length];ctx.fill();a+=sweep;});
  ctx.fillStyle='#8e8e93';ctx.font='12px sans-serif';ctx.textAlign='center';ctx.fillText('合计',85,82);
  ctx.fillStyle='#1c1c1e';ctx.font='bold 16px sans-serif';ctx.fillText('126.50',85,103);
}
function openChartPalette(){
  var cur=chartPalette().id;
  openSheet('<div class="sheet-title">🎨 图表配色<button onclick="openSettings()">✕</button></div>'+
   '<div style="display:flex;justify-content:center;padding:2px 0 12px"><canvas id="palette-preview" width="170" height="170"></canvas></div>'+
   '<div class="palette-grid">'+CHART_PALETTES.map(function(p){
     return '<button class="palette-cell '+(p.id===cur?'on':'')+'" onclick="S.settings.chartPalette=\''+p.id+'\';save();openChartPalette()">'+
      '<span class="palette-name">'+p.name+(p.id===cur?'<i class="palette-check">✓</i>':'')+'</span>'+
      '<span class="palette-strip">'+p.colors.map(function(c){return '<i style="background:'+c+'"></i>';}).join('')+'</span></button>';
   }).join('')+'</div>'+
   '<div style="height:12px"></div><button class="btn" onclick="closeSheet();render();toast(\'图表配色已应用\')">保存</button>');
  setTimeout(drawPalettePreview,30);
}
/* 键盘设置 */
function kbSettings(){
  var k=(S&&S.settings&&S.settings.keyboard)||{};
  return {style:k.style||'default',height:k.height||1,font:k.font||20,
    formula:k.formula||'calc',order:k.order||'789',vibrate:k.vibrate!==false};
}
function keypadKeys(){
  var kb=kbSettings();
  var rows=kb.order==='123'?[['1','2','3'],['4','5','6'],['7','8','9']]:[['7','8','9'],['4','5','6'],['1','2','3']];
  if(kb.formula==='pm'){
    return rows[0].concat(['⌫'],rows[1],['+'],rows[2],['-'],['0','.','完成']);
  }
  return rows[0].concat(['÷'],rows[1],['×'],rows[2],['-'],['0','.','⌫','+'],['(',')','=','完成']);
}
function keypadHtml(onclickFn){
  var kb=kbSettings();
  var pad=Math.round(13*kb.height);
  return '<div class="keypad kb-'+kb.style+'" style="--kb-pad:'+pad+'px;--kb-fs:'+kb.font+'px">'+
   keypadKeys().map(function(k){
     var cls='÷×-+'.indexOf(k)>=0?'op':(k==='完成'?'eq wide':(k==='='||k==='('||k===')'?'op':''));
     if(kb.formula==='pm'&&k==='完成')cls='eq wide2';
     return '<button class="'+cls+'" onclick="'+onclickFn+'(\''+k+'\')">'+k+'</button>';
   }).join('')+'</div>';
}
var kbPreviewExpr='';
function kbPreviewPress(k){
  if(k==='⌫')kbPreviewExpr=kbPreviewExpr.slice(0,-1);
  else if(k==='='){var v=evalExpr(kbPreviewExpr);if(!isNaN(v))kbPreviewExpr=String(v);}
  else if(k!=='完成')kbPreviewExpr+=k;
  var el=$('kb-preview-amt');if(el)el.textContent=kbPreviewExpr||'0';
  if(kbSettings().vibrate&&navigator.vibrate)navigator.vibrate(10);
}
function setKb(key,val){S.settings.keyboard[key]=val;save();openKeyboardSettings();}
function openKeyboardSettings(){
  var kb=kbSettings();
  function seg(label,opts,cur,key){
    return '<div class="field"><label>'+label+'</label><div class="seg" style="margin:0;flex-wrap:wrap">'+
     opts.map(function(o){return '<button class="'+(cur===o[0]?'on':'')+'" onclick="setKb(\''+key+'\',\''+o[0]+'\')">'+o[1]+'</button>';}).join('')+'</div></div>';
  }
  openSheet('<div class="sheet-title">⌨️ 键盘样式<button onclick="openSettings()">✕</button></div>'+
   seg('按键样式',[['default','默认'],['borderless','无界'],['grid','方格'],['round','圆角'],['neu','拟物'],['outline','描边']],kb.style,'style')+
   '<div class="ios-list">'+
   '<div class="ios-row"><span class="k">按键高度</span><input class="kb-range" type="range" min="0.7" max="1.4" step="0.05" value="'+kb.height+'" oninput="S.settings.keyboard.height=parseFloat(this.value);save();refreshKbPreview()"></div>'+
   '<div class="ios-row"><span class="k">数字字体大小</span><input class="kb-range" type="range" min="16" max="26" step="1" value="'+kb.font+'" oninput="S.settings.keyboard.font=parseInt(this.value);save();refreshKbPreview()"></div>'+
   '</div>'+
   seg('计算公式',[['calc','计算器'],['pm','+ −']],kb.formula,'formula')+
   seg('数字排序',[['123','123…789'],['789','789…123']],kb.order,'order')+
   '<div class="ios-list"><div class="ios-row"><span class="k">按键震动</span>'+
   switchHtml(kb.vibrate,"S.settings.keyboard.vibrate=!kbSettings().vibrate;save();openKeyboardSettings()")+'</div></div>'+
   '<div class="field"><label>键盘预览</label><div class="amt-display" style="padding:0 4px"><div class="big" id="kb-preview-amt" style="font-size:30px">'+esc(kbPreviewExpr||'0')+'</div></div>'+
   '<div id="kb-preview">'+keypadHtml('kbPreviewPress')+'</div></div>'+
   '<button class="btn" onclick="openSettings();toast(\'键盘设置已保存\')">保存</button>');
}
function refreshKbPreview(){
  var el=$('kb-preview');if(el)el.innerHTML=keypadHtml('kbPreviewPress');
}
/* 图标样式 */
var ICON_STYLES=[['hand','手绘'],['fine','精美'],['line','线性'],['3d','3D'],['face','面性']];
var ICON_DECORS=[['default','默认'],['rounded','圆角'],['circle','圆形']];
function iconStyleClass(){
  var st=S&&S.settings?S.settings:{};
  return 'icstyle-'+(st.iconStyle||'hand')+' decor-'+(st.iconDecor||'default');
}
function openIconStyle(){
  var st=S.settings,cur=st.iconStyle||'hand',decor=st.iconDecor||'default';
  var samples=['🎬','🐰','🎓','🍷','🚗','🏠'];
  openSheet('<div class="sheet-title">🎭 图标样式<button onclick="openSettings()">✕</button></div>'+
   '<div class="field"><label>装饰</label><div class="seg" style="margin:0">'+
   ICON_DECORS.map(function(d){return '<button class="'+(decor===d[0]?'on':'')+'" onclick="S.settings.iconDecor=\''+d[0]+'\';save();openIconStyle()">📷 '+d[1]+'</button>';}).join('')+'</div></div>'+
   '<div class="field"><label>风格</label><div class="iconstyle-grid">'+
   ICON_STYLES.map(function(s){
     return '<button class="iconstyle-cell '+(cur===s[0]?'on':'')+'" onclick="S.settings.iconStyle=\''+s[0]+'\';save();openIconStyle()">'+
      '<span class="iconstyle-samples">'+samples.map(function(e){
        return '<span class="cat-ic icstyle-'+s[0]+' decor-'+decor+'">'+e+'</span>';}).join('')+'</span>'+
      '<span class="iconstyle-name">'+s[1]+'</span></button>';
   }).join('')+'</div></div>'+
   '<div class="small" style="margin-bottom:12px">图标样式作用于分类图标（账单列表、记一笔分类、分类管理、统计分类）。</div>'+
   '<button class="btn" onclick="closeSheet();render();toast(\'图标样式已应用\')">保存</button>');
}
/* 主按钮动作 */
var FAB_ACTIONS=[['ai','AI记账','✨','说一句话，AI 解析后确认记账'],
 ['classic','经典记账','🧾','手动填写备注、分类和金额'],
 ['text','文本记账','✏️','一句话文本输入，本地/AI 解析记账'],
 ['template','模板记账','📋','从最近账单模板快速复制记账']];
var FAB_LONG_ACTIONS=[['switch','切换','🔀','长按弹出记账方式选择']].concat(FAB_ACTIONS);
function fabActionLabel(list,v){
  for(var i=0;i<list.length;i++)if(list[i][0]===v)return list[i][1];
  return list[0][1];
}
function runFabAction(action){
  if(action==='ai')openAiChat('record');
  else if(action==='text')openTextRecord();
  else if(action==='template')openTemplateRecord();
  else openTx(null);
}
function openFabMenu(){
  pickOption('记账方式',FAB_ACTIONS.map(function(a){
    return {v:a[0],label:a[1],icon:a[2],sub:a[3]};}),null,function(v){runFabAction(v);});
}
function pickFabAction(longPress){
  var list=longPress?FAB_LONG_ACTIONS:FAB_ACTIONS;
  var key=longPress?'fabLongAction':'fabAction';
  pickOption(longPress?'长按主按钮动作':'主按钮动作',list.map(function(a){
    return {v:a[0],label:a[1],icon:a[2],sub:a[3]};}),S.settings[key],function(v){
      S.settings[key]=v;save();openSettings();toast('主按钮动作已保存');});
}
function openTextRecord(){
  openSheet('<div class="sheet-title">✏️ 文本记账<button onclick="closeSheet()">✕</button></div>'+
   '<div class="small" style="margin-bottom:11px">一句话写清事项和金额，解析后会给你确认再记账。配置了 AI 时用 AI 解析，没配置用本地解析。</div>'+
   '<div class="field"><input id="text-record-input" placeholder="如：午饭花了 35 / 打车 42 / 工资到账 12000" onkeydown="if(event.key===\'Enter\')submitTextRecord()"></div>'+
   '<div class="chips" style="margin-bottom:13px">'+
   ['奶茶 18','打车 42','工资到账 12000'].map(function(x){
     return '<button class="chip" onclick="document.getElementById(\'text-record-input\').value=\''+x+'\'">'+x+'</button>';}).join('')+'</div>'+
   '<button class="btn" onclick="submitTextRecord()">解析并记账</button>');
  setTimeout(function(){var el=$('text-record-input');if(el)el.focus();},60);
}
function submitTextRecord(){
  var el=$('text-record-input');var text=el?el.value.trim():'';
  if(!text){toast('先输入一句话，如：午饭 35');return;}
  aiSession=newAiSession('record');
  aiSession.msgs.push({role:'user',content:text});
  aiBusy=true;drawAiChat();
  aiParseRecord(text,function(err,parsed){
    aiBusy=false;
    if(err||!parsed){
      pushAi('assistant','我没解析出金额。再说具体一点？比如「午饭 35」或「工资到账 12000」。');
      return;
    }
    aiSession.pendingTx=parsed;aiSession.mode='chat';
    pushAi('assistant','解析好了，确认一下这笔账：');
  });
}
function openTemplateRecord(){
  var seen={},list=[];
  displayTxs().forEach(function(t){
    if(t.type!=='expense'&&t.type!=='income')return;
    var key=t.type+'|'+t.cat1+'|'+t.cat2+'|'+t.remark+'|'+t.account;
    if(seen[key])return;seen[key]=1;list.push(t);
  });
  list=list.slice(0,20);
  openSheet('<div class="sheet-title">📋 模板记账<button onclick="closeSheet()">✕</button></div>'+
   '<div class="small" style="margin-bottom:11px">点一条最近账单作为模板，复制为今天的新账单，可再改金额保存。</div>'+
   (list.length?'<div class="card" style="margin:0">'+list.map(function(t){
     return '<div class="tx" data-id="'+esc(t.id)+'" onclick="closeSheet();copyTx(this.dataset.id)">'+
      '<div class="ic '+iconStyleClass()+'" style="background:'+safeColor(CAT_BG[t.cat1],'rgba(255,231,170,.55)')+'">'+esc(catIcon(t.cat1))+'</div>'+
      '<div class="mid"><div class="t1">'+esc(t.cat1+(t.cat2?' · '+t.cat2:''))+'</div>'+
      '<div class="t2">'+esc([t.account,t.remark].filter(Boolean).join('  '))+'</div></div>'+
      '<div class="amt '+(t.type==='expense'?'exp':'inc')+'">'+(t.type==='expense'?'-':'+')+esc(moneyText(t.amount,t.currency))+'</div></div>';
   }).join('')+'</div>':'<div class="empty">还没有可作模板的账单<br>先记几笔，模板会从最近账单生成</div>'));
}
/* 攒一笔：标记账户金额为目标资金，不挪动资金 */
function goalById(id){
  for(var i=0;i<S.goals.length;i++)if(S.goals[i].id===id)return S.goals[i];
  return null;
}
function syncSaveAllocation(t,dir){
  if(!t||t.type!=='save')return;
  var g=goalById(t.goalId);if(!g)return;
  if(!Array.isArray(g.allocations))g.allocations=[];
  if(dir<0){
    g.allocations=g.allocations.filter(function(a){return a.txId!==t.id;});
  }else{
    g.allocations=g.allocations.filter(function(a){return a.txId!==t.id;});
    g.allocations.push({account:t.account,amount:t.amount,currency:t.currency||'CNY',txId:t.id,date:t.date});
  }
}
function pickSaveGoal(isEdit){
  syncTxForm();
  if(!S.goals.length){toast('还没有攒钱目标，先到「我的 → 目标管理」新增');return;}
  pickOption('选择攒钱目标',S.goals.map(function(g){
    return {v:g.id,label:g.name,icon:g.icon||'🎯',
      sub:'已攒 ¥'+fmt0(goalSaved(g))+' / ¥'+fmt0(g.target)};}),form.goalId,function(v){
      form.goalId=v;var g=goalById(v);form.cat2=g?g.name:'';
      drawTxForm(isEdit);});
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
  var copy=JSON.parse(JSON.stringify(S));
  if(copy.settings&&copy.settings.ai)copy.settings.ai.key='';
  saveFileNative('账房先生-备份-'+todayStr()+'.json',JSON.stringify(copy,null,1),'application/json');
  closeSheet();
}
function csvCell(v){
  v=String(v==null?'':v);
  if(/^[=+@\t\r]/.test(v)||/^-(?!\d)/.test(v))v="'"+v;
  return /[",\n\r]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;
}
function exportCSV(){
  refreshRefundMap();
  var head=['id','日期','类型','金额','币种','汇率','扣款币种','扣款金额','入账币种','入账金额','一级分类','二级分类','账户','转入账户','备注','商家','标签','报销状态','退款关联id','已退款金额','净支出','目标id'];
  var typeName={expense:'支出',income:'收入',transfer:'转账',save:'攒一笔',loan:'借款',refund:'退款',adjust:'余额调整'};
  var reimbName={none:'',pending:'待报销',done:'已报销'};
  var lines=[head.join(',')].concat(sortedTxs().slice().reverse().map(function(t){
    var linked=t.refundOf?txById(t.refundOf):null;
    return [t.origId||t.id,t.date,typeName[t.type]||t.type,t.amount,t.currency||'CNY',t.rate||1,
      t.settleCurrency||t.currency||'CNY',t.settleAmount!==undefined?t.settleAmount:t.amount,
      t.toSettleCurrency||t.currency||'CNY',t.toSettleAmount!==undefined?t.toSettleAmount:t.amount,
      t.cat1,t.cat2,t.account,t.toAccount||'',t.remark,t.merchant,(t.tags||[]).join(';'),reimbName[t.reimburse]||'',
      linked?(linked.origId||linked.id):'',
      t.type==='expense'?refundedOf(t):'',
      t.type==='expense'?netExp(t):'',
      t.goalId||''].map(csvCell).join(',');}));
  saveFileNative('账房先生-账单-'+todayStr()+'.csv','\ufeff'+lines.join('\n'),'text/csv');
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
function parseImportCSV(text){
  var rows=parseCSV(text);
  if(!rows.length||!rows[0])throw new Error('CSV 文件为空');
  var head=rows[0],idx={};
  head.forEach(function(h,i){idx[h.trim()]=i;});
  if(idx['金额']===undefined)throw new Error('CSV 缺少「金额」列，请使用本 app 导出的 CSV 格式');
  var exist={};S.txs.forEach(function(t){exist[t.id]=1;if(t.origId)exist['o_'+t.origId]=1;});
  var typeMap={'支出':'expense','收入':'income','转账':'transfer','攒一笔':'save','借款':'loan','退款':'refund','余额调整':'adjust'};
  var reimbMap={'待报销':'pending','已报销':'done'};
  var items=[],pendingLinks=[],skipped=0;
  for(var i=1;i<rows.length;i++){
    var r=rows[i];if(r.length<4)continue;
    var id=idx['id']!==undefined?(r[idx['id']]||''):'';
    if(id&&(exist[id]||exist['o_'+id])){skipped++;continue;}
    var cur=(idx['币种']!==undefined&&r[idx['币种']])?r[idx['币种']]:'CNY';
    var amt=Math.abs(parseFloat(r[idx['金额']])||0);
    if(!amt){skipped++;continue;}
    var tType=typeMap[r[idx['类型']]]||'expense';
    var cat2=idx['二级分类']!==undefined?(r[idx['二级分类']]||''):'';
    var goalId=idx['目标id']!==undefined?(r[idx['目标id']]||''):'';
    if(tType==='save'&&!goalId&&cat2){
      var mg=S.goals.filter(function(g){return g.name===cat2;})[0];
      if(mg)goalId=mg.id;
    }
    var t={id:uid('t'),origId:id,date:(idx['日期']!==undefined&&r[idx['日期']])?r[idx['日期']]:nowStr(),
      type:tType,amount:amt,
      currency:cur,rate:parseFloat(idx['汇率']!==undefined?r[idx['汇率']]:'')||rateOf(cur),
      settleCurrency:(idx['扣款币种']!==undefined&&r[idx['扣款币种']])?r[idx['扣款币种']]:cur,
      settleAmount:idx['扣款金额']!==undefined&&r[idx['扣款金额']]!==''?Math.abs(parseFloat(r[idx['扣款金额']])||0):amt,
      toCurrency:cur,toAmount:amt,
      toSettleCurrency:(idx['入账币种']!==undefined&&r[idx['入账币种']])?r[idx['入账币种']]:cur,
      toSettleAmount:idx['入账金额']!==undefined&&r[idx['入账金额']]!==''?Math.abs(parseFloat(r[idx['入账金额']])||0):amt,
      cat1:(idx['一级分类']!==undefined&&r[idx['一级分类']])?r[idx['一级分类']]:'其他支出',cat2:cat2,
      account:idx['账户']!==undefined?(r[idx['账户']]||''):'',toAccount:idx['转入账户']!==undefined?(r[idx['转入账户']]||''):'',
      remark:idx['备注']!==undefined?(r[idx['备注']]||''):'',merchant:idx['商家']!==undefined?(r[idx['商家']]||''):'',
      tags:(idx['标签']!==undefined?(r[idx['标签']]||''):'').split(';').filter(Boolean),
      reimburse:reimbMap[idx['报销状态']!==undefined?r[idx['报销状态']]:'']||'none',
      goalId:goalId,refundOf:'',noMatch:false};
    if(id){exist[id]=1;exist['o_'+id]=1;}
    items.push(t);
    var linkId=idx['退款关联id']!==undefined?r[idx['退款关联id']]:'';
    if(linkId)pendingLinks.push([t,linkId]);
  }
  return {items:items,pendingLinks:pendingLinks,skipped:skipped};
}
function commitImportCSV(parsed,updateBalances){
  parsed.items.forEach(function(t){
    if(!updateBalances)t.balanceApplied=false;
    S.txs.push(t);
    if(updateBalances){
      applyBalance(t,1);
      syncSaveAllocation(t,1);
    }
  });
  parsed.pendingLinks.forEach(function(pair){
    var target=S.txs.filter(function(x){return x.id===pair[1]||x.origId===pair[1];})[0];
    if(target&&target.type==='expense')pair[0].refundOf=target.id;
  });
  /* 导入的分类补进分类管理 */
  S.txs.forEach(function(t){
    var list=t.type==='income'?S.cats.inc:(t.type==='expense'?S.cats.exp:null);
    if(!list||!t.cat1)return;
    var found=null;
    list.forEach(function(c){if(c.name===t.cat1)found=c;});
    if(!found){found={name:t.cat1,icon:CAT_ICON[t.cat1]||'🧾',subs:[]};list.push(found);}
    if(t.cat2&&found.subs.indexOf(t.cat2)<0)found.subs.push(t.cat2);
  });
  matchRefunds(S.txs);
  save();render();
  toast('导入完成：新增 '+parsed.items.length+' 笔，跳过重复 '+parsed.skipped+' 笔');
}
function handleImport(file){
  var reader=new FileReader();
  reader.onload=function(){
    try{
      var text=reader.result;
      if(/^\s*\{/.test(text)){
        var data=JSON.parse(text);
        if(data.accounts&&data.txs){
          confirmDialog('导入备份','导入完整备份将覆盖当前全部数据，确定吗？','覆盖导入',true,function(){
            loadCorruptRaw=null;loadErrorMsg='';
            S=migrate(data);save();render();toast('备份已恢复，共 '+S.txs.length+' 笔');
          });
          return;
        }
        throw new Error('JSON 格式不对');
      }
      var parsed=parseImportCSV(text);
      if(!parsed.items.length){
        toast('没有可导入的新账单（跳过 '+parsed.skipped+' 笔）');return;
      }
      showDialog({
        title:'导入 CSV 账单',
        msg:'检测到 '+parsed.items.length+' 笔新账单'+(parsed.skipped?'（跳过 '+parsed.skipped+' 笔重复/无效）':'')+'，是否同步更新账户余额？',
        okText:'确认导入',
        extraHtml:'<label style="display:flex;align-items:center;gap:8px;justify-content:center;font-size:13.5px;margin-top:8px"><input type="checkbox" id="imp-apply-bal" checked> 同步更新账户余额与攒钱目标</label>',
        onOk:function(){
          var applyBal=!!($('imp-apply-bal')&&$('imp-apply-bal').checked);
          commitImportCSV(parsed,applyBal);
        }
      });
    }catch(e){toast('导入失败：'+e.message);}
  };
  reader.readAsText(file);
}
if($('icon-file'))$('icon-file').addEventListener('change',function(e){
  if(e.target.files&&e.target.files[0])handleIconFile(e.target.files[0]);
  e.target.value='';
});
$('import-file').addEventListener('change',function(e){
  if(e.target.files&&e.target.files[0])handleImport(e.target.files[0]);
  e.target.value='';
});
/* 主按钮（记一笔）：单击/长按动作在设置里可选 */
var fabTimer=null,fabLongAt=0;
(function(){
  var fab=$('fab');
  fab.addEventListener('touchstart',function(){
    clearTimeout(fabTimer);
    fabTimer=setTimeout(function(){
      fabLongAt=Date.now();
      if(navigator.vibrate)navigator.vibrate(15);
      var act=(S&&S.settings&&S.settings.fabLongAction)||'switch';
      if(act==='switch')openFabMenu();else runFabAction(act);
    },500);
  },{passive:true});
  ['touchend','touchmove','touchcancel'].forEach(function(ev){
    fab.addEventListener(ev,function(){clearTimeout(fabTimer);},{passive:true});
  });
  fab.addEventListener('contextmenu',function(e){e.preventDefault();});
  fab.onclick=function(){
    if(Date.now()-fabLongAt<700)return;
    runFabAction((S&&S.settings&&S.settings.fabAction)||'classic');
  };
})();
load();
if(loadCorruptRaw!==null){
  render();
  showDialog({
    title:'本地数据读取失败',
    msg:'检测到本地账单数据异常（'+loadErrorMsg+'）。原数据未被覆盖，已额外备份至 myacct_v1_backup_corrupt。请先导出原始备份后再重置或导入 JSON 恢复。',
    okText:'清空并重新开始',
    cancelText:'暂不清空',
    danger:true,
    extraHtml:'<button class="btn ghost" style="margin-top:8px" onclick="exportCorruptBackup()">导出原始损坏数据</button>',
    onOk:function(){resetAfterCorrupt();}
  });
}else{
  var bootGenerated=processSubscriptions();
  render();
  if(bootGenerated.length)
    toast('订阅到期已自动记账 '+bootGenerated.length+' 笔：'+
      bootGenerated.map(function(g){return g.sub.name;}).join('、'));
  scheduleSubReminders();
  checkSubRemindersOnOpen();
  setInterval(function(){
    var gen=processSubscriptions();
    if(gen.length){
      render();
      toast('订阅到期已自动记账 '+gen.length+' 笔');
      scheduleSubReminders();
    }
  },3600000);
  refreshFx(false,function(ok){if(ok)render();});
}
