/* js/soundalike.js — 「音近」分頁（#page-soundalike／#sa-root）
 * 模式：圖鑑、聽音辨詞、例句填空、聽音排序、重溫弱項（錯題簿，localStorage 'sa_weak_v1'）
 * 資料：PAIRS（音近組別，2–3 個字）、SENT（例句，逐字對應粵拼）都喺本檔。
 * 粵拼：自己出 <ruby class="jr">；其餘中文交 jy-engine 用 JYM 補（新增字見 JYM 補充清單）。
 * 樣式：css/soundalike.css（全部掛喺 #sa-root 下面）。
 * 離開分頁：window.saLeave（index.html 嘅 showTab 會叫）。
 */
(function(){
'use strict';

/* ========= 資料：音近詞配對 =========
   type: 聲調 / 韻母 / 韻尾 / 同音 / 詞組
   jp 粵拼；th 泰文意思 */
var PAIRS=[
 {id:1,type:'韻母',a:{zh:'九點',jp:'gau2 dim2',th:'เก้าโมง'},b:{zh:'搞掂',jp:'gaau2 dim6',th:'เรียบร้อย / จัดการเสร็จ'},tip:'「九點」係 9:00；「搞掂」係「搞定咗」。gau 同 gaau 嘅元音唔同，dim2 同 dim6 聲調都唔同。'},
 {id:2,type:'聲調',a:{zh:'四',jp:'sei3',th:'เลขสี่'},b:{zh:'死',jp:'sei2',th:'ตาย'},tip:'同一個音節，只係聲調唔同：四（第3聲，平）、死（第2聲，上升）。講錯會好尷尬！'},
 {id:3,type:'聲調',a:{zh:'買',jp:'maai5',th:'ซื้อ'},b:{zh:'賣',jp:'maai6',th:'ขาย'},tip:'買（第5聲，低升）同 賣（第6聲，低平）。一買一賣，意思相反，聲調要分清。'},
 {id:4,type:'韻母',a:{zh:'雞',jp:'gai1',th:'ไก่'},b:{zh:'街',jp:'gaai1',th:'ถนน'},tip:'gai 嘅 a 短，gaai 嘅 aa 長。聲調相同（第1聲），只係元音長短唔同。'},
 {id:5,type:'聲調',a:{zh:'魚',jp:'jyu4',th:'ปลา'},b:{zh:'雨',jp:'jyu5',th:'ฝน'},tip:'魚（第4聲，低降）同 雨（第5聲，低升）。'},
 {id:6,type:'聲調',a:{zh:'係',jp:'hai6',th:'ใช่ / เป็น'},b:{zh:'喺',jp:'hai2',th:'อยู่ที่'},tip:'「係」＝是；「喺」＝在。我係老師 ≠ 我喺老師。泰語學生好易搞錯，要特別練。'},
 {id:7,type:'聲調',a:{zh:'糖',jp:'tong4',th:'น้ำตาล / ลูกอม'},b:{zh:'湯',jp:'tong1',th:'ซุป'},tip:'糖（第4聲，低降）同 湯（第1聲，高平）。'},
 {id:8,type:'韻尾',a:{zh:'三',jp:'saam1',th:'เลขสาม'},b:{zh:'山',jp:'saan1',th:'ภูเขา'},tip:'韻尾 -m（閉埋嘴）同 -n（舌尖頂上顎）。泰語都有 -m／-n 分別，可以用泰語嘅感覺去聽。'},
 {id:9,type:'韻尾',a:{zh:'心',jp:'sam1',th:'หัวใจ'},b:{zh:'新',jp:'san1',th:'ใหม่'},tip:'-m 同 -n 結尾：心（閉口）、新（舌尖）。'},
 {id:10,type:'聲調',a:{zh:'識',jp:'sik1',th:'เป็น (ทำได้) / รู้จัก'},b:{zh:'食',jp:'sik6',th:'กิน'},tip:'識（第1聲，高平）同 食（第6聲，低平）：同一個音節 sik，只係聲調唔同。「識講廣東話」＝會講廣東話；「食飯」＝吃飯。尾音 -k 要「收」住，唔好放出氣。'},
 {id:11,type:'聲調',a:{zh:'痛',jp:'tung3',th:'เจ็บ'},b:{zh:'同',jp:'tung4',th:'ด้วยกัน / และ'},tip:'痛（第3聲，中平）同 同（第4聲，低降）。照顧長者好常用「痛」。'},
 {id:12,type:'聲調',a:{zh:'老',jp:'lou5',th:'แก่'},b:{zh:'路',jp:'lou6',th:'ทาง'},tip:'老（第5聲，低升）同 路（第6聲，低平）。'},
 {id:13,type:'聲調',a:{zh:'錢',jp:'cin2',th:'เงิน'},b:{zh:'前',jp:'cin4',th:'ข้างหน้า'},tip:'錢（第2聲，高升）同 前（第4聲，低降）。'},
 {id:14,type:'聲調',a:{zh:'保',jp:'bou2',th:'ปกป้อง / รักษา'},b:{zh:'煲',jp:'bou1',th:'หม้อ / ต้ม'},tip:'保（第2聲，高升）同 煲（第1聲，高平）：同一個音節 bou，只係聲調唔同。「保險」、「保護」；「煲湯」、「電飯煲」。'},
 {id:15,type:'聲調',a:{zh:'水',jp:'seoi2',th:'น้ำ'},b:{zh:'稅',jp:'seoi3',th:'ภาษี'},tip:'水（第2聲，高升）同 稅（第3聲，中平）。'},
 {id:16,type:'聲調',a:{zh:'野',jp:'je5',th:'ของ / สิ่งของ'},b:{zh:'夜',jp:'je6',th:'กลางคืน'},tip:'野（第5聲，低升）同 夜（第6聲，低平）。「食野」＝食嘢（吃東西）。'},
 {id:17,type:'聲調',a:{zh:'鞋',jp:'haai4',th:'รองเท้า'},b:{zh:'蟹',jp:'haai5',th:'ปู'},tip:'鞋（第4聲，低降）同 蟹（第5聲，低升）。'},
 {id:18,type:'聲調',a:{zh:'九',jp:'gau2',th:'เลขเก้า'},b:{zh:'夠',jp:'gau3',th:'พอ / เพียงพอ'},tip:'九（第2聲，高升）同 夠（第3聲，中平）。「九個」同「夠喇」（足夠）。'},
 {id:19,type:'聲調',a:{zh:'豬',jp:'zyu1',th:'หมู'},b:{zh:'煮',jp:'zyu2',th:'ทำอาหาร / ต้ม'},tip:'豬（第1聲，高平）同 煮（第2聲，高升）。'},
 {id:20,type:'聲調',a:{zh:'返',jp:'faan1',th:'กลับ'},b:{zh:'飯',jp:'faan6',th:'ข้าว'},tip:'返（第1聲，高平）同 飯（第6聲，低平）。「返屋企」＝返家，「食飯」＝食飯。'},
 {id:21,type:'聲調',a:{zh:'試',jp:'si3',th:'ลอง'},b:{zh:'時',jp:'si4',th:'เวลา'},tip:'試（第3聲，中平）同 時（第4聲，低降）。'},
 {id:22,type:'詞組',a:{zh:'鬆化',jp:'sung1 faa3',th:'นุ่มฟู / ร่วนซุย'},b:{zh:'餸飯',jp:'sung3 faan6',th:'ข้าวราดแกง / ข้าวกับกับ'},tip:'「鬆化」形容食物鬆軟；「餸飯」係一碟餸配白飯嘅套餐。sung1 同 sung3 聲調唔同；faa3 同 faan6 除咗聲調，韻尾都唔同（冇尾 vs -n）。'},
 {id:23,type:'詞組',a:{zh:'衣架',jp:'ji1 gaa2',th:'ไม้แขวนเสื้อ'},b:{zh:'宜家',jp:'ji4 gaa1',th:'ตอนนี้'},tip:'聲調唔同：衣（第1聲）架（第2聲） vs 宜（第4聲）家（第1聲）。「宜家」即係「而家」（現在），日常多寫「而家」；宜家亦係 IKEA 嘅中文名。'},
 {id:24,type:'詞組',a:{zh:'嘔吐',jp:'au2 tou3',th:'อาเจียน'},b:{zh:'牛肚',jp:'ngau4 tou5',th:'กระเพาะวัว'},tip:'「牛肚」係牛嘅胃，火鍋同點心常見。au2 同 ngau4：有冇 ng- 聲母，聲調都唔同（泰文有 ง，所以 ng- 對泰語學生唔難）；tou3 同 tou5 聲調唔同。'},
 {id:25,type:'詞組',a:{zh:'八個',jp:'baat3 go3',th:'แปดอัน / แปดชิ้น'},b:{zh:'不過',jp:'bat1 gwo3',th:'แต่ / อย่างไรก็ตาม'},tip:'八 baat3 同 不 bat1：元音長短（aa vs a）同聲調唔同；個 go3 同 過 gwo3：有冇 w 圓唇。'},
 {id:26,type:'詞組',a:{zh:'好濕',jp:'hou2 sap1',th:'เปียกมาก / ชื้นมาก'},b:{zh:'六十',jp:'luk6 sap6',th:'หกสิบ'},tip:'後面 sap1（高平）同 sap6（低平）只係聲調唔同；前面 hou2 同 luk6 唔同音，但快講嘅時候好易聽錯。'},
 {id:27,type:'詞組',a:{zh:'洗衣機',jp:'sai2 ji1 gei1',th:'เครื่องซักผ้า'},b:{zh:'洗自己',jp:'sai2 zi6 gei2',th:'ล้างตัวเอง / อาบน้ำเอง'},tip:'頭一個字 sai2 一樣；後面「衣機」ji1 gei1 同「自己」zi6 gei2 聲調同聲母（j- vs z-）都有分別。講錯就變咗「洗自己」！'},
 /* 欄位：c = 第三個字；say = 朗讀用嘅詞（可選）；audio = 真人錄音 mp3（可選）；ok = 聽音辨詞／排序只會揀呢啲做答案 */
 {id:28,type:'聲調',a:{zh:'包',jp:'baau1',th:'ซาลาเปา / ห่อ'},b:{zh:'飽',jp:'baau2',th:'อิ่ม'},tip:'包（第1聲，高平）同 飽（第2聲，高升）。「食包」＝食麵包／包點；「飽」＝食飽咗。'},
 {id:29,type:'聲調',a:{zh:'材',jp:'coi4',th:'วัตถุดิบ / วัสดุ'},b:{zh:'菜',jp:'coi3',th:'ผัก / กับข้าว'},c:{zh:'彩',jp:'coi2',th:'สีสัน'},tip:'三個字都係 coi：材（第4聲，低降）、菜（第3聲，中平）、彩（第2聲，高升）。「食材」＝煮餸嘅材料；「買菜」＝買餸；「彩」常見於「彩虹」。'},
 {id:30,type:'聲調',a:{zh:'葉',jp:'jip6',th:'ใบไม้'},b:{zh:'醃',jp:'jip3',th:'หมัก / ดอง'},tip:'葉（第6聲，低平）同 醃（第3聲，中平）。「菜葉」＝菜嘅葉；「醃肉」＝用鹽或醬料浸住啲肉。'},
 {id:31,type:'韻尾',a:{zh:'研',jp:'jin4',th:'ค้นคว้า / วิจัย'},b:{zh:'鹽',jp:'jim4',th:'เกลือ'},tip:'研 jin4 同 鹽 jim4：聲調一樣（第4聲），分別係韻尾 -n（舌尖頂上顎）同 -m（閉埋嘴）。「研究」同「食鹽」。'},
 {id:32,type:'聲調',a:{zh:'蔥',jp:'cung1',th:'ต้นหอม'},b:{zh:'蟲',jp:'cung4',th:'แมลง / หนอน'},c:{zh:'重',jp:'cung5',th:'หนัก',say:'好重'/* ,audio:'audio/sa/32c.mp3' ← 有真人錄音就加呢句 */},tip:'三個字都係 cung：蔥（第1聲，高平）、蟲（第4聲，低降）、重（第5聲，低升）。「蔥」係蒸魚常用；「蟲」係昆蟲；「好重」＝好沉。'},
 {id:33,type:'聲調',a:{zh:'量',jp:'loeng4',th:'วัด'},b:{zh:'兩',jp:'loeng5',th:'สอง'},tip:'量（第4聲，低降，動詞「量度」）同 兩（第5聲，低升，「兩個」）。「量血壓」＝วัดความดัน。注意：「量」作名詞（份量）讀 loeng6。'},
 {id:34,type:'聲調',ok:['a'],a:{zh:'整',jp:'zing2',th:'ทำ / ซ่อม'},b:{zh:'蒸',jp:'zing1',th:'นึ่ง'},c:{zh:'睛',jp:'zing1',th:'ดวงตา (眼睛)'},tip:'整（第2聲，高升）同 蒸、睛（第1聲，高平）。蒸 同 睛 係同音字（都係 zing1），要靠上文分：「蒸魚」、「眼睛」。「整」＝做／修理，例如「整嘢食」。'},
 {id:35,type:'聲母',a:{zh:'嘴',jp:'zeoi2',th:'ปาก'},b:{zh:'水',jp:'seoi2',th:'น้ำ'},c:{zh:'囡',jp:'neoi2',th:'ลูกสาว'},tip:'三個字韻母同聲調都一樣（-eoi，第2聲），只係聲母唔同：嘴 z-、水 s-、囡 n-。「囡」日常口語讀 neoi2，指「女兒」（同「女」一樣意思）。'},
 {id:36,type:'聲調',a:{zh:'牆',jp:'coeng4',th:'กำแพง / ผนัง'},b:{zh:'窗',jp:'coeng1',th:'หน้าต่าง'},tip:'牆（第4聲，低降）同 窗（第1聲，高平）。「牆壁」同「窗口」、「窗簾」。'},
 {id:37,type:'聲調',a:{zh:'醬',jp:'zoeng3',th:'ซอส / เครื่องจิ้ม'},b:{zh:'長',jp:'zoeng2',th:'โต / เติบโต (長大)'},tip:'醬（第3聲，中平）同 長（第2聲，高升）。呢度嘅「長」係「長大」嘅 zoeng2，唔係「長短」嘅 coeng4。'},
 {id:38,type:'詞組',a:{zh:'接受',jp:'zip3 sau6',th:'ยอมรับ'},b:{zh:'接手',jp:'zip3 sau2',th:'รับช่วงต่อ'},tip:'「接」一樣（zip3），後面「受」sau6（低平）同「手」sau2（高升）聲調唔同。「接受」＝收下、同意；「接手」＝接管。'},
 {id:39,type:'聲調',a:{zh:'油',jp:'jau4',th:'น้ำมัน'},b:{zh:'有',jp:'jau5',th:'มี'},c:{zh:'右',jp:'jau6',th:'ขวา'},tip:'三個字都係 jau，聲調 4、5、6 連住：油（第4聲，低降）、有（第5聲，低升）、右（第6聲，低平）。'},
 {id:40,type:'聲母',a:{zh:'亂',jp:'lyun6',th:'วุ่นวาย / ยุ่งเหยิง'},b:{zh:'暖',jp:'nyun5',th:'อุ่น'},tip:'亂 l- 同 暖 n-：聲母唔同（l 同 n），聲調都唔同（第6聲 vs 第5聲）。「亂咗」＝亂晒；「好暖」＝好溫暖。'},
 {id:41,type:'聲調',a:{zh:'益',jp:'jik1',th:'ประโยชน์'},b:{zh:'翼',jp:'jik6',th:'ปีก'},tip:'益（第1聲，高平）同 翼（第6聲，低平）。「有益」；「雞翼」＝雞翅膀。'},

 {id:42,type:'聲母',a:{zh:'屎',jp:'si2',th:'อุจจาระ'},b:{zh:'紫',jp:'zi2',th:'สีม่วง'},tip:'屎 si2 同 紫 zi2：韻母同聲調一樣（第2聲），分別係聲母：屎 s-、紫 z-。「紫色」；「屎」＝大便。'},
 {id:43,type:'聲調',a:{zh:'換',jp:'wun6',th:'เปลี่ยน'},b:{zh:'碗',jp:'wun2',th:'ชาม'},tip:'換（第6聲，低平）同 碗（第2聲，高升）：同一個音節 wun，只係聲調唔同。「換衫」＝更換衣服；「一個碗」。'},
 {id:44,type:'聲母',a:{zh:'外',jp:'ngoi6',th:'ข้างนอก'},b:{zh:'愛',jp:'oi3',th:'รัก'},tip:'外 ngoi6 同 愛 oi3：「外」有 ng- 聲母（喉嚨後面發聲），「愛」冇聲母；聲調亦唔同（第6聲 vs 第3聲）。「外面」；「我愛你」。'},
 {id:45,type:'聲調',a:{zh:'套',jp:'tou3',th:'ชุด'},b:{zh:'桃',jp:'tou4',th:'ลูกท้อ'},tip:'套（第3聲，中平）同 桃（第4聲，低降）。「一套衫」；「水蜜桃」。'},
 {id:46,type:'聲調',a:{zh:'苦',jp:'fu2',th:'ขม'},b:{zh:'褲',jp:'fu3',th:'กางเกง'},tip:'苦（第2聲，高升）同 褲（第3聲，中平）。「好苦」；「褲」＝褲子。'},
 {id:47,type:'聲調',a:{zh:'報',jp:'bou3',th:'หนังสือพิมพ์ / รายงาน'},b:{zh:'保',jp:'bou2',th:'ปกป้อง / รักษา'},tip:'報（第3聲，中平）同 保（第2聲，高升）。「報紙」；「保險」、「保護」。'},
 {id:48,type:'聲調',a:{zh:'管',jp:'gun2',th:'ท่อ / ควบคุม'},b:{zh:'罐',jp:'gun3',th:'กระป๋อง'},tip:'管（第2聲，高升）同 罐（第3聲，中平）。「水管」；「罐頭」、「一罐汽水」。'},
 {id:49,type:'聲調',a:{zh:'搵',jp:'wan2',th:'หา'},b:{zh:'暈',jp:'wan4',th:'เวียนหัว'},tip:'搵（第2聲，高升）同 暈（第4聲，低降）。「搵人」＝找人；「頭暈」。'},
 {id:50,type:'詞組',a:{zh:'味道',jp:'mei6 dou6',th:'รสชาติ'},b:{zh:'未到',jp:'mei6 dou3',th:'ยังมาไม่ถึง'},tip:'「味」一樣（mei6），後面「道」dou6（低平）同「到」dou3（中平）聲調唔同。「味道」＝食物嘅味；「未到」＝仲未嚟到。'},
 {id:51,type:'聲調',a:{zh:'藥',jp:'joek6',th:'ยา'},b:{zh:'約',jp:'joek3',th:'นัด / นัดหมาย'},tip:'藥（第6聲，低平）同 約（第3聲，中平）。「食藥」；「約人」、「預約」。'},
 {id:52,type:'詞組',a:{zh:'遲咗',jp:'ci4 zo2',th:'สายไปแล้ว / มาช้า'},b:{zh:'廁所',jp:'ci3 so2',th:'ห้องน้ำ'},tip:'遲咗 ci4 zo2 同 廁所 ci3 so2：「遲」第4聲、「廁」第3聲；「咗」z-、「所」s- 聲母亦唔同。「我遲咗」＝我遲到；「廁所」＝洗手間。'},
 {id:53,type:'聲調',a:{zh:'限',jp:'haan6',th:'จำกัด'},b:{zh:'慳',jp:'haan1',th:'ประหยัด'},tip:'限（第6聲，低平）同 慳（第1聲，高平）。「時間限制」；「慳錢」＝儲錢、唔亂使錢。'},
 {id:54,type:'韻尾',a:{zh:'獅子',jp:'si1 zi2',th:'สิงโต'},b:{zh:'仙子',jp:'sin1 zi2',th:'นางฟ้า'},tip:'獅 si1 同 仙 sin1：分別係韻尾，「仙」有 -n（舌尖頂上顎），「獅」冇。「獅子」；「仙子」。'}
];
var WEAKCHIP='🎯 弱項';
var TYPES=['全部','聲調','韻母','韻尾','聲母','詞組',WEAKCHIP];
var TYPE_CLASS={'聲調':'t1','韻母':'t2','韻尾':'t3','同音':'t4','詞組':'t5','聲母':'t6'};
/* ========= 例句（例句填空用）：t = 要填嘅字係邊個（a/b/c）；zh 入面包含答案；jp 逐字對應（標點冇粵拼）；th 泰文（請老師核對）========= */
var SENT={
 1:{t:'a',zh:'我哋九點見面。',jp:'ngo5 dei6 gau2 dim2 gin3 min6',th:'เราเจอกันตอนเก้าโมง'},
 2:{t:'a',zh:'我屋企有四個人。',jp:'ngo5 uk1 kei2 jau5 sei3 go3 jan4',th:'บ้านฉันมีสี่คน'},
 3:{t:'a',zh:'我係客人，我嚟買餸。',jp:'ngo5 hai6 haak3 jan4 ngo5 lai4 maai5 sung3',th:'ฉันเป็นลูกค้า ฉันมาซื้อกับข้าว'},
 4:{t:'a',zh:'今日晚餐食雞。',jp:'gam1 jat6 maan5 caan1 sik6 gai1',th:'มื้อเย็นวันนี้กินไก่'},
 5:{t:'b',zh:'今日落雨，帶遮啦。',jp:'gam1 jat6 lok6 jyu5 daai3 ze1 laa1',th:'วันนี้ฝนตก เอาร่มไปด้วยนะ'},
 6:{t:'b',zh:'我喺屋企。',jp:'ngo5 hai2 uk1 kei2',th:'ฉันอยู่ที่บ้าน'},
 7:{t:'b',zh:'今日飲湯。',jp:'gam1 jat6 jam2 tong1',th:'วันนี้ดื่มซุป'},
 8:{t:'b',zh:'我哋去行山。',jp:'ngo5 dei6 heoi3 haang4 saan1',th:'เราไปเดินเขา'},
 9:{t:'b',zh:'我買咗件新衫。',jp:'ngo5 maai5 zo2 gin6 san1 saam1',th:'ฉันซื้อเสื้อตัวใหม่'},
 10:{t:'a',zh:'佢識講廣東話。',jp:'keoi5 sik1 gong2 gwong2 dung1 waa2',th:'เขาพูดกวางตุ้งได้'},
 11:{t:'a',zh:'我膝頭好痛。',jp:'ngo5 sat1 tau4 hou2 tung3',th:'หัวเข่าฉันเจ็บมาก'},
 12:{t:'b',zh:'過馬路要小心。',jp:'gwo3 maa5 lou6 jiu3 siu2 sam1',th:'ข้ามถนนต้องระวัง'},
 13:{t:'b',zh:'前面有間藥房。',jp:'cin4 min6 jau5 gaan1 joek6 fong4',th:'ข้างหน้ามีร้านขายยา'},
 14:{t:'a',zh:'佢買咗醫療保險。',jp:'keoi5 maai5 zo2 ji1 liu4 bou2 him2',th:'เขาซื้อประกันสุขภาพ'},
 15:{t:'a',zh:'我想飲水。',jp:'ngo5 soeng2 jam2 seoi2',th:'ฉันอยากดื่มน้ำ'},
 16:{t:'b',zh:'夜晚我早啲瞓。',jp:'je6 maan5 ngo5 zou2 di1 fan3',th:'ตอนกลางคืนฉันนอนเร็ว'},
 17:{t:'b',zh:'我好鍾意食蟹。',jp:'ngo5 hou2 zung1 ji3 sik6 haai5',th:'ฉันชอบกินปูมาก'},
 18:{t:'b',zh:'飯夠喇。',jp:'faan6 gau3 laa3',th:'ข้าวพอแล้ว'},
 19:{t:'b',zh:'阿媽煮飯。',jp:'aa3 maa1 zyu2 faan6',th:'แม่หุงข้าว'},
 20:{t:'a',zh:'我而家返屋企。',jp:'ngo5 ji4 gaa1 faan1 uk1 kei2',th:'ตอนนี้ฉันกลับบ้าน'},
 21:{t:'a',zh:'你試吓件衫。',jp:'nei5 si3 haa5 gin6 saam1',th:'ลองเสื้อตัวนี้ดู'},
 22:{t:'b',zh:'今日食餸飯。',jp:'gam1 jat6 sik6 sung3 faan6',th:'วันนี้กินข้าวราดแกง'},
 23:{t:'b',zh:'宜家幾點？',jp:'ji4 gaa1 gei2 dim2',th:'ตอนนี้กี่โมง'},
 24:{t:'a',zh:'佢病咗，成日嘔吐。',jp:'keoi5 beng6 zo2 sing4 jat6 au2 tou3',th:'เขาป่วย อาเจียนบ่อยๆ'},
 25:{t:'a',zh:'我要八個。',jp:'ngo5 jiu3 baat3 go3',th:'ฉันเอาแปดอัน'},
 26:{t:'b',zh:'佢今年六十歲。',jp:'keoi5 gam1 nin4 luk6 sap6 seoi3',th:'ปีนี้เขาอายุหกสิบ'},
 27:{t:'a',zh:'我用洗衣機洗衫。',jp:'ngo5 jung6 sai2 ji1 gei1 sai2 saam1',th:'ฉันใช้เครื่องซักผ้าซักเสื้อผ้า'},
 28:{t:'b',zh:'我好飽，唔想再食。',jp:'ngo5 hou2 baau2 m4 soeng2 zoi3 sik6',th:'ฉันอิ่มมาก ไม่อยากกินอีก'},
 29:{t:'b',zh:'阿婆去買菜。',jp:'aa3 po4 heoi3 maai5 coi3',th:'คุณยายไปซื้อผัก'},
 30:{t:'b',zh:'呢啲肉要醃一晚。',jp:'ni1 di1 juk6 jiu3 jip3 jat1 maan5',th:'เนื้อนี้ต้องหมักไว้หนึ่งคืน'},
 31:{t:'b',zh:'湯入面落啲鹽。',jp:'tong1 jap6 min6 lok6 di1 jim4',th:'ใส่เกลือลงในซุปหน่อย'},
 32:{t:'c',zh:'呢個袋好重。',jp:'ni1 go3 doi2 hou2 cung5',th:'กระเป๋านี้หนักมาก'},
 33:{t:'a',zh:'護士幫我量血壓。',jp:'wu6 si6 bong1 ngo5 loeng4 hyut3 aat3',th:'พยาบาลช่วยวัดความดันให้ฉัน'},
 34:{t:'a',zh:'呢部機壞咗，要整吓。',jp:'ni1 bou6 gei1 waai6 zo2 jiu3 zing2 haa5',th:'เครื่องนี้เสีย ต้องซ่อมหน่อย'},
 35:{t:'a',zh:'佢嘅嘴好乾。',jp:'keoi5 ge3 zeoi2 hou2 gon1',th:'ปากเขาแห้งมาก'},
 36:{t:'b',zh:'請你開窗。',jp:'cing2 nei5 hoi1 coeng1',th:'ช่วยเปิดหน้าต่างหน่อย'},
 37:{t:'b',zh:'小朋友長大咗。',jp:'siu2 pang4 jau5 zoeng2 daai6 zo2',th:'เด็กๆ โตขึ้นแล้ว'},
 38:{t:'a',zh:'請你接受我嘅道歉。',jp:'cing2 nei5 zip3 sau6 ngo5 ge3 dou6 hip3',th:'ขอให้คุณยอมรับคำขอโทษของฉัน'},
 39:{t:'c',zh:'請向右轉。',jp:'cing2 hoeng3 jau6 zyun3',th:'กรุณาเลี้ยวขวา'},
 40:{t:'b',zh:'今日好暖，唔使著褸。',jp:'gam1 jat6 hou2 nyun5 m4 sai2 zoek3 lau1',th:'วันนี้อุ่นมาก ไม่ต้องใส่เสื้อโค้ท'},
 41:{t:'b',zh:'我想食雞翼。',jp:'ngo5 soeng2 sik6 gai1 jik6',th:'ฉันอยากกินปีกไก่'},
 42:{t:'b',zh:'呢件衫係紫色。',jp:'ni1 gin6 saam1 hai6 zi2 sik1',th:'เสื้อตัวนี้สีม่วง'},
 43:{t:'a',zh:'我想換件衫。',jp:'ngo5 soeng2 wun6 gin6 saam1',th:'ฉันอยากเปลี่ยนเสื้อ'},
 44:{t:'b',zh:'我愛我嘅家人。',jp:'ngo5 oi3 ngo5 ge3 gaa1 jan4',th:'ฉันรักครอบครัวของฉัน'},
 45:{t:'b',zh:'呢個桃好甜。',jp:'ni1 go3 tou4 hou2 tim4',th:'ลูกท้อลูกนี้หวานมาก'},
 46:{t:'a',zh:'呢杯茶好苦。',jp:'ni1 bui1 caa4 hou2 fu2',th:'ชาแก้วนี้ขมมาก'},
 47:{t:'a',zh:'佢睇報紙。',jp:'keoi5 tai2 bou3 zi2',th:'เขาอ่านหนังสือพิมพ์'},
 48:{t:'b',zh:'我想飲一罐汽水。',jp:'ngo5 soeng2 jam2 jat1 gun3 hei3 seoi2',th:'ฉันอยากดื่มน้ำอัดลมหนึ่งกระป๋อง'},
 49:{t:'a',zh:'我搵唔到眼鏡。',jp:'ngo5 wan2 m4 dou2 ngaan5 geng2',th:'ฉันหาแว่นตาไม่เจอ'},
 50:{t:'a',zh:'呢個菜嘅味道好好。',jp:'ni1 go3 coi3 ge3 mei6 dou6 hou2 hou2',th:'รสชาติอาหารจานนี้ดีมาก'},
 51:{t:'a',zh:'我要食藥。',jp:'ngo5 jiu3 sik6 joek6',th:'ฉันต้องกินยา'},
 52:{t:'b',zh:'請問廁所喺邊度？',jp:'ceng2 man6 ci3 so2 hai2 bin1 dou6',th:'ขอถามหน่อย ห้องน้ำอยู่ที่ไหน'},
 53:{t:'a',zh:'呢度有時間限制。',jp:'ni1 dou6 jau5 si4 gaan3 haan6 zai3',th:'ที่นี่มีข้อจำกัดด้านเวลา'},
 54:{t:'a',zh:'獅子係百獸之王。',jp:'si1 zi2 hai6 baak3 sau3 zi1 wong4',th:'สิงโตเป็นราชาแห่งสัตว์'}
};


/* ========= 小工具 ========= */
var ROOT=document.getElementById('sa-root');
function $(s,r){return (r||ROOT).querySelector(s);}
function el(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e;}
function shuffle(arr){var a=arr.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t;}return a;}
/* 粵拼逐字 ruby（格式同 jy-engine 一樣：<ruby class="jr">字<rt data-j="粵拼"></rt></ruby>）；自己出，唔使等引擎載入 */
function jyR(zh,jp){
  var syl=String(jp||'').split(/\s+/).filter(Boolean),k=0,out='';
  for(var i=0;i<zh.length;i++){
    var ch=zh.charAt(i);
    if(/[\u3400-\u9fff]/.test(ch)&&k<syl.length)out+='<ruby class="jr">'+ch+'<rt data-j="'+syl[k++]+'"></rt></ruby>';
    else out+=ch;
  }
  return out;
}
function ws(p){return p.c?[p.a,p.b,p.c]:[p.a,p.b];}            // 一組可以有 2 或 3 個字
/* ========= 錯題簿（localStorage；答錯就記，答啱就慢慢消）========= */
var WK_KEY='sa_weak_v1', WK={};
try{WK=JSON.parse(localStorage.getItem(WK_KEY)||'{}')||{};}catch(e){WK={};}
function wkSave(){try{localStorage.setItem(WK_KEY,JSON.stringify(WK));}catch(e){}}
function wkMark(id,ok){
  if(!ok){WK[id]=Math.min(3,(WK[id]||0)+1);}
  else if(WK[id]){WK[id]--;if(!WK[id])delete WK[id];}
  wkSave();
}
function wkCount(){return Object.keys(WK).length;}
function byId(id){for(var i=0;i<PAIRS.length;i++)if(PAIRS[i].id===id)return PAIRS[i];return null;}
function sayOf(w){return w.say||w.zh;}
/* 朗讀：有 audio（真人錄音 mp3）就播錄音，播唔到先退回系統語音。系統語音讀錯嘅字（例如「重」cung5）最可靠係錄音 */
var AUD=null;
function sayWord(w,done){
  var fin=false;function end(){if(!fin){fin=true;if(done)done();}}
  if(w.audio){
    try{
      stopSpeech();if(AUD)AUD.pause();
      AUD=new Audio(w.audio);AUD.playbackRate=SLOW?0.8:1;
      AUD.onended=end;
      AUD.onerror=function(){speak(sayOf(w),end);};
      var pr=AUD.play();if(pr&&pr.catch)pr.catch(function(){speak(sayOf(w),end);});
      return;
    }catch(e){}
  }
  speak(sayOf(w),end);
}
/* 逐個字順序朗讀（聽音排序用）：SEQ 係「世代」編號，撳返新嘅或者離開就舊嘅唔再讀 */
var SEQ=0;
function playSeq(r,onWord){
  var tok=++SEQ,k=0;
  stopSpeech();
  function next(){
    if(tok!==SEQ)return;
    if(k>=r.seq.length){if(onWord)onWord(-1);return;}
    var i=r.seq[k++];
    if(onWord)onWord(i);
    sayWord(r.cards[i].w,function(){setTimeout(next,SLOW?900:550);});
  }
  setTimeout(next,150);
}
function wordHTML(w){return '<span class="zh">'+jyR(w.zh,w.jp)+'</span><span class="th">'+w.th+'</span>';}

/* ========= 朗讀 ========= */
var voice=null, SLOW=false, SYN=window.speechSynthesis||null, cancelAt=0;
function showVoiceWarn(){$('#sa-banner').style.display='block';}
function pickVoice(){
  if(!SYN){showVoiceWarn();return;}
  var vs=SYN.getVoices()||[];
  voice=null;
  for(var i=0;i<vs.length;i++){if(/zh[-_]HK|yue/i.test(vs[i].lang)){voice=vs[i];break;}}
  if(vs.length&&!voice)showVoiceWarn();
}
function stopSpeech(){try{if(SYN&&(SYN.speaking||SYN.pending)){SYN.cancel();cancelAt=Date.now();}}catch(e){}}
function speak(text,done){
  var fin=false;function end(){if(!fin){fin=true;if(done)done();}}
  if(!SYN){end();return;}
  try{
    var say=function(){
      var u=new SpeechSynthesisUtterance(text);
      u.lang=voice?voice.lang:'zh-HK';
      if(voice)u.voice=voice;
      u.rate=SLOW?0.55:0.85;
      u.onend=end;u.onerror=end;
      SYN.speak(u);
      setTimeout(end,4000);          // 有啲語音引擎唔會觸發 onend，4 秒後照樣行落去
    };
    if(SYN.speaking||SYN.pending){SYN.cancel();cancelAt=Date.now();}
    var wait=80-(Date.now()-cancelAt);              // cancel 之後即刻 speak，Chrome 有時會吞咗，所以隔少少先講
    if(wait>0)setTimeout(say,wait);else say();
  }catch(e){end();}
}
if(SYN){
  pickVoice();
  if(SYN.addEventListener)SYN.addEventListener('voiceschanged',pickVoice);   // 唔用 onvoiceschanged：會蓋走主 App 自己嘅設定
}else showVoiceWarn();

/* ========= 彩帶 ========= */
function confetti(){
  var cv=$('#sa-cf'),ctx=cv.getContext('2d');
  cv.width=window.innerWidth;cv.height=window.innerHeight;
  var cols=['#1f7a64','#c8372d','#c9a227','#fffdf7'];
  var ps=[];
  for(var i=0;i<90;i++){ps.push({x:Math.random()*cv.width,y:-20-Math.random()*cv.height*0.4,vx:(Math.random()-.5)*3,vy:2+Math.random()*4,s:5+Math.random()*7,r:Math.random()*6,vr:(Math.random()-.5)*.3,c:cols[i%cols.length]});}
  var t0=performance.now();
  function frame(t){
    var el_=t-t0;
    ctx.clearRect(0,0,cv.width,cv.height);
    for(var i=0;i<ps.length;i++){var p=ps[i];p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.r);ctx.fillStyle=p.c;ctx.fillRect(-p.s/2,-p.s/2,p.s,p.s*0.6);ctx.restore();}
    if(el_<2600)requestAnimationFrame(frame);else ctx.clearRect(0,0,cv.width,cv.height);
  }
  requestAnimationFrame(frame);
}
function countUp(node,to){
  var t0=performance.now(),dur=700;
  function f(t){var k=Math.min(1,(t-t0)/dur);node.textContent=Math.round(to*k);if(k<1)requestAnimationFrame(f);}
  requestAnimationFrame(f);
}

