/* ============================================================
   weather.js — 天氣分頁（#page-weather）
   - 獨立模組：IIFE ＋ wx- 前綴，唔污染全域（只露出 window.WX）
   - 粵拼：<ruby class="jr">字<rt data-j="粵拼"></rt></ruby>（用全站樣式同「粵拼」開關）
   - 泰文：class="thx"，跟全站「泰文」開關
   - #page-weather 加咗 data-jyr-no：jy-engine 唔會再補粵拼（呢頁所有粵拼都係自帶）
   - 計分：答啱一題 APP_AWARD(10)（score-bridge.js）
   - 朗讀：只用粵語 voice（zh-HK > yue-HK > 其他 yue），冇就提示，唔退返普通話
   - 練習題：問題句入面嘅答案字詞會用 XX 遮住（maskZh／maskTh）
   ============================================================ */
(function () {
'use strict';

var page = document.getElementById('page-weather');
var bar  = document.getElementById('wx-bar');
var host = document.getElementById('wx-host');
if (!page || !bar || !host) return;
page.setAttribute('data-jyr-no', '');

/* ═══════════ 資料（四季／警告信號／詞彙／對話／提示）═══════════ */
const SEASONS = [
  {id:'spring', ico:'🌸', color:'#C1704F', zh:'春天', jp:'ceon1 tin1', th:'ฤดูใบไม้ผลิ',
   mz:'三月至五月', mj:'saam1 jyut6 zi3 ng5 jyut6', mt:'มีนาคม – พฤษภาคม', lo:17, hi:27,
   sz:'春天又濕又暖，間中有霧。', sj:'ceon1 tin1 jau6 sap1 jau6 nyun5, gaan3 zung1 jau5 mou6.', st:'ฤดูใบไม้ผลิทั้งชื้นทั้งอุ่น บางครั้งมีหมอก',
   words:[['濕','sap1','ชื้น'],['霧','mou6','หมอก'],['回南天','wui4 naam4 tin1','ช่วงอากาศชื้นจัด ผนังและพื้นเปียก']],
   wear:[['外套','ngoi6 tou3','เสื้อคลุม']]},
  {id:'summer', ico:'☀️', color:'#D9622B', zh:'夏天', jp:'haa6 tin1', th:'ฤดูร้อน',
   mz:'六月至八月', mj:'luk6 jyut6 zi3 baat3 jyut6', mt:'มิถุนายน – สิงหาคม', lo:26, hi:32,
   sz:'夏天好熱，仲有颱風同雷暴。', sj:'haa6 tin1 hou2 jit6, zung6 jau5 toi4 fung1 tung4 leoi4 bou6.', st:'ฤดูร้อนร้อนมาก และมีไต้ฝุ่นกับพายุฝนฟ้าคะนอง',
   words:[['颱風','toi4 fung1','ไต้ฝุ่น'],['雷暴','leoi4 bou6','พายุฝนฟ้าคะนอง'],['驟雨','zau6 jyu5','ฝนซู่'],['悶焗','mun6 guk6','อบอ้าว']],
   wear:[['短袖','dyun2 zau6','เสื้อแขนสั้น'],['遮','ze1','ร่ม']]},
  {id:'autumn', ico:'🍂', color:'#A9701C', zh:'秋天', jp:'cau1 tin1', th:'ฤดูใบไม้ร่วง',
   mz:'九月至十一月', mj:'gau2 jyut6 zi3 sap6 jat1 jyut6', mt:'กันยายน – พฤศจิกายน', lo:21, hi:29,
   sz:'秋天天氣最舒服，又乾爽又涼快。', sj:'cau1 tin1 tin1 hei3 zeoi3 syu1 fuk6, jau6 gon1 song2 jau6 loeng4 faai3.', st:'ฤดูใบไม้ร่วงอากาศสบายที่สุด แห้งและเย็นสบาย',
   words:[['乾爽','gon1 song2','แห้งสบาย'],['涼快','loeng4 faai3','เย็นสบาย']],
   wear:[['薄外套','bok6 ngoi6 tou3','เสื้อคลุมบาง']]},
  {id:'winter', ico:'❄️', color:'#2563eb', zh:'冬天', jp:'dung1 tin1', th:'ฤดูหนาว',
   mz:'十二月至二月', mj:'sap6 ji6 jyut6 zi3 ji6 jyut6', mt:'ธันวาคม – กุมภาพันธ์', lo:13, hi:20,
   sz:'冬天好乾，有冷鋒就會好凍。', sj:'dung1 tin1 hou2 gon1, jau5 laang5 fung1 zau6 wui5 hou2 dung3.', st:'ฤดูหนาวแห้งมาก ถ้ามีมวลอากาศเย็นก็จะหนาวมาก',
   words:[['乾','gon1','แห้ง'],['冷鋒','laang5 fung1','แนวปะทะอากาศเย็น'],['凍','dung3','หนาว']],
   wear:[['大褸','daai6 lau1','เสื้อโค้ทหนา'],['頸巾','geng2 gan1','ผ้าพันคอ']]},
];

const WARNS = [
  // ── 熱帶氣旋信號（風球）
  {id:'t1', g:'tc', bd:'1', shz:'一個「T」字', shj:'jat1 go3 zi6', sht:'รูปตัว T', color:'#1D8A5C', nz:'一號戒備信號', nj:'jat1 hou6 gaai3 bei6 seon3 hou6', nt:'สัญญาณเตรียมพร้อมหมายเลข 1',
   dz:'熱帶氣旋喺香港附近，要留意天氣。', dj:'jit6 daai3 hei3 syun4 hai2 hoeng1 gong2 fu6 gan6, jiu3 lau4 ji3 tin1 hei3.', dt:'พายุหมุนเขตร้อนอยู่ใกล้ฮ่องกง ควรติดตามสภาพอากาศ (ห่างไม่เกินราว 800 กม.)',
   az:'返學返工照常。', aj:'faan1 hok6 faan1 gung1 ziu3 soeng4.', at:'ไปเรียนไปทำงานตามปกติ'},
  {id:'t3', g:'tc', bd:'3', shz:'一個倒轉嘅「T」字', shj:'jat1 go3 dou3 zyun2 ge3 zi6', sht:'รูปตัว T กลับหัว', color:'#A9701C', nz:'三號強風信號', nj:'saam1 hou6 koeng4 fung1 seon3 hou6', nt:'สัญญาณลมแรงหมายเลข 3',
   dz:'風力變強，出街要小心。', dj:'fung1 lik6 bin3 koeng4, ceot1 gaai1 jiu3 siu2 sam1.', dt:'ลมแรงขึ้น ออกไปข้างนอกต้องระวัง (ลมต่อเนื่อง 41–62 กม./ชม.)',
   az:'返學返工照常，唔好去海邊。', aj:'faan1 hok6 faan1 gung1 ziu3 soeng4, m4 hou2 heoi3 hoi2 bin1.', at:'ไปเรียน/ทำงานตามปกติ แต่อย่าไปริมทะเล'},
  {id:'t8', g:'tc', bd:'8', shz:'三角形（向上或者向下）', shj:'saam1 gok3 jing4 hoeng3 soeng6 waak6 ze2 hoeng3 haa6', sht:'สามเหลี่ยมชี้ขึ้นหรือชี้ลง', color:'#D9622B', nz:'八號烈風或暴風信號', nj:'baat3 hou6 lit6 fung1 waak6 bou6 fung1 seon3 hou6', nt:'สัญญาณพายุแรง/พายุหมายเลข 8',
   dz:'風好大，好危險，要留喺屋企。', dj:'fung1 hou2 daai6, hou2 ngai4 him2, jiu3 lau4 hai2 uk1 kei2.', dt:'ลมแรงมากและอันตราย ต้องอยู่บ้าน (ลมต่อเนื่อง 63–117 กม./ชม.)',
   az:'學校停課，好多公司都放假。', aj:'hok6 haau6 ting4 fo3, hou2 do1 gung1 si1 dou1 fong3 gaa3.', at:'โรงเรียนหยุด หลายบริษัทก็หยุดด้วย',
   extra:'八號分四個風向。向上係北，向下係南，一個三角形係西，兩個三角形係東。', ej:'baat3 hou6 fan1 sei3 go3 fung1 hoeng3. hoeng3 soeng6 hai6 bak1, hoeng3 haa6 hai6 naam4, jat1 go3 saam1 gok3 jing4 hai6 sai1, loeng5 go3 saam1 gok3 jing4 hai6 dung1.', et:'สัญญาณ 8 แบ่งเป็น 4 ทิศทางลม สามเหลี่ยมชี้ขึ้น = เหนือ ชี้ลง = ใต้ สามเหลี่ยม 1 อัน = ตะวันตก 2 อัน = ตะวันออก',
   chips:[['東北','dung1 bak1','ตะวันออกเฉียงเหนือ','8NE'],['西北','sai1 bak1','ตะวันตกเฉียงเหนือ','8NW'],['東南','dung1 naam4','ตะวันออกเฉียงใต้','8SE'],['西南','sai1 naam4','ตะวันตกเฉียงใต้','8SW']]},
  {id:'t9', g:'tc', bd:'9', shz:'兩個三角形，好似沙漏', shj:'loeng5 go3 saam1 gok3 jing4 hou2 ci5 saa1 lau6', sht:'สามเหลี่ยมสองอัน คล้ายนาฬิกาทราย', color:'#C1402A', nz:'九號烈風或暴風風力增強信號', nj:'gau2 hou6 lit6 fung1 waak6 bou6 fung1 fung1 lik6 zang1 koeng4 seon3 hou6', nt:'สัญญาณลมแรงขึ้นอีกหมายเลข 9',
   dz:'風力仲會增強，更加危險。', dj:'fung1 lik6 zung6 wui5 zang1 koeng4, gang3 gaa1 ngai4 him2.', dt:'ลมจะแรงขึ้นอีก อันตรายยิ่งขึ้น',
   az:'留喺屋企，唔好出街。', aj:'lau4 hai2 uk1 kei2, m4 hou2 ceot1 gaai1.', at:'อยู่บ้าน อย่าออกไปข้างนอก'},
  {id:'t10', g:'tc', bd:'10', shz:'一個十字', shj:'jat1 go3 sap6 zi6', sht:'เครื่องหมายบวก (กากบาท)', color:'#7f1d1d', nz:'十號颶風信號', nj:'sap6 hou6 geoi6 fung1 seon3 hou6', nt:'สัญญาณเฮอริเคนหมายเลข 10',
   dz:'最危險，風力好似颶風咁強。', dj:'zeoi3 ngai4 him2, fung1 lik6 hou2 ci5 geoi6 fung1 gam3 koeng4.', dt:'อันตรายที่สุด ลมแรงเท่าเฮอริเคน (ตั้งแต่ 118 กม./ชม.ขึ้นไป)',
   az:'一定要留喺安全嘅地方。', aj:'jat1 ding6 jiu3 lau4 hai2 on1 cyun4 ge3 dei6 fong1.', at:'ต้องอยู่ในที่ปลอดภัยเท่านั้น'},
  // ── 暴雨警告
  {id:'ra', g:'rain', bd:'💧', emo:true, round:true, color:'#E5A400', nz:'黃色暴雨警告信號', nj:'wong4 sik1 bou6 jyu5 ging2 gou3 seon3 hou6', nt:'เตือนฝนตกหนัก สีเหลือง',
   dz:'一個鐘頭落多過三十毫米雨。', dj:'jat1 go3 zung1 tau4 lok6 do1 gwo3 saam1 sap6 hou4 mai5 jyu5.', dt:'ฝนตกเกิน 30 มม. ใน 1 ชั่วโมง',
   az:'出街要帶遮，小心水浸。', aj:'ceot1 gaai1 jiu3 daai3 ze1, siu2 sam1 seoi2 zam3.', at:'ออกไปข้างนอกต้องพกร่ม ระวังน้ำท่วม'},
  {id:'rr', g:'rain', bd:'💧', emo:true, round:true, color:'#D32F2F', nz:'紅色暴雨警告信號', nj:'hung4 sik1 bou6 jyu5 ging2 gou3 seon3 hou6', nt:'เตือนฝนตกหนัก สีแดง',
   dz:'一個鐘頭落多過五十毫米雨。', dj:'jat1 go3 zung1 tau4 lok6 do1 gwo3 ng5 sap6 hou4 mai5 jyu5.', dt:'ฝนตกเกิน 50 มม. ใน 1 ชั่วโมง',
   az:'盡量唔好出街。', aj:'zeon6 loeng6 m4 hou2 ceot1 gaai1.', at:'พยายามอย่าออกไปข้างนอก'},
  {id:'rb', g:'rain', bd:'💧', emo:true, round:true, color:'#1A1A1A', nz:'黑色暴雨警告信號', nj:'hak1 sik1 bou6 jyu5 ging2 gou3 seon3 hou6', nt:'เตือนฝนตกหนัก สีดำ',
   dz:'一個鐘頭落多過七十毫米雨。', dj:'jat1 go3 zung1 tau4 lok6 do1 gwo3 cat1 sap6 hou4 mai5 jyu5.', dt:'ฝนตกเกิน 70 มม. ใน 1 ชั่วโมง',
   az:'一定要留喺安全嘅地方。', aj:'jat1 ding6 jiu3 lau4 hai2 on1 cyun4 ge3 dei6 fong1.', at:'ต้องอยู่ในที่ปลอดภัยเท่านั้น',
   extra:'學校：八號風球同黑雨通常都會停課。返工就要睇公司同政府公布。', ej:'hok6 haau6 baat3 hou6 fung1 kau4 tung4 hak1 jyu5 tung1 soeng4 dou1 wui5 ting4 fo3. faan1 gung1 zau6 jiu3 tai2 gung1 si1 tung4 zing3 fu2 gung1 bou3.', et:'โรงเรียนมักหยุดเมื่อมีสัญญาณ 8 หรือฝนดำ ส่วนการทำงานให้ดูประกาศของบริษัทและรัฐบาล'},
  // ── 其他警告
  {id:'hot', g:'other', bd:'🌡', emo:true, color:'#D9622B', nz:'酷熱天氣警告', nj:'huk6 jit6 tin1 hei3 ging2 gou3', nt:'เตือนอากาศร้อนจัด',
   dz:'預計氣溫會去到三十三度或者以上。', dj:'jyu6 gei3 hei3 wan1 wui5 heoi3 dou3 saam1 sap6 saam1 dou6 waak6 ze2 ji5 soeng6.', dt:'คาดว่าอุณหภูมิจะถึง 33 องศาขึ้นไป',
   az:'多啲飲水，唔好喺太陽下面做運動。', aj:'do1 di1 jam2 seoi2, m4 hou2 hai2 taai3 joeng4 haa6 min6 zou6 wan6 dung6.', at:'ดื่มน้ำเยอะๆ อย่าออกกำลังกายกลางแดด'},
  {id:'cold', g:'other', bd:'🥶', emo:true, color:'#2563eb', nz:'寒冷天氣警告', nj:'hon4 laang5 tin1 hei3 ging2 gou3', nt:'เตือนอากาศหนาวเย็น',
   dz:'預計氣溫會跌到十二度或者以下。', dj:'jyu6 gei3 hei3 wan1 wui5 dit3 dou3 sap6 ji6 dou6 waak6 ze2 ji5 haa6.', dt:'คาดว่าอุณหภูมิจะลดลงถึง 12 องศาหรือต่ำกว่า',
   az:'著多啲衫，保暖。', aj:'zoek3 do1 di1 saam1, bou2 nyun5.', at:'ใส่เสื้อผ้าหนาๆ ให้อบอุ่น'},
  {id:'mon', g:'other', bd:'🌬', emo:true, color:'#0891b2', nz:'強烈季候風信號', nj:'koeng4 lit6 gwai3 hau6 fung1 seon3 hou6', nt:'สัญญาณมรสุมแรง',
   dz:'北風好大，海邊同山頂要小心。', dj:'bak1 fung1 hou2 daai6, hoi2 bin1 tung4 saan1 deng2 jiu3 siu2 sam1.', dt:'ลมเหนือแรง ระวังชายทะเลและยอดเขา (มักเกิดในหน้าหนาว)',
   az:'唔好去海邊。', aj:'m4 hou2 heoi3 hoi2 bin1.', at:'อย่าไปริมทะเล'},
  {id:'thu', g:'other', bd:'⚡', emo:true, color:'#9333ea', nz:'雷暴警告', nj:'leoi4 bou6 ging2 gou3', nt:'เตือนพายุฝนฟ้าคะนอง',
   dz:'好快會打雷閃電，有大雨。', dj:'hou2 faai3 wui5 daa2 leoi4 sim2 din6, jau5 daai6 jyu5.', dt:'เร็วๆ นี้จะมีฟ้าร้องฟ้าผ่า และฝนตกหนัก',
   az:'即刻入屋，唔好企喺樹下面。', aj:'zik1 hak1 jap6 uk1, m4 hou2 kei5 hai2 syu6 haa6 min6.', at:'เข้าไปในอาคารทันที อย่ายืนใต้ต้นไม้'},
  {id:'slip', g:'other', bd:'⛰', emo:true, color:'#92400e', nz:'山泥傾瀉警告', nj:'saan1 nai4 king1 se3 ging2 gou3', nt:'เตือนดินถล่ม',
   dz:'大雨之後，斜坡會比較危險。', dj:'daai6 jyu5 zi1 hau6, ce4 bo1 wui5 bei2 gaau3 ngai4 him2.', dt:'หลังฝนตกหนัก ทางลาดชันจะอันตรายกว่าปกติ',
   az:'唔好行近斜坡。', aj:'m4 hou2 haang4 gan6 ce4 bo1.', at:'อย่าเดินใกล้ทางลาดชัน'},
];

const WGROUPS = {
  tc:{zh:'熱帶氣旋警告信號', jp:'jit6 daai3 hei3 syun4 ging2 gou3 seon3 hou6', th:'สัญญาณพายุหมุนเขตร้อน (風球)'},
  rain:{zh:'暴雨警告信號', jp:'bou6 jyu5 ging2 gou3 seon3 hou6', th:'สัญญาณเตือนฝนตกหนัก'},
  other:{zh:'其他天氣警告', jp:'kei4 taa1 tin1 hei3 ging2 gou3', th:'สัญญาณเตือนอื่นๆ'},
};

const VOCAB = {
  '天氣':[['晴天','cing4 tin1','ฟ้าแจ่มใส'],['陰天','jam1 tin1','ฟ้าครึ้ม'],['多雲','do1 wan4','เมฆมาก'],['落雨','lok6 jyu5','ฝนตก'],['毛毛雨','mou4 mou4 jyu5','ฝนปรอย'],['大雨','daai6 jyu5','ฝนตกหนัก'],['打雷','daa2 leoi4','ฟ้าร้อง'],['閃電','sim2 din6','ฟ้าแลบ'],['起霧','hei2 mou6','หมอกลง'],['吹風','ceoi1 fung1','ลมพัด'],['大風','daai6 fung1','ลมแรง'],['水浸','seoi2 zam3','น้ำท่วม']],
  '感覺':[['熱','jit6','ร้อน'],['凍','dung3','หนาว'],['涼快','loeng4 faai3','เย็นสบาย'],['暖','nyun5','อุ่น'],['濕','sap1','ชื้น'],['乾','gon1','แห้ง'],['悶焗','mun6 guk6','อบอ้าว']],
  '預報':[['天氣預報','tin1 hei3 jyu6 bou3','พยากรณ์อากาศ'],['天文台','tin1 man4 toi4','หอดูดาว (หน่วยงานอุตุฯ)'],['氣溫','hei3 wan1','อุณหภูมิ'],['濕度','sap1 dou6','ความชื้น'],['颱風','toi4 fung1','ไต้ฝุ่น'],['風球','fung1 kau4','สัญญาณพายุ'],['掛風球','gwaa3 fung1 kau4','ชู/ประกาศสัญญาณพายุ'],['除風球','ceoi4 fung1 kau4','ยกเลิกสัญญาณพายุ'],['黃雨','wong4 jyu5','ฝนเหลือง'],['紅雨','hung4 jyu5','ฝนแดง'],['黑雨','hak1 jyu5','ฝนดำ']],
  '用品':[['遮','ze1','ร่ม'],['雨衣','jyu5 ji1','เสื้อกันฝน'],['冷氣','laang5 hei3','แอร์'],['大褸','daai6 lau1','เสื้อโค้ทหนา'],['太陽','taai3 joeng4','ดวงอาทิตย์'],['紫外線','zi2 ngoi6 sin3','รังสียูวี']],
};

const PHRASES = [
  ['今日天氣點呀？','gam1 jat6 tin1 hei3 dim2 aa3?','วันนี้อากาศเป็นยังไงบ้าง'],
  ['今日好熱。','gam1 jat6 hou2 jit6.','วันนี้ร้อนมาก'],
  ['今日幾多度呀？','gam1 jat6 gei2 do1 dou6 aa3?','วันนี้กี่องศา'],
  ['出面落緊雨。','ceot1 min6 lok6 gan2 jyu5.','ข้างนอกฝนกำลังตก'],
  ['聽日會唔會落雨呀？','ting1 jat6 wui5 m4 wui5 lok6 jyu5 aa3?','พรุ่งนี้ฝนจะตกไหม'],
  ['天氣預報話聽日有颱風。','tin1 hei3 jyu6 bou3 waa6 ting1 jat6 jau5 toi4 fung1.','พยากรณ์อากาศบอกว่าพรุ่งนี้มีไต้ฝุ่น'],
  ['記得帶遮呀！','gei3 dak1 daai3 ze1 aa3!','อย่าลืมพกร่มนะ'],
  ['好悶焗呀，開冷氣啦。','hou2 mun6 guk6 aa3, hoi1 laang5 hei3 laa1.','อบอ้าวจัง เปิดแอร์เถอะ'],
];

const DIALOGS = [
  {t:'今日好熱', ico:'☀️', thai:'วันนี้ร้อนมาก', lines:[
    ['A','今日天氣點呀？','gam1 jat6 tin1 hei3 dim2 aa3?','วันนี้อากาศเป็นยังไงบ้าง'],
    ['B','好熱呀，三十三度。','hou2 jit6 aa3, saam1 sap6 saam1 dou6.','ร้อนมาก 33 องศา'],
    ['A','酷熱天氣警告生效，記得飲多啲水。','huk6 jit6 tin1 hei3 ging2 gou3 saang1 haau6, gei3 dak1 jam2 do1 di1 seoi2.','มีประกาศเตือนอากาศร้อนจัด อย่าลืมดื่มน้ำเยอะๆ'],
    ['B','好呀，多謝提醒。','hou2 aa3, do1 ze6 tai4 sing2.','ได้เลย ขอบคุณที่เตือน']]},
  {t:'八號風球', ico:'🌀', thai:'สัญญาณพายุหมายเลข 8', lines:[
    ['A','天文台掛咗八號風球喇！','tin1 man4 toi4 gwaa3 zo2 baat3 hou6 fung1 kau4 laa3!','หอดูดาวประกาศสัญญาณพายุหมายเลข 8 แล้ว!'],
    ['B','咁聽日唔使返學喇。','gam3 ting1 jat6 m4 sai2 faan1 hok6 laa3.','งั้นพรุ่งนี้ไม่ต้องไปโรงเรียนแล้ว'],
    ['A','係呀，不過今晚風大，唔好出街。','hai6 aa3, bat1 gwo3 gam1 maan5 fung1 daai6, m4 hou2 ceot1 gaai1.','ใช่ แต่คืนนี้ลมแรง อย่าออกไปข้างนอก'],
    ['B','我哋留喺屋企睇電視啦。','ngo5 dei6 lau4 hai2 uk1 kei2 tai2 din6 si6 laa1.','พวกเราอยู่บ้านดูทีวีกันเถอะ']]},
  {t:'黑色暴雨', ico:'⛈️', thai:'ฝนดำ', lines:[
    ['A','出面落緊黑雨呀！','ceot1 min6 lok6 gan2 hak1 jyu5 aa3!','ข้างนอกฝนดำกำลังตก!'],
    ['B','咁我哋唔好出去喇。','gam3 ngo5 dei6 m4 hou2 ceot1 heoi3 laa3.','งั้นเราอย่าออกไปเลย'],
    ['A','係呀，等雨停咗先走。','hai6 aa3, dang2 jyu5 ting4 zo2 sin1 zau2.','ใช่ รอฝนหยุดก่อนค่อยไป'],
    ['B','好，我同你喺度等。','hou2, ngo5 tung4 nei5 hai2 dou6 dang2.','ได้ เดี๋ยวฉันรอกับคุณที่นี่']]},
];
const TIP={
  t:['點解只有八號分方向？','dim2 gaai2 zi2 jau5 baat3 hou6 fan1 fong1 hoeng3','ทำไมมีเฉพาะสัญญาณ 8 ที่แบ่งทิศทาง?'],
  items:[
   ['八號嘅意思係：烈風或者暴風會由信號所指嘅方向吹嚟。','baat3 hou6 ge3 ji3 si1 hai6, lit6 fung1 waak6 ze2 bou6 fung1 wui5 jau4 seon3 hou6 so2 zi2 ge3 fong1 hoeng3 ceoi1 lai4.','หมายเลข 8 หมายถึง ลมแรงหรือพายุจะพัดมาจากทิศที่สัญญาณบอก'],
   ['熱帶氣旋喺唔同位置經過，香港受到嘅風向都唔同。','jit6 daai3 hei3 syun4 hai2 m4 tung4 wai6 zi3 ging1 gwo3, hoeng1 gong2 sau6 dou3 ge3 fung1 hoeng3 dou1 m4 tung4.','พายุหมุนเขตร้อนผ่านคนละตำแหน่ง ฮ่องกงก็รับลมคนละทิศ'],
   ['所以八號要分東北、西北、東南、西南，等大家知道風從邊度嚟。','so2 ji5 baat3 hou6 jiu3 fan1 dung1 bak1, sai1 bak1, dung1 naam4, sai1 naam4, dang2 daai6 gaa1 zi1 dou6 fung1 cung4 bin1 dou6 lai4.','ดังนั้นสัญญาณ 8 จึงแบ่งเป็น 4 ทิศ (ตะวันออกเฉียงเหนือ ตะวันตกเฉียงเหนือ ตะวันออกเฉียงใต้ ตะวันตกเฉียงใต้) เพื่อให้รู้ว่าลมพัดมาจากทางไหน'],
   ['其他風球唔講方向：一號講距離，三號講強風，九號同十號講風力加強。','kei4 taa1 fung1 kau4 m4 gong2 fong1 hoeng3, jat1 hou6 gong2 geoi6 lei4, saam1 hou6 gong2 koeng4 fung1, gau2 hou6 tung4 sap6 hou6 gong2 fung1 lik6 gaa1 koeng4.','สัญญาณอื่นไม่ระบุทิศทาง: 1 บอกระยะห่าง 3 บอกลมแรง 9 และ 10 บอกว่าลมแรงขึ้นอีก']
  ]
};


/* ═══════════ 介面文字（中文／粵拼／泰文）═══════════ */
var U = {
  tab_season:['四季','sei3 gwai3',''],
  tab_warn:['警告信號','ging2 gou3 seon3 hou6',''],
  tab_vocab:['詞彙','ci4 wui6',''],
  tab_talk:['對話','deoi3 waa6',''],
  tab_quiz:['練習','lin6 zaap6',''],

  s_hero:['香港有四季？','hoeng1 gong2 jau5 sei3 gwai3?','ฮ่องกงมี 4 ฤดูไหม?'],
  s_hero_p:['香港喺亞熱帶，夏天又長又熱，冬天好短。春天同秋天都唔長，而且冇雪。','hoeng1 gong2 hai2 aa3 jit6 daai3, haa6 tin1 jau6 coeng4 jau6 jit6, dung1 tin1 hou2 dyun2. ceon1 tin1 tung4 cau1 tin1 dou1 m4 coeng4, ji4 ce2 mou5 syut3.','ฮ่องกงอยู่เขตกึ่งร้อน ฤดูร้อนยาวและร้อน ฤดูหนาวสั้น ฤดูใบไม้ผลิและใบไม้ร่วงไม่นาน และไม่มีหิมะ'],
  s_note:['溫度係大約數字，每年唔同。','wan1 dou6 hai6 daai6 joek3 sou3 zi6, mui5 nin4 m4 tung4.','ตัวเลขอุณหภูมิเป็นค่าประมาณ แต่ละปีไม่เหมือนกัน'],
  s_about:['大約','daai6 joek3',''],
  s_words:['常見天氣詞','soeng4 gin3 tin1 hei3 ci4','คำที่พบบ่อย'],
  s_wear:['著咩衫／帶咩','zoek3 me1 saam1 daai3 me1','ใส่อะไร / พกอะไร'],

  w_hero:['天氣警告信號','tin1 hei3 ging2 gou3 seon3 hou6','สัญญาณเตือนภัยสภาพอากาศ'],
  w_hero_p1:['天文台會發出唔同嘅警告。最緊要記住：','tin1 man4 toi4 wui5 faat3 ceot1 m4 tung4 ge3 ging2 gou3. zeoi3 gan2 jiu3 gei3 zyu6',''],
  w_hero_p2:['。','',''],
  w_hero_th:['','','หอดูดาวฮ่องกงจะประกาศสัญญาณเตือนต่างๆ ที่ต้องจำให้ได้คือ สัญญาณพายุหมายเลข 8 และฝนดำ'],
  w_and:['同','tung4',''],
  w_8:['八號風球','baat3 hou6 fung1 kau4',''],
  w_black:['黑色暴雨','hak1 sik1 bou6 jyu5',''],
  w_note:['風球同暴雨嘅符號係跟天文台嘅圖案整嘅。','fung1 kau4 tung4 bou6 jyu5 ge3 fu4 hou6 hai6 gan1 tin1 man4 toi4 ge3 tou4 on3 zing2 ge3.','สัญลักษณ์พายุและฝนตกหนักทำตามรูปของหอดูดาวฮ่องกง'],
  w_hang:['掛／除風球','gwaa3 ceoi4 fung1 kau4','ชู / ยกเลิกสัญญาณพายุ'],
  w_gwaa:['掛風球','gwaa3 fung1 kau4','ประกาศ/ชูสัญญาณ'],
  w_ceoi:['除風球','ceoi4 fung1 kau4','ยกเลิกสัญญาณ'],
  w_sent:['天文台掛咗八號風球。','tin1 man4 toi4 gwaa3 zo2 baat3 hou6 fung1 kau4.','หอดูดาวประกาศสัญญาณพายุหมายเลข 8 แล้ว'],
  w_mean:['意思','ji3 si1','ความหมาย'],
  w_do:['點做','dim2 zou6','ควรทำอย่างไร'],
  w_shape:['符號形狀','fu4 hou6 jing4 zong6','รูปร่างสัญลักษณ์'],
  w_tip:['小提示','siu2 tai4 si6','เกร็ดความรู้'],

  v_title:['天氣詞彙','tin1 hei3 ci4 wui6','คำศัพท์เกี่ยวกับอากาศ'],
  v_note:['撳一下詞語就可以聽發音。','gam6 jat1 haa5 ci4 jyu5 zau6 ho2 ji5 teng1 faat3 jam1.','แตะที่คำเพื่อฟังเสียง'],
  v_phr:['常用句子','soeng4 jung6 geoi3 zi2','ประโยคที่ใช้บ่อย'],

  t_title:['天氣對話','tin1 hei3 deoi3 waa6','บทสนทนาเรื่องอากาศ'],

  q_title:['天氣練習','tin1 hei3 lin6 zaap6','แบบฝึกหัดเรื่องอากาศ'],
  q_pick:['揀一個練習。','gaan2 jat1 go3 lin6 zaap6.','เลือกแบบฝึกหัด'],
  m_a:['睇描述，揀信號','tai2 miu4 seot6, gaan2 seon3 hou6','ดูคำอธิบาย เลือกสัญญาณ'],
  m_b:['見到信號，點做？','gin3 dou3 seon3 hou6, dim2 zou6?','เห็นสัญญาณแล้วควรทำอย่างไร'],
  m_c:['呢個係邊個季節？','ni1 go3 hai6 bin1 go3 gwai3 zit3?','นี่คือฤดูอะไร'],
  m_d:['睇符號，認信號','tai2 fu4 hou6, jing6 seon3 hou6','ดูสัญลักษณ์ แล้วบอกว่าเป็นสัญญาณอะไร'],
  h_a:['呢個警告係咩意思？','ni1 go3 ging2 gou3 hai6 me1 ji3 si1?','ข้อความนี้คือสัญญาณอะไร'],
  h_b:['見到呢個信號，應該點做？','gin3 dou3 ni1 go3 seon3 hou6, jing1 goi1 dim2 zou6?','เห็นสัญญาณนี้ ควรทำอย่างไร'],
  h_c:['呢個係邊個季節？','ni1 go3 hai6 bin1 go3 gwai3 zit3?','นี่คือฤดูอะไร'],
  h_d:['呢個符號係咩信號？','ni1 go3 fu4 hou6 hai6 me1 seon3 hou6?','สัญลักษณ์นี้คือสัญญาณอะไร'],
  q_next:['下一題 ›','haa6 jat1 tai4','ข้อต่อไป'],
  q_result:['睇成績','tai2 sing4 zik1','ดูคะแนน'],
  q_back:['‹ 返回','faan1 wui4','ย้อนกลับ'],
  q_done:['完成！','jyun4 sing4!','เสร็จแล้ว!'],
  q_again:['再玩一次','zoi3 waan2 jat1 ci3',''],
  q_menu:['揀其他練習','gaan2 kei4 taa1 lin6 zaap6',''],
  q_right:['啱！','ngaam1!','ถูกต้อง!'],
  q_ans:['答案：','daap3 on3','เฉลย:'],
  sp:['聽','teng1',''],
  nov:['⚠️ 你部機好似冇粵語語音，朗讀可能唔準。','nei5 bou6 gei1 hou2 ci5 mou5 jyut6 jyu5 jyu5 jam1, long5 duk6 ho2 nang4 m4 zeon2.','']
};
var VCAT_JP = {'天氣':'tin1 hei3','感覺':'gam2 gok3','預報':'jyu6 bou3','用品':'jung6 ban2'};
var DLG_JP  = {'今日好熱':'gam1 jat6 hou2 jit6','八號風球':'baat3 hou6 fung1 kau4','黑色暴雨':'hak1 sik1 bou6 jyu5'};

/* ═══════════ 小工具 ═══════════ */
var HAN = /[㐀-鿿]/;
var HAN_G = /[㐀-鿿]/g;
function $(id){ return document.getElementById(id); }
function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function shuffle(a){ a=a.slice(); for(var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var t=a[i]; a[i]=a[j]; a[j]=t; } return a; }
function sylOf(jp){ return String(jp||'').replace(/[,.?!，。？！]/g,' ').trim().split(/\s+/).filter(Boolean); }
// 每個中文字上面一個粵拼（ruby，置中）；標點同英文唔加粵拼
function rb(zh, jp){
  var syl = sylOf(jp), k = 0, out = '';
  Array.from(String(zh)).forEach(function(ch){
    if (HAN.test(ch)) {
      var s = syl[k++];
      out += s ? '<ruby class="jr">'+ch+'<rt data-j="'+esc(s)+'"></rt></ruby>' : esc(ch);
    } else out += esc(ch);
  });
  return '<span class="wx-rb">'+out+'</span>';
}
function th(t){ return t ? '<div class="wx-th thx">'+esc(t)+'</div>' : ''; }
function u(k){ return rb(U[k][0], U[k][1]); }
function ut(k){ return th(U[k][2]); }
// 將答案字詞換成 XX，粵拼同步刪走對應音節
function maskZh(zh, jp, words){
  var syl = sylOf(jp), out = String(zh);
  words.forEach(function(w){
    var i = out.indexOf(w);
    if (i < 0) return;
    var before = (out.slice(0,i).match(HAN_G)||[]).length;
    var n = (w.match(HAN_G)||[]).length;
    syl.splice(before, n);
    out = out.slice(0,i) + 'XX' + out.slice(i + w.length);
  });
  return { zh: out, jp: syl.join(' ') };
}
function maskTh(t, words){
  words.forEach(function(w){ t = String(t).replace(w, 'XX'); });
  return t;
}
function award(n){ try { if (typeof window.APP_AWARD === 'function') window.APP_AWARD(n); } catch(e){} }

/* ═══════════ 粵語朗讀（只用粵語 voice）═══════════ */
var HAS_TTS = ('speechSynthesis' in window) && typeof window.SpeechSynthesisUtterance === 'function';
var voices = [];
function loadVoices(){ try { voices = speechSynthesis.getVoices() || []; } catch(e){ voices = []; } }
if (HAS_TTS) { loadVoices(); try { speechSynthesis.addEventListener('voiceschanged', loadVoices); } catch(e){} }
function pickVoice(){
  var L = function(v){ return String(v.lang||'').replace('_','-').toLowerCase(); };
  return voices.filter(function(v){ return L(v)==='zh-hk'; })[0]
      || voices.filter(function(v){ return L(v)==='yue-hk'; })[0]
      || voices.filter(function(v){ return L(v).indexOf('yue')===0; })[0]
      || null;
}
function say(text){
  if (!HAS_TTS) return;
  var v = pickVoice();
  if (!v) { var n = $('wx-nov'); if (n) n.style.display = ''; }
  try { speechSynthesis.cancel(); } catch(e){}
  setTimeout(function(){
    var ut_ = new SpeechSynthesisUtterance(text);
    if (v) { ut_.voice = v; ut_.lang = v.lang; } else { ut_.lang = 'zh-HK'; }
    ut_.rate = 0.85;
    speechSynthesis.speak(ut_);
  }, 80);
}
function spk(text){
  return HAS_TTS ? '<button type="button" class="wx-spk" data-wx="say" data-say="'+esc(text)+'">▶ '+u('sp')+'</button>' : '';
}

/* ═══════════ 信號符號（跟天文台圖案畫）═══════════ */
var SIGS = {
 '1':{s:'<rect x="12" y="28" width="40" height="10" rx="1"/><rect x="26" y="38" width="12" height="26" rx="1"/>',n:'1',a:'一號戒備信號'},
 '3':{s:'<rect x="26" y="28" width="12" height="26" rx="1"/><rect x="12" y="54" width="40" height="10" rx="1"/>',n:'3',a:'三號強風信號'},
 '8NE':{s:'<polygon points="32,22 12,42 52,42"/><polygon points="32,44 12,64 52,64"/>',n:'8',l:'NE 東北',a:'八號東北'},
 '8NW':{s:'<polygon points="32,32 12,58 52,58"/>',n:'8',l:'NW 西北',a:'八號西北'},
 '8SE':{s:'<polygon points="12,22 52,22 32,42"/><polygon points="12,44 52,44 32,64"/>',n:'8',l:'SE 東南',a:'八號東南'},
 '8SW':{s:'<polygon points="12,32 52,32 32,58"/>',n:'8',l:'SW 西南',a:'八號西南'},
 '9':{s:'<polygon points="12,24 52,24 32,44"/><polygon points="32,44 12,64 52,64"/>',n:'9',a:'九號烈風或暴風風力增強信號'},
 '10':{s:'<rect x="9" y="39" width="46" height="12" rx="1"/><rect x="26" y="22" width="12" height="46" rx="1"/>',n:'10',a:'十號颶風信號'}
};
var RAIN_LAB = { ra:['黃色暴雨','Amber'], rr:['紅色暴雨','Red'], rb:['黑色暴雨','Black'] };
var FF = 'font-family="Noto Sans TC,sans-serif"';
function sigSVG(key, size, bare){
  var d = SIGS[key];
  var num = bare ? '' : '<text x="'+(d.n.length>1?56:60)+'" y="56" font-size="'+(d.n.length>1?26:32)+'" font-weight="900" fill="#333" font-family="Space Mono,monospace">'+d.n+'</text>';
  var lab = (!bare && d.l) ? '<text x="48" y="86" text-anchor="middle" font-size="11" font-weight="700" fill="#333" '+FF+'>'+d.l+'</text>' : '';
  var sh = bare ? '<g transform="translate(16,0)">'+d.s+'</g>' : d.s;
  return '<svg class="wx-sig" data-nojy="1" width="'+size+'" height="'+size+'" viewBox="0 0 96 96" role="img" aria-label="'+d.a+'">'
    +'<rect x="4" y="4" width="88" height="88" rx="16" fill="#fff" stroke="#d9b4ba" stroke-width="2.5"/>'
    +'<g fill="url(#wx-sg)" stroke="#2b2b2b" stroke-width="1" stroke-linejoin="round">'+sh+'</g>'+num+lab+'</svg>';
}
function rainSVG(color, zh, en, size, bare){
  var drops = '';
  for (var i=0;i<5;i++){ var x = 30+i*10; drops += '<line x1="'+x+'" y1="54" x2="'+(x-5)+'" y2="65"/>'; }
  var lab = bare ? '' : '<text x="48" y="77" text-anchor="middle" font-size="12" font-weight="900" fill="'+color+'" '+FF+'>'+zh+'</text>'
    +'<text x="48" y="85" text-anchor="middle" font-size="7" font-weight="700" fill="'+color+'" '+FF+'>'+en+' Rainstorm</text>';
  return '<svg class="wx-sig" data-nojy="1" width="'+size+'" height="'+size+'" viewBox="0 0 96 96" role="img" aria-label="'+zh+'">'
    +'<rect x="4" y="4" width="88" height="88" rx="18" fill="'+color+'"/><rect x="9" y="9" width="78" height="78" rx="14" fill="#fff"/>'
    +'<g'+(bare?' transform="translate(0,8)"':'')+'><g fill="'+color+'"><circle cx="34" cy="38" r="11"/><circle cx="48" cy="30" r="15"/><circle cx="63" cy="39" r="10"/><rect x="24" y="38" width="49" height="12" rx="6"/></g>'
    +'<g stroke="'+color+'" stroke-width="3.5" stroke-linecap="round">'+drops+'</g></g>'+lab+'</svg>';
}
function badge(w, size, bare){
  size = size || 56;
  if (w.g === 'tc') {
    if (w.id === 't8') return '<div class="wx-mini4" style="width:'+size+'px">'+['8NE','8NW','8SE','8SW'].map(function(k){ return sigSVG(k, size/2); }).join('')+'</div>';
    return sigSVG(w.bd, size, bare);
  }
  if (w.g === 'rain') { var L = RAIN_LAB[w.id]; return rainSVG(w.color, L[0], L[1], size, bare); }
  return '<div class="wx-bdg'+(w.round?' round':'')+'" style="background:'+w.color+'">'+w.bd+'</div>';
}

/* ═══════════ 四季 ═══════════ */
function buildSeason(){
  var MIN = 10, MAX = 34;
  var cards = SEASONS.map(function(s){
    var l = (s.lo-MIN)/(MAX-MIN)*100, r = (s.hi-MIN)/(MAX-MIN)*100;
    var chip = function(w){ return '<div class="wx-chip">'+rb(w[0],w[1])+th(w[2])+'</div>'; };
    return '<div class="wx-s-card" style="border-top-color:'+s.color+'">'
     +'<div class="wx-s-head"><div class="wx-s-ico">'+s.ico+'</div><div style="flex:1"><div class="wx-zrow"><div class="wx-s-name">'+rb(s.zh,s.jp)+'</div>'+spk(s.zh)+'</div>'+th(s.th)+'</div></div>'
     +'<div class="wx-s-meta">'+rb(s.mz,s.mj)+th(s.mt)+'</div>'
     +'<div class="wx-temp-bar"><div class="wx-temp-fill" style="left:'+l+'%;width:'+(r-l)+'%;background:'+s.color+'"></div></div>'
     +'<div class="wx-temp-lbl"><span>10°C</span><span style="color:'+s.color+';font-weight:700">'+u('s_about')+' '+s.lo+'–'+s.hi+' °C</span><span>34°C</span></div>'
     +'<div class="wx-s-sent"><div class="wx-zrow">'+rb(s.sz,s.sj)+spk(s.sz)+'</div>'+th(s.st)+'</div>'
     +'<div class="wx-s-lbl">'+u('s_words')+'</div><div class="wx-chips">'+s.words.map(chip).join('')+'</div>'
     +'<div class="wx-s-lbl">'+u('s_wear')+'</div><div class="wx-chips">'+s.wear.map(chip).join('')+'</div>'
     +'</div>';
  }).join('');
  $('wx-p-season').innerHTML =
    '<div class="wx-hero"><div class="wx-hero-t">'+u('s_hero')+'</div>'+ut('s_hero')
    +'<p class="wx-hero-p">'+u('s_hero_p')+'</p>'+ut('s_hero_p')+'</div>'
    +'<div class="wx-note">'+u('s_note')+ut('s_note')+'</div>'
    +'<div class="wx-season-grid">'+cards+'</div>';
}

/* ═══════════ 警告信號 ═══════════ */
function warnCard(w){
  var chips = w.chips ? '<div class="wx-chips">'+w.chips.map(function(c){
    return '<div class="wx-chip wx-dir">'+sigSVG(c[3],52)+'<div>'+rb(c[0],c[1])+th(c[2])+'</div></div>';
  }).join('')+'</div>' : '';
  var extra = w.extra ? '<div class="wx-w-extra">'+rb(w.extra,w.ej)+th(w.et)+chips+'</div>' : '';
  return '<div class="wx-w-card" style="border-left-color:'+w.color+'">'
   +'<div class="wx-w-head">'+badge(w,64)+'<div style="flex:1"><div class="wx-w-name">'+rb(w.nz,w.nj)+'</div>'+th(w.nt)+'</div>'+spk(w.nz)+'</div>'
   +(w.shz ? '<div class="wx-w-row wx-w-shape"><div class="wx-w-lbl">'+u('w_shape')+'</div>'+rb(w.shz,w.shj)+th(w.sht)+'</div>' : '')
   +'<div class="wx-w-row"><div class="wx-w-lbl">'+u('w_mean')+'</div><div class="wx-zrow">'+rb(w.dz,w.dj)+spk(w.dz)+'</div>'+th(w.dt)+'</div>'
   +'<div class="wx-w-act"><div class="wx-w-lbl">'+u('w_do')+'</div>'+rb(w.az,w.aj)+th(w.at)+'</div>'
   +extra+'</div>';
}
function buildWarn(){
  var tcGrid = '<div class="wx-sig-grid c4">'+['1','3','8NE','8NW','8SE','8SW','9','10'].map(function(k){ return sigSVG(k,96); }).join('')+'</div>';
  var rainGrid = '<div class="wx-sig-grid c3">'+['rb','rr','ra'].map(function(id){
    return badge(WARNS.filter(function(x){ return x.id===id; })[0], 96);
  }).join('')+'</div>';
  var tipBox = '<div class="wx-box wx-tip"><div class="wx-w-lbl">💡 '+u('w_tip')+'</div><div class="wx-tip-t">'+rb(TIP.t[0],TIP.t[1])+th(TIP.t[2])+'</div>'
    + TIP.items.map(function(it,i){ return '<div class="wx-tip-i"><span class="wx-tip-n">'+(i+1)+'</span><div>'+rb(it[0],it[1])+th(it[2])+'</div></div>'; }).join('')+'</div>';
  var html = '<div class="wx-hero"><div class="wx-hero-t">'+u('w_hero')+'</div>'+ut('w_hero')
    +'<p class="wx-hero-p">'+u('w_hero_p1')+'<b>'+u('w_8')+'</b>'+u('w_and')+'<b>'+u('w_black')+'</b>'+u('w_hero_p2')+'</p>'+ut('w_hero_th')+'</div>';
  html += '<div class="wx-note">'+u('w_note')+ut('w_note')+'</div>';
  html += '<div class="wx-box"><div class="wx-w-lbl">'+u('w_hang')+'</div>'
    +'<div class="wx-chips"><div class="wx-chip">'+u('w_gwaa')+ut('w_gwaa')+'</div><div class="wx-chip">'+u('w_ceoi')+ut('w_ceoi')+'</div></div>'
    +'<div style="margin-top:8px">'+u('w_sent')+ut('w_sent')+'</div></div>';
  Object.keys(WGROUPS).forEach(function(g){
    var G = WGROUPS[g];
    html += '<div class="sec">'+rb(G.zh,G.jp)+'</div>'+th(G.th);
    if (g==='tc') html += tcGrid + tipBox;
    if (g==='rain') html += rainGrid;
    html += '<div style="margin-top:8px">'+WARNS.filter(function(w){ return w.g===g; }).map(warnCard).join('')+'</div>';
  });
  $('wx-p-warn').innerHTML = html;
}

/* ═══════════ 詞彙 ═══════════ */
var vocabCat = Object.keys(VOCAB)[0];
function buildVocab(){
  var bar_ = '<div class="filter-bar">'+Object.keys(VOCAB).map(function(c){
    return '<button type="button" class="f-btn'+(c===vocabCat?' act':'')+'" data-wx="vcat" data-v="'+esc(c)+'">'+rb(c,VCAT_JP[c])+'</button>';
  }).join('')+'</div>';
  var cards = '<div class="wx-v-grid">'+VOCAB[vocabCat].map(function(v){
    return '<div class="wx-v-card" data-wx="say" data-say="'+esc(v[0])+'">'+rb(v[0],v[1])+th(v[2])+'</div>';
  }).join('')+'</div>';
  var phr = '<div class="sec">💬 '+u('v_phr')+'</div>'+PHRASES.map(function(p){
    return '<div class="wx-phrase"><div class="wx-zrow">'+rb(p[0],p[1])+spk(p[0])+'</div>'+th(p[2])+'</div>';
  }).join('');
  $('wx-p-vocab').innerHTML = '<div class="sec">📚 '+u('v_title')+'</div><div class="wx-note">'+u('v_note')+ut('v_note')+'</div>'+bar_+cards+phr;
}

/* ═══════════ 對話 ═══════════ */
function buildTalk(){
  $('wx-p-talk').innerHTML = '<div class="sec">💬 '+u('t_title')+'</div>'+DIALOGS.map(function(d){
    return '<div style="margin-bottom:22px"><div class="wx-dl-title">'+d.ico+' '+rb(d.t,DLG_JP[d.t])+'</div>'+th(d.thai)+'<div style="margin-top:10px">'
      + d.lines.map(function(l){
          return '<div class="wx-dl-line"><div class="wx-dl-sp">'+l[0]+'</div><div class="wx-dl-b"><div class="wx-zrow">'+rb(l[1],l[2])+spk(l[1])+'</div>'+th(l[3])+'</div></div>';
        }).join('')
      +'</div></div>';
  }).join('');
}

/* ═══════════ 練習 ═══════════ */
var MODES = [
  {id:'A', ico:'🔍', k:'m_a'},
  {id:'B', ico:'🧭', k:'m_b'},
  {id:'C', ico:'🍃', k:'m_c'},
  {id:'D', ico:'🔺', k:'m_d'}
];
// 練習題問題句入面如果直接出現答案，要遮住（XX）：
//   季節題：句入面嘅季節名（春天／夏天…同泰文季節名）
//   信號題：九號「增強」、十號「颶風」（只有答案嗰個選項先有呢啲字）
var MASK_WARN = {
  t9:  { zh:['增強'],  th:['แรงขึ้นอีก'] },
  t10: { zh:['颶風'],  th:['เฮอริเคน'] }
};
function seasonQs(){
  var out = [];
  SEASONS.forEach(function(s){
    var m = maskZh(s.sz, s.sj, [s.zh]);
    out.push({ zh:m.zh, jp:m.jp, th:maskTh(s.st, [s.th]), a:s.id, masked:true });   // 例：XX好乾，有冷鋒就會好凍
    out.push({ zh:s.mz, jp:s.mj, th:s.mt, a:s.id });
  });
  out.push({zh:'回南天',jp:'wui4 naam4 tin1',th:'ช่วงอากาศชื้นจัด',a:'spring'});
  out.push({zh:'大褸',jp:'daai6 lau1',th:'เสื้อโค้ทหนา',a:'winter'});
  out.push({zh:'短袖',jp:'dyun2 zau6',th:'เสื้อแขนสั้น',a:'summer'});
  out.push({zh:'冷鋒',jp:'laang5 fung1',th:'แนวปะทะอากาศเย็น',a:'winter'});
  return out;
}
function mkQuestions(mode){
  var out = [], pool;
  if (mode === 'A') {
    shuffle(WARNS).slice(0,10).forEach(function(w){
      var wr = shuffle(WARNS.filter(function(x){ return x.id!==w.id; })).slice(0,3);
      var mk = MASK_WARN[w.id];
      var zh = w.dz, jp = w.dj, tt = w.dt, canSay = true;
      if (mk) { var m = maskZh(zh, jp, mk.zh); zh = m.zh; jp = m.jp; tt = maskTh(tt, mk.th); canSay = false; }
      out.push({ hint:'h_a',
        prompt:'<div class="wx-zrow" style="justify-content:center;gap:12px">'+rb(zh,jp)+(canSay?spk(w.dz):'')+'</div>'+th(tt),
        opts: shuffle([w].concat(wr)).map(function(x){ return { html:rb(x.nz,x.nj), ok:x.id===w.id }; }),
        explain: u('q_ans')+rb(w.nz,w.nj) });
    });
  } else if (mode === 'B') {
    shuffle(WARNS).slice(0,10).forEach(function(w){
      var seen = {}; seen[w.az] = 1; var wr = [];
      shuffle(WARNS).forEach(function(x){ if (wr.length<3 && !seen[x.az]) { seen[x.az]=1; wr.push(x); } });
      out.push({ hint:'h_b',
        prompt:'<div style="display:flex;align-items:center;justify-content:center;gap:12px">'+badge(w)+rb(w.nz,w.nj)+'</div>'+th(w.nt),
        opts: shuffle([w].concat(wr)).map(function(x){ return { html:'<div>'+rb(x.az,x.aj)+th(x.at)+'</div>', ok:x.az===w.az }; }),
        explain: u('q_ans')+rb(w.az,w.aj) });
    });
  } else if (mode === 'D') {
    pool = WARNS.filter(function(w){ return w.g!=='other'; });
    shuffle(pool).slice(0,10).forEach(function(w){
      var wr = shuffle(pool.filter(function(x){ return x.id!==w.id; })).slice(0,3);
      var ico = w.id==='t8' ? sigSVG(shuffle(['8NE','8NW','8SE','8SW'])[0],96,true) : badge(w,96,true);
      out.push({ hint:'h_d',
        prompt:'<div style="display:flex;justify-content:center">'+ico+'</div>',
        opts: shuffle([w].concat(wr)).map(function(x){ return { html:'<div>'+rb(x.nz,x.nj)+th(x.nt)+'</div>', ok:x.id===w.id }; }),
        explain: u('q_ans')+rb(w.nz,w.nj) });
    });
  } else {
    shuffle(seasonQs()).slice(0,10).forEach(function(q){
      var ans = SEASONS.filter(function(s){ return s.id===q.a; })[0];
      out.push({ hint:'h_c',
        prompt:'<div class="wx-zrow" style="justify-content:center;gap:12px">'+rb(q.zh,q.jp)+(q.masked?'':spk(q.zh))+'</div>'+th(q.th),
        opts: shuffle(SEASONS).map(function(s){ return { html:'<span style="font-size:22px">'+s.ico+'</span>'+rb(s.zh,s.jp), ok:s.id===q.a }; }),
        explain: u('q_ans')+rb(ans.zh,ans.jp) });
    });
  }
  return out;
}

var QZ = { mode:null, qs:[], i:0, score:0, picked:null, done:false };
function buildQuiz(){
  var el = $('wx-p-quiz');
  if (!QZ.mode) {
    el.innerHTML = '<div class="sec">🎮 '+u('q_title')+'</div><div class="wx-note">'+u('q_pick')+ut('q_pick')+'</div>'
      + MODES.map(function(m){
          return '<div class="wx-mode-card" data-wx="mode" data-v="'+m.id+'"><div class="wx-m-ico">'+m.ico+'</div><div><div class="wx-m-t">'+u(m.k)+'</div>'+ut(m.k)+'</div></div>';
        }).join('');
    return;
  }
  if (QZ.done) {
    var n = QZ.qs.length;
    el.innerHTML = '<div class="result-card"><div class="result-emoji">'+(QZ.score>=8?'🎉':QZ.score>=5?'👍':'💪')+'</div>'
      +'<div class="result-title">'+u('q_done')+'</div><div class="result-score">'+QZ.score+' / '+n+'</div>'
      +'<div class="result-thai thx">เก่งมาก!</div>'
      +'<button type="button" class="retry-btn" data-wx="retry">'+u('q_again')+'</button>'
      +'<button type="button" class="f-btn" data-wx="menu">'+u('q_menu')+'</button></div>';
    return;
  }
  var q = QZ.qs[QZ.i], picked = QZ.picked;
  var opts = q.opts.map(function(o,k){
    var cls = 'wx-opt';
    if (picked !== null) cls += o.ok ? ' ok' : (k===picked ? ' bad' : ' dim');
    return '<button type="button" class="'+cls+'" '+(picked===null?'data-wx="opt" data-v="'+k+'"':'')+'>'+o.html+'</button>';
  }).join('');
  var fb = '';
  if (picked !== null) {
    var good = q.opts[picked].ok;
    fb = '<div class="fb '+(good?'ok':'err')+'">'+(good?'✓ '+u('q_right'):'✗ '+q.explain)+'</div>'
      +'<div style="text-align:center"><button type="button" class="retry-btn" data-wx="next">'+(QZ.i+1>=QZ.qs.length?u('q_result'):u('q_next'))+'</button></div>';
  }
  el.innerHTML = '<div class="wx-q-hdr"><span class="score-pill">★ '+QZ.score*10+'</span><button type="button" class="f-btn" data-wx="menu">'+u('q_back')+'</button><span class="round-pill">'+(QZ.i+1)+' / '+QZ.qs.length+'</span></div>'
    +'<div class="wx-q-card"><div class="wx-q-hint">'+u(q.hint)+ut(q.hint)+'</div>'+q.prompt+'</div><div class="wx-opts">'+opts+'</div>'+fb;
}

/* ═══════════ 分頁／事件 ═══════════ */
var TABS = ['season','warn','vocab','talk','quiz'];
var ICON = { season:'🍃', warn:'🚩', vocab:'📚', talk:'💬', quiz:'🎮' };
var curTab = 'season';
function showTab(id){
  curTab = id;
  Array.prototype.forEach.call(bar.querySelectorAll('.tm-tab'), function(b){ b.classList.toggle('act', b.getAttribute('data-v')===id); });
  Array.prototype.forEach.call(host.querySelectorAll('.wx-pane'), function(p){ p.style.display = (p.id==='wx-p-'+id) ? '' : 'none'; });
}
function init(){
  host.innerHTML =
    '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs><linearGradient id="wx-sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#707070"/><stop offset="1" stop-color="#262626"/></linearGradient></defs></svg>'
    +'<div id="wx-nov" class="wx-nov" data-nojy="1" style="display:none">'+u('nov')+'</div>'
    + TABS.map(function(t){ return '<div class="wx-pane" id="wx-p-'+t+'"></div>'; }).join('');
  bar.innerHTML = TABS.map(function(t){
    return '<button type="button" class="tm-tab" data-wx="tab" data-v="'+t+'">'+ICON[t]+' '+u('tab_'+t)+'</button>';
  }).join('');
  buildSeason(); buildWarn(); buildVocab(); buildTalk(); buildQuiz();
  showTab('season');
}

page.addEventListener('click', function(e){
  var t = e.target.closest ? e.target.closest('[data-wx]') : null;
  if (!t || !page.contains(t)) return;
  var a = t.getAttribute('data-wx'), v = t.getAttribute('data-v');
  if (a === 'tab') showTab(v);
  else if (a === 'say') say(t.getAttribute('data-say'));
  else if (a === 'vcat') { vocabCat = v; buildVocab(); }
  else if (a === 'mode' || a === 'retry') {
    QZ.mode = (a==='retry') ? QZ.mode : v; QZ.qs = mkQuestions(QZ.mode); QZ.i = 0; QZ.score = 0; QZ.picked = null; QZ.done = false; buildQuiz();
  }
  else if (a === 'menu') { QZ.mode = null; if (HAS_TTS) { try { speechSynthesis.cancel(); } catch(err){} } buildQuiz(); }
  else if (a === 'opt') {
    if (QZ.picked !== null) return;
    QZ.picked = +v;
    if (QZ.qs[QZ.i].opts[QZ.picked].ok) { QZ.score++; award(10); }
    buildQuiz();
  }
  else if (a === 'next') {
    if (QZ.i + 1 >= QZ.qs.length) QZ.done = true; else { QZ.i++; QZ.picked = null; }
    buildQuiz();
  }
});

// 切去其他分頁就停咗朗讀
var tabBar = $('tabBar');
if (tabBar) tabBar.addEventListener('click', function(){ if (HAS_TTS) { try { speechSynthesis.cancel(); } catch(err){} } });

// 後備：如果 app.js 嘅分頁切換唔識「weather」，呢度補返（只喺 app.js 冇處理時先行）
var wxBtn = document.querySelector('.tab-btn[data-tab="weather"]');
if (wxBtn) wxBtn.addEventListener('click', function(){
  setTimeout(function(){
    if (page.classList.contains('act')) return;
    Array.prototype.forEach.call(document.querySelectorAll('.page'), function(p){ p.classList.remove('act'); });
    Array.prototype.forEach.call(document.querySelectorAll('.tab-btn'), function(b){ b.classList.remove('act'); });
    var ls = $('loadingScreen'); if (ls) ls.style.display = 'none';
    page.classList.add('act'); wxBtn.classList.add('act');
    window.scrollTo(0, 0);
  }, 0);
});

init();
window.WX = { show: function(){ showTab(curTab); } };
})();
