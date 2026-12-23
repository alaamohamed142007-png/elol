/* إلول — ترجمة باللمس.
   تدوس على أي كلمة إنجليزية في نص المحاضرة/الملخص يطلعلك معناها العربي في تولتيب صغير،
   والعكس لو دوست على كلمة عربية. القاموس ملف صغير (tap-tr.json) بيتحمل مرة واحدة.
   مبنلمسش النص نفسه: بنقرا الكلمة من مكان الدوسة، فالتحديد والنسخ والطباعة زي ما هما. */
(function () {
  'use strict';
  if (window.__elolTapTr) return;
  window.__elolTapTr = true;

  var DICT_URL = (function () {
    var s = document.currentScript;
    var base = s && s.src ? s.src.replace(/[^/]*$/, '') : './';
    return base + 'tap-tr.json';
  })();

  var dict = null, rev = null, loading = false;
  var tip = null, tipFor = null;

  function load() {
    if (dict || loading) return;
    loading = true;
    fetch(DICT_URL, { cache: 'force-cache' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d) return;
        dict = d;
        rev = {};
        for (var k in d) {
          if (!Object.prototype.hasOwnProperty.call(d, k)) continue;
          var v = d[k];
          if (typeof v === 'string' && v && !rev[v]) rev[v] = k;
        }
        loading = false;
      })
      .catch(function () { loading = false; });
  }

  var IDLE = window.requestIdleCallback || function (f) { return setTimeout(f, 1200); };
  IDLE(load);

  function css() {
    if (document.getElementById('tap-tr-css')) return;
    var st = document.createElement('style');
    st.id = 'tap-tr-css';
    st.textContent =
      '.tt{position:fixed;z-index:9999;max-width:min(78vw,280px);background:#1f3b34;color:#f4efe4;' +
      'border-radius:12px;padding:8px 12px;font:600 15px/1.5 "Cairo",-apple-system,Arial,sans-serif;' +
      'box-shadow:0 10px 28px rgba(0,0,0,.28);direction:rtl;text-align:right;pointer-events:none;' +
      'opacity:0;transform:translateY(4px);transition:opacity .12s ease,transform .12s ease}' +
      '.tt.is-on{opacity:1;transform:translateY(0)}' +
      '.tt b{display:block;font-size:12px;font-weight:700;color:#9fd3bd;direction:ltr;text-align:right;margin-bottom:2px}' +
      '.tt s{display:block;text-decoration:none;font-size:12.5px;color:#c9c2b4;margin-top:3px}' +
      '@media print{.tt{display:none!important}}';
    document.head.appendChild(st);
  }

  function show(text, sub, x, y) {
    css();
    if (!tip) {
      tip = document.createElement('div');
      tip.className = 'tt';
      document.body.appendChild(tip);
    }
    tip.innerHTML = '';
    var b = document.createElement('b'); b.textContent = text;
    var m = document.createElement('span'); m.textContent = sub;
    tip.appendChild(b); tip.appendChild(m);
    tip.classList.add('is-on');
    var w = tip.offsetWidth, h = tip.offsetHeight;
    var left = Math.min(Math.max(8, x - w / 2), window.innerWidth - w - 8);
    var top = y - h - 14;
    if (top < 8) top = y + 22;
    tip.style.left = left + 'px';
    tip.style.top = top + 'px';
  }

  function hide() {
    if (tip) tip.classList.remove('is-on');
    tipFor = null;
  }

  function caretWord(x, y) {
    var node = null, offset = 0;
    if (document.caretRangeFromPoint) {
      var r = document.caretRangeFromPoint(x, y);
      if (r) { node = r.startContainer; offset = r.startOffset; }
    } else if (document.caretPositionFromPoint) {
      var p = document.caretPositionFromPoint(x, y);
      if (p) { node = p.offsetNode; offset = p.offset; }
    }
    if (!node || node.nodeType !== 3) return null;
    var t = node.nodeValue || '';
    var isEn = function (c) { return /[A-Za-z'-]/.test(c); };
    var isAr = function (c) { return /[\u0600-\u06FF]/.test(c); };
    var test = /[A-Za-z]/.test(t) ? isEn : isAr;
    if (!test(t.charAt(offset))) {
      if (test(t.charAt(offset - 1))) offset--;
      else return null;
    }
    var a = offset, b = offset;
    while (a > 0 && test(t.charAt(a - 1))) a--;
    while (b < t.length && test(t.charAt(b))) b++;
    var word = t.slice(a, b);
    if (!word || word.length < 2) return null;
    return { word: word, node: node, start: a, end: b, text: t };
  }

  function phraseAt(hit) {
    if (!dict) return null;
    var t = hit.text;
    var isEn = /[A-Za-z]/.test(hit.word);
    var sep = isEn ? /[\s\u00a0]/ : /[\s\u00a0]/;
    var words = [];
    var i = hit.start, j = hit.end;
    // collect up to 3 words before and after the tapped word
    var before = [], after = [];
    var k = hit.start - 1;
    while (before.length < 3 && k > 0) {
      while (k > 0 && sep.test(t.charAt(k - 1))) k--;
      var e = k, s = k;
      while (s > 0 && !sep.test(t.charAt(s - 1))) s--;
      var w = t.slice(s, e).replace(/[^A-Za-z\u0600-\u06FF'-]/g, '');
      if (!w) break;
      before.unshift(w); k = s;
    }
    k = hit.end;
    while (after.length < 3 && k < t.length) {
      while (k < t.length && sep.test(t.charAt(k))) k++;
      var s2 = k, e2 = k;
      while (e2 < t.length && !sep.test(t.charAt(e2))) e2++;
      var w2 = t.slice(s2, e2).replace(/[^A-Za-z\u0600-\u06FF'-]/g, '');
      if (!w2) break;
      after.push(w2); k = e2;
    }
    var center = [hit.word];
    for (var n = 1; n <= 3; n++) {
      for (var b1 = Math.min(n, before.length); b1 >= 0; b1--) {
        var a1 = n - b1;
        if (a1 > after.length) continue;
        var parts = before.slice(before.length - b1).concat(center, after.slice(0, a1));
        var cand = parts.join(' ').toLowerCase();
        if (dict[cand]) return { key: cand, ar: dict[cand] };
        if (rev && rev[cand]) return { key: cand, ar: rev[cand] };
      }
    }
    return null;
  }

  function stem(w) {
    var out = [];
    var lw = w.toLowerCase();
    if (/ies$/.test(lw)) out.push(lw.slice(0, -3) + 'y');
    if (/(ses|xes|zes|ches|shes)$/.test(lw)) out.push(lw.slice(0, -2));
    if (/s$/.test(lw)) out.push(lw.slice(0, -1));
    if (/ing$/.test(lw)) { out.push(lw.slice(0, -3)); out.push(lw.slice(0, -3) + 'e'); }
    if (/ed$/.test(lw)) { out.push(lw.slice(0, -2)); out.push(lw.slice(0, -1)); }
    if (/ly$/.test(lw)) out.push(lw.slice(0, -2));
    return out;
  }

  function lookup(hit) {
    if (!dict) return null;
    var lw = hit.word.toLowerCase();
    var isEn = /[A-Za-z]/.test(hit.word);
    if (isEn) {
      var p = phraseAt(hit);                 // العبارة الطبية أخص من الكلمة لوحدها
      if (p && p.key.indexOf(' ') > 0) return { k: p.key, v: p.ar };
      if (dict[lw]) return { k: hit.word, v: dict[lw] };
      var ss = stem(lw);
      for (var i = 0; i < ss.length; i++) if (dict[ss[i]]) return { k: hit.word, v: dict[ss[i]] };
      return null;
    }
    // عربي → إنجليزي: الكلمة زي ما هي، أو من غير «ال» التعريف
    if (rev && rev[hit.word]) return { k: hit.word, v: rev[hit.word], en: true };
    var bare = hit.word.replace(/^ال/, '');
    if (rev && rev[bare]) return { k: hit.word, v: rev[bare], en: true };
    var p2 = phraseAt(hit);
    if (p2 && rev && rev[p2.key]) return { k: p2.key, v: rev[p2.key], en: true };
    return null;
  }

  var lastSel = 0;
  document.addEventListener('selectionchange', function () {
    var s = window.getSelection();
    if (s && s.toString().length > 1) lastSel = Date.now();
  });

  function onClick(e) {
    var sel = window.getSelection();
    if (sel && sel.toString().length > 1) return;            // المستخدم بيحدد نص — مانتدخلش
    if (Date.now() - lastSel < 800) return;                  // لسه بيحدد — مانتدخلش
    if (e.target.closest && e.target.closest('a,button,input,textarea,select,.lp-term,.tt')) return;
    var hit = caretWord(e.clientX, e.clientY);
    if (!hit) { hide(); return; }
    load();
    var r = lookup(hit);
    if (!r) {
      if (dict) show(hit.word, 'مش في القاموس — جرّب كلمة تانية', e.clientX, e.clientY);
      return;
    }
    show(r.k, r.v, e.clientX, e.clientY);
    tipFor = hit.word;
  }

  document.addEventListener('click', onClick, true);
  document.addEventListener('scroll', hide, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hide(); });
  window.addEventListener('resize', hide);
})();
