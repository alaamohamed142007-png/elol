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

function arn(n) {
  return String(n).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
}

function norm(q) {
  if (q.type === 'mcq' && Array.isArray(q.options)) {
    const en = q.options.map((o) => String(o.en || o.text || '').trim());
    const ar = q.options.map((o) => String(o.ar || '').trim());
    let ok = q.options.findIndex((o) => o.correct === true);
    if (ok < 0 && q.answer) {
      /* بعض الأوراق بتحط الإجابة حرف (A/B/C/D) مش علامة على الاختيار */
      const letter = String(q.answer).trim().toUpperCase();
      ok = q.options.findIndex((o) => String(o.letter || '').trim().toUpperCase() === letter);
    }
    if (ok < 0 || en.length < 2) return null;
    return { kind: 'mcq', q: clean(q.q_en) || q.q_ar || '', ar: q.q_ar || '', opts: en, optsAr: ar, ok, why: '' };
  }
  if (q.type === 'tf') {
    const a = String(q.answer || '').trim();
    /* بعض الأوراق بتحط الإجابة حرف (A/B)، وبعضها «الإجابة: True»،
       وبعضها «صح (True) — مع سبب». كلهم لازم يتقروا صح، مش True بس اللي بين قوسين. */
    if (/^[A-D]$/i.test(a) && Array.isArray(q.options) && q.options.length === 2) {
      const idx = q.options.findIndex((o) => String(o.letter || '').trim().toUpperCase() === a.toUpperCase());
      if (idx >= 0) {
        return {
          kind: 'tf', q: clean(q.q_en) || q.q_ar || '', ar: q.q_ar || '',
          opts: ['True', 'False'], optsAr: ['صح', 'غلط'], ok: idx,
          why: idx === 0 ? 'True' : 'False'
        };
      }
    }
    const body = a.replace(/^الإجابة:\s*/, '');
    const head = body.match(/^(True|False|صح|غلط)/);
    const tok = head ? head[1] : ((body.match(/True|False|صح|غلط/) || [])[0] || '');
    const isTrue = tok === 'True' || tok === 'صح';
    return {
      kind: 'tf', q: clean(q.q_en) || q.q_ar || '', ar: q.q_ar || '',
      opts: ['True', 'False'], optsAr: ['صح', 'غلط'], ok: isTrue ? 0 : 1,
      why: isTrue ? 'True' : 'False'
    };
  }
  return { kind: 'short', q: clean(q.q_en) || q.q_ar || '', ar: q.q_ar || '', opts: null, ok: -1, why: String(q.answer || '').replace(/^الإجابة:\s*/, '').trim() };
}

/* صفحات أوراق البنك أعمق بمستوى: c/<course>/bank/<paper>/ */
function upPath(sec) {
  return sec && String(sec.slug || '').indexOf('bank/') === 0 ? '../../../../' : '../../../';
}

