(function(){
  'use strict';
  const {store, shuffle, pick, esc, romajiMatches, reaction, planDay, isPlanDayManual} = BDN;
  const $ = s => document.querySelector(s);
  const ROWS = window.KANA_ROWS;

  // ---- 設定 UI ----
  const groups = {basic:'#rows-basic', dakuten:'#rows-dakuten', yoon:'#rows-yoon'};
  const saved = store.get('kanaSettings', null);
  ROWS.forEach(r=>{
    const lab = document.createElement('label');
    lab.innerHTML = `<input type="checkbox" name="row" value="${r.id}"> ${esc(r.label)}`;
    $(groups[r.group]).appendChild(lab);
  });
  const PRESETS = {
    day1: r => ['a','ka','sa','ta','na'].includes(r.id),
    day2: r => r.day===2,
    day3: r => r.group==='yoon',
    basic: r => r.group==='basic',
    all: () => true, none: () => false
  };
  function applyPreset(name){ document.querySelectorAll('input[name=row]').forEach(cb=>{ const r=ROWS.find(x=>x.id===cb.value); cb.checked = PRESETS[name](r); }); }
  document.querySelectorAll('[data-preset]').forEach(b=>b.addEventListener('click',()=>applyPreset(b.dataset.preset)));

  (function planHint(){
    const d = planDay();
    const sug = d<=1 ? '課表 Day 1（あ〜な）' : d===2 ? 'Day 2（は〜ん＋濁音）' : d===3 ? 'Day 3（拗音）＋片假名' : '全選（平假名＋片假名混合）';
    $('#plan-hint').innerHTML = `📅 課表第 ${d} 天（${isPlanDayManual()?'手動設定':'依日期'}，<a href="settings.html">修改</a>）→ 建議練：${esc(sug)}`;
  })();
  function setRadio(name, val){ const el=document.querySelector(`input[name=${name}][value="${val}"]`); if(el) el.checked=true; }
  if(saved){
    document.querySelectorAll('input[name=row]').forEach(cb=>cb.checked = saved.rows.includes(cb.value));
    setRadio('script', saved.script); setRadio('answer', saved.answer); setRadio('dir', saved.dir); setRadio('count', String(saved.count));
    $('#opt-weak').checked = saved.weak !== false;
  } else {
    // 依課表日預設：Day1 → あ〜な；Day2 → 加 は〜ん＋濁音；Day3+ → 全部
    const d = planDay();
    applyPreset(d<=1 ? 'day1' : 'none');
    if(d===2){ document.querySelectorAll('input[name=row]').forEach(cb=>{ const r=ROWS.find(x=>x.id===cb.value); cb.checked = r.day<=2; }); }
    if(d>=3) applyPreset('all');
  }
  $('#opt-meme').checked = store.get('memeReactions', true) !== false;
  $('#opt-meme').addEventListener('change', e=>store.set('memeReactions', e.target.checked));

  function readSettings(){
    const v = n => document.querySelector(`input[name=${n}]:checked`).value;
    return {
      rows: [...document.querySelectorAll('input[name=row]:checked')].map(c=>c.value),
      script: v('script'), answer: v('answer'), dir: v('dir'), count: Number(v('count')),
      weak: $('#opt-weak').checked
    };
  }
  function updateDirNote(){
    const s = readSettings();
    $('#dir-note').textContent = (s.dir==='recall' && s.answer==='type') ? '回想＋打字：請用日文輸入法打出假名（例如打 ka 轉成 か）。' : '';
  }
  document.querySelectorAll('input[name=dir],input[name=answer]').forEach(el=>el.addEventListener('change', updateDirNote));

  // ---- 題庫 ----
  function buildPool(s){
    const pool=[];
    ROWS.filter(r=>s.rows.includes(r.id)).forEach(r=>r.cells.forEach(c=>{
      if(!c) return;
      const item = {hira:c[0], kata:c[1], romaji:c[2], alt:c[3]||[], row:r.id};
      if(s.script==='hira' || s.script==='mix') pool.push(Object.assign({kana:c[0], script:'hira'}, item));
      if(s.script==='kata' || s.script==='mix') pool.push(Object.assign({kana:c[1], script:'kata'}, item));
    }));
    return pool;
  }
  const stats = store.get('kanaStats', {});   // { 'あ': {ok:n, ng:n} }
  function weakness(k){ const st=stats[k]; if(!st) return 0; return Math.max(0, st.ng*2 - st.ok); }

  // ---- 測驗狀態 ----
  let S=null, pool=[], cur=null, answered=false, lastKana=null;
  let num=0, ok=0, streak=0, best=store.get('kanaBestStreak',0), wrongs=[];

  function nextItem(){
    let cands = pool.filter(p=>p.kana!==lastKana);
    if(!cands.length) cands = pool;
    if(S.weak){ // 加權抽題
      const w = cands.map(p=>1+weakness(p.kana));
      let t = Math.random()*w.reduce((a,b)=>a+b,0);
      for(let i=0;i<cands.length;i++){ t-=w[i]; if(t<=0) return cands[i]; }
    }
    return pick(cands);
  }
  function start(customPool){
    S = readSettings();
    pool = customPool || buildPool(S);
    if(pool.length < 4){ $('#setup-msg').textContent = '請至少選一行（四選一需要 4 個以上的假名）。'; return; }
    $('#setup-msg').textContent = '';
    if(!customPool) store.set('kanaSettings', S);
    num=0; ok=0; streak=0; wrongs=[]; lastKana=null;
    $('#setup').classList.add('hidden'); $('#result').classList.add('hidden'); $('#quiz').classList.remove('hidden');
    $('#q-best').textContent = best;
    $('#q-total').textContent = S.count ? ` / ${S.count}` : '';
    ask();
  }
  function promptText(it){
    if(S.dir==='rec') return it.kana;
    return it.romaji + (S.script==='mix' ? (it.script==='hira'?'（平）':'（片）') : '');
  }
  function ask(){
    answered=false; cur = nextItem(); lastKana = cur.kana; num++;
    $('#q-num').textContent = num; $('#q-ok').textContent = ok; $('#q-streak').textContent = streak;
    const pr = $('#q-prompt'); pr.textContent = promptText(cur); pr.classList.toggle('romaji', S.dir==='recall');
    $('#q-feedback').textContent=''; $('#q-feedback').className='feedback'; $('#q-reaction').innerHTML='';
    $('#q-next').classList.add('hidden');
    const box = $('#q-choices'); box.innerHTML='';
    if(S.answer==='mc'){
      $('#q-form').classList.add('hidden'); box.classList.remove('hidden');
      const label = it => S.dir==='rec' ? it.romaji : it.kana;
      const others = shuffle(pool.filter(p=>label(p)!==label(cur) && (S.dir==='rec' || (p.script===cur.script && p.romaji!==cur.romaji))));
      const opts=[cur]; const seen=new Set([label(cur)]);
      for(const o of others){ if(opts.length>=4) break; if(!seen.has(label(o))){ seen.add(label(o)); opts.push(o);} }
      shuffle(opts).forEach(o=>{
        const b=document.createElement('button'); b.type='button'; b.textContent=label(o); b.dataset.correct = (o===cur)?'1':'0';
        b.addEventListener('click',()=>answer(label(o)===label(cur), b));
        box.appendChild(b);
      });
    } else {
      box.classList.add('hidden'); $('#q-form').classList.remove('hidden');
      const inp=$('#q-input'); inp.value=''; inp.disabled=false; inp.placeholder = S.dir==='rec' ? '輸入羅馬字，Enter 送出' : '輸入假名，Enter 送出'; inp.focus();
    }
  }
  function checkTyped(v){
    v = v.trim();
    if(!v) return null;
    if(S.dir==='rec') return romajiMatches(v, cur.hira) || cur.alt.includes(v.toLowerCase()) || v.toLowerCase()===cur.romaji;
    return v === cur.kana;
  }
  function answer(correct, btn){
    if(answered) return; answered=true;
    const k = cur.kana;
    stats[k] = stats[k] || {ok:0, ng:0}; stats[k][correct?'ok':'ng']++; store.set('kanaStats', stats);
    store.set('kanaAnswered', store.get('kanaAnswered',0)+1);
    if(correct){ ok++; streak++; if(streak>best){ best=streak; store.set('kanaBestStreak',best);} }
    else { streak=0; wrongs.push(cur); }
    $('#q-ok').textContent=ok; $('#q-streak').textContent=streak; $('#q-best').textContent=best;
    const fb=$('#q-feedback');
    fb.className = 'feedback ' + (correct?'ok':'ng');
    fb.textContent = (correct ? '⭕ 正確！' : '❌ 答案是 ') + (correct ? '' : '') + `${cur.kana} = ${cur.romaji}`;
    if(S.answer==='mc') document.querySelectorAll('#q-choices button').forEach(b=>{ b.disabled=true; if(b.dataset.correct==='1') b.classList.add('ok'); else if(b===btn) b.classList.add('ng'); });
    else $('#q-input').disabled=true;
    reaction($('#q-reaction'), correct);
    if(S.count && num>=S.count){ $('#q-next').textContent='看結果 →'; } else { $('#q-next').textContent='下一題 →'; }
    $('#q-next').classList.remove('hidden'); $('#q-next').focus();
    renderChart();
  }
  $('#q-form').addEventListener('submit', e=>{ e.preventDefault(); if(answered){ next(); return; } const r=checkTyped($('#q-input').value); if(r===null) return; answer(r); });
  function next(){ if(S.count && num>=S.count) finish(); else ask(); }
  $('#q-next').addEventListener('click', next);
  $('#q-stop').addEventListener('click', ()=>{ if(!answered && num>0) num--; finish(); });
  function finish(){
    $('#quiz').classList.add('hidden'); $('#result').classList.remove('hidden');
    const pct = num ? Math.round(ok/num*100) : 0;
    $('#r-summary').textContent = `答對 ${ok} / ${num}（${pct}%），最高連對紀錄 ${best}`;
    const uniq=[...new Map(wrongs.map(w=>[w.kana,w])).values()];
    $('#r-wrong').innerHTML = uniq.length ? '<p>答錯的：</p><p style="font-size:1.6rem">' + uniq.map(w=>`${esc(w.kana)}<span class="small muted">(${esc(w.romaji)})</span>`).join('　') + '</p>' : '<p>全對！🎉</p>';
    $('#r-retry-wrong').disabled = uniq.length===0;
    $('#r-retry-wrong').onclick = ()=>{ const p=uniq.slice(); while(p.length<4){ const extra=pick(buildPool(S)); if(!p.some(x=>x.kana===extra.kana)) p.push(extra);} start(p); };
    const hist = store.get('kanaHistory', []); hist.push({t:Date.now(), ok, n:num}); store.set('kanaHistory', hist.slice(-50));
  }
  $('#start').addEventListener('click', ()=>start());
  $('#r-again').addEventListener('click', ()=>start());
  $('#r-setup').addEventListener('click', ()=>{ $('#result').classList.add('hidden'); $('#setup').classList.remove('hidden'); });
  updateDirNote();

  // ---- 五十音表 ----
  const VOW = ['a','i','u','e','o'];
  function renderChart(){
    const sc = document.querySelector('input[name=chart-script]:checked').value;
    const idx = sc==='hira'?0:1;
    ['basic','dakuten','yoon'].forEach(g=>{
      const rows = ROWS.filter(r=>r.group===g);
      const width = g==='yoon'?3:5;
      let h = '<tr><th></th>' + (g==='yoon'?['ya','yu','yo']:VOW).map(v=>`<th>${v}</th>`).join('') + '</tr>';
      rows.forEach(r=>{
        h += `<tr><th>${esc(r.label)}</th>`;
        for(let i=0;i<width;i++){
          const c=r.cells[i];
          if(!c){ h+='<td class="empty"></td>'; continue; }
          const k=c[idx]; const weak = weakness(k)>=2 ? ' weak' : '';
          h += `<td class="cell${weak}" data-k="${esc(k)}" data-r="${esc(c[2])}"><span class="k">${esc(k)}</span><span class="r">${esc(c[2])}</span></td>`;
        }
        h += '</tr>';
      });
      $('#chart-'+g).innerHTML = h;
    });
  }
  document.querySelectorAll('input[name=chart-script]').forEach(el=>el.addEventListener('change', renderChart));
  document.getElementById('chart').addEventListener('click', e=>{
    const td = e.target.closest('td.cell'); if(!td) return;
    $('#chart-zoom').classList.remove('hidden'); $('#zoom-k').textContent = td.dataset.k;
    const st = stats[td.dataset.k];
    $('#zoom-r').textContent = td.dataset.r + (st ? `（答對 ${st.ok}／答錯 ${st.ng}）` : '');
  });
  renderChart();

  // ---- 角色名字拼讀 ----
  let curName=null, nOk=0, nTotal=0, nAnswered=false;
  function nextName(){
    const list = BAND_NAMES.filter(n=>n!==curName);
    curName = pick(list); nAnswered=false;
    $('#n-band').textContent = curName.band; $('#n-kana').textContent = curName.kana;
    $('#n-input').value=''; $('#n-feedback').textContent=''; $('#n-feedback').className='feedback';
  }
  $('#n-form').addEventListener('submit', e=>{
    e.preventDefault();
    if(nAnswered){ nextName(); return; }
    const v=$('#n-input').value.trim(); if(!v) return;
    nAnswered=true; nTotal++;
    const good = romajiMatches(v, curName.kana);
    if(good) nOk++;
    const fb=$('#n-feedback'); fb.className='feedback '+(good?'ok':'ng');
    fb.innerHTML = (good?'⭕ 正確！':'❌ 正確拼法：'+esc(curName.romaji)) + `　<span class="muted">${esc(curName.name)}（${esc(curName.band)}）</span>`;
    $('#n-ok').textContent=nOk; $('#n-total').textContent=nTotal;
  });
  $('#n-next').addEventListener('click', nextName);
  nextName();
})();
