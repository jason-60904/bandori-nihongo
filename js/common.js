/* 共用工具：課表日、localStorage、洗牌、羅馬字⇄假名、梗圖反應 */
(function(){
  'use strict';
  const PLAN_START = new Date(2026, 10, 29); // 2026-11-29 = Day 1（本機時間）
  const NS = 'bdn:';

  // 依日期自動計算的課表日
  function autoPlanDay(now){
    now = now || new Date();
    const d0 = new Date(PLAN_START.getFullYear(), PLAN_START.getMonth(), PLAN_START.getDate());
    const d1 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.floor((d1 - d0) / 86400000) + 1;
  }
  const PLAN_LEN = 30;
  function planDayOverride(){
    const v = store.get('planDayOverride', null);
    return (Number.isInteger(v) && v >= 1 && v <= PLAN_LEN) ? v : null;
  }
  // 目前課表日：有手動設定就用手動，否則依日期
  function planDay(now){ const o = planDayOverride(); return o !== null ? o : autoPlanDay(now); }
  function isPlanDayManual(){ return planDayOverride() !== null; }
  function setPlanDay(n){
    if(n === null || n === undefined){ try{ localStorage.removeItem(NS+'planDayOverride'); }catch(e){} return true; }
    n = Number(n);
    if(!Number.isInteger(n) || n < 1 || n > PLAN_LEN) return false;
    store.set('planDayOverride', n); return true;
  }
  const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  const isNat = v => Number.isInteger(v) && v >= 0;
  const VALID = {
    kanaSettings:   v => isObj(v) && Array.isArray(v.rows) && v.rows.every(r => typeof r === 'string'),
    kanaStats:      v => isObj(v) && Object.values(v).every(x => isObj(x) && isNat(x.ok) && isNat(x.ng)),
    kanaBestStreak: isNat,
    kanaAnswered:   isNat,
    kanaHistory:    v => Array.isArray(v),
    songsDone:      v => isObj(v),
    memeBest:       v => isObj(v) && Object.values(v).every(isNat),
    memeStats:      v => isObj(v) && Object.values(v).every(x => isObj(x) && isNat(x.ok) && isNat(x.ng)),
    memeReactions:  v => typeof v === 'boolean'
  };
  const store = {
    // 讀出的值若不符合 VALID 裡該鍵的格式（被手動改壞、舊版殘留），一律退回預設值，避免頁面因型別錯誤而當掉
    get(k, def){ try{ const v = localStorage.getItem(NS+k); if(v === null) return def; const x = JSON.parse(v); return (!VALID[k] || VALID[k](x)) ? x : def; }catch(e){ return def; } },
    set(k, v){ try{ localStorage.setItem(NS+k, JSON.stringify(v)); }catch(e){} },
    clearAll(){ try{ Object.keys(localStorage).filter(k=>k.startsWith(NS)).forEach(k=>localStorage.removeItem(k)); }catch(e){} }
  };
  function shuffle(a){ a = a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
  function pick(a){ return a[Math.floor(Math.random()*a.length)]; }
  function esc(s){ return String(s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

  // ---- 片假名→平假名、長音符號展開 ----
  function toHira(s){ return s.replace(/[\u30a1-\u30f6]/g, c=>String.fromCharCode(c.charCodeAt(0)-0x60)); }
  const VOWEL_OF = {};
  'あかさたなはまやらわがざだばぱぁゃ'.split('').forEach(c=>VOWEL_OF[c]='あ');
  'いきしちにひみりぎじぢびぴぃ'.split('').forEach(c=>VOWEL_OF[c]='い');
  'うくすつぬふむゆるぐずづぶぷぅゅ'.split('').forEach(c=>VOWEL_OF[c]='う');
  'えけせてねへめれげぜでべぺぇ'.split('').forEach(c=>VOWEL_OF[c]='え');
  'おこそとのほもよろをごぞどぼぽぉょ'.split('').forEach(c=>VOWEL_OF[c]='お');
  function normKana(s){
    s = toHira(s).replace(/[\s　・、。，,.!！?？]/g,'');
    let out='';
    for(const c of s){ if(c==='ー'){ const p=out[out.length-1]; out += VOWEL_OF[p] || ''; } else out += c; }
    return out;
  }

  // ---- 羅馬字（訓令式／平文式皆可）→平假名 ----
  const R2K = {
    a:'あ',i:'い',u:'う',e:'え',o:'お',
    ka:'か',ki:'き',ku:'く',ke:'け',ko:'こ', ga:'が',gi:'ぎ',gu:'ぐ',ge:'げ',go:'ご',
    sa:'さ',si:'し',shi:'し',su:'す',se:'せ',so:'そ', za:'ざ',zi:'じ',ji:'じ',zu:'ず',ze:'ぜ',zo:'ぞ',
    ta:'た',ti:'ち',chi:'ち',tu:'つ',tsu:'つ',te:'て',to:'と', da:'だ',di:'ぢ',du:'づ',de:'で',do:'ど',
    na:'な',ni:'に',nu:'ぬ',ne:'ね',no:'の',
    ha:'は',hi:'ひ',hu:'ふ',fu:'ふ',he:'へ',ho:'ほ', ba:'ば',bi:'び',bu:'ぶ',be:'べ',bo:'ぼ', pa:'ぱ',pi:'ぴ',pu:'ぷ',pe:'ぺ',po:'ぽ',
    ma:'ま',mi:'み',mu:'む',me:'め',mo:'も', ya:'や',yu:'ゆ',yo:'よ',
    ra:'ら',ri:'り',ru:'る',re:'れ',ro:'ろ', la:'ら',li:'り',lu:'る',le:'れ',lo:'ろ',
    wa:'わ',wo:'を', nn:'ん', "n'":'ん',
    kya:'きゃ',kyu:'きゅ',kyo:'きょ', gya:'ぎゃ',gyu:'ぎゅ',gyo:'ぎょ',
    sya:'しゃ',syu:'しゅ',syo:'しょ',sha:'しゃ',shu:'しゅ',sho:'しょ',
    ja:'じゃ',ju:'じゅ',jo:'じょ',jya:'じゃ',jyu:'じゅ',jyo:'じょ',zya:'じゃ',zyu:'じゅ',zyo:'じょ',
    tya:'ちゃ',tyu:'ちゅ',tyo:'ちょ',cha:'ちゃ',chu:'ちゅ',cho:'ちょ',cya:'ちゃ',cyu:'ちゅ',cyo:'ちょ',
    dya:'ぢゃ',dyu:'ぢゅ',dyo:'ぢょ',
    nya:'にゃ',nyu:'にゅ',nyo:'にょ', hya:'ひゃ',hyu:'ひゅ',hyo:'ひょ',
    bya:'びゃ',byu:'びゅ',byo:'びょ', pya:'ぴゃ',pyu:'ぴゅ',pyo:'ぴょ',
    mya:'みゃ',myu:'みゅ',myo:'みょ', rya:'りゃ',ryu:'りゅ',ryo:'りょ',
    fa:'ふぁ',fi:'ふぃ',fe:'ふぇ',fo:'ふぉ', '-':'ー'
  };
  function romajiToKana(input){
    let s = String(input).toLowerCase().replace(/[\s　]/g,'').replace(/[āâ]/g,'aa').replace(/[īî]/g,'ii').replace(/[ūû]/g,'uu').replace(/[ēê]/g,'ee').replace(/[ōô]/g,'ou');
    let out=''; let i=0;
    while(i<s.length){
      const c=s[i], n=s[i+1];
      if(c===n && /[bcdfghjklmpqrstvwxyz]/.test(c) && c!=='n'){ out+='っ'; i++; continue; }
      if(c==='t' && n==='c' && s[i+2]==='h'){ out+='っ'; i++; continue; } // matcha
      if(c==='n' && n==='n'){ out+='ん'; i += /[aiueoy]/.test(s[i+2]||'') ? 1 : 2; continue; }
      if(c==='n' && n==="'"){ out+='ん'; i+=2; continue; }
      if(c==='n' && (i===s.length-1 || !/[aiueoy]/.test(n))){ out+='ん'; i++; continue; }
      let matched=false;
      for(const len of [3,2,1]){
        const sub=s.substr(i,len);
        if(R2K[sub]){ out+=R2K[sub]; i+=len; matched=true; break; }
      }
      if(!matched){ out+=c; i++; }
    }
    return out;
  }
  function romajiMatches(input, kana){ return normKana(romajiToKana(input)) === normKana(kana); }

  // ---- 答對／答錯時跳梗圖 ----
  function reaction(el, ok){
    if(!el) return;
    if(!window.MEME_DATA || store.get('memeReactions', true) === false){ el.innerHTML=''; return; }
    const m = pick(ok ? MEME_DATA.correct : MEME_DATA.wrong);
    el.innerHTML = `<figure class="reaction" data-ok="${ok?1:0}"><img src="img/memes/${esc(m.img)}" alt="${esc(m.zh)}" loading="lazy"><figcaption>「${esc(m.zh)}」— ${esc(m.work)}${m.ep?` 第${m.ep}集`:''}</figcaption></figure>`;
  }

  function markNav(){
    const here = (location.pathname.split('/').pop() || 'index.html');
    document.querySelectorAll('header.site nav a').forEach(a=>{ if(a.getAttribute('href')===here) a.classList.add('active'); });
  }
  document.addEventListener('DOMContentLoaded', markNav);

  window.BDN = { PLAN_START, PLAN_LEN, planDay, autoPlanDay, isPlanDayManual, setPlanDay, store, shuffle, pick, esc, toHira, normKana, romajiToKana, romajiMatches, reaction };
})();
