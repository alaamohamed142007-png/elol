/* إلول — طبقة v11: الاسم بيتفتكر بعد أول مرة، والتبديل بين السنين يمشي على طول.
   قبل كده index.html كان بيمسح مفتاح الزائر من التخزين في كل تحميل، فرجوع
   الزائر (أو تبديل السنة) كان بيرجّعه لشاشة الاسم. دلوقتي الاسم بيتحفظ أول ما
   يدوس «صلّي على النبي»، ولو محفوظ الصفحة بتدخل على طول بنفس الاسم،
   ولو مفيش اسم محفوظ بس بتسأل زي الأول. */
(function () {
  'use strict';

  var KEY = 'elol:name';

  function saved() {
    try { return (localStorage.getItem(KEY) || '').trim(); } catch (e) { return ''; }
  }

  function remember(value) {
    try { if (value) localStorage.setItem(KEY, value); } catch (e) {}
  }

  function gateInput() {
    return document.querySelector('.ll-intro-field input');
  }

  function gateButton() {
    return document.querySelector('.ll-intro-btn');
  }

  function showGate() {
    document.documentElement.classList.remove('elol-returning');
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
  if (!name) { showGate(); return; }

  /* الاسم محفوظ: نملأ الخانة وندوس بدل الزائر، والصفحة تفتح على طول */
  var tries = 0;
  var timer = setInterval(function () {
    tries++;
    var input = gateInput();
    var button = gateButton();
    if (input && button) {
      clearInterval(timer);
      if (!input.value) {
        input.value = name;
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
      }
      setTimeout(function () {
        var again = gateButton();
        if (again) again.click();
      }, 40);
      setTimeout(showGate, 700);
      return;
    }
    if (tries > 24) { clearInterval(timer); showGate(); }
  }, 120);
})();