/* ========= 路由 ========= */
var view=$('#sa-view'),titleEl=$('#sa-title'),backBtn=$('#sa-back');
function setHeader(title,showBack){titleEl.textContent=title;backBtn.style.display=showBack?'':'none';}
function go(name){SEQ++;
  stopSpeech();
  view.innerHTML='';
  view.className=(name==='gallery')?'sa-wide':'';
  if(name==='gallery')renderGallery();
  else if(name==='listen'||name==='cloze'||name==='weak'||name==='order')startQuiz(name);
  else renderHome();
  window.scrollTo(0,0);
}
backBtn.addEventListener('click',function(){go('home');});
$('#sa-slow').addEventListener('click',function(){
  SLOW=!SLOW;this.textContent=SLOW?'🐇 正常':'🐢 慢';
});

/* ========= 首頁 ========= */
function renderHome(){
  setHeader('音近卡牌',false);
  var d=PAIRS[0];
  var h=el('div','sa-hero','<div class="big">聽<em>啱</em>未？</div><p>分清啲「好似噉」嘅廣東話</p>');
  view.appendChild(h);
  var menu=el('div','menu');
  var items=[
    ['gallery','🃏','音近卡牌圖鑑','睇每一組嘅粵拼、泰文意思同分別，撳卡仔聽發音'],
    ['listen','👂','聽音辨詞','聽一個音，揀返啱嘅字（10題）'],
    ['cloze','✍️','例句填空','睇句子，揀啱嘅字填落去（10題）'],
    ['weak','🎯','重溫弱項'+(wkCount()?'（'+wkCount()+' 組）':''),wkCount()?'只練你答錯過嘅組別（聽音＋填空）':'暫時冇錯題，測驗答錯嘅會自動記低'],
    ['order','🎧','聽音排序','聽 4 個字，照次序撳返出嚟（6題）']
  ];
  items.forEach(function(it){
    var b=el('button','mbtn','<div class="ic">'+it[1]+'</div><div><b>'+it[2]+'</b><span>'+it[3]+'</span></div>');
    b.addEventListener('click',function(){go(it[0]);});
    menu.appendChild(b);
  });
  view.appendChild(menu);
  if(wkCount()){
    var clr=el('button','main-btn alt','清除錯題簿');
    clr.addEventListener('click',function(){WK={};wkSave();renderHome();});
    view.appendChild(clr);
  }
  var demo=el('div','demo','<div style="font-size:13px;color:var(--mute);margin-bottom:8px">例子</div>');
  var row=el('div','row');
  [d.a,d.b].forEach(function(w,i){
    if(i===1)row.appendChild(el('span','vs','vs'));
    var bt=el('button','word',wordHTML(w));
    bt.addEventListener('click',function(){sayWord(w);});
    row.appendChild(bt);
  });
  demo.appendChild(row);
  view.appendChild(demo);
}

