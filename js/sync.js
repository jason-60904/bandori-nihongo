/* 跨裝置同步碼：把 localStorage 進度打包成一段文字（版本化 JSON → deflate 壓縮 → base64url） */
(function(){
  'use strict';
  const {store} = BDN;
  const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  const isNat = v => Number.isInteger(v) && v >= 0;
  // 會被同步的鍵與驗證規則
  const KEYS = {
    planDayOverride: v => Number.isInteger(v) && v >= 1 && v <= BDN.PLAN_LEN,
    kanaSettings:    v => isObj(v) && Array.isArray(v.rows),
    kanaStats:       v => isObj(v) && Object.values(v).every(x => isObj(x) && isNat(x.ok) && isNat(x.ng)),
    kanaBestStreak:  isNat,
    kanaAnswered:    isNat,
    kanaHistory:     v => Array.isArray(v) && v.length <= 500,
    songsDone:       v => isObj(v) && Object.values(v).every(x => x === true),
    memeBest:        v => isObj(v) && Object.values(v).every(isNat),
    memeStats:       v => isObj(v) && Object.values(v).every(x => isObj(x) && isNat(x.ok) && isNat(x.ng)),
    memeReactions:   v => typeof v === 'boolean',
    nameSettings:    v => isObj(v) && Array.isArray(v.bands) && v.bands.every(b => typeof b === 'string'),
    nameStats:       v => isObj(v) && Object.values(v).every(x => isObj(x) && isNat(x.ok) && isNat(x.ng)),
    nameBestStreak:  isNat,
    nameAnswered:    isNat
  };
  const PREFIX = 'BDN1';
  const canZip = typeof CompressionStream === 'function' && typeof DecompressionStream === 'function';

  function b64url(bytes){
    let s = ''; for(let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  }
  function unb64url(str){
    const s = str.replace(/-/g,'+').replace(/_/g,'/'); const pad = s.length % 4 ? '='.repeat(4 - s.length % 4) : '';
    const bin = atob(s + pad); const out = new Uint8Array(bin.length);
    for(let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  async function pipe(bytes, stream){ return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer()); }

  function collect(){
    const d = {};
    for(const k of Object.keys(KEYS)){ const v = store.get(k, undefined); if(v !== undefined && KEYS[k](v)) d[k] = v; }
    return d;
  }
  async function exportCode(){
    const json = JSON.stringify({v:1, t:Date.now(), d:collect()});
    const raw = new TextEncoder().encode(json);
    if(canZip) return `${PREFIX}z.${b64url(await pipe(raw, new CompressionStream('deflate-raw')))}`;
    return `${PREFIX}j.${b64url(raw)}`;
  }
  // 解析同步碼；失敗時丟出中文錯誤訊息
  async function parseCode(code){
    code = String(code || '').replace(/\s+/g, '');
    if(!code) throw new Error('請先貼上同步碼。');
    const m = /^BDN(\d+)([zj])\.([A-Za-z0-9_-]+)$/.exec(code);
    if(!m) throw new Error('這不是本站的同步碼（應以 BDN1 開頭）。請確認整段都有複製到。');
    if(m[1] !== '1') throw new Error(`同步碼版本 ${m[1]} 不支援，請更新網頁後再試。`);
    let bytes;
    try{ bytes = unb64url(m[3]); }catch(e){ throw new Error('同步碼內容損毀（編碼錯誤），可能沒有複製完整。'); }
    if(m[2] === 'z'){
      if(!canZip) throw new Error('這個瀏覽器不支援解壓縮，請改用新版 Chrome／Edge／Safari／Firefox。');
      try{ bytes = await pipe(bytes, new DecompressionStream('deflate-raw')); }catch(e){ throw new Error('同步碼內容損毀（解壓縮失敗），可能沒有複製完整。'); }
    }
    let obj;
    try{ obj = JSON.parse(new TextDecoder().decode(bytes)); }catch(e){ throw new Error('同步碼內容損毀（資料格式錯誤）。'); }
    if(!isObj(obj) || obj.v !== 1 || !isObj(obj.d)) throw new Error('同步碼格式不正確。');
    const data = {}, skipped = [];
    for(const [k, v] of Object.entries(obj.d)){
      // 只認自己的鍵：避免 __proto__／constructor／toString 這類繼承來的名稱被當成合法鍵
      if(Object.prototype.hasOwnProperty.call(KEYS, k) && KEYS[k](v)) data[k] = v; else skipped.push(k);
    }
    const time = Number.isFinite(obj.t) ? new Date(obj.t) : null;
    return {data, skipped, time: time && !isNaN(time) ? time : null};
  }
  function summarize(d){
    const lines = [];
    lines.push(d.planDayOverride ? `課表日：手動設定為第 ${d.planDayOverride} 天` : '課表日：自動（依日期）');
    const ks = d.kanaStats || {};
    const weak = Object.entries(ks).filter(([k,v]) => v.ng > 0).map(([k]) => k);
    lines.push(`假名：作答 ${d.kanaAnswered || 0} 題、最高連對 ${d.kanaBestStreak || 0}、記錄 ${Object.keys(ks).length} 個假名（弱點 ${weak.length} 個${weak.length ? '：' + weak.slice(0, 10).join(' ') + (weak.length > 10 ? '…' : '') : ''}）`);
    const ns = d.nameStats || {};
    const nweak = Object.entries(ns).filter(([k,v]) => v.ng > 0).length;
    lines.push(`角色名：作答 ${d.nameAnswered || 0} 題、最高連對 ${d.nameBestStreak || 0}、記錄 ${Object.keys(ns).length} 位角色（弱點 ${nweak} 位）`);
    lines.push(`歌詞課完成：${Object.keys(d.songsDone || {}).length} 首`);
    const mb = d.memeBest || {};
    lines.push(`梗圖最佳：${Object.keys(mb).length ? Object.entries(mb).map(([k,v]) => `${k === 'img2ja' ? '梗圖→日文' : '日文→梗圖'} ${v}`).join('、') : '無'}`);
    lines.push(`設定：${d.kanaSettings ? '有假名測驗設定' : '無假名測驗設定'}、答題梗圖 ${d.memeReactions === false ? '關' : '開'}`);
    return lines;
  }
  // 覆蓋匯入：清掉本機進度後寫入同步碼內容
  function applyData(d){
    store.clearAll();
    for(const [k, v] of Object.entries(d)) store.set(k, v);
  }
  window.BDNSync = {KEYS, canZip, collect, exportCode, parseCode, summarize, applyData};
})();
