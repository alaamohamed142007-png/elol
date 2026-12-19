/* إلول — "غلطاتي": كل سؤال بيتغلط فيه في الامتحانات بيتسجل على جهاز الطالب،
   وأول ما يجاوبه صح بيتشال لوحده.

   بيقرا الامتحانين من غير ما يلمس كودهم:
   - "امتحن نفسك"  : .ll-q / .ll-q-t / .ll-opt (.ll-opt-right / .ll-opt-wrong) / .ll-q-why
   - "اختبر نفسك"  : .ll-st-item / .ll-st-q / .ll-st-opt (.is-right / .is-wrong) / .ll-st-why

   المخزن: localStorage['elol-mistakes-v1'] = { v:1, items:[{id,lec,lecName,kind,q,opts,ok,why,at,tries}] }
   الصفحة اللي بتعرضهم: ghalati.html (بتقرا نفس المخزن). */
(function () {
  'use strict';

  var LEGACY_KEY = 'elol-mistakes-v1';
  var MAX = 200;

  /* المخزن بقى لكل مادة لوحدها (elol:c:<المادة>:mistakes-v1) عشان مادتين
     فيهم "محاضرة 01" ما يتلخبطوش. لو طبقة السنوات مش محمّلة بنرجع للمفتاح القديم. */
  function storeKey() {
    return (window.ELOL && ELOL.mistakesKey) ? ELOL.mistakesKey(ELOL.courseId) : LEGACY_KEY;
  }

  function courseId() {
    return (window.ELOL && ELOL.courseId) || '';
  }
  var greeted = false;
  var toastTimer = 0;

  /* ---------- المخزن ---------- */

  function read() {
    try {
      var v = JSON.parse(localStorage.getItem(storeKey()) || 'null');
      if (v && Object.prototype.toString.call(v.items) === '[object Array]') return v;
    } catch (e) {}
    return { v: 1, items: [] };
  }

  function save(data) {
    if (data.items.length > MAX) data.items = data.items.slice(data.items.length - MAX);
    try { localStorage.setItem(storeKey(), JSON.stringify(data)); } catch (e) {}
    paintBadge();
  }

  function count() {
    return read().items.length;
  }

  function hash(s) {
    var h = 5381, i;
    for (i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return (h >>> 0).toString(36);
  }

  function txt(n) {
    return n ? String(n.textContent || '').replace(/\s+/g, ' ').trim() : '';
  }

  function arNum(n) {
    try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); }
  }

  /* ---------- تسجيل / شيل ---------- */

  function upsert(rec) {
    var d = read(), found = -1, i;
    for (i = 0; i < d.items.length; i++) {
      if (d.items[i].id === rec.id) { found = i; break; }
    }
    if (found >= 0) {
      rec.at = d.items[found].at || rec.at;
      rec.tries = (d.items[found].tries || 0) + 1;
      d.items[found] = rec;
    } else {
      rec.tries = 1;
      d.items.push(rec);
      if (!greeted) {
        greeted = true;
        toast('📕 السؤال ده اتسجل في غلطاتي');
      }
    }
    save(d);
  }

  function drop(id) {
    var d = read(), out = [], hit = false, i;
    for (i = 0; i < d.items.length; i++) {
      if (d.items[i].id === id) hit = true;
      else out.push(d.items[i]);
    }
    if (!hit) return false;
    d.items = out;
    save(d);
    toast('✓ اتشال من غلطاتي');
    return true;
  }

  /* ---------- قراءة الامتحانين ---------- */

  function lectureOf(node) {
    var out = { n: '', name: '' };
    var card = node.closest ? node.closest('.ll-card') : null;
    if (card) {
      var m = /^l(\d+)$/.exec(card.id || '');
      if (m) out.n = m[1];
      var t = card.querySelector('.ll-title');
      if (t) out.name = txt(t);
    }
    if (!out.name) {
      var sheet = node.closest ? node.closest('.ll-sheet') : null;
      var st = sheet && sheet.querySelector('.ll-sheet-title');
      if (st) {
        var parts = txt(st).split('·');
        if (parts.length > 1) out.name = parts[parts.length - 1].trim();
      }
    }
    /* الامتحان بيتفتح في dialog برّه الكارت، فبنعرف رقم المحاضرة من اسمھا */
    if (!out.n && out.name) {
      var cards = document.querySelectorAll('.ll-card');
      for (var j = 0; j < cards.length; j++) {
        var ttl = cards[j].querySelector('.ll-title');
        if (ttl && txt(ttl) === out.name) {
          var m2 = /^l(\d+)$/.exec(cards[j].id || '');
          if (m2) out.n = m2[1];
          break;
        }
      }
    }
    return out;
  }

  function base(rec, node) {
    var lc = lectureOf(node);
    rec.course = courseId();
    rec.lec = lc.n;
    rec.lecName = lc.name;
    rec.at = Date.now();
    return rec;
  }

  /* "اختبر نفسك" — اختيار من متعدد أو صح/غلط */
  function fromSelfTest(item) {
    var why = item.querySelector('.ll-st-why');
    if (!why) return;
    var qEl = item.querySelector('.ll-st-q');
    if (!qEl) return;
    var q = txt(qEl).replace(/^\d+\.\s*/, '');
    if (!q) return;

    var kind = item.querySelector('.ll-st-tf') ? 'tf' : 'mcq';
    var btns = item.querySelectorAll('.ll-st-opt');
    var opts = [], ok = -1, wrong = -1, i, b, label;

    for (i = 0; i < btns.length; i++) {
      b = btns[i];
      label = txt(b);
      if (kind === 'mcq') label = label.replace(/^[A-D]\s+/, '');
      opts.push(label);
      if (b.classList.contains('is-right')) ok = i;
      if (b.classList.contains('is-wrong')) wrong = i;
    }
    if (ok < 0 || opts.length < 2) return;

    var whyTxt = '';
    var sp = why.querySelector('span');
    if (sp) whyTxt = txt(sp);

    var rec = base({
      id: hash(kind + '|' + q),
      kind: kind,
      q: q,
      opts: opts,
      ok: ok,
      why: whyTxt,
      src: 'st'
    }, item);

    if (wrong >= 0) upsert(rec);
    else drop(rec.id);
  }

  /* "امتحن نفسك" — الاختيار من متعدد السريع */
  function fromQuiz(item) {
    var rev = item.querySelector('.ll-q-reveal');
    if (!rev) return;
    var qEl = item.querySelector('.ll-q-t');
    if (!qEl) return;
    var q = txt(qEl).replace(/^\d+\.\s*/, '');
    if (!q) return;

    var btns = item.querySelectorAll('.ll-opt');
    var opts = [], ok = -1, wrong = -1, i, b;

    for (i = 0; i < btns.length; i++) {
      b = btns[i];
      opts.push(txt(b).replace(/✓/g, '').trim());
      if (b.classList.contains('ll-opt-right')) ok = i;
      if (b.classList.contains('ll-opt-wrong')) wrong = i;
    }
    if (ok < 0 || opts.length < 2) return;

    var whyEl = item.querySelector('.ll-q-why');

    var rec = base({
      id: hash('q|' + q),
      kind: 'mcq',
      q: q,
      opts: opts,
      ok: ok,
      why: whyEl ? txt(whyEl) : '',
      src: 'quiz'
    }, item);

    if (wrong >= 0) upsert(rec);
    else drop(rec.id);
  }

  function scan() {
    var sheets = document.querySelectorAll('.ll-sheet');
    if (!sheets.length) return;
    var items = document.querySelectorAll('.ll-sheet .ll-st-item, .ll-sheet .ll-q');
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (it.getAttribute('data-mk') === '1') continue;
      if (it.classList.contains('ll-st-item')) {
        if (!it.querySelector('.ll-st-why')) continue;
        it.setAttribute('data-mk', '1');
        fromSelfTest(it);
      } else {
        if (!it.querySelector('.ll-q-reveal')) continue;
        it.setAttribute('data-mk', '1');
        fromQuiz(it);
      }
    }
  }

  /* ---------- زرار "غلطاتي" جنب المؤقت والحاسبة ---------- */

  function paintBadge() {
    var b = document.querySelector('.mk-count');
    if (!b) return;
    var n = count();
    b.textContent = n ? arNum(n) : '';
    b.hidden = n === 0;
    if (b.parentNode && b.parentNode.classList) b.parentNode.classList.toggle('mk-has', n > 0);
  }

  function mount() {
    var row = document.querySelector('.lst-row');
    if (!row || row.querySelector('.mk-open')) return;
    var a = document.createElement('a');
    a.className = 'lst-btn mk-open';
    a.href = './ghalati.html';
    a.setAttribute('aria-label', 'غلطاتي — الأسئلة اللي غلطت فيها');

    var ico = document.createElement('span');
    ico.className = 'lst-ico';
    ico.setAttribute('aria-hidden', 'true');
    ico.textContent = '📕';

    var label = document.createElement('span');
    label.className = 'lst-txt';
    label.textContent = 'غلطاتي';

    var badge = document.createElement('span');
    badge.className = 'mk-count';
    badge.hidden = true;

    a.appendChild(ico);
    a.appendChild(label);
    a.appendChild(badge);
    row.appendChild(a);
    paintBadge();
  }

  /* ---------- رسالة قصيرة ---------- */

  function toast(msg) {
    var n = document.querySelector('.mk-toast');
    if (!n) {
      n = document.createElement('div');
      n.className = 'mk-toast';
      n.setAttribute('role', 'status');
      document.body.appendChild(n);
    }
    n.textContent = msg;
    n.classList.add('is-on');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { n.classList.remove('is-on'); }, 3200);
  }

  /* ---------- التشغيل ---------- */

  var queued = false;
  function schedule() {
    if (queued) return;
    queued = true;
    var run = function () { queued = false; mount(); scan(); };
    if (window.requestAnimationFrame) window.requestAnimationFrame(run);
    else window.setTimeout(run, 60);
  }

  function init() {
    /* انقل غلطات المخزن القديم لمادة نسا وتوليد مرة واحدة */
    try { if (window.ELOL && ELOL.mistakes) ELOL.mistakes.migrate(); } catch (e) {}
    mount();
    scan();
    if (window.MutationObserver) {
      new MutationObserver(schedule).observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['class', 'open']
      });
    }
    window.addEventListener('storage', function (e) {
      if (e.key === storeKey()) paintBadge();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
