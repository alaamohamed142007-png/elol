/* ===== extras-v2.js ===== */
/* إلول — "اسمع المحاضرة": مشغّل صوت لكل محاضرة.
   الصوت مستخرج من فيديو المحاضرة نفسه (audio/lecture-NN.m4a)،
   والزرار بيقعد في نفس صف أزرار المحاضرة. */
(function () {
  'use strict';

  var mounted = [];

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function fmt(sec) {
    if (!isFinite(sec) || sec < 0) sec = 0;
    sec = Math.floor(sec);
    var m = Math.floor(sec / 60), s = sec % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function build(num) {
    var wrap = el('div', 'la-bar');
    var audio = document.createElement('audio');
    audio.preload = 'none';
    audio.setAttribute('playsinline', '');
    audio.src = 'audio/lecture-' + num + '.m4a';

    var btn = el('button', 'la-play', '▶');
    btn.type = 'button';
    btn.setAttribute('aria-label', 'شغّل المحاضرة صوت');

    var mid = el('div', 'la-mid');
    var top = el('div', 'la-top');
    var title = el('p', 'la-title', 'اسمع المحاضرة · صوت');
    var time = el('span', 'la-time', '0:00 / --:--');
    top.appendChild(title);
    top.appendChild(time);

    var track = el('div', 'la-track');
    track.setAttribute('role', 'slider');
    track.setAttribute('aria-label', 'مكان التشغيل');
    track.setAttribute('tabindex', '0');
    var fill = el('span', 'la-fill');
    track.appendChild(fill);

    mid.appendChild(top);
    mid.appendChild(track);

    var note = el('p', 'la-note');
    note.hidden = true;

    var box = el('div', 'll-audio-box');
    box.appendChild(wrap);
    box.appendChild(note);

    wrap.appendChild(btn);
    wrap.appendChild(mid);
    box.appendChild(audio);

    function paint() {
      var playing = !audio.paused && !audio.ended;
      btn.textContent = playing ? '❚❚' : '▶';
      btn.setAttribute('aria-label', playing ? 'وقّف المحاضرة' : 'شغّل المحاضرة صوت');
      if (audio.duration && isFinite(audio.duration)) {
        fill.style.width = ((audio.currentTime / audio.duration) * 100).toFixed(2) + '%';
        time.textContent = fmt(audio.currentTime) + ' / ' + fmt(audio.duration);
      } else {
        time.textContent = (audio.currentTime ? fmt(audio.currentTime) + ' / ' : '') + '--:--';
      }
    }

    function say(msg) {
      note.textContent = msg;
      note.hidden = false;
    }

    btn.addEventListener('click', function () {
      if (audio.paused || audio.ended) {
        if (navigator.onLine === false) {
          say('الصوت محتاج نت أول مرة بس، وبعد كده بيشتغل أوفلاين.');
          return;
        }
        var all = document.querySelectorAll('audio, video');
        for (var i = 0; i < all.length; i++) {
          if (all[i] !== audio && !all[i].paused) { try { all[i].pause(); } catch (e) {} }
        }
        var p;
        try { p = audio.play(); } catch (e) { say('الصوت مش راضي يشتغل.'); return; }
        if (p && typeof p.then === 'function') {
          p.catch(function () { say('الصوت مش راضي يشتغل. جرّب تفتح الصفحة تاني.'); paint(); });
        }
      } else {
        audio.pause();
      }
    });

    audio.addEventListener('loadedmetadata', function () {
      note.hidden = true;
      paint();
    });
    audio.addEventListener('timeupdate', paint);
    audio.addEventListener('play', paint);
    audio.addEventListener('pause', paint);
    audio.addEventListener('ended', function () {
      try { audio.currentTime = 0; } catch (e) {}
      paint();
    });
    audio.addEventListener('error', function () {
      if (!audio.getAttribute('src')) return;
      say(navigator.onLine === false
        ? 'الصوت ده لسه مش متخزّن. شغّله مرة والنت شغال، وبعدها هيشتغل أوفلاين.'
        : 'الصوت مش راضي يشتغل دلوقتي.');
      paint();
    });

    function seekTo(clientX) {
      var box = track.getBoundingClientRect();
      if (!box.width || !audio.duration) return;
      var ratio = (clientX - box.left) / box.width;
      if (document.dir === 'rtl' || getComputedStyle(track).direction === 'rtl') ratio = 1 - ratio;
      ratio = Math.min(1, Math.max(0, ratio));
      audio.currentTime = ratio * audio.duration;
      paint();
    }

    track.addEventListener('click', function (e) { seekTo(e.clientX); });
    track.addEventListener('keydown', function (e) {
      if (!audio.duration) return;
      if (e.key === 'ArrowLeft') { audio.currentTime = Math.max(0, audio.currentTime - 10); paint(); }
      if (e.key === 'ArrowRight') { audio.currentTime = Math.min(audio.duration, audio.currentTime + 10); paint(); }
    });

    paint();
    return box;
  }

  function tick() {
    var slots = document.querySelectorAll('.ll-audio-slot');
    for (var i = 0; i < slots.length; i++) {
      var slot = slots[i];
      if (slot.getAttribute('data-la') === '1' && slot.firstChild) continue;
      var num = slot.getAttribute('data-audio');
      if (!num) continue;
      slot.innerHTML = '';
      slot.appendChild(build(num));
      slot.setAttribute('data-la', '1');
    }
  }

  var queued = false;
  function schedule() {
    if (queued) return;
    queued = true;
    var run = function () { queued = false; tick(); };
    if (window.requestAnimationFrame) window.requestAnimationFrame(run);
    else window.setTimeout(run, 60);
  }

  function init() {
    tick();
    if (window.MutationObserver) {
      new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

/* إلول — مؤقت مذاكرة ٢٥ دقيقة + حاسبة موعد الولادة. */
(function () {
  'use strict';

  var TKEY = 'elol-timer-v1';
  var TOTAL = 25 * 60;
  var mountedOn = null;
  var t = { left: TOTAL, endAt: 0, running: false, done: false };
  var els = {};
  var iv = 0;

  /* ---------- مؤقت المذاكرة ---------- */

  function two(n) { return (n < 10 ? '0' : '') + n; }
  function fmtT(sec) {
    sec = Math.max(0, Math.round(sec));
    return Math.floor(sec / 60) + ':' + two(sec % 60);
  }

  function loadTimer() {
    try {
      var v = JSON.parse(localStorage.getItem(TKEY) || 'null');
      if (!v) return;
      if (v.running && v.endAt) {
        var left = (v.endAt - Date.now()) / 1000;
        if (left > 0) { t.left = left; t.endAt = v.endAt; t.running = true; }
        else { t.left = 0; t.done = true; }
      } else if (typeof v.left === 'number') {
        t.left = Math.min(TOTAL, Math.max(0, v.left));
        t.done = t.left <= 0;
      }
    } catch (e) {}
  }

  function saveTimer() {
    try {
      localStorage.setItem(TKEY, JSON.stringify({ left: t.left, endAt: t.endAt, running: t.running }));
    } catch (e) {}
  }

  function chime() {
    try { if (navigator.vibrate) navigator.vibrate([140, 90, 140]); } catch (e) {}
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      var ac = new AC();
      var now = ac.currentTime;
      var notes = [[659.25, 0], [880, 0.3]];
      for (var i = 0; i < notes.length; i++) {
        var o = ac.createOscillator();
        var g = ac.createGain();
        o.type = 'sine';
        o.frequency.value = notes[i][0];
        var at = now + notes[i][1];
        g.gain.setValueAtTime(0.0001, at);
        g.gain.linearRampToValueAtTime(0.1, at + 0.06);
        g.gain.exponentialRampToValueAtTime(0.0001, at + 0.9);
        o.connect(g);
        g.connect(ac.destination);
        o.start(at);
        o.stop(at + 1);
      }
      window.setTimeout(function () { try { ac.close(); } catch (e) {} }, 2600);
    } catch (e) {}
  }

  function toast(msg) {
    var n = document.querySelector('.ltr-toast');
    if (!n) {
      n = document.createElement('div');
      n.className = 'ltr-toast';
      n.setAttribute('role', 'status');
      document.body.appendChild(n);
    }
    n.textContent = msg;
    n.classList.add('is-on');
    window.clearTimeout(toast._t);
    toast._t = window.setTimeout(function () { n.classList.remove('is-on'); }, 6000);
  }

  function paintTimer() {
    if (!els.time) return;
    els.time.textContent = t.done ? '٠:٠٠' : fmtT(t.left);
    els.root.classList.toggle('is-done', t.done);
    els.root.classList.toggle('is-run', t.running);
    els.play.textContent = t.running ? '❚❚' : '▶';
    els.play.setAttribute('aria-label', t.running ? 'وقّف المؤقت' : 'ابدأ المؤقت');
    els.time.setAttribute('aria-label', 'مؤقت المذاكرة: ' + (t.done ? 'خلص' : fmtT(t.left)));
  }

  function startTimer() {
    if (t.done) { t.left = TOTAL; t.done = false; }
    if (t.left <= 0) t.left = TOTAL;
    t.endAt = Date.now() + t.left * 1000;
    t.running = true;
    saveTimer();
    paintTimer();
    if (iv) window.clearInterval(iv);
    iv = window.setInterval(function () {
      t.left = Math.max(0, (t.endAt - Date.now()) / 1000);
      if (t.left <= 0) {
        window.clearInterval(iv);
        iv = 0;
        t.running = false;
        t.done = true;
        saveTimer();
        paintTimer();
        chime();
        toast('خلصت ٢٥ دقيقة مذاكرة. خد بريك ٥ دقايق ☕');
        return;
      }
      paintTimer();
    }, 1000);
  }

  function pauseTimer() {
    t.left = Math.max(0, (t.endAt - Date.now()) / 1000);
    t.running = false;
    if (iv) { window.clearInterval(iv); iv = 0; }
    saveTimer();
    paintTimer();
  }

  function resetTimer() {
    t.left = TOTAL;
    t.done = false;
    t.running = false;
    t.endAt = 0;
    if (iv) { window.clearInterval(iv); iv = 0; }
    saveTimer();
    paintTimer();
  }

  function buildTimer() {
    var root = document.createElement('div');
    root.className = 'ltr';

    var ico = document.createElement('span');
    ico.className = 'ltr-ico';
    ico.setAttribute('aria-hidden', 'true');
    ico.textContent = '⏱';

    var time = document.createElement('span');
    time.className = 'ltr-time';
    time.setAttribute('role', 'timer');
    time.setAttribute('aria-live', 'off');

    var play = document.createElement('button');
    play.type = 'button';
    play.className = 'ltr-btn ltr-play';
    play.textContent = '▶';

    var reset = document.createElement('button');
    reset.type = 'button';
    reset.className = 'ltr-btn ltr-reset';
    reset.textContent = '↺';
    reset.setAttribute('aria-label', 'ابدأ المؤقت من الأول');

    play.addEventListener('click', function () {
      if (t.running) pauseTimer();
      else startTimer();
    });
    reset.addEventListener('click', resetTimer);

    root.appendChild(ico);
    root.appendChild(time);
    root.appendChild(play);
    root.appendChild(reset);

    els.root = root;
    els.time = time;
    els.play = play;
    return root;
  }

  /* ---------- حاسبة موعد الولادة (قاعدة ناجيل) ---------- */

  var edSheet = null;

  function eddFrom(lmp) {
    var t = new Date(lmp.getFullYear(), lmp.getMonth(), lmp.getDate());
    t.setDate(t.getDate() + 7);
    var y = t.getFullYear() + 1, m = t.getMonth() - 3, d = t.getDate();
    if (m < 0) { m += 12; y -= 1; }
    var dim = new Date(y, m + 1, 0).getDate();
    if (d > dim) d = dim;
    return new Date(y, m, d);
  }

  function arDate(d) {
    try { return d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }); }
    catch (e) { return d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear(); }
  }

  function arNum(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }

  function computeEdd(value) {
    if (!value) return null;
    var parts = value.split('-');
    if (parts.length !== 3) return null;
    var lmp = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (isNaN(lmp.getTime())) return null;
    var now = new Date();
    var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var days = Math.floor((today - lmp) / 86400000);
    return {
      edd: eddFrom(lmp),
      days: days,
      weeks: Math.floor(days / 7),
      rest: ((days % 7) + 7) % 7
    };
  }

  function buildEdd() {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'lst-btn ed-open';
    btn.setAttribute('aria-label', 'حاسبة موعد الولادة');

    var ico = document.createElement('span');
    ico.className = 'lst-ico';
    ico.setAttribute('aria-hidden', 'true');
    ico.textContent = '📅';

    var txt = document.createElement('span');
    txt.className = 'lst-txt';
    txt.textContent = 'موعد الولادة';

    btn.appendChild(ico);
    btn.appendChild(txt);
    btn.addEventListener('click', openEdd);
    return btn;
  }

  function openEdd() {
    if (!edSheet) {
      var wrap = document.createElement('div');
      wrap.className = 'ed-sheet';
      wrap.setAttribute('dir', 'rtl');

      var back = document.createElement('div');
      back.className = 'ed-backdrop';
      back.addEventListener('click', closeEdd);

      var panel = document.createElement('div');
      panel.className = 'ed-panel';
      panel.setAttribute('role', 'dialog');
      panel.setAttribute('aria-modal', 'true');
      panel.setAttribute('aria-label', 'حاسبة موعد الولادة');

      var head = document.createElement('div');
      head.className = 'ed-head';
      var hb = document.createElement('b');
      hb.textContent = 'حاسبة موعد الولادة';
      var x = document.createElement('button');
      x.type = 'button';
      x.className = 'ed-x';
      x.textContent = '×';
      x.setAttribute('aria-label', 'اقفل الحاسبة');
      x.addEventListener('click', closeEdd);
      head.appendChild(hb);
      head.appendChild(x);

      var lab = document.createElement('label');
      lab.className = 'ed-field';
      var lk = document.createElement('span');
      lk.textContent = 'أول يوم في آخر دورة شهرية';
      var inp = document.createElement('input');
      inp.type = 'date';
      inp.className = 'ed-date';
      lab.appendChild(lk);
      lab.appendChild(inp);

      var out = document.createElement('div');
      out.className = 'ed-out';
      out.setAttribute('aria-live', 'polite');

      var rule = document.createElement('p');
      rule.className = 'ed-rule';
      rule.textContent = 'القاعدة (ناجيل): أول يوم من آخر دورة + ٧ أيام − ٣ شهور + سنة. الحساب تقديري، والسونار بيظبطه.';

      panel.appendChild(head);
      panel.appendChild(lab);
      panel.appendChild(out);
      panel.appendChild(rule);
      wrap.appendChild(back);
      wrap.appendChild(panel);
      document.body.appendChild(wrap);
      edSheet = wrap;

      wrap._inp = inp;
      wrap._out = out;
      inp.addEventListener('change', function () { renderEdd(inp.value, out); });
      inp.addEventListener('input', function () { renderEdd(inp.value, out); });
    }
    edSheet.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    renderEdd(edSheet._inp.value, edSheet._out);
    try { edSheet._inp.focus(); } catch (e) {}
  }

  function renderEdd(value, out) {
    out.innerHTML = '';
    var r = computeEdd(value);
    if (!r) {
      var p0 = document.createElement('p');
      p0.className = 'ed-empty';
      p0.textContent = 'اختار التاريخ الأول من آخر دورة.';
      out.appendChild(p0);
      return;
    }
    var l1 = document.createElement('p');
    l1.className = 'ed-line';
    l1.appendChild(document.createTextNode('موعد الولادة المتوقع: '));
    var b1 = document.createElement('b');
    b1.textContent = arDate(r.edd);
    l1.appendChild(b1);

    var l2 = document.createElement('p');
    l2.className = 'ed-line';
    if (r.days < 0) {
      l2.textContent = 'التاريخ ده لسه في المستقبل.';
    } else if (r.days > 300) {
      l2.textContent = 'فات على التاريخ ده ' + arNum(r.days) + ' يوم — راجع التاريخ.';
    } else {
      l2.appendChild(document.createTextNode('النهارده: '));
      var b2 = document.createElement('b');
      b2.textContent = arNum(r.weeks) + ' أسبوع و ' + arNum(r.rest) + ' يوم';
      l2.appendChild(b2);
      l2.appendChild(document.createTextNode(' من آخر دورة.'));
    }
    out.appendChild(l1);
    out.appendChild(l2);
  }

  function closeEdd() {
    if (!edSheet) return;
    edSheet.hidden = true;
    document.documentElement.style.overflow = '';
  }

  /* ---------- التركيب ---------- */

  function tick() {
    var slot = document.querySelector('.ll-study-toggle-slot');
    if (!slot) { mountedOn = null; return; }
    if (slot === mountedOn && slot.firstChild) return;
    slot.innerHTML = '';
    var row = document.createElement('div');
    row.className = 'lst-row';
    row.appendChild(buildTimer());
    row.appendChild(buildEdd());
    slot.appendChild(row);
    mountedOn = slot;
    paintTimer();
  }

  var queued = false;
  function schedule() {
    if (queued) return;
    queued = true;
    var run = function () { queued = false; tick(); };
    if (window.requestAnimationFrame) window.requestAnimationFrame(run);
    else window.setTimeout(run, 60);
  }

  function init() {
    loadTimer();
    tick();
    if (t.running) {
      iv = window.setInterval(function () {
        t.left = Math.max(0, (t.endAt - Date.now()) / 1000);
        if (t.left <= 0) {
          window.clearInterval(iv); iv = 0;
          t.running = false; t.done = true; saveTimer(); paintTimer(); chime();
          toast('خلصت ٢٥ دقيقة مذاكرة. خد بريك ٥ دقايق ☕');
          return;
        }
        paintTimer();
      }, 1000);
    }
    if (window.MutationObserver) {
      new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

;
/* ===== curriculum-v1.js ===== */
/* إلول — طبقة السنوات والمواد (v1): بيانات السنين، مساحة أسماء للمخزن،
   وشريط السنين اللي بيظهر فوق الصفحة الرئيسية.
   الملف ده بيتولّد من curriculum-v1.json عن طريق scripts/build-curriculum.mjs
   (البيانات جوّه في DATA)، فمتعدّلوش بإيدك. */
(function () {
  'use strict';

  var DATA = {"root":"/elol/","defaultCourse":"obgyn-practical","years":[{"id":"spec-1","name":"أولى تخصصي","nAr":"١","url":"y/spec-1/","current":false,"exams":{"title":"جدول امتحانات الفصل الأول 2026/2027","note":"المستوى الأول · برنامج بكالوريوس علوم التمريض (التخصصي) · الفصل الدراسي الأول 2026/2027 — زي ما في ورقة الكلية.","rows":[{"w":"الجمعة","date":"25/12/2026","subject":"أساسيات التمريض نظري","dur":"٣ ساعات","place":"2562"},{"w":"الثلاثاء","date":"29/12/2026","subject":"علم التشريح (نظري وعملي)","dur":"٣ ساعات","place":"2556"},{"w":"الجمعة","date":"01/01/2027","subject":"التقييم الصحي (نظري)","dur":"٣ ساعات","place":"2566"},{"w":"الثلاثاء","date":"05/01/2027","subject":"الكيمياء الحيوية والتغذية","dur":"٣ ساعات","place":"2567"},{"w":"الثلاثاء","date":"12/01/2027","subject":"لغة إنجليزية (1)","dur":"٣ ساعات","place":"2548"},{"w":"الجمعة","date":"15/01/2027","subject":"علم وظائف الأعضاء","dur":"٣ ساعات","place":"2566"},{"w":"الخميس","date":"21/01/2027","subject":"القضايا المجتمعية المعاصرة","dur":"٤ ساعات","place":"2544"}]},"courses":[{"id":"health-assessment-clinical","name":"تقييم صحي — عملي","url":"y/spec-1/health-assessment-clinical/","state":"live","here":false,"meta":"٦ أقسام"},{"id":"health-assessment-theory","name":"تقييم صحي — نظري","url":null,"state":"empty","here":false,"meta":null},{"id":"fundamentals","name":"أساسيات نظري","url":"y/spec-1/fundamentals/","state":"live","here":false,"meta":"بنك أسئلة Funda T Final · ١٣ ورقة · ٣٦٩ سؤال"},{"id":"anatomy","name":"تشريح","url":null,"state":"empty","here":false,"meta":null},{"id":"physiology","name":"فسيولوجيا","url":null,"state":"empty","here":false,"meta":null},{"id":"biochemistry","name":"كيمياء حيوية","url":null,"state":"empty","here":false,"meta":null},{"id":"english-1","name":"إنجليزي ١","url":null,"state":"empty","here":false,"meta":null},{"id":"community-issues","name":"قضايا مجتمعية","url":null,"state":"empty","here":false,"meta":null}]},{"id":"spec-2","name":"ثانية تخصصي","nAr":"٢","url":"y/spec-2/","current":true,"exams":null,"courses":[{"id":"obgyn-practical","name":"التمريض العملي — نسا وتوليد","url":"y/spec-2/obgyn-practical/","state":"live","here":true,"meta":"١٢ محاضرة · بنك ٣٠٤ سؤال"},{"id":"obgyn-theory","name":"تمريض نسا وتوليد — نظري","url":"y/spec-2/obgyn-theory/","state":"live","here":false,"meta":"٩ محاضرات · PDF لكل واحدة"},{"id":"obgyn-diseases","name":"أمراض نسا وتوليد","url":null,"state":"empty","here":false,"meta":null},{"id":"nursing-practice","name":"الممارسة التمريضية","url":null,"state":"empty","here":false,"meta":null},{"id":"biostatistics","name":"إحصاء حيوي","url":null,"state":"empty","here":false,"meta":null},{"id":"leadership","name":"القيادة","url":null,"state":"empty","here":false,"meta":null},{"id":"english-2","name":"إنجليزي ٢","url":null,"state":"empty","here":false,"meta":null}]}],"order":["spec-1","spec-2"],"courses":{"health-assessment-clinical":{"name":"تقييم صحي — عملي","url":"y/spec-1/health-assessment-clinical/"},"obgyn-practical":{"name":"التمريض العملي — نسا وتوليد","url":"y/spec-2/obgyn-practical/"}}};
  if (!DATA) return;

  var LEGACY_MISTAKES = 'elol-mistakes-v1';
  var MIGRATED_FLAG = 'elol:mistakes-ns-v1';
  var NS = 'elol:c:';

  function ls() {
    try { return window.localStorage; } catch (e) { return null; }
  }
  function raw(k) {
    var s = ls();
    try { return s ? s.getItem(k) : null; } catch (e) { return null; }
  }
  function put(k, v) {
    var s = ls();
    try { if (s) s.setItem(k, v); } catch (e) {}
  }
  function del(k) {
    var s = ls();
    try { if (s) s.removeItem(k); } catch (e) {}
  }
  function parse(txt, dflt) {
    try { var v = JSON.parse(txt); return v == null ? dflt : v; } catch (e) { return dflt; }
  }
  function isArr(v) { return Object.prototype.toString.call(v) === '[object Array]'; }

  var courseId = window.ELOL_COURSE_ID || DATA.defaultCourse;

  /* ---------- مساحة الأسماء ---------- */

  function nsKey(name) { return NS + courseId + ':' + name; }

  function nsGet(name, dflt) {
    var v = raw(nsKey(name));
    return v == null ? dflt : v;
  }
  function nsSet(name, value) { put(nsKey(name), value); }
  function nsDel(name) { del(nsKey(name)); }

  /* ---------- غلطاتي: مخزن لكل مادة ---------- */

  function mistakesKey(id) { return NS + id + ':mistakes-v1'; }

  function readCourse(id) {
    var v = parse(raw(mistakesKey(id)), null);
    if (v && isArr(v.items)) return v;
    return { v: 1, items: [] };
  }

  function saveCourse(id, data) {
    if (!isArr(data.items)) return;
    put(mistakesKey(id), JSON.stringify({ v: 1, items: data.items }));
  }

  /* المخزن القديم كان واحد لكل الموقع؛ بننقله مرة واحدة لمادة نسا وتوليد
     (لأنه هو اللي كان شغال وقتها) وبنسيبه مكانه كنسخة احتياطية. */
  function migrate() {
    if (raw(MIGRATED_FLAG)) return false;
    var legacy = parse(raw(LEGACY_MISTAKES), null);
    if (legacy && isArr(legacy.items) && legacy.items.length) {
      var target = readCourse(DATA.defaultCourse);
      var have = {};
      for (var i = 0; i < target.items.length; i++) have[target.items[i].id] = 1;
      for (var j = 0; j < legacy.items.length; j++) {
        var it = legacy.items[j];
        if (it && it.id && !have[it.id]) target.items.push(it);
      }
      saveCourse(DATA.defaultCourse, target);
    }
    put(MIGRATED_FLAG, '1');
    return true;
  }

  function knownCourses() {
    var out = [];
    for (var i = 0; i < DATA.years.length; i++) {
      var cs = DATA.years[i].courses || [];
      for (var j = 0; j < cs.length; j++) out.push(cs[j].id);
    }
    return out;
  }

  /* كل المواد اللي عليها غلطات، بترتيب السنين والمواد */
  function readAll() {
    migrate();
    var seen = {}, out = [], i;
    var ids = knownCourses();
    var s = ls();
    if (s) {
      try {
        for (i = 0; i < s.length; i++) {
          var k = s.key(i) || '';
          if (k.indexOf(NS) === 0 && /:mistakes-v1$/.test(k)) {
            var id = k.slice(NS.length, k.length - ':mistakes-v1'.length);
            if (ids.indexOf(id) < 0 && !seen[id]) ids.push(id);
          }
        }
      } catch (e) {}
    }
    for (i = 0; i < ids.length; i++) {
      var store = readCourse(ids[i]);
      if (!store.items.length) continue;
      seen[ids[i]] = 1;
      out.push({ course: ids[i], name: courseName(ids[i]), items: store.items });
    }
    return out;
  }

  function courseName(id) {
    if (DATA.courses[id] && DATA.courses[id].name) return DATA.courses[id].name;
    return 'مادة';
  }

  /* ---------- شريط السنين فوق الصفحة الرئيسية ---------- */

  var CHOOSE_CSS = [
    '.cy-choose{position:fixed;inset:0;z-index:2147483000;overflow:auto;background:#f2ebdf;',
    'font-family:"Cairo",-apple-system,"Helvetica Neue",Arial,sans-serif;color:#33302b;-webkit-overflow-scrolling:touch}',
    '.cy-choose-in{max-width:520px;margin:0 auto;padding:26px 16px calc(30px + env(safe-area-inset-bottom))}',
    '.cy-choose-brand{display:flex;align-items:center;gap:11px;margin-bottom:20px}',
    '.cy-choose-av{width:44px;height:44px;border-radius:50%;object-fit:cover;object-position:50% 33%;background:#efe6d8}',
    '.cy-choose-nm{display:block;font-size:20px;font-weight:700;line-height:1.2}',
    '.cy-choose-tg{display:block;margin-top:2px;font-size:11.5px;color:#6f675d}',
    '.cy-choose h1{margin:0 0 6px;font-size:26px;line-height:1.3;letter-spacing:-.01em}',
    '.cy-choose-sub{margin:0 0 16px;font-size:13.5px;line-height:1.85;color:#6f675d}',
    '.cy-choose-yr{display:block;margin-bottom:11px;padding:16px 15px;border:1px solid #e2d7c6;border-radius:18px;',
    'background:#faf4ea;color:inherit;text-decoration:none}',
    '.cy-choose-yr.is-here{border-color:#bcd5c8;background:#e9f2ec}',
    '.cy-choose-top{display:flex;align-items:center;gap:11px}',
    '.cy-choose-n{flex:none;display:grid;place-items:center;width:38px;height:38px;border-radius:12px;background:#f1e6d6;',
    'color:#2f6a56;font-size:18px;font-weight:700}',
    '.cy-choose-yr.is-here .cy-choose-n{background:#d8e9e0}',
    '.cy-choose-name{display:block;font-size:19px;font-weight:700;line-height:1.35}',
    '.cy-choose-en{display:block;font-size:11.5px;color:#9a9186;line-height:1.4}',
    '.cy-choose-meta{display:block;margin-top:4px;font-size:12.5px;color:#6f675d}',
    '.cy-choose-list{display:flex;flex-wrap:wrap;gap:5px;margin:10px 0 0;padding:0;list-style:none}',
    '.cy-choose-list li{display:inline-flex;align-items:center;gap:4px;padding:2px 9px;border:1px solid #e6dbca;border-radius:999px;background:#fdf8f0;font-size:11px;color:#6f675d}',
    '.cy-choose-li-ic{display:inline-flex;color:#2f6a56}','.cy-choose-li-ic svg{display:block}',
    '.cy-choose-note{margin:14px 0 0;font-size:12px;line-height:1.85;color:#9a9186}',
    '.cy-switch{max-width:720px;margin:0 auto;padding:10px 16px 0;font-family:"Cairo",-apple-system,Arial,sans-serif;',
    'font-size:11.5px;line-height:1.6;color:#9a9186;text-align:start}',
    '.cy-switch b{color:#2f6a56;font-weight:700}',
    '.cy-switch button{margin-inline-start:7px;padding:0;border:0;background:none;color:#2f6a56;font:inherit;',
    'font-weight:700;text-decoration:underline;text-underline-offset:.2em;cursor:pointer}'
  ].join('');

  var ICONS = {
    'question-bank': '<rect x="3.4" y="6.6" width="17.2" height="13" rx="2.2"/><path d="M7 6.6V5.1a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.5"/><path d="M8 11.2h8"/><path d="M8 15.2h5"/>',
    'health-assessment-clinical': '<path d="M6 3.5v4a4 4 0 0 0 8 0v-4"/><path d="M10 11.5v2.5a4.8 4.8 0 0 0 9.6 0v-2"/><circle cx="19.6" cy="10" r="2"/>',
    'health-assessment-theory': '<rect x="5" y="4.4" width="14" height="16" rx="2.6"/><path d="M9.4 4.4v-.6a1.4 1.4 0 0 1 1.4-1.4h2.4a1.4 1.4 0 0 1 1.4 1.4v.6"/><path d="M8.6 11h6.8"/><path d="M8.6 15h4.4"/>',
    'fundamentals': '<path d="M12 6.6C10.4 5.1 8.4 4.6 4.5 4.6v12.8c3.9 0 5.9.5 7.5 2 1.6-1.5 3.6-2 7.5-2V4.6c-3.9 0-5.9.5-7.5 2z"/><path d="M12 6.6v12.8"/>',
    'anatomy': '<circle cx="12" cy="5.4" r="2.4"/><path d="M12 7.8v6.4"/><path d="M8.2 10.4h7.6"/><path d="M9 20.4l3-6.2 3 6.2"/>',
    'physiology': '<path d="M3.4 12.6h3.4l2.1-5.8 3.1 11.2 2.4-5.4h6.2"/>',
    'biochemistry': '<path d="M10 3.4v5.4L5.7 17a2.2 2.2 0 0 0 1.9 3.4h8.8a2.2 2.2 0 0 0 1.9-3.4L14 8.8V3.4"/><path d="M8.6 3.4h6.8"/><path d="M7.5 14.6h9"/>',
    'english-1': '<path d="M3.4 18.6 8.5 5.4h1.8l5.1 13.2"/><path d="M5.6 14.4h7.6"/>',
    'english-2': '<path d="M4 5.6h9"/><path d="M8.5 5.6v2c0 3-2 5.6-4.6 6.6"/><path d="M6 9.2c.9 2 2.6 3.6 4.7 4.3"/><path d="M12.6 19.6l3.5-8.2 3.5 8.2"/><path d="M13.9 16.9h4.4"/>',
    'community-issues': '<circle cx="9" cy="8" r="3"/><path d="M3.4 20c0-3.1 2.5-5.2 5.6-5.2s5.6 2.1 5.6 5.2"/><circle cx="17.2" cy="9.6" r="2.2"/><path d="M16.2 15.3c2.5.2 4.4 2 4.4 4.7"/>',
    'obgyn-practical': '<path d="M12 20.4s-6.3-3.8-6.3-8.1A3.6 3.6 0 0 1 12 9.8a3.6 3.6 0 0 1 6.3 2.5c0 4.3-6.3 8.1-6.3 8.1z"/><path d="M6.4 12.6h3l1.3-2.2 1.6 4.4 1.4-2.2h3"/>',
    'obgyn-theory': '<path d="M5 4.6h9.4A2.4 2.4 0 0 1 16.8 7v13H7.4A2.4 2.4 0 0 1 5 17.6z"/><path d="M16.8 7h2.2v13h-2.2"/><path d="M10.9 9.4v5"/><path d="M8.4 11.9h5"/>',
    'obgyn-diseases': '<path d="M12 3.4 19 6v5.9c0 4.5-3 7.6-7 8.6-4-1-7-4.1-7-8.6V6z"/><path d="M12 9.2v5.6"/><path d="M9.2 12h5.6"/>',
    'nursing-practice': '<path d="M8.2 12.4V7a1.6 1.6 0 0 1 3.2 0v4.8"/><path d="M11.4 11.8V5.6a1.6 1.6 0 0 1 3.2 0v6.2"/><path d="M14.6 12V7.4a1.6 1.6 0 0 1 3.2 0v7.1c0 3.6-2.5 6.1-6.1 6.1s-6.1-2.5-6.1-6.1v-3a1.6 1.6 0 0 1 3.2 0"/>',
    'biostatistics': '<path d="M3.8 20.4h16.4"/><path d="M7.2 20.4v-6.2"/><path d="M12 20.4V7.8"/><path d="M16.8 20.4v-9.2"/>',
    'leadership': '<path d="M6.2 20.6V4.4"/><path d="M6.2 5h10.6l-1.9 3.7 1.9 3.7H6.2"/>'
  };
  function iconFor(id, size) {
    var d = ICONS[id] || ICONS['question-bank'];
    var s = size || 21;
    return '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" ' +
      'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>';
  }

  var AR_D = '٠١٢٣٤٥٦٧٨٩';
  function arNum(n) { return String(n).replace(/[0-9]/g, function (d) { return AR_D[+d]; }); }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function yearById(id) {
    for (var i = 0; i < DATA.years.length; i++) if (DATA.years[i].id === id) return DATA.years[i];
    return null;
  }

  function currentYear() {
    for (var i = 0; i < DATA.years.length; i++) if (DATA.years[i].current) return DATA.years[i];
    return null;
  }

  function style() {
    if (document.getElementById('cy-style')) return;
    var st = document.createElement('style');
    st.id = 'cy-style';
    st.textContent = CHOOSE_CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  function saveYear(id) {
    try { localStorage.setItem('elol:year', id); } catch (e) {}
  }

  /* ---------- اختيار السنة: أول حاجة الزائر بيشوفها ---------- */

  function chooser() {
    style();
    var old = document.querySelector('.cy-choose');
    if (old) old.parentNode.removeChild(old);

    var ov = el('div', 'cy-choose');
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-label', 'اختار سنتك');

    var box = el('div', 'cy-choose-in');

    var brand = el('div', 'cy-choose-brand');
    var img = document.createElement('img');
    img.className = 'cy-choose-av';
    img.src = DATA.root + 'assets/avatar-4-6e710b3a.jpg';
    img.alt = 'اللول';
    img.width = 44;
    img.height = 44;
    brand.appendChild(img);
    var who = el('div');
    who.appendChild(el('span', 'cy-choose-nm', 'اللول'));
    who.appendChild(el('span', 'cy-choose-tg', 'ملخصات التمريض'));
    brand.appendChild(who);
    box.appendChild(brand);

    box.appendChild(el('h1', null, 'اختار سنتك'));
    box.appendChild(el('p', 'cy-choose-sub', 'كل سنة لوحدها: موادها ومحاضراتها وملفاتها. اختار سنتك الأول، وبعد كده تلاقي موادها.'));

    for (var i = 0; i < DATA.years.length; i++) {
      (function (y) {
        var a = el('a', 'cy-choose-yr' + (y.current ? ' is-here' : ''));
        a.href = DATA.root + y.url;

        var top = el('div', 'cy-choose-top');
        top.appendChild(el('span', 'cy-choose-n', y.nAr));
        var t = el('div');
        t.appendChild(el('span', 'cy-choose-name', y.name));
        t.appendChild(el('span', 'cy-choose-en', y.en));
        var live = 0;
        for (var k = 0; k < y.courses.length; k++) if (y.courses[k].state === 'live') live++;
        t.appendChild(el('span', 'cy-choose-meta',
          (y.courses.length ? arNum(y.courses.length) + ' مواد' : 'لسه مفيش مواد') +
          (live ? ' · ' + arNum(live) + ' جاهزة' : '')));
        top.appendChild(t);
        a.appendChild(top);

        if (y.courses.length) {
          var ul = el('ul', 'cy-choose-list');
          for (var j = 0; j < y.courses.length && j < 4; j++) {
            var li = el('li', null, null);
            var isp = el('span', 'cy-choose-li-ic', null);
            isp.innerHTML = iconFor(y.courses[j].id, 12);
            li.appendChild(isp);
            li.appendChild(el('span', null, y.courses[j].name));
            ul.appendChild(li);
          }
          if (y.courses.length > 4) ul.appendChild(el('li', null, 'و' + arNum(y.courses.length - 4) + ' كمان'));
          a.appendChild(ul);
        }

        a.addEventListener('click', function (ev) {
          /* كل كارت بيفتح صفحة سنته هو، حتى لو هي السنة اللي إحنا فيها،
             عشان الضغطة الأولى ما تفتحش صفحة سنة تانية. */
          ev.preventDefault();
          saveYear(y.id);
          window.location.href = DATA.root + '?year=' + y.id;
        });
        box.appendChild(a);
      })(DATA.years[i]);
    }

    box.appendChild(el('p', 'cy-choose-note', 'الموقع مجاني، والدخول بالاسم بس. تقدر تبدّل السنة في أي وقت.'));
    ov.appendChild(box);
    document.body.appendChild(ov);
  }

  function enter() {
    var ov = document.querySelector('.cy-choose');
    if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
    switchLine();
    try { window.scrollTo(0, 0); } catch (e) {}
  }

  function switchLine() {
    if (document.querySelector('.cy-switch')) return;
    var m = /[?&]year=([a-z0-9-]+)/.exec(window.location.search || '');
    var here = (m && yearById(m[1])) || currentYear();
    if (!here) return;
    style();
    var p = el('p', 'cy-switch');
    p.appendChild(document.createTextNode('السنة: '));
    p.appendChild(el('b', null, here.name));
    var other = null;
    for (var i = 0; i < DATA.years.length; i++) if (DATA.years[i].id !== here.id) other = DATA.years[i];
    if (other) {
      var b = el('button', null, 'روح لـ' + other.name);
      b.type = 'button';
      b.addEventListener('click', function () {
        saveYear(other.id);
        window.location.href = DATA.root + '?year=' + other.id;
      });
      p.appendChild(b);
    }
    var root = document.getElementById('root');
    if (root && root.parentNode) root.parentNode.insertBefore(p, root);
    else document.body.insertBefore(p, document.body.firstChild);
  }

  /* ---------- نفس الصفحة الرئيسية، بس بسنة تانية ---------- */

  var YEAR_GROUP_LABELS = ['قبل ما تبدأ', 'دوّر في المحاضرات', 'الفهرس', 'عن المحاضرات', 'قبل الامتحان'];

  function groupByLabel(label) {
    var labels = document.querySelectorAll('.shim-group-label');
    for (var i = 0; i < labels.length; i++) {
      if ((labels[i].textContent || '').trim() === label) {
        return labels[i].closest('.shim-group') || labels[i].parentElement;
      }
    }
    return null;
  }

  function courseIcon(id) {
    return iconFor(id, 22);
  }

  function paintCourses(y) {
    var grid = document.querySelector('.ll-subjects .ll-subj-grid');
    if (!grid) return;
    var want = y.courses.map(function (c) { return c.name; }).join('|');
    if (grid.getAttribute('data-cy-year') === want) return;
    grid.textContent = '';
    for (var i = 0; i < y.courses.length; i++) {
      (function (c) {
        var ready = c.state === 'live' && c.url;
        var el2 = document.createElement(ready ? 'a' : 'div');
        el2.className = 'll-subj' + (ready ? ' is-ready' : ' is-soon');
        if (ready) {
          el2.href = DATA.root + c.url;
          el2.setAttribute('aria-label', c.name);
        }
        var ic = document.createElement('span');
        ic.className = 'll-subj-ic';
        ic.setAttribute('aria-hidden', 'true');
        ic.innerHTML = courseIcon(c.id);
        var tx = document.createElement('span');
        tx.className = 'll-subj-tx';
        var b = document.createElement('b');
        b.textContent = c.name;
        var sp = document.createElement('span');
        sp.textContent = ready ? (c.meta || 'مفتوحة') : 'قريبًا';
        tx.appendChild(b);
        tx.appendChild(sp);
        el2.appendChild(ic);
        el2.appendChild(tx);
        grid.appendChild(el2);
      })(y.courses[i]);
    }
    grid.setAttribute('data-cy-year', want);
  }

  function paintHeader(y) {
    var t = document.querySelector('.shim-header-title');
    var f = document.querySelector('.shim-header-fact');
    var n = document.querySelector('.shim-header-intro');
    if (t && t.textContent !== y.name) t.textContent = y.name;
    if (f) {
      var live = 0;
      for (var i = 0; i < y.courses.length; i++) if (y.courses[i].state === 'live') live++;
      var fact = arNum(y.courses.length) + ' مواد' + (live ? ' · ' + arNum(live) + ' جاهزة' : '');
      if (f.textContent !== fact) f.textContent = fact;
    }
    if (n) {
      var intro = 'مواد السنة كلها في مكان واحد: افتح المادة تلاقي محاضراتها وملفاتها وأسئلتها.';
      if (n.textContent !== intro) n.textContent = intro;
    }
  }

  function paintExams(y) {
    var sec = document.querySelector('.ll-exam-section');
    if (!sec || !y.exams || !y.exams.rows) return;
    if (sec.getAttribute('data-cy-year') === y.id) return;
    var grid = sec.querySelector('.ll-exam-grid');
    if (!grid) return;
    grid.textContent = '';
    for (var i = 0; i < y.exams.rows.length; i++) {
      (function (r) {
        var card = document.createElement('article');
        card.className = 'll-exam-card';
        var top = document.createElement('div');
        top.className = 'll-exam-card-top';
        var dg = document.createElement('div');
        dg.className = 'll-exam-date-group';
        var w = document.createElement('span');
        w.className = 'll-exam-weekday';
        w.textContent = r.w;
        var d = document.createElement('span');
        d.className = 'll-exam-date';
        d.textContent = arNum(r.date);
        dg.appendChild(w);
        dg.appendChild(d);
        var pill = document.createElement('span');
        pill.className = 'll-exam-time';
        pill.textContent = r.dur;
        top.appendChild(dg);
        top.appendChild(pill);
        var subj = document.createElement('p');
        subj.className = 'll-exam-subject';
        subj.textContent = r.subject;
        var place = document.createElement('p');
        place.className = 'll-exam-place';
        var pb = document.createElement('b');
        pb.textContent = 'المكان';
        var ps = document.createElement('span');
        ps.textContent = r.place;
        place.appendChild(pb);
        place.appendChild(ps);
        card.appendChild(top);
        card.appendChild(subj);
        card.appendChild(place);
        grid.appendChild(card);
      })(y.exams.rows[i]);
    }
    sec.setAttribute('data-cy-year', y.id);
  }

  function hide(node) {
    if (node && node.style.display !== 'none') node.style.display = 'none';
  }

  function applyYear() {
    var m = /[?&]year=([a-z0-9-]+)/.exec(window.location.search || '');
    if (!m) return;
    var y = null;
    for (var i = 0; i < DATA.years.length; i++) if (DATA.years[i].id === m[1]) y = DATA.years[i];
    if (!y) return;
    if (!document.querySelector('.ll-subjects')) return; /* لسه الصفحة ما اتعملتش */

    /* الصفحة الافتراضية هي سنة تانية زي ما هي: مفيش أي تحويل عليها */
    var here = currentYear();
    if (here && here.id === y.id) {
      var sw0 = document.querySelector('.cy-switch b');
      if (sw0 && sw0.textContent !== y.name) sw0.textContent = y.name;
      document.documentElement.setAttribute('data-elol-year', y.id);
      return;
    }

    paintHeader(y);
    paintCourses(y);
    paintExams(y);

    /* البلوكات اللي بتاعة محاضرات المادة الواحدة */
    hide(document.querySelector('.ll-lectures-group'));
    hide(document.getElementById('ll-lectures'));
    for (var j = 0; j < YEAR_GROUP_LABELS.length; j++) hide(groupByLabel(YEAR_GROUP_LABELS[j]));
    /* اسم السنة في سطر التنقل، وحاسبة موعد الولادة مالهاش لازمة في أولى */
    var sw = document.querySelector('.cy-switch b');
    if (sw && sw.textContent !== y.name) sw.textContent = y.name;
    hide(document.querySelector('.lst-btn.ed-open'));

    var tools = document.querySelector('.ll-tools');
    if (tools) {
      var pts = tools.querySelector('[data-ll-points], .ll-points-btn');
      if (pts) hide(pts);
    }
    document.documentElement.setAttribute('data-elol-year', y.id);
  }

  /* ---------- التشغيل ---------- */

  function isHome() {
    var p = window.location.pathname;
    return p === DATA.root || p === DATA.root + 'index.html';
  }

  migrate();

  function boot() {
    if (!document.body || !isHome()) return;
    var saved = null;
    try { saved = localStorage.getItem('elol:year'); } catch (e) {}
    var q = window.location.search || '';
    var yearParam = /[?&]year=/.test(q);
    var fromCourse = /[?&]in=1/.test(q);
    /* السنة المحفوظة بتتفتح في شريط التبديل بس — مفيش تحويل،
       عشان الصفحة الرئيسية (القرآن والجدول ومواعيد الصلاة) تفضل تظهر دايماً */
    if (!saved && !fromCourse && !yearParam) chooser();
    else switchLine();
    if (yearParam) {
      applyYear();
      if (window.MutationObserver) {
        var pending = 0;
        new MutationObserver(function () {
          if (pending) return;
          pending = setTimeout(function () { pending = 0; try { applyYear(); } catch (e) {} }, 250);
        }).observe(document.body, { childList: true, subtree: true });
      }
      setTimeout(applyYear, 900);
      setTimeout(applyYear, 2000);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.ELOL = {
    v: 1,
    data: DATA,
    courseId: courseId,
    key: nsKey,
    get: nsGet,
    set: nsSet,
    remove: nsDel,
    mistakesKey: mistakesKey,
    courseName: courseName,
    mistakes: {
      readCourse: readCourse,
      saveCourse: saveCourse,
      readAll: readAll,
      migrate: migrate
    }
  };
})();

;
/* ===== mistakes-v1.js ===== */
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

;
/* ===== lecture-pages-v1.js ===== */
/* إلول — لينك صفحة المحاضرة جوه كارت كل محاضرة.
   الصفحة نفسها HTML ثابت في l/NN-slug/ (بدون جافاسكربت)، والسكربت ده بس
   بيحط اللينك في الكارت عشان الزائر يلاقيها. */
(function () {
  'use strict';

  var SLUG = {
    '01': 'antenatal-assessment',
    '02': 'pitting-edema',
    '03': 'urine-analysis',
    '04': 'partograph',
    '05': 'magnesium-sulfate',
    '06': 'oxytocin',
    '07': 'perineal-care',
    '08': 'breast-care',
    '09': 'deep-tendon-reflexes',
    '10': 'immediate-care-of-the-newborn',
    '11': 'uterine-massage',
    '12': 'practical-rounds'
  };

  function pageUrl(n) {
    return new URL('l/' + n + '-' + SLUG[n] + '/', document.baseURI).href;
  }

  function makeLink(n) {
    var a = document.createElement('a');
    a.className = 'elol-lecture-page';
    a.href = pageUrl(n);
    a.setAttribute('rel', 'noopener');
    var t = document.createElement('span');
    t.textContent = 'صفحة المحاضرة';
    var arrow = document.createElement('span');
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '↗';
    a.appendChild(t);
    a.appendChild(arrow);
    return a;
  }

  function sync() {
    var cards = document.querySelectorAll('.ll-card');
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      var id = card.id || '';
      var n = id.charAt(0) === 'l' ? id.slice(1) : '';
      if (!/^\d{2}$/.test(n) || !SLUG[n]) continue;
      if (card.querySelector('.elol-lecture-page')) continue;
      var topics = card.querySelector('.ll-topics');
      if (!topics || !topics.parentNode) continue;
      topics.parentNode.insertBefore(makeLink(n), topics.nextSibling);
    }
  }

  var pending = 0;
  function schedule() {
    if (pending) return;
    pending = setTimeout(function () {
      pending = 0;
      try { sync(); } catch (e) {}
    }, 150);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', schedule);
  } else {
    schedule();
  }
  if (window.MutationObserver) {
    new MutationObserver(schedule).observe(document.documentElement, {
      childList: true, subtree: true
    });
  }
  setInterval(function () { try { sync(); } catch (e) {} }, 2000);
})();

;
/* ===== quran.js ===== */
/* إلول — قرآن كريم
   بطاقة في أول الصفحة بتفتح مشغّل تلاوة: تختار القارئ والسورة وتسمع.
   الصوت من mp3quran.net (سورة كاملة لكل قارئ) — مش ملفات مرفوعة على الموقع. */
(function () {
  'use strict';

  var SURAHS=["الفاتحة", "البقرة", "آل عمران", "النساء", "المائدة", "الأنعام", "الأعراف", "الأنفال", "التوبة", "يونس", "هود", "يوسف", "الرعد", "ابراهيم", "الحجر", "النحل", "الإسراء", "الكهف", "مريم", "طه", "الأنبياء", "الحج", "المؤمنون", "النور", "الفرقان", "الشعراء", "النمل", "القصص", "العنكبوت", "الروم", "لقمان", "السجدة", "الأحزاب", "سبإ", "فاطر", "يس", "الصافات", "ص", "الزمر", "غافر", "فصلت", "الشورى", "الزخرف", "الدخان", "الجاثية", "الأحقاف", "محمد", "الفتح", "الحجرات", "ق", "الذاريات", "الطور", "النجم", "القمر", "الرحمن", "الواقعة", "الحديد", "المجادلة", "الحشر", "الممتحنة", "الصف", "الجمعة", "المنافقون", "التغابن", "الطلاق", "التحريم", "الملك", "القلم", "الحاقة", "المعارج", "نوح", "الجن", "المزمل", "المدثر", "القيامة", "الانسان", "المرسلات", "النبإ", "النازعات", "عبس", "التكوير", "الإنفطار", "المطففين", "الإنشقاق", "البروج", "الطارق", "الأعلى", "الغاشية", "الفجر", "البلد", "الشمس", "الليل", "الضحى", "الشرح", "التين", "العلق", "القدر", "البينة", "الزلزلة", "العاديات", "القارعة", "التكاثر", "العصر", "الهمزة", "الفيل", "قريش", "الماعون", "الكوثر", "الكافرون", "النصر", "المسد", "الإخلاص", "الفلق", "الناس"];
var RECITERS=[{n:"محمد صديق المنشاوي",s:"https://cdn.mp3quran.net/audio/muhammad-minshawi/r1/"},
{n:"عبدالباسط عبدالصمد",s:"https://cdn.mp3quran.net/audio/abdulbasit-abdulsamad/r3/"},
{n:"محمود خليل الحصري",s:"https://cdn.mp3quran.net/audio/mahmoud-husary/r1/"},
{n:"أحمد نعينع",s:"https://cdn.mp3quran.net/audio/ahmad-naina/r1/"},
{n:"محمد الطبلاوي",s:"https://cdn.mp3quran.net/audio/muhammad-tablawi/r1/"},
{n:"محمود علي البنا",s:"https://cdn.mp3quran.net/audio/mahmoud-banna/r1/"},
{n:"إسلام صبحي",s:"https://cdn.mp3quran.net/audio/islam-sobhi/r1/",a:[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 38, 41, 42, 43, 44, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114]},
{n:"علي حجاج السويسي",s:"https://cdn.mp3quran.net/audio/ali-souissi/r1/"},
{n:"محمد رفعت",s:"https://cdn.mp3quran.net/audio/muhammad-refaat/r1/",a:[1, 10, 11, 12, 17, 18, 19, 20, 48, 54, 55, 56, 69, 72, 73, 75, 76, 77, 78, 79, 81, 82, 83, 85, 86, 87, 88, 89, 96, 98, 100]},
{n:"عبدالرحمن الشحات",s:"https://cdn.mp3quran.net/audio/abdulrahman-shahat/r1/"},
{n:"مشاري العفاسي",s:"https://cdn.mp3quran.net/audio/mishary-alafasy/r1/"},
{n:"ياسر الدوسري",s:"https://cdn.mp3quran.net/audio/yasser-dosari/r1/"},
{n:"ناصر القطامي",s:"https://cdn.mp3quran.net/audio/nasser-qatami/r1/"},
{n:"عبدالرحمن السديس",s:"https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/"},
{n:"سعود الشريم",s:"https://cdn.mp3quran.net/audio/saud-shuraim/r1/"},
{n:"أحمد بن علي العجمي",s:"https://cdn.mp3quran.net/audio/ahmad-ajmi/r1/"},
{n:"سعد الغامدي",s:"https://cdn.mp3quran.net/audio/saad-ghamdi/r1/"},
{n:"هاني الرفاعي",s:"https://cdn.mp3quran.net/audio/hani-rifai/r1/"},
{n:"ماهر المعيقلي",s:"https://cdn.mp3quran.net/audio/maher-muaiqly/r1/"},
{n:"شيخ أبو بكر الشاطري",s:"https://cdn.mp3quran.net/audio/abubakr-shatri/r1/"},
{n:"عبدالله عواد الجهني",s:"https://cdn.mp3quran.net/audio/abdullah-juhani/r1/"},
{n:"علي بن عبدالرحمن الحذيفي",s:"https://cdn.mp3quran.net/audio/ali-hudhaifi/r1/"}];


  var KEY = 'elol-quran-v1';
  var card = null;
  var sheet = null;
  var audio = null;
  var recSel = null;
  var suraSel = null;
  var playBtn = null;
  var seek = null;
  var tNow = null;
  var tAll = null;
  var nowLine = null;
  var note = null;
  var offlineHint = null;
  var offlineCheckId = 0;
  var prevBtn = null;
  var nextBtn = null;
  var state = { r: 0, s: 1 };

  function $(sel, root) { return (root || document).querySelector(sel); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function pad3(n) { n = String(n); while (n.length < 3) n = '0' + n; return n; }
  function fmt(sec) {
    if (!isFinite(sec) || sec < 0) sec = 0;
    sec = Math.floor(sec);
    var m = Math.floor(sec / 60), s = sec % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }

  /* ---------- البيانات ---------- */

  function reciters() { return RECITERS; }
  function surahsOf(r) {
    if (r.a) return r.a;
    var out = [];
    for (var i = 1; i <= 114; i++) out.push(i);
    return out;
  }
  function surahName(n) { return SURAHS[n - 1] || ('سورة ' + n); }
  function urlFor(r, s) { return r.s + pad3(s) + '.mp3'; }

  function readSaved() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return;
      var v = JSON.parse(raw);
      if (typeof v.r === 'number' && v.r >= 0 && v.r < RECITERS.length) state.r = v.r;
      if (typeof v.s === 'number') state.s = v.s;
    } catch (e) {}
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }

  /* ---------- واجهة البطاقة ---------- */

  function iconSvg() {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 32 32');
    svg.setAttribute('width', '30');
    svg.setAttribute('height', '30');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.7');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    var parts = [
      ['path', { d: 'M16 9.4c-1.9-1.6-4.4-2.2-7.6-2.2v14.6c3.2 0 5.7.6 7.6 2.2 1.9-1.6 4.4-2.2 7.6-2.2V7.2c-3.2 0-5.7.6-7.6 2.2z' }],
      ['path', { d: 'M16 9.4v14.6' }],
      ['path', { d: 'M16 6.2c.9-1.4 2.2-2.2 3.9-2.2 2 0 3.6 1.6 3.6 3.6 0 1.3-.7 2.4-1.7 3' }],
      ['path', { d: 'M11.6 12.6h2.2M11.6 16h2.2M18.2 12.6h2.2M18.2 16h2.2' }]
    ];
    for (var i = 0; i < parts.length; i++) {
      var p = document.createElementNS('http://www.w3.org/2000/svg', parts[i][0]);
      for (var k in parts[i][1]) p.setAttribute(k, parts[i][1][k]);
      svg.appendChild(p);
    }
    return svg;
  }

  function buildCard() {
    var wrap = el('div', 'lq-card');
    var btn = el('button', 'lq-btn');
    btn.type = 'button';
    btn.setAttribute('aria-label', 'قرآن كريم — اختار القارئ والسورة واسمع التلاوة');

    var ico = el('span', 'lq-ico');
    ico.setAttribute('aria-hidden', 'true');
    ico.appendChild(iconSvg());

    var txt = el('span', 'lq-txt');
    txt.appendChild(el('b', null, 'قرآن كريم'));
    txt.appendChild(el('small', null, 'اختار القارئ والسورة واسمع · ' + ar(RECITERS.length) + ' قارئ'));

    var arrow = el('span', 'lq-arrow', '▶');
    arrow.setAttribute('aria-hidden', 'true');

    btn.appendChild(ico);
    btn.appendChild(txt);
    btn.appendChild(arrow);
    btn.addEventListener('click', openSheet);
    wrap.appendChild(btn);
    return wrap;
  }

  /* ---------- المشغّل ---------- */

  function buildSheet() {
    var wrap = el('div', 'lq-sheet');
    wrap.hidden = true;
    wrap.setAttribute('dir', 'rtl');

    var back = el('div', 'lq-backdrop');
    back.addEventListener('click', closeSheet);

    var panel = el('div', 'lq-panel');
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-label', 'قرآن كريم');

    var head = el('div', 'lq-head');
    head.appendChild(el('b', null, 'قرآن كريم'));
    var x = el('button', 'lq-x', '×');
    x.type = 'button';
    x.setAttribute('aria-label', 'اقفل المشغّل');
    x.addEventListener('click', closeSheet);
    head.appendChild(x);

    var fields = el('div', 'lq-fields');

    var f1 = el('label', 'lq-field');
    f1.appendChild(el('span', null, 'القارئ'));
    recSel = document.createElement('select');
    recSel.className = 'lq-rec';
    recSel.setAttribute('aria-label', 'اختار القارئ');
    for (var i = 0; i < RECITERS.length; i++) {
      var o = document.createElement('option');
      o.value = String(i);
      o.textContent = RECITERS[i].n;
      recSel.appendChild(o);
    }
    f1.appendChild(recSel);

    var f2 = el('label', 'lq-field');
    f2.appendChild(el('span', null, 'السورة'));
    suraSel = document.createElement('select');
    suraSel.className = 'lq-sura';
    suraSel.setAttribute('aria-label', 'اختار السورة');
    f2.appendChild(suraSel);

    fields.appendChild(f1);
    fields.appendChild(f2);

    nowLine = el('p', 'lq-now');
    nowLine.setAttribute('aria-live', 'polite');

    var bar = el('div', 'lq-playbar');
    playBtn = el('button', 'lq-play', '▶');
    playBtn.type = 'button';
    playBtn.setAttribute('aria-label', 'شغّل التلاوة');
    playBtn.addEventListener('click', togglePlay);

    var seekwrap = el('div', 'lq-seekwrap');
    seek = document.createElement('input');
    seek.type = 'range';
    seek.className = 'lq-seek';
    seek.min = '0';
    seek.max = '1000';
    seek.value = '0';
    seek.setAttribute('aria-label', 'مكان التشغيل في السورة');
    var times = el('div', 'lq-times');
    tNow = el('span', 'lq-t', '0:00');
    tAll = el('span', 'lq-t2', '0:00');
    times.appendChild(tNow);
    times.appendChild(tAll);
    seekwrap.appendChild(seek);
    seekwrap.appendChild(times);

    bar.appendChild(playBtn);
    bar.appendChild(seekwrap);

    var skips = el('div', 'lq-skips');
    prevBtn = el('button', 'lq-skip', 'السورة اللي قبلها');
    prevBtn.type = 'button';
    nextBtn = el('button', 'lq-skip', 'السورة اللي بعدها');
    nextBtn.type = 'button';
    prevBtn.addEventListener('click', function () { step(-1); });
    nextBtn.addEventListener('click', function () { step(1); });
    skips.appendChild(prevBtn);
    skips.appendChild(nextBtn);

    note = el('p', 'lq-note');
    note.hidden = true;
    offlineHint = el('p', 'lq-offline-hint', 'متاحة من غير نت');
    offlineHint.hidden = true;

    audio = document.createElement('audio');
    audio.className = 'lq-audio';
    audio.preload = 'none';
    audio.setAttribute('playsinline', '');

    panel.appendChild(head);
    panel.appendChild(fields);
    panel.appendChild(nowLine);
    panel.appendChild(bar);
    panel.appendChild(skips);
    panel.appendChild(note);
    panel.appendChild(offlineHint);
    panel.appendChild(audio);

    wrap.appendChild(back);
    wrap.appendChild(panel);

    recSel.addEventListener('change', function () {
      state.r = Number(recSel.value) || 0;
      fillSurahs();
      var list = surahsOf(RECITERS[state.r]);
      if (list.indexOf(state.s) === -1) state.s = list[0];
      suraSel.value = String(state.s);
      save();
      load(false);
    });
    suraSel.addEventListener('change', function () {
      state.s = Number(suraSel.value) || 1;
      save();
      load(true);
    });

    audio.addEventListener('loadedmetadata', function () {
      tAll.textContent = fmt(audio.duration);
      paint();
      checkOffline();
    });
    audio.addEventListener('timeupdate', function () {
      if (!audio.duration || !isFinite(audio.duration)) return;
      seek.value = String(Math.round((audio.currentTime / audio.duration) * 1000));
      tNow.textContent = fmt(audio.currentTime);
    });
    audio.addEventListener('play', function () { paint(); setMedia(); checkOffline(); });
    audio.addEventListener('pause', paint);
    audio.addEventListener('ended', function () {
      paint();
      checkOffline();
      var list = surahsOf(RECITERS[state.r]);
      var i = list.indexOf(state.s);
      if (i > -1 && i < list.length - 1) step(1);
    });
    audio.addEventListener('waiting', function () { say('بيحمّل…', false); });
    audio.addEventListener('playing', function () {
      hideNote();
      checkOffline();
      window.setTimeout(checkOffline, 1800);
      window.setTimeout(checkOffline, 7000);
    });
    audio.addEventListener('error', function () {
      if (!audio.getAttribute('src')) return;
      say(navigator.onLine === false
        ? 'التلاوة محتاجة نت. أول ما النت يرجع هتشتغل.'
        : 'الصوت مش راضي يشتغل. جرّب قارئ تاني أو افتح الصفحة تاني.', true);
      paint();
    });
    seek.addEventListener('input', function () {
      if (!audio.duration || !isFinite(audio.duration)) return;
      audio.currentTime = (Number(seek.value) / 1000) * audio.duration;
      tNow.textContent = fmt(audio.currentTime);
    });

    syncSheet();
    return wrap;
  }

  function fillSurahs() {
    var list = surahsOf(RECITERS[state.r]);
    suraSel.innerHTML = '';
    for (var i = 0; i < list.length; i++) {
      var o = document.createElement('option');
      o.value = String(list[i]);
      o.textContent = 'سورة ' + surahName(list[i]);
      suraSel.appendChild(o);
    }
  }

  function syncSheet() {
    if (!recSel || !suraSel) return;
    recSel.value = String(state.r);
    fillSurahs();
    var list = surahsOf(RECITERS[state.r]);
    if (list.indexOf(state.s) === -1) state.s = list[0];
    suraSel.value = String(state.s);
    paint();
  }

  function paint() {
    var playing = audio && !audio.paused && !audio.ended;
    if (playBtn) {
      playBtn.textContent = playing ? '❚❚' : '▶';
      playBtn.setAttribute('aria-label', playing ? 'وقّف التلاوة' : 'شغّل التلاوة');
    }
    var r = RECITERS[state.r];
    var list = surahsOf(r);
    var i = list.indexOf(state.s);
    if (prevBtn) prevBtn.disabled = i <= 0;
    if (nextBtn) nextBtn.disabled = i < 0 || i >= list.length - 1;
    if (nowLine) {
      nowLine.innerHTML = '';
      nowLine.appendChild(el('b', null, 'سورة ' + surahName(state.s)));
      nowLine.appendChild(document.createTextNode(' — ' + r.n));
    }
  }

  function say(msg, bad) {
    if (!note) return;
    note.textContent = msg;
    note.hidden = false;
    note.className = 'lq-note' + (bad ? ' is-bad' : '');
  }
  function hideNote() { if (note) note.hidden = true; }

  function proxyUrl(path, r, s) {
    var proxy = new URL(path, document.baseURI);
    proxy.searchParams.set('src', urlFor(r, s));
    return proxy.href;
  }

  function audioSrc(r, s) {
    if (!navigator.serviceWorker || !navigator.serviceWorker.controller) return urlFor(r, s);
    return proxyUrl('./__quran-audio', r, s);
  }

  function checkOffline() {
    if (!offlineHint) return;
    var id = ++offlineCheckId;
    offlineHint.hidden = true;
    if (!navigator.serviceWorker || !navigator.serviceWorker.controller) return;
    fetch(proxyUrl('./__quran-audio-status', RECITERS[state.r], state.s), { cache: 'no-store' })
      .then(function (response) { return response.ok ? response.json() : null; })
      .then(function (result) {
        if (id === offlineCheckId) offlineHint.hidden = !(result && result.available);
      })
      .catch(function () {});
  }

  function setMedia() {
    try {
      if (!('mediaSession' in navigator)) return;
      var r = RECITERS[state.r];
      navigator.mediaSession.metadata = new window.MediaMetadata({
        title: 'سورة ' + surahName(state.s),
        artist: r.n,
        album: 'القرآن الكريم'
      });
    } catch (e) {}
  }

  function load(autoplay) {
    var r = RECITERS[state.r];
    hideNote();
    audio.setAttribute('src', audioSrc(r, state.s));
    audio.load();
    paint();
    checkOffline();
    if (autoplay) play();
  }

  function play() {
    pausePageMedia(audio);
    var p;
    try { p = audio.play(); } catch (e) { say('الصوت مش راضي يشتغل.', true); return; }
    if (p && typeof p.then === 'function') {
      p.catch(function () {
        say('الصوت مش راضي يشتغل. دوس زرار التشغيل تاني.', true);
        paint();
      });
    }
  }

  function togglePlay() {
    if (audio.paused || audio.ended) play();
    else audio.pause();
  }

  function step(d) {
    var list = surahsOf(RECITERS[state.r]);
    var i = list.indexOf(state.s);
    if (i === -1) i = 0;
    var j = i + d;
    if (j < 0 || j >= list.length) return;
    state.s = list[j];
    suraSel.value = String(state.s);
    save();
    load(true);
  }

  function pausePageMedia(except) {
    var media = document.querySelectorAll('audio, video');
    for (var i = 0; i < media.length; i++) {
      var m = media[i];
      if (m === except) continue;
      if (!m.paused) { try { m.pause(); } catch (e) {} }
    }
  }

  function openSheet() {
    if (!sheet) return;
    if (!suraSel || !suraSel.options.length) syncSheet();
    if (!audio.getAttribute('src')) load(false);
    sheet.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    try { sheet.querySelector('.lq-panel').scrollTop = 0; } catch (e) {}
  }

  function closeSheet() {
    if (!sheet) return;
    sheet.hidden = true;
    document.documentElement.style.overflow = '';
    if (audio && !audio.paused) audio.pause();
  }

  /* ---------- التركيب في الصفحة ---------- */

  var mountedOn = null;

  function tick() {
    var slot = document.querySelector('.ll-quran-slot');
    if (!slot) { mountedOn = null; return; }
    if (slot === mountedOn && slot.firstChild) return;
    if (!card) card = buildCard();
    if (!sheet) sheet = buildSheet();
    slot.appendChild(card);
    if (sheet.parentNode !== document.body) document.body.appendChild(sheet);
    mountedOn = slot;
  }

  var queued = false;
  function schedule() {
    if (queued) return;
    queued = true;
    var run = function () { queued = false; tick(); };
    if (window.requestAnimationFrame) window.requestAnimationFrame(run);
    else window.setTimeout(run, 60);
  }

  function init() {
    readSaved();
    tick();
    if (navigator.serviceWorker) {
      navigator.serviceWorker.addEventListener('controllerchange', function () {
        checkOffline();
        if (audio && audio.paused && audio.getAttribute('src') &&
            audio.getAttribute('src').indexOf('/__quran-audio') === -1) load(false);
      });
    }
    if (window.MutationObserver) {
      new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    }
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && sheet && !sheet.hidden) closeSheet();
    });
    syncSheet();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

;
/* ===== extras-v5-review-v2.js ===== */
/* إلول — طبقة v5 (جافاسكريبت): سطر التعريف في أول شاشة، اللينك القصير في
   المشاركة، ودعوة تثبيت الموقع على شاشة الموبايل.
   كل حاجة هنا بتزوّد على الصفحة اللي موجودة — مفيش تغيير في التصميم. */
(function () {
  'use strict';

  var SHORT = 'https://is.gd/elolnursing';
  var SHORT_LABEL = 'is.gd/elolnursing';
  var ABOUT_LINE = 'أولى تخصص وتانية تخصص بملفات PDF وفيديوهات. كمان اللول / ELOL Nursing.';
  var ABOUT_OLD = '12 محاضرة تمريض عملي بملفات PDF وفيديوهات.';
  var FIRST_LINE = 'أولى تخصص وتانية تخصص بملفات PDF وفيديوهات';
  var A2HS_KEY = 'll-a2hs-v1';
  var APK_URL = 'https://github.com/alaamohamed142007-png/elol/releases/download/android-1.0.0/elol-nursing-1.0.0.apk';
  var A2HS_SHOWN = 'll-a2hs-shown-v1';

  /* ---------- 1) السطر الواضح في أول شاشة ---------- */

  function addFirstLine() {
    var gate = document.querySelector('.ll-intro-inner');
    if (!gate || gate.querySelector('.ll-first-line')) return;
    var name = gate.querySelector('.ll-intro-name');
    var p = document.createElement('p');
    p.className = 'll-first-line';
    p.textContent = FIRST_LINE;
    if (name) {
      gate.insertBefore(p, name.nextSibling);
    } else {
      gate.insertBefore(p, gate.firstChild);
    }
  }

  /* سطر التعريف جوه بوابة الاسم لسه بيقول ١٢ محاضرة — الموقع بقى سنتين */
  function fixGateAbout() {
    var p = document.querySelector('.ll-gate-about');
    if (!p || p.getAttribute('data-cy-about') === '1') return;
    var strong = p.querySelector('strong');
    p.textContent = '';
    if (strong) p.appendChild(strong);
    p.appendChild(document.createTextNode(ABOUT_LINE));
    p.setAttribute('data-cy-about', '1');
  }

  /* ---------- 2) اللينك القصير في المشاركة ---------- */

  function swapUrl(text) {
    return String(text || '').replace(/https?:\/\/[^\s]+/g, SHORT);
  }

  function shortShares() {
    var btns = document.querySelectorAll('.ll-share-btn');
    for (var i = 0; i < btns.length; i++) {
      var a = btns[i];
      var href = a.getAttribute('href') || '';
      if (href.indexOf('wa.me/?text=') > -1) {
        var raw = href.slice(href.indexOf('wa.me/?text=') + 'wa.me/?text='.length);
        var text;
        try { text = decodeURIComponent(raw); } catch (e) { continue; }
        var next = 'https://wa.me/?text=' + encodeURIComponent(swapUrl(text));
        if (next !== href) a.setAttribute('href', next);
      } else if (href.indexOf('t.me/share/url') > -1) {
        try {
          var u = new URL(href);
          var t = u.searchParams.get('text') || '';
          u.searchParams.set('url', SHORT);
          u.searchParams.set('text', swapUrl(t).replace(SHORT, '').replace(/\s+$/, '') || 'محاضرات التمريض العملي');
          var out = u.toString();
          if (out !== href) a.setAttribute('href', out);
        } catch (e) {}
      }
    }
  }

  function addShortLabel() {
    var row = document.querySelector('.ll-share');
    if (!row || document.querySelector('.ll-share-short')) return;
    var p = document.createElement('p');
    p.className = 'll-share-short';
    var a = document.createElement('a');
    a.href = SHORT;
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = SHORT_LABEL;
    p.appendChild(document.createTextNode('اللينك القصير للمشاركة: '));
    p.appendChild(a);
    row.parentNode.insertBefore(p, row.nextSibling);
  }

  /* ---------- 3) دعوة تثبيت الموقع على الشاشة ---------- */

  var deferred = null;
  var bar = null;
  var timer = 0;

  function isStandalone() {
    if (window.navigator.standalone === true) return true;
    try {
      if (!window.matchMedia) return false;
      return !!(window.matchMedia('(display-mode: standalone)').matches ||
        window.matchMedia('(display-mode: fullscreen)').matches ||
        window.matchMedia('(display-mode: minimal-ui)').matches);
    } catch (e) {
      return false;
    }
  }

  function wasDismissed() {
    try { return window.localStorage.getItem(A2HS_KEY) === 'off'; } catch (e) { return false; }
  }

  function remember() {
    try { window.localStorage.setItem(A2HS_KEY, 'off'); } catch (e) {}
  }

  /* الدعوة تظهر مرة واحدة بس لكل زائر — بعد ما تظهر بنفتكرها */
  function wasShown() {
    try { return window.localStorage.getItem(A2HS_SHOWN) === '1'; } catch (e) { return false; }
  }

  function markShown() {
    try { window.localStorage.setItem(A2HS_SHOWN, '1'); } catch (e) {}
  }

  function isIOS() {
    var ua = window.navigator.userAgent || '';
    return /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && 'ontouchend' in document);
  }

  function hideBar() {
    if (!bar) return;
    var node = bar;
    bar = null;
    node.classList.remove('is-in');
    setTimeout(function () {
      if (node.parentNode) node.parentNode.removeChild(node);
    }, 300);
  }

  function showBar(kind) {
    if (!document.querySelector(".ll-open") || bar || isStandalone() || wasDismissed() || wasShown()) return;
    bar = document.createElement('div');
    bar.className = 'll-a2hs';
    bar.setAttribute('role', 'dialog');
    bar.setAttribute('aria-label', 'تثبيت الموقع على الشاشة');

    var ic = document.createElement('span');
    ic.className = 'll-a2hs-ic';
    ic.setAttribute('aria-hidden', 'true');
    ic.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" ' +
      'stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' +
      '<rect x="6" y="2.5" width="12" height="19" rx="2.6"/><path d="M10.5 18.6h3"/></svg>';

    var tx = document.createElement('div');
    tx.className = 'll-a2hs-tx';
    var b = document.createElement('b');
    b.textContent = 'خلي الموقع على شاشتك';
    var s = document.createElement('span');
    s.textContent = kind === 'ios'
      ? 'دوس زرار المشاركة تحت، واختار «إضافة إلى الشاشة الرئيسية».'
      : 'يفتح بضغطة واحدة زي أي تطبيق، من غير ما تدور على اللينك.';
    tx.appendChild(b);
    tx.appendChild(s);

    /* ملف التطبيق لمستخدمي أندرويد: نفس الشريط، وواضح إنه أندرويد بس */
    var dl = document.createElement('a');
    dl.className = 'll-a2hs-dl';
    dl.href = APK_URL;
    dl.setAttribute('download', 'elol-nursing-1.0.0.apk');
    dl.setAttribute('rel', 'noopener');
    dl.textContent = 'نزّل التطبيق · أندرويد';
    tx.appendChild(dl);

    var go = document.createElement('button');
    go.type = 'button';
    go.className = 'll-a2hs-go';
    go.textContent = 'ثبّت';
    go.addEventListener('click', function () {
      if (!deferred) { hideBar(); return; }
      var ev = deferred;
      deferred = null;
      hideBar();
      try {
        ev.prompt();
        if (ev.userChoice && ev.userChoice.then) {
          ev.userChoice.then(function () {}, function () {});
        }
      } catch (e) {}
    });
    if (kind === 'ios' || !deferred) go.style.display = 'none';

    var x = document.createElement('button');
    x.type = 'button';
    x.className = 'll-a2hs-x';
    x.setAttribute('aria-label', 'إغلاق');
    x.textContent = '×';
    x.addEventListener('click', function () {
      remember();
      hideBar();
    });

    bar.appendChild(ic);
    bar.appendChild(tx);
    bar.appendChild(go);
    bar.appendChild(x);
    document.body.appendChild(bar);
    markShown();
    setTimeout(function () {
      if (bar) bar.classList.add('is-in');
    }, 60);
  }

  function scheduleShow(delay) {
    if (!document.querySelector(".ll-open") || timer || isStandalone() || wasDismissed() || wasShown()) return;
    timer = setTimeout(function () {
      timer = 0;
      if (deferred) showBar('native');
      else if (isIOS()) showBar('ios');
    }, delay);
  }

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    if (bar) {
      var go = bar.querySelector('.ll-a2hs-go');
      if (go) go.style.display = '';
    }
    scheduleShow(6000);
  });

  window.addEventListener('appinstalled', function () {
    remember();
    hideBar();
  });

  /* ---------- التشغيل ---------- */

  var opened = false;
  function run() {
    addFirstLine();
    fixGateAbout();
    shortShares();
    addShortLabel();
    if (opened || !document.querySelector('.ll-open')) return;
    opened = true;
    scheduleShow(deferred ? 6000 : 11000);

    // The browser first tries the fragment while the name screen is up.
    // Resume links to a lecture once the matching card is in the document.
    var match = /^#(l(?:0[1-9]|1[0-2]))$/.exec(location.hash);
    if (!match) return;
    var stopped = false;
    var interactions = ['touchstart', 'pointerdown', 'wheel', 'keydown'];
    function stop() {
      stopped = true;
      interactions.forEach(function (type) { window.removeEventListener(type, stop, true); });
    }
    function align(focus) {
      if (stopped || location.hash !== match[0]) return;
      var card = document.getElementById(match[1]);
      if (!card) return;
      if (focus) {
        card.setAttribute('tabindex', '-1');
        card.focus({ preventScroll: true });
      }
      if (Math.abs(card.getBoundingClientRect().top - 16) > 20) {
        card.scrollIntoView({ block: 'start', behavior: 'instant' });
      }
    }
    interactions.forEach(function (type) { window.addEventListener(type, stop, { capture: true, passive: true, once: true }); });
    requestAnimationFrame(function () { align(true); });
    // Late sections and lazy posters above the card can change its offset.
    [120, 350, 700, 1250].forEach(function (delay) { setTimeout(function () { align(false); }, delay); });
    setTimeout(stop, 1300);
  }

  function boot() {
    run();
    if (window.MutationObserver) {
      var pending = 0;
      new MutationObserver(function () {
        if (pending) return;
        pending = setTimeout(function () {
          pending = 0;
          try { run(); } catch (e) {}
        }, 200);
      }).observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();

;
/* ===== extras-v6.js ===== */
/* إلول — قسم «المواد»: كارت لكل مادة بأيقونتها.
   المادة اللي محاضراتها جاهزة بتفتح، والباقي مكتوب عليها «قريبًا».
   عشان تضيف مادة جديدة: زوّد عنصر في SUBJECTS بس — مفيش أي حاجة تانية تتغير. */
(function () {
  'use strict';

  var ICON = {
    maternal: '<path d="M12 20.5s-6.4-3.9-6.4-8.2A3.6 3.6 0 0 1 12 9.8a3.6 3.6 0 0 1 6.4 2.5c0 4.3-6.4 8.2-6.4 8.2z"/>',
    evidence: '<path d="M5 4.5h9.5A2.5 2.5 0 0 1 17 7v13H7.5A2.5 2.5 0 0 1 5 17.5z"/><path d="M17 7h2v13h-2"/><path d="M8.5 9h5"/><path d="M8.5 12.5h5"/>',
    leadership: '<path d="M6 20.5V4.5"/><path d="M6 5h10.5l-1.8 3.6L16.5 12H6"/>',
    disease: '<path d="M6 3.5v4a5 5 0 0 0 10 0v-4"/><path d="M11 12.5v3a4.5 4.5 0 0 0 9 0v-2.5"/><circle cx="20" cy="10.5" r="2"/>',
    english: '<path d="M3.5 18.5 8.6 5.5h1.8l5.1 13"/><path d="M5.6 14.5h7.8"/><path d="M17.5 18.5v-8"/><path d="M17.5 10.5c1.6-1.1 3.4-.5 3.4 1.6v6.4"/>',
    pediatric: '<path d="M12 20.5s-6.4-3.9-6.4-8.2A3.6 3.6 0 0 1 12 9.8a3.6 3.6 0 0 1 6.4 2.5c0 4.3-6.4 8.2-6.4 8.2z"/><path d="M9.6 13.6h4.8"/>',
    statistics: '<path d="M4 20.5h16"/><path d="M7 20.5v-6"/><path d="M12 20.5V8"/><path d="M17 20.5v-9"/>'
  };

  /* مادة جديدة؟ سطر واحد هنا وبس. */
  var SUBJECTS = [
    { name: 'بنك الأسئلة', icon: 'bank', ready: true, note: 'بنك النسا · ٣٠٤ سؤال', href: '/elol/y/spec-2/obgyn-practical/#bank' },
    { name: 'تمريض النساء والتوليد', icon: 'maternal', ready: true, note: '١٢ محاضرة عملي', href: '#ll-lectures' },
    { name: 'الممارسة التمريضية القائمة على الأدلة', icon: 'evidence', ready: false },
    { name: 'القيادة', icon: 'leadership', ready: false },
    { name: 'أمراض النساء والتوليد', icon: 'disease', ready: false },
    { name: 'لغة إنجليزية 2', icon: 'english', ready: false },
    { name: 'جراحة أطفال', icon: 'pediatric', ready: false },
    { name: 'إحصاء حيوية', icon: 'statistics', ready: false }
  ];

  ICON.bank = '<rect x="3.5" y="6.5" width="17" height="13" rx="2"/><path d="M7 6.5V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.5"/><path d="M8 11h8"/><path d="M8 15h5"/>';

  function icon(name) {
    return '<span class="ll-subj-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" ' +
      'stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
      (ICON[name] || ICON.evidence) + '</svg></span>';
  }

  function build() {
    yearTag();
    var list = document.querySelector('.ll-list');
    if (!list || document.querySelector('.ll-subjects')) return;
    var group = list.closest('section.shim-group');
    if (!group) return;

    group.id = group.id || 'll-lectures';
    group.classList.add('ll-lectures-group');
    /* المستخدم طلب إن قايمة المحاضرات متظهرش في الرئيسية — المحاضرات مكانها صفحة المادة */
    group.style.display = 'none';
    /* صندوق التحميل أوفلاين اتشال من الرئيسية */
    var offs = document.querySelectorAll('.ll-offline');
    for (var oi = 0; oi < offs.length; oi++) offs[oi].style.display = 'none';
    /* الرئيسية = الواجهة + المواد بس: نشيل قايمة المحاضرات والفهرس ووصف المحاضرات */
    var HIDE = ['المحاضرات', 'الفهرس', 'عن المحاضرات'];
    var labs = document.querySelectorAll('.shim-group-label');
    for (var li = 0; li < labs.length; li++) {
      var lt = (labs[li].textContent || '').trim();
      if (HIDE.indexOf(lt) < 0) continue;
      labs[li].style.display = 'none';
      var par = labs[li].closest('.shim-group') || labs[li].parentElement;
      if (par && par !== group) par.style.display = 'none';
    }

    var sec = document.createElement('section');
    sec.className = 'shim-group is-heading ll-subjects';
    sec.id = 'll-subjects';

    var h = document.createElement('h2');
    h.className = 'shim-group-label';
    h.textContent = 'المواد';

    var body = document.createElement('div');
    body.className = 'shim-group-body';

    /* ---- ستايل Bento: كروت كبيرة، حروف تقيلة، والنص تحت في كل كارت ---- */
    if (!document.getElementById('ll-bento-css')) {
      var st = document.createElement('style');
      st.id = 'll-bento-css';
      st.textContent =
        '.ll-bento{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1.4fr 1fr 1fr 1fr;gap:10px}' +
        '.ll-bento>a{display:flex;flex-direction:column;justify-content:flex-end;border-radius:26px;padding:16px;' +
        'text-decoration:none;color:#14121F;transition:transform .16s ease}' +
        '.ll-bento>a:active{transform:scale(.985)}' +
        '.ll-bento b{font-size:19px;line-height:1.5;font-weight:800}' +
        '.ll-bento span{font-size:13px;line-height:1.6;opacity:.85;margin-top:2px}' +
        '.ll-bento .b-wide{grid-column:span 2}' +
        '.ll-bento .b-purple{background:#4B2FD6;color:#fff}' +
        '.ll-bento .b-dark{background:#14121F;color:#fff}' +
        '.ll-bento .b-pink{background:#FFD6E0}' +
        '.ll-bento .b-lime{background:#C9F25C}' +
        '.ll-bento .b-amber{background:#FFE08A}' +
        '.ll-bento .b-sky{background:#BDE8FF}' +
        '.ll-bento .b-tag{display:inline-flex;align-items:center;gap:5px;align-self:flex-start;margin-bottom:8px;' +
        'background:#e9f2ec;color:#2f6a56;border-radius:999px;padding:4px 10px;font-size:11px;font-weight:700}' +
        '.ll-subjects .shim-group-body{padding-top:2px}' +
        '.ll-bento>div{display:flex;flex-direction:column;justify-content:flex-end;border-radius:26px;padding:16px;color:#14121F}' +
        '.ll-bento>a,.ll-bento>div{position:relative}' +
        '.ll-bento .b-ic{position:absolute;inset-block-start:14px;inset-inline-end:14px;display:inline-flex;opacity:.92}' +
        '.ll-bento .b-soon{opacity:.7}' +
        '.ll-bento{grid-template-rows:none;grid-auto-rows:minmax(118px,auto)}' +
        '.ll-bento>*{min-height:118px}' +
        '.ll-bento b{font-size:17px;line-height:1.45}';
      document.head.appendChild(st);
    }

    var BENTO_COLORS = ['b-pink', 'b-lime', 'b-amber', 'b-sky'];
    var SUBJ_ICON = {
    'health-assessment-clinical': '<path d="M6 3.5v4a4 4 0 0 0 8 0v-4"/><path d="M10 11.5v2.5a4.8 4.8 0 0 0 9.6 0v-2"/><circle cx="19.6" cy="10" r="2"/>',
    'health-assessment-theory': '<rect x="5" y="4.4" width="14" height="16" rx="2.6"/><path d="M9.4 4.4v-.6a1.4 1.4 0 0 1 1.4-1.4h2.4a1.4 1.4 0 0 1 1.4 1.4v.6"/><path d="M8.6 11h6.8"/><path d="M8.6 15h4.4"/>',
    'fundamentals': '<path d="M12 6.6C10.4 5.1 8.4 4.6 4.5 4.6v12.8c3.9 0 5.9.5 7.5 2 1.6-1.5 3.6-2 7.5-2V4.6c-3.9 0-5.9.5-7.5 2z"/><path d="M12 6.6v12.8"/>',
    'anatomy': '<circle cx="12" cy="5.4" r="2.4"/><path d="M12 7.8v6.4"/><path d="M8.2 10.4h7.6"/><path d="M9 20.4l3-6.2 3 6.2"/>',
    'physiology': '<path d="M3.4 12.6h3.4l2.1-5.8 3.1 11.2 2.4-5.4h6.2"/>',
    'biochemistry': '<path d="M10 3.4v5.4L5.7 17a2.2 2.2 0 0 0 1.9 3.4h8.8a2.2 2.2 0 0 0 1.9-3.4L14 8.8V3.4"/><path d="M8.6 3.4h6.8"/><path d="M7.5 14.6h9"/>',
    'english-1': '<path d="M3.4 18.6 8.5 5.4h1.8l5.1 13.2"/><path d="M5.6 14.4h7.6"/>',
    'english-2': '<path d="M4 5.6h9"/><path d="M8.5 5.6v2c0 3-2 5.6-4.6 6.6"/><path d="M6 9.2c.9 2 2.6 3.6 4.7 4.3"/><path d="M12.6 19.6l3.5-8.2 3.5 8.2"/><path d="M13.9 16.9h4.4"/>',
    'community-issues': '<circle cx="9" cy="8" r="3"/><path d="M3.4 20c0-3.1 2.5-5.2 5.6-5.2s5.6 2.1 5.6 5.2"/><circle cx="17.2" cy="9.6" r="2.2"/><path d="M16.2 15.3c2.5.2 4.4 2 4.4 4.7"/>',
    'obgyn-practical': '<path d="M12 20.4s-6.3-3.8-6.3-8.1A3.6 3.6 0 0 1 12 9.8a3.6 3.6 0 0 1 6.3 2.5c0 4.3-6.3 8.1-6.3 8.1z"/><path d="M6.4 12.6h3l1.3-2.2 1.6 4.4 1.4-2.2h3"/>',
    'obgyn-theory': '<path d="M5 4.6h9.4A2.4 2.4 0 0 1 16.8 7v13H7.4A2.4 2.4 0 0 1 5 17.6z"/><path d="M16.8 7h2.2v13h-2.2"/><path d="M10.9 9.4v5"/><path d="M8.4 11.9h5"/>',
    'obgyn-diseases': '<path d="M12 3.4 19 6v5.9c0 4.5-3 7.6-7 8.6-4-1-7-4.1-7-8.6V6z"/><path d="M12 9.2v5.6"/><path d="M9.2 12h5.6"/>',
    'nursing-practice': '<path d="M8.2 12.4V7a1.6 1.6 0 0 1 3.2 0v4.8"/><path d="M11.4 11.8V5.6a1.6 1.6 0 0 1 3.2 0v6.2"/><path d="M14.6 12V7.4a1.6 1.6 0 0 1 3.2 0v7.1c0 3.6-2.5 6.1-6.1 6.1s-6.1-2.5-6.1-6.1v-3a1.6 1.6 0 0 1 3.2 0"/>',
    'biostatistics': '<path d="M3.8 20.4h16.4"/><path d="M7.2 20.4v-6.2"/><path d="M12 20.4V7.8"/><path d="M16.8 20.4v-9.2"/>',
    'leadership': '<path d="M6.2 20.6V4.4"/><path d="M6.2 5h10.6l-1.9 3.7 1.9 3.7H6.2"/>'
    };

    function subjIcon(id) {
      var d = SUBJ_ICON[id] || SUBJ_ICON['obgyn-practical'];
      return '<span class="b-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" ' +
        'stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg></span>';
    }

    /* المواد بتيجي من نفس داتا الموقع (نفس ترتيب صفحة السنة) */
    function subjects() {
      var d = window.ELOL && window.ELOL.data;
      if (!d || !d.years || !d.years.length) return [];
      /* السنة المعروضة على الصفحة نفسها: ?year= أو اللي التبديل حطها،
         وإلا السنة الحالية — مش سنة قديمة محفوظة من زمان */
      var want = null, i;
      var q = /[?&]year=([a-z0-9-]+)/.exec(window.location.search || '');
      if (q) want = q[1];
      if (!want) want = document.documentElement.getAttribute('data-elol-year');
      var y = null;
      if (want) for (i = 0; i < d.years.length; i++) if (d.years[i].id === want) y = d.years[i];
      if (!y) for (i = 0; i < d.years.length; i++) if (d.years[i].current) y = d.years[i];
      if (!y) y = d.years[0];
      var list = [];
      for (i = 0; i < (y.courses || []).length; i++) {
        var c = y.courses[i];
        list.push({
          id: c.id,
          name: c.name,
          meta: c.meta || (c.state === 'live' ? 'مفتوحة' : 'بتنزل قريب'),
          ready: c.state === 'live' && !!c.url,
          href: c.state === 'live' && c.url ? d.root + c.url : null
        });
      }
      return list;
    }

    var grid = document.createElement('div');
    grid.className = 'll-bento';
    var list = subjects();
    if (!list.length) {
      list = [{ id: 'obgyn-practical', name: 'التمريض العملي — نسا وتوليد', meta: '١٢ محاضرة · بنك ٣٠٤ سؤال', ready: true, href: 'y/spec-2/obgyn-practical/' }];
    }
    list.forEach(function (s, i) {
      var a = document.createElement(s.href ? 'a' : 'div');
      a.className = (i === 0 ? 'b-wide b-purple' : BENTO_COLORS[(i - 1) % BENTO_COLORS.length]) + (s.ready ? '' : ' b-soon');
      if (s.href) a.href = s.href;
      a.setAttribute('aria-label', s.name + ' — ' + s.meta);
      a.innerHTML = '<span class="b-tag">' + (s.ready ? 'جاهزة' : 'قريبًا') + '</span>' +
        subjIcon(s.id) + '<b>' + s.name + '</b><span>' + s.meta + '</span>';
      grid.appendChild(a);
    });

    body.appendChild(grid);
    sec.appendChild(h);
    sec.appendChild(body);
    group.parentNode.insertBefore(sec, group);
  }

  /* الصفحة الرئيسية بتاعة ثانية تخصصي — بنكتب ده صريح فوق المحاضرات */
  function yearTag() {
    var h = document.querySelector('.shim-header');
    if (!h || document.querySelector('.ll-year-tag')) return;
    var t = document.createElement('p');
    t.className = 'll-year-tag';
    t.style.cssText = 'margin:0 0 6px;font-size:12.5px;font-weight:700;color:#2f6a56;letter-spacing:.2px';
    t.innerHTML = 'ثانية تخصصي · التمريض العملي — نسا وتوليد';
    h.parentNode.insertBefore(t, h);
  }

  /* صور المحاضرات تحت الطي: تتحمّل وقت ما الطالب ينزل ليها، مش أول ما يفتح */
  function lazyImages() {
    var imgs = document.querySelectorAll('img');
    for (var i = 0; i < imgs.length; i++) {
      var img = imgs[i];
      var cls = img.className || '';
      if (cls.indexOf('ll-avatar') > -1 || cls.indexOf('ll-intro') > -1) continue;
      if (img.getAttribute('loading') !== 'lazy') {
        img.setAttribute('loading', 'lazy');
        img.setAttribute('decoding', 'async');
      }
    }
  }

  /* أغلفة المحاضرات بتيجي كـ background-image — بنأجّلها لحد ما الكارت يقرب للشاشة */
  var bgIO = null;

  function deferBg(el) {
    if (!el || el.nodeType !== 1 || el.getAttribute('data-ll-bg-done')) return;
    var bg = el.style && el.style.backgroundImage;
    if (!bg || bg === 'none' || bg.indexOf('url(') < 0) return;
    el.setAttribute('data-ll-bg-done', '1');
    var r = el.getBoundingClientRect();
    var near = (window.innerHeight || 800) + 700;
    if (r.top < near && r.bottom > -700) return;
    el.setAttribute('data-ll-bg', bg);
    el.style.backgroundImage = 'none';
    if (bgIO) bgIO.observe(el);
  }

  function scanBgs(root) {
    if (!root || !root.querySelectorAll) return;
    var els = root.querySelectorAll('[style*="background-image"]');
    for (var i = 0; i < els.length; i++) deferBg(els[i]);
  }

  function startBgDefer() {
    if (!window.IntersectionObserver || bgIO) return;
    bgIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        if (el.getAttribute('data-ll-bg')) {
          el.style.backgroundImage = el.getAttribute('data-ll-bg');
          el.removeAttribute('data-ll-bg');
        }
        bgIO.unobserve(el);
      });
    }, { rootMargin: '700px 0px' });

    scanBgs(document.body);
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var added = muts[i].addedNodes;
        for (var k = 0; k < added.length; k++) {
          var n = added[k];
          if (n.nodeType !== 1) continue;
          deferBg(n);
          scanBgs(n);
        }
      }
    }).observe(document.body, { childList: true, subtree: true });
  }

  function boot() {
    try { build(); } catch (e) {}
    try { lazyImages(); } catch (e) {}
    try { startBgDefer(); } catch (e) {}
    if (window.MutationObserver) {
      var t = 0;
      new MutationObserver(function () {
        if (t) return;
        t = setTimeout(function () { t = 0; try { build(); } catch (e) {} try { lazyImages(); } catch (e) {} try { startBgDefer(); } catch (e) {} }, 250);
      }).observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

;
/* ===== extras-v8.js ===== */
/* إلول — مواعيد الصلاة بحسب مكان الزائر، وسجل «صليت / مسليتش» لكل صلاة.
   المواعيد من Aladhan، والمدينة من reverse geocode. لو الزائر موافقش على
   تحديد مكانه، بنستخدم القاهرة ونكتب على الشاشة إن المواعيد للقاهرة.
   التذكير بيشتغل والموقع مفتوح. لو الصفحة اتقفلت مفيش تذكير، إلا لو الزائر
   سمح بالإشعارات والتاب لسه شغال في الخلفية. */
(function () {
  'use strict';

  var P = [['Fajr', 'الفجر'], ['Dhuhr', 'الظهر'], ['Asr', 'العصر'], ['Maghrib', 'المغرب'], ['Isha', 'العشاء']];
  var CACHE = 'elol-prayer-cache-v3', LOG = 'elol-prayer-log-v1', REM = 'elol-prayer-remind-v1', LOC = 'elol-prayer-loc-v1';
  var DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var REM_MIN = 15;
  /* لو مفيش مكان: القاهرة. method=5 هي طريقة الهيئة المصرية العامة للمساحة. */
  var FALLBACK = { lat: 30.0444, lon: 31.2357, name: 'القاهرة', method: 5, fallback: true };
  var METHOD_BY_COUNTRY = { EG: 5, SA: 4, AE: 16, KW: 9, QA: 10, JO: 23, US: 2, CA: 2, GB: 3 };

  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function read(k) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function normalizeTime(value) {
    var m = /^(\d{1,2}):(\d{2})(?:\s+\([A-Za-z0-9+:-]+\))?$/.exec(typeof value === 'string' ? value.trim() : '');
    return m && +m[1] < 24 && +m[2] < 60 ? pad(+m[1]) + ':' + m[2] : null;
  }
  function minutes(hhmm) { return hhmm ? (+hhmm.slice(0, 2)) * 60 + (+hhmm.slice(3)) : null; }
  function timeZone(loc) { return loc.fallback ? 'Africa/Cairo' : Intl.DateTimeFormat().resolvedOptions().timeZone; }
  function clock(loc) {
    var bits = new Intl.DateTimeFormat('en-GB', {
      timeZone: timeZone(loc), year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
    }).formatToParts(new Date());
    var d = {};
    bits.forEach(function (part) { d[part.type] = part.value; });
    return { day: d.year + '-' + d.month + '-' + d.day, api: d.day + '-' + d.month + '-' + d.year,
      minute: (+d.hour) * 60 + (+d.minute), second: +d.second,
      label: DAYS[new Date(Date.UTC(+d.year, +d.month - 1, +d.day)).getUTCDay()] + ' ' + (+d.day) + ' ' + MONTHS[+d.month - 1] };
  }
  function validRecord(r, loc) {
    return !!(r && r.d === clock(loc).day && r.zone === timeZone(loc) && r.lat === loc.lat && r.lon === loc.lon &&
      r.method === (loc.method || 3) && r.t && P.every(function (p) { return r.t[p[0]] && normalizeTime(r.t[p[0]]) === r.t[p[0]]; }));
  }

  /* ---------- المكان ---------- */

  function savedLoc() {
    var l = read(LOC);
    if (l && typeof l.lat === 'number' && l.name) return l;
    return FALLBACK;
  }

  function reverse(lat, lon) {
    var url = 'https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=' + lat +
      '&longitude=' + lon + '&localityLanguage=ar';
    return fetch(url, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
      var name = j.city || j.locality || j.principalSubdivision || '';
      var cc = (j.countryCode || '').toUpperCase();
      return { name: name, country: cc };
    }).catch(function () { return { name: '', country: '' }; });
  }

  function askLocation(cb) {
    if (!navigator.geolocation) { cb(null, 'المتصفح مش بيدعم تحديد المكان.'); return; }
    navigator.geolocation.getCurrentPosition(function (pos) {
      var lat = Math.round(pos.coords.latitude * 10000) / 10000;
      var lon = Math.round(pos.coords.longitude * 10000) / 10000;
      reverse(lat, lon).then(function (g) {
        var loc = {
          lat: lat, lon: lon,
          name: g.name || 'مكانك الحالي',
          country: g.country,
          method: METHOD_BY_COUNTRY[g.country] || 3,
          fallback: false
        };
        write(LOC, loc);
        cb(loc, null);
      });
    }, function () {
      cb(null, 'محددتش مكانك، فالمواعيد لـ ' + FALLBACK.name + '.');
    }, { enableHighAccuracy: false, timeout: 9000, maximumAge: 600000 });
  }

  /* ---------- المواعيد ---------- */

  function fetchTimes(loc, cb) {
    var c = read(CACHE);
    if (validRecord(c, loc)) { cb(c); return; }
    var stamp = clock(loc);
    var zone = timeZone(loc);
    var url = 'https://api.aladhan.com/v1/timings/' + stamp.api +
      '?latitude=' + loc.lat + '&longitude=' + loc.lon + '&method=' + (loc.method || 3) +
      '&timezonestring=' + encodeURIComponent(zone);
    var controller = new AbortController();
    var timeout = setTimeout(function () { controller.abort(); }, 9000);
    fetch(url, { cache: 'no-store', signal: controller.signal }).then(function (r) {
      if (!r.ok) throw new Error('timings unavailable');
      return r.json();
    }).then(function (j) {
      var data = j && j.data;
      if (!data || !data.timings || !data.date || !data.date.gregorian || data.date.gregorian.date !== stamp.api) return null;
      var times = {};
      P.forEach(function (p) { times[p[0]] = normalizeTime(data.timings[p[0]]); });
      var h = data.date.hijri;
      var rec = { d: stamp.day, zone: zone, lat: loc.lat, lon: loc.lon, method: loc.method || 3,
        t: times, h: h && h.month ? (h.day + ' ' + h.month.ar + ' ' + h.year) : '' };
      if (!validRecord(rec, savedLoc())) return null;
      write(CACHE, rec);
      return rec;
    }).catch(function () { return null; }).then(function (rec) { clearTimeout(timeout); cb(rec); });
  }

  /* ---------- سجل الصلاة ---------- */

  function logAll() { return read(LOG) || {}; }
  function setMark(k, val) {
    var all = logAll(), day = all[dayKey()] || {};
    if (day[k] === val) delete day[k]; else day[k] = val;
    all[dayKey()] = day;
    write(LOG, all);
    return all;
  }
  function markOf(all, dkey, k) {
    var d = all[dkey];
    return d && typeof d[k] === 'number' ? d[k] : null;
  }

  /* ---------- التذكير ---------- */

  function remState() { var r = read(REM); return r && r.on ? r : { on: false, min: REM_MIN }; }
  var timers = [];
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }

  function scheduleReminders(rec) {
    clearTimers();
    var st = remState(), loc = savedLoc();
    if (!st.on || !validRecord(rec, loc)) return;
    var now = clock(loc);
    P.forEach(function (p) {
      var m = minutes(rec.t[p[0]]);
      if (m === null) return;
      var ms = ((m - st.min - now.minute) * 60 - now.second) * 1000;
      if (ms > 0 && ms < 86400000) timers.push(setTimeout(function () {
        var locNow = savedLoc();
        if (validRecord(rec, locNow) && clock(locNow).minute < m) fire(p[1]);
      }, ms));
    });
  }

  function fire(name) {
    toast('فاضل ' + REM_MIN + ' دقيقة على صلاة ' + name);
    try {
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('موعد صلاة ' + name, { body: 'فاضل ' + REM_MIN + ' دقيقة', tag: 'elol-prayer' });
      }
    } catch (e) {}
  }

  var toastT = null;
  function toast(msg) {
    var el = document.querySelector('.ll-ps-toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'll-ps-toast';
      el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    clearTimeout(toastT);
    toastT = setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 12000);
  }

  /* ---------- الشاشة ---------- */

  var sheet = null;

  function buildSheet() {
    if (sheet) return sheet;
    sheet = document.createElement('div');
    sheet.className = 'll-ps';
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true');
    sheet.setAttribute('aria-label', 'مواعيد الصلاة');
    sheet.hidden = true;
    sheet.innerHTML =
      '<div class="ll-ps-bd" data-close="1"></div>' +
      '<div class="ll-ps-card" role="document">' +
        '<div class="ll-ps-hd">' +
          '<div class="ll-ps-hd-tx"><b>مواعيد الصلاة</b><span class="ll-ps-date"></span></div>' +
          '<button type="button" class="ll-ps-x" data-close="1" aria-label="اقفل">×</button>' +
        '</div>' +
        '<div class="ll-ps-place">' +
          '<span class="ll-ps-place-tx"></span>' +
          '<button type="button" class="ll-ps-loc">مكاني</button>' +
        '</div>' +
        '<p class="ll-ps-next" hidden></p>' +
        '<ul class="ll-ps-list"></ul>' +
        '<p class="ll-ps-sub">تذكير قبل الصلاة</p>' +
        '<div class="ll-ps-rem">' +
          '<div class="ll-ps-rem-tx">ذكّرني قبل كل صلاة بـ ' + REM_MIN + ' دقيقة<small class="ll-ps-rem-s"></small></div>' +
          '<button type="button" class="ll-ps-tog" aria-pressed="false">قافل</button>' +
        '</div>' +
        '<p class="ll-ps-sub">آخر 7 أيام</p>' +
        '<div class="ll-ps-hist"></div>' +
        '<p class="ll-ps-note">' +
          'المواعيد حسب مكان اللي فاتح الموقع. لو مش عايز تدّي مكانك، بتتحسب على ' + FALLBACK.name + '. ' +
          'التذكير بيشتغل والموقع مفتوح؛ لو قفلت الصفحة مش هيوصلك إشعار. ' +
          'سجل «صليت / مسليتش» محفوظ على جهازك إنت بس.' +
        '</p>' +
      '</div>';
    document.body.appendChild(sheet);

    sheet.addEventListener('click', function (e) {
      var t = e.target;
      if (t.closest('[data-close]')) { closeSheet(); return; }
      var loc = t.closest('.ll-ps-loc');
      if (loc) { useMyLocation(loc); return; }
      var y = t.closest('.ll-ps-y'), n = t.closest('.ll-ps-n');
      if (y || n) {
        var row = (y || n).closest('.ll-ps-row');
        var k = row.getAttribute('data-k');
        var all = setMark(k, y ? 1 : 0);
        var day = all[dayKey()] || {};
        row.querySelector('.ll-ps-y').setAttribute('aria-pressed', day[k] === 1 ? 'true' : 'false');
        row.querySelector('.ll-ps-n').setAttribute('aria-pressed', day[k] === 0 ? 'true' : 'false');
        paintHistory(logAll());
        return;
      }
      var tog = t.closest('.ll-ps-tog');
      if (tog) toggleReminder(tog);
    });
    return sheet;
  }

  function useMyLocation(btn) {
    btn.disabled = true;
    btn.textContent = 'بحدد...';
    askLocation(function (loc, err) {
      btn.disabled = false;
      btn.textContent = 'مكاني';
      if (!loc) { toast(err || 'مش قادر أحدد مكانك.'); return; }
      load(false);
    });
  }

  function paintPlace(rec) {
    var tx = sheet.querySelector('.ll-ps-place-tx');
    var btn = sheet.querySelector('.ll-ps-loc');
    var loc = savedLoc();
    var name = loc.name || FALLBACK.name;
    var fb = !!loc.fallback;
    var bold = document.createElement('b');
    bold.textContent = name;
    tx.textContent = 'المواعيد لـ ';
    tx.appendChild(bold);
    if (fb) tx.appendChild(document.createTextNode(' (بتوقيت القاهرة، مش حسب مكانك)'));
    btn.textContent = fb ? 'مكاني' : 'تغيير';
  }

  function paintHistory(all) {
    var box = sheet.querySelector('.ll-ps-hist');
    var days = [];
    for (var i = 0; i < 7; i++) { var d = new Date(); d.setDate(d.getDate() - i); days.push(d); }
    var html = '<div class="ll-ps-hrow"><span></span>' +
      days.map(function (d) { return '<span class="ll-ps-hd2">' + d.getDate() + '/' + (d.getMonth() + 1) + '</span>'; }).join('') + '</div>';
    P.forEach(function (p) {
      html += '<div class="ll-ps-hrow"><span>' + p[1] + '</span>' +
        days.map(function (d) {
          var m = markOf(all, dayKey(d), p[0]);
          var cls = m === 1 ? ' is-y' : (m === 0 ? ' is-n' : '');
          var txt = m === 1 ? '✓' : (m === 0 ? '✗' : '·');
          return '<div class="ll-ps-cell' + cls + '">' + txt + '</div>';
        }).join('') + '</div>';
    });
    box.innerHTML = html;
  }

  function nameOf(k) { for (var i = 0; i < P.length; i++) if (P[i][0] === k) return P[i][1]; return ''; }

  function paint(rec) {
    var s = buildSheet(), loc = savedLoc(), now = clock(loc);
    if (!validRecord(rec, loc)) rec = null;
    s.querySelector('.ll-ps-date').textContent = now.label + (rec && rec.h ? ' · ' + rec.h : '');
    paintPlace(rec);
    var list = s.querySelector('.ll-ps-list');
    var nextBox = s.querySelector('.ll-ps-next');
    var nm = now.minute, nextK = null, nextMin = null;
    P.forEach(function (p) {
      var m = minutes(rec && rec.t[p[0]]);
      if (m !== null && m > nm && (nextMin === null || m < nextMin)) { nextMin = m; nextK = p[0]; }
    });

    var all = logAll(), day = all[dayKey()] || {};
    list.innerHTML = P.map(function (p) {
      var mark = typeof day[p[0]] === 'number' ? day[p[0]] : null;
      return '<li class="ll-ps-row' + (p[0] === nextK ? ' is-next' : '') + '" data-k="' + p[0] + '">' +
        '<span class="ll-ps-nm">' + p[1] + '</span>' +
        '<span class="ll-ps-tm">' + (rec ? rec.t[p[0]] : '—') + '</span>' +
        '<span class="ll-ps-yn">' +
          '<button type="button" class="ll-ps-y" aria-pressed="' + (mark === 1 ? 'true' : 'false') + '" aria-label="صليت ' + p[1] + '">صح</button>' +
          '<button type="button" class="ll-ps-n" aria-pressed="' + (mark === 0 ? 'true' : 'false') + '" aria-label="مسليتش ' + p[1] + '">غلط</button>' +
        '</span></li>';
    }).join('');

    nextBox.hidden = false;
    if (nextK) {
      var left = nextMin - nm;
      var leftTxt = left < 60 ? ('فاضل ' + left + ' دقيقة') :
        ('فاضل ' + Math.floor(left / 60) + ' س ' + (left % 60) + ' د');
      nextBox.textContent = 'الصلاة الجاية: ' + nameOf(nextK) + ' ' + rec.t[nextK] + ' · ' + leftTxt;
    } else if (rec) {
      nextBox.textContent = 'خلصت صلوات النهارده. ربنا يتقبل.';
    } else {
      nextBox.textContent = 'مواعيد النهارده مش متاحة دلوقتي. اتأكد من النت وجرّب تاني. سجل الصلاة شغال.';
    }

    var st = remState();
    var tog = s.querySelector('.ll-ps-tog');
    tog.setAttribute('aria-pressed', st.on ? 'true' : 'false');
    tog.textContent = st.on ? 'شغال' : 'قافل';
    s.querySelector('.ll-ps-rem-s').textContent = reminderNote();

    paintHistory(all);
    scheduleReminders(rec);
  }

  function reminderNote() {
    if (!('Notification' in window)) return 'المتصفح ده مش بيدعم الإشعارات، فالتذكير هيبان جوه الصفحة بس.';
    if (Notification.permission === 'granted') return 'الإشعارات مسموحة على الجهاز ده.';
    if (Notification.permission === 'denied') return 'الإشعارات مرفوضة من إعدادات المتصفح، فالتذكير هيبان جوه الصفحة بس.';
    return 'هيسألك تسمح بالإشعارات لما تشغّله.';
  }

  function toggleReminder(btn) {
    var st = remState();
    if (st.on) {
      write(REM, { on: false, min: REM_MIN });
      btn.setAttribute('aria-pressed', 'false');
      btn.textContent = 'قافل';
      sheet.querySelector('.ll-ps-rem-s').textContent = reminderNote();
      clearTimers();
      return;
    }
    var turnOn = function () {
      write(REM, { on: true, min: REM_MIN });
      btn.setAttribute('aria-pressed', 'true');
      btn.textContent = 'شغال';
      sheet.querySelector('.ll-ps-rem-s').textContent = reminderNote();
      load(false);
    };
    if ('Notification' in window && Notification.permission === 'default') {
      try { Notification.requestPermission().then(turnOn, turnOn); return; } catch (e) {}
    }
    turnOn();
  }

  function openSheet() {
    var s = buildSheet();
    s.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    load(false);
  }
  function closeSheet() {
    if (sheet) sheet.hidden = true;
    document.documentElement.style.overflow = '';
  }

  var loadingKey = '';
  function load() {
    var loc = savedLoc();
    var key = [loc.lat, loc.lon, clock(loc).day, timeZone(loc)].join('/');
    if (loadingKey === key) return;
    loadingKey = key;
    var cached = read(CACHE);
    if (!validRecord(cached, loc)) paint(null);
    fetchTimes(loc, function (rec) {
      if (loadingKey !== key) return;
      loadingKey = '';
      paint(rec);
    });
  }

  /* ---------- الزر في الهيدر ---------- */

  var ICON = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M4 20.5h16"/><path d="M6 20.5v-6.2a6 6 0 0 1 12 0v6.2"/><path d="M12 8.2V5.5"/>' +
    '<path d="M9.6 20.5v-2.6a2.4 2.4 0 0 1 4.8 0v2.6"/></svg>';

  function inject() {
    var contact = document.querySelector('.ll-contact');
    if (!contact || contact.querySelector('.ll-pr-btn')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'll-pr-btn';
    b.setAttribute('aria-label', 'مواعيد الصلاة');
    b.innerHTML = ICON + '<b>الصلاة</b>';
    b.addEventListener('click', openSheet);
    contact.insertBefore(b, contact.firstChild);
  }

  var pending = 0;
  function schedule() {
    if (pending) return;
    pending = setTimeout(function () { pending = 0; try { inject(); } catch (e) {} }, 150);
  }

  function boot() {
    inject();
    buildSheet();
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheet(); });
    if (window.MutationObserver) {
      new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
    }
    setInterval(function () { if ((sheet && !sheet.hidden) || remState().on) load(); }, 60000);
    if (remState().on) load();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

;
/* ===== extras-v9.js ===== */
/* إلول — طبقة v9 (جافاسكريبت): شريط تنقل صغير (الفهرس / فوق) بيظهر بعد ما
   الفهرس يطلع من الشاشة، ومسافة تحت الصفحة وقت ما فيه شريط ثابت في الآخر
   (دعوة التثبيت) عشان ما يغطّيش آخر حاجة في الصفحة.
   كل حاجة هنا بتزوّد على الصفحة اللي موجودة — مفيش تغيير في التصميم. */
(function () {
  'use strict';

  var INSTALL_SEL = '.ll-a2hs';
  var ICON_LIST = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" ' +
    'stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M8 6h12M8 12h12M8 18h12"/><path d="M4 6h.01M4 12h.01M4 18h.01"/></svg>';
  var ICON_UP = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" ' +
    'stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M12 19V5"/><path d="M6 11l6-6 6 6"/></svg>';

  var nav = null;
  var idxEl = null;
  var queued = false;
  var seenBar = null;
  var scrolledSinceBar = false;

  /* ---------- الفهرس: العنصر اللي بيبدأ منه قسم الفهرس ---------- */

  function indexBlock() {
    if (idxEl && document.documentElement.contains(idxEl)) return idxEl;
    idxEl = null;
    var heads = document.querySelectorAll('h1, h2, h3');
    for (var i = 0; i < heads.length; i++) {
      if ((heads[i].textContent || '').trim() === 'الفهرس') {
        idxEl = heads[i].closest('section') || heads[i].parentElement;
        break;
      }
    }
    return idxEl;
  }

  /* أي فيديو ظاهر على الشاشة (أو شغال) -> الشريط يستخبى عشان ما يغطّيش
     شريط التشغيل والكنترولز */
  function videoInView() {
    var vids = document.querySelectorAll('video');
    var vh = window.innerHeight || document.documentElement.clientHeight || 0;
    for (var i = 0; i < vids.length; i++) {
      var v = vids[i];
      var r = v.getBoundingClientRect();
      if (r.width < 8 || r.height < 8) continue;
      if (r.bottom > 0 && r.top < vh) return true;
      if (!v.paused && !v.ended) return true;
    }
    return false;
  }

  function indexOutOfView() {
    var el = indexBlock();
    if (!el) return false;
    var r = el.getBoundingClientRect();
    return r.height > 0 && r.bottom <= 0;
  }

  /* ---------- الشريط الثابت في الآخر (دعوة التثبيت) ---------- */

  function installBar() {
    var b = document.querySelector(INSTALL_SEL);
    if (!b || b.getAttribute('data-ll-away') === '1') return null;
    return b;
  }

  /* دعوة التثبيت تختفي أول ما الزائر يعمل سكرول (عشان ما تغطّيش المحتوى) */
  function hideInstallOnScroll() {
    var b = document.querySelector(INSTALL_SEL);
    if (!b) { seenBar = null; return; }
    if (b !== seenBar) { seenBar = b; scrolledSinceBar = false; }
    if (b.getAttribute('data-ll-away') === '1') return;
    /* بس لما الزائر يعمل سكرول بنفسه — مش أول ما الشريط يظهر */
    if (!scrolledSinceBar) return;
    if ((window.pageYOffset || window.scrollY || 0) <= 160) return;
    b.setAttribute('data-ll-away', '1');
    b.classList.remove('is-in');
    setTimeout(function () {
      b.classList.add('ll-a2hs-away');
      b.setAttribute('aria-hidden', 'true');
      queue();
    }, 320);
  }

  /* ---------- الحساب والتحديث ---------- */

  function navHeight() {
    if (!nav) return 0;
    var h = Math.round(nav.getBoundingClientRect().height);
    return h || 42;
  }

  function update() {
    queued = false;
    hideInstallOnScroll();
    var bar = installBar();
    var barH = bar ? Math.round(bar.getBoundingClientRect().height) || 83 : 0;
    var show = indexOutOfView() && !videoInView();

    if (nav) {
      nav.style.setProperty('--ll-nav-bottom', (barH ? barH + 20 : 12) + 'px');
      nav.classList.toggle('is-in', show);
      nav.setAttribute('aria-hidden', show ? 'false' : 'true');
    }

    var pad = (barH ? barH + 13 : 0) + (show ? navHeight() + 18 : 0);
    var root = document.documentElement;
    if (pad > 0) {
      root.style.setProperty('--ll-bottom-pad', pad + 'px');
      document.body.classList.add('ll-has-bottom-ui');
    } else {
      root.style.setProperty('--ll-bottom-pad', '0px');
      document.body.classList.remove('ll-has-bottom-ui');
    }
  }

  function queue() {
    if (queued) return;
    queued = true;
    if (window.requestAnimationFrame) window.requestAnimationFrame(update);
    else setTimeout(update, 16);
  }

  /* ---------- التنقل ---------- */

  function smooth(y) {
    var reduce = false;
    try { reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}
    try {
      window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    } catch (e) {
      window.scrollTo(0, y);
    }
  }

  function goIndex() {
    var el = indexBlock();
    if (!el) return;
    var y = el.getBoundingClientRect().top + (window.pageYOffset || window.scrollY || 0) - 10;
    smooth(y > 0 ? y : 0);
  }

  function goTop() {
    smooth(0);
  }

  /* ---------- بناء الشريط ---------- */

  function makeBtn(cls, icon, label, fn) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'll-nav-btn ' + cls;
    b.innerHTML = icon;
    var t = document.createElement('span');
    t.textContent = label;
    b.appendChild(t);
    b.addEventListener('click', fn);
    return b;
  }

  function buildNav() {
    if (nav) return;
    nav = document.createElement('div');
    nav.className = 'll-nav';
    nav.setAttribute('role', 'navigation');
    nav.setAttribute('aria-label', 'تنقل سريع');
    nav.setAttribute('aria-hidden', 'true');
    nav.appendChild(makeBtn('ll-nav-index', ICON_LIST, 'الفهرس', goIndex));
    var sep = document.createElement('span');
    sep.className = 'll-nav-sep';
    sep.setAttribute('aria-hidden', 'true');
    nav.appendChild(sep);
    nav.appendChild(makeBtn('ll-nav-top', ICON_UP, 'فوق', goTop));
    document.body.appendChild(nav);
  }

  /* ---------- التشغيل ---------- */

  function boot() {
    buildNav();
    queue();
    window.addEventListener('scroll', function () {
      scrolledSinceBar = true;
      queue();
    }, { passive: true });
    window.addEventListener('resize', queue);
    window.addEventListener('orientationchange', queue);
    if (window.MutationObserver) {
      new MutationObserver(queue).observe(document.body, { childList: true });
    }
    window.addEventListener('appinstalled', queue);
    var mediaEvents = ['play', 'playing', 'pause', 'ended', 'loadedmetadata'];
    for (var i = 0; i < mediaEvents.length; i++) {
      document.addEventListener(mediaEvents[i], queue, true);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();

;
/* ===== extras-v10.js ===== */
/* إلول — طبقة v10 (جافاسكريبت): المحتوى يظهر على طول أول ما الزائر يدوس
   «صلّي على النبي»، والتحية تكمّل شغّالة في الخلفية.
   قبل كده البوابة كانت بتستنى صوت التحية يخلص (حوالي ٥ ثواني) قبل ما تفتح
   الصفحة. دلوقتي الصوت بيبدأ بنفس الدوسة (عشان قواعد التشغيل التلقائي في
   الموبايل)، والصفحة بتفتح في نفس اللحظة، والصوت بيكمّل لوحده.
   التحية نفسها ما اتغيرتش، وزرار «اسمع التحية تاني» موجود زي ما هو. */
(function () {
  'use strict';

  /* بنمسك الصوت بإشارة ثابتة، عشان يفضل شغال بعد ما شاشة الاسم تتشال */
  var keepAlive = null;

  function gateAudio() {
    return document.querySelector('.ll-intro audio');
  }

  function nameFilled() {
    var input = document.querySelector('.ll-intro-field input');
    return !!(input && input.value && input.value.trim().length);
  }

  function release() {
    var audio = gateAudio();
    if (!audio) return;
    /* ننقله تحت body: الصوت بيكمّل شغال، وReact لما يشيل شاشة الاسم
       ما بياخدش معاه عنصر الصوت */
    try {
      if (audio.parentNode && audio.parentNode !== document.body) {
        document.body.appendChild(audio);
      }
    } catch (e) {}
    keepAlive = audio;
    /* بنسيب React يبدأ التشغيل بنفسه الأول (الدوسة لسه طازة)، وبعدين
       بنقول للبوابة إن التحية خلصت عشان تفتح المحتوى على طول */
    setTimeout(function () {
      if (audio.paused || audio.ended) return; /* الصوت ما اشتغلش: سيبها للبوابة */
      try {
        audio.dispatchEvent(new Event('ended'));
      } catch (e) {}
    }, 60);
  }

  function isGateButton(el) {
    return !!(el && el.closest && el.closest('.ll-intro-btn'));
  }

  document.addEventListener('click', function (e) {
    if (!isGateButton(e.target)) return;
    if (!nameFilled()) return; /* الاسم لسه فاضي: البوابة تتصرف زي ما هي */
    release();
  }, true);

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter') return;
    if (!e.target || !e.target.closest || !e.target.closest('.ll-intro-field')) return;
    if (!nameFilled()) return;
    release();
  }, true);
})();

;
/* ===== extras-v11.js ===== */
/* إلول — طبقة v11: الاسم بيتفتكر، والتبديل بين السنين ما بيرجّعش لشاشة الاسم.
   البوابة (شاشة الاسم) بتشتغل من غير ما تفتكر حاجة بنفسها، وكان index.html
   بيمسح مفتاح الزائر في كل تحميل. هنا: الاسم بيتحفظ أول ما الزائر يدخل، ولو
   محفوظ بنملا الخانة وندوس بدل الزائر، فالصفحة تفتح على طول بنفس الاسم.
   لو الصوت ما اشتغلش (تشغيل تلقائي مقفول) بنقفل التحية عشان البوابة تفتح. */
(function () {
  'use strict';

  var KEY = 'elol:name';

  function saved() {
    try { return (localStorage.getItem(KEY) || '').trim(); } catch (e) { return ''; }
  }

  function remember(value) {
    try { if (value) localStorage.setItem(KEY, value); } catch (e) {}
  }

  function gate() { return document.querySelector('.ll-intro'); }
  function gateInput() { return document.querySelector('.ll-intro-field input'); }
  function gateButton() { return document.querySelector('.ll-intro-btn'); }

  function showGate() {
    document.documentElement.classList.remove('elol-returning');
  }

  function type(input, value) {
    /* الكتابة من هنا لازم تمشي من نفس مسار React، فبنستخدم الواضع الأصلي */
    var setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    setter.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }

  /* نحفظ الاسم وقت الدخول نفسه */
  document.addEventListener('click', function (e) {
    if (!e.target || !e.target.closest) return;
    if (!e.target.closest('.ll-intro-btn')) return;
    var input = gateInput();
    if (input) remember((input.value || '').trim());
  }, true);

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter') return;
    if (!e.target || !e.target.closest || !e.target.closest('.ll-intro-field')) return;
    var input = gateInput();
    if (input) remember((input.value || '').trim());
  }, true);

  var name = saved();

  function sessionDone() {
    try { return sessionStorage.getItem('elol:gate-done') === '1'; } catch (e) { return false; }
  }
  function markSession() {
    try { sessionStorage.setItem('elol:gate-done', '1'); } catch (e) {}
  }

  /* أول فتحة في الجلسة: البوابة تظهر بالاسم مليان، والزائر هو اللي يدوس */
  if (!sessionDone()) {
    showGate();
    if (name) {
      var t0 = setInterval(function () {
        var input = gateInput();
        if (input) {
          if (!input.value) type(input, name);
          clearInterval(t0);
        }
      }, 150);
      setTimeout(function () { clearInterval(t0); }, 6000);
    }
    document.addEventListener('click', function (e) {
      if (e.target && e.target.closest && e.target.closest('.ll-intro-btn')) markSession();
    }, true);
    return;
  }

  if (!name) { showGate(); return; }

  var tries = 0;
  var clicked = false;

  var timer = setInterval(function () {
    tries++;
    var input = gateInput();
    var button = gateButton();

    if (!gate()) {                     /* البوابة فتحت خلاص */
      clearInterval(timer);
      showGate();
      return;
    }

    if (input && button && !clicked) {
      clicked = true;
      if (!input.value) type(input, name);
      setTimeout(function () {
        var again = gateButton();
        if (again && !again.disabled) again.click();
      }, 300);
      setTimeout(function () {
        if (!gate()) return;
        var again = gateButton();
        if (again && !again.disabled) again.click();
      }, 1200);
    }

    /* لو التحية ما اشتغلتش (الضغطة مش من إيد الزائر)، بنقفلها عشان البوابة تفتح */
    if (clicked && tries > 10 && tries % 3 === 0) {
      var audio = document.querySelector('.ll-intro audio');
      if (audio) {
        try { audio.dispatchEvent(new Event('ended')); } catch (e) {}
      }
    }

    if (tries > 40) { clearInterval(timer); showGate(); }
  }, 120);
})();

;
/* ===== extras-v12.js ===== */
/* إلول — طبقة v12: المحتوى يفتح على طول، وصوت الصلاة يكمّل في الخلفية.
   الدوسة على «صلّي على النبي» كانت بتستنى التحية تخلص (٥ ثواني) قبل ما الصفحة
   تفتح، ولو المتصفح منع التشغيل التلقائي كانت بتقف مستنية. دلوقتي: الصفحة
   بتفتح في نفس اللحظة، الصوت بيبدأ في الخلفية لو المتصفح سامح، ولو منعه
   بيظهر زرار صغير «شغّل الصوت» في الهيدر. شكل أول شاشة زي ما هو. */
(function () {
  'use strict';

  var greeting = null;
  var blocked = false;
  var button = null;

  function gateAudio() {
    return document.querySelector('.ll-intro audio');
  }

  function keepAlive(audio) {
    /* ننقل الصوت تحت body عشان يفضل شغال بعد ما شاشة الاسم تتشال */
    try {
      if (audio.parentNode && audio.parentNode !== document.body) document.body.appendChild(audio);
    } catch (e) {}
    greeting = audio;
  }

  function openNow(audio) {
    /* بنقول للبوابة إن التحية خلصت، فالمحتوى يبان في نفس اللحظة */
    setTimeout(function () {
      try { audio.dispatchEvent(new Event('ended')); } catch (e) {}
    }, 60);
  }

  document.addEventListener('click', function (e) {
    if (!e.target || !e.target.closest) return;
    if (!e.target.closest('.ll-intro-btn')) return;
    var audio = gateAudio();
    if (!audio) return;
    keepAlive(audio);
    var p = null;
    try { p = audio.play(); } catch (err) { blocked = true; }
    if (p && typeof p.catch === 'function') {
      p.catch(function () { blocked = true; });
    }
    openNow(audio);
  }, true);

  function greetButton() {
    return document.querySelector('.ll-greet-btn');
  }

  function styleButton() {
    if (document.getElementById('elol-sound-style')) return;
    var st = document.createElement('style');
    st.id = 'elol-sound-style';
    /* الصفحة الرئيسية مش بتحمّل ملف ستايل الكورسات، فالستايل هنا مع الزرار */
    st.textContent = '.ll-tools .elol-sound-btn{grid-column:1/-1;justify-self:center;' +
      'width:auto!important;max-width:max-content;display:inline-flex;align-items:center;gap:5px;' +
      'padding:7px 14px;border:1px solid #bcd5c8;border-radius:999px;background:#e9f2ec;' +
      'color:#2f6a56;font:inherit;font-size:12px;font-weight:700;cursor:pointer}';
    (document.head || document.documentElement).appendChild(st);
  }

  function addSoundButton() {
    if (button || document.querySelector('.elol-sound-btn')) return;
    styleButton();
    var tools = document.querySelector('.ll-tools');
    if (!tools) return;
    button = document.createElement('button');
    button.type = 'button';
    button.className = 'll-share-btn elol-sound-btn';
    button.textContent = 'شغّل الصوت';
    button.addEventListener('click', function () {
      var g = greetButton();
      if (g) { g.click(); button.remove(); button = null; return; }
      if (greeting) {
        greeting.play().then(function () { if (button) { button.remove(); button = null; } }).catch(function () {});
      }
    });
    tools.insertBefore(button, tools.firstChild);
  }

  /* بعد ما المحتوى يفتح: لو الصوت مش شغال، الزرار بيظهر في الهيدر */
  var tries = 0;
  var timer = setInterval(function () {
    tries++;
    if (document.querySelector('.ll-intro')) {
      if (tries > 120) clearInterval(timer);
      return;
    }
    clearInterval(timer);
    /* المحتوى بيتبني على مراحل، فبنحاول كذا مرة لحد ما الهيدر يظهر */
    var tries2 = 0;
    var t2 = setInterval(function () {
      tries2++;
      if (greeting && !greeting.paused && !greeting.ended) { clearInterval(t2); return; }
      addSoundButton();
      if (document.querySelector('.elol-sound-btn') || tries2 > 20) clearInterval(t2);
    }, 400);
  }, 250);
})();

;
/* ===== extras-v13.js ===== */
/* إلول — طبقة v13: مدخل ثابت لتطبيق الأندرويد في أعلى الصفحة الرئيسية.
   الشريط القديم كان بيظهر مرة واحدة بس، فاللي دخل قبل كده ما بقاش يشوفه.
   ده مدخل دايم، في مكانه الطبيعي تحت أزرار الهيدر، ومش بيغطي أي حاجة. */
(function () {
  'use strict';

  var APK = 'https://github.com/alaamohamed142007-png/elol/releases/download/android-1.0.0/elol-nursing-1.0.0.apk';

  function style() {
    if (document.getElementById('elol-apk-style')) return;
    var st = document.createElement('style');
    st.id = 'elol-apk-style';
    st.textContent =
      '.elol-apk{display:flex;align-items:center;gap:10px;margin:12px auto 0;max-width:520px;' +
      'padding:11px 14px;border:1px solid #bcd5c8;border-radius:14px;background:#e9f2ec;' +
      'color:#2f6a56;text-decoration:none;font-family:inherit}' +
      '.elol-apk:active{background:#dcebe2}' +
      '.elol-apk-ic{flex:none;display:inline-flex;align-items:center;justify-content:center;' +
      'width:34px;height:34px;border-radius:10px;background:#2f6a56;color:#fff;font-size:16px}' +
      '.elol-apk-tx{display:flex;flex-direction:column;gap:2px;text-align:start}' +
      '.elol-apk-tx b{font-size:13.5px;font-weight:800}' +
      '.elol-apk-tx span{font-size:11.5px;color:#4b7a68}' +
      '.elol-apk-go{margin-inline-start:auto;font-size:12px;font-weight:800}';
    (document.head || document.documentElement).appendChild(st);
  }

  function build() {
    var a = document.createElement('a');
    a.className = 'elol-apk';
    a.href = APK;
    a.setAttribute('download', 'elol-nursing-1.0.0.apk');
    a.setAttribute('rel', 'noopener');
    a.setAttribute('aria-label', 'نزّل تطبيق اللول للأندرويد');

    var ic = document.createElement('span');
    ic.className = 'elol-apk-ic';
    ic.setAttribute('aria-hidden', 'true');
    ic.textContent = '↓';

    var tx = document.createElement('span');
    tx.className = 'elol-apk-tx';
    var b = document.createElement('b');
    b.textContent = 'نزّل التطبيق';
    var s = document.createElement('span');
    s.textContent = 'تطبيق اللول للأندرويد · ملف APK';
    tx.appendChild(b);
    tx.appendChild(s);

    var go = document.createElement('span');
    go.className = 'elol-apk-go';
    go.textContent = 'نزّل';

    a.appendChild(ic);
    a.appendChild(tx);
    a.appendChild(go);
    return a;
  }

  function place() {
    if (document.querySelector('.elol-apk')) return;
    /* تحت هيدر الصفحة على طول: بعد اللوجو والاسم، قبل أول كارت */
    var brand = document.querySelector('.ll-brand');
    var card = document.querySelector('.ll-open .shim-card');
    var anchor = brand || (card && card.firstElementChild);
    if (!anchor || !anchor.parentNode) return;
    style();
    anchor.parentNode.insertBefore(build(), anchor.nextSibling);
  }

  /* المحتوى بيتبني على مراحل وبيعيد رسم نفسه (مثلاً لما الصفحة تحوّل
     من /elol/ لـ ?year=)، فأي مدخل بنحطه ممكن يتمسح في إعادة الرسم.
     فبدل ما نسيبها مرة واحدة، بنراجع باستمرار ونرجّعه في مكانه لو اختفى. */
  place();
  setInterval(place, 500);
  if (window.MutationObserver) {
    try {
      new MutationObserver(place).observe(document.body, { childList: true, subtree: true });
    } catch (e) {}
  }
})();
