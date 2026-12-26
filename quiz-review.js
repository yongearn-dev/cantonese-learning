/* 溫習小測（10 份）· 引擎　資料：js/data/quiz-review.data.js
   VR（語音辨識）抄自 vocab-read-aloud.js，包喺呢個檔入面，唔影響原檔 */
(function(){
const VR=(function(){
  const HAN=/[\u3400-\u9fff\uf900-\ufaff]/;
  const LIB_URL='https://cdn.jsdelivr.net/npm/to-jyutping@3.1.1/+esm';
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  const UA=(navigator.userAgent||'');
  // iPhone／iPad／Mac Safari 用 zh-HK（Apple 嘅廣東話聽寫）；Chrome／Edge 用 yue-Hant-HK
  const APPLE=/iPhone|iPad|iPod/.test(UA)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)||(/Safari/.test(UA)&&!/Chrome|Chromium|CriOS|Edg|OPR|Android|Firefox/.test(UA));
  const LANGS=APPLE?['zh-HK','yue-Hant-HK']:['yue-Hant-HK','zh-HK'];
  const CFG={startMs:6000,stopMs:2500};          // 6 秒內未開始收音／撳停止後 2.5 秒未收尾，就當辨識冇反應
  const ERR={'not-allowed':'請允許使用咪高峰（網址列左邊嘅鎖頭圖示）','service-not-allowed':'呢部機未開語音辨識：iPhone 請去「設定 → 一般 → 鍵盤」開啟「啟用聽寫」，並允許 Safari 使用語音辨識','no-speech':'聽唔到聲，請再試','audio-capture':'搵唔到咪高峰','language-not-supported':'呢部機唔支援廣東話辨識，建議用 Chrome 或 Edge','network':'語音辨識需要網絡，請檢查連線','start-failed':'開唔到咪高峰，請再試','no-response':'語音辨識冇反應：請確認已允許咪高峰同語音辨識（iPhone 要喺「設定 → 一般 → 鍵盤」開啟「啟用聽寫」），然後再試一次'};
  let lib=null,libP=null,langIdx=0;

  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const isHan=c=>HAN.test(c);
  const withTimeout=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(()=>r(null),ms))]);

  // 粵拼字庫：背景載入，唔阻住頁面；失敗就退回「淨係比較文字」
  function loadLib(){
    if(lib)return Promise.resolve(lib);
    if(!libP)libP=import(LIB_URL).then(m=>{lib=(m.default&&m.default.getJyutpingList)?m.default:m;return lib;}).catch(e=>{console.warn('[粵拼字庫] 載入失敗',e);libP=null;return null;});
    return libP;
  }
  // 每個字一個項目 [{c, j}]；j＝粵拼（連聲調），冇就係 ''
  function chars(text,L){
    const arr=[...String(text||'')];
    if(!L||!arr.length)return arr.map(c=>({c,j:''}));
    try{
      const out=[];
      L.getJyutpingList(arr.join('')).forEach(([s,j])=>{
        const first=j?String(Array.isArray(j)?j[0]:j).split(/\s+/)[0]:'';
        const cs=[...s];
        if(cs.length===1)out.push({c:cs[0],j:first});else cs.forEach(c=>out.push({c,j:''}));
      });
      if(out.length===arr.length)return out;
    }catch(e){}
    return arr.map(c=>({c,j:''}));
  }
  const hanChars=(text,L)=>chars(text,L).filter(x=>isHan(x.c));

  // ── 評分：逐個字配對（可以漏字／多字）──
  // 字一樣＝啱；字唔同但粵拼一樣＝讀音啱；聲母韻母一樣、聲調唔同＝半分；其他＝錯
  const base=j=>j.replace(/[1-6]$/,'');
  function pair(t,h){
    if(t.c===h.c)return{s:1,t:'ok'};
    if(t.j&&h.j){
      if(t.j===h.j)return{s:1,t:'same'};
      if(base(t.j)===base(h.j))return{s:.5,t:'tone'};
    }
    return{s:0,t:'bad'};
  }
  function align(T,H){
    const n=T.length,m=H.length;
    const dp=Array.from({length:n+1},()=>new Float64Array(m+1));
    for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)
      dp[i][j]=Math.max(dp[i+1][j],dp[i][j+1],dp[i+1][j+1]+pair(T[i],H[j]).s);
    const res=T.map(t=>({t,h:null,type:'bad',s:0}));
    let i=0,j=0;
    while(i<n&&j<m){
      const p=pair(T[i],H[j]);
      if(Math.abs(dp[i][j]-(dp[i+1][j+1]+p.s))<1e-9){res[i]={t:T[i],h:H[j],type:p.t,s:p.s};i++;j++;}
      else if(dp[i+1][j]>=dp[i][j+1])i++;
      else j++;
    }
    return res;
  }
  function scoreOne(T,text,L){
    const H=hanChars(text,L);
    const items=align(T,H);
    const sum=items.reduce((a,x)=>a+x.s,0);
    return{pct:Math.round(sum/(Math.max(T.length,H.length)||1)*100),items,heard:text,nHeard:H.length};
  }
  // alts＝辨識引擎俾嘅幾個候選答案，取得分最高嗰個
  function score(T,alts,L){
    let best=null;
    (alts.length?alts:['']).forEach(a=>{const r=scoreOne(T,a,L);if(!best||r.pct>best.pct)best=r;});
    return best;
  }
  // 目標：中文字 + 粵拼。有 Sheet 粵拼（音節數一樣）就以老師嘅粵拼為準
  function target(w,L){
    const arr=hanChars(w.char,L);
    const toks=String(w.jyutping||'').toLowerCase().match(/[a-z]+[1-6]/g)||[];
    if(toks.length===arr.length)arr.forEach((x,i)=>{x.j=toks[i];});
    return arr;
  }
  function verdict(p){
    return p>=90?['🌟🌟🌟','好叻！讀得好清楚']:p>=70?['🌟🌟','幾好，再清楚啲就更好']:p>=40?['🌟','有進步空間，留意橙色同紅色嘅字']:['💪','再試一次，講慢啲、咬字清楚啲'];
  }
  function tips(items,hasLib){
    const out=[];
    items.forEach(x=>{
      if(x.type==='tone'&&x.h)out.push('「'+x.t.c+'」應該係 '+x.t.j+'，聽落似 '+x.h.j+'（聲調唔同）');
      else if(x.type==='bad'&&x.h)out.push('「'+x.t.c+'」聽成「'+x.h.c+'」'+(x.h.j?'（'+x.h.j+'）':''));
      else if(x.type==='bad')out.push('漏咗或者聽唔清「'+x.t.c+'」');
    });
    if(!hasLib)out.push('粵拼字庫未載入到，今次只比較文字，唔計聲調。');
    return out.slice(0,5);
  }
  const MARK={ok:'✓',same:'✓',tone:'▲',bad:'✗'};
  const LABEL={ok:'啱',same:'讀音啱',tone:'聲調唔準',bad:'錯／漏'};
  function chip(x){
    return '<span class="vr-chip c-'+x.type+'" title="'+LABEL[x.type]+'"><b>'+esc(x.t.c)+'</b><small>'+esc(x.t.j||'')+'</small><i>'+MARK[x.type]+'</i></span>';
  }
  // 逐字配粵拼嘅 ruby HTML；classAt(第幾個漢字) 決定顏色 class
  function ruby(text,L,classAt,fmt){
    let hi=0;
    return chars(text,L).map(x=>{
      if(!isHan(x.c))return esc(x.c);
      const cls=classAt?(classAt(hi)||''):'';hi++;
      const rt=x.j?(fmt?fmt(x.j):x.j):'';
      return rt?'<ruby class="'+cls+'">'+esc(x.c)+'<rt>'+esc(rt)+'</rt></ruby>':'<span class="'+cls+'">'+esc(x.c)+'</span>';
    }).join('');
  }

  // ── 語音辨識：按平台揀語言、自動換語言重試、冇反應就逾時收尾（唔會一直卡喺「聽緊」）──
  function diag(ev){
    const f=x=>x?'✓':'✗';
    return (ev.lang||'-')+' · 啟動'+f(ev.start)+' 收音'+f(ev.audio)+' 有聲'+f(ev.sound)+' 語音'+f(ev.speech)+' 結果'+f(ev.result);
  }
  function listen(o){
    const ev={start:false,audio:false,sound:false,speech:false,result:false,lang:''};
    const st={rec:null,dead:false,ended:false,retry:false,startT:null,stopT:null,errT:null};
    function clearT(){clearTimeout(st.startT);clearTimeout(st.stopT);clearTimeout(st.errT);}
    function finish(forced){
      if(st.dead||st.ended)return;
      st.ended=true;clearT();
      if(o.onEnd)o.onEnd(ev,!!forced);
    }
    const ctl={
      ev,
      stop(){
        try{st.rec&&st.rec.stop();}catch(e){}
        clearTimeout(st.stopT);st.stopT=setTimeout(()=>finish(true),CFG.stopMs);   // stop 之後冇收尾就強制收尾
      },
      abort(){st.dead=true;clearT();try{st.rec&&st.rec.abort();}catch(e){}}
    };
    function begin(){
      const L=LANGS[langIdx];ev.lang=L;
      const rec=new SR();st.rec=rec;
      rec.lang=L;rec.continuous=!!o.continuous;rec.interimResults=true;rec.maxAlternatives=o.maxAlt||1;
      rec.onstart=()=>{ev.start=true;clearTimeout(st.startT);if(!st.dead&&o.onStart)o.onStart();};
      rec.onaudiostart=()=>{ev.audio=true;};
      rec.onsoundstart=()=>{ev.sound=true;};
      rec.onspeechstart=()=>{ev.speech=true;};
      rec.onresult=e=>{ev.result=true;if(!st.dead&&o.onResult)o.onResult(e);};
      rec.onerror=e=>{
        if(st.dead||st.ended||e.error==='aborted')return;
        if(e.error==='language-not-supported'&&langIdx<LANGS.length-1){langIdx++;st.retry=true;return;}   // 等 onend 再用下一個語言重試
        if(o.onError)o.onError(e.error);
        clearTimeout(st.errT);st.errT=setTimeout(()=>finish(true),1500);                                    // 有啲瀏覽器出錯後唔會觸發 onend
      };
      rec.onend=()=>{
        if(st.dead)return;
        if(st.retry){st.retry=false;begin();return;}
        finish(false);
      };
      // 啟動 watchdog：一直收唔到 start 事件（常見於 iPhone 語言／聽寫未開）就換語言，仍然冇就報錯
      clearTimeout(st.startT);
      st.startT=setTimeout(()=>{
        if(ev.start||st.dead||st.ended)return;
        rec.onend=rec.onerror=rec.onresult=rec.onstart=null;
        try{rec.abort();}catch(e){}
        if(langIdx<LANGS.length-1){langIdx++;begin();return;}
        if(o.onError)o.onError('no-response');
        finish(true);
      },CFG.startMs);
      try{rec.start();}catch(err){clearTimeout(st.startT);if(o.onError)o.onError('start-failed');finish(true);}
    }
    begin();
    return ctl;
  }
  return{supported:!!SR,ERR,CFG,diag,LANGS,esc,isHan,loadLib,withTimeout,chars,hanChars,score,target,verdict,tips,chip,ruby,listen,align,pair};
})();
(function(){
'use strict';
var D=window.QZ_DATA.review;
var DICT=D.DICT,W=D.W,W2=D.W2,CLF=D.CLF,TALK=D.TALK,SCENES=D.SCENES,SENT=D.SENT,SENT2=D.SENT2,SCENES2=D.SCENES2,DIR=D.DIR,ANT=D.ANT,HOB=D.HOB,TIM=D.TIM;
var SHEET='https://docs.google.com/spreadsheets/d/e/2PACX-1vRNbMKKRPjdRLCIJlgK9SZvNu2pbqUzaMCR2RuxDHQ1LWKXw6jjeBYjH6_wPKI7S2TtiEg00cqcSM7d/pub?gid=0&single=true&output=csv';
var FORM='https://formspree.io/f/xbgdbeje';
var MIN=60, PASS=70, TRIES=3, PLAYS=3, KEY='mockq_v1_';
var app=document.getElementById('app'),tm=document.getElementById('timer');

/* ── 粵拼 ── */
var C={},miss={};
DICT.split(/\s+/).forEach(function(x){var c=Array.from(x)[0],j=x.slice(c.length);if(c&&j&&!C[c])C[c]=j;});
for(var w2 in W2)W[w2]=W2[w2];
var WK=Object.keys(W).sort(function(a,b){return b.length-a.length;});
function jy(s){var a=Array.from(s),out=[],i=0;
  while(i<a.length){var hit=null;for(var k=0;k<WK.length;k++){var w=Array.from(WK[k]);if(a.slice(i,i+w.length).join('')===WK[k]){hit=w;break;}}
    if(hit){var q=W[hit.join('')].split(' ');hit.forEach(function(c,n){out.push([c,q[n]||'']);});i+=hit.length;}
    else{var c=a[i++];if(/[\u3400-\u9fff]/.test(c)&&!C[c])miss[c]=1;out.push([c,C[c]||'']);}}
  return out;}
function R(s){return jy(s).map(function(p){return p[1]?'<ruby>'+p[0]+'<rt>'+p[1]+'</rt></ruby>':esc(p[0]);}).join('');}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function RJ(s,j){var q=String(j||'').match(/[a-z]+[1-6]/gi)||[],n=0;return Array.from(String(s)).map(function(c){return /[\u3400-\u9fff]/.test(c)&&q[n]?'<ruby>'+c+'<rt>'+q[n++]+'</rt></ruby>':esc(c);}).join('');}
function isOrd(){return cur===5||cur===8;}
function isLis(){return cur===4||cur===9;}
function scn(){return cur===9?SCENES2:SCENES;}
function shuf(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.random()*(i+1)|0,t=a[i];a[i]=a[j];a[j]=t;}return a;}

var PAPERS=[
 {n:'一',t:'粵拼朗讀',th:'อ่านออกเสียงยฺหวิดเพ็ง'},
 {n:'二',t:'量詞',th:'ลักษณนาม'},
 {n:'三',t:'基本對話',th:'บทสนทนาพื้นฐาน'},
 {n:'四',t:'聽力（5個場景）',th:'การฟัง'},
 {n:'五',t:'句子重組',th:'เรียงประโยค'},
 {n:'六',t:'相反詞、方向',th:'คำตรงข้าม และทิศทาง'},
 {n:'七',t:'詞彙意思',th:'ความหมายคำศัพท์'},
 {n:'八',t:'句子重組（二）',th:'เรียงประโยค ชุดที่ 2'},
 {n:'九',t:'聽力（二）',th:'การฟัง ชุดที่ 2'},
 {n:'十',t:'時間、興趣',th:'เวลา และงานอดิเรก'}];

var st=null,cur=0,tick=null;
function load(p){try{return JSON.parse(localStorage.getItem(KEY+p));}catch(e){return null;}}
function save(){try{localStorage.setItem(KEY+cur,JSON.stringify(st));}catch(e){}}

/* ── 出題 ── */
function mc(q,th,o){return{q:q,th:th,o:shuf(o),a:o[0],pick:null};}
function build(p,vocab){
  if(p===1)return vocab.map(function(w){return{w:w,tries:0,pct:null,heard:''};});
  if(p===2){var r=[];CLF.forEach(function(g){shuf(g[2]).forEach(function(x){var it=mc(x[0]+'（　）'+x[1],x[2],x.slice(3));it.g=g[0]+' '+g[1];r.push(it);});});return r;}
  if(p===3)return shuf(TALK).map(function(x){return mc(x[0],x[1],x.slice(2));});
  if(p===6)return group('相反詞',antQ(25)).concat(group('方向',dirQ()));
  if(p===7)return wordQ(vocab);
  if(p===10)return group('時間',timeQ()).concat(group('興趣',hobQ()));
  if(p===4||p===9){var s=[];(p===9?SCENES2:SCENES).forEach(function(sc,k){sc.q.forEach(function(x){var it=mc(x[0],x[1],x.slice(2));it.s=k;s.push(it);});});return s;}
  return shuf(p===8?SENT2:SENT).map(function(x){var w=x[0].split(' '),m;do{m=shuf(w.map(function(_,i){return i;}));}while(m.map(function(i){return w[i];}).join(' ')===x[0]);
    return{w:w,mix:m,used:[],th:x[1],ok:[x[0]].concat(x[2]||[])};});
}
function group(g,a){a.forEach(function(x){x.g=g;});return a;}
function mcj(q,jq,th,opts){var it=mc(q,th,opts.map(function(o){return o[0];}));it.jq=jq;it.jo={};opts.forEach(function(o){it.jo[o[0]]=o[1];});return it;}
function antQ(n){
  var pairs=[],words={},opp={};
  ANT.forEach(function(g){g.pairs.forEach(function(p){var a=p[0],b=p[1],o=p[2]||{};if(o.ng)return;words[a.c]=a;if(!b)return;words[b.c]=b;pairs.push([a,b]);(opp[a.c]=opp[a.c]||{})[b.c]=1;(opp[b.c]=opp[b.c]||{})[a.c]=1;});});
  return shuf(pairs).slice(0,n).map(function(p){var s=shuf(p),q=s[0],a=s[1];
    var wr=shuf(Object.keys(words).filter(function(c){return c!==q.c&&!opp[q.c][c]&&words[c].t!==a.t;})).slice(0,3).map(function(c){return words[c];});
    var it=mcj(q.c,q.j,q.t,[a].concat(wr).map(function(w){return[w.c,w.j];}));it.ask='相反詞係？';return it;});
}
function dirQ(){
  var extra=[{scene:'🏫🌳',zh:'學校___面有一個公園。',j:'hok6 haau6 ___ min6 jau5 jat1 go3 gung1 jyun2.',t:'ด้าน ___ โรงเรียนมีสวนสาธารณะ (อยู่ข้างหลัง)',opts:[{w:'後',j:'hau6'},{w:'前',j:'cin4'},{w:'入',j:'jap6'},{w:'上',j:'soeng6'}],why:''},
    {scene:'🚶 ➡️',zh:'洗手間喺右面，你要轉___。',j:'sai2 sau2 gaan1 hai2 jau6 min6, nei5 jiu3 zyun3 ___.',t:'ห้องน้ำอยู่ทางขวา คุณต้องเลี้ยว ___',opts:[{w:'右',j:'jau6'},{w:'左',j:'zo2'},{w:'上',j:'soeng6'},{w:'後',j:'hau6'}],why:''}];
  return shuf(DIR.concat(extra)).slice(0,25).map(function(q){var it=mcj(q.zh.replace('___','（　）'),q.j,q.t,q.opts.map(function(o){return[o.w,o.j];}));it.scene=q.scene;return it;});
}
function timeQ(){
  function fill(x){var s=TIM.SET[x.set],it=mcj(x.s.replace('___','（　）'),x.j,x.t,s.map(function(o){return[o[0],o[1]];}));it.a=s[x.best][0];return it;}
  var a=shuf(TIM.A).slice(0,10).map(fill),b=shuf(TIM.B.filter(function(x){return x.ok.length===1;})).slice(0,5).map(fill),seen={},c=[];
  while(c.length<10){var h=1+(Math.random()*12|0),m=5*(Math.random()*12|0);if(seen[h+':'+m])continue;seen[h+':'+m]=1;
    var t=[[h,m],[h%12+1,m],[h,(m+30)%60],[h,(60-m)%60],[(h+10)%12+1,m],[h,(m+5)%60]],o=[],u={};
    for(var k=0;k<t.length&&o.length<4;k++){var z=TIM.ziP(t[k][0],t[k][1]);if(!u[z.c]){u[z.c]=1;o.push([z.c,z.j]);}}
    var it=mcj('而家幾點？','ji4 gaa1 gei2 dim2','ตอนนี้กี่โมง',o);it.clock=[h,m];c.push(it);}
  return shuf(a.concat(b,c));
}
function hobQ(){
  var H=HOB.H,make={'做':1,'整':1,'煮':1,'焗':1,'煲':1,'包':1},vj={};
  H.forEach(function(h){vj[h[5]]=h[3].split(' ')[0];});
  var order=shuf(H.filter(function(h){return h[2].indexOf(h[5])===0;}));
  var verbs=order.slice(0,10).map(function(h){var v=h[5];
    var wr=shuf(Object.keys(vj).filter(function(x){return x!==v&&!(make[v]&&make[x])&&!(v==='跑'&&x==='行');})).slice(0,3);
    return mcj('（　）'+h[2].slice(1),h[3].split(' ').slice(1).join(' '),h[4],[v].concat(wr).map(function(x){return[x,vj[x]];}));});
  var mean=order.slice(10,18).map(function(h){var wr=shuf(H.filter(function(x){return x[2]!==h[2]&&x[4]!==h[4];})).slice(0,3);
    var it=mcj('',' ',h[4],[h].concat(wr).map(function(x){return[x[2],x[3]];}));it.ask=h[1]+' 邊個啱？';return it;});
  var freq=HOB.FREQ.map(function(f){var wr=shuf(HOB.FREQ.filter(function(x){return x!==f;})).slice(0,3);
    var it=mcj('',' ',f.t,[f].concat(wr).map(function(x){return[x.c,x.j];}));it.ask='幾耐一次？';return it;});
  return shuf(verbs.concat(mean,freq));
}
function wordQ(vocab){
  var all=vocab.all;
  return vocab.pick.map(function(w){var u={},wr=[];u[w.thai]=1;shuf(all).some(function(x){if(!u[x.thai]){u[x.thai]=1;wr.push(x.thai);}return wr.length===3;});
    var it=mc(w['char'],'',[w.thai].concat(wr));it.jq=w.jyutping;return it;});
}
function right(it){
  if(cur===1)return it.pct!==null&&it.pct>=PASS;
  if(isOrd())return it.ok.indexOf(it.used.map(function(i){return it.w[i];}).join(' '))>=0;
  return it.pick===it.a;}
function done(it){return cur===1?it.tries>0:isOrd()?it.used.length===it.w.length:it.pick!==null;}
function score(){return st.items.filter(right).length*(isOrd()?2:1);}

/* ── 詞彙 Sheet ── */
function csv(t){var rows=[],row=[],v='',q=false;t=t.replace(/^\uFEFF/,'');
  for(var i=0;i<t.length;i++){var c=t[i];if(q){if(c==='"'){if(t[i+1]==='"'){v+='"';i++;}else q=false;}else v+=c;}
    else if(c==='"')q=true;else if(c===','){row.push(v.trim());v='';}else if(c==='\n'){row.push(v.trim());rows.push(row);row=[];v='';}else if(c!=='\r')v+=c;}
  row.push(v.trim());rows.push(row);
  var h=rows.shift();return rows.map(function(r){var o={};h.forEach(function(k,i){o[k.trim()]=r[i]||'';});return o;});}
var TAG=/[(（]\s*(num|class|clf|n|v|vb|verb|adj|adv|noun|place|time|name|sb|sth)\s*\.?\s*[)）]/i;
function eligible(rows){var seen={};return rows.filter(function(w){
  var c=w['char']||'',j=(w.jyutping||'').toLowerCase().match(/[a-z]+[1-6]/g)||[];
  var han=(c.match(/[\u3400-\u9fff]/g)||[]).length;
  if(!han||han>8||j.length!==han||seen[c])return false;
  if(TAG.test(c+' '+w.english+' '+w.jyutping+' '+w.thai))return false;
  seen[c]=1;return true;});}

/* ── 朗讀（聲音播放，聽力卷用） ── */
var voice=null;
function findVoice(){var v=window.speechSynthesis?speechSynthesis.getVoices():[];voice=v.filter(function(x){return /zh[-_]HK|yue/i.test(x.lang);})[0]||null;}
if(window.speechSynthesis){findVoice();speechSynthesis.addEventListener('voiceschanged',findVoice);}
function say(text,rate){speechSynthesis.cancel();setTimeout(function(){var u=new SpeechSynthesisUtterance(text.replace(/洱/g,'李'));u.lang='zh-HK';if(voice)u.voice=voice;u.rate=rate;speechSynthesis.speak(u);},80);}

/* ── 畫面 ── */
function home(){
  clearInterval(tick);tm.textContent='';cur=0;if(window.speechSynthesis)speechSynthesis.cancel();
  app.innerHTML='<p>每份 50 分，限時 '+MIN+' 分鐘<br><span class="th">ชุดละ 50 คะแนน เวลา '+MIN+' นาที</span></p>'+PAPERS.map(function(p,i){
    var s=load(i+1);
    return '<button class="card" data-open="'+(i+1)+'"><b>小測（'+p.n+'）'+R(p.t)+'</b><span class="th">'+p.th+'</span>'+(s?'<em>'+(s.sent!==undefined&&s.end===0?'已交 '+s.score+'/50':'做緊')+'</em>':'')+'</button>';}).join('');
  window.scrollTo(0,0);
}
function cover(p){
  var P=PAPERS[p-1];
  app.innerHTML='<h2>小測（'+P.n+'）'+R(P.t)+'</h2><p class="th">'+P.th+'</p><label>姓名 <span class="th">ชื่อ</span><input id="nm" autocomplete="name"></label><button class="main" data-start="'+p+'">開始 <span class="th">เริ่ม</span></button><p id="msg" class="warn"></p><button class="link" data-home="1">← 返回</button>';
}
function start(p){
  var name=document.getElementById('nm').value.trim(),msg=document.getElementById('msg');
  if(!name){msg.textContent='請先填姓名 กรุณาใส่ชื่อ';return;}
  function go(vocab){cur=p;st={name:name,end:Date.now()+MIN*60000,items:build(p,vocab),plays:{}};save();paper();}
  if(p!==1&&p!==7)return go();
  msg.textContent='讀緊詞彙… กำลังโหลด';
  fetch(SHEET+'&_='+Date.now(),{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.text();}).then(function(t){
    var all=eligible(csv(t)).filter(function(w){return w.thai;});if(all.length<50)throw 0;
    var pick=shuf(all).slice(0,50).map(function(w){return{'char':w['char'],jyutping:w.jyutping,thai:w.thai};});
    go(p===7?{all:all,pick:pick}:pick);
  }).catch(function(){msg.textContent='讀唔到詞彙，請檢查網絡再試 โหลดคำศัพท์ไม่ได้';});
}
function itemHtml(it,i){
  var end=st.end===0,cls=end?(right(it)?' ok':' no'):'',h='<div class="q'+cls+'" id="q'+i+'"><div class="num">'+(i+1)+'</div>';
  if(cur===1){
    h+='<div class="jp">'+esc(it.w.jyutping)+'</div><div class="th">'+esc(it.w.thai)+'</div>';
    if(!end)h+='<button class="mic" data-mic="'+i+'"'+(it.tries>=TRIES?' disabled':'')+'>🎤 讀 อ่าน（仲有 '+(TRIES-it.tries)+' 次）</button>';
    else h+='<div>'+R(it.w['char'])+'</div>';
    h+='<div class="res" id="res'+i+'">'+(it.pct===null?'':'最高 '+it.pct+'% '+(it.pct>=PASS?'✓':'✗')+(it.heard?'　聽到：'+esc(it.heard):''))+'</div>';
  }else if(isOrd()){
    h+='<div class="th">'+it.th+'</div><div class="line">'+(it.used.map(function(k){return '<button class="tok" data-undo="'+i+':'+k+'">'+R(it.w[k])+'</button>';}).join('')||'<span class="th">แตะคำตามลำดับ</span>')+'</div>';
    if(!end)h+='<div>'+it.mix.filter(function(k){return it.used.indexOf(k)<0;}).map(function(k){return '<button class="tok" data-use="'+i+':'+k+'">'+R(it.w[k])+'</button>';}).join('')+'</div>';
    else if(!right(it))h+='<div>答案：'+R(it.ok[0].replace(/ /g,''))+'</div>';
  }else{
    if(it.scene)h+='<div class="scn">'+R(it.scene)+'</div>';
    if(it.clock)h+='<div class="clk">'+TIM.clock(it.clock[0],it.clock[1],'big')+'</div>';
    if(it.ask)h+='<div class="ask">'+R(it.ask)+'</div>';
    h+='<div class="zh">'+(it.jq?RJ(it.q,it.jq):R(it.q))+'</div><div class="th'+(it.ask==='幾耐一次？'?' th2':'')+'">'+it.th+'</div>'+it.o.map(function(o,k){
      var c=it.pick===o?' sel':'';if(end&&o===it.a)c+=' ans';
      return '<button class="opt'+c+'" data-pick="'+i+':'+k+'">'+(it.jo?RJ(o,it.jo[o]):cur===7?esc(o):R(o))+'</button>';}).join('');
  }
  return h+'</div>';
}
function audio(k){
  var end=st.end===0,s=scn()[k];
  function b(r,label){var id=k+r,left=PLAYS-(st.plays[id]||0);return '<button class="play" data-play="'+k+':'+r+'"'+(!end&&left<1?' disabled':'')+'>'+label+(end?'':'（'+left+'）')+'</button>';}
  return '<div class="scene"><h3>場景 '+(k+1)+'：'+R(s.t)+'</h3><div class="th">'+s.th+'</div>'+b('n','▶ 正常 ปกติ')+b('s','🐢 慢速 ช้า')+(end?'<p class="zh">'+R(s.p)+'</p>':'')+'</div>';
}
function paper(){
  var P=PAPERS[cur-1],end=st.end===0,last=null;
  var h='<button class="link" data-home="1">← 返回目錄</button><h2>小測（'+P.n+'）'+R(P.t)+'</h2><p>'+esc(st.name)+(end?'　<b class="big">'+st.score+' / 50</b>':'')+'</p>';
  if(end)h+='<p id="mail" class="warn">'+(st.sent?'✓ 成績已傳俾老師':'⚠ 成績未傳到 <button data-send="1">再傳一次</button>')+'</p>';
  if(cur===1&&!end){h+='<p class="th">อ่านยฺหวิดเพ็งแล้วกดปุ่มไมค์ ใช้ Chrome หรือ Safari</p>';if(!VR.supported)h+='<p class="warn">呢個瀏覽器唔支援語音辨識，請用 Chrome 或 Safari 開。</p>';}
  if(isLis()&&!voice)h+='<p class="warn">未搵到廣東話聲音，聽力可能讀唔到或者唔準。</p>';
  st.items.forEach(function(it,i){
    if(it.g&&it.g!==last){last=it.g;h+='<h3>'+R(it.g)+'</h3>';}
    if(isLis()&&it.s!==last){last=it.s;h+=audio(it.s);}
    h+=itemHtml(it,i);});
  if(!end)h+='<button class="main" data-submit="1">交卷 ส่งคำตอบ</button>';
  app.innerHTML=h;
  clearInterval(tick);tm.textContent='';if(!end){tick=setInterval(clock,1000);clock();}
}
function redraw(i){var el=document.getElementById('q'+i);if(el)el.outerHTML=itemHtml(st.items[i],i);}
function clock(){var s=Math.max(0,Math.round((st.end-Date.now())/1000));tm.textContent=Math.floor(s/60)+':'+('0'+s%60).slice(-2);if(!s)submit(true);}

/* ── 朗讀評分 ── */
var rec=null;
function mic(i){
  var it=st.items[i],el=document.getElementById('res'+i),p=cur,my=st;
  if(rec){rec.ctl.stop();return;}
  if(!VR.supported||it.tries>=TRIES)return;
  var alts=[],interim='',error='';el.textContent='聽緊… กำลังฟัง';VR.loadLib();
  var mine=rec={};
  mine.ctl=VR.listen({maxAlt:3,
    onStart:function(){mine.t=setTimeout(function(){mine.ctl.stop();},8000);},
    onResult:function(e){var r=e.results[e.results.length-1],l=[];for(var k=0;k<r.length;k++){var t=(r[k].transcript||'').trim();if(t)l.push(t);}if(r.isFinal)alts=l;else interim=l[0]||'';},
    onError:function(c){error=c;},
    onEnd:function(ev){
      clearTimeout(mine.t);if(rec!==mine)return;
      VR.withTimeout(VR.loadLib(),4000).then(function(L){
        if(rec!==mine)return;rec=null;if(st!==my||cur!==p||st.end===0)return;
        if(!alts.length&&interim)alts=[interim];
        if(!alts.length&&(error&&error!=='no-speech'||!(ev.sound||ev.speech))){el.textContent=VR.ERR[error]||'聽唔到聲，再試（唔扣次數）';return;}
        var r=VR.score(VR.target(it.w,L),alts,L);it.tries++;
        if(it.pct===null||r.pct>it.pct){it.pct=r.pct;it.heard=r.heard;}
        save();redraw(i);});
    }});
}

/* ── 交卷 ── */
function submit(auto){
  if(!st||st.end===0)return;
  if(!auto){var left=st.items.filter(function(x){return !done(x);}).length;if(!confirm((left?'仲有 '+left+' 題未做。':'')+'確定交卷？'))return;}
  if(rec){rec.ctl.abort();clearTimeout(rec.t);rec=null;}
  st.score=score();st.end=0;st.sent=false;save();paper();window.scrollTo(0,0);send();
}
function send(){
  var p=cur,my=st;
  var lines=st.items.map(function(it,i){
    var a=cur===1?it.w['char']+' '+it.w.jyutping+' → '+(it.pct===null?'冇讀':it.pct+'% 聽到:'+it.heard):isOrd()?it.used.map(function(k){return it.w[k];}).join(''):it.q+' → '+(it.pick||'冇答');
    return (i+1)+'. '+(right(it)?'✓ ':'✗ ')+a;}).join('\n');
  fetch(FORM,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},
    body:JSON.stringify({_subject:'廣東話小測（'+PAPERS[p-1].n+'）'+st.name+' '+st.score+'/50',name:st.name,score:st.score+'/50',answers:lines})})
  .then(function(r){if(!r.ok)throw 0;my.sent=true;if(st===my){save();paper();}}).catch(function(){var m=document.getElementById('mail');if(m&&st===my)m.innerHTML='⚠ 成績未傳到 <button data-send="1">再傳一次</button>';});
}

