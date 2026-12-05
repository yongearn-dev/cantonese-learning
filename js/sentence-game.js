/* 句式頁「🔀 重組句子」：限時計分＋拖拉排句
   - 3 組題庫，每組 20 句；每次挑戰抽 10 題（盡量抽未做過嗰啲），每題 2 分，滿分 20
   - 拖拉：卡牌可以由卡牌池拖入答案列、喺答案列左右拖動調位、拖返出卡牌池；點擊亦可（手機／鍵盤）
   - 計分：APP_AWARD(n)、APP_LOGHIST(score,'sc')（score-bridge.js）
   - 入口：app.js buildSentence() 喺「重組句子」模式呼叫 window.scShow(box)；離開呼叫 window.scLeave()
   - 題庫格式：p = [[詞, 粵拼], ...]（正確次序）；th = 泰文；alt = 其他同樣正確嘅排法（可選）
   - 想改時限：改每組嘅 sec（秒）。 */
(function(){
'use strict';

var PTS=2,PER=10;
var SETS=[
 {id:'a',icon:'🌱',name:'第一組・基本句',jp:'dai6 jat1 zou2 · gei1 bun2 geoi3',sec:300,items:[
  {p:[['媽媽','maa1 maa1'],['帶','daai3'],['仔仔','zai2 zai2'],['出街','ceot1 gaai1']],th:'แม่พาลูกไปเที่ยวข้างนอก'},
  {p:[['我','ngo5'],['今日','gam1 jat6'],['去','heoi3'],['學校','hok6 haau6']],th:'วันนี้ฉันไปโรงเรียน',alt:['今日我去學校']},
  {p:[['爸爸','baa4 baa1'],['喺','hai2'],['屋企','uk1 kei2'],['睇','tai2'],['報紙','bou3 zi2']],th:'พ่ออ่านหนังสือพิมพ์อยู่ที่บ้าน'},
  {p:[['家姐','gaa1 ze1'],['飲','jam2'],['咗','zo2'],['一杯','jat1 bui1'],['水','seoi2']],th:'พี่สาวดื่มน้ำไปหนึ่งแก้ว'},
  {p:[['弟弟','dai6 dai2'],['買','maai5'],['咗','zo2'],['三個','saam1 go3'],['麵包','min6 baau1']],th:'น้องชายซื้อขนมปังไปสามชิ้น'},
  {p:[['婆婆','po4 po2'],['喺','hai2'],['公園','gung1 jyun2'],['散步','saan3 bou6']],th:'คุณยายเดินเล่นอยู่ที่สวนสาธารณะ'},
  {p:[['我','ngo5'],['想','soeng2'],['食','sik6'],['炒飯','caau2 faan6']],th:'ฉันอยากกินข้าวผัด'},
  {p:[['老師','lou5 si1'],['教','gaau3'],['我哋','ngo5 dei6'],['廣東話','gwong2 dung1 waa2']],th:'ครูสอนภาษากวางตุ้งให้พวกเรา'},
  {p:[['佢','keoi5'],['每日','mui5 jat6'],['坐','co5'],['巴士','baa1 si2'],['返工','faan1 gung1']],th:'เขานั่งรถบัสไปทำงานทุกวัน',alt:['每日佢坐巴士返工']},
  {p:[['小朋友','siu2 pang4 jau5'],['喺','hai2'],['課室','fo3 sat1'],['做功課','zou6 gung1 fo3']],th:'เด็ก ๆ ทำการบ้านอยู่ในห้องเรียน'},
  /* ── 新增 ── */
  {p:[['我','ngo5'],['喺','hai2'],['公司','gung1 si1'],['返工','faan1 gung1']],th:'ฉันทำงานที่บริษัท'},
  {p:[['哥哥','go4 go1'],['喺','hai2'],['公園','gung1 jyun2'],['打','daa2'],['籃球','laam4 kau4']],th:'พี่ชายเล่นบาสเกตบอลที่สวนสาธารณะ'},
  {p:[['阿姨','aa3 ji4'],['煮','zyu2'],['咗','zo2'],['一碗','jat1 wun2'],['湯','tong1']],th:'คุณน้าต้มซุปไปหนึ่งชาม'},
  {p:[['我哋','ngo5 dei6'],['坐','co5'],['地鐵','dei6 tit3'],['去','heoi3'],['旺角','wong6 gok3']],th:'พวกเรานั่งรถไฟใต้ดินไปมงก๊ก'},
  {p:[['阿爺','aa3 je4'],['喺','hai2'],['花園','faa1 jyun2'],['種','zung3'],['花','faa1']],th:'คุณปู่ปลูกดอกไม้ที่สวน'},
  {p:[['我','ngo5'],['好','hou2'],['鍾意','zung1 ji3'],['食','sik6'],['雪糕','syut3 gou1']],th:'ฉันชอบกินไอศกรีมมาก'},
  {p:[['呢度','ni1 dou6'],['有','jau5'],['一間','jat1 gaan1'],['銀行','ngan4 hong4']],th:'ที่นี่มีธนาคารหนึ่งแห่ง'},
  {p:[['佢','keoi5'],['著','zoek3'],['咗','zo2'],['一件','jat1 gin6'],['白色','baak6 sik1'],['衫','saam1']],th:'เขาใส่เสื้อสีขาวหนึ่งตัว'},
  {p:[['妹妹','mui6 mui2'],['聽','teng1'],['緊','gan2'],['音樂','jam1 ngok6']],th:'น้องสาวกำลังฟังเพลง'},
  {p:[['我','ngo5'],['要','jiu3'],['一杯','jat1 bui1'],['凍檸茶','dung3 ning4 caa4']],th:'ขอชามะนาวเย็นหนึ่งแก้ว'}
 ]},
 {id:'b',icon:'🌿',name:'第二組・日常句',jp:'dai6 ji6 zou2 · jat6 soeng4 geoi3',sec:360,items:[
  {p:[['我','ngo5'],['琴日','kam4 jat6'],['喺','hai2'],['屋企','uk1 kei2'],['休息','jau1 sik1']],th:'เมื่อวานฉันพักผ่อนอยู่ที่บ้าน',alt:['琴日我喺屋企休息']},
  {p:[['佢','keoi5'],['今日','gam1 jat6'],['冇','mou5'],['返','faan1'],['學校','hok6 haau6']],th:'วันนี้เขาไม่ได้ไปโรงเรียน',alt:['今日佢冇返學校']},
  {p:[['你','nei5'],['星期日','sing1 kei4 jat6'],['去唔去','heoi3 m4 heoi3'],['行山','haang4 saan1'],['呀','aa3']],th:'วันอาทิตย์คุณจะไปเดินเขาไหม',alt:['星期日你去唔去行山呀']},
  {p:[['呢本','ni1 bun2'],['書','syu1'],['幾多','gei2 do1'],['錢','cin2'],['呀','aa3']],th:'หนังสือเล่มนี้ราคาเท่าไร'},
  {p:[['我哋','ngo5 dei6'],['晏晝','aan3 zau3'],['喺','hai2'],['茶餐廳','caa4 caan1 teng1'],['食飯','sik6 faan6']],th:'พวกเรากินข้าวเที่ยงที่ร้านชาจั๊นเทง',alt:['晏晝我哋喺茶餐廳食飯']},
  {p:[['阿媽','aa3 maa1'],['喺','hai2'],['街市','gaai1 si5'],['買','maai5'],['咗','zo2'],['啲菜','di1 coi3']],th:'แม่ซื้อผักที่ตลาดสด'},
  {p:[['佢','keoi5'],['唔','m4'],['鍾意','zung1 ji3'],['食','sik6'],['辣嘅','laat6 ge3'],['嘢','je5']],th:'เขาไม่ชอบกินของเผ็ด'},
  {p:[['請問','cing2 man6'],['洗手間','sai2 sau2 gaan1'],['喺','hai2'],['邊度','bin1 dou6'],['呀','aa3']],th:'ขอถามหน่อย ห้องน้ำอยู่ที่ไหน'},
  {p:[['我','ngo5'],['想','soeng2'],['買','maai5'],['一部','jat1 bou6'],['新手機','san1 sau2 gei1']],th:'ฉันอยากซื้อโทรศัพท์มือถือเครื่องใหม่'},
  {p:[['阿明','aa3 ming4'],['比','bei2'],['我','ngo5'],['高','gou1'],['好多','hou2 do1']],th:'อาหมิงสูงกว่าฉันมาก'},
  /* ── 新增 ── */
  {p:[['我','ngo5'],['琴日','kam4 jat6'],['見到','gin3 dou2'],['一個','jat1 go3'],['老朋友','lou5 pang4 jau5']],th:'เมื่อวานฉันเจอเพื่อนเก่าคนหนึ่ง',alt:['琴日我見到一個老朋友']},
  {p:[['你','nei5'],['幾點','gei2 dim2'],['放學','fong3 hok6'],['呀','aa3']],th:'คุณเลิกเรียนกี่โมง'},
  {p:[['我','ngo5'],['搭','daap3'],['巴士','baa1 si2'],['返','faan1'],['屋企','uk1 kei2']],th:'ฉันนั่งรถบัสกลับบ้าน'},
  {p:[['呢件','ni1 gin6'],['衫','saam1'],['太','taai3'],['貴','gwai3'],['喇','laa3']],th:'เสื้อตัวนี้แพงเกินไปแล้ว'},
  {p:[['佢','keoi5'],['煮','zyu2'],['嘅','ge3'],['餸','sung3'],['好好食','hou2 hou2 sik6']],th:'อาหารที่เขาทำอร่อยมาก'},
  {p:[['星期六','sing1 kei4 luk6'],['我哋','ngo5 dei6'],['去','heoi3'],['睇','tai2'],['戲','hei3']],th:'วันเสาร์พวกเราไปดูหนัง',alt:['我哋星期六去睇戲']},
  {p:[['唔該','m4 goi1'],['你','nei5'],['畀','bei2'],['我','ngo5'],['一張','jat1 zoeng1'],['紙','zi2']],th:'รบกวนให้กระดาษฉันหนึ่งแผ่น'},
  {p:[['醫生','ji1 sang1'],['話','waa6'],['我','ngo5'],['要','jiu3'],['多啲','do1 di1'],['休息','jau1 sik1']],th:'หมอบอกว่าฉันต้องพักผ่อนให้มากขึ้น'},
  {p:[['我','ngo5'],['冇','mou5'],['帶','daai3'],['雨遮','jyu5 ze1'],['出街','ceot1 gaai1']],th:'ฉันไม่ได้เอาร่มออกไปข้างนอก'},
  {p:[['佢','keoi5'],['幾時','gei2 si4'],['返嚟','faan1 lai4'],['呀','aa3']],th:'เขาจะกลับมาเมื่อไหร่'}
 ]},
 {id:'c',icon:'🌳',name:'第三組・進階句',jp:'dai6 saam1 zou2 · zeon3 gaai1 geoi3',sec:420,items:[
  {p:[['我','ngo5'],['同','tung4'],['朋友','pang4 jau5'],['一齊','jat1 cai4'],['去','heoi3'],['食飯','sik6 faan6']],th:'ฉันไปกินข้าวกับเพื่อน'},
  {p:[['佢','keoi5'],['而家','ji4 gaa1'],['喺','hai2'],['廚房','cyu4 fong2'],['煮','zyu2'],['緊','gan2'],['飯','faan6']],th:'ตอนนี้เขากำลังหุงข้าวอยู่ในครัว',alt:['而家佢喺廚房煮緊飯']},
  {p:[['老師','lou5 si1'],['畀','bei2'],['咗','zo2'],['一本','jat1 bun2'],['書','syu1'],['我','ngo5']],th:'ครูให้หนังสือฉันหนึ่งเล่ม',alt:['老師畀咗我一本書']},
  {p:[['因為','jan1 wai6'],['落雨','lok6 jyu5'],['所以','so2 ji5'],['我哋','ngo5 dei6'],['唔','m4'],['出街','ceot1 gaai1']],th:'เพราะฝนตก พวกเราจึงไม่ออกไปข้างนอก'},
  {p:[['我','ngo5'],['食完','sik6 jyun4'],['飯','faan6'],['之後','zi1 hau6'],['去','heoi3'],['洗碗','sai2 wun2']],th:'หลังกินข้าวเสร็จฉันไปล้างจาน'},
  {p:[['我','ngo5'],['阿爺','aa3 je4'],['行','haang4'],['得','dak1'],['好','hou2'],['慢','maan6']],th:'คุณปู่ของฉันเดินช้ามาก'},
  {p:[['呢度','ni1 dou6'],['有','jau5'],['好多','hou2 do1'],['人','jan4'],['喺度','hai2 dou6'],['排隊','paai4 deoi2']],th:'ที่นี่มีคนมากมายกำลังต่อคิวอยู่'},
  {p:[['如果','jyu4 gwo2'],['聽日','ting1 jat6'],['唔','m4'],['落雨','lok6 jyu5'],['我','ngo5'],['就','zau6'],['去','heoi3'],['行山','haang4 saan1']],th:'ถ้าพรุ่งนี้ฝนไม่ตก ฉันก็จะไปเดินเขา'},
  {p:[['我','ngo5'],['從來','cung4 loi4'],['都','dou1'],['冇','mou5'],['食過','sik6 gwo3'],['榴槤','lau4 lin4']],th:'ฉันไม่เคยกินทุเรียนมาก่อนเลย'},
  {p:[['呢個','ni1 go3'],['問題','man6 tai4'],['比','bei2'],['嗰個','go2 go3'],['難','naan4'],['好多','hou2 do1']],th:'ปัญหานี้ยากกว่าข้อนั้นมาก'},
  /* ── 新增 ── */
  {p:[['雖然','seoi1 jin4'],['天氣','tin1 hei3'],['唔好','m4 hou2'],['我哋','ngo5 dei6'],['都','dou1'],['要','jiu3'],['去','heoi3']],th:'แม้อากาศไม่ดี พวกเราก็ต้องไป'},
  {p:[['我','ngo5'],['學','hok6'],['咗','zo2'],['廣東話','gwong2 dung1 waa2'],['兩年','loeng5 nin4'],['喇','laa3']],th:'ฉันเรียนภาษากวางตุ้งมาสองปีแล้ว'},
  {p:[['佢','keoi5'],['一邊','jat1 bin1'],['食飯','sik6 faan6'],['一邊','jat1 bin1'],['睇','tai2'],['電視','din6 si6']],th:'เขากินข้าวไปด้วยดูทีวีไปด้วย'},
  {p:[['我','ngo5'],['冇','mou5'],['你','nei5'],['咁','gam3'],['高','gou1']],th:'ฉันไม่สูงเท่าคุณ'},
  {p:[['請','cing2'],['你','nei5'],['再','zoi3'],['講','gong2'],['一次','jat1 ci3']],th:'ช่วยพูดอีกครั้งหนึ่ง'},
  {p:[['我','ngo5'],['同','tung4'],['家姐','gaa1 ze1'],['去','heoi3'],['街市','gaai1 si5'],['買','maai5'],['菜','coi3']],th:'ฉันกับพี่สาวไปซื้อผักที่ตลาด'},
  {p:[['佢','keoi5'],['話','waa6'],['聽日','ting1 jat6'],['會','wui5'],['落雨','lok6 jyu5']],th:'เขาบอกว่าพรุ่งนี้ฝนจะตก'},
  {p:[['我','ngo5'],['淨係','zing6 hai6'],['食','sik6'],['咗','zo2'],['一個','jat1 go3'],['麵包','min6 baau1']],th:'ฉันกินขนมปังไปแค่ชิ้นเดียว'},
  {p:[['唔使','m4 sai2'],['擔心','daam1 sam1'],['我','ngo5'],['會','wui5'],['幫','bong1'],['你','nei5']],th:'ไม่ต้องกังวล ฉันจะช่วยคุณ'},
  {p:[['呢間','ni1 gaan1'],['餐廳','caan1 teng1'],['嘅','ge3'],['點心','dim2 sam1'],['好','hou2'],['出名','ceot1 meng2']],th:'ติ่มซำของร้านอาหารนี้มีชื่อเสียงมาก'}
 ]}
];

var C={view:'menu',set:0,q:[],i:0,tokens:[],pool:[],ans:[],checked:false,ok:false,score:0,total:0,left:0,used:0,results:[],timer:null,jyut:true,timeout:false,newBest:false,box:null,drag:null};

function byId(id){return document.getElementById(id);}
function lsGet(k){try{return JSON.parse(localStorage.getItem(k)||'null');}catch(e){return null;}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
function stop(){if(C.timer){clearInterval(C.timer);C.timer=null;}}
function fmt(s){s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');}
function full(it){return it.p.map(function(x){return x[0];}).join('');}
function fullJ(it){return it.p.map(function(x){return x[1];}).join(' ');}
function accepts(it){return [full(it)].concat(it.alt||[]);}
function rb(zh,jp){return (typeof jyRuby==='function')?jyRuby(zh,jp):zh;}
function addTotal(n){if(typeof APP_AWARD==='function')APP_AWARD(n);else if(window.APP_AWARD)window.APP_AWARD(n);}
function playing(){return S.tab==='sentence'&&S.ssMode==='game';}

/* 抽 PER 題：盡量抽未做過嘅，全部做過就重新計 */
function pick(set){
  var n=set.items.length,key='sc_seen_'+set.id;
  var seen=lsGet(key)||[];
  var unseen=[],all=[];
  for(var i=0;i<n;i++){all.push(i);if(seen.indexOf(i)<0)unseen.push(i);}
  var chosen=shuffleArr(unseen).slice(0,PER);
  if(chosen.length<PER){
    var rest=all.filter(function(i){return chosen.indexOf(i)<0;});
    chosen=chosen.concat(shuffleArr(rest).slice(0,PER-chosen.length));
    lsSet(key,chosen.slice());
  }else lsSet(key,seen.filter(function(i){return i<n;}).concat(chosen));
  return shuffleArr(chosen).map(function(i){return set.items[i];});
}
function shuffleArr(a){return (typeof shuffle==='function')?shuffle(a):a.slice().sort(function(){return Math.random()-.5;});}

function start(idx){
  var set=SETS[idx];
  stop();cancelDrag();
  C.set=idx;C.q=pick(set);C.i=0;C.score=0;C.results=[];
  C.total=set.sec;C.left=set.sec;C.used=0;C.timeout=false;C.newBest=false;C.view='run';
  newQ();
  C.timer=setInterval(tick,1000);
  render();
}
function newQ(){
  var it=C.q[C.i];
  C.tokens=it.p.map(function(x,k){return {k:k,text:x[0],jyut:x[1]};});
  var correct=full(it);
  var pool=shuffleArr(C.tokens.map(function(t){return t.k;}));
  for(var n=0;n<12&&pool.map(function(k){return C.tokens[k].text;}).join('')===correct;n++)pool=shuffleArr(pool);
  C.pool=pool;C.ans=[];C.checked=false;C.ok=false;
}
function tick(){
  if(C.view!=='run'||C.checked||!playing())return;
  C.left--;
  var el=byId('scTime');
  if(el){el.textContent='⏱ '+fmt(C.left);el.classList.toggle('warn',C.left<=30);}
  if(C.left<=0)timeUp();
}
function timeUp(){
  cancelDrag();
  for(var j=C.i;j<C.q.length;j++)C.results.push({it:C.q[j],ans:null,ok:false});
  finish(true);
}
function finish(timeout){
  stop();
  C.timeout=timeout;C.used=C.total-Math.max(0,C.left);C.view='result';
  var id=SETS[C.set].id,rec={score:C.score,time:C.used},best=lsGet('ch_best_'+id);
  C.newBest=C.score>0&&(!best||rec.score>best.score||(rec.score===best.score&&rec.time<best.time));
  if(C.newBest)lsSet('ch_best_'+id,rec);
  if(C.score>0&&window.APP_LOGHIST)window.APP_LOGHIST(C.score,'sc');
  render();
}

/* ── 畫面 ── */
function tileHtml(t,cls,dis){
  return '<button type="button" class="sc-tile'+(cls||'')+'" data-k="'+t.k+'"'+(dis?' disabled':'')+'><span class="sc-zh">'+rb(t.text,t.jyut)+'</span></button>';
}
function render(){
  var box=C.box;if(!box)return;
  if(C.view==='run')renderRun(box);
  else if(C.view==='result')renderResult(box);
  else renderMenu(box);
}
function renderMenu(box){
  var max=PTS*PER;
  box.innerHTML='<div class="ss-card"><div class="sc-title">'+rb('重組句子','cung4 zou2 geoi3 zi2')+'</div>'
    +'<div class="sc-intro">3 組練習，每次由題庫隨機抽 '+PER+' 題，每題 '+PTS+' 分，滿分 '+max+' 分。要喺限時入面，將卡牌<b>拖拉</b>（或者點擊）排成正確句子，做錯唔扣分。可以重覆挑戰，每次題目都唔同，目標係刷新自己嘅最佳成績！</div>'
    +'<div class="sc-intro" style="font-family:\'Noto Sans Thai\',sans-serif">3 ชุด สุ่ม '+PER+' ข้อต่อครั้ง ข้อละ '+PTS+' คะแนน (เต็ม '+max+') ลากหรือแตะการ์ดเพื่อเรียงเป็นประโยคที่ถูกต้องภายในเวลาที่กำหนด ทำซ้ำได้ไม่จำกัด</div></div>'
    +SETS.map(function(s,i){
      var b=lsGet('ch_best_'+s.id);
      return '<button type="button" class="sc-set" data-set="'+i+'"><span class="sc-set-ic">'+s.icon+'</span><span class="sc-set-main"><div class="sc-set-name">'+s.name+'</div><div class="sc-set-jp">'+s.jp+'</div><div class="sc-set-meta">題庫 '+s.items.length+' 句 · 每次 '+PER+' 題 · 限時 '+fmt(s.sec)+'</div></span><span class="sc-set-best">'+(b?'🏅 '+b.score+' / '+max+'<br><span style="font-weight:400">'+fmt(b.time)+'</span>':'未挑戰')+'</span></button>';
    }).join('');
}
function renderRun(box){
  var it=C.q[C.i],n=C.q.length;
  var inAns={};C.ans.forEach(function(k){inAns[k]=1;});
  var allFilled=C.ans.length===C.tokens.length;
  var cls=C.checked?(C.ok?' ok':' bad'):'';
  var ansHtml=C.ans.map(function(k){return tileHtml(C.tokens[k],cls,C.checked);}).join('');
  for(var e=C.ans.length;e<C.tokens.length;e++)ansHtml+='<span class="sc-empty"></span>';
  var poolHtml=C.pool.filter(function(k){return !inAns[k];}).map(function(k){return tileHtml(C.tokens[k],'',false);}).join('');
  var actions,fb='';
  if(C.checked){
    actions='<button type="button" class="sc-btn primary" data-act="next">'+(C.i+1>=n?'睇成績 ➜':'下一題 ➜')+'</button>';
    fb='<div class="sc-fb '+(C.ok?'ok':'bad')+'"><div class="sc-fb-t">'+(C.ok?'✅ 啱！+'+PTS+' 分':'❌ 唔啱，正確答案係：')+'</div>'
      +'<div class="sc-ex">'+rb(full(it),fullJ(it))+'</div><div class="sc-th">'+it.th+'</div>'
      +((typeof Speech!=='undefined'&&Speech.supported)?'<div class="sc-tools" style="margin-top:8px"><button type="button" class="sc-mini" data-act="speak">🔊 聽句子</button></div>':'')+'</div>';
  }else{
    actions='<button type="button" class="sc-btn primary" data-act="check"'+(allFilled?'':' disabled')+'>確認答案</button><button type="button" class="sc-btn" data-act="reset">🔄 重來</button>';
  }
  box.innerHTML='<div class="'+(C.jyut?'':'sc-nojy')+'">'
    +'<div class="sc-hdr"><span class="score-pill">★ '+C.score+'</span><span class="round-pill">'+(C.i+1)+' / '+n+'</span><span class="sc-time'+(C.left<=30?' warn':'')+'" id="scTime">⏱ '+fmt(C.left)+'</span></div>'
    +'<div class="sc-bar"><i style="width:'+Math.round((C.i+(C.checked?1:0))/n*100)+'%"></i></div>'
    +'<div class="ss-card"><div style="font-size:12px;color:var(--text-sub);margin-bottom:6px">'+SETS[C.set].name+' · 將卡牌排成正確嘅句子 👇</div>'
    +'<div class="sc-q">'+it.th+'</div>'
    +'<div class="sc-tools"><button type="button" class="sc-mini'+(C.jyut?' on':'')+'" data-act="jyut">粵拼 '+(C.jyut?'開':'關')+'</button><button type="button" class="sc-mini" data-act="quit">✖ 退出</button></div>'
    +(C.checked?'':'<div class="sc-tip">💡 由下面拖卡牌入黃色區，亦可以喺區入面左右拖動調位；點一下卡牌會自動放入／拎走</div>')+'</div>'
    +'<div class="sc-ans" id="scAns">'+ansHtml+'</div>'
    +(C.checked?'':'<div class="sc-pool" id="scPool">'+poolHtml+'</div>')
    +fb+'<div class="sc-actions">'+actions+'</div></div>';
}
function renderResult(box){
  var max=PTS*PER,s=SETS[C.set],pct=C.score/max;
  var emo=pct>=.9?'🏆':pct>=.7?'🎉':pct>=.5?'👍':'💪';
  var msg=pct>=.9?'好叻呀！':pct>=.7?'做得好！':pct>=.5?'唔錯，再練多次！':'加油，再嚟一次！';
  var rows=C.results.map(function(r){
    var mine=r.ans===null?'⌛ 時間到，未做':(r.ok?'':'你嘅答案：'+r.ans);
    return '<div class="sc-row"><div class="sc-row-m">'+(r.ok?'✅':'❌')+'</div><div class="sc-row-b"><div class="sc-row-z">'+rb(full(r.it),fullJ(r.it))+'</div><div class="sc-th">'+r.it.th+'</div>'+(mine?'<div class="sc-row-mine">'+mine+'</div>':'')+'</div></div>';
  }).join('');
  var best=lsGet('ch_best_'+s.id);
  box.innerHTML='<div class="ss-card" style="text-align:center"><div class="sc-big">'+emo+'</div><div class="sc-title">'+(C.timeout?'⏰ 時間到！':msg)+'</div>'
    +'<div class="sc-score">'+C.score+'<small> / '+max+'</small></div>'
    +'<div class="sc-stats"><span>答啱 '+C.results.filter(function(r){return r.ok;}).length+' / '+C.q.length+' 題</span><span>⏱ 用時 '+fmt(C.used)+'</span>'+(best?'<span>🏅 最佳 '+best.score+' 分 · '+fmt(best.time)+'</span>':'')+'</div>'
    +(C.newBest?'<div class="sc-new">🎊 新紀錄！</div>':'')
    +'<div class="sc-actions"><button type="button" class="sc-btn primary" data-start="'+C.set+'">🔁 再做一次（新題目）</button><button type="button" class="sc-btn" data-act="menu">揀其他組</button></div></div>'
    +'<div class="ss-card"><div style="font-size:13px;font-weight:700;margin-bottom:6px">📋 逐題檢討</div>'+rows+'</div>';
}

/* ── 操作 ── */
function tap(k){
  if(C.checked||C.view!=='run')return;
  var p=C.ans.indexOf(k);
  if(p>=0)C.ans.splice(p,1);else C.ans.push(k);
  render();
}
function moveTo(k,idx){
  var p=C.ans.indexOf(k);
  if(p>=0)C.ans.splice(p,1);
  idx=Math.max(0,Math.min(idx,C.ans.length));
  C.ans.splice(idx,0,k);
}
function check(){
  if(C.checked||C.ans.length!==C.tokens.length)return;
  var it=C.q[C.i];
  var a=C.ans.map(function(k){return C.tokens[k].text;}).join('');
  var ok=accepts(it).indexOf(a)>=0;
  C.checked=true;C.ok=ok;
  if(ok){C.score+=PTS;addTotal(PTS);}
  C.results.push({it:it,ans:a,ok:ok});
  render();
}
function next(){
  if(!C.checked)return;
  if(C.i+1>=C.q.length){finish(false);return;}
  C.i++;newQ();render();
}
function onClick(e){
  var t=e.target.closest('.sc-tile');
  if(t){ if(e.detail===0&&!t.disabled)tap(+t.getAttribute('data-k')); return; }   // 鍵盤（Enter／空白鍵）
  var s=e.target.closest('[data-start]');
  if(s){start(+s.getAttribute('data-start'));return;}
  var m=e.target.closest('[data-set]');
  if(m){start(+m.getAttribute('data-set'));return;}
  var b=e.target.closest('[data-act]');
  if(!b)return;
  var a=b.getAttribute('data-act');
  if(a==='check')check();
  else if(a==='next')next();
  else if(a==='reset'){if(!C.checked){C.ans=[];render();}}
  else if(a==='jyut'){C.jyut=!C.jyut;render();}
  else if(a==='speak'){if(typeof Speech!=='undefined')Speech.speak(full(C.q[C.i]));}
  else if(a==='quit'){if(confirm('退出會失去今次成績，確定？')){stop();cancelDrag();C.view='menu';render();}}
  else if(a==='menu'){stop();C.view='menu';render();}
}

/* ── 拖拉（pointer events：滑鼠、觸控、手寫筆通用）── */
function onDown(e){
  if(e.pointerType==='mouse'&&e.button!==0)return;
  var t=e.target.closest('.sc-tile');
  if(!t||t.disabled||C.checked||C.view!=='run'||C.drag)return;
  if(e.pointerType==='mouse')e.preventDefault();
  C.drag={k:+t.getAttribute('data-k'),el:t,x0:e.clientX,y0:e.clientY,on:false,from:t.closest('#scAns')?'ans':'pool',idx:-1,ghost:null,ph:null};
  window.addEventListener('pointermove',onMove);
  window.addEventListener('pointerup',onUp);
  window.addEventListener('pointercancel',onCancelEv);
}
function startDrag(){
  var d=C.drag,r=d.el.getBoundingClientRect();
  d.on=true;
  d.ghost=d.el.cloneNode(true);
  d.ghost.className='sc-tile sc-ghost';
  d.ghost.style.width=r.width+'px';
  document.body.appendChild(d.ghost);
  d.ph=document.createElement('span');
  d.ph.className='sc-ph';
  d.ph.style.width=r.width+'px';d.ph.style.height=r.height+'px';
  d.el.classList.add(d.from==='ans'?'sc-hide':'sc-dim');
  document.body.classList.add('sc-dragging');
}
function onMove(e){
  var d=C.drag;if(!d)return;
  if(!d.on){
    if(Math.hypot(e.clientX-d.x0,e.clientY-d.y0)<6)return;
    startDrag();
  }
  e.preventDefault();
  d.ghost.style.left=(e.clientX-d.ghost.offsetWidth/2)+'px';
  d.ghost.style.top=(e.clientY-d.ghost.offsetHeight/2)+'px';
  placePh(e.clientX,e.clientY);
}
function placePh(x,y){
  var d=C.drag,ans=byId('scAns');
  if(!ans){return;}
  var r=ans.getBoundingClientRect();
  if(x<r.left-14||x>r.right+14||y<r.top-14||y>r.bottom+14){
    if(d.ph.parentNode)d.ph.parentNode.removeChild(d.ph);
    d.idx=-1;return;
  }
  var tiles=[].filter.call(ans.querySelectorAll('.sc-tile'),function(el){return el!==d.el;});
  var idx=0;
  if(tiles.length){
    var best=1e12,bi=0,bx=0;
    tiles.forEach(function(el,i){
      var q=el.getBoundingClientRect(),cx=q.left+q.width/2,cy=q.top+q.height/2;
      var dist=Math.pow(x-cx,2)+Math.pow((y-cy)*2,2);
      if(dist<best){best=dist;bi=i;bx=cx;}
    });
    idx=x<bx?bi:bi+1;
  }
  d.idx=idx;
  var ref=tiles[idx]||ans.querySelector('.sc-empty');
  if(ref)ans.insertBefore(d.ph,ref);else ans.appendChild(d.ph);
}
function endDrag(){
  var d=C.drag;if(!d)return;
  window.removeEventListener('pointermove',onMove);
  window.removeEventListener('pointerup',onUp);
  window.removeEventListener('pointercancel',onCancelEv);
  if(d.ghost&&d.ghost.parentNode)d.ghost.parentNode.removeChild(d.ghost);
  if(d.ph&&d.ph.parentNode)d.ph.parentNode.removeChild(d.ph);
  if(d.el){d.el.classList.remove('sc-hide');d.el.classList.remove('sc-dim');}
  document.body.classList.remove('sc-dragging');
  C.drag=null;
}
function onUp(){
  var d=C.drag;if(!d)return;
  var was={k:d.k,on:d.on,from:d.from,idx:d.idx};
  endDrag();
  if(!was.on){tap(was.k);return;}
  if(was.idx>=0){moveTo(was.k,was.idx);render();}
  else if(was.from==='ans'){var p=C.ans.indexOf(was.k);if(p>=0)C.ans.splice(p,1);render();}   // 拖出答案列 = 放返落卡牌池
  else render();
}
function onCancelEv(){endDrag();}
function cancelDrag(){endDrag();}

/* ── 入口 ── */
window.scShow=function(box){
  if(!box)return;
  if(C.drag&&C.drag.on)return;   // 拖緊嘅時候（例如 Sheet 背景更新）唔好重畫
  if(C.box!==box){
    C.box=box;
    box.addEventListener('pointerdown',onDown);
    box.addEventListener('click',onClick);
  }
  render();
};
window.scLeave=function(){cancelDrag();};
})();
