/* إلول — مواعيد الصلاة بحسب مكان الزائر، وسجل «صليت / مسليتش» لكل صلاة.
   المواعيد من Aladhan، والمدينة من reverse geocode. لو الزائر موافقش على
   تحديد مكانه، بنستخدم القاهرة ونكتب على الشاشة إن المواعيد للقاهرة.
   التذكير بيشتغل والموقع مفتوح. لو الصفحة اتقفلت مفيش تذكير، إلا لو الزائر
   سمح بالإشعارات والتاب لسه شغال في الخلفية. */
(function () {
  'use strict';

  var P = [['Fajr', 'الفجر'], ['Dhuhr', 'الظهر'], ['Asr', 'العصر'], ['Maghrib', 'المغرب'], ['Isha', 'العشاء']];
  var CACHE = 'elol-prayer-cache-v2', LOG = 'elol-prayer-log-v1', REM = 'elol-prayer-remind-v1', LOC = 'elol-prayer-loc-v1';
  var DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var REM_MIN = 15;
  /* لو مفيش مكان: القاهرة. method=5 هي طريقة الهيئة المصرية العامة للمساحة. */
  var FALLBACK = { lat: 30.0444, lon: 31.2357, name: 'القاهرة', method: 5, fallback: true };
  var METHOD_BY_COUNTRY = { EG: 5, SA: 4, AE: 16, KW: 9, QA: 10, JO: 23, US: 2, CA: 2, GB: 3 };

  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function apiDate(d) { return pad(d.getDate()) + '-' + pad(d.getMonth() + 1) + '-' + d.getFullYear(); }
  function read(k) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function minutes(hhmm) { var m = /^(\d{1,2}):(\d{2})/.exec(hhmm || ''); return m ? (+m[1]) * 60 + (+m[2]) : null; }
  function nowMinutes() { var d = new Date(); return d.getHours() * 60 + d.getMinutes(); }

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
    var today = dayKey();
    var c = read(CACHE);
    if (c && c.d === today && c.t && Math.abs((c.lat || 0) - loc.lat) < 0.05 && Math.abs((c.lon || 0) - loc.lon) < 0.05) {
      cb(c, false);
      return;
    }
    var url = 'https://api.aladhan.com/v1/timings/' + apiDate(new Date()) +
      '?latitude=' + loc.lat + '&longitude=' + loc.lon + '&method=' + (loc.method || 3) +
      '&timezonestring=' + encodeURIComponent(Intl.DateTimeFormat().resolvedOptions().timeZone || 'Africa/Cairo');
    var done = false;
    var finish = function (rec, stale) { if (!done) { done = true; cb(rec, stale); } };
    try {
      fetch(url, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
        var t = j && j.data && j.data.timings;
        if (!t) throw new Error('no timings');
        var h = j.data.date && j.data.date.hijri;
        var rec = {
          d: today, at: Date.now(), lat: loc.lat, lon: loc.lon, name: loc.name, fallback: !!loc.fallback,
          t: { Fajr: t.Fajr, Dhuhr: t.Dhuhr, Asr: t.Asr, Maghrib: t.Maghrib, Isha: t.Isha },
          h: h ? (h.day + ' ' + h.month.ar + ' ' + h.year) : ''
        };
        write(CACHE, rec);
        finish(rec, false);
      }).catch(function () { finish(c && c.t ? c : null, true); });
    } catch (e) { finish(c && c.t ? c : null, true); }
    setTimeout(function () { finish(read(CACHE), true); }, 9000);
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
    var st = remState();
    if (!st.on || !rec || !rec.t) return;
    var now = Date.now();
    P.forEach(function (p) {
      var m = minutes(rec.t[p[0]]);
      if (m === null) return;
      var d = new Date(); d.setHours(Math.floor(m / 60), m % 60, 0, 0);
      var ms = d.getTime() - st.min * 60000 - now;
      if (ms > 0 && ms < 86400000) timers.push(setTimeout(function () { fire(p[1]); }, ms));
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
    var name = (rec && rec.name) || loc.name || FALLBACK.name;
    var fb = rec ? rec.fallback : !!loc.fallback;
    tx.innerHTML = 'المواعيد لـ <b>' + name + '</b>' + (fb ? ' <small>(مش مكانك)</small>' : '');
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

  function paint(rec, stale) {
    var s = buildSheet();
    var now = new Date();
    var dateTxt = DAYS[now.getDay()] + ' ' + now.getDate() + ' ' + MONTHS[now.getMonth()];
    if (rec && rec.h) dateTxt += ' · ' + rec.h;
    s.querySelector('.ll-ps-date').textContent = dateTxt;
    paintPlace(rec);

    var list = s.querySelector('.ll-ps-list');
    var nextBox = s.querySelector('.ll-ps-next');

    if (!rec || !rec.t) {
      list.innerHTML = '<li class="ll-ps-row"><span class="ll-ps-nm">مش قادر أجيب المواعيد دلوقتي</span>' +
        '<button type="button" class="ll-ps-tog ll-ps-retry">جرّب تاني</button></li>';
      var r = list.querySelector('.ll-ps-retry');
      if (r) r.addEventListener('click', function () { load(true); });
      nextBox.hidden = true;
      s.querySelector('.ll-ps-hist').innerHTML = '';
      return;
    }

    var nm = nowMinutes(), nextK = null, nextMin = null;
    P.forEach(function (p) {
      var m = minutes(rec.t[p[0]]);
      if (m !== null && m > nm && (nextMin === null || m < nextMin)) { nextMin = m; nextK = p[0]; }
    });

    var all = logAll(), day = all[dayKey()] || {};
    list.innerHTML = P.map(function (p) {
      var mark = typeof day[p[0]] === 'number' ? day[p[0]] : null;
      return '<li class="ll-ps-row' + (p[0] === nextK ? ' is-next' : '') + '" data-k="' + p[0] + '">' +
        '<span class="ll-ps-nm">' + p[1] + '</span>' +
        '<span class="ll-ps-tm">' + (rec.t[p[0]] || '—') + '</span>' +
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
    } else {
      nextBox.textContent = 'خلصت صلوات النهارده. ربنا يتقبل.';
    }
    if (stale) nextBox.textContent = 'دي مواعيد آخر مرة اتجابت من النت. ' + nextBox.textContent;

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

  function load(force) {
    if (force) { try { localStorage.removeItem(CACHE); } catch (e) {} }
    var loc = savedLoc();
    fetchTimes(loc, function (rec, stale) {
      paint(rec, stale);
      if (!rec) {
        setTimeout(function () {
          fetchTimes(loc, function (r2, s2) { if (r2) paint(r2, s2); });
        }, 1500);
      }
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
    setInterval(function () {
      if (sheet && !sheet.hidden) paint(read(CACHE), false);
    }, 60000);
    fetchTimes(savedLoc(), function (rec) { scheduleReminders(rec); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
