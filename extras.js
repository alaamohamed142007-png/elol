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

/* إلول — وضع المذاكرة (خط أكبر + ثيم ليلي) + مؤقت مذاكرة ٢٥ دقيقة.
   الاتنين بيتحفظوا على الجهاز، وشغالين أوفلاين. */
(function () {
  'use strict';

  var KEY = 'elol-study-v1';
  var TKEY = 'elol-timer-v1';
  var TOTAL = 25 * 60;
  var mountedOn = null;
  var t = { left: TOTAL, endAt: 0, running: false, done: false };
  var els = {};
  var iv = 0;

  /* ---------- وضع المذاكرة ---------- */

  function read() {
    try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; }
  }

  function apply(on) {
    var d = document.documentElement;
    if (on) { d.classList.add('ll-big'); d.classList.add('ll-night'); }
    else { d.classList.remove('ll-big'); d.classList.remove('ll-night'); }
  }

  function save(on) {
    try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) {}
  }

  function buildToggle() {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'lst-btn';
    btn.setAttribute('aria-pressed', read() ? 'true' : 'false');
    btn.setAttribute('aria-label', 'وضع المذاكرة: خط أكبر وثيم ليلي');

    var ico = document.createElement('span');
    ico.className = 'lst-ico';
    ico.setAttribute('aria-hidden', 'true');
    ico.textContent = '☾';

    var txt = document.createElement('span');
    txt.className = 'lst-txt';
    txt.textContent = 'وضع المذاكرة';

    var sw = document.createElement('span');
    sw.className = 'lst-switch';
    sw.setAttribute('aria-hidden', 'true');
    var dot = document.createElement('span');
    dot.className = 'lst-dot';
    sw.appendChild(dot);

    btn.appendChild(ico);
    btn.appendChild(txt);
    btn.appendChild(sw);

    btn.addEventListener('click', function () {
      var on = btn.getAttribute('aria-pressed') !== 'true';
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      apply(on);
      save(on);
    });

    return btn;
  }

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
    row.appendChild(buildToggle());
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
    apply(read());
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