/* ========= 圖鑑 ========= */
function renderGallery(){
  setHeader('音近卡牌圖鑑',true);
  var chips=el('div','chips');
  var list=el('div','sa-list');
  var cur='全部';
  function draw(){
    list.innerHTML='';
    PAIRS.filter(function(p){return cur==='全部'||p.type===cur||(cur===WEAKCHIP&&WK[p.id]);}).forEach(function(p){
      var t=el('div','twin');
      t.appendChild(el('div','top','<span class="badge '+TYPE_CLASS[p.type]+'">'+p.type+(p.type==='詞組'?'易混':'分別')+'</span>'+'<span>'+(WK[p.id]?'<span class="nwb wk">🎯 弱項</span>':'')+'</span>'+'<span style="font-size:12px;color:var(--mute)">#'+p.id+'</span>'));
      var pr=el('div','pair'+(p.c?' tri':''));
      ws(p).forEach(function(w,i){
        if(i>0)pr.appendChild(el('span','vs','vs'));
        var b=el('button','word',wordHTML(w));
        b.addEventListener('click',function(){
          b.classList.add('speaking');
          setTimeout(function(){b.classList.remove('speaking');},700);
          sayWord(w);
        });
        pr.appendChild(b);
      });
      t.appendChild(pr);
      t.appendChild(el('div','tip',p.tip));
      list.appendChild(t);
    });
  }
  TYPES.forEach(function(ty){
    var c=el('button','chip'+(ty===cur?' on':''),ty);
    c.addEventListener('click',function(){
      cur=ty;
      var all=chips.querySelectorAll('.chip');
      for(var i=0;i<all.length;i++)all[i].classList.toggle('on',all[i].textContent===ty);
      draw();
    });
    chips.appendChild(c);
  });
  view.appendChild(chips);
  view.appendChild(list);
  draw();
}

