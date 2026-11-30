(function(){
  'use strict';
  const {store, shuffle, esc, reaction, planDay, isPlanDayManual} = BDN;
  const today = planDay();
  const done = store.get('songsDone', {});
  const list = document.getElementById('song-list');
  document.getElementById('today-note').innerHTML = (today>=1 ? `目前是課表第 ${today} 天` : '課表尚未開始') + `（${isPlanDayManual()?'手動設定':'依日期'}，<a href="settings.html">修改</a>）。`;

  function dayTag(d){
    if(d===null || d===undefined) return '<span class="tag">補充</span>';
    return `<span class="tag ${d<=today?'learned':'future'}">Day ${d}</span>`;
  }
  function render(){
    const band = document.querySelector('input[name=band]:checked').value;
    list.innerHTML='';
    SONGS.filter(s=>band==='all'||s.band===band).forEach(s=>{
      const el = document.createElement('section');
      el.className = `panel song band-${s.cls}`; el.id = 'song-'+s.id;
      const opts = shuffle(s.quiz.opts.map((o,i)=>({o, ok:i===s.quiz.a})));
      el.innerHTML = `
        <div class="row" style="justify-content:space-between">
          <h2 style="margin:0">${esc(s.title)} <span class="small muted">${esc(s.yomi)}</span></h2>
          <span class="small">${esc(s.band)} ${done[s.id]?'<span class="done-badge">✔ 已完成</span>':''}</span>
        </div>
        ${s.lines.map(l=>`<blockquote class="lyric">${esc(l.ja)}<span class="yomi">${esc(l.yomi)}</span><span class="zh">${esc(l.zh)}</span></blockquote>`).join('')}
        <h3 class="small muted">文法重點</h3>
        <ul class="points">${s.points.map(p=>`<li>${dayTag(p.day)}<b>${esc(p.t)}</b>：${esc(p.d)}</li>`).join('')}</ul>
        <h3 class="small muted">單字</h3>
        <p>${s.vocab.map(v=>`<span class="stat"><b>${esc(v[0])}</b> ${v[1]!==v[0]?`<span class="muted">${esc(v[1])}</span> `:''}${esc(v[2])}</span>`).join(' ')}</p>
        <div class="song-quiz">
          <h3 class="small muted">小測驗</h3>
          <p style="font-size:1.2rem">${esc(s.quiz.q)}</p>
          <div class="choices text">${opts.map(x=>`<button type="button" data-ok="${x.ok?1:0}">${esc(x.o)}</button>`).join('')}</div>
          <div class="feedback"></div>
          <div class="react"></div>
        </div>
        <p class="small">${s.links.map(l=>`🎵 <a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join('　')}　📄 <a href="${esc(s.lyricUrl)}" target="_blank" rel="noopener">完整歌詞（歌ネット）</a></p>`;
      el.querySelectorAll('.choices button').forEach(b=>b.addEventListener('click',()=>{
        const ok = b.dataset.ok==='1';
        el.querySelectorAll('.choices button').forEach(x=>{ x.disabled=true; if(x.dataset.ok==='1') x.classList.add('ok'); else if(x===b) x.classList.add('ng'); });
        const fb = el.querySelector('.feedback'); fb.className='feedback '+(ok?'ok':'ng');
        fb.textContent = (ok?'⭕ 正確！':'❌ 再想想。') + s.quiz.ex;
        reaction(el.querySelector('.react'), ok);
        if(ok){ done[s.id]=true; store.set('songsDone', done); updateProgress(); }
        if(!ok){
          const retry = document.createElement('button'); retry.textContent='再試一次'; retry.className='retry';
          retry.addEventListener('click', ()=>{
            el.querySelectorAll('.choices button').forEach(x=>{ x.disabled=false; x.classList.remove('ok','ng'); });
            fb.textContent=''; fb.className='feedback'; el.querySelector('.react').innerHTML='';
          });
          fb.appendChild(document.createElement('br')); fb.appendChild(retry);
        }
      }));
      list.appendChild(el);
    });
  }
  function updateProgress(){ document.getElementById('song-progress').textContent = `已完成 ${Object.keys(done).filter(k=>SONGS.some(s=>s.id===k)).length} / ${SONGS.length} 首`; }
  document.querySelectorAll('input[name=band]').forEach(r=>r.addEventListener('change', render));
  render(); updateProgress();
  if(location.hash){ const t=document.querySelector(location.hash); if(t) t.scrollIntoView(); }
})();
