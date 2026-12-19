/* إلول — بيبني صفحة «اختبر نفسك» لكل قسم من questions.json اللي جوه مجلد القسم.
   التشغيل: node scripts/build-quiz.mjs
   الأسئلة بتتحوّل لصيغة الموقع (mcq / صح-غلط / مقالي)، والغلط بيتسجل في غلطاتي
   تحت المادة دي بالذات. */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const D = JSON.parse(fs.readFileSync(path.join(ROOT, 'curriculum-v1.json'), 'utf8'));
const COURSE = 'health-assessment-clinical';
const C = D.courses[COURSE];
const WA = 'https://wa.me/201551217310?s=t';

const esc = (s) => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const clean = (t) => String(t || '').replace(/^\s*\d+\.\s*/, '').trim();

function norm(q) {
  if (q.type === 'mcq' && Array.isArray(q.options)) {
    const opts = q.options.map((o) => String(o.text || '').trim());
    let ok = q.options.findIndex((o) => o.correct === true);
    if (ok < 0 || opts.length < 2) return null;
    return { kind: 'mcq', q: clean(q.q_en) || q.q_ar || '', ar: q.q_ar || '', opts, ok, why: '' };
  }
  if (q.type === 'tf') {
    const a = String(q.answer || '');
    const isTrue = /\(True\)/.test(a) ? true : /\(False\)/.test(a) ? false : /صح/.test(a);
    return {
      kind: 'tf', q: clean(q.q_en) || q.q_ar || '', ar: q.q_ar || '',
      opts: ['صح (True)', 'غلط (False)'], ok: isTrue ? 0 : 1,
      why: a.replace(/^الإجابة:\s*/, '').trim()
    };
  }
  return { kind: 'short', q: clean(q.q_en) || q.q_ar || '', ar: q.q_ar || '', opts: null, ok: -1, why: String(q.answer || '').replace(/^الإجابة:\s*/, '').trim() };
}

