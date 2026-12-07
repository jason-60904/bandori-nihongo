/* 角色名羅馬拼音：寬鬆比對（純函式，瀏覽器與 Node 都能載入）。
   做法：把「使用者輸入」和「每個可接受的答案」都轉成同一種標準形（canon）再比，
   所以 shi/si、tsu/tu、ō/ou/oo/o、n/n'、大小寫、空格、連字號、姓名順序都不用一一列舉。 */
(function(root){
  'use strict';

  // 標準形：去掉大小寫／空白／連字號／撇號等，並把常見變體收斂成同一種寫法
  function canon(input){
    let s = String(input == null ? '' : input).normalize('NFKC').toLowerCase();
    s = s.replace(/[āâ]/g,'aa').replace(/[īî]/g,'ii').replace(/[ūû]/g,'uu').replace(/[ēê]/g,'ee').replace(/[ōô]/g,'oo');
    s = s.replace(/[^a-z0-9]/g,'');                 // 空白、連字號、撇號、句點、中點全部拿掉
    s = s.replace(/nn/g,'n');                         // n / nn / n'
    s = s.replace(/m(?=[bmp])/g,'n');                 // Shimbashi 式 → n
    s = s.replace(/sy/g,'sh').replace(/si/g,'shi');   // sya→sha, si→shi
    s = s.replace(/cy|ty/g,'ch').replace(/ti/g,'chi').replace(/tu/g,'tsu'); // tya→cha, ti→chi, tu→tsu
    s = s.replace(/zy|jy/g,'j').replace(/zi/g,'ji');  // zya/jya→ja, zi→ji
    s = s.replace(/(?<![cs])hu/g,'fu');                        // hu→fu
    s = s.replace(/([ou])h(?![aeiouy])/g,'$1');       // Ohno / Tohru 式 oh、uh
    s = s.replace(/ou|oo/g,'o').replace(/uu/g,'u').replace(/aa/g,'a').replace(/ii/g,'i').replace(/ee/g,'e'); // 長音
    s = s.replace(/l/g,'r').replace(/v/g,'b');        // Lisa=Risa、Ivu=Ibu
    return s;
  }

  // 假名 → 平文式（Hepburn）羅馬字，長音保留成重複母音（之後 canon 會收斂）
  const KANA = {
    あ:'a',い:'i',う:'u',え:'e',お:'o',か:'ka',き:'ki',く:'ku',け:'ke',こ:'ko',さ:'sa',し:'shi',す:'su',せ:'se',そ:'so',
    た:'ta',ち:'chi',つ:'tsu',て:'te',と:'to',な:'na',に:'ni',ぬ:'nu',ね:'ne',の:'no',は:'ha',ひ:'hi',ふ:'fu',へ:'he',ほ:'ho',
    ま:'ma',み:'mi',む:'mu',め:'me',も:'mo',や:'ya',ゆ:'yu',よ:'yo',ら:'ra',り:'ri',る:'ru',れ:'re',ろ:'ro',わ:'wa',を:'o',
    が:'ga',ぎ:'gi',ぐ:'gu',げ:'ge',ご:'go',ざ:'za',じ:'ji',ず:'zu',ぜ:'ze',ぞ:'zo',だ:'da',ぢ:'ji',づ:'zu',で:'de',ど:'do',
    ば:'ba',び:'bi',ぶ:'bu',べ:'be',ぼ:'bo',ぱ:'pa',ぴ:'pi',ぷ:'pu',ぺ:'pe',ぽ:'po',ゔ:'vu'
  };
  const YOON = {ゃ:'a',ゅ:'u',ょ:'o'};
  const SMALL = {ぁ:'a',ぃ:'i',ぅ:'u',ぇ:'e',ぉ:'o'};
  function toHira(s){ return String(s).replace(/[\u30a1-\u30f6]/g, c=>String.fromCharCode(c.charCodeAt(0)-0x60)); }
  function kanaToRomaji(kana){
    const s = toHira(kana).replace(/\s+/g,' ').trim();
    const chars = Array.from(s);
    let out = '', i = 0, sokuon = false;
    while(i < chars.length){
      const c = chars[i], n = chars[i+1];
      if(c === ' '){ out += ' '; i++; continue; }
      if(c === 'っ'){ sokuon = true; i++; continue; }
      if(c === 'ん'){ const nx = chars[i+1]; out += (nx && /[あいうえおやゆよ]/.test(nx)) ? "n'" : 'n'; i++; continue; }
      if(c === 'ー'){ out += out.slice(-1); i++; continue; }
      let syl = KANA[c];
      if(syl === undefined){ out += c; i++; continue; }   // 非假名（不應出現）
      i++;
      if(n && YOON[n]){
        const v = YOON[n]; i++;
        if(/^(shi|chi|ji)$/.test(syl)) syl = syl.slice(0,-1) + v;                   // しゃ→sha, ちゃ→cha, じゃ→ja
        else syl = syl.slice(0,-1) + 'y' + v;                                       // きゃ→kya
      } else if(n && SMALL[n]){
        const v = SMALL[n]; i++;
        if(/^(shi|chi|ji)$/.test(syl)) syl = syl.slice(0,-1) + v;                   // しぇ→she, ちぇ→che, じぇ→je
        else if(syl === 'fu') syl = 'f' + v;                                        // ふぁ→fa
        else if(syl === 'u' || syl === 'vu') syl = 'w' + v;                         // うぃ→wi
        else syl = syl.slice(0,-1) + v;
      }
      if(sokuon){ syl = (syl.startsWith('ch') ? 't' : syl[0]) + syl; sokuon = false; }
      out += syl;
    }
    return out;
  }

  // 一個角色可接受的所有答案（標準形的集合）：假名讀音（姓名／名姓）、官方英文名（名姓／姓名）、額外別名
  function answers(ch){
    const set = new Set();
    const add = str => { const c = canon(str); if(c) set.add(c); };
    const parts = String(ch.kana).trim().split(/\s+/).map(kanaToRomaji);
    add(parts.join('')); add(parts.slice().reverse().join(''));
    const en = String(ch.en || '').trim().split(/\s+/);
    if(ch.en){ add(en.join('')); add(en.slice().reverse().join('')); }
    (ch.alt || []).forEach(a => { const p = String(a).trim().split(/\s+/); add(p.join('')); add(p.slice().reverse().join('')); });
    return set;
  }
  function matches(input, ch){
    const c = canon(input);
    if(!c) return false;
    return answers(ch).has(c);
  }
  // 顯示用的標準答案：官方英文名改成「姓 名」順序（官方網站是「名 姓」）；單一名稱（如 RAISE A SUILEN 的藝名）就照原樣
  function display(ch){
    const en = String(ch.en || '').replace(/\u00a0/g,' ').trim().split(/\s+/).filter(Boolean);
    if(en.length === 2) return en[1] + ' ' + en[0];
    return en.length ? en.join(' ') : kanaToRomaji(ch.kana);
  }

  const api = {canon, kanaToRomaji, answers, matches, display};
  if(typeof module !== 'undefined' && module.exports) module.exports = api;
  if(root) root.BDNNames = api;
})(typeof window !== 'undefined' ? window : null);
