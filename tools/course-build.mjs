// node tools/course-build.mjs [--check]
// Turns the written lessons (content/<course>/*.txt) into src/course-<course>.json, which src/course.html reads.
// It refuses a lesson with a missing part, a question without exactly one right answer, or a figure nobody draws.
//
// A lesson file, line by line:
//   @track id | name | level | who it is for        @desc text        @out what the learner can do after it
//   @lesson title | minutes | lab                   @goal text        @know what is needed first
//   body:  # heading   paragraph   - bullet   | table | row |   !fig name | caption   !note text   !x wrong => right
//   @ex title, then body lines                      @try question => answer
//   @do task, then + criterion lines
//   @q question, then * right answer, - wrong answers, = why
//   @n question => number => why                    @o question, then - items in the right order, = why
//   @end point to keep                              @src title | https address
//
// Beside the lessons, content/<course>/more/*.txt adds to a lesson named by its id:
//   @for lesson-id       @easy the idea in everyday words       @deep then body lines
//   @lab what is made | lab (the lab of the lesson when left out), then one step a line, and:
//   = what is seen at the end                       !x problem => what to do
// A step writes the name of a control as [[name]]. The names each lab shows are in content/labs/<lab>.txt; when a lab renames one,
// a line in content/labs/rename.txt corrects every lesson.
// The tajweed course has no lesson files of its own. Its 48 lessons are those of the reader's path, src/reciter-path.json, and stay in that
// one place; content/tajweed/tracks.json describes its tracks, and the more/ files bring what the path does not have. They take three more tags:
//   @map  body lines shown at the top, before the lesson      @ex  body lines added to its worked example      @try and @end as above
//   @lab title | lab | what to open in it (l=ق, r=ikhfa, 112:1, a page)
// and name verses as {112:1 هو الله}; tools/ayat.mjs explains this and brings the text.
// content/<course>/videos.json holds { lesson-id: [[title, channel, YouTube id, language]] }
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { expander, REF } from './ayat.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), check = process.argv.includes('--check');
const COURSES = {
  design: { name: 'منهج التصميم', hint: 'تباين، شبكة، تشكيل', desc: 'من أول خط ترسمه إلى مجلة وتطبيق من نظام واحد. كل درس: شرح قصير، ومثال محلول، وتدريب، وتطبيق في المعمل، واختبار.', labs: { vector: 'معمل المتجهات', layout: 'معمل التخطيط', motion: 'معمل الموشن', colors: 'مختبر الألوان', type: 'مقياس الخطوط', images: 'محرر الصور', video: 'معمل الفيديو', '3d': 'المعمل ثلاثي الأبعاد', lab: 'مختبر التصميم' } },
  research: { name: 'منهج البحث العلمي', hint: 'عينة، تحيز، فترة الثقة', desc: 'من ملاحظة في يومك إلى ورقة يقرؤها الناس. كل درس: شرح قصير، ومثال محلول، وتدريب، وتطبيق في أدوات البحث، واختبار.', labs: { pico: 'أداة PICO', lit: 'الأدبيات', papers: 'الأوراق المشروحة', library: 'المكتبة', calc: 'الحاسبات', pci: 'محوّل p↔CI', imradgen: 'مولّد IMRAD', chk: 'قوائم التحقق', cite: 'مولّد الاقتباس', templates: 'القوالب', prompts: 'البرومبتات' } },
  tajweed: { path: true, name: 'منهج التجويد', hint: 'قلقلة، إخفاء، مد', desc: 'من مخرج الحرف إلى سورة كاملة بميزان ثابت، برواية حفص عن عاصم من طريق الشاطبية. كل درس: شرح مبسط ثم مفصل، وآية محللة، وتدريب، وتطبيق داخل أدوات القرآن، واختبار.', labs: { mk: 'المخارج 3D', ayah: 'الآية الملوّنة', tasmi: 'التسميع' } }
};
const LEVELS = ['مبتدئ', 'متوسط', 'متقدم'];

