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
