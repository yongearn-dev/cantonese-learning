/* speech.js — 全站共用語音層（要喺 app.js 之前載入）
   做兩件事：
   1) 所有 speechSynthesis.speak() 嘅中文句子，一律用粵語 voice（zh-HK / zh_HK / yue-HK / yue-Hant-HK…），
      唔再俾個別分頁自己退回 zh-TW／普通話。
   2) 朗讀文字修正：「洱」統一讀「李」（只改讀出嚟嘅字，畫面上嘅字同粵拼唔變）。
   原理：包住 SpeechSynthesis.prototype.speak / cancel，所以各分頁原有嘅 Speech 物件唔使逐個改。 */
(function(){
'use strict';
if(!('speechSynthesis' in window)||typeof SpeechSynthesisUtterance==='undefined')return;
var SYN=window.speechSynthesis;
var proto=Object.getPrototypeOf(SYN);
if(proto.__jySpeechPatched)return;
proto.__jySpeechPatched=true;

/* ── 朗讀用字替換（只影響發音）──
   洱：不同系統會讀 nei5／ji5(耳)／lei5(李)，統一用「李」。 */
var SPEAK_FIX={'洱':'李'};
var FIX_RE=new RegExp(Object.keys(SPEAK_FIX).join('|'),'g');
function speechText(t){return String(t==null?'':t).replace(FIX_RE,function(c){return SPEAK_FIX[c];});}

/* ── 揀粵語 voice ── */
var HAN=/[㐀-鿿豈-﫿]/;
var CANT=/^(zh[-_]HK|yue)/i;                  // zh-HK、zh_HK、yue-HK、yue-Hant-HK、yue-CN…
var voice=null,warned=false;
function rank(v){                              // 越細越優先
  var l=(v.lang||'').replace('_','-').toLowerCase();
  if(l==='zh-hk')return 0;
  if(l==='yue-hk'||l==='yue-hant-hk')return 1;
  return 2;
}
function pick(){
  var vs=[];try{vs=SYN.getVoices()||[];}catch(e){}
  var best=null;
  for(var i=0;i<vs.length;i++){
    if(!CANT.test(vs[i].lang||''))continue;
    if(!best||rank(vs[i])<rank(best)||(rank(vs[i])===rank(best)&&vs[i].localService&&!best.localService))best=vs[i];
  }
  voice=best;
  if(vs.length&&!voice)notice();
  return voice;
}
try{SYN.addEventListener('voiceschanged',pick);}catch(e){}   // 唔用 onvoiceschanged＝，避免蓋走其他模組
pick();

/* ── 冇粵語 voice 時：提示一次，唔好靜靜雞讀普通話 ── */
function notice(){
  if(warned)return;warned=true;
  function show(){
    if(document.getElementById('jy-speech-warn'))return;
    var d=document.createElement('div');
    d.id='jy-speech-warn';d.setAttribute('data-nojy','1');
    d.style.cssText='position:fixed;left:12px;right:12px;bottom:12px;z-index:99999;background:#FAEAE4;color:#7a2a1a;border:1.5px solid #EBC1B6;border-radius:12px;padding:10px 36px 10px 14px;font:13px/1.5 "Noto Sans TC",sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.15)';
    d.innerHTML='🔇 呢部機搵唔到粵語語音，系統會用返預設語音（可能讀成普通話）。請喺手機／電腦設定加入「粵語（香港）」語音，或者改用 Chrome／Safari。';
    var x=document.createElement('button');x.textContent='✕';x.setAttribute('aria-label','關閉');
    x.style.cssText='position:absolute;top:6px;right:8px;border:none;background:none;font-size:16px;cursor:pointer;color:inherit';
    x.onclick=function(){d.remove();};d.appendChild(x);document.body.appendChild(d);
  }
  if(document.body)show();else document.addEventListener('DOMContentLoaded',show);
}

/* ── 包住 cancel／speak ── */
var origSpeak=proto.speak,origCancel=proto.cancel,cancelAt=0;
proto.cancel=function(){cancelAt=Date.now();return origCancel.apply(this,arguments);};
proto.speak=function(u){
  var self=this;
  try{
    if(u&&typeof u.text==='string'&&HAN.test(u.text)){
      u.text=speechText(u.text);
      var v=voice||pick();
      if(v){u.voice=v;u.lang=v.lang;}
      else{u.voice=null;u.lang='zh-HK';}          // 冇粵語 voice：唔指定 voice，等系統按 zh-HK 揀
    }
  }catch(e){}
  var go=function(){return origSpeak.call(self,u);};
  var wait=80-(Date.now()-cancelAt);              // Chrome：cancel 後即刻 speak 會被吞，隔 80ms
  if(wait>0&&wait<=80){setTimeout(go,wait);return;}
  return go();
};

/* 方便除錯：喺 Console 打 JYSPEECH.info() */
window.JYSPEECH={
  speechText:speechText,
  info:function(){var v=pick();return{cantoneseVoice:v?v.name+' ('+v.lang+')':null,voices:(SYN.getVoices()||[]).map(function(x){return x.name+' ['+x.lang+']';})};}
};
})();
