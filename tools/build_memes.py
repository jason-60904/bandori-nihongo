#!/usr/bin/env python3
"""產生 img/memes/*.webp 與 js/memes-data.js（精選梗圖子集，縮小重壓）。

來源：本機梗圖庫 /workspace/n4-study/memes（整包自 serser322/ave-mujica-images）。
用法：python3 tools/build_memes.py [梗圖庫路徑]
日文欄位是本站寫的「簡單日文說法」，不是動畫原台詞。
"""
import json, sys, shutil
from pathlib import Path
from PIL import Image

LIB = Path(sys.argv[1] if len(sys.argv) > 1 else '/workspace/n4-study/memes')
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'img' / 'memes'

# (繁中台詞, 簡單日文, 讀音(有漢字時), 近義群組(不會同時當干擾選項), 對應課表 Day, 來源圖)
ITEMS = [
("早安","おはよう","","greet",5,"ave-mujica/早安.webp"),
("謝謝妳","ありがとう","","thanks",5,"ave-mujica/謝謝妳.webp"),
("謝謝大家","みんな、ありがとう","","thanks",5,"ave-mujica/謝謝大家.webp"),
("對不起","ごめんなさい","","sorry",5,"ave-mujica/對不起.webp"),
("抱歉","すみません","","sorry",5,"ave-mujica/抱歉.webp"),
("再見","さようなら","","bye",5,"ave-mujica/再見.webp"),
("掰掰","バイバイ","","bye",4,"mygo/掰掰.webp"),
("下次見","またね","","bye",5,"mygo/下次見.webp"),
("不客氣","どういたしまして","","thanks",5,"ave-mujica/不客氣.webp"),
("生日快樂","お誕生日おめでとう","おたんじょうび おめでとう","congrats",12,"ave-mujica/生日快樂.webp"),
("恭喜妳","おめでとう","","congrats",5,"ave-mujica/恭喜妳.webp"),
("我回來了","ただいま","","greet",5,"mygo/我回來了.webp"),
("打擾了","おじゃまします","","greet",5,"ave-mujica/打擾了.webp"),
("歡迎光臨","いらっしゃいませ","","greet",6,"ave-mujica/歡迎光臨.webp"),
("等一下","ちょっと待って","ちょっと まって","wait",13,"mygo/等一下.webp"),
("我知道了","わかりました","","understand",10,"mygo/我知道了.webp"),
("我不明白","わかりません","","understand",10,"ave-mujica/我不明白.webp"),
("好痛","痛い！","いたい","pain",9,"mygo/好痛.webp"),
("好可愛喔","かわいい！","","praise",9,"mygo/好可愛喔.webp"),
("好厲害","すごい！","","praise",9,"mygo/好厲害.webp"),
("太好了","よかった","","good",10,"ave-mujica/太好了.webp"),
("騙人","うそ！","","surprise",5,"ave-mujica/騙人.webp"),
("是嗎","そうですか","","agree",5,"mygo/是嗎.webp"),
("是啊","そうだね","","agree",17,"mygo/是啊.webp"),
("沒辦法","しかたない","","good",15,"mygo/沒辦法.webp"),
("我沒事","大丈夫です","だいじょうぶです","ok",9,"ave-mujica/我沒事.webp"),
("不行","だめ","","no",9,"mygo/不行.webp"),
("不要","いや！","","no",9,"ave-mujica/不要.webp"),
("我們走吧","行きましょう","いきましょう","go",8,"ave-mujica/我們走吧.webp"),
("回家吧","帰ろう","かえろう","go",19,"ave-mujica/回家吧.webp"),
("快點快點","早く早く","はやく はやく","go",9,"mygo/快點快點.webp"),
("好溫暖","あたたかい","","feel",9,"mygo/好溫暖.webp"),
("真好喝","おいしい","","feel",9,"mygo/真好喝.webp"),
("要吃嗎","食べる？","たべる？","eat",17,"ave-mujica/要吃嗎.webp"),
("可以吃了嗎","食べてもいい？","たべても いい？","eat",14,"mygo/可以吃了嗎 .webp"),
("妳是誰","だれ？","","who",5,"mygo/妳是誰.webp"),
("怎麼了","どうしたの？","","who",17,"ave-mujica/怎麼了.webp"),
("我想去","行きたい","いきたい","go2",15,"ave-mujica/我想去.webp"),
("我不去","行かない","いかない","go2",15,"mygo/我不去.webp"),
("我好開心","うれしい","","feel2",9,"ave-mujica/我好開心.webp"),
("好吵喔","うるさい","","feel2",9,"mygo/好吵喔.webp"),
("好漂亮","きれい","","praise",9,"mygo/好漂亮.webp"),
("結束了","終わった","おわった","end",17,"mygo/結束了.webp"),
("交給我吧","任せて","まかせて","ok",13,"ave-mujica/交給我吧.webp"),
("朋友","友達","ともだち","noun",5,"mygo/朋友.webp"),
("貓","猫","ねこ","noun",1,"ave-mujica/貓.webp"),
("石頭","石","いし","noun",1,"mygo/石頭.webp"),
("小黃瓜","きゅうり","","noun",3,"mygo/小黃瓜.webp"),
("苦瓜","ゴーヤ","","noun",4,"ave-mujica/苦瓜.webp"),
("彈吉他","ギターを弾く","ギターを ひく","verb",8,"ave-mujica/彈吉他.webp"),
("今天放假","今日は休みです","きょうは やすみです","verb",6,"mygo/今天放假.webp"),
("來組樂團吧","バンドを組もう","バンドを くもう","go",19,"ave-mujica/來組樂團吧.webp"),
("我也一樣","私も","わたしも","agree",5,"mygo/我也一樣.webp"),
("我很感動","感動しました","かんどうしました","feel2",6,"mygo/我很感動.webp"),
("請不要拍","撮らないでください","とらないで ください","verb",15,"ave-mujica/請不要拍.webp"),
("不要碰我","触らないで","さわらないで","verb",15,"ave-mujica/不要碰我.webp"),
("再一次","もう一度","もう いちど","verb",12,"ave-mujica/再一次_1.webp"),
("我會加油的","がんばります","","ok",6,"mygo/我會加油的.webp"),
("走開","あっち行って","あっち いって","no",13,"ave-mujica/走開.webp"),
("好苦","苦い","にがい","feel",9,"mygo/好苦.webp"),
]
CORRECT = ["ave-mujica/好耶.webp","mygo/太棒了.webp","mygo/不錯喔.webp","ave-mujica/太精采了.webp","mygo/真了不起.webp","mygo/唱得很棒喔.webp","ave-mujica/謝謝誇獎.webp","mygo/好厲害.webp","ave-mujica/太好了.webp","mygo/我很感動.webp"]
WRONG = ["ave-mujica/怎麼會.webp","mygo/不會吧.webp","mygo/糟透了.webp","ave-mujica/好過分喔.webp","mygo/真傷腦筋.webp","ave-mujica/這算什麼.webp","ave-mujica/太差勁了.webp","ave-mujica/很遺憾.webp","mygo/真是遺憾.webp","ave-mujica/騙人.webp","mygo/為什麼要演奏春日影!_1.webp"]

