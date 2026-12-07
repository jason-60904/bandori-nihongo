#!/usr/bin/env python3
"""第二批功能的端對端測試：更多歌曲、角色名羅馬拼音練習（寬鬆比對、錯題記錄、同步碼）、手機版面。
用法：python3 tests/e2e_names_songs.py http://localhost:8801/ [另一個網址 ...]
（舊功能的測試在 tests/e2e.py，兩個都要跑。）"""
import sys, json
from playwright.sync_api import sync_playwright

results = []
def check(name, cond, info=''):
    results.append((name, bool(cond), info)); print(('PASS ' if cond else 'FAIL ') + name + (f'  [{info}]' if info else ''))

PAGES = ['index.html', 'kana.html', 'songs.html', 'names.html', 'memes.html', 'settings.html', 'about.html']
BANDS = ["Poppin'Party", 'Afterglow', 'Pastel＊Palettes', 'Roselia', 'Hello, Happy World!', 'Morfonica', 'RAISE A SUILEN', 'MyGO!!!!!', 'Ave Mujica']

# (角色 id, 應該算對的輸入, 應該算錯的輸入)
ACCEPT = {
    'toyama-kasumi': ['Toyama Kasumi', 'toyama kasumi', 'TOYAMA KASUMI', 'toyama-kasumi', 'toyamakasumi', 'kasumi toyama', 'Kasumi-Toyama', '  kasumi   toyama  '],
    'shirasagi-chisato': ['shirasagi chisato', 'sirasagi tisato', 'chisato shirasagi', 'Shirasagi-Chisato'],
    'hazawa-tsugumi': ['hazawa tsugumi', 'hazawa tugumi', 'Tsugumi Hazawa', 'tugumi-hazawa'],
    'yutenji-nyamu': ['yuutenji nyamu', 'yutenji nyamu', 'yūtenji nyamu', 'Nyamu Yūtenji', 'yuhtenji nyamu', 'yuu-tenji nyamu'],
    'kirigaya-toko': ['kirigaya touko', 'kirigaya toko', 'kirigaya tōko', 'kirigaya tooko', 'Tōko Kirigaya', 'kirigaya tohko'],
    'kaname-rana': ['kaname raana', 'kaname rana', 'kaname rāna', 'kaname ra-a-na', 'Rāna Kaname', 'kaname lana'],
    'yamabuki-saya': ['yamabuki saaya', 'yamabuki saya', 'yamabuki sāya', 'Sāya Yamabuki'],
    'chihaya-anon': ['chihaya anon', "chihaya an'on", 'chihaya an-on', 'chihaya annon', 'Anon Chihaya'],
    'shirokane-rinko': ['shirokane rinko', 'shirokane rin-ko', 'Rinko Shirokane', "shirokane rin'ko"],
    'imai-lisa': ['imai lisa', 'imai risa', 'Lisa Imai'],
    'wakamiya-eve': ['wakamiya ivu', 'wakamiya ibu', 'wakamiya eve', 'Eve Wakamiya'],
    'michelle': ['michelle', 'Michelle', 'MICHELLE'],
    'takamatsu-tomori': ['takamatsu tomori', 'Tomori Takamatsu', 'takamatu tomori'],
    'togawa-sakiko': ['togawa sakiko', 'SAKIKO TOGAWA'],
    'chu2': ['chuchu', 'tyutyu', 'chu2', 'CHU²'],
    'layer': ['reiya', 'layer', 'LAYER'],
}
REJECT = {
    'toyama-kasumi': ['toyama', 'kasumi', 'toyama kasumo', 'toyama kasumi x', 'hanazono tae', ''],
    'yutenji-nyamu': ['yutenji', 'nyamu', 'yutenji nyamo'],
    'kaname-rana': ['kaname', 'kaname nana', 'rana'],
    'hikawa-hina': ['hikawa sayo', 'hikawa', 'hina'],
    'hikawa-sayo': ['hikawa hina'],
    'udagawa-ako': ['udagawa tomoe'],
    'chihaya-anon': ['chihaya ano', 'chihaya anna'],
}

