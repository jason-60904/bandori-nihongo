(function(){
  'use strict';
  const {store, esc, planDay, isPlanDayManual} = BDN;
  const d = planDay();
  const t = document.getElementById('today-text'), links = document.getElementById('today-links');
  const KANA_PLAN = {1:'平假名 あ行～な行', 2:'平假名 は行～ん＋濁音・半濁音', 3:'拗音・促音・長音＋片假名 ア～ノ', 4:'片假名 ハ～ン＋外來語特殊音'};
  if(d < 1){ t.textContent = '30 天課表從 2026-11-29 開始。先逛逛五十音表吧！'; }
  else if(d > 30){ t.textContent = `課表已經走完（今天是第 ${d} 天）。用歌詞和梗圖複習吧！`; }
  else {
    let html = `今天是 30 天課表的 <b>第 ${d} 天</b>。`;
    if(d<=4){ html += `今天的假名：${esc(KANA_PLAN[d])}。建議到假名測驗按「課表 Day ${Math.min(d,3)}」預設練一輪。`; }
    else html += '假名複習一輪，再看看下面已經教到的歌詞文法。';
    html += isPlanDayManual() ? ' <span class="small muted" id="pd-mode">（手動設定，<a href="settings.html">到設定修改</a>）</span>' : ' <span class="small muted" id="pd-mode">（依日期自動計算，<a href="settings.html">可手動調整</a>）</span>';
    t.innerHTML = html;
    links.innerHTML = '<a class="btn" href="kana.html">🔤 假名測驗</a>';
    const ready = SONGS.filter(s=>s.points.some(p=>p.day!==null && p.day<=d));
    if(ready.length) links.innerHTML += ready.slice(0,8).map(s=>`<a class="btn" href="songs.html#song-${esc(s.id)}">♪ ${esc(s.title)}</a>`).join('') + (ready.length>8 ? `<a class="btn" href="songs.html">♪ 其他 ${ready.length-8} 首…</a>` : '');
    else links.innerHTML += '<span class="small muted">歌詞文法從 Day 5（です・の）開始陸續解鎖；現在可以先去梗圖頁看看。</span>';
    links.innerHTML += '<a class="btn" href="memes.html">🖼️ 梗圖日文</a>';
  }

  function weakNames(){
    const st = store.get('nameStats', {}); const byId = new Map((window.CHARACTERS||[]).map(c=>[c.id,c]));
    const w = (st && typeof st==='object' && !Array.isArray(st)) ? Object.entries(st).filter(([k,v])=>byId.has(k) && v && v.ng>0).sort((a,b)=>(b[1].ng*2-b[1].ok)-(a[1].ng*2-a[1].ok)).slice(0,6) : [];
    return w.length ? w.map(([k,v])=>`<span class="stat" style="font-size:1.1rem">${esc(byId.get(k).kanji)} <span class="small muted">錯${v.ng}</span></span>`).join('') : '<span class="muted">還沒有（去<a href="names.html">角色名練習</a>試試）</span>';
  }
  function renderProgress(){
    const stats = store.get('kanaStats', {});
    const weak = Object.entries(stats).filter(([k,v])=>v.ng>0).sort((a,b)=>(b[1].ng*2-b[1].ok)-(a[1].ng*2-a[1].ok)).slice(0,8);
    const done = store.get('songsDone', {});
    const mb = store.get('memeBest', {});
    const songsDone = SONGS.filter(s=>done[s.id]).length;
    document.getElementById('progress-body').innerHTML = `
      <span class="stat">假名作答 <b>${store.get('kanaAnswered',0)}</b> 題</span>
      <span class="stat">假名最高連對 <b>${store.get('kanaBestStreak',0)}</b></span>
      <span class="stat">歌詞課完成 <b>${songsDone}</b> / ${SONGS.length}</span>
      <span class="stat">角色名作答 <b>${store.get('nameAnswered',0)}</b> 題</span>
      <span class="stat">梗圖最佳 <b>${Math.max(0, ...Object.values(mb))}</b></span>
      <p>弱點假名：${weak.length ? weak.map(([k,v])=>`<span class="stat" style="font-size:1.2rem">${esc(k)} <span class="small muted">錯${v.ng}</span></span>`).join('') : '<span class="muted">還沒有（去測驗一下吧）</span>'}</p>
      <p>弱點角色：${weakNames()}</p>`;
  }
  renderProgress();
  const mm = document.getElementById('opt-meme-home');
  mm.checked = store.get('memeReactions', true) !== false;
  mm.addEventListener('change', ()=>store.set('memeReactions', mm.checked));
  document.getElementById('reset').addEventListener('click', ()=>{ if(confirm('確定清除這個瀏覽器裡的所有進度？')){ store.clearAll(); renderProgress(); mm.checked=true; } });
})();