/* one line of a body: heading, paragraph, list, table, figure, note, mistake */
function bodyLine(list, line, bad, figs) {
  const last = list[list.length - 1]; let m;
  if (line.startsWith('# ')) list.push(['h', line.slice(2)]);
  else if (line.startsWith('- ')) last && last[0] === 'l' ? last[1].push(line.slice(2)) : list.push(['l', [line.slice(2)]]);
  else if (line.startsWith('|')) { const row = line.replace(/^\||\|$/g, '').split('|').map(x => x.trim()); if (last && last[0] === 't') { if (row.length !== last[1][0].length) bad('table row has ' + row.length + ' cells, not ' + last[1][0].length); last[1].push(row); } else list.push(['t', [row]]); }
  else if ((m = /^!fig (\S+) \| (.+)$/.exec(line))) { if (!figs.has(m[1])) bad('no figure called ' + m[1]); list.push(['f', m[1], m[2]]); }
  else if (line.startsWith('!note ')) list.push(['n', line.slice(6)]);
  else if (line.startsWith('!x ')) { const p = line.slice(3).split('=>').map(x => x.trim()); if (p.length !== 2) bad('!x needs one =>'); list.push(['x', ...p]); }
  else if (/^[!+*=]/.test(line)) bad('unknown line: ' + line.slice(0, 40));
  else list.push(['p', line]);
}
function parse(file, course, figs) {
  const errs = [], lines = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/);
  let track = null, L = null, Q = null, at = 'body', n = 0;
  const bad = m => errs.push(`${path.basename(file)}:${n} ${m}`), two = (s, by) => { const p = s.split(by).map(x => x.trim()); return p; };
  const block = (list, line) => bodyLine(list, line, bad, figs);
  for (const raw of lines) {
    n++; const line = raw.trim(); if (!line) continue;
    const m = /^@(\w+)\s*(.*)$/.exec(line);
    if (m) {
      const [, tag, rest] = m; Q = null;
      if (tag === 'track') { const p = two(rest, '|'); if (p.length !== 4) bad('@track needs four parts'); if (!LEVELS.includes(p[2])) bad('level ' + p[2]); track = { id: p[0], name: p[1], level: p[2], who: p[3], desc: '', out: [], lessons: [] }; }
      else if (tag === 'desc') track.desc = rest;
      else if (tag === 'out') track.out.push(rest);
      else if (tag === 'lesson') { const p = two(rest, '|'); if (p.length !== 3 || !(p[1] > 0)) bad('@lesson needs title | minutes | lab'); if (!course.labs[p[2]]) bad('no lab ' + p[2]); L = { id: track.id + '-' + (track.lessons.length + 1), t: p[0], min: +p[1], lab: p[2], goal: [], know: [], body: [], ex: null, try: [], do: null, q: [], end: [], src: [], line: n }; track.lessons.push(L); at = 'body'; }
      else if (tag === 'goal') L.goal.push(rest);
      else if (tag === 'know') L.know.push(rest);
      else if (tag === 'ex') { L.ex = { t: rest, b: [] }; at = 'ex'; }
      else if (tag === 'try') { const p = two(rest, '=>'); if (p.length !== 2) bad('@try needs one =>'); L.try.push(p); at = ''; }
      else if (tag === 'do') { L.do = { t: rest, c: [] }; at = 'do'; }
      else if (tag === 'q') { Q = { k: 'c', q: rest, o: [], c: -1, w: '' }; L.q.push(Q); at = 'q'; }
      else if (tag === 'o') { Q = { k: 'o', q: rest, o: [], w: '' }; L.q.push(Q); at = 'q'; }
      else if (tag === 'n') { const p = two(rest, '=>'); if (p.length !== 3 || isNaN(p[1])) bad('@n needs question => number => why'); L.q.push({ k: 'n', q: p[0], a: +p[1], w: p[2] }); at = ''; }
      else if (tag === 'end') { L.end.push(rest); at = ''; }
      else if (tag === 'src') { const p = two(rest, '|'); if (p.length !== 2 || !/^https:\/\//.test(p[1])) bad('@src needs title | https address'); L.src.push(p); at = ''; }
      else bad('unknown tag @' + tag);
      continue;
    }
    if (!L) { bad('text before the first lesson'); continue; }
    if (at === 'body') block(L.body, line);
    else if (at === 'ex') block(L.ex.b, line);
    else if (at === 'do' && line.startsWith('+ ')) L.do.c.push(line.slice(2));
    else if (at === 'q') {
      if (line.startsWith('!fig ')) { const f = line.slice(5).split('|')[0].trim(); if (!figs.has(f)) bad('no figure called ' + f); Q.f = f; }
      else if (line.startsWith('* ') && Q.k === 'c') { if (Q.c >= 0) bad('two right answers'); Q.c = Q.o.length; Q.o.push(line.slice(2)); }
      else if (line.startsWith('- ')) Q.o.push(line.slice(2));
      else if (line.startsWith('= ')) Q.w = line.slice(2);
      else bad('unexpected in a question: ' + line.slice(0, 40));
    } else bad('nothing takes this line: ' + line.slice(0, 40));
  }
  for (const l of track.lessons) {
    const e = m => errs.push(`${path.basename(file)}:${l.line} «${l.t}» ${m}`);
    if (!l.goal.length) e('has no goal'); if (!l.know.length) e('does not say what is needed first');
    if (l.body.length < 4) e('is an outline, not a lesson'); if (!l.ex || !l.ex.b.length) e('has no worked example');
    if (!l.try.length) e('has no exercise'); if (!l.do || l.do.c.length < 2) e('has no task with criteria');
    if (l.q.length < 3) e('has fewer than three questions'); if (l.end.length < 2) e('has no summary');
    l.q.forEach((q, i) => {
      if (!q.w) e(`question ${i + 1} does not say why`);
      if (q.k === 'c' && (q.c < 0 || q.o.length < 3)) e(`question ${i + 1} needs one right answer and two wrong ones`);
      if (q.o && new Set(q.o).size !== q.o.length) e(`question ${i + 1} repeats an answer`);
      if (q.k === 'o' && q.o.length < 3) e(`question ${i + 1} has too little to order`);
    });
    delete l.line;
  }
  return { track, errs };
}

/* the lessons of the reader's path, in the form of a course */
function fromPath(dir) {
  const P = JSON.parse(fs.readFileSync(path.join(root, 'src', 'reciter-path.json'), 'utf8')), T = JSON.parse(fs.readFileSync(path.join(dir, 'tracks.json'), 'utf8')), url = Object.fromEntries(P.sources.map(s => [s.id, s.url]));
  let before = 'قراءة العربية المشكولة';
  return P.stages.map(s => ({ id: s.id, name: T[s.id].name, level: T[s.id].level, who: T[s.id].who, desc: s.goal, out: T[s.id].out, lessons: s.lessons.map((n, i) => {
    const l = P.lessons.find(x => x.number === n), body = [], a = l.ayah_example, know = [before], seen = {}; before = l.title;
    for (const x of l.sections) { body.push(['h', x.heading]); for (const b of x.blocks) { const last = body[body.length - 1]; if (b.type !== 'bullet') body.push(['p', b.text]); else if (last[0] === 'l') last[1].push(b.text); else body.push(['l', [b.text]]); } }
    l.references.forEach(r => { const k = r.source + (r.source_id === 'hq' ? '' : '، ' + r.ref); (seen[k] = seen[k] || [url[r.source_id], []]); if (r.source_id === 'hq') seen[k][1].push(r.ref); });
    return { id: s.id + '-' + (i + 1), n, t: l.title, min: Math.max(10, Math.round(l.reading_minutes) + 6), lab: 'mk', goal: l.objectives, know, body, ex: { t: 'آية الدرس', b: [['v', '﴿' + a.text + '﴾', a.surah + ': ' + a.ayah], ['p', a.note]] }, try: [],
      do: { t: 'نفّذ التدريبين بصوت مسموع، وسجّل قراءتك واسمعها.', s: l.drills.map(d => [d.title, d.steps]), c: l.drills.map(d => d.pass_when) },
      q: l.quiz.map(q => ({ k: 'c', q: q.question, o: q.options, c: q.answer_index, w: q.explanation })), end: [], src: Object.entries(seen).map(([k, v]) => [k + (v[1].length ? '، ' + v[1].join('، ') : ''), v[0]]) };
  }) }));
}
const labDir = path.join(root, 'content', 'labs'), read = f => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/).filter(x => x.trim() && !x.startsWith('# ')) : [];
const renames = {}; read(path.join(labDir, 'rename.txt')).forEach(x => { const m = /^(\S+) \| (.+?) => (.+)$/.exec(x); if (m) (renames[m[1]] = renames[m[1]] || {})[m[2].trim()] = m[3].trim(); });
const shown = {}; const namesOf = lab => shown[lab] = shown[lab] || new Set(read(path.join(labDir, lab + '.txt')).map(x => x.trim()));
function more(dir, course, tracks, figs) {
  const errs = [], byId = {}; tracks.forEach(k => k.lessons.forEach(l => { byId[l.id] = l; }));
  if (fs.existsSync(path.join(dir, 'more'))) for (const f of fs.readdirSync(path.join(dir, 'more')).filter(f => f.endsWith('.txt'))) {
    let L = null, at = '', n = 0; const bad = m => errs.push(`more/${f}:${n} ${m}`), verses = course.path ? expander(bad) : x => x;
    for (const raw of fs.readFileSync(path.join(dir, 'more', f), 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/)) {
      n++; const line = verses(raw.trim()); if (!line) continue; const m = /^@(\w+)\s*(.*)$/.exec(line);
      if (m) {
        const [, tag, rest] = m; at = tag;
        if (tag === 'for') { L = byId[rest]; if (!L) bad('no lesson ' + rest); else if (L.easy) bad(rest + ' twice'); }
        else if (tag === 'easy') L.easy = rest;
        else if (tag === 'deep') L.deep = [];
        else if (course.path && tag === 'map') L.map = [];
        else if (course.path && tag === 'ex') { if (!L.ex) bad('no example'); }
        else if (course.path && tag === 'end') L.end.push(rest);
        else if (course.path && tag === 'try') { const p = rest.split('=>').map(x => x.trim()); if (p.length !== 2) bad('@try needs one =>'); L.try.push(p); }
        else if (tag === 'lab') { const p = rest.split('|').map(x => x.trim()); if (p[1] && !course.labs[p[1]]) bad('no lab ' + p[1]); L.show = { t: p[0], lab: p[1] || L.lab, s: [], r: '', x: [] }; if (course.path) { L.lab = L.show.lab; L.show.a = p[2] || ''; if (!{ mk: /^(l=(\S{1,2})|m=\w+|r=\w+|t=\w+)$/, ayah: /^\d{1,3}:\d{1,3}$/, tasmi: /^\d{1,3}$/ }[L.lab].test(L.show.a)) bad('what should ' + L.lab + ' open?'); } }
        else bad('unknown tag @' + tag);
      } else if (at === 'deep') bodyLine(L.deep, line, bad, figs);
      else if (at === 'map') bodyLine(L.map, line, bad, figs);
      else if (at === 'ex') bodyLine(L.ex.b, line, bad, figs);
      else if (at === 'lab') {
        const w = L.show, text = line.replace(/\[\[(.+?)\]\]/g, (a, x) => { x = (renames[w.lab] || {})[x] || x; if (!namesOf(w.lab).has(x)) bad(`${w.lab} has no control «${x}»`); return '[[' + x + ']]'; });
        if (text.startsWith('= ')) w.r = text.slice(2); else if (text.startsWith('!x ')) { const p = text.slice(3).split('=>').map(x => x.trim()); if (p.length !== 2) bad('!x needs one =>'); w.x.push(p); } else w.s.push(text);
      } else bad('nothing takes this line: ' + line.slice(0, 40));
    }
  }
  const vf = path.join(dir, 'videos.json'), vids = fs.existsSync(vf) ? JSON.parse(fs.readFileSync(vf, 'utf8')) : {};
  for (const [id, v] of Object.entries(vids)) { if (!byId[id]) { errs.push('videos.json: no lesson ' + id); continue; } v.forEach(x => { if (x.length !== 4 || !/^[\w-]{11}$/.test(x[2])) errs.push('videos.json: ' + id + ' ' + x[2]); }); byId[id].vid = v; }
  const all = Object.values(byId), some = all.some(l => l.easy);
  if (some) all.filter(l => l.easy || !course.path).forEach(l => { const e = m => errs.push(`${l.id} «${l.t}» ${m}`); if (!l.easy) e('has no simple explanation'); if (!l.deep || l.deep.length < 3) e('has no detail'); if (!l.show || l.show.s.length < 4 || !l.show.r) e('has no worked example in the lab'); });
  return errs;
}

