(function(){
  'use strict';
  const {planDay, autoPlanDay, isPlanDayManual, setPlanDay, esc} = BDN;
  const $ = s => document.querySelector(s);

  // ---- 課表日 ----
  function renderPD(){
    const d = planDay(), auto = autoPlanDay();
    $('#pd-status').innerHTML = isPlanDayManual()
      ? `目前：<b>第 ${d} 天</b>（手動設定；依日期應為第 ${auto} 天）`
      : `目前：<b>第 ${d} 天</b>（自動，依日期）`;
    $('#pd-input').value = Math.min(Math.max(d, 1), BDN.PLAN_LEN);
  }
  $('#pd-set').addEventListener('click', ()=>{
    const ok = setPlanDay(Number($('#pd-input').value));
    const m = $('#pd-msg');
    if(ok){ m.className='feedback ok'; m.textContent=`已設定為第 ${planDay()} 天。`; }
    else { m.className='feedback ng'; m.textContent=`請輸入 1～${BDN.PLAN_LEN} 的整數。`; }
    renderPD();
  });
  $('#pd-auto').addEventListener('click', ()=>{ setPlanDay(null); $('#pd-msg').className='feedback ok'; $('#pd-msg').textContent='已回到自動（依日期）。'; renderPD(); });
  renderPD();

  // ---- 匯出 ----
  $('#sync-export').addEventListener('click', async ()=>{
    const code = await BDNSync.exportCode();
    $('#sync-code').value = code; $('#sync-copy').disabled = false;
    $('#sync-export-msg').textContent = `共 ${code.length} 字元${BDNSync.canZip ? '（已壓縮）' : ''}`;
    const box = $('#sync-qr'); box.innerHTML = '';
    if(typeof qrcode === 'function'){
      try{
        const qr = qrcode(0, 'L'); qr.addData(code); qr.make();
        box.innerHTML = `<p class="small muted">也可以用另一台裝置的相機掃描（掃到的文字貼到匯入欄）：</p><div style="background:#fff;display:inline-block;padding:8px;border-radius:8px">${qr.createImgTag(3, 8)}</div>`;
      }catch(e){ box.innerHTML = '<p class="small muted">進度太多，無法產生 QR code，請用「複製」。</p>'; }
    }
  });
  $('#sync-copy').addEventListener('click', async ()=>{
    const ta = $('#sync-code');
    try{ await navigator.clipboard.writeText(ta.value); $('#sync-export-msg').textContent = '已複製到剪貼簿 ✔'; }
    catch(e){ ta.select(); document.execCommand && document.execCommand('copy'); $('#sync-export-msg').textContent = '已選取，請按 Ctrl+C／長按複製。'; }
  });

  // ---- 匯入 ----
  let pending = null;
  function resetImport(){ pending=null; $('#sync-preview').classList.add('hidden'); $('#sync-error').textContent=''; }
  $('#sync-input').addEventListener('input', ()=>{ resetImport(); $('#sync-done').textContent=''; });
  $('#sync-check').addEventListener('click', async ()=>{
    resetImport(); $('#sync-done').textContent='';
    try{
      const r = await BDNSync.parseCode($('#sync-input').value);
      pending = r.data;
      const lines = BDNSync.summarize(r.data);
      if(r.time) lines.unshift(`產生時間：${r.time.toLocaleString('zh-TW')}`);
      if(r.skipped.length) lines.push(`（略過無法辨識的項目：${r.skipped.join('、')}）`);
      $('#sync-preview-list').innerHTML = lines.map(l=>`<li>${esc(l)}</li>`).join('');
      $('#sync-preview').classList.remove('hidden');
    }catch(e){ $('#sync-error').textContent = '❌ ' + e.message; }
  });
  $('#sync-cancel').addEventListener('click', resetImport);
  $('#sync-confirm').addEventListener('click', ()=>{
    if(!pending) return;
    BDNSync.applyData(pending); resetImport();
    $('#sync-done').textContent = '✔ 匯入完成！進度已還原。'; renderPD();
  });
})();