/* ========= 測驗（聽音辨詞／例句填空／重溫弱項）========= */
var L={};
function mkRound(p,kind){
  var sides=p.c?['a','b','c']:['a','b'];
  var cand=kind==='cloze'?[SENT[p.id].t]:(p.ok||sides);    // ok：有同音字嘅組，只揀唔會撞音嘅做答案
  return {p:p,kind:kind,target:cand[Math.floor(Math.random()*cand.length)],order:shuffle(sides)};
}
function startQuiz(kind){
  var rounds;
  if(kind==='weak'){
    rounds=shuffle(Object.keys(WK).map(Number)).slice(0,10).map(function(id,i){return mkRound(byId(id),i%2?'cloze':'listen');});
  }else if(kind==='order'){
    rounds=[];for(var oi=0;oi<6;oi++)rounds.push(mkOrderRound());
  }else{
    rounds=shuffle(PAIRS).slice(0,10).map(function(p){return mkRound(p,kind);});
  }
  setHeader({listen:'聽音辨詞',cloze:'例句填空',weak:'重溫弱項',order:'聽音排序'}[kind],true);
  L={kind:kind,rounds:rounds,i:0,score:0};
  view.innerHTML='';
  if(!rounds.length){
    view.appendChild(el('div','result','<div class="stars">🎉</div><p>暫時冇錯題！<br>去做聽音辨詞或例句填空，答錯嘅會自動記喺度。</p>'));
    var hb=el('button','main-btn alt','返回主頁');hb.addEventListener('click',function(){go('home');});
    view.appendChild(hb);return;
  }
  renderRound();
}