app.addEventListener('click',function(e){
  var b=e.target.closest('button');if(!b||b.disabled)return;var d=b.dataset,x;
  if(d.open){var s=load(+d.open);if(s){cur=+d.open;st=s;paper();window.scrollTo(0,0);}else cover(+d.open);}
  else if(d.start)start(+d.start);
  else if(d.home){if(rec){rec.ctl.abort();rec=null;}home();}
  else if(d.submit)submit(false);
  else if(d.send)send();
  else if(d.mic)mic(+d.mic);
  else if(d.play){x=d.play.split(':');if(st.end!==0){var id=x[0]+x[1];st.plays[id]=(st.plays[id]||0)+1;save();b.textContent=b.textContent.replace(/（\d+）/,'（'+(PLAYS-st.plays[id])+'）');if(st.plays[id]>=PLAYS)b.disabled=true;}say(scn()[x[0]].p,x[1]==='n'?0.9:0.6);}
  else if(st&&st.end!==0){
    if(d.pick){x=d.pick.split(':');st.items[x[0]].pick=st.items[x[0]].o[x[1]];save();redraw(+x[0]);}
    else if(d.use){x=d.use.split(':');st.items[x[0]].used.push(+x[1]);save();redraw(+x[0]);}
    else if(d.undo){x=d.undo.split(':');var u=st.items[x[0]].used;u.splice(u.indexOf(+x[1]),1);save();redraw(+x[0]);}
  }
});
/* ── 重組：拖拉 ── */
var drag=null,dragged=false;
app.addEventListener('pointerdown',function(e){
  var b=e.target.closest('.tok');dragged=false;
  if(!b||!isOrd()||!st||st.end===0||e.button>0)return;
  var x=(b.dataset.use||b.dataset.undo).split(':');
  drag={el:b,i:+x[0],k:+x[1],x:e.clientX,y:e.clientY,g:null};
});
window.addEventListener('pointermove',function(e){
  if(!drag)return;
  if(!drag.g){if(Math.abs(e.clientX-drag.x)+Math.abs(e.clientY-drag.y)<8)return;
    drag.g=drag.el.cloneNode(true);drag.g.className='tok ghost';document.body.appendChild(drag.g);drag.el.style.opacity=.3;}
  drag.g.style.left=e.clientX+'px';drag.g.style.top=e.clientY+'px';
  if(e.clientY<90)window.scrollBy(0,-12);else if(e.clientY>window.innerHeight-60)window.scrollBy(0,12);
});
function drop(e,cancel){
  var d=drag;drag=null;if(!d||!d.g)return;d.g.remove();d.el.style.opacity='';dragged=true;setTimeout(function(){dragged=false;},50);
  if(cancel||!st||st.end===0)return;
  var q=document.getElementById('q'+d.i),t=document.elementFromPoint(e.clientX,e.clientY);if(!q||!t||!q.contains(t))return;
  var used=st.items[d.i].used,line=q.querySelector('.line'),r=line.getBoundingClientRect(),from=used.indexOf(d.k);
  if(e.clientY<=r.bottom+12){
    var others=Array.from(line.querySelectorAll('.tok')).filter(function(n){return n!==d.el;}),pos=others.length;
    for(var n=0;n<others.length;n++){var c=others[n].getBoundingClientRect();if(e.clientY<c.top||(e.clientY<=c.bottom&&e.clientX<c.left+c.width/2)){pos=n;break;}}
    if(from>=0)used.splice(from,1);used.splice(pos,0,d.k);
  }else if(from>=0)used.splice(from,1);
  save();redraw(d.i);
}
window.addEventListener('pointerup',function(e){drop(e,false);});
window.addEventListener('pointercancel',function(e){drop(e,true);});
app.addEventListener('click',function(e){if(dragged){e.stopImmediatePropagation();dragged=false;}},true);
if(/[?&]reset=teacher/.test(location.search))[1,2,3,4,5,6,7,8,9,10].forEach(function(p){localStorage.removeItem(KEY+p);});
home();
if(/[?&]check=teacher/.test(location.search)){
  var box=document.createElement('p');box.className='warn';box.textContent='【老師檢查】讀緊詞彙…';app.parentNode.insertBefore(box,app);
  fetch(SHEET+'&_='+Date.now(),{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.text();}).then(function(t){
    var rows=csv(t),ok=eligible(rows);
    box.textContent='【老師檢查】Sheet 共 '+rows.length+' 行；朗讀卷可抽 '+ok.length+' 個；詞彙意思卷可抽 '+ok.filter(function(w){return w.thai;}).length+' 個（要 ≥50）';
  }).catch(function(){box.textContent='【老師檢查】讀唔到 Sheet';});
}
})();

})();
