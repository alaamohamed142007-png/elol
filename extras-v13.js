/* إلول — طبقة v13: مدخل ثابت لتطبيق الأندرويد في أعلى الصفحة الرئيسية.
   الشريط القديم كان بيظهر مرة واحدة بس، فاللي دخل قبل كده ما بقاش يشوفه.
   ده مدخل دايم، في مكانه الطبيعي تحت أزرار الهيدر، ومش بيغطي أي حاجة. */
(function () {
  'use strict';

  var APK = 'https://github.com/alaamohamed142007-png/elol/releases/download/android-1.0.0/elol-nursing-1.0.0.apk';
  var done = false;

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
    if (done || document.querySelector('.elol-apk')) return;
    /* تحت هيدر الصفحة على طول: بعد اللوجو والاسم، قبل أول كارت */
    var brand = document.querySelector('.ll-brand');
    var card = document.querySelector('.ll-open .shim-card');
    var anchor = brand || (card && card.firstElementChild);
    if (!anchor || !anchor.parentNode) return;
    style();
    anchor.parentNode.insertBefore(build(), anchor.nextSibling);
    done = true;
  }

  /* المحتوى بيتبني على مراحل، فبنحاول كذا مرة وبعد كده نراقب التغييرات */
  var tries = 0;
  var timer = setInterval(function () {
    tries++;
    place();
    if (done || tries > 60) clearInterval(timer);
  }, 400);

  if (window.MutationObserver) {
    try {
      new MutationObserver(function () { place(); }).observe(document.body, { childList: true, subtree: true });
    } catch (e) {}
  }
})();
