(function(){
const root=document.getElementById('pj-root');
if(!root)return;
const $=id=>document.getElementById(id);

// 音節＋漢字（只收真實存在嘅音節＋聲調）
const RAW=`baa1爸 baa2把 baa3霸 gaa1家 gaa2假 gaa3嫁 faa1花 waa4華 waa6話 caa4茶 saa1沙 maa1媽 maa4麻 maa5馬 maa6罵 naa4拿 daa2打 taa1他
ji1衣 ji4而 ji5耳 ji6二 si1詩 si4時 si6是 ci2此 ci3次 ci4池 fu2苦 fu6父 gu1姑 gu3故 wu4胡 wu6戶
ho2可 ho4河 lo4羅 do1多 to1拖 to4駝 ce1車 se2寫 se6射 ze1遮 ze3蔗 je4爺 je5野 je6夜
sam1心 gam1今 gam2感 jam2飲 jat1一 jat6日 sik1色 sap6十 hok6學 fong1方 saan1山 faan1翻 faan6飯 gaan1間 jan4人 sai3世 hoi2海
maai5買 maai6賣 naam4男 sou3掃 dou1都 dou6道 tou4桃 gau2九 sau2手 jau5有 lau4流 jiu3要 siu2小 tiu4條
ming4名 ping4平 ting1聽 ling4零 sing1星 ding6定 cing4情 fung1風 dung1冬 gung1工 hung4紅 lung4龍 tung4同
baak3百 baat3八 saat3殺 faat3發 gaak3格 luk6六 juk6肉 muk6木
zoeng1張 soeng1傷 soeng6上 loeng4涼 loeng5兩 joeng4羊 joeng6樣 koeng4強 hoeng1香 hoeng2響 coeng4長 zoek3雀 goek3腳 joek6藥 joek3約
zeoi3最 seoi2水 leoi6淚 heoi3去 deoi3對 ceoi1吹 ceon1春 seon3信 seon4純 zeon2準
gwok3國 gwai3貴 gwong1光 gwong2廣 gwaan1關 kwan4群 kwong4狂 gwaa1瓜 gwan1軍 gwo3過
jyu5雨 syu1書 zyu3住 cyu4除 jyut6月 syut3雪 jyun4圓 syun1酸 tyun4團 zyun2轉 hyun3勸
ngo5我 ngaan5眼 ngoi6外 ngaa4牙 ngau4牛 ng5五 m4唔`;

// ── 擴充（2026-11-30）：每行一組韻母，格式同上：粵拼＋聲調數字＋漢字 ──
const RAW2=`paa4爬 paa3怕 faa3化 haa1蝦 haa4霞 haa6夏 zaa1渣 zaa3炸 caa1叉 saa2灑 gwaa2寡 kwaa1誇
baai3拜 paai4排 paai3派 maai4埋 gaai1街 gaai2解 gaai3戒 haai4鞋 haai5蟹 waai4懷 waai6壞 caai4柴 saai3曬 zaai3債 zaai6寨 taai3太 daai6大 daai3帶 naai5奶 laai6賴
baau1包 paau2跑 maau1貓 gaau1交 gaau3教 haau3孝 haau6校 zaau2抓 caau2炒 naau6鬧
saam1三 daam1擔 daam6淡 taam4談 haam4咸 zaam6站 caam1參 gaam1監 gaam2減 laam4藍
baan1班 baan2版 maan5晚 maan6慢 faan2反 waan1灣 waan2玩 gaan2簡 daan1單 taan3炭 caan1餐 caan4殘 zaan3讚 gwaan3慣 laan5懶 naan4難
saang1生 caang1撐 zaang1爭 ngaang6硬 haang4行 maang5猛 laang5冷 gaang1更 paang4棚 waang4橫
daap3答 taap3塔 laap6蠟 aap3鴨 gaap3夾 caap3插 zaap6閘 haap6狹
daat6達 caat3刷 waat6滑 laat6辣 maat6襪 faat3法 gwaat3刮
baak6白 paak3拍 haak3客 zaak3窄 zaak6擇 caak3冊
bai3閉 pai1批 mai4迷 mai5米 dai1低 dai2底 dai6第 dai6弟 tai1梯 tai2體 tai3替 nai4泥 lai5禮 lai6麗 sai1西 sai2洗 sai3細 zai3制 cai4齊 gai1雞 gai3計 hai6係
dau6豆 dau2斗 gau1溝 gau3夠 gau6舊 hau2口 hau4喉 hau6後 lau6漏 sau1收 sau3瘦 sau6受 tau4頭 tau3透 zau2走 cau1抽 cau3臭 jau4油 jau6右
sam1深 gam2感 gam3禁 lam4林 sam2審 cam4沉 zam1針 zam2枕 kam4琴 jam1音 jam6任 ham4含
san1新 san6腎 gan1跟 gan2緊 man4文 man6問 fan1分 zan1真 can1親 jan1因
dang1登 dang2等 dang3凳 nang4能 zang1增 cang4層 pang4朋
jap6入 lap6立 kap1吸 gap1急 zap1汁
bat1不 mat6物 cat1七 sat1失 zat1質 fat6罰
bak1北 dak1得 hak1黑 mak6墨 zak1則
fei1飛 hei2起 hei3氣 mei5美 mei6味 lei4離 lei5李 lei6利 nei5你 sei2死 sei3四 gei2幾 gei3記 kei4其 bei2比 bei2俾 dei6地 tei2睇
si2史 si3試 si5市 ji2椅 ji3意 zi1知 zi2紙 zi3志 ci5似
ze2姐 ze6謝 se4蛇 ke4騎 be1啤 ge3嘅 me1咩 ne1呢
bo1波 bo3播 fo2火 fo3課 go1哥 go3個 so2鎖 zo2左 zo6坐 co3錯
gu2古 wu1烏 fu1夫 fu3褲
bun1搬 bun2本 bun3半 pun4盤 mun4門 mun5滿 fun1歡 fun2款 wun2碗 wun6換 gun1官 gun2管
fut3闊 wut6活 mut6沒
bui1杯 pui3配 mui4梅 fui1灰 wui4回
dung3凍 dung6動 tung3痛 tung2桶 zung1中 jung6用 sung3送 cung4蟲
suk1叔 suk6熟 fuk1福 fuk6服 duk6讀 zuk1足 zuk6族 guk6局 muk6目
bou2保 bou3布 bou6步 mou4毛 mou5武 hou2好 hou4豪 hou6號 lou5老 lou6路 nou5腦 gou1高 gou3告 sou1蘇 zou2早 cou2草 cou3醋 tou2討
bong1幫 pong4旁 mong6望 fong3放 dong1當 tong4堂 tong1湯 gong1江 gong2港 hong4航 long4狼 wong4王 wong6旺 zong1裝 cong4床
gok3覺 bok3博 tok3托 zok3作 mok6莫 lok6落
oi3愛 doi6代 doi2袋 toi4台 goi1該 coi3菜 coi4財 zoi3再 hoi1開 loi4來 noi6耐
hon3看 gon1乾 hon4寒 on1安 gon2趕 got3割
coeng1窗 soeng2賞 soeng4嘗 zoeng2獎 zoeng3醬 zoeng6丈 goeng1薑 hoeng3向 loeng6亮 loek6掠
neoi5女 seoi1衰 seoi4誰 seoi6睡 seoi3歲 zeoi2嘴 zeoi6罪 zeoi1追 leoi5裡 deoi1堆 teoi3退 teoi1推
leon4輪 leon6論 seon6順 deon6頓 ceon2蠢 jeon6潤 leot6律
jyu4魚 jyu4如 jyu6預 syu2鼠 syu6樹 zyu1豬 zyu2主 cyu5柱
jyun5遠 jyun6願 cyun4船 cyun1穿 syun2選 syun3算 kyun4拳 kyut3缺 hyut3血 zyut6絕 jyut6越
ngaam1啱 ngan4銀 ngau5偶 ng4吳 ng6誤
gwai1龜 gwai6跪 gwaai1乖 gwat1骨 gwan3棍 gwo2果 kwai4葵
bing1兵 bing2餅 ping4瓶 ting4停 ming6命 ling5領 sing3勝 sing4成 zing1精 zing6靜 zing3正 cing1青 cing2請 ging1經 ging2景 hing1兄 hing3慶 jing1英 jing4營
sik6食 sik1識 zik6直 lik6力 gik1激 bik1逼 dik1的
seng1聲 leng3靚 beng6病 geng1驚 zeng6鄭
biu1標 miu6廟 diu6掉 tiu3跳 jiu1腰 siu1消 siu3笑 ziu1招 ziu3照 ciu1超 ciu4潮 giu3叫 kiu4橋 niu5鳥
bin1邊 bin3變 min6面 min5免 tin1天 tin4田 nin4年 lin4連 gin3見 sin1先 cin4前 cin2錢 jin1煙 jin6現 pin3片
dim2點 dim3店 tim4甜
jip6業 dip6碟 tip3貼 jit6熱 git3結 bit6別 tit3鐵`;
const TH_I={b:'ป',p:'พ',m:'ม',f:'ฟ',d:'ต',t:'ท',n:'น',l:'ล',g:'ก',k:'ค',ng:'ง',h:'ฮ',w:'ว',gw:'กว',kw:'คว',z:'จ',c:'ช',s:'ซ',j:'ย'};
const TH_V={aa:'-า',a:'-ะ',e:'แ-',i:'-ี',o:'-อ',u:'-ู',oe:'เ-อ',eo:'เ-อะ',yu:'อี แต่ปาก "อู"'};
const TH_X={ing:'เ-ง',ik:'เ-ค',ou:'โ-ว',ung:'โ-ง',uk:'โ-ค'}; // 例外韻母（跟粵拼圖表）
const TH_C={i:'-ย',u:'-ว',m:'-ม',n:'-น',ng:'-ง',p:'-พ',t:'-ท',k:'-ค'};
const TONE=['高平','高升','中平','低降','低升','低平'];
// 聲調曲線（五度標記：1=55 2=35 3=33 4=21 5=23 6=22），y 越細越高
const TP=[[[0,4],[60,4]],[[4,16],[56,4]],[[0,16],[60,16]],[[4,16],[56,30]],[[4,28],[56,16]],[[0,28],[60,28]]];
const LV=[['easy','初級'],['mid','中級'],['hard','困難'],['all','全部']];

const seen=new Set();
const DB=(RAW+' '+RAW2).split(/\s+/).filter(t=>{
  if(!/^[a-z]+[1-6].+$/.test(t)||seen.has(t))return false;
  seen.add(t);return true;
}).map(t=>{
  const m=t.match(/^([a-z]+)([1-6])(.+)$/);
  const syl=m[1],tone=+m[2],zi=m[3];
  let ini='',fin=syl;
  if(syl!=='m'&&syl!=='ng'){
    const im=syl.match(/^(ng|gw|kw|[bpmfdtnlgkhwzcsj])(.*)$/);
    if(im){ini=im[1];fin=im[2];}
  }
  const nm=fin.match(/^(oe|eo|yu|aa|a|e|i|o|u)(.*)$/);
  const nuc=nm?nm[1]:'',cod=nm?nm[2]:'';
  const hard=/oe|eo|yu/.test(fin)||/^(gw|kw|ng)$/.test(ini)||syl==='ng'||syl==='m';
  const easy=!hard&&/^(aa|e|i|o|u)$/.test(fin);
  return{syl,ini,fin,nuc,cod,tone,zi,lv:hard?'hard':easy?'easy':'mid'};
});

let diff='mid',tone=0,bag=[],bagKey='',cur=null,last=null,shown=false,ok=0,tot=0,streak=0,voice=null,toastT=null;

// ── 粵語語音（淨係用粵語 voice；冇就唔讀，避免讀成普通話） ──
function loadVoice(){
  if(!('speechSynthesis' in window)){voice=null;return;}
  voice=speechSynthesis.getVoices().find(v=>/zh[-_]HK|yue/i.test(v.lang))||null;
  $('pj-vs').textContent=voice?'🔊 有粵語語音':'🔇 呢部機冇粵語語音';
}
if('speechSynthesis' in window){loadVoice();speechSynthesis.addEventListener?speechSynthesis.addEventListener('voiceschanged',loadVoice):(speechSynthesis.onvoiceschanged=loadVoice);}
else $('pj-vs').textContent='🔇 呢個瀏覽器唔支援語音';
function toast(msg){
  const t=$('pj-toast');t.textContent=msg;clearTimeout(toastT);toastT=setTimeout(()=>{t.textContent='';},3500);
}
function say(text,rate,onEnd){
  if(!voice)loadVoice();
  if(!voice){toast('呢部機冇粵語語音，聽唔到發音（可以試下 Chrome／Safari）。');if(onEnd)onEnd();return;}
  speechSynthesis.cancel();
  const u=new SpeechSynthesisUtterance(text);u.voice=voice;u.lang=voice.lang;u.rate=rate||.8;
  if(onEnd){u.onend=onEnd;u.onerror=onEnd;}
  speechSynthesis.speak(u);
}
const speakCard=()=>{if(cur)say(cur.zi,.8);};

// 標題旁邊嘅喇叭：隨時聽「三碗細牛腩麵」
$('pj-spk').onclick=()=>{
  const b=$('pj-spk');
  b.classList.add('on');
  say('三碗細牛腩麵',.7,()=>b.classList.remove('on'));
};

// ── 出題（洗牌袋：一輪內唔會重複，抽晒先再洗過）──
const pool=()=>DB.filter(d=>(diff==='all'||d.lv===diff)&&(!tone||d.tone===tone));
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function draw(){
  const key=diff+'|'+tone;
  if(key!==bagKey||!bag.length){
    let p=pool();if(!p.length)p=DB.slice();
    bag=shuffle(p.slice());bagKey=key;
    if(bag.length>1&&bag[bag.length-1]===last)bag.unshift(bag.pop());
  }
  last=cur=bag.pop();shown=false;render();
}
function thaiFin(c){
  if(c.syl==='m')return'อืม';
  if(c.syl==='ng')return'อึง';
  if(TH_X[c.fin])return TH_X[c.fin];
  return(TH_V[c.nuc]||'')+(c.cod?' + '+TH_C[c.cod]:'');
}
function setTh(id,txt){const e=$(id);e.textContent=txt;e.classList.toggle('sm',txt.length>6);}
function render(){
  const c=cur,th=$('pj-thai').checked;
  $('pj-vi').textContent=c.ini||'—';
  $('pj-vf').textContent=(c.syl==='m'||c.syl==='ng')?c.syl:(c.fin||'—');
  $('pj-vt').textContent=c.tone;
  setTh('pj-ti',th?(TH_I[c.ini]||''):'');
  setTh('pj-tf',th?thaiFin(c):'');
  const p=TP[c.tone-1];
  $('pj-tsvg').innerHTML='<line x1="0" y1="4" x2="60" y2="4" stroke="currentColor" opacity=".15"/><line x1="0" y1="16" x2="60" y2="16" stroke="currentColor" opacity=".15"/><line x1="0" y1="28" x2="60" y2="28" stroke="currentColor" opacity=".15"/><line x1="'+p[0][0]+'" y1="'+p[0][1]+'" x2="'+p[1][0]+'" y2="'+p[1][1]+'" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>';
  $('pj-tn').textContent=TONE[c.tone-1];
  const a=$('pj-ans'),r=$('pj-row');
  if(!shown){
    a.innerHTML='<div class="pj-cover">將三塊拼埋，讀出嚟，再揭曉</div>';
    r.innerHTML='<button type="button" class="pj-btn" id="pj-rev">揭曉答案</button>';
    $('pj-rev').onclick=reveal;
  }else{
    const sn=voice?'<button type="button" class="pj-btn snd" id="pj-snd">🔊 聽發音</button>':'';
    a.innerHTML='<div class="pj-jp"><span class="a">'+c.ini+'</span><span class="b">'+c.fin+'</span><span class="c">'+c.tone+'</span></div><div class="pj-zi">'+c.zi+'</div>'+sn+'<div class="pj-note">'+(voice?'':'呢部機冇粵語語音，以中文字（廣東話）作答案。')+'</div>';
    if(voice)$('pj-snd').onclick=speakCard;
    r.innerHTML='<button type="button" class="pj-btn no" id="pj-bn">未識</button><button type="button" class="pj-btn ok" id="pj-by">識</button>';
    $('pj-bn').onclick=()=>next(false);$('pj-by').onclick=()=>next(true);
  }
}
function reveal(){shown=true;render();if($('pj-auto').checked)speakCard();}
function stats(){$('pj-st').textContent='答對 '+ok+' / '+tot+(tot?'（'+Math.round(ok/tot*100)+'%）':'');$('pj-sk').textContent='連續 '+streak;}
function next(good){
  tot++;if(good){ok++;streak++;}else streak=0;
  stats();draw();
}

// ── 難度掣＋聲調掣 ──
function segBtn(box,label,n,on,fn){
  const b=document.createElement('button');
  b.type='button';b.setAttribute('aria-pressed',on);
  b.innerHTML=label+' <small>'+n+'</small>';
  b.onclick=fn;box.appendChild(b);
}
function buildDiff(){
  const box=$('pj-diff');box.innerHTML='';
  LV.forEach(([k,label])=>{
    const n=DB.filter(d=>(k==='all'||d.lv===k)&&(!tone||d.tone===tone)).length;
    segBtn(box,label,n,k===diff,()=>{diff=k;buildDiff();buildTone();draw();});
  });
}
function buildTone(){
  let box=$('pj-tone');
  if(!box){
    box=document.createElement('div');box.id='pj-tone';box.className='pj-seg';
    box.setAttribute('role','group');box.setAttribute('aria-label','聲調');
    $('pj-diff').insertAdjacentElement('afterend',box);
  }
  box.innerHTML='';
  const base=DB.filter(d=>diff==='all'||d.lv===diff);
  segBtn(box,'全部聲調',base.length,!tone,()=>{tone=0;buildDiff();buildTone();draw();});
  TONE.forEach((nm,i)=>{
    const t=i+1,n=base.filter(d=>d.tone===t).length;
    segBtn(box,t+' '+nm,n,tone===t,()=>{tone=t;buildDiff();buildTone();draw();});
  });
}
$('pj-thai').onchange=render;
$('pj-reset').onclick=()=>{ok=tot=streak=0;stats();draw();};

// ── 鍵盤：空白鍵／Enter 揭曉；← 未識；→ 識（淨係喺呢頁、冇喺輸入框時）──
function active(){const pg=root.closest('.page');return !pg||pg.classList.contains('act');}
document.addEventListener('keydown',e=>{
  if(!active()||window.__jpView==='chart'||e.ctrlKey||e.metaKey||e.altKey)return;
  const tg=e.target&&e.target.tagName;
  if(tg==='INPUT'||tg==='TEXTAREA'||tg==='SELECT'||tg==='BUTTON')return;
  if(!shown&&(e.key===' '||e.key==='Enter')){e.preventDefault();reveal();}
  else if(shown&&e.key==='ArrowLeft'){e.preventDefault();next(false);}
  else if(shown&&e.key==='ArrowRight'){e.preventDefault();next(true);}
});

buildDiff();buildTone();stats();draw();
window.__pj={DB,say};
})();
