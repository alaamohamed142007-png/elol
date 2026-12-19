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