def run(base):
    print(f'\n===== {base} =====')
    with sync_playwright() as p:
        br = p.chromium.launch()
        ctx = br.new_context(viewport={'width': 1100, 'height': 900})
        page = ctx.new_page()
        errors, bad = [], []
        page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('response', lambda r: bad.append(f'{r.status} {r.url}') if r.status >= 400 else None)

        # ---- 所有頁面：無錯誤、有導覽列「角色名」連結 ----
        for pg in PAGES:
            errors.clear(); bad.clear()
            page.goto(base + pg); page.wait_for_load_state('networkidle')
            check(f'{pg} 無 console 錯誤', not errors, '; '.join(errors)[:300])
            check(f'{pg} 無 4xx/5xx 請求', not bad, '; '.join(bad)[:300])
            check(f'{pg} 導覽列有「角色名」連結', page.locator('header.site nav a[href="names.html"]').count() == 1)

        # ================= 歌曲 =================
        page.goto(base + 'songs.html')
        info = page.evaluate('''() => ({n: SONGS.length, ids: new Set(SONGS.map(s=>s.id)).size,
          bands: SONGS.reduce((a,s)=>{a[s.band]=(a[s.band]||0)+1; return a;}, {}),
          badLines: SONGS.filter(s=>!(s.lines.length>=1 && s.lines.length<=2)).map(s=>s.id),
          badQuiz: SONGS.filter(s=>!(s.quiz.opts.length===4 && s.quiz.a>=0 && s.quiz.a<4 && new Set(s.quiz.opts).size===4)).map(s=>s.id),
          badUrl: SONGS.filter(s=>!/^https:\\/\\/www\\.uta-net\\.com\\/song\\/\\d+\\/$/.test(s.lyricUrl)).map(s=>s.id),
          badLink: SONGS.filter(s=>!s.links.length || s.links.some(l=>!/^https:\\/\\/www\\.youtube\\.com\\/watch\\?v=[\\w-]{11}$/.test(l.url))).map(s=>s.id),
          badPts: SONGS.filter(s=>!s.points.length || s.points.some(p=>!(p.day===null || (p.day>=5 && p.day<=27)))).map(s=>s.id),
          longLine: SONGS.filter(s=>s.lines.some(l=>l.ja.replace(/\\s/g,'').length>30)).map(s=>s.id)})''')
        check('歌曲總數 ≥ 20', info['n'] >= 20, str(info['n']))
        check('歌曲 id 不重複', info['ids'] == info['n'])
        check('涵蓋 9 個樂團', all(info['bands'].get(b, 0) >= 1 for b in BANDS), json.dumps(info['bands'], ensure_ascii=False))
        check('MyGO!!!!! 與 Ave Mujica 各 ≥ 5 首', info['bands'].get('MyGO!!!!!', 0) >= 5 and info['bands'].get('Ave Mujica', 0) >= 5)
        check('每首引用 1–2 句', not info['badLines'], str(info['badLines']))
        check('每句歌詞不超過 30 字（只引短句）', not info['longLine'], str(info['longLine']))
        check('每首小測驗 4 個不重複選項', not info['badQuiz'], str(info['badQuiz']))
        check('每首有歌ネット完整歌詞連結', not info['badUrl'], str(info['badUrl']))
        check('每首有 YouTube 連結', not info['badLink'], str(info['badLink']))
        check('文法 Day 標籤在 5–27 或補充', not info['badPts'], str(info['badPts']))
        check('畫面顯示全部歌曲', page.locator('section.song').count() == info['n'])
        for b in BANDS:
            page.check(f'input[name=band][value="{b}"]')
            want = info['bands'].get(b, 0)
            check(f'樂團篩選 {b} = {want}', page.locator('section.song').count() == want and want > 0)
        page.check('input[name=band][value=all]')
        # 新歌互動：答對／答錯
        sec = page.locator('#song-kizunamusic')
        sec.locator('.choices button[data-ok="1"]').click()
        check('新歌小測驗答對', '正確' in sec.locator('.feedback').inner_text())
        sec2 = page.locator('#song-aoihitomi')
        sec2.locator('.choices button[data-ok="0"] >> nth=0').click()
        check('新歌小測驗答錯', '再想想' in sec2.locator('.feedback').inner_text())
        check('新歌完成進度寫入 songsDone', page.evaluate("JSON.parse(localStorage.getItem('bdn:songsDone')).kizunamusic") is True)
        check('完成進度顯示 1 / 總數', f"已完成 1 / {info['n']} 首" in page.inner_text('#song-progress'), page.inner_text('#song-progress'))
        # 首頁：已教到的歌連結最多 8 個
        page.goto(base + 'index.html')
        page.evaluate("localStorage.setItem('bdn:planDayOverride','30')"); page.reload()
        n_links = page.locator('#today-links a[href^="songs.html#song-"]').count()
        check('首頁課表日 30：歌曲連結 ≤ 8 並有「其他 N 首」', 0 < n_links <= 8 and '其他' in page.inner_text('#today-links'), str(n_links))
        page.evaluate("localStorage.clear()")

        # ================= 角色資料 =================
        page.goto(base + 'names.html')
        cinfo = page.evaluate('''() => ({n: CHARACTERS.length, ids: new Set(CHARACTERS.map(c=>c.id)).size,
          bands: CHARACTERS.reduce((a,c)=>{a[c.band]=(a[c.band]||0)+1; return a;}, {}),
          missing: CHARACTERS.filter(c=>!(c.kanji&&c.kana&&c.en&&c.band)).map(c=>c.id),
          nonKana: CHARACTERS.filter(c=>!/^[\\u3040-\\u30ff\\s]+$/.test(c.kana)).map(c=>c.id)})''')
        check('角色數 ≥ 40', cinfo['n'] >= 40, str(cinfo['n']))
        check('角色 id 不重複', cinfo['ids'] == cinfo['n'])
        check('9 個樂團都有角色', all(cinfo['bands'].get(b, 0) >= 5 for b in BANDS), json.dumps(cinfo['bands'], ensure_ascii=False))
        check('每個角色都有漢字名、假名、英文名', not cinfo['missing'], str(cinfo['missing']))
        check('讀音欄全是假名', not cinfo['nonKana'], str(cinfo['nonKana']))
        check('一覽表列出全部角色', page.locator('#names-table tbody tr[data-id]').count() == cinfo['n'])

        # ---- 寬鬆比對 ----
        for cid, oks in ACCEPT.items():
            res = page.evaluate('([id, xs]) => { const c = CHARACTERS.find(c=>c.id===id); return xs.map(x => BDNNames.matches(x, c)); }', [cid, oks])
            bads = [x for x, r in zip(oks, res) if not r]
            check(f'比對寬鬆 {cid}（{len(oks)} 種寫法）', not bads, str(bads))
        for cid, bads_in in REJECT.items():
            res = page.evaluate('([id, xs]) => { const c = CHARACTERS.find(c=>c.id===id); return xs.map(x => BDNNames.matches(x, c)); }', [cid, bads_in])
            wrong = [x for x, r in zip(bads_in, res) if r]
            check(f'比對不誤判 {cid}（{len(bads_in)} 個錯誤答案）', not wrong, str(wrong))
        allres = page.evaluate('''() => CHARACTERS.map(c => {
          const k = c.kana.split(' ').map(BDNNames.kanaToRomaji);
          const forms = [k.join(' '), k.join(''), k.slice().reverse().join(' '), k.join('-').toUpperCase(), c.en, c.en.toUpperCase(), c.en.split(' ').reverse().join('-')];
          return [c.id, forms.filter(f => !BDNNames.matches(f, c))]; }).filter(x => x[1].length)''')
        check('每個角色：假名轉羅馬字／官方英文／大小寫／連字號／換順序都算對', not allres, str(allres)[:300])
        coll = page.evaluate('''() => { const out = []; for(const a of CHARACTERS) for(const b of CHARACTERS) if(a!==b && BDNNames.matches(BDNNames.display(a), b)) out.push(a.id+'→'+b.id); return out; }''')
        check('不同角色的答案互不混淆', not coll, str(coll))
        canon = page.evaluate('''() => [['shi','si'],['tsu','tu'],['chi','ti'],['fu','hu'],['ja','zya'],['ja','jya'],['sha','sya'],['cha','tya'],['ji','zi'],["kan'on",'kanon'],["kan'on",'kannon'],['ō','ou'],['ō','oo'],['ō','o'],['ū','uu'],['ū','u'],['Ōno','ohno'],['TOKYO','tōkyō'],['a-b c','ABC']].filter(([a,b]) => BDNNames.canon(a)!==BDNNames.canon(b))''')
        check('基本變體等價（shi/si、tsu/tu、ō/ou/oo/o、ū/uu/u、n/n\' 等）', not canon, str(canon))
        check('Hepburn 轉換正確（ゆうてんじ にゃむ／かなめ らーな／しゃ／ッ）', page.evaluate('''() => [BDNNames.kanaToRomaji('ゆうてんじ にゃむ'), BDNNames.kanaToRomaji('かなめ らーな'), BDNNames.kanaToRomaji('ロック'), BDNNames.kanaToRomaji('じゃ')].join('|')''') == 'yuutenji nyamu|kaname raana|rokku|ja')

        # ================= 測驗流程 =================
        def start(show='kanji', count='10', bands=None):
            page.goto(base + 'names.html'); page.evaluate('localStorage.setItem("bdn:memeReactions","false")'); page.reload()
            page.click('[data-preset=all]') if bands is None else None
            page.check(f'input[name=show][value={show}]'); page.check(f'input[name=count][value="{count}"]'); page.click('#start')
        def cur():
            pr = page.locator('#q-prompt'); return pr.get_attribute('data-id'), pr.get_attribute('data-mode'), pr.inner_text()
        page.goto(base + 'names.html'); page.evaluate('localStorage.clear()'); start('kanji', '10')
        cid, mode, txt = cur()
        ch = page.evaluate('id => CHARACTERS.find(c=>c.id===id)', cid)
        check('漢字模式：題目顯示漢字名', mode == 'kanji' and txt == ch['kanji'], txt)
        variant = page.evaluate('id => { const c = CHARACTERS.find(c=>c.id===id); return c.en.split(" ").reverse().join("-").toUpperCase(); }', cid)
        page.fill('#q-input', variant); page.press('#q-input', 'Enter')
        check('寬鬆寫法答對（大寫、連字號、官方英文名）', '正確' in page.inner_text('#q-feedback') and page.inner_text('#q-ok') == '1', page.inner_text('#q-feedback'))
        page.press('#q-input', 'Enter') if False else page.click('#q-next')
        cid2, _, _ = cur()
        page.fill('#q-input', 'zzz nope'); page.press('#q-input', 'Enter')
        fb = page.inner_text('#q-feedback')
        check('答錯顯示正確羅馬字與你的輸入', '答案是' in fb and 'zzz nope' in fb, fb)
        check('答錯連對歸零', page.inner_text('#q-streak') == '0')
        ls = page.evaluate("JSON.parse(localStorage.getItem('bdn:nameStats'))")
        check('答對／答錯寫入 nameStats', ls.get(cid, {}).get('ok') == 1 and ls.get(cid2, {}).get('ng') == 1, json.dumps(ls))
        check('nameAnswered = 2', page.evaluate("localStorage.getItem('bdn:nameAnswered')") == '2')
        check('弱點面板列出答錯的角色', page.locator('#weak-body .stat').count() == 1)
        check('一覽表標出弱點', page.locator('#names-table tr.weak').count() == 1)
        # 做完剩下 8 題（全部答對）
        for i in range(8):
            page.click('#q-next')
            c_id, _, _ = cur()
            en = page.evaluate('id => CHARACTERS.find(c=>c.id===id).en', c_id)
            page.fill('#q-input', en); page.press('#q-input', 'Enter')
        page.click('#q-next')
        check('10 題後顯示結果 9 / 10', '9 / 10' in page.inner_text('#r-summary'), page.inner_text('#r-summary'))
        check('結果列出答錯的角色', ch and page.locator('#r-wrong li').count() == 1)
        page.click('#r-retry-wrong')
        check('只練答錯的：題目就是答錯那位', cur()[0] == cid2)
        page.click('#q-stop')
        check('結束後回到結果頁', page.locator('#result').is_visible())
        # 假名模式
        page.click('#r-setup'); page.check('input[name=show][value=kana]'); page.click('#start')
        cid3, mode3, txt3 = cur()
        k = page.evaluate('id => CHARACTERS.find(c=>c.id===id).kana', cid3)
        check('假名模式：題目顯示假名讀音', mode3 == 'kana' and txt3 == k, txt3)
        # 重新載入：設定與進度還在
        page.reload()
        check('重新載入後設定還原（假名模式）', page.is_checked('input[name=show][value=kana]'))
        wk = page.evaluate("Object.values(JSON.parse(localStorage.getItem('bdn:nameStats'))).filter(v => v.ng*2 - v.ok >= 2).length")
        check('重新載入後弱點還在（紅框數＝弱點數）', wk >= 0 and page.locator('#names-table tr.weak').count() == wk, str(wk))

        # ---- 壞掉的 localStorage 不會讓頁面當掉 ----
        errors.clear()
        page.evaluate('''() => { localStorage.setItem('bdn:nameStats','{"toyama-kasumi":1,"x":{"ok":-1}}'); localStorage.setItem('bdn:nameSettings','"oops"'); localStorage.setItem('bdn:nameBestStreak','"a"'); }''')
        page.reload(); page.click('#start')
        check('壞資料：仍可開始測驗且無 console 錯誤', page.locator('#quiz').is_visible() and not errors, '; '.join(errors)[:200])
        page.goto(base + 'index.html')
        check('壞資料：首頁不當掉', '角色名作答' in page.inner_text('#progress-body'))

        # ---- 同步碼相容 ----
        page.goto(base + 'settings.html')
        page.evaluate('''() => { localStorage.clear(); localStorage.setItem('bdn:nameStats', JSON.stringify({'toyama-kasumi':{ok:2,ng:3},'michelle':{ok:0,ng:1}})); localStorage.setItem('bdn:nameAnswered','6'); localStorage.setItem('bdn:nameBestStreak','2'); localStorage.setItem('bdn:nameSettings', JSON.stringify({bands:['MyGO!!!!!'],show:'kana',count:20,weak:true})); }''')
        code = page.evaluate('BDNSync.exportCode()')
        check('同步碼匯出包含角色名進度', code.startswith('BDN1'))
        parsed = page.evaluate('async c => { const r = await BDNSync.parseCode(c); return {keys: Object.keys(r.data), skipped: r.skipped, sum: BDNSync.summarize(r.data)}; }', code)
        check('同步碼解析：4 個角色名鍵都被接受', all(k in parsed['keys'] for k in ['nameStats', 'nameAnswered', 'nameBestStreak', 'nameSettings']) and not parsed['skipped'], str(parsed['keys']))
        check('同步碼預覽顯示角色名摘要', any('角色名：作答 6 題' in l and '弱點 2 位' in l for l in parsed['sum']), str(parsed['sum']))
        bad = page.evaluate('async () => { const mk = async d => { const raw = new TextEncoder().encode(JSON.stringify({v:1,t:1,d})); let s=""; raw.forEach(b=>s+=String.fromCharCode(b)); return "BDN1j."+btoa(s).replace(/\\+/g,"-").replace(/\\//g,"_").replace(/=+$/,""); }; const r = await BDNSync.parseCode(await mk({nameStats:{a:{ok:"x",ng:1}}, nameAnswered:-3, nameBestStreak:1.5, nameSettings:{bands:[1]}})); return r.skipped; }')
        check('同步碼：格式錯誤的角色名資料會被略過', sorted(bad) == ['nameAnswered', 'nameBestStreak', 'nameSettings', 'nameStats'], str(bad))
        page.evaluate('async c => { const r = await BDNSync.parseCode(c); localStorage.clear(); BDNSync.applyData(r.data); }', code)
        page.goto(base + 'names.html')
        check('匯入後角色名弱點還原', page.locator('#names-table tr.weak').count() == 2 and page.locator('#weak-body .stat').count() == 2)
        page.goto(base + 'index.html')
        check('首頁顯示角色名作答 6 題與弱點角色', '角色名作答 6' in page.inner_text('#progress-body').replace('\n', ' ') and '弱點角色' in page.inner_text('#progress-body'))
        page.evaluate('localStorage.clear()')

        # ================= 手機版面（iPhone SE 級：375×667）=================
        m = br.new_context(viewport={'width': 375, 'height': 667}, device_scale_factor=2, is_mobile=True, has_touch=True)
        mp = m.new_page(); merr = []
        mp.on('console', lambda x: merr.append(x.text) if x.type == 'error' else None); mp.on('pageerror', lambda e: merr.append(str(e)))
        def noscroll(pg, label):
            w = mp.evaluate('[document.documentElement.scrollWidth, window.innerWidth]')
            check(f'手機 {label}：沒有橫向捲動', w[0] <= w[1] + 1, str(w))
        for pg in PAGES:
            mp.goto(base + pg); mp.wait_for_load_state('networkidle'); noscroll(mp, pg)
        mp.goto(base + 'names.html'); mp.evaluate('localStorage.setItem("bdn:memeReactions","false")'); mp.reload()
        check('手機 names：開始按鈕在畫面內可點', mp.locator('#start').is_visible())
        mp.click('[data-preset=all]'); mp.check('input[name=show][value=kanji]'); mp.click('#start')
        # 把題目強制換成最長的名字，驗證不會爆版
        longest = mp.evaluate("CHARACTERS.slice().sort((a,b)=>(b.kanji.length+b.band.length)-(a.kanji.length+a.band.length))[0].kanji")
        mp.evaluate("l => { document.querySelector('#q-prompt').textContent = l; }", longest)
        box = mp.locator('#q-prompt').bounding_box()
        check('手機 names：最長名字不超出畫面寬度', box['x'] >= 0 and box['x'] + box['width'] <= 376, str(box))
        inp = mp.locator('#q-input').bounding_box()
        check('手機 names：輸入框完整在畫面內', inp['x'] >= 0 and inp['x'] + inp['width'] <= 376, str(inp))
        cid_m = mp.locator('#q-prompt').get_attribute('data-id')
        en_m = mp.evaluate('id => CHARACTERS.find(c=>c.id===id).en', cid_m)
        mp.fill('#q-input', en_m); mp.press('#q-input', 'Enter')
        check('手機 names：可作答', '正確' in mp.inner_text('#q-feedback'))
        noscroll(mp, 'names 作答後'); mp.click('#q-stop'); noscroll(mp, 'names 結果頁')
        mp.goto(base + 'songs.html')
        check('手機 songs：9 個樂團篩選全部可見', mp.locator('#filters label').count() == 10)
        for b in ["Hello, Happy World!", 'RAISE A SUILEN', 'Pastel＊Palettes']:
            mp.locator(f'#filters label:has(input[value="{b}"])').click(); noscroll(mp, f'songs 篩選 {b}')
        s = mp.locator('section.song >> nth=0').bounding_box()
        check('手機 songs：歌曲卡片不超出畫面', s['x'] >= 0 and s['x'] + s['width'] <= 376, str(s))
        check('手機：無 console 錯誤', not merr, '; '.join(merr)[:200])
        m.close(); br.close()

if __name__ == '__main__':
    for b in (sys.argv[1:] or ['http://localhost:8801/']):
        run(b if b.endswith('/') else b + '/')
    f = [r for r in results if not r[1]]
    print(f'\n{len(results) - len(f)}/{len(results)} 通過')
    sys.exit(1 if f else 0)