/* ========= 聽音排序：4 張卡（漢字＋粵拼），系統隨機次序讀哂 4 個字，學生照次序逐張撳 ========= */
function mkOrderRound(){
  for(var t=0;t<80;t++){
    var gs=shuffle(PAIRS).slice(0,2),cards=[];
    gs.forEach(function(p){      // 兩組音近字，每組攞 2 個：一定有易混淆嘅對手
      shuffle(p.c?['a','b','c']:['a','b']).slice(0,2).forEach(function(sd){cards.push({p:p,w:p[sd]});});
    });
    var seen={},ok=true;
    cards.forEach(function(c){if(seen[c.w.jp])ok=false;seen[c.w.jp]=1;});   // 唔可以有同音字（例如 蒸／睛），否則冇得分
    if(ok)return {kind:'order',cards:shuffle(cards),seq:shuffle([0,1,2,3])};
  }
}
function renderOrderRound(){
  view.innerHTML='';
  var r=L.rounds[L.i],total=L.rounds.length,picked=[],checked=false;
  var prog=el('div','prog','<i style="width:'+(L.i/total*100)+'%"></i>');
  view.appendChild(prog);
  view.appendChild(el('div','stat','<span>第 '+(L.i+1)+' / '+total+' 題 · 聽音排序</span><span>得分 '+L.score+'</span>'));
  view.appendChild(el('div','q','聽 4 個字，照次序逐張撳'));
  var nodes=[];
  function hl(i){nodes.forEach(function(x,k){x.classList.toggle('speaking',k===i);});}
  var pl=el('div','play'),pb=el('button','playbtn','🔊');
  pb.addEventListener('click',function(){playSeq(r,checked?hl:null);});
  pl.appendChild(pb);view.appendChild(pl);
  var grid=el('div','ogrid');
  r.cards.forEach(function(c,i){
    var b=el('button','opt ocard','<span class="onum"></span><span class="zh">'+jyR(c.w.zh,c.w.jp)+'</span>');
    b.addEventListener('click',function(){
      if(checked){sayWord(c.w);return;}                       // 答完撳卡可以再聽
      var k=picked.indexOf(i);
      if(k>=0)picked.splice(k,1);                              // 再撳一次取消，後面嘅序號自動前移
      else if(picked.length<4)picked.push(i);
      refresh();
    });
    nodes.push(b);grid.appendChild(b);
  });
  view.appendChild(grid);
  var ctl=el('div','octl');
  var rst=el('button','chip','↺ 重新揀');
  rst.addEventListener('click',function(){picked=[];refresh();});
  var chk=el('button','main-btn','確認答案');
  ctl.appendChild(rst);ctl.appendChild(chk);view.appendChild(ctl);
  var fb=el('div','sa-fb');view.appendChild(fb);
  var next=el('button','main-btn',L.i+1===total?'睇結果':'下一題 ›');
  next.style.display='none';view.appendChild(next);
  function refresh(){
    nodes.forEach(function(b,i){
      var k=picked.indexOf(i);
      b.classList.toggle('picked',k>=0);
      b.querySelector('.onum').textContent=k>=0?(k+1):'';
    });
    chk.disabled=picked.length!==4;
    rst.style.visibility=picked.length?'visible':'hidden';
  }
  chk.addEventListener('click',function(){
    if(picked.length!==4)return;
    checked=true;var okAll=true;
    r.cards.forEach(function(c,i){
      var right=picked.indexOf(i)===r.seq.indexOf(i);
      if(!right)okAll=false;
      wkMark(c.p.id,right);                                    // 排錯位嘅字記入錯題簿
      var b=nodes[i];
      b.classList.remove('picked');b.classList.add(right?'right':'wrong');
      var nm=b.querySelector('.onum');nm.textContent=r.seq.indexOf(i)+1;nm.classList.add(right?'ok':'bad');
      b.insertAdjacentHTML('beforeend','<span class="th">'+c.w.th+'</span>');   // 答完先顯示泰文
    });
    if(okAll)L.score++;
    fb.innerHTML=(okAll?'✅ 全部啱！':'❌ 正確次序：')+'<br>'+r.seq.map(function(i){return '<b>'+jyR(r.cards[i].w.zh,r.cards[i].w.jp)+'</b>';}).join(' → ');
    ctl.style.display='none';next.style.display='block';
    prog.firstChild.style.width=((L.i+1)/total*100)+'%';
    playSeq(r,hl);                                             // 按正確次序再讀一次，讀到邊張邊張亮
  });
  next.addEventListener('click',function(){
    SEQ++;L.i++;
    if(L.i>=total)renderQuizResult();else renderRound();
  });
  refresh();
  playSeq(r,null);
}