function page(sec, questions, slug) {
  const scored = questions.filter((q) => q.opts);
  const short = questions.filter((q) => !q.opts);
  const lecNum = (String(slug).match(/^(\d+)/) || [])[1] || sec.n;
  const data = { course: COURSE, lec: lecNum, lecName: sec.ar, scored, short };

  const rows = [];
  let i = 0;
  for (const q of questions) {
    i++;
    const qq = esc(q.q);
    const ar = q.ar ? `<span class="qz-ar">${esc(q.ar)}</span>` : '';
    if (q.kind === 'short') {
      rows.push(`      <li class="qz-q" data-kind="short">
        <p class="qz-t" dir="ltr"><b>${i}</b> ${qq}</p>${ar}
        <button type="button" class="qz-reveal">شوف الإجابة</button>
        <p class="qz-why" hidden>${esc(q.why)}</p>
      </li>`);
    } else {
      const opts = q.opts.map((o, k) => `<button type="button" class="qz-opt" data-k="${k}"><b>${'ABCD'[k] || k + 1}</b><span>${esc(o)}</span></button>`).join('\n          ');
      rows.push(`      <li class="qz-q" data-kind="${q.kind}" data-ok="${q.ok}">
        <p class="qz-t" dir="ltr"><b>${i}</b> ${qq}</p>${ar}
        <div class="qz-opts">
          ${opts}
        </div>
        <p class="qz-why" hidden>${esc(q.why || '')}</p>
      </li>`);
    }
  }

  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="theme-color" content="#f2ebdf" />
<title>اختبر نفسك · ${esc(sec.ar)} | ${esc(C.title)}</title>
<meta name="description" content="اختبر نفسك في ${esc(sec.ar)} — ${esc(C.title)}: ${scored.length} سؤال اختيار وصح وغلط بيتصحّحوا على طول، وأي سؤال تغلط فيه بيتسجل في غلطاتي." />
<meta name="robots" content="index, follow" />
<link rel="stylesheet" href="../../../curriculum-v1.css" />
<style>
.qz-wrap{max-width:720px;margin:0 auto;padding:16px 16px calc(34px + env(safe-area-inset-bottom))}
.qz-bar{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:10px;margin:14px 0 4px;padding:9px 12px;border:1px solid var(--ds-hairline);border-radius:13px;background:var(--ds-raised);font-size:12.5px;font-weight:700;color:var(--ds-ink-2)}
.qz-bar b{color:var(--ll-teal-dark)}
.qz-list{margin:12px 0 0;padding:0;list-style:none;display:grid;gap:10px}
.qz-q{padding:13px 14px;border:1px solid var(--ds-hairline);border-radius:16px;background:var(--ds-raised)}
.qz-t{margin:0;font-size:14.5px;font-weight:700;line-height:1.6;color:var(--ds-ink)}
.qz-t b{display:inline-block;min-width:20px;color:var(--ll-teal-dark)}
.qz-ar{display:block;margin-top:3px;font-size:12.5px;line-height:1.7;color:var(--ds-ink-2)}
.qz-opts{display:grid;gap:6px;margin:10px 0 0}
.qz-opt{display:flex;align-items:flex-start;gap:8px;padding:9px 11px;border:1px solid #e6dbca;border-radius:11px;background:#fdf8f0;color:inherit;font:inherit;font-size:13px;line-height:1.6;text-align:start;cursor:pointer}
.qz-opt b{flex:none;color:var(--ll-teal-dark)}
.qz-opt.is-right{border-color:#9ecab6;background:#e9f2ec}
.qz-opt.is-wrong{border-color:#e0b6c2;background:#fbeef1}
.qz-opt[disabled]{cursor:default;opacity:1}
.qz-why{margin:9px 0 0;padding:9px 11px;border-radius:10px;background:#f4ecdf;font-size:12.5px;line-height:1.75;color:var(--ds-ink-2)}
.qz-reveal{margin-top:9px;padding:6px 12px;border:1px solid var(--ds-hairline);border-radius:999px;background:#f4ecdf;color:var(--ll-teal-dark);font:inherit;font-size:12px;font-weight:700;cursor:pointer}
.qz-note{margin:16px 0 0;font-size:12px;line-height:1.85;color:var(--ds-ink-4)}
.qz-done{margin:14px 0 0;padding:12px 14px;border:1px solid #bcd5c8;border-radius:14px;background:var(--ll-teal-soft);font-size:13.5px;font-weight:700;color:var(--ll-teal-dark);text-align:center}
</style>
</head>
<body>
<div class="qz-wrap">
  <p class="cy-crumb"><a href="../../../">اللول ملخصات تمريض</a> <span aria-hidden="true">›</span> <a href="../../../y/spec-1/">أولى تخصصي</a> <span aria-hidden="true">›</span> <a href="../../">${esc(C.title)}</a> <span aria-hidden="true">›</span> <span>اختبر نفسك</span></p>
  <p class="cy-kicker">${esc(C.title)} · قسم ${esc(sec.n)}</p>
  <h1 class="cy-h1">${esc(sec.ar)}</h1>
  <p class="cy-en-title" dir="ltr">${esc(sec.en)} · Self test</p>
  <p class="cy-lede">${scored.length} سؤال اختيار وصح وغلط بيتصحّحوا أول ما تجاوب، وأي سؤال تغلط فيه بيتسجل في «غلطاتي» تحت المادة دي.${short.length ? ` وفي ${short.length} أسئلة مقالية بتشوف إجابتها بعد ما تحاول.` : ''}</p>

  <div class="qz-bar" role="status" aria-live="polite">
    <span>صح <b class="qz-ok">٠</b></span>
    <span>غلط <b class="qz-no">٠</b></span>
    <span>فاضل <b class="qz-left">${scored.length}</b></span>
  </div>

  <ol class="qz-list">
${rows.join('\n')}
  </ol>

  <p class="qz-done" hidden>خلصت القسم. غلطاتك محفوظة في <a href="../../../ghalati.html">غلطاتي</a>.</p>
  <p class="qz-note">الأسئلة من ملخص القسم نفسه، والإجابات الصح معلّمة على طول. لو حاجة مش واضحة، <a href="${WA}" rel="noopener">كلمني على واتساب</a>.</p>
  <a class="cy-back" href="../../">→ رجوع للمادة</a>
</div>
<script>
(function () {
  'use strict';
  var DATA = ${JSON.stringify(data)};
  var KEY = 'elol:c:' + DATA.course + ':mistakes-v1';
  var total = DATA.scored.length;
  var okCount = 0, noCount = 0;
  var qOk = document.querySelector('.qz-ok'), qNo = document.querySelector('.qz-no'), qLeft = document.querySelector('.qz-left');
  var doneBox = document.querySelector('.qz-done');

  function arNum(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function hash(s) { var h = 5381, i; for (i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  function read() {
    try { var v = JSON.parse(localStorage.getItem(KEY) || 'null'); if (v && Object.prototype.toString.call(v.items) === '[object Array]') return v; } catch (e) {}
    return { v: 1, items: [] };
  }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }
  function upsert(rec) {
    var d = read(), i;
    for (i = 0; i < d.items.length; i++) if (d.items[i].id === rec.id) { rec.at = d.items[i].at || rec.at; rec.tries = (d.items[i].tries || 0) + 1; d.items[i] = rec; save(d); return; }
    rec.tries = 1; d.items.push(rec); save(d);
  }
  function drop(id) {
    var d = read(), out = [], hit = false, i;
    for (i = 0; i < d.items.length; i++) { if (d.items[i].id === id) hit = true; else out.push(d.items[i]); }
    if (hit) { d.items = out; save(d); }
  }
  function paint() {
    if (qOk) qOk.textContent = arNum(okCount);
    if (qNo) qNo.textContent = arNum(noCount);
    if (qLeft) qLeft.textContent = arNum(total - okCount - noCount);
    if (doneBox && okCount + noCount >= total) doneBox.hidden = false;
  }

  var qs = [].slice.call(document.querySelectorAll('.qz-q'));
  var qi = 0;
  qs.forEach(function (box) {
    if (box.getAttribute('data-kind') === 'short') {
      var rev = box.querySelector('.qz-reveal');
      var why = box.querySelector('.qz-why');
      if (rev) rev.addEventListener('click', function () {
        why.hidden = false;
        rev.hidden = true;
      });
      return;
    }
    var item = DATA.scored[qi++];
    if (!item) return;
    var opts = [].slice.call(box.querySelectorAll('.qz-opt'));
    var answered = false;
    opts.forEach(function (b, k) {
      b.addEventListener('click', function () {
        if (answered) return;
        answered = true;
        var right = k === item.ok;
        opts.forEach(function (o, j) {
          o.disabled = true;
          if (j === item.ok) o.classList.add('is-right');
          else if (j === k) o.classList.add('is-wrong');
        });
        var why = box.querySelector('.qz-why');
        if (why && item.why) why.hidden = false;
        var id = hash(item.kind + '|' + item.q);
        if (right) { okCount++; drop(id); }
        else {
          noCount++;
          upsert({ id: id, course: DATA.course, lec: DATA.lec, lecName: DATA.lecName, kind: item.kind, q: item.q, opts: item.opts, ok: item.ok, why: item.why || '', src: 'st', at: Date.now() });
        }
        paint();
      });
    });
  });
  paint();
})();
</script>
</body>
</html>
`;
}

let n = 0;
for (const sec of C.sections) {
  const dir = path.join(ROOT, 'c', COURSE, sec.slug);
  const qf = path.join(dir, 'questions.json');
  if (!fs.existsSync(qf)) continue;
  const raw = JSON.parse(fs.readFileSync(qf, 'utf8'));
  const list = (raw.questions || []).map(norm).filter(Boolean);
  const scored = list.filter((q) => q.opts).length;
  fs.writeFileSync(path.join(dir, 'quiz.html'), page(sec, list, sec.slug));
  console.log('wrote', path.relative(ROOT, path.join(dir, 'quiz.html')), list.length + 'q', scored + ' scored');
  n++;
}
console.log(n + ' quiz pages');
