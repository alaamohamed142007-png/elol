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

/* إلول — وضع المذاكرة: خط أكبر + ثيم ليلي، والاختيار بيتحفظ على الجهاز. */
(function () {
  'use strict';

  var KEY = 'elol-study-v1';
  var mountedOn = null;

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

  function build() {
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

  function tick() {
    var slot = document.querySelector('.ll-study-toggle-slot');
    if (!slot) { mountedOn = null; return; }
    if (slot === mountedOn && slot.firstChild) return;
    slot.innerHTML = '';
    slot.appendChild(build());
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
    apply(read());
    tick();
    if (window.MutationObserver) {
      new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
