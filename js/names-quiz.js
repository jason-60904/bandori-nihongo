(function(){
  'use strict';
  const {store, shuffle, pick, esc, reaction} = BDN;
  const N = BDNNames, CH = window.CHARACTERS;
  const $ = s => document.querySelector(s);
  const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  const isNat = v => Number.isInteger(v) && v >= 0;
  const BANDS = [...new Set(CH.map(c => c.band))];
  const BY_ID = new Map(CH.map(c => [c.id, c]));

  // ---- 進度（localStorage；格式與同步碼一致，讀出時自己驗證形狀）----
  function readStats(){
    const v = store.get('nameStats', {});
    if(!isObj(v)) return {};
    const out = {};
    for(const [k, x] of Object.entries(v)) if(isObj(x) && isNat(x.ok) && isNat(x.ng)) out[k] = {ok:x.ok, ng:x.ng};
    return out;
  }
  const stats = readStats();
  const natOr0 = k => { const v = store.get(k, 0); return isNat(v) ? v : 0; };
  let best = natOr0('nameBestStreak');
  function weakness(id){ const st = stats[id]; return st ? Math.max(0, st.ng*2 - st.ok) : 0; }

  // ---- 設定 UI ----
  $('#char-total').textContent = CH.length;
  BANDS.forEach(b => {
    const n = CH.filter(c => c.band === b).length;
    const lab = document.createElement('label');
    lab.innerHTML = `<input type="checkbox" name="band" value="${esc(b)}"> ${esc(b)} <span class="small muted">${n}</span>`;
    $('#band-list').appendChild(lab);
  });
  const PRESETS = {all: () => true, none: () => false, three: b => ['MyGO!!!!!','Ave Mujica','Roselia'].includes(b)};
  function applyPreset(name){ document.querySelectorAll('input[name=band]').forEach(cb => cb.checked = PRESETS[name](cb.value)); }
  document.querySelectorAll('[data-preset]').forEach(b => b.addEventListener('click', () => applyPreset(b.dataset.preset)));
  function setRadio(name, val){ const el = document.querySelector(`input[name=${name}][value="${val}"]`); if(el) el.checked = true; }
  const saved = store.get('nameSettings', null);
  if(isObj(saved) && Array.isArray(saved.bands)){
    document.querySelectorAll('input[name=band]').forEach(cb => cb.checked = saved.bands.includes(cb.value));
    setRadio('show', saved.show); setRadio('count', String(saved.count));
    $('#opt-weak').checked = saved.weak !== false;
  } else applyPreset('all');
  $('#opt-meme').checked = store.get('memeReactions', true) !== false;
  $('#opt-meme').addEventListener('change', e => store.set('memeReactions', e.target.checked));
  function readSettings(){
    const v = n => document.querySelector(`input[name=${n}]:checked`).value;
    return {bands: [...document.querySelectorAll('input[name=band]:checked')].map(c => c.value), show: v('show'), count: Number(v('count')), weak: $('#opt-weak').checked};
  }

  // ---- 測驗 ----
  let S = null, pool = [], cur = null, curMode = 'kanji', answered = false, lastId = null;
  let num = 0, ok = 0, streak = 0, wrongs = [];
  function nextItem(){
    let cands = pool.filter(c => c.id !== lastId);
    if(!cands.length) cands = pool;
    if(S.weak){
      const w = cands.map(c => 1 + weakness(c.id));
      let t = Math.random() * w.reduce((a, b) => a + b, 0);
      for(let i = 0; i < cands.length; i++){ t -= w[i]; if(t <= 0) return cands[i]; }
    }
    return pick(cands);
  }
  function start(customPool){
    S = readSettings();
    pool = customPool || CH.filter(c => S.bands.includes(c.band));
    if(!pool.length){ $('#setup-msg').textContent = '請至少選一個樂團。'; return; }
    $('#setup-msg').textContent = '';
    if(!customPool) store.set('nameSettings', S);
    num = 0; ok = 0; streak = 0; wrongs = []; lastId = null;
    $('#setup').classList.add('hidden'); $('#result').classList.add('hidden'); $('#quiz').classList.remove('hidden');
    $('#q-best').textContent = best;
    $('#q-total').textContent = S.count ? ` / ${S.count}` : '';
    ask();
  }
  function ask(){
    answered = false; cur = nextItem(); lastId = cur.id; num++;
    curMode = S.show === 'mix' ? pick(['kanji','kana']) : S.show;
    $('#q-num').textContent = num; $('#q-ok').textContent = ok; $('#q-streak').textContent = streak;
    $('#q-band').textContent = cur.band;
    const pr = $('#q-prompt'); pr.textContent = curMode === 'kanji' ? cur.kanji : cur.kana; pr.dataset.id = cur.id; pr.dataset.mode = curMode;
    $('#q-feedback').textContent = ''; $('#q-feedback').className = 'feedback'; $('#q-reaction').innerHTML = '';
    $('#q-next').classList.add('hidden');
    const inp = $('#q-input'); inp.value = ''; inp.disabled = false; inp.focus();
  }
  function answer(input){
    if(answered) return; answered = true;
    const good = N.matches(input, cur);
    const id = cur.id;
    stats[id] = stats[id] || {ok:0, ng:0}; stats[id][good ? 'ok' : 'ng']++; store.set('nameStats', stats);
    store.set('nameAnswered', natOr0('nameAnswered') + 1);
    if(good){ ok++; streak++; if(streak > best){ best = streak; store.set('nameBestStreak', best); } }
    else { streak = 0; wrongs.push(cur); }
    $('#q-ok').textContent = ok; $('#q-streak').textContent = streak; $('#q-best').textContent = best;
    const fb = $('#q-feedback'); fb.className = 'feedback ' + (good ? 'ok' : 'ng');
    const info = `${esc(cur.kanji)}（${esc(cur.kana)}）＝ ${esc(N.display(cur))}`;
    fb.innerHTML = good ? `⭕ 正確！${info}` : `❌ 答案是 ${esc(N.display(cur))}　<span class="muted">${esc(cur.kanji)}（${esc(cur.kana)}）；你輸入的是「${esc(input.trim())}」</span>`;
    $('#q-input').disabled = true;
    reaction($('#q-reaction'), good);
    $('#q-next').textContent = (S.count && num >= S.count) ? '看結果 →' : '下一題 →';
    $('#q-next').classList.remove('hidden'); $('#q-next').focus();
    renderWeak(); renderRoster();
  }
  $('#q-form').addEventListener('submit', e => {
    e.preventDefault();
    if(answered){ next(); return; }
    const v = $('#q-input').value;
    if(!v.trim()) return;
    answer(v);
  });
  function next(){ if(S.count && num >= S.count) finish(); else ask(); }
  $('#q-next').addEventListener('click', next);
  $('#q-stop').addEventListener('click', () => { if(!answered && num > 0) num--; finish(); });
  function finish(){
    $('#quiz').classList.add('hidden'); $('#result').classList.remove('hidden');
    const pct = num ? Math.round(ok / num * 100) : 0;
    $('#r-summary').textContent = `答對 ${ok} / ${num}（${pct}%），最高連對紀錄 ${best}`;
    const uniq = [...new Map(wrongs.map(w => [w.id, w])).values()];
    $('#r-wrong').innerHTML = uniq.length ? '<p>答錯的：</p><ul>' + uniq.map(w => `<li>${esc(w.kanji)}（${esc(w.kana)}）＝ <b>${esc(N.display(w))}</b></li>`).join('') + '</ul>' : '<p>全對！🎉</p>';
    $('#r-retry-wrong').disabled = uniq.length === 0;
    $('#r-retry-wrong').onclick = () => start(uniq);
  }
  $('#start').addEventListener('click', () => start());
  $('#r-again').addEventListener('click', () => start());
  $('#r-setup').addEventListener('click', () => { $('#result').classList.add('hidden'); $('#setup').classList.remove('hidden'); });

  // ---- 弱點與角色一覽 ----
  function renderWeak(){
    const weak = Object.entries(stats).filter(([id, v]) => v.ng > 0 && BY_ID.has(id)).sort((a, b) => (b[1].ng*2 - b[1].ok) - (a[1].ng*2 - a[1].ok)).slice(0, 8);
    $('#weak-body').innerHTML = weak.length
      ? weak.map(([id, v]) => { const c = BY_ID.get(id); return `<span class="stat">${esc(c.kanji)} <span class="small muted">${esc(c.kana)}　錯${v.ng}／對${v.ok}</span></span>`; }).join('')
      : '<span class="muted">還沒有（去測驗一下吧）</span>';
  }
  function renderRoster(){
    const tb = $('#names-table tbody'); tb.innerHTML = '';
    BANDS.forEach(b => {
      const head = document.createElement('tr'); head.innerHTML = `<th colspan="3">${esc(b)}</th>`; tb.appendChild(head);
      CH.filter(c => c.band === b).forEach(c => {
        const tr = document.createElement('tr'); tr.dataset.id = c.id; if(weakness(c.id) >= 2) tr.className = 'weak';
        tr.innerHTML = `<td>${esc(c.kanji)}</td><td>${esc(c.kana)}</td><td>${esc(N.display(c))}</td>`; tb.appendChild(tr);
      });
    });
  }
  renderWeak(); renderRoster();
})();
