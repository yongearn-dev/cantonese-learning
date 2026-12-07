#!/usr/bin/env python3
"""把「天氣」分頁接入 index.html（可重複執行，已加過會跳過）。
用法：python3 tools/add-weather.py [index.html]
會做 4 件事：
  1. 分頁列加 🌦 天氣 掣（喺「相反詞」之後）
  2. 加 <div class="page" id="page-weather">（喺 page-anto 之後）
  3. 加 <link rel="stylesheet" href="css/weather.css?v=…">（喺 sentence-game.css 之後）
  4. 加 <script src="js/weather.js?v=…"></script>（喺 sentence-game.js 之後、jy-engine.js 之前）
"""
import sys, datetime

path = sys.argv[1] if len(sys.argv) > 1 else 'index.html'
ver = datetime.date.today().strftime('%Y%m%d')
s = open(path, encoding='utf-8').read()

def insert_after(anchor, add, marker):
    global s
    if marker in s:
        print('跳過（已存在）:', marker)
        return
    n = s.count(anchor)
    if n != 1:
        sys.exit('搵唔到唯一錨點（%d 個）: %s' % (n, anchor[:60]))
    s = s.replace(anchor, anchor + add)
    print('已加:', marker)

insert_after(
    '<button class="tab-btn" data-tab="anto">↔ <span class="tl">相反詞</span><span class="tj">soeng1 faan2 ci4</span></button>\n',
    '    <button class="tab-btn" data-tab="weather">🌦 <span class="tl">天氣</span><span class="tj">tin1 hei3</span></button>\n',
    'data-tab="weather"')

insert_after(
    '  <div class="page" id="page-anto">\n    <div class="tm-bar" id="anto-bar"></div>\n    <div id="anto-host"></div>\n  </div>\n',
    '\n  <div class="page" id="page-weather" data-jyr-no>\n    <div class="tm-bar" id="wx-bar"></div>\n    <div id="wx-host"></div>\n  </div>\n',
    'id="page-weather"')

insert_after(
    '<link rel="stylesheet" href="css/sentence-game.css?v=20261205">\n',
    '<link rel="stylesheet" href="css/weather.css?v=%s">\n' % ver,
    'css/weather.css')

insert_after(
    '<script src="js/sentence-game.js?v=20261205"></script>\n',
    '<script src="js/weather.js?v=%s"></script>\n' % ver,
    'js/weather.js')

open(path, 'w', encoding='utf-8').write(s)
print('完成。weather 檔案版本 ?v=' + ver)
