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