let failed = 0; const names = {};
for (const [id, c] of Object.entries(COURSES)) {
  const dir = path.join(root, 'content', id), figs = new Set([...fs.readFileSync(path.join(root, 'src', `course-${id}.js`), 'utf8').matchAll(/^F\.(\w+)\s*=/gm)].map(m => m[1]));
  const parts = c.path ? fromPath(dir).map(track => ({ track, errs: [] })) : fs.readdirSync(dir).filter(f => f.endsWith('.txt')).sort((a, b) => parseInt(a) - parseInt(b)).map(f => parse(path.join(dir, f), c, figs));
  let tracks = parts.map(p => p.track); const errs = parts.flatMap(p => p.errs).concat(more(dir, c, tracks, figs));
  if (c.path) for (const l of tracks.flatMap(k => k.lessons).filter(l => l.easy)) { if (!l.map) errs.push(l.id + ' has no summary at the top'); if (l.try.length < 2) errs.push(l.id + ' has fewer than two exercises'); if (l.end.length < 2) errs.push(l.id + ' has no summary at the end'); if (l.ex.b.length < 3) errs.push(l.id + ' does not take its verse apart'); }
  /* the path is written stage by stage: a track appears when all its lessons are complete */
  if (c.path) { const wait = tracks.filter(k => k.lessons.some(l => !l.easy)); wait.forEach(k => console.log(`  ${id}: ${k.id} waits for ${k.lessons.filter(l => !l.easy).length} lessons`)); tracks = tracks.filter(k => !wait.includes(k)); }
  /* the figures name their verses as the lessons do */
  const q = {}; if (c.path) { const put = expander(m => errs.push('course-' + id + '.js ' + m)); for (const m of fs.readFileSync(path.join(root, 'src', `course-${id}.js`), 'utf8').matchAll(REF)) q[m[0].slice(1, -1)] = put(m[0]); } errs.forEach(e => console.log('  ' + e));
  const used = new Set(JSON.stringify(tracks).match(/\["f","\w+"/g)?.map(x => x.slice(6, -1))); [...figs].filter(f => !used.has(f)).forEach(f => console.log('  figure drawn but not used: ' + f));
  const all = tracks.flatMap(t => t.lessons), out = JSON.stringify({ id, name: c.name, desc: c.desc, hint: c.hint, labs: c.labs, ...(c.path ? { q } : {}), tracks }), file = path.join(root, 'src', `course-${id}.json`);
  console.log(`${id}: ${tracks.length} tracks, ${all.length} lessons, ${all.reduce((s, l) => s + l.q.length, 0)} questions, ${all.reduce((s, l) => s + l.try.length, 0)} exercises, ${all.reduce((s, l) => s + l.min, 0)} minutes, ${Math.round(out.length / 1024)}K characters, ${errs.length} errors`);
  names[id] = { name: c.name, tracks: tracks.map(t => [t.id, t.name, t.level, t.lessons.map(l => l.t)]) };
  if (errs.length) { failed = 1; continue; }
  if (check) { if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== out) { console.log('  out of date: ' + path.basename(file)); failed = 1; } } else fs.writeFileSync(file, out);
}
// index.html carries the names, for search and for the learning page
if (!failed) {
  const f = path.join(root, 'src', 'index.html'), old = fs.readFileSync(f, 'utf8'), nl = old.includes('\r\n') ? '\r\n' : '\n', made = old.replace(/(\/\* courses:start[^\n]*\n)[\s\S]*?(\/\* courses:end \*\/)/, (m, a, b) => a + 'var COURSES = ' + JSON.stringify(names) + ';' + nl + b);
  if (made !== old) { if (check) { console.log('  out of date: index.html'); failed = 1; } else fs.writeFileSync(f, made); }
}
process.exit(failed);
