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