function page(sec, questions, slug) {
  const scored = questions.filter((q) => q.opts);
  const short = [];
  const lecNum = (String(slug).match(/^(\d+)/) || [])[1] || sec.n;
  /* صفحة «اختبر نفسك» إنجليزي بالكامل: مش بنحط أي نص عربي في الداتا */
  const scoredEn = scored.map((q) => ({ kind: q.kind, q: q.q, opts: q.opts, ok: q.ok, why: q.why }));
  const data = { course: COURSE, lec: lecNum, lecName: sec.ar, scored: scoredEn, short: [] };

  const rows = [];
  let i = 0;
  for (const q of scored) {
    i++;
    const qq = esc(q.q);
    const ar = '';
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
<meta name="description" content="اختبر نفسك في ${esc(sec.ar)} — ${esc(C.title)}: ${arn(questions.length)} سؤال، ${arn(scored.length)} منهم بيتصحّحوا على طول، وأي سؤال تغلط فيه بيتسجل في غلطاتي." />
<meta name="robots" content="index, follow" />
<link rel="stylesheet" href="${upPath(sec)}curriculum-v1.css" />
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
  <p class="cy-crumb"><a href="${upPath(sec)}">اللول ملخصات تمريض</a> <span aria-hidden="true">›</span> <a href="${upPath(sec)}y/spec-1/">أولى تخصصي</a> <span aria-hidden="true">›</span> <a href="${upPath(sec)}y/spec-1/health-assessment-clinical/">${esc(C.title)}</a> <span aria-hidden="true">›</span> <span>اختبر نفسك</span></p>
  <p class="cy-kicker">${esc(C.title)} · ${sec.bank ? 'بنك الأسئلة' : 'قسم ' + esc(sec.n)}</p>
  <h1 class="cy-h1">${esc(sec.ar)}</h1>
  <p class="cy-en-title" dir="ltr">${esc(sec.en)} · Self test</p>
  <p class="cy-lede">${arn(scored.length)} سؤال اختيار وصح وغلط بالإنجليزي، بيتصحّحوا أول ما تجاوب، وأي سؤال تغلط فيه بيتسجل في «غلطاتي» تحت المادة دي.${questions.length > scored.length ? ` والأسئلة الـ${arn(questions.length)} كاملة — إنجليزي وعربي — في <a href="questions.html">ورقة الطباعة</a>.` : ''}</p>

  <div class="qz-bar" role="status" aria-live="polite">
    <span>صح <b class="qz-ok">٠</b></span>
    <span>غلط <b class="qz-no">٠</b></span>
    <span>فاضل <b class="qz-left">${scored.length}</b></span>
  </div>

  <ol class="qz-list">
${rows.join('\n')}
  </ol>

  <p class="qz-done" hidden>خلصت القسم. غلطاتك محفوظة في <a href="${upPath(sec)}ghalati.html">غلطاتي</a>.</p>
  <p class="qz-note">الأسئلة من ملخص القسم نفسه، والإجابات الصح معلّمة على طول. لو حاجة مش واضحة، <a href="${WA}" rel="noopener">كلمني على واتساب</a>.</p>
  <a class="cy-back" href="${upPath(sec)}y/spec-1/health-assessment-clinical/">→ رجوع للمادة</a>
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


function printPage(sec, questions, slug) {
  const C2 = C;
  let i = 0;
  const rows = questions.map((q) => {
    i++;
    const ar = q.ar ? `<span class="qp-ar">${esc(q.ar)}</span>` : '';
    if (q.kind === 'short') {
      return `      <li class="qp-q">
        <p class="qp-t" dir="ltr"><b>${i}</b> ${esc(q.q)}</p>${ar}
        <p class="qp-ans"><b>الإجابة:</b> ${esc(q.why)}</p>
      </li>`;
    }
    const opts = q.opts.map((o, k) => {
      const arb = q.optsAr && q.optsAr[k] ? ` <span class="qp-opt-ar" dir="rtl">${esc(q.optsAr[k])}</span>` : '';
      return `<li class="qp-opt${k === q.ok ? ' is-right' : ''}" dir="ltr"><b>${'ABCD'[k] || k + 1}</b><span>${esc(o)}${arb}</span>${k === q.ok ? '<i aria-label="الإجابة الصحيحة">✓</i>' : ''}</li>`;
    }).join('\n          ');
    return `      <li class="qp-q">
        <p class="qp-t" dir="ltr"><b>${i}</b> ${esc(q.q)}</p>${ar}
        <ul class="qp-opts">
          ${opts}
        </ul>
      </li>`;
  }).join('\n');

  const mcq = questions.filter((q) => q.opts).length;
  const short = questions.length - mcq;

  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="theme-color" content="#f2ebdf" />
<title>أسئلة ${esc(sec.ar)} — ${esc(C2.title)} | اللول ملخصات تمريض</title>
<meta name="description" content="أسئلة ${esc(sec.ar)} من ${esc(C2.title)}: ${arn(questions.length)} سؤال، والإجابة الصح معلّمة. ورقة للطباعة." />
<meta name="robots" content="index, follow" />
<link rel="stylesheet" href="${upPath(sec)}curriculum-v1.css" />
<style>
.qp-wrap{max-width:720px;margin:0 auto;padding:16px 16px calc(30px + env(safe-area-inset-bottom))}
.qp-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin:16px 0 0;padding:12px 14px;border:1px solid var(--ds-hairline);border-radius:14px;background:var(--ds-raised)}
.qp-print{display:inline-flex;align-items:center;gap:6px;padding:8px 14px;border:1px solid #bcd5c8;border-radius:999px;background:var(--ll-teal-soft);color:var(--ll-teal-dark);font:inherit;font-size:12.5px;font-weight:700;cursor:pointer}
.qp-meta{font-size:12px;color:var(--ds-ink-2)}
.qp-list{margin:16px 0 0;padding:0;list-style:none;display:grid;gap:12px}
.qp-q{padding:13px 14px;border:1px solid var(--ds-hairline);border-radius:16px;background:var(--ds-raised);break-inside:avoid}
.qp-t{margin:0;font-size:14.5px;font-weight:700;line-height:1.65}
.qp-t b{display:inline-block;min-width:20px;color:var(--ll-teal-dark)}
.qp-ar{display:block;margin-top:3px;font-size:12.5px;line-height:1.75;color:var(--ds-ink-2)}
.qp-opts{display:grid;gap:5px;margin:9px 0 0;padding:0;list-style:none}
.qp-opt{display:flex;align-items:flex-start;gap:8px;padding:6px 10px;border:1px solid #ece2d2;border-radius:9px;background:#fdf8f0;font-size:13px;line-height:1.6}
.qp-opt b{flex:none;color:var(--ll-teal-dark)}
.qp-opt.is-right{border-color:#9ecab6;background:#e9f2ec}
.qp-opt.is-right i{flex:none;margin-inline-start:auto;color:#2f6a56;font-style:normal;font-weight:700}
.qp-opt-ar{color:#6f675d;font-size:12px}
.qp-ans{margin:9px 0 0;padding:8px 10px;border-radius:9px;background:#f4ecdf;font-size:12.5px;line-height:1.75;color:var(--ds-ink-2)}
@media print{
  body{background:#fff;font-size:11.5pt}
  .qp-wrap{max-width:none;padding:0}
  .cy-crumb,.cy-kicker,.qp-print,.cy-back,.cy-foot,.qp-head{display:none}
  .cy-h1{font-size:16pt;margin:0 0 2pt}
  .cy-lede{font-size:10.5pt;margin:0 0 8pt}
  .qp-list{gap:6pt;margin-top:6pt}
  .qp-q{border:0;border-bottom:1px solid #ddd;border-radius:0;background:#fff;padding:0 0 6pt}
  .qp-opt{background:#fff;border:0;padding:0 0 0 2pt}
  .qp-opt.is-right{background:#eef7f1}
  .qp-ans{background:#f6f2ea}
}
</style>
</head>
<body>
<div class="qp-wrap">
  <p class="cy-crumb"><a href="${upPath(sec)}">اللول ملخصات تمريض</a> <span aria-hidden="true">›</span> <a href="${upPath(sec)}y/spec-1/">أولى تخصصي</a> <span aria-hidden="true">›</span> <a href="${upPath(sec)}y/spec-1/health-assessment-clinical/">${esc(C2.title)}</a> <span aria-hidden="true">›</span> <span>أسئلة القسم</span></p>
  <p class="cy-kicker">${esc(C2.title)} · ${sec.bank ? 'بنك الأسئلة' : 'قسم ' + esc(sec.n)}</p>
  <h1 class="cy-h1">أسئلة ${esc(sec.ar)}</h1>
  <p class="cy-en-title" dir="ltr">${esc(sec.en)} · Questions</p>
  <p class="cy-lede">${arn(questions.length)} سؤال في القسم، والإجابة الصح معلّمة بأخضر. نفس أسئلة «اختبر نفسك» بالظبط، بس دي للطباعة.</p>

  <div class="qp-head">
    <span class="qp-meta">${arn(questions.length)} سؤال · ${esc(C2.title)} · ${sec.bank ? 'بنك الأسئلة' : 'قسم ' + esc(sec.n)}</span>
    <button type="button" class="qp-print" onclick="window.print()">اطبع الورقة</button>
  </div>

  <ol class="qp-list">
${rows}
  </ol>

  <a class="cy-back" href="${upPath(sec)}y/spec-1/health-assessment-clinical/">→ رجوع للمادة</a>
  <p class="cy-foot">اللول ملخصات تمريض (ELOL Nursing). ورقة أسئلة من ملخص القسم، والإجابات الصح معلّمة.</p>
</div>
</body>
</html>
`;
}


/* ---------- أوراق بنك الأسئلة ---------- */
function bankQuizzes() {
  const bank = C.bank;
  if (!bank || !bank.papers) return;
  for (const paper of bank.papers) {
    const dir = path.join(ROOT, 'c', COURSE, 'bank', paper.id);
    const qf = path.join(dir, 'questions.json');
    if (!fs.existsSync(qf)) continue;
    const raw = JSON.parse(fs.readFileSync(qf, 'utf8'));
    const list = (raw.questions || []).map(norm).filter(Boolean);
    const sec = { n: arn(bank.papers.indexOf(paper) + 1), ar: paper.name, en: paper.name, slug: 'bank/' + paper.id, bank: true };
    fs.writeFileSync(path.join(dir, 'quiz.html'), page(sec, list, sec.slug));
    fs.writeFileSync(path.join(dir, 'questions.html'), printPage(sec, list, sec.slug));
    console.log('wrote bank quiz', paper.id, list.length + 'q');
  }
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
  fs.writeFileSync(path.join(dir, 'questions.html'), printPage(sec, list, sec.slug));
  console.log('wrote', path.relative(ROOT, path.join(dir, 'quiz.html')), '+ questions.html', list.length + 'q', scored + ' scored');
  n++;
}
bankQuizzes();
console.log(n + ' quiz pages');
