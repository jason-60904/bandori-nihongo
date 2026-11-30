(function(){
  'use strict';
  const {store, shuffle, pick, esc, reaction, planDay} = BDN;
  const $ = s=>document.querySelector(s);
  const Q = MEME_DATA.quiz;
  let mode, total, order=[], idx=0, ok=0, streak=0, cur=null, answered=false;
  let best = store.get('memeBest', {});
  const today = planDay();
  function showBest(){ const b=Object.entries(best).map(([k,v])=>`${k==='img2ja'?'梗圖→日文':'日文→梗圖'} 最佳 ${v}`).join('、'); $('#m-best').textContent = b; }
  showBest();

  function jaLabel(it){ return it.ja + ($('#m-kana').checked && it.kana ? `（${it.kana}）` : ''); }
  function caption(it){ return `${it.work}${it.ep?` 第${it.ep}集`:''}`; }
  function dayTag(d){ return `<span class="tag ${d<=today?'learned':'future'}">Day ${d}</span>`; }

  function distractors(it, n){
    const pool = shuffle(Q.filter(x=>x!==it && x.group!==it.group && x.ja!==it.ja));
    const out=[]; const groups=new Set([it.group]);
    for(const x of pool){ if(out.length>=n) break; if(!groups.has(x.group)){ groups.add(x.group); out.push(x);} }
    return out;
  }
  function start(){
    mode = document.querySelector('input[name=mode]:checked').value;
    total = Number(document.querySelector('input[name=mcount]:checked').value);
    order = shuffle(Q).slice(0, total); idx=0; ok=0; streak=0;
    $('#m-total').textContent = total;
    $('#m-setup').classList.add('hidden'); $('#m-result').classList.add('hidden'); $('#m-quiz').classList.remove('hidden');
    ask();
  }
  function ask(){
    answered=false; cur = order[idx];
    $('#m-num').textContent = idx+1; $('#m-ok').textContent = ok; $('#m-streak').textContent = streak;
    $('#m-feedback').textContent=''; $('#m-feedback').className='feedback'; $('#m-explain').innerHTML=''; $('#m-reaction').innerHTML='';
    $('#m-next').classList.add('hidden');
    const opts = shuffle([cur, ...distractors(cur, 3)]);
    const box = $('#m-choices'); box.innerHTML='';
    if(mode==='img2ja'){
      $('#m-prompt').innerHTML = `<img src="img/memes/${esc(cur.img)}" alt="${esc(cur.zh)}"><p style="font-size:1.4rem;margin:.3em 0">「${esc(cur.zh)}」</p><p class="small muted">${esc(caption(cur))}</p>`;
      box.className='choices text';
      opts.forEach(o=>{ const b=document.createElement('button'); b.type='button'; b.textContent=jaLabel(o); b.dataset.ok = o===cur?'1':'0'; b.addEventListener('click',()=>answer(o===cur,b)); box.appendChild(b); });
    } else {
      $('#m-prompt').innerHTML = `<p style="font-size:2.2rem;margin:.2em 0;font-family:'Noto Sans JP',sans-serif">${esc(cur.ja)}</p>${cur.kana?`<p class="muted">${esc(cur.kana)}</p>`:''}<p class="small muted">哪一張梗圖的台詞意思一樣？</p>`;
      box.className='choices imgs';
      opts.forEach(o=>{ const b=document.createElement('button'); b.type='button'; b.dataset.ok = o===cur?'1':'0'; b.innerHTML=`<img src="img/memes/${esc(o.img)}" alt="梗圖選項">`; b.addEventListener('click',()=>answer(o===cur,b)); box.appendChild(b); });
    }
  }
  function answer(good, btn){
    if(answered) return; answered=true;
    if(good){ ok++; streak++; } else streak=0;
    $('#m-ok').textContent=ok; $('#m-streak').textContent=streak;
    document.querySelectorAll('#m-choices button').forEach(b=>{ b.disabled=true; if(b.dataset.ok==='1') b.classList.add('ok'); else if(b===btn) b.classList.add('ng'); });
    const fb=$('#m-feedback'); fb.className='feedback '+(good?'ok':'ng'); fb.textContent = good ? '⭕ 正確！' : '❌ 答錯了';
    $('#m-explain').innerHTML = `${dayTag(cur.day)}<b style="font-size:1.2rem">${esc(cur.ja)}</b> ${cur.kana?`<span class="muted">${esc(cur.kana)}</span>`:''} ＝「${esc(cur.zh)}」` + (mode==='ja2img' ? `<br><img src="img/memes/${esc(cur.img)}" alt="${esc(cur.zh)}" style="max-width:320px;width:100%;border-radius:10px;margin-top:6px">` : '');
    reaction($('#m-reaction'), good);
    const st = store.get('memeStats', {}); st[cur.ja] = st[cur.ja]||{ok:0,ng:0}; st[cur.ja][good?'ok':'ng']++; store.set('memeStats', st);
    $('#m-next').textContent = idx+1>=total ? '看結果 →' : '下一題 →';
    $('#m-next').classList.remove('hidden'); $('#m-next').focus();
  }
  function next(){ idx++; if(idx>=total) finish(); else ask(); }
  function finish(){
    const n = answered ? idx + (idx<total?1:0) : idx;
    $('#m-quiz').classList.add('hidden'); $('#m-result').classList.remove('hidden');
    $('#m-summary').textContent = `答對 ${ok} / ${Math.min(n,total)}`;
    if(!best[mode] || ok>best[mode]){ best[mode]=ok; store.set('memeBest', best); }
    showBest();
    reaction($('#m-react-final'), ok >= Math.ceil(Math.min(n,total)*0.7));
    $('#m-setup').classList.remove('hidden');
  }
  $('#m-start').addEventListener('click', start);
  $('#m-again').addEventListener('click', start);
  $('#m-next').addEventListener('click', next);
  $('#m-stop').addEventListener('click', ()=>{ finish(); });

  $('#m-count').textContent = Q.length;
  $('#m-list').innerHTML = Q.slice().sort((a,b)=>a.day-b.day).map(it=>`<div class="card small"><img src="img/memes/${esc(it.img)}" alt="${esc(it.zh)}" loading="lazy" style="width:100%;border-radius:8px"><div>「${esc(it.zh)}」</div><div style="font-size:1.1rem"><b>${esc(it.ja)}</b> ${it.kana?`<span class="muted">${esc(it.kana)}</span>`:''}</div><div>${dayTag(it.day)}<span class="muted">${esc(caption(it))}</span></div></div>`).join('');
})();
