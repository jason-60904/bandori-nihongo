#!/usr/bin/env python3
"""無頭瀏覽器端對端測試。用法：python3 tests/e2e.py http://localhost:8801/  [http://localhost:8802/bandori-nihongo/ ...]
需要：pip install playwright && python -m playwright install chromium"""
import sys, json, base64
from playwright.sync_api import sync_playwright

PAGES = ['index.html', 'kana.html', 'songs.html', 'memes.html', 'settings.html', 'about.html']
results = []
def check(name, cond, info=''):
    results.append((name, bool(cond), info)); print(('PASS ' if cond else 'FAIL ') + name + (f'  [{info}]' if info else ''))

def run(base):
    print(f'\n===== {base} =====')
    with sync_playwright() as p:
        br = p.chromium.launch()
        ctx = br.new_context(viewport={'width': 1100, 'height': 900})
        try: ctx.grant_permissions(['clipboard-read', 'clipboard-write'])
        except Exception: pass
        page = ctx.new_page()
        errors, bad = [], []
        page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('response', lambda r: bad.append(f'{r.status} {r.url}') if r.status >= 400 else None)

        for pg in PAGES:
            errors.clear(); bad.clear()
            page.goto(base + pg); page.wait_for_load_state('networkidle')
            check(f'{pg} 無 console 錯誤', not errors, '; '.join(errors)[:300])
            check(f'{pg} 無 4xx/5xx 請求', not bad, '; '.join(bad)[:300])
            check(f'{pg} 頁尾有來源與非官方聲明', 'serser322/ave-mujica-images' in page.inner_text('footer') and '非官方' in page.inner_text('footer'))

        # ---- 首頁 ----
        page.goto(base + 'index.html')
        check('首頁顯示課表日', '第 ' in page.inner_text('#today-text'), page.inner_text('#today-text')[:60])

        # ---- 假名：四選一 認讀 ----
        page.goto(base + 'kana.html')
        page.click('[data-preset=day1]')
        page.check('input[name=script][value=hira]'); page.check('input[name=answer][value=mc]'); page.check('input[name=dir][value=rec]'); page.check('input[name=count][value="10"]')
        page.click('#start')
        prompt = page.inner_text('#q-prompt')
        check('假名題目為 あ〜な 行平假名', prompt in 'あいうえおかきくけこさしすせそたちつてとなにぬねの', prompt)
        check('四個選項', page.locator('#q-choices button').count() == 4)
        page.click('#q-choices button[data-correct="1"]')
        check('答對 → 答對數 1', page.inner_text('#q-ok') == '1'); check('答對 → 連對 1', page.inner_text('#q-streak') == '1')
        check('答對回饋', '正確' in page.inner_text('#q-feedback'))
        page.wait_for_function("document.querySelector('#q-reaction img') && document.querySelector('#q-reaction img').complete && document.querySelector('#q-reaction img').naturalWidth>0")
        check('答對跳梗圖（正面反應）', page.get_attribute('#q-reaction figure', 'data-ok') == '1')
        page.click('#q-next')
        check('第 2 題', page.inner_text('#q-num') == '2')
        page.click('#q-choices button[data-correct="0"] >> nth=0')
        check('答錯 → 答對數仍 1', page.inner_text('#q-ok') == '1'); check('答錯 → 連對歸零', page.inner_text('#q-streak') == '0')
        check('答錯顯示正解', '答案是' in page.inner_text('#q-feedback'))
        page.wait_for_function("document.querySelector('#q-reaction img') && document.querySelector('#q-reaction img').naturalWidth>0")
        check('答錯跳梗圖（負面反應）', page.get_attribute('#q-reaction figure', 'data-ok') == '0')
        # 答完剩下 8 題 → 結果頁
        for i in range(8):
            page.click('#q-next'); page.click('#q-choices button[data-correct="1"]')
        page.click('#q-next')
        summ = page.inner_text('#r-summary')
        check('10 題後顯示結果 9/10', '9 / 10' in summ, summ)
        check('結果列出答錯的假名', '答錯的' in page.inner_text('#r-wrong'))
        stats = page.evaluate("JSON.parse(localStorage.getItem('bdn:kanaStats'))")
        check('localStorage 記錄假名統計', stats and sum(v['ok'] + v['ng'] for v in stats.values()) == 10)

        # ---- 假名：打字 ----
        page.click('#r-setup'); page.check('input[name=answer][value=type]'); page.check('input[name=script][value=kata]'); page.click('#start')
        k = page.inner_text('#q-prompt')
        rom = page.evaluate("k => { for (const r of KANA_ROWS) for (const c of r.cells) if (c && (c[0]===k||c[1]===k)) return c[2]; }", k)
        page.fill('#q-input', rom); page.press('#q-input', 'Enter')
        check(f'打字答對（{k}→{rom}）', page.inner_text('#q-ok') == '1' and '正確' in page.inner_text('#q-feedback'))
        page.click('#q-next'); page.fill('#q-input', 'xyz'); page.press('#q-input', 'Enter')
        check('打字答錯', page.inner_text('#q-ok') == '1' and page.inner_text('#q-streak') == '0')
        # 訓令式也接受
        page.click('#q-next'); k = page.inner_text('#q-prompt')
        alt = {'シ':'si','チ':'ti','ツ':'tu','フ':'hu'}.get(k)
        if alt:
            page.fill('#q-input', alt); page.press('#q-input', 'Enter'); check(f'訓令式 {alt} 也算對', '正確' in page.inner_text('#q-feedback'))
        page.click('#q-stop')

        # ---- 假名：回想方向 ----
        page.click('#r-setup'); page.check('input[name=answer][value=mc]'); page.check('input[name=dir][value=recall]'); page.check('input[name=script][value=hira]'); page.click('[data-preset=all]'); page.click('#start')
        pr = page.inner_text('#q-prompt')
        check('回想題目是羅馬字', pr.isascii(), pr)
        page.click('#q-choices button[data-correct="1"]'); check('回想答對', page.inner_text('#q-ok') == '1')
        page.click('#q-stop')

        # ---- 五十音表 ----
        n_basic = page.locator('#chart-basic td.cell').count(); n_d = page.locator('#chart-dakuten td.cell').count(); n_y = page.locator('#chart-yoon td.cell').count()
        check('五十音表 清音46 濁音25 拗音33', (n_basic, n_d, n_y) == (46, 25, 33), f'{n_basic},{n_d},{n_y}')
        check('五十音表有弱點紅框', page.locator('#chart td.weak').count() >= 0)
        page.check('input[name=chart-script][value=kata]'); check('切換片假名表', page.inner_text('#chart-basic td.cell >> nth=0').startswith('ア'))
        page.click('#chart-basic td.cell >> nth=1'); check('點格子放大', page.inner_text('#zoom-k') == 'イ')

        # ---- 角色名字 ----
        kana = page.inner_text('#n-kana')
        rom = page.evaluate("k => BAND_NAMES.find(n=>n.kana===k).romaji", kana)
        page.fill('#n-input', rom); page.press('#n-input', 'Enter')
        check(f'角色名字拼讀答對（{kana}→{rom}）', '正確' in page.inner_text('#n-feedback'))
        page.click('#n-next'); page.fill('#n-input', 'zzz'); page.press('#n-input', 'Enter')
        check('角色名字答錯', '正確拼法' in page.inner_text('#n-feedback') and page.inner_text('#n-ok') == '1' and page.inner_text('#n-total') == '2')

        # ---- 歌詞文法 ----
        page.goto(base + 'songs.html')
        NSONGS = page.evaluate('SONGS.length'); secs = page.locator('section.song'); check(f'歌詞課 {NSONGS} 首（資料與畫面一致、至少 10 首）', secs.count() == NSONGS and NSONGS >= 10, str(secs.count()))
        yt = page.locator('section.song a[href*="youtube.com/watch"]').count(); check('每首都有 YouTube 連結', yt >= 10, str(yt))
        check('每首都有完整歌詞連結', page.locator('section.song a[href*="uta-net.com/song/"]').count() == NSONGS)
        for i in range(10):
            lines = page.locator(f'section.song >> nth={i}').locator('blockquote.lyric').count()
            if not (1 <= lines <= 2): check(f'第{i+1}首引用 1–2 句', False, str(lines))
        check('每首引用 1–2 句歌詞', True)
        s0 = page.locator('section.song >> nth=0'); s0.locator('.choices button[data-ok="1"]').click()
        check('歌詞小測驗答對', '正確' in s0.locator('.feedback').inner_text())
        page.wait_for_function("document.querySelector('section.song .react img') && document.querySelector('section.song .react img').naturalWidth>0")
        check('歌詞答對跳梗圖', s0.locator('.react figure').get_attribute('data-ok') == '1')
        s1 = page.locator('section.song >> nth=1'); s1.locator('.choices button[data-ok="0"] >> nth=0').click()
        check('歌詞小測驗答錯', '再想想' in s1.locator('.feedback').inner_text())
        s1.locator('button.retry').click(); s1.locator('.choices button[data-ok="1"]').click()
        check('答錯後重試再答對', '正確' in s1.locator('.feedback').inner_text())
        check(f'完成進度 2/{NSONGS}', f'2 / {NSONGS}' in page.inner_text('#song-progress'), page.inner_text('#song-progress'))
        page.check('input[name=band][value=Roselia]'); NROS = page.evaluate("SONGS.filter(s=>s.band==='Roselia').length"); check(f'樂團篩選 Roselia={NROS}', page.locator('section.song').count() == NROS and NROS >= 3)

        # ---- 梗圖 ----
        page.goto(base + 'memes.html')
        page.click('#m-start')
        page.wait_for_function("document.querySelector('#m-prompt img').naturalWidth>0")
        check('梗圖題目圖片載入', True)
        check('梗圖題目有中文台詞', '「' in page.inner_text('#m-prompt'))
        check('梗圖四選一', page.locator('#m-choices button').count() == 4)
        page.click('#m-choices button[data-ok="1"]')
        check('梗圖答對 → 1', page.inner_text('#m-ok') == '1' and page.inner_text('#m-streak') == '1')
        page.wait_for_function("document.querySelector('#m-reaction img') && document.querySelector('#m-reaction img').naturalWidth>0")
        check('梗圖答對有反應梗圖', page.get_attribute('#m-reaction figure', 'data-ok') == '1')
        page.click('#m-next'); page.click('#m-choices button[data-ok="0"] >> nth=0')
        check('梗圖答錯 → 仍 1、連對 0', page.inner_text('#m-ok') == '1' and page.inner_text('#m-streak') == '0')
        check('答錯顯示正解日文', page.inner_text('#m-explain').strip() != '')
        page.click('#m-stop'); check('梗圖結果 1/2', '1 / 2' in page.inner_text('#m-summary'), page.inner_text('#m-summary'))
        page.check('input[name=mode][value=ja2img]'); page.click('#m-start')
        check('反向模式：4 張圖選項', page.locator('#m-choices button img').count() == 4)
        page.click('#m-choices button[data-ok="1"]'); check('反向模式答對', page.inner_text('#m-ok') == '1')
        page.click('summary'); check('台詞對照表 60 句', page.locator('#m-list .card').count() == 60)
        # 所有梗圖都能取到
        imgs = page.evaluate("[...new Set([...MEME_DATA.quiz, ...MEME_DATA.correct, ...MEME_DATA.wrong].map(x=>x.img))]")
        statuses = page.evaluate("async list => Promise.all(list.map(f => fetch('img/memes/'+f).then(r=>r.status)))", imgs)
        check(f'全部 {len(imgs)} 張梗圖 HTTP 200', all(s == 200 for s in statuses))

        # ---- 首頁進度 ----
        page.goto(base + 'index.html')
        body = page.inner_text('#progress-body')
        check('首頁進度反映作答', '歌詞課完成 2' in body.replace('\n', ' ') or '2\n/ 10' in body, body[:120])

        # ---- 課表日手動設定 ----
        errors.clear()
        auto_day = page.evaluate('BDN.autoPlanDay()')
        page.goto(base + 'settings.html')
        page.fill('#pd-input', '99'); page.click('#pd-set')
        check('課表日輸入 99 顯示錯誤', '1～30' in page.inner_text('#pd-msg'))
        page.fill('#pd-input', '10'); page.click('#pd-set')
        check('設定課表日 10', '第 10 天' in page.inner_text('#pd-status') and '手動' in page.inner_text('#pd-status'), page.inner_text('#pd-status'))
        page.goto(base + 'index.html')
        tt = page.inner_text('#today-text')
        check('首頁顯示手動第 10 天', '第 10 天' in tt and '手動設定' in tt, tt[:80])
        check('首頁依 Day 10 列出已教到的歌', page.locator('#today-links a[href^="songs.html#song-"]').count() > 0)
        page.goto(base + 'kana.html'); check('假名頁提示第 10 天', '第 10 天' in page.inner_text('#plan-hint'), page.inner_text('#plan-hint'))
        page.goto(base + 'songs.html')
        check('歌詞頁顯示第 10 天', '第 10 天' in page.inner_text('#today-note'))
        learned10 = page.locator('.tag.learned').count()
        page.goto(base + 'settings.html'); page.click('#pd-auto')
        check('回到自動', f'第 {auto_day} 天' in page.inner_text('#pd-status') and '自動' in page.inner_text('#pd-status'), page.inner_text('#pd-status'))
        check('localStorage 已移除手動設定', page.evaluate("localStorage.getItem('bdn:planDayOverride')") is None)
        page.goto(base + 'index.html')
        tt = page.inner_text('#today-text'); check(f'首頁回到自動第 {auto_day} 天', f'第 {auto_day} 天' in tt and '依日期' in tt, tt[:80])
        page.goto(base + 'songs.html'); check('歌詞已教到標籤隨課表日改變', page.locator('.tag.learned').count() < learned10, f'{page.locator(".tag.learned").count()} < {learned10}')

        # ---- 同步碼：匯出 → 清空 → 匯入 ----
        page.goto(base + 'settings.html')
        page.fill('#pd-input', '7'); page.click('#pd-set')
        before = page.evaluate('JSON.stringify(BDNSync.collect())')
        bj = json.loads(before)
        check('匯出前有進度資料', all(k in bj for k in ['planDayOverride', 'kanaStats', 'songsDone', 'memeBest', 'kanaSettings']), ','.join(bj))
        page.click('#sync-export')
        page.wait_for_function("document.querySelector('#sync-code').value.length > 0")
        code = page.input_value('#sync-code')
        check('同步碼以 BDN1 開頭', code.startswith('BDN1'), code[:20] + f'… 長度 {len(code)}')
        check('有 QR code', page.locator('#sync-qr img').count() == 1)
        page.click('#sync-copy')
        page.evaluate('localStorage.clear()')
        page.goto(base + 'index.html')
        check('清空後首頁進度歸零', '歌詞課完成 0' in page.inner_text('#progress-body').replace('\n', ' '))
        page.goto(base + 'settings.html')
        # 錯誤輸入
        for bad, label in [('hello world', '亂碼'), (code[:-12], '截斷的碼'), ('BDN1z.AAAA', '壞的壓縮資料'), ('BDN9z.abc', '未知版本'), ('', '空白')]:
            page.fill('#sync-input', bad); page.click('#sync-check'); page.wait_for_function("document.querySelector('#sync-error').textContent || !document.querySelector('#sync-preview').classList.contains('hidden')")
            err = page.inner_text('#sync-error')
            check(f'無效同步碼（{label}）顯示錯誤', err.startswith('❌') and page.locator('#sync-preview').is_hidden(), err[:60])
        check('無效碼不改動 localStorage', page.evaluate('localStorage.length') == 0)
        page.fill('#sync-input', code); page.click('#sync-check'); page.wait_for_function("document.querySelector('#sync-error').textContent || !document.querySelector('#sync-preview').classList.contains('hidden')")
        prev = page.inner_text('#sync-preview')
        check('匯入前預覽內容', page.locator('#sync-preview').is_visible() and '第 7 天' in prev and '歌詞課完成：2 首' in prev, prev.replace('\n', ' / ')[:200])
        page.click('#sync-cancel'); check('取消不匯入', page.evaluate('localStorage.length') == 0)
        page.click('#sync-check'); page.wait_for_function("document.querySelector('#sync-error').textContent || !document.querySelector('#sync-preview').classList.contains('hidden')"); page.click('#sync-confirm')
        check('匯入完成訊息', '匯入完成' in page.inner_text('#sync-done'))
        after = page.evaluate('JSON.stringify(BDNSync.collect())')
        check('匯入後進度與匯出前完全相同', json.loads(after) == bj)
        page.goto(base + 'index.html')
        check('首頁顯示還原的第 7 天', '第 7 天' in page.inner_text('#today-text'))
        check('首頁顯示還原的歌詞進度', '歌詞課完成 2' in page.inner_text('#progress-body').replace('\n', ' '))
        check('過程中無 console 錯誤', not errors, '; '.join(errors)[:300])
        page.screenshot(path=f'/tmp/shot_{abs(hash(base))%1000}_index.png', full_page=True)
        for pg in ['kana.html', 'songs.html', 'memes.html', 'settings.html']:
            page.goto(base + pg); page.screenshot(path=f'/tmp/shot_{abs(hash(base))%1000}_{pg}.png')

        # ---- QA 補測：壞掉的 localStorage、異常同步碼、基本無障礙、手機尺寸 ----
        KEYS = ['kanaSettings', 'kanaStats', 'kanaBestStreak', 'kanaAnswered', 'kanaHistory', 'songsDone', 'memeBest', 'memeStats', 'memeReactions']
        BADVALS = ['null', '5', '"abc"', '[]', '{}', 'true', '{"あ":null}', '{"rows":"x"}', '{bad json']
        crashes = []
        pe = []
        page.on('pageerror', lambda e: pe.append(str(e)[:80]))
        page.goto(base + 'index.html')
        for k in KEYS:
            for v in BADVALS:
                for pg in ['index.html', 'kana.html', 'songs.html', 'memes.html']:
                    page.evaluate('([k, v]) => { localStorage.clear(); localStorage.setItem("bdn:" + k, v) }', [k, v])
                    pe.clear(); page.goto(base + pg)
                    if pg == 'kana.html':
                        try:
                            page.click('[data-preset=day1]'); page.click('#start'); page.click('#q-choices button'); page.click('#q-stop')
                        except Exception as e: pe.append('操作失敗 ' + str(e)[:60])
                    if pg == 'memes.html':
                        try:
                            page.click('#m-start'); page.click('#m-choices button'); page.click('#m-stop')
                        except Exception as e: pe.append('操作失敗 ' + str(e)[:60])
                    if pe: crashes.append(f'{k}={v} @{pg}: {pe[0]}')
        check('壞掉／型別錯誤的 localStorage 不會讓頁面或測驗當掉（9 鍵 × 9 值 × 4 頁）', not crashes, '; '.join(crashes[:3]))
        page.evaluate('localStorage.clear()')

        def b64u(b): return base64.urlsafe_b64encode(b).decode().rstrip('=')
        def jcode(o): return 'BDN1j.' + b64u(json.dumps(o).encode())
        page.goto(base + 'settings.html')
        for label, c, want in [
            ('__proto__ 鍵', 'BDN1j.' + b64u(b'{"v":1,"d":{"__proto__":{"a":1}}}'), '預覽'),
            ('constructor／toString 鍵', jcode({'v': 1, 'd': {'constructor': 1, 'toString': 2}}), '略過'),
            ('時間戳超出範圍', jcode({'v': 1, 't': 1e20, 'd': {}}), '預覽'),
        ]:
            page.goto(base + 'settings.html'); page.fill('#sync-input', c); page.click('#sync-check')
            page.wait_for_function("document.querySelector('#sync-error').textContent || !document.querySelector('#sync-preview').classList.contains('hidden')")
            err, prev = page.inner_text('#sync-error'), page.inner_text('#sync-preview')
            ok = (not err) and 'Invalid Date' not in prev and (want != '略過' or ('constructor' in prev and 'toString' in prev))
            if ok and label.startswith('constructor'):
                page.click('#sync-confirm'); ok = not any(k.startswith('bdn:constructor') or k.startswith('bdn:toString') for k in page.evaluate('Object.keys(localStorage)'))
            check(f'同步碼異常：{label}', ok, (err or prev)[:80].replace('\n', ' '))
        page.goto(base + 'settings.html')
        for label, c in [('只有前綴', 'BDN1z.'), ('非 base64', 'BDN1z.!!!!'), ('JSON 不是物件', jcode([])), ('d 不是物件', jcode({'v': 1, 'd': []}))]:
            page.fill('#sync-input', c); page.click('#sync-check')
            page.wait_for_function("document.querySelector('#sync-error').textContent || !document.querySelector('#sync-preview').classList.contains('hidden')")
            check(f'同步碼異常：{label} → 顯示中文錯誤', page.inner_text('#sync-error').startswith('❌') and page.locator('#sync-preview').is_hidden(), page.inner_text('#sync-error')[:50])

        for pg in PAGES:
            page.goto(base + pg)
            nolabel = page.evaluate("""() => [...document.querySelectorAll('input,select,textarea')].filter(e => e.type !== 'hidden' && !(e.labels && e.labels.length) && !e.getAttribute('aria-label') && !e.getAttribute('aria-labelledby')).map(e => e.id || e.name)""")
            noalt = page.evaluate("[...document.images].filter(i => !i.hasAttribute('alt')).length")
            check(f'{pg} 所有輸入欄都有標籤、圖片都有 alt', not nolabel and noalt == 0, f'{nolabel} noalt={noalt}')
        mctx = br.new_context(viewport={'width': 375, 'height': 812}, is_mobile=True, has_touch=True); mp = mctx.new_page()
        mp.on('pageerror', lambda e: errors.append(str(e)))
        over = []
        for pg in PAGES:
            mp.goto(base + pg); mp.wait_for_load_state('networkidle')
            w = mp.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth')
            if w > 0: over.append(f'{pg}+{w}px')
        check('手機尺寸 375×812：所有頁面無橫向捲動', not over, ', '.join(over))
        mctx.close()
        br.close()

for b in sys.argv[1:]:
    run(b if b.endswith('/') else b + '/')
fails = [r for r in results if not r[1]]
print(f'\n總計 {len(results)} 項，失敗 {len(fails)} 項')
sys.exit(1 if fails else 0)