function sentTokens(r){
  var S=SENT[r.p.id],w=r.p[r.target],syl=S.jp.split(' '),k=0,out=[];
  var st=S.zh.indexOf(w.zh),en=st+w.zh.length;
  for(var i=0;i<S.zh.length;i++){
    var ch=S.zh.charAt(i),pu=/[，。？！、「」]/.test(ch);
    out.push({ch:ch,jp:pu?'':syl[k++],blank:i>=st&&i<en,pu:pu});
  }
  return out;
}
function renderRound(){
  if(L.rounds[L.i].kind==='order')return renderOrderRound();
  view.innerHTML='';
  var r=L.rounds[L.i],p=r.p,total=L.rounds.length,cloze=r.kind==='cloze',S=cloze?SENT[p.id]:null;
  var prog=el('div','prog','<i style="width:'+(L.i/total*100)+'%"></i>');
  view.appendChild(prog);
  view.appendChild(el('div','stat','<span>第 '+(L.i+1)+' / '+total+' 題'+(L.kind==='weak'?' · 重溫弱項':'')+'</span><span>得分 '+L.score+'</span>'));
  view.appendChild(el('div','q',cloze?'揀啱嘅字，填入句子':'聽一聽，係邊個字？'));
  var blanks=[],box=null;
  if(cloze){
    box=el('div','sentbox');
    var sent=el('div','sent');
    sentTokens(r).forEach(function(t){
      var n;
      if(t.pu){n=document.createTextNode(t.ch);}
      else{
        n=document.createElement('ruby');n.className='jr'+(t.blank?' bk':'');
        n.appendChild(document.createTextNode(t.blank?'＿':t.ch));
        var rt=document.createElement('rt');rt.setAttribute('data-j',t.blank?'':t.jp);n.appendChild(rt);
        if(t.blank)blanks.push(n);
      }
      sent.appendChild(n);
    });
    box.appendChild(sent);
    view.appendChild(box);
  }else{
    var pl=el('div','play');
    var pb=el('button','playbtn','🔊');
    pb.addEventListener('click',function(){sayWord(p[r.target]);});
    pl.appendChild(pb);view.appendChild(pl);
  }
  var opts=el('div','opts'+(p.c?' tri':''));
  var btns=[];
  var fb=el('div','sa-fb');
  var next=el('button','main-btn',L.i+1===total?'睇結果':'下一題 ›');
  next.style.display='none';
  r.order.forEach(function(side){
    var w=p[side];
    var b=el('button','opt','<span class="zh">'+jyR(w.zh,w.jp)+'</span>'+(cloze?'':'<span class="th">'+w.th+'</span>'));   // 填詞答題時唔顯示泰文
    b.dataset.side=side;
    b.addEventListener('click',function(){
      btns.forEach(function(x){x.disabled=true;x.classList.add('show');});
      var ok=(side===r.target),tw=p[r.target];
      wkMark(p.id,ok);
      if(ok){L.score++;b.classList.add('right');fb.innerHTML='✅ 啱！<b>'+jyR(tw.zh,tw.jp)+'</b>';}
      else{
        b.classList.add('wrong');
        btns.forEach(function(x){if(x.dataset.side===r.target)x.classList.add('right');});
        fb.innerHTML='❌ '+(cloze?'應該係 ':'聽到嘅係 ')+'<b>'+jyR(tw.zh,tw.jp)+'</b>'+'<br><span style="font-size:13px;color:var(--mute)">'+p.tip+'</span>';
      }
      if(cloze){
        var wsy=tw.jp.split(' ');
        blanks.forEach(function(n,j){
          n.classList.add('filled');
          n.firstChild.nodeValue=tw.zh.charAt(j);
          n.querySelector('rt').setAttribute('data-j',wsy[j]||'');
        });
        btns.forEach(function(x){x.insertAdjacentHTML('beforeend','<span class="th">'+p[x.dataset.side].th+'</span>');});   // 答完先顯示泰文
        box.appendChild(el('div','sent-th',S.th));
        var sp=el('button','chip','🔊 聽整句');
        sp.addEventListener('click',function(){speak(S.zh);});
        var row=el('div','sent-th');row.appendChild(sp);box.appendChild(row);
      }
      next.style.display='block';
      prog.firstChild.style.width=((L.i+1)/total*100)+'%';
    });
    btns.push(b);opts.appendChild(b);
  });
  view.appendChild(opts);
  view.appendChild(fb);
  view.appendChild(next);
  next.addEventListener('click',function(){
    L.i++;
    if(L.i>=total)renderQuizResult();else renderRound();
  });
  if(!cloze)sayWord(p[r.target]);
}
function renderQuizResult(){
  view.innerHTML='';
  var total=L.rounds.length;
  var q_=L.score/total;var stars=q_>=0.9?'⭐⭐⭐':q_>=0.6?'⭐⭐':q_>=0.3?'⭐':'☆';
  var msg=q_>=0.9?'好叻！耳仔好靈！':q_>=0.6?'幾好，繼續加油！':'多啲聽多啲練，會進步㗎！';
  var left=wkCount();
  var res=el('div','result','<div>成績</div><div class="score"><span id="sa-sc">0</span><span style="font-size:26px;color:var(--mute)"> / '+total+'</span></div><div class="stars">'+stars+'</div><p>'+msg+'</p><p style="margin-top:6px">🎯 錯題簿仲有 '+left+' 組</p>');
  view.appendChild(res);
  if(L.kind!=='weak'||left){
    var again=el('button','main-btn',L.kind==='weak'?'繼續重溫':'再玩一次');
    again.addEventListener('click',function(){startQuiz(L.kind);});
    view.appendChild(again);
  }
  var home=el('button','main-btn alt','返回主頁');
  home.addEventListener('click',function(){go('home');});
  view.appendChild(home);
  countUp($('#sa-sc'),L.score);
  if(q_>=0.7)confetti();
}

/* ========= 啟動（放最尾，避免 TDZ） ========= */
renderHome();
window.saLeave=function(){SEQ++;stopSpeech();try{if(AUD)AUD.pause();}catch(e){}};
})();