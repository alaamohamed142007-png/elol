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
