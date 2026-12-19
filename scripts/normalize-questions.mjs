/* إلول — بيفصل نص الاختيارات في questions.json لإنجليزي وعربي.
   الصيغة: {letter, en, ar, correct}. الشغل ده مرة واحدة، وبعد كده البيانات
   نفسها هي اللي شايلة اللغتين، ومفيش قص نص وقت العرض. */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const COURSE = 'health-assessment-clinical';
const C = JSON.parse(fs.readFileSync(path.join(ROOT, 'curriculum-v1.json'), 'utf8')).courses[COURSE];

const SEP = /\s+[—–-]\s+/;

function split(text) {
  const raw = String(text || '').trim();
  const m = raw.match(SEP);
  if (!m) return { en: raw, ar: '' };
  const i = raw.indexOf(m[0]);
  return { en: raw.slice(0, i).trim(), ar: raw.slice(i + m[0].length).trim() };
}

for (const sec of C.sections) {
  const f = path.join(ROOT, 'c', COURSE, sec.slug, 'questions.json');
  if (!fs.existsSync(f)) continue;
  const data = JSON.parse(fs.readFileSync(f, 'utf8'));
  let n = 0;
  for (const q of data.questions || []) {
    if (!Array.isArray(q.options)) continue;
    q.options = q.options.map((o) => {
      const parts = split(o.text);
      n++;
      return { letter: o.letter, en: parts.en, ar: parts.ar, correct: o.correct === true };
    });
  }
  fs.writeFileSync(f, JSON.stringify(data, null, 1));
  console.log('normalized', path.relative(ROOT, f), n + ' options');
}