def main():
    meta = {r['file'].split('images/')[1]: r for r in json.loads((LIB/'index.json').read_text(encoding='utf-8'))}
    if OUT.exists(): shutil.rmtree(OUT)
    OUT.mkdir(parents=True)
    ids = {}
    def conv(rel):
        if rel not in ids:
            out = f'm{len(ids)+1:03d}.webp'
            im = Image.open(LIB/'images'/rel).convert('RGB')
            im.thumbnail((560, 315))
            im.save(OUT/out, 'WEBP', quality=62, method=6)
            ids[rel] = out
        return ids[rel]
    def info(rel):
        m = meta[rel]
        return {"img": conv(rel), "zh": m['text'], "work": "MyGO!!!!!" if m['source'] == 'mygo' else "Ave Mujica", "ep": m['episode']}
    quiz = []
    for zh, ja, kana, g, day, rel in ITEMS:
        assert meta[rel]['text'].strip() == zh, (rel, meta[rel]['text'])
        d = info(rel); d.update(ja=ja, kana=kana, group=g, day=day); quiz.append(d)
    data = {"quiz": quiz, "correct": [info(r) for r in CORRECT], "wrong": [info(r) for r in WRONG]}
    (ROOT/'js'/'memes-data.js').write_text('// 由 tools/build_memes.py 產生。圖片版權屬 BanG Dream! 原作；來源 serser322/ave-mujica-images。\nwindow.MEME_DATA = ' + json.dumps(data, ensure_ascii=False, indent=1) + ';\n', encoding='utf-8')
    print(len(ids), 'images')

if __name__ == '__main__':
    main()
