/* Secretary logic: pure functions only (no DOM, no storage, no clock: "now" is always passed in).
   Loaded by secretary.html as a classic script, so the page also opens straight from disk,
   and by Node as CommonJS for secretary-logic.test.mjs.
   Dates are local "YYYY-MM-DD" strings, times "HH:MM", timestamps "YYYY-MM-DDTHH:MM".
   Weekdays follow Date.getDay(): 0 = Sunday ... 6 = Saturday. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.SecretaryLogic = api;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';

  const SCHEMA = 1;
  /* Every kind of record the page stores. The same list drives storage, export and validation. */
  const KINDS = ['inbox', 'tasks', 'projects', 'events', 'notes', 'habits', 'health', 'meds', 'money', 'bills',
    'goals', 'focus', 'places', 'plans', 'reviews', 'files'];

  /* ================= Dates ================= */
  const DAY_MS = 86400000;
  const pad = n => String(n).padStart(2, '0');
  const toNum = d => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10)) / DAY_MS;
  function fromNum(n) {
    const d = new Date(n * DAY_MS);
    return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate());
  }
  const addDays = (d, n) => fromNum(toNum(d) + n);
  const diffDays = (a, b) => toNum(b) - toNum(a);
  const dow = d => (((toNum(d) + 4) % 7) + 7) % 7; // 1970-01-01 was a Thursday
  const daysInMonth = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate(); // m is 1-12
  /* Keeps the wanted day of month where it exists, and falls back to the last day (31 Jan -> 28 Feb). */
  function addMonths(d, n, day) {
    const t = +d.slice(0, 4) * 12 + (+d.slice(5, 7) - 1) + n;
    const y = Math.floor(t / 12), m = t % 12 + 1;
    return y + '-' + pad(m) + '-' + pad(Math.min(day || +d.slice(8, 10), daysInMonth(y, m)));
  }
  const startOfWeek = (d, weekStart = 6) => addDays(d, -((dow(d) - weekStart + 7) % 7));
  const isDate = s => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && fromNum(toNum(s)) === s;
  const isTime = s => typeof s === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(s);
  const toMin = t => +t.slice(0, 2) * 60 + +t.slice(3, 5);
  const fromMin = m => pad(Math.floor(m / 60)) + ':' + pad(m % 60);
  const stampOf = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  const msOf = (date, time) => new Date(+date.slice(0, 4), +date.slice(5, 7) - 1, +date.slice(8, 10), +(time || '00:00').slice(0, 2), +(time || '00:00').slice(3, 5)).getTime();
  /* Moves a date and time by minutes, crossing midnight when needed. */
  function shiftMinutes(date, time, minutes) {
    const t = toMin(time) + minutes, days = Math.floor(t / 1440);
    return { date: addDays(date, days), time: fromMin(t - days * 1440) };
  }

  /* ================= Arabic text ================= */
  const latinDigits = s => String(s).replace(/[٠-٩]/g, c => c.charCodeAt(0) - 0x660).replace(/[۰-۹]/g, c => c.charCodeAt(0) - 0x6F0).replace(/٫/g, '.').replace(/٬/g, '');
  const ar = n => String(n).replace(/\d/g, c => String.fromCharCode(0x660 + +c)).replace('.', '٫');
  const strip = s => String(s || '').replace(/[\u064B-\u065F\u0670\u0640\u200E\u200F]/g, '');
  /* One character in, one character out, so positions in the folded text match the original. */
  const FOLD = { 'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا', 'ى': 'ي', 'ة': 'ه', 'ؤ': 'و', 'ئ': 'ي' };
  const fold = s => s.replace(/[أإآٱىةؤئ]/g, c => FOLD[c]).replace(/[A-Z]/g, c => c.toLowerCase());
  const norm = s => fold(latinDigits(strip(s))).replace(/\s+/g, ' ').trim();
  /* Counted noun: 1 and 2 use their own words, 3-10 the plural, 11+ the singular. */
  function count(n, one, two, few, many) {
    if (n === 1) return one;
    if (n === 2) return two;
    return ar(n) + ' ' + (n % 100 >= 3 && n % 100 <= 10 ? few : many);
  }
  const DAY_NAMES = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  const MONTH_NAMES = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  function fmtTime(t) {
    const h = +t.slice(0, 2), m = t.slice(3, 5);
    return ar((h % 12 || 12) + (m === '00' ? '' : ':' + m)) + ' ' + (h < 12 ? 'ص' : 'م');
  }
  const fmtDate = d => DAY_NAMES[dow(d)] + ' ' + ar(+d.slice(8, 10)) + ' ' + MONTH_NAMES[+d.slice(5, 7) - 1];
  function fmtDur(min) {
    min = Math.round(min);
    const h = Math.floor(min / 60), m = min % 60;
    const hs = h ? count(h, 'ساعة', 'ساعتان', 'ساعات', 'ساعة') : '';
    const ms = m ? count(m, 'دقيقة', 'دقيقتان', 'دقائق', 'دقيقة') : '';
    return hs && ms ? hs + ' و' + ms : hs || ms || 'صفر دقيقة';
  }

  /* ================= Repeat engine =================
     rule: {type:'daily'|'weekly'|'monthly'|'after', every:n, days:[dow], until, skip:[dates], noHolidays}
     "after" counts from the day the task was completed, so it has no fixed calendar. */
  function matchesRule(rule, start, d, holidays, weekStart) {
    if (d < start || (rule.until && d > rule.until)) return false;
    if (rule.skip && rule.skip.includes(d)) return false;
    if (rule.noHolidays && holidays && holidays.includes(d)) return false;
    const every = Math.max(1, rule.every || 1);
    if (rule.type === 'daily') return diffDays(start, d) % every === 0;
    if (rule.type === 'weekly') {
      const days = rule.days && rule.days.length ? rule.days : [dow(start)];
      if (!days.includes(dow(d))) return false;
      return diffDays(startOfWeek(start, weekStart), startOfWeek(d, weekStart)) / 7 % every === 0;
    }
    if (rule.type === 'monthly') {
      const months = (+d.slice(0, 4) - +start.slice(0, 4)) * 12 + +d.slice(5, 7) - +start.slice(5, 7);
      return months % every === 0 && addMonths(start, months) === d;
    }
    return d === start;
  }
  /* All occurrences between two dates, both included. */
  function expand(rule, start, from, to, opt = {}) {
    if (!rule) return start >= from && start <= to ? [start] : [];
    const out = [], limit = opt.limit || 1000;
    const end = rule.until && rule.until < to ? rule.until : to;
    if (rule.type === 'after') return start >= from && start <= end ? [start] : [];
    for (let n = toNum(from > start ? from : start), last = toNum(end); n <= last && out.length < limit; n++) {
      const d = fromNum(n);
      if (matchesRule(rule, start, d, opt.holidays, opt.weekStart)) out.push(d);
    }
    return out;
  }
  /* First occurrence strictly after a date, or null when the rule has ended.
     For "after completion" rules, `after` is the completion day. */
  function nextOccurrence(rule, start, after, opt = {}) {
    if (!rule) return null;
    if (rule.type === 'after') {
      let d = addDays(after, Math.max(1, rule.every || 1));
      while ((rule.skip && rule.skip.includes(d)) || (rule.noHolidays && opt.holidays && opt.holidays.includes(d))) d = addDays(d, 1);
      return rule.until && d > rule.until ? null : d;
    }
    let n = Math.max(toNum(after) + 1, toNum(start));
    /* Long enough for "every 12 months" twice over, with skipped days on the way. */
    const span = rule.type === 'monthly' ? 62 * Math.max(1, rule.every || 1) + 400 : 14 * Math.max(1, rule.every || 1) + 400;
    for (const last = n + span; n <= last; n++) {
      const d = fromNum(n);
      if (rule.until && d > rule.until) return null;
      if (matchesRule(rule, start, d, opt.holidays, opt.weekStart)) return d;
    }
    return null;
  }
  /* Completing a repeating task leaves a finished copy as history and moves the task to its next date. */
  function completeTask(task, stamp, newId, opt = {}) {
    const day = stamp.slice(0, 10), copy = { ...task, done: true, doneAt: stamp };
    if (!task.rep) return { finished: copy, next: null };
    const from = task.rep.type === 'after' ? day : task.date && task.date > day ? task.date : day;
    const next = nextOccurrence(task.rep, task.start || task.date || day, from, opt);
    if (!next) return { finished: copy, next: null };
    return { finished: { ...copy, id: newId, from: task.id, rep: null, start: null }, next: { ...task, date: next } };
  }
  /* What to do with an occurrence that was missed. */
  function rescheduleMissed(task, choice, today, opt = {}) {
    if (choice === 'today') return { ...task, date: today };
    if (choice === 'tomorrow') return { ...task, date: addDays(today, 1) };
    if (!task.rep) return null; // dropping a one-off task removes it
    const after = addDays(today, -1);
    const next = task.rep.type === 'after' ? nextOccurrence(task.rep, task.start || task.date, today, opt) : nextOccurrence(task.rep, task.start || task.date, after, opt);
    return next ? { ...task, date: next } : null;
  }
  function describeRule(rule) {
    if (!rule) return 'لا يتكرر';
    const n = Math.max(1, rule.every || 1);
    let s;
    if (rule.type === 'daily') s = n === 1 ? 'كل يوم' : 'كل ' + count(n, 'يوم', 'يومين', 'أيام', 'يوماً');
    else if (rule.type === 'after') s = 'بعد الإنجاز بـ ' + count(n, 'يوم', 'يومين', 'أيام', 'يوماً');
    else if (rule.type === 'monthly') s = n === 12 ? 'كل سنة' : n === 1 ? 'كل شهر' : 'كل ' + count(n, 'شهر', 'شهرين', 'أشهر', 'شهراً');
    else {
      s = n === 1 ? 'كل ' : 'كل ' + count(n, 'أسبوع', 'أسبوعين', 'أسابيع', 'أسبوعاً') + ' يوم ';
      s += rule.days && rule.days.length ? rule.days.map(d => n === 1 ? DAY_NAMES[d].slice(2) : DAY_NAMES[d]).join(' و') : 'أسبوع';
    }
    return s + (rule.until ? ' حتى ' + fmtDate(rule.until) : '');
  }

  /* ================= Reading Arabic text ================= */
  const B = '(?<![\\p{L}\\p{N}])', E = '(?![\\p{L}\\p{N}])';
  const built = new Map(); // each pattern is compiled once
  const rx = s => { let r = built.get(s); if (!r) built.set(s, r = new RegExp(s, 'u')); return r; };
  const WORD_NUM = { 'واحده': 1, 'واحد': 1, 'اثنين': 2, 'ثنتين': 2, 'ثلاثه': 3, 'ثلاث': 3, 'تلاته': 3, 'تلات': 3, 'اربعه': 4, 'اربع': 4, 'خمسه': 5, 'خمس': 5, 'سته': 6, 'ست': 6, 'سبعه': 7, 'سبع': 7, 'ثمانيه': 8, 'ثماني': 8, 'ثمان': 8, 'تمانيه': 8, 'تسعه': 9, 'تسع': 9, 'عشره': 10, 'عشر': 10, 'احدعش': 11, 'اثنعش': 12 };
  const NUM = '(\\d+|' + Object.keys(WORD_NUM).join('|') + ')';
  const numOf = s => /^\d/.test(s) ? +s : WORD_NUM[s];
  const DAYS = ['ا?حد', '(?:اثنين|اتنين)', '(?:ثلاثاء?|تلات)', 'اربعاء?', 'خميس', 'جمعه', 'سبت'];
  const DAY_ANY = '(?:' + DAYS.join('|') + ')';
  const dayIndex = w => DAYS.findIndex(d => rx('^(?:ال)?' + d + '$').test(w));
  const MONTHS = ['يناير', 'فبراير', 'مارس', 'ابريل', 'مايو', 'يونيو', 'يوليو', 'اغسطس', 'سبتمبر', 'اكتوبر', 'نوفمبر', 'ديسمبر'];
  const AM = 'صباحا|الصبح|الصباح|فجرا|الفجر|ص|am';
  const PM = 'مساء|المساء|العصر|عصرا|المغرب|العشاء|بالليل|الليل|ليلا|الظهر|ظهرا|م|pm';
  const MINS = '(?:[:.](\\d{2})|\\s+(ونصف|ونص|وربع|وثلث|الا ربع|الا ثلث))?';
  const CLOCK = '(\\d{1,2}|' + Object.keys(WORD_NUM).join('|') + ')' + MINS + '(?:\\s*(' + AM + '|' + PM + '))?' + E;

  /* An hour with no "am/pm" word: 1-6 is read as afternoon, 7-11 as morning. The page shows the guess. */
  function clockToTime(h, digits, words, half) {
    h = numOf(h);
    let m = digits ? +digits : 0;
    if (h > 24 || m > 59) return null;
    if (h === 24) h = 0;
    if (half && h <= 12) {
      const pm = rx('^(?:' + PM + ')$').test(half);
      if (pm && /ليل/.test(half) && (h === 12 || h <= 3)) h %= 12; // "2 at night" is after midnight
      else h = h % 12 + (pm ? 12 : 0);
    } else if (!half && h >= 1 && h <= 6) h += 12;
    let t = h * 60 + m + ({ 'ونص': 30, 'ونصف': 30, 'وربع': 15, 'وثلث': 20, 'الا ربع': -15, 'الا ثلث': -20 }[words] || 0);
    t = (t + 1440) % 1440;
    return { time: fromMin(t), guessed: !half && h <= 18 && h >= 1 };
  }

  const EVENT_WORDS = B + '(?:ال)?(?:موعد|اجتماع|محاضره|مقابله|زياره|حفله|حفل|اختبار|امتحان|رحله|مناوبه|سكشن|مؤتمر|موتمر)' + E;
  const NOT_MONEY = '(?!\\s*(?:خطوه|كلمه|شخص|متر|كيلو|سعره|صفحه|مره|سنه|حرف))';
  const CATS = [
    ['طعام', 'قهوه|مطعم|غداء|غدا|عشاء|فطور|اكل|بقاله|سوبر|خضار|مقاضي'], ['مواصلات', 'بنزين|تاكسي|اوبر|كريم|مواصلات|باص|قطار|تذكره'],
    ['سكن', 'ايجار|سكن|صيانه|اثاث'], ['فواتير', 'فاتوره|كهرباء|مويه|ماء|انترنت|جوال|اشتراك'], ['صحة', 'دواء|صيدليه|طبيب|مستشفي|عياده|تحليل'],
    ['تعليم', 'كتاب|كتب|دوره|جامعه|رسوم'], ['تسوق', 'ملابس|هديه|عطر|جزمه|حذاء']
  ];
  const guessCategory = text => (CATS.find(c => rx(B + '(?:ال)?(?:' + c[1] + ')' + E).test(norm(text))) || ['أخرى'])[0];

  /* Turns free text into a structured guess. `now` is a stamp such as "2026-12-25T08:00". */
  function parseText(raw, now, opt = {}) {
    const today = now.slice(0, 10);
    const r = { kind: 'task', title: '', date: null, time: null, dur: null, rep: null, money: null, url: null, prio: 2, guessedTime: false, unknown: false };
    let o = latinDigits(strip(raw)).replace(/\s+/g, ' ').trim(), s = fold(o);
    if (!o) { r.unknown = true; return r; }
    /* Cuts what was understood out of both copies and leaves one marker in its place. */
    const take = (re, fn) => {
      const m = re.exec(s);
      if (!m || fn(m) === false) return false;
      s = s.slice(0, m.index) + '\u0001' + s.slice(m.index + m[0].length);
      o = o.slice(0, m.index) + '\u0001' + o.slice(m.index + m[0].length);
      return true;
    };

    let m = /^(فكره|ملاحظه|خاطره)\s*[:،-]\s*/.exec(s);
    if (m) return { ...r, kind: 'note', title: o.slice(m[0].length).trim() || o };
    if ((m = /^(عاده|مهمه|موعد|مصروف|دخل)\s*:\s*/.exec(s))) {
      r.forced = { 'عاده': 'habit', 'مهمه': 'task', 'موعد': 'event', 'مصروف': 'money', 'دخل': 'money' }[m[1]];
      if (m[1] === 'دخل') r.income = true;
      s = s.slice(m[0].length); o = o.slice(m[0].length);
    }
    take(/https?:\/\/[^\s]+/, m2 => { r.url = o.slice(m2.index, m2.index + m2[0].length); });

    /* --- repeat --- */
    const until = () => take(rx(B + '(?:حتي|لحد|لين|لغايه|الي)\\s+(?:يوم\\s+)?(\\d{1,2})\\s*[/-]\\s*(\\d{1,2})(?:\\s*[/-]\\s*(\\d{4}))?' + E), x => {
      const d = resolveDate(+x[1], +x[2], x[3] && +x[3], today);
      if (!d) return false;
      r.rep.until = d;
    });
    const dayUnit = '(?:ايام|يوما|يوم)';
    take(rx('(?:كل\\s+)?(?:' + NUM + '\\s+' + dayUnit + '|(يومين)|(يوم)|(اسبوع))\\s+(?:من\\s+)?بعد\\s+(?:الانجاز|الاكمال|ما اخلص|ما انجز)' + E), x => { r.rep = { type: 'after', every: x[1] ? numOf(x[1]) : x[2] ? 2 : x[3] ? 1 : 7 }; }) ||
    take(rx(B + '(?:كل\\s+)(?:يوم\\s+)?((?:ال)?' + DAY_ANY + '(?:\\s*(?:و|،|,)\\s*(?:ال)?' + DAY_ANY + ')*)' + E), x => {
      const days = [...x[1].matchAll(rxg('(?:ال)?' + DAY_ANY))].map(y => dayIndex(y[0])).filter(d => d >= 0);
      if (!days.length) return false;
      r.rep = { type: 'weekly', every: 1, days: [...new Set(days)].sort() };
    }) ||
    take(rx(B + '(?:كل\\s+' + NUM + '\\s+' + dayUnit + '|كل\\s+(يومين))' + E), x => { r.rep = { type: 'daily', every: x[2] ? 2 : numOf(x[1]) }; }) ||
    take(rx(B + '(?:كل\\s+يوم|يوميا)' + E), () => { r.rep = { type: 'daily', every: 1 }; }) ||
    take(rx(B + '(?:كل\\s+)?(?:ايام\\s+)(?:العمل|الدوام)' + E), () => { r.rep = { type: 'weekly', every: 1, days: opt.workdays || [0, 1, 2, 3, 4] }; }) ||
    take(rx(B + '(?:كل\\s+(اسبوعين)|كل\\s+اسبوع|اسبوعيا)' + E), x => { r.rep = { type: 'weekly', every: x[1] ? 2 : 1, days: [] }; }) ||
    take(rx(B + '(?:كل\\s+(شهرين)|كل\\s+شهر|شهريا)' + E), x => { r.rep = { type: 'monthly', every: x[1] ? 2 : 1 }; }) ||
    take(rx(B + '(?:كل\\s+سنه|سنويا)' + E), () => { r.rep = { type: 'monthly', every: 12 }; });
    if (r.rep) until();

    /* --- money with a unit --- */
    const CUR = 'ريالات|ريال|ر\\.س|جنيه|درهم|دينار|دولار|يورو';
    const setMoney = v => { r.money = { amount: Math.round(v * 100) / 100, income: false }; };
    take(rx(B + '(\\d+(?:[.,]\\d+)?)\\s*(الاف|الف|مليون|ملايين|k)' + E + '(?:\\s*(?:' + CUR + ')' + E + ')?' + NOT_MONEY), x => { setMoney(parseFloat(x[1].replace(',', '.')) * (/ملي|ملا/.test(x[2]) ? 1e6 : 1000)); }) ||
    take(rx(B + '(الفين|الف|ميه|ميتين|مليون)\\s+(?:' + CUR + ')' + E), x => { setMoney({ 'الفين': 2000, 'الف': 1000, 'ميه': 100, 'ميتين': 200, 'مليون': 1e6 }[x[1]]); }) ||
    take(rx(B + '(\\d{1,3}(?:,\\d{3})+|\\d+(?:[.,]\\d+)?)\\s*(?:' + CUR + ')' + E), x => { setMoney(parseFloat(/^\d{1,3}(,\d{3})+$/.test(x[1]) ? x[1].replace(/,/g, '') : x[1].replace(',', '.'))); });

    const night = rx(B + '(?:الليله|بالليل|الليل)' + E).test(s); // "tonight 9" is 21:00
    /* --- relative to now --- */
    const UNIT = { min: 1, hour: 60 };
    take(rx(B + 'بعد\\s+(?:(ساعتين)|(نص(?:ف)?\\s+ساعه)|(ربع\\s+ساعه)|(ساعه)|' + NUM + '\\s*(دقايق|دقيقه|ساعات|ساعه))' + E), x => {
      const n = x[1] ? 120 : x[2] ? 30 : x[3] ? 15 : x[4] ? 60 : numOf(x[5]) * (/^د/.test(x[6]) ? UNIT.min : UNIT.hour);
      Object.assign(r, shiftMinutes(today, now.slice(11, 16), n));
    });
    /* --- date --- */
    const L = '(?:ل|لل|الي\\s+)?';
    if (!r.date) {
      take(rx(B + 'بعد\\s+(?:(يومين)|(اسبوعين)|(اسبوع)|(شهرين)|(شهر)|(يوم)|' + NUM + '\\s+(ايام|يوما|يوم|اسابيع|اسبوع|اشهر|شهور))' + E), x => {
        const n = x[7] && numOf(x[7]);
        r.date = x[1] ? addDays(today, 2) : x[2] ? addDays(today, 14) : x[3] ? addDays(today, 7) : x[4] ? addMonths(today, 2) : x[5] ? addMonths(today, 1) : x[6] ? addDays(today, 1)
          : /سب|ساب/.test(x[8]) ? addDays(today, n * 7) : /ش/.test(x[8]) ? addMonths(today, n) : addDays(today, n);
      }) ||
      take(rx(B + L + 'بعد\\s*(?:بكره|بكرا|غدا?)' + E), () => { r.date = addDays(today, 2); }) ||
      take(rx(B + L + '(?:بكره|بكرا|باكر|غدا?|الغد)' + E), () => { r.date = addDays(today, 1); }) ||
      take(rx(B + '(?:لليوم|اليوم|النهارده|الليله)' + E), () => { r.date = today; }) ||
      take(rx(B + '(?:امس|امبارح)' + E), () => { r.date = addDays(today, -1); }) ||
      take(rx(B + '(\\d{4})-(\\d{1,2})-(\\d{1,2})' + E), x => { const d = x[1] + '-' + pad(x[2]) + '-' + pad(x[3]); if (!isDate(d)) return false; r.date = d; }) ||
      take(rx(B + '(?:يوم\\s+)?(\\d{1,2})\\s*[/-]\\s*(\\d{1,2})(?:\\s*[/-]\\s*(\\d{4}))?' + E), x => { r.date = resolveDate(+x[1], +x[2], x[3] && +x[3], today); return !!r.date; }) ||
      take(rx(B + '(?:يوم\\s+)?(\\d{1,2})\\s+(' + MONTHS.join('|') + ')(?:\\s+(\\d{4}))?' + E), x => { r.date = resolveDate(+x[1], MONTHS.indexOf(x[2]) + 1, x[3] && +x[3], today); return !!r.date; }) ||
      take(rx(B + L + '(?:ل?يوم\\s+(?:ال)?|(?:ل)?ال|لل)(' + DAY_ANY + ')(?:\\s+(?:القادم|القادمه|الجاي|الجايه))?' + E), x => {
        const d = dayIndex(x[1]);
        if (d < 0) return false;
        r.date = addDays(today, (d - dow(today) + 6) % 7 + 1); // always a future day
      });
    }
    /* --- duration, before the clock so "30 minutes" is not an hour --- */
    take(rx(B + '(?:لمده|مده|مدتها|مدته)\\s+(?:(ساعتين)|(ساعه ونص(?:ف)?)|(نص(?:ف)?\\s+ساعه)|(ربع\\s+ساعه)|(ساعه)|' + NUM + '\\s*(دقايق|دقيقه|ساعات|ساعه))' + E), x => {
      r.dur = x[1] ? 120 : x[2] ? 90 : x[3] ? 30 : x[4] ? 15 : x[5] ? 60 : numOf(x[6]) * (/^د/.test(x[7]) ? 1 : 60);
    }) || take(rx(B + '(\\d+)\\s*(دقايق|دقيقه|ساعات)' + E), x => { r.dur = +x[1] * (/^د/.test(x[2]) ? 1 : 60); });
    /* --- time --- */
    if (!r.time) {
      const set = (h, mm, w, half) => { const c = clockToTime(h, mm, w, half); if (!c) return false; r.time = c.time; r.guessedTime = c.guessed; };
      take(rx(B + '(?:على\\s+|علي\\s+)?(?:لل|ال)ساعه\\s+' + CLOCK), x => set(x[1], x[2], x[3], x[4])) ||
      take(rx(B + '(\\d{1,2})' + MINS + '\\s*(' + AM + '|' + PM + ')' + E), x => set(x[1], x[2], x[3], x[4])) ||
      take(rx(B + '(\\d{1,2}):(\\d{2})' + E), x => set(x[1], x[2])) ||
      ((r.date || r.rep) && (take(rx('\u0001\\s*(?:علي\\s+)?(\\d{1,2})' + MINS + E + '(?!\\s*[/%])(?=\\s|$|\u0001)'), x => set(x[1], x[2], x[3]))));
      if (night && r.guessedTime && toMin(r.time) >= 360 && toMin(r.time) < 720) r.time = fromMin(toMin(r.time) + 720);
      if (r.time && !r.date && !r.rep) r.date = r.time > now.slice(11, 16) ? today : addDays(today, 1);
    }
    /* --- money without a unit: a spending or income word and a number --- */
    const spend = B + '(دفعت|صرفت|اشتريت|شريت|حولت|دفع)' + E, gain = B + '(استلمت|قبضت|ربحت|راتب|الراتب|دخل)' + E;
    const income = r.income || rx(gain).test(s);
    if (!r.money && (rx(spend).test(s) || rx(gain).test(s) || r.forced === 'money')) take(rx(B + '(\\d+(?:[.]\\d+)?)' + E), x => { setMoney(+x[1]); });
    delete r.income;
    if (r.money) { r.money.income = income; take(rx(spend), () => {}); }

    take(rx(B + '(?:عاجل|مهم جدا|ضروري|مهم)' + E), () => { r.prio = 1; });
    if (r.rep && !r.date) {
      /* An hour that has already passed today starts from the next occurrence. */
      const passed = r.time && r.time <= now.slice(11, 16) && r.rep.type !== 'after';
      const byDay = r.rep.type === 'weekly' && r.rep.days.length;
      r.date = byDay ? nextOccurrence({ ...r.rep, until: null }, today, passed ? today : addDays(today, -1)) : passed && r.rep.type === 'daily' ? addDays(today, 1) : today;
    }
    let title = o.replace(/\u0001/g, ' ').replace(/\s+/g, ' ').trim();
    title = title.replace(/^(?:في|على|لـ|ل|و|،|,|-|:)\s+/, '').replace(/\s+(?:في|على|الساعة|يوم|ل|لـ|إلى|الى|و|من|كل|،|,|-|:)$/, '').trim();
    const bill = rx(B + '(?:فاتوره|قسط|ايجار|اشتراك)' + E).test(fold(title));
    r.kind = r.forced || (r.money ? (bill && r.date && r.date >= today ? 'bill' : 'money') : r.time && rx(EVENT_WORDS).test(fold(title)) ? 'event' : r.url && !r.date ? 'note' : 'task');
    /* A bare noise string ("قققق", "؟؟؟") is not a task: no date, time, repeat, amount, link or high-priority word, and no real word. */
    const lettersTitle = title.replace(/[^\p{L}]+/gu, '');
    const compactTitle = title.replace(/[\s\p{P}\p{S}]+/gu, '');
    const repeatedOne = compactTitle.length > 1 && /^(.)\1+$/u.test(compactTitle);
    r.unknown = !!(r.kind === 'task' && !r.forced && !r.date && !r.time && !r.rep && !r.money && !r.url && r.prio !== 1 &&
      (compactTitle.length < 2 || lettersTitle.length < 2 || repeatedOne));
    delete r.forced;
    if (r.money) r.cat = income ? 'دخل' : guessCategory(title);
    r.title = title || (r.kind === 'money' ? (income ? 'دخل' : 'مصروف') : r.url || 'بدون عنوان');
    return r;
  }
  const rxg = s => new RegExp(s, 'gu');
  /* Day and month without a year: the nearest one that is not in the past. */
  function resolveDate(d, m, y, today) {
    if (m > 12 || m < 1 || d < 1) return null;
    const make = yy => { const x = yy + '-' + pad(m) + '-' + pad(d); return isDate(x) ? x : null; };
    if (y) return make(y);
    const x = make(+today.slice(0, 4));
    return x && x >= today ? x : make(+today.slice(0, 4) + 1);
  }

  /* ================= Commands ================= */
  const splitTitle = s => norm(s).split(' ').map(w => w.replace(/^(?:وال|بال|ال|لل)/, ''));
  const titleWords = new WeakMap(); // records are never changed in place, so this cannot go stale
  /* Finds open tasks whose title fits the words, best first. */
  function matchTasks(query, tasks, limit = 5) {
    const words = splitTitle(query).filter(Boolean);
    if (!words.length) return [];
    const out = [];
    for (const t of tasks) {
      if (t.done) continue;
      let title = titleWords.get(t);
      if (!title) titleWords.set(t, title = splitTitle(t.title));
      let hit = 0;
      for (const w of words) hit += title.includes(w) ? 1 : w.length > 2 && title.some(x => x.startsWith(w) || (x.length > 2 && w.startsWith(x))) ? .8 : 0;
      const score = hit / words.length;
      if (score >= .6) out.push({ task: t, score: score - Math.abs(title.length - words.length) * .01 });
    }
    return out.sort((a, b) => b.score - a.score).slice(0, limit).map(x => x.task);
  }
  const SHIFT = rx(B + '(?:لمده\\s+|مده\\s+)?(?:(يومين)|(يوم)|(اسبوعين)|(اسبوع)|(شهر)|(ساعتين)|(نص(?:ف)?\\s+ساعه)|(ساعه)|' + NUM + '\\s+(ايام|يوم|اسابيع|دقايق|دقيقه|ساعات|ساعه))$');
  function readShift(x) {
    if (x[9]) { const n = numOf(x[9]), u = x[10]; return /^د/.test(u) ? { min: n } : /^س/.test(u) ? { min: n * 60 } : /ساب/.test(u) ? { days: n * 7 } : { days: n }; }
    return x[1] ? { days: 2 } : x[2] ? { days: 1 } : x[3] ? { days: 14 } : x[4] ? { days: 7 } : x[5] ? { days: 30 } : x[6] ? { min: 120 } : x[7] ? { min: 30 } : { min: 60 };
  }
  /* Returns {cmd, ...}. Anything that is not a command comes back as {cmd:'capture', item}. */
  function parseCommand(raw, now, opt = {}) {
    const o = latinDigits(strip(raw)).replace(/\s+/g, ' ').trim().replace(/[؟?!.]+$/, '').trim(), s = fold(o);
    if (/^صباح (?:الخير|النور)/.test(s)) return { cmd: 'morning' };
    if (/^(?:ال)?مراجعه(?: (?:اليوم|المساء|مسائيه|المسائيه))?$/.test(s)) return { cmd: 'review' };
    if (/^كم (?:مهمه )?(?:انجزت|خلصت|اكملت)/.test(s)) return { cmd: 'done', range: /اسبوع/.test(s) ? 'week' : 'today' };
    if (/^(?:ايش|وش|ايه|شو|ماذا|ما)(?: الذي| اللي| الي)? ?فاتني/.test(s)) return { cmd: 'missed' };
    if (/^خطط (?:لي )?(?:اسبوعي|الاسبوع|للاسبوع)/.test(s)) return { cmd: 'planWeek' };
    if (/^خطط (?:لي )?(?:يومي|اليوم|لليوم)/.test(s)) return { cmd: 'planDay' };
    let m;
    if ((m = /^(اجل|اخر|قدم)\s+(?:مهمه\s+|موعد\s+)?/.exec(s))) {
      const cmd = m[1] === 'قدم' ? 'advance' : 'postpone';
      const rest = o.slice(m[0].length), restF = s.slice(m[0].length), x = SHIFT.exec(restF);
      if (x) return { cmd, query: rest.slice(0, x.index).trim(), shift: readShift(x) };
      const p = parseText(rest, now, opt), known = p.date || p.time;
      const hasDay = p.date && !(p.time && rx('ساعه|\\d:\\d').test(restF) && !rx(B + 'ل?(?:ال)?(?:يوم|بكره|بكرا|غدا?|بعد|' + DAY_ANY + ')' + E + '|/').test(restF));
      return { cmd, query: known ? (p.title === 'بدون عنوان' ? '' : p.title.replace(/\s+(?:إلى|الى|ل)$/, '')) : rest, to: known ? { date: hasDay ? p.date : null, time: p.time } : null, shift: known ? null : { days: 1 } };
    }
    if ((m = /^(الغي|الغ|احذف|امسح)\s+(?:مهمه\s+)?/.exec(s))) return { cmd: 'cancel', query: o.slice(m[0].length) };
    if ((m = /^(اكمل|اكملت|كمل|انجز|انجزت|خلصت|خلص|انهيت)\s+(?:مهمه\s+)?/.exec(s))) return { cmd: 'complete', query: o.slice(m[0].length) };
    if ((m = /^ذكرني\s+(?:ان\s+|اني\s+)?/.exec(s))) {
      let rest = o.slice(m[0].length);
      if (/^ب(?!كر|عد|اليل|الليل)[\p{L}]{3,}/u.test(fold(rest))) rest = rest.slice(1);
      const item = parseText(rest, now, opt);
      if (item.kind !== 'event') item.kind = 'task';
      if (!item.date) item.date = now.slice(0, 10);
      if (!item.time) {
        item.time = '09:00'; item.guessedTime = true;
        if (item.date === now.slice(0, 10) && now.slice(11, 16) >= item.time) Object.assign(item, shiftMinutes(item.date, now.slice(11, 16), 60));
      }
      item.remind = [0];
      return { cmd: 'remind', item };
    }
    if ((m = /^(?:اضف|ضيف|زود|سجل)\s+(عاده|مهمه|موعد|ملاحظه|مصروف|دخل)\s+/.exec(s))) {
      const rest = o.slice(m[0].length);
      if (m[1] === 'ملاحظه') return { cmd: 'add', item: { ...parseText('', now), kind: 'note', title: rest } };
      if (m[1] === 'عاده') {
        const t = /(\d+)\s*(?:مرات|مره)(?:\s+(?:في|ب|كل)?\s*(?:ال)?اسبوع(?:يا)?)?/.exec(s.slice(m[0].length));
        const two = /مرتين(?:\s+(?:في|ب|كل)?\s*(?:ال)?اسبوع(?:يا)?)?/.exec(s.slice(m[0].length));
        const hit = t || two, body = hit ? rest.slice(0, hit.index) + rest.slice(hit.index + hit[0].length) : rest;
        const item = parseText(body, now, opt);
        return { cmd: 'addHabit', item: { ...item, kind: 'habit', perWeek: hit ? Math.min(7, t ? +t[1] : 2) : null } };
      }
      return { cmd: 'add', item: parseText(m[1] + ': ' + rest, now, opt) };
    }
    return { cmd: 'capture', item: parseText(raw, now, opt) };
  }
  /* New date and time for a task moved by a command. sign is 1 to postpone and -1 to bring forward. */
  function applyMove(task, move, sign, today) {
    if (move.to) return { ...task, date: move.to.date || task.date || today, time: move.to.time || task.time || null };
    const base = !task.date || (sign > 0 && task.date < today) ? today : task.date;
    if (move.shift.days) return { ...task, date: addDays(base, sign * move.shift.days) };
    return { ...task, ...shiftMinutes(base, task.time || '09:00', sign * move.shift.min) };
  }

  /* ================= Dependencies and projects ================= */
  const isBlocked = (task, byId) => (task.deps || []).some(id => { const d = byId.get(id); return d && !d.done; });
  /* True when making `taskId` wait on `depId` would close a loop. */
  function wouldCycle(taskId, depId, byId) {
    const seen = new Set(), stack = [depId];
    while (stack.length) {
      const id = stack.pop();
      if (id === taskId) return true;
      if (seen.has(id)) continue;
      seen.add(id);
      const t = byId.get(id);
      if (t && t.deps) stack.push(...t.deps);
    }
    return false;
  }
  const taskKey = t => (t.date || '9999-99-99') + (t.time || '99:99') + (t.prio || 2);
  function sortTasks(list) {
    return list.map(t => [taskKey(t), t]).sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0).map(x => x[1]);
  }
  function projectStats(project, tasks, byId) {
    const own = tasks.filter(t => t.project === project.id), ms = project.milestones || [];
    const done = own.filter(t => t.done).length, total = own.length + ms.length;
    const open = own.filter(t => !t.done && !isBlocked(t, byId));
    open.sort((a, b) => (a.prio || 2) - (b.prio || 2) || (taskKey(a) < taskKey(b) ? -1 : 1));
    return { total: own.length, done, pct: total ? Math.round((done + ms.filter(x => x.done).length) / total * 100) : 0, next: open[0] || null, blocked: own.filter(t => !t.done && isBlocked(t, byId)).length };
  }

  /* ================= Capacity and planning ================= */
  function capacity(planned, free) {
    const over = Math.max(0, planned - free);
    return { planned, free, over, pct: free > 0 ? Math.round(planned / free * 100) : planned ? 999 : 0, level: over ? 'over' : planned > free * .85 ? 'tight' : 'ok' };
  }
  const ceil5 = n => Math.ceil(n / 5) * 5;
  /* Free gaps in [from,to] once the busy ranges are taken out. */
  function freeGaps(from, to, busy) {
    const out = [];
    let at = from;
    for (const [a, b] of [...busy].sort((x, y) => x[0] - y[0])) {
      if (a > at) out.push([at, Math.min(a, to)]);
      at = Math.max(at, b);
      if (at >= to) break;
    }
    if (at < to) out.push([at, to]);
    return out.filter(g => g[1] > g[0]);
  }
  /* o: {date, now, energy 1-5, freeMin, workStart, workEnd, tasks, habits, events}
     tasks and habits carry {id,title,dur,prio,date,time}; events carry {id,title,time,dur}. */
  function planDay(o) {
    const nowMin = o.now && o.now.slice(0, 10) === o.date ? ceil5(toMin(o.now.slice(11, 16))) : 0;
    const from = Math.max(toMin(o.workStart), nowMin), to = toMin(o.workEnd);
    const energy = o.energy || 3, pause = energy <= 2 ? 15 : energy >= 4 ? 5 : 10;
    const events = o.events.filter(e => e.time).map(e => ({ id: 'e' + e.id, ref: e.id, kind: 'event', title: e.title, start: toMin(e.time), dur: e.dur || 60 }));
    const dur = t => Math.max(5, ceil5((t.dur || 30) * (energy <= 2 ? 1.2 : 1)));
    const items = [...o.tasks.map(t => ({ t, kind: 'task' })), ...o.habits.map(t => ({ t, kind: 'habit' }))];
    const block = (x, start) => ({ id: x.kind[0] + x.t.id, ref: x.t.id, kind: x.kind, title: x.t.title, start, dur: dur(x.t) });
    /* An item with its own hour stays there, unless that hour has passed. An overdue one is moved freely. */
    const pinned = items.filter(x => x.t.time && toMin(x.t.time) >= nowMin && (!x.t.date || x.t.date >= o.date)).map(x => block(x, toMin(x.t.time)));
    const pinnedIds = new Set(pinned.map(p => p.id));
    const flex = items.filter(x => !pinnedIds.has(x.kind[0] + x.t.id));
    const late = x => x.t.date && x.t.date < o.date ? 0 : 1;
    const rank = x => x.kind === 'habit' ? 2.5 : x.t.prio || 2;
    flex.sort((a, b) => rank(a) - rank(b) || late(a) - late(b) || (energy <= 2 ? dur(a.t) - dur(b.t) : dur(b.t) - dur(a.t)));
    const busy = [...events, ...pinned].map(b => [b.start, b.start + b.dur]);
    const gaps = freeGaps(from, to, busy);
    const evBusy = freeGaps(from, to, events.map(b => [b.start, b.start + b.dur])).reduce((s, g) => s + g[1] - g[0], 0);
    const free = Math.min(o.freeMin, evBusy);
    let used = pinned.reduce((s, b) => s + b.dur, 0);
    const blocks = [...events, ...pinned], overflow = [];
    for (const x of flex) {
      const need = dur(x.t), gap = used + need <= free ? gaps.find(g => g[1] - g[0] >= need) : null;
      if (!gap) { overflow.push(x.t.id); continue; }
      blocks.push(block(x, gap[0]));
      gap[0] += Math.max(15, need + pause); // short blocks still leave room for a finger
      used += need;
    }
    blocks.sort((a, b) => a.start - b.start);
    return { blocks, overflow, capacity: capacity(items.reduce((s, x) => s + dur(x.t), 0), free) };
  }
  /* Moves one block, then pushes the movable blocks it covers to the next free place. Events never move. */
  function moveBlock(blocks, id, start) {
    const moved = blocks.find(b => b.id === id);
    if (!moved || moved.kind === 'event') return blocks;
    const fixed = blocks.filter(b => b.kind === 'event');
    const place = (b, at, taken) => {
      let s = Math.max(0, Math.min(1440 - b.dur, at));
      for (const t of [...taken].sort((x, y) => x.start - y.start)) if (s < t.start + t.dur && t.start < s + b.dur) s = t.start + t.dur;
      return s + b.dur <= 1440 ? { ...b, start: s } : null;
    };
    const first = place(moved, Math.round(start / 5) * 5, fixed);
    if (!first) return blocks;
    const out = [...fixed, first];
    for (const b of blocks.filter(x => x.kind !== 'event' && x.id !== id).sort((x, y) => x.start - y.start)) {
      const p = place(b, b.start, out);
      if (!p) return blocks; // no room left in the day: keep the old plan
      out.push(p);
    }
    return out.sort((a, b) => a.start - b.start);
  }
  /* Spreads overdue and undated tasks over the days that have room. Tasks that already have a coming date stay. */
  function planWeek(o) {
    const days = [];
    for (let i = 0; i < 7; i++) { const date = addDays(o.from, i); days.push({ date, free: o.workdays.includes(dow(date)) ? o.freeMin : Math.round(o.freeMin * (o.restShare ?? .5)), load: 0, ids: [] }); }
    const byDate = new Map(days.map(d => [d.date, d])), loose = [];
    for (const t of o.tasks) {
      if (t.done) continue;
      const d = t.date && byDate.get(t.date);
      if (d) d.load += t.dur || 30;
      else if (!t.date || t.date < o.from) loose.push(t);
    }
    loose.sort((a, b) => (a.prio || 2) - (b.prio || 2) || (a.date || '9') .localeCompare(b.date || '9') || (b.dur || 30) - (a.dur || 30));
    const moves = [], overflow = [];
    for (const t of loose) {
      const need = t.dur || 30, fit = days.filter(d => d.load + need <= d.free);
      if (!fit.length) { overflow.push(t.id); continue; }
      /* Urgent work goes to the first day with room, the rest to the lightest day. */
      const d = t.prio === 1 || t.date ? fit[0] : fit.reduce((a, b) => b.load / b.free < a.load / a.free ? b : a);
      d.load += need; d.ids.push(t.id);
      moves.push({ id: t.id, date: d.date });
    }
    return { days: days.map(d => ({ ...d, capacity: capacity(d.load, d.free) })), moves, overflow };
  }

  /* ================= Habits =================
     habit: {id,title,created,perWeek:null|n,days:[dow]|[],log:{date:'done'|'late'|'skip'|'freeze'}} */
  const didIt = v => v === 'done' || v === 'late';
  const isScheduled = (h, d) => d >= h.created && (h.perWeek || !h.days || !h.days.length || h.days.includes(dow(d)));
  function weekState(h, ws, weekStart, today) {
    let done = 0, off = 0, frozen = false;
    for (let i = 0; i < 7; i++) { const v = h.log[addDays(ws, i)]; if (didIt(v)) done++; else if (v === 'skip') off++; else if (v === 'freeze') frozen = true; }
    const target = Math.max(0, h.perWeek - off);
    return { done, target, met: done >= target && done > 0, neutral: frozen || target === 0, current: ws === startOfWeek(today, weekStart) };
  }
  /* Days in a row for daily habits, weeks in a row for "n times a week". Skips and freezes neither add nor break. */
  function streak(h, today, weekStart = 6) {
    let n = 0;
    if (h.perWeek) {
      for (let ws = startOfWeek(today, weekStart); addDays(ws, 6) >= h.created; ws = addDays(ws, -7)) {
        const w = weekState(h, ws, weekStart, today);
        if (w.met) n++;
        else if (!w.neutral && !w.current) break;
      }
      return n;
    }
    for (let d = today; d >= h.created; d = addDays(d, -1)) {
      const v = h.log[d];
      if (didIt(v)) n++;
      else if (isScheduled(h, d) && v !== 'skip' && v !== 'freeze' && d !== today) break;
    }
    return n;
  }
  /* Share of the expected times that were done, 0-100, or null when nothing was expected. Today counts only once done. */
  function adherence(h, from, to, today) {
    let want = 0, did = 0;
    for (let d = from < h.created ? h.created : from; d <= to; d = addDays(d, 1)) {
      const v = h.log[d];
      if (didIt(v)) did++;
      if (h.perWeek) { if (v !== 'skip' && v !== 'freeze' && (d !== today || didIt(v))) want += h.perWeek / 7; }
      else if (didIt(v) || (isScheduled(h, d) && v !== 'skip' && v !== 'freeze' && d !== today)) want++;
    }
    return want ? Math.min(100, Math.round(did / Math.max(want, h.perWeek ? 1 : 0) * 100)) : null;
  }
  const canFreeze = (h, date) => !Object.keys(h.log).some(d => h.log[d] === 'freeze' && d.slice(0, 7) === date.slice(0, 7));
  /* Yesterday can still be made up today when it was expected and missed. */
  const canRecover = (h, today) => { const y = addDays(today, -1); return !h.perWeek && isScheduled(h, y) && !h.log[y]; };
  /* Expected days missed in a row up to yesterday. */
  function daysBehind(h, today) {
    if (h.perWeek || didIt(h.log[today])) return 0;
    let n = 0;
    for (let d = addDays(today, -1); d >= h.created && n < 60; d = addDays(d, -1)) {
      const v = h.log[d];
      if (didIt(v)) break;
      if (isScheduled(h, d) && !v) n++;
    }
    return n;
  }
  function habitDue(h, d, weekStart = 6) {
    if (h.archived || h.log[d]) return false;
    if (!h.perWeek) return isScheduled(h, d);
    const w = weekState(h, startOfWeek(d, weekStart), weekStart, d);
    return w.done < w.target;
  }

  /* ================= XP ================= */
  const XP = { task: 10, high: 5, onTime: 5, habit: 5, review: 10, plan: 5, focusPer5: 1, focusCap: 60 };
  function taskXp(t) {
    if (!t.done || !t.doneAt) return 0;
    return XP.task + (t.prio === 1 ? XP.high : 0) + (t.date && t.doneAt.slice(0, 10) <= t.date ? XP.onTime : 0);
  }
  const focusXp = min => Math.min(XP.focusCap, Math.floor(min / 5) * XP.focusPer5);
  function xpByDay(data) {
    const map = new Map(), add = (d, n) => { if (n) map.set(d, (map.get(d) || 0) + n); }, focus = new Map();
    for (const t of data.tasks) if (t.done && t.doneAt) add(t.doneAt.slice(0, 10), taskXp(t));
    for (const h of data.habits) for (const d in h.log) if (didIt(h.log[d])) add(d, XP.habit);
    for (const f of data.focus) focus.set(f.start.slice(0, 10), (focus.get(f.start.slice(0, 10)) || 0) + f.min);
    for (const [d, min] of focus) add(d, focusXp(min));
    for (const r of data.reviews) add(r.id, XP.review);
    for (const p of data.plans) add(p.id, XP.plan);
    return map;
  }
  /* Level n starts at 100 * (n-1)^2 points. */
  function levelOf(xp) {
    const level = Math.floor(Math.sqrt(xp / 100)) + 1, base = 100 * (level - 1) ** 2, next = 100 * level ** 2;
    return { level, base, next, pct: Math.round((xp - base) / (next - base) * 100) };
  }

  /* ================= Focus timer =================
     timer: {mode:'pomo'|'watch'|'down', phase:'work'|'rest', target:minutes|null, acc:ms, since:ms|null} */
  const elapsed = (t, nowMs) => t.acc + (t.since ? Math.max(0, nowMs - t.since) : 0);
  const remaining = (t, nowMs) => t.target ? Math.max(0, t.target * 60000 - elapsed(t, nowMs)) : null;
  function focusStats(sessions, from, to) {
    const byDay = new Map(), byProject = new Map();
    let total = 0;
    for (const f of sessions) {
      const d = f.start.slice(0, 10);
      if (d < from || d > to) continue;
      total += f.min;
      byDay.set(d, (byDay.get(d) || 0) + f.min);
      byProject.set(f.project || '', (byProject.get(f.project || '') || 0) + f.min);
    }
    return { total, byDay, byProject };
  }
  /* Best two hours in a row, or null when there is too little data to say. */
  function bestFocusWindow(sessions) {
    if (sessions.length < 3) return null;
    const hours = new Array(24).fill(0);
    let total = 0;
    for (const f of sessions) {
      let at = toMin(f.start.slice(11, 16)), left = Math.min(f.min, 600);
      total += left;
      while (left > 0) { const h = Math.floor(at / 60) % 24, part = Math.min(left, 60 - at % 60); hours[h] += part; left -= part; at += part; }
    }
    if (total < 120) return null;
    let best = 0;
    for (let h = 1; h < 23; h++) if (hours[h] + hours[h + 1] > hours[best] + hours[best + 1]) best = h;
    return { from: best, to: best + 2, min: hours[best] + hours[best + 1] };
  }

  /* ================= Money ================= */
  function monthMoney(money, month, budgets = {}) {
    let income = 0, expense = 0;
    const cats = new Map();
    for (const m of money) {
      if (m.date.slice(0, 7) !== month) continue;
      if (m.income) income += m.amount;
      else { expense += m.amount; cats.set(m.cat, (cats.get(m.cat) || 0) + m.amount); }
    }
    for (const c in budgets) if (budgets[c] && !cats.has(c)) cats.set(c, 0);
    const r2 = n => Math.round(n * 100) / 100;
    return { income: r2(income), expense: r2(expense), net: r2(income - expense),
      cats: [...cats].map(([cat, spent]) => ({ cat, spent: r2(spent), budget: budgets[cat] || 0, pct: budgets[cat] ? Math.round(spent / budgets[cat] * 100) : null })).sort((a, b) => b.spent - a.spent) };
  }
  /* Unpaid bills that are late or fall due within the next 7 days. */
  const billsDue = (bills, today, days = 7) => bills.filter(b => !b.paid && b.date <= addDays(today, days - 1)).sort((a, b) => a.date < b.date ? -1 : 1);

  /* ================= Goals ================= */
  function goalProgress(goal, data, today) {
    const parts = [], ms = goal.milestones || [];
    if (ms.length) parts.push(ms.filter(m => m.done).length / ms.length * 100);
    for (const id of goal.projects || []) { const p = data.projects.find(x => x.id === id); if (p) parts.push(projectStats(p, data.tasks, data.byId).pct); }
    for (const id of goal.habits || []) { const h = data.habits.find(x => x.id === id), a = h && adherence(h, addDays(today, -29), today, today); if (a !== null && a !== undefined) parts.push(a); }
    return parts.length ? Math.round(parts.reduce((a, b) => a + b, 0) / parts.length) : 0;
  }

  /* ================= Insights ================= */
  const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
  /* Compares days after short sleep with the other days. Needs 3 days on each side, else null. */
  function sleepEffect(health, valueOf, cut = 6) {
    const low = [], rest = [];
    for (const h of health) { if (!h.sleep) continue; const v = valueOf(h); if (v === null || v === undefined) continue; (h.sleep < cut ? low : rest).push(v); }
    if (low.length < 3 || rest.length < 3 || !mean(rest)) return null;
    return { low: mean(low), rest: mean(rest), pct: Math.round((mean(low) - mean(rest)) / mean(rest) * 100), days: low.length + rest.length };
  }
  function hourRange(a, b) {
    const half = h => h % 24 < 12 ? 'ص' : 'م', h12 = h => ar(h % 12 || 12);
    return half(a) === half(b) ? h12(a) + '-' + h12(b) + half(b) : h12(a) + half(a) + '-' + h12(b) + half(b);
  }
  /* Plain sentences, most useful first, three at most. data: {tasks,habits,health,focus,money}. */
  function insights(data, now, opt = {}) {
    const today = now.slice(0, 10), ws = startOfWeek(today, opt.weekStart ?? 6), out = [];
    const doneOn = new Map();
    let due = 0, dueDone = 0;
    for (const t of data.tasks) {
      if (t.done && t.doneAt) { const d = t.doneAt.slice(0, 10); doneOn.set(d, (doneOn.get(d) || 0) + 1); }
      if (t.date && t.date >= ws && t.date <= today) { due++; if (t.done) dueDone++; }
    }
    if (due >= 3) {
      let best = null;
      for (let d = ws; d <= today; d = addDays(d, 1)) if ((doneOn.get(d) || 0) > (best ? doneOn.get(best) : 0)) best = d;
      out.push({ id: 'week', score: 60, text: 'أنجزت ' + ar(Math.round(dueDone / due * 100)) + '٪ من مهامك هذا الأسبوع' + (best ? '، أعلى يوم ' + DAY_NAMES[dow(best)] : '') });
    }
    const back = addDays(today, -29), win = bestFocusWindow(data.focus.filter(f => f.start.slice(0, 10) >= back));
    if (win) out.push({ id: 'focus', score: 40, text: 'أفضل ساعات تركيزك ' + hourRange(win.from, win.to) });
    let worst = null;
    for (const h of data.habits) { if (h.archived) continue; const n = daysBehind(h, today); if (n >= 2 && (!worst || n > worst.n)) worst = { h, n }; }
    if (worst) out.push({ id: 'habit', score: 70, text: 'عادة ' + worst.h.title + ' متأخرة ' + (worst.n >= 60 ? 'أكثر من شهرين' : count(worst.n, 'يوماً', 'يومين', 'أيام', 'يوماً')) });
    const recent = data.health.filter(h => h.id >= addDays(today, -60) && h.id <= today), past = recent.filter(h => h.id < today);
    const sleep = (recent.find(h => h.id === today) || {}).sleep, effect = sleepEffect(past, h => doneOn.get(h.id) || 0);
    /* Today's count is compared only in the evening: before that the day is simply not over. */
    const usual = past.length >= 3 ? mean(past.map(h => doneOn.get(h.id) || 0)) : 0, drop = usual ? Math.round((1 - (doneOn.get(today) || 0) / usual) * 100) : 0;
    if (sleep && sleep < 6 && drop >= 10 && +now.slice(11, 13) >= 20) out.push({ id: 'sleepToday', score: 80, text: 'نمتَ ' + count(sleep, 'ساعة', 'ساعتين', 'ساعات', 'ساعة') + ' - مهامك اليوم قلّت ' + ar(drop) + '٪ عن المعتاد' });
    else if (effect && effect.pct <= -10) out.push({ id: 'sleep', score: 55, text: 'في الأيام التي تنام فيها أقل من ٦ ساعات تنجز مهام أقل بنسبة ' + ar(-effect.pct) + '٪' });
    const mood = sleepEffect(past, h => h.mood || null);
    if (mood && mood.pct <= -10) out.push({ id: 'mood', score: 50, text: 'مزاجك أقل بنسبة ' + ar(-mood.pct) + '٪ بعد النوم أقل من ٦ ساعات' });
    const over = monthMoney(data.money || [], today.slice(0, 7), opt.budgets).cats.filter(c => c.pct !== null && c.pct >= 90).sort((a, b) => b.pct - a.pct)[0];
    if (over) out.push({ id: 'budget', score: 65, text: over.pct > 100 ? 'مصروف ' + over.cat + ' تجاوز الميزانية بنسبة ' + ar(over.pct - 100) + '٪' : 'صرفت ' + ar(over.pct) + '٪ من ميزانية ' + over.cat + ' هذا الشهر' });
    let top = null;
    for (const h of data.habits) { if (h.archived || h.perWeek) continue; const n = streak(h, today, opt.weekStart); if (n >= 7 && (!top || n > top.n)) top = { h, n }; }
    if (top) out.push({ id: 'streak', score: 30, text: 'ملتزم بعادة ' + top.h.title + ' منذ ' + count(top.n, 'يوم', 'يومين', 'أيام', 'يوماً') + ' متتالية' });
    return out.sort((a, b) => b.score - a.score).slice(0, 3);
  }

  /* ================= Reminders ================= */
  /* Reminders whose moment falls in (from, to], in milliseconds.
     items: [{kind,id,title,date,time,remind:[minutes before]}] */
  function remindersBetween(items, from, to) {
    const out = [];
    for (const x of items) {
      if (!x.date || !x.time) continue;
      const due = msOf(x.date, x.time);
      for (const before of x.remind || []) {
        const at = due - before * 60000;
        if (at > from && at <= to) out.push({ key: [x.kind, x.id, x.date, x.time, before].join('|'), kind: x.kind, id: x.id, title: x.title, at, due, before });
      }
    }
    return out.sort((a, b) => a.at - b.at);
  }
  /* Quiet hours may cross midnight (23:00 to 07:00). Equal ends mean no quiet hours. */
  function isQuiet(time, from, to) {
    if (!from || !to || from === to) return false;
    return from < to ? time >= from && time < to : time >= from || time < to;
  }

  /* ================= iCalendar ================= */
  const ICS_DAYS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
  const icsText = s => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  /* Lines may hold 75 bytes at most, and a character must not be cut in two. */
  function foldLine(line) {
    const out = [];
    let cur = '', size = 0;
    for (const ch of line) {
      const c = ch.codePointAt(0), n = c < 0x80 ? 1 : c < 0x800 ? 2 : c < 0x10000 ? 3 : 4;
      if (size + n > 75) { out.push(cur); cur = ' '; size = 1; }
      cur += ch; size += n;
    }
    out.push(cur);
    return out.join('\r\n');
  }
  const icsDate = d => d.replace(/-/g, '');
  const icsStamp = (d, t) => icsDate(d) + 'T' + t.replace(':', '') + '00';
  function ruleToRrule(rule) {
    if (!rule || rule.type === 'after') return null;
    const p = ['FREQ=' + rule.type.toUpperCase()];
    if (rule.every > 1) p.push('INTERVAL=' + rule.every);
    if (rule.type === 'weekly' && rule.days && rule.days.length) p.push('BYDAY=' + rule.days.map(d => ICS_DAYS[d]).join(','));
    if (rule.until) p.push('UNTIL=' + icsDate(rule.until) + 'T235959');
    return p.join(';');
  }
  /* Calendar files know nothing about the holidays in the settings, so they are written as excluded days. */
  const icsRule = (rule, holidays) => rule && rule.noHolidays && holidays && holidays.length ? { ...rule, skip: [...new Set([...(rule.skip || []), ...holidays])].sort() } : rule;
  /* Everything that has a reminder, as calendar items: the phone's calendar can then ring while the page is closed. */
  function reminderEvents(data, today, opt = {}) {
    const out = [], first = (rule, start) => nextOccurrence(rule, start, addDays(today, -1), opt);
    for (const t of data.tasks) if (!t.done && t.time && t.date && (t.remind || []).length && (t.date >= today || t.rep)) out.push({ uid: t.id, title: t.title, date: t.date, time: t.time, dur: t.dur, rep: icsRule(t.rep, opt.holidays), remind: t.remind });
    for (const e of data.events) if (e.time && (e.remind || []).length && (e.rep ? first(e.rep, e.date) : e.date >= today)) out.push({ uid: e.id, title: e.title, date: expand(e.rep, e.date, e.date, addDays(e.date, 800), { ...opt, limit: 1 })[0] || e.date, time: e.time, dur: e.dur, rep: icsRule(e.rep, opt.holidays), remind: e.remind });
    for (const h of data.habits) {
      if (h.archived || !h.time || !(h.remind || []).length) continue;
      const rep = !h.perWeek && h.days && h.days.length ? { type: 'weekly', every: 1, days: h.days } : { type: 'daily', every: 1 };
      out.push({ uid: h.id, title: 'عادة ' + h.title, date: first(rep, today), time: h.time, dur: h.dur, rep, remind: h.remind });
    }
    for (const m of data.meds) for (const time of m.times) out.push({ uid: m.id + '-' + time.replace(':', ''), title: 'دواء ' + m.title, date: today, time, dur: 5, rep: { type: 'daily', every: 1 }, remind: [0] });
    for (const b of data.bills) if (!b.paid && b.date >= today) out.push({ uid: b.id, title: 'فاتورة ' + b.title, date: b.date, time: '09:00', dur: 15, rep: icsRule(b.rep, opt.holidays), remind: [0, 1440] });
    return out;
  }
  /* items: [{uid,title,date,time,dur,rep,notes,place,remind}]. Times are local ("floating"). utc: "YYYYMMDDTHHMMSSZ". */
  function buildIcs(items, opt) {
    const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Hatoomi//Secretary//AR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
      'X-WR-CALNAME:' + icsText(opt.name || 'السكرتير'), 'REFRESH-INTERVAL;VALUE=DURATION:PT6H', 'X-PUBLISHED-TTL:PT6H'];
    for (const x of items) {
      L.push('BEGIN:VEVENT', 'UID:' + x.uid + '@hatoomi-secretary', 'DTSTAMP:' + opt.utc, 'SUMMARY:' + icsText(x.title));
      if (x.time) {
        const end = shiftMinutes(x.date, x.time, x.dur || 30);
        L.push('DTSTART:' + icsStamp(x.date, x.time), 'DTEND:' + icsStamp(end.date, end.time));
      } else L.push('DTSTART;VALUE=DATE:' + icsDate(x.date), 'DTEND;VALUE=DATE:' + icsDate(addDays(x.date, 1)));
      const rr = ruleToRrule(x.rep);
      if (rr) {
        L.push('RRULE:' + (x.time ? rr : rr.replace(/(UNTIL=\d{8})T\d{6}/, '$1')));
        for (const d of x.rep.skip || []) L.push(x.time ? 'EXDATE:' + icsStamp(d, x.time) : 'EXDATE;VALUE=DATE:' + icsDate(d));
      }
      if (x.notes) L.push('DESCRIPTION:' + icsText(x.notes));
      if (x.place) L.push('LOCATION:' + icsText(x.place));
      if (x.time) for (const m of x.remind || []) L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsText(x.title), 'TRIGGER:-PT' + m + 'M', 'END:VALARM');
      L.push('END:VEVENT');
    }
    L.push('END:VCALENDAR');
    return L.map(foldLine).join('\r\n') + '\r\n';
  }
  /* Wall-clock time in a named zone -> local date and time. */
  function zoneToLocal(date, time, zone) {
    const want = Date.UTC(+date.slice(0, 4), +date.slice(5, 7) - 1, +date.slice(8, 10), +time.slice(0, 2), +time.slice(3, 5));
    const f = new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' });
    const wall = ms => { const p = {}; for (const x of f.formatToParts(new Date(ms))) p[x.type] = +x.value; return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute); };
    let ms = want;
    for (let i = 0; i < 2; i++) ms += want - wall(ms);
    return stampOf(new Date(ms));
  }
  function parseIcs(text) {
    const lines = String(text).replace(/\r\n?/g, '\n').replace(/\n[ \t]/g, '').split('\n');
    const events = [], warnings = [];
    if (!lines.some(l => /^BEGIN:VCALENDAR/i.test(l))) return { events, warnings: ['الملف ليس ملف تقويم صالحاً'] };
    const unesc = s => s.replace(/\\([nN,;\\])/g, (_, c) => /n/i.test(c) ? '\n' : c);
    let cur = null, inner = 0;
    const when = (value, params) => {
      const m = /^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)\d{0,2}(Z)?)?$/.exec(value.trim());
      if (!m) return null;
      const date = m[1] + '-' + m[2] + '-' + m[3];
      if (!isDate(date)) return null;
      if (!m[4]) return { date, time: null };
      const time = m[4] + ':' + m[5];
      if (!isTime(time)) return null;
      let stamp = date + 'T' + time;
      const zone = (/TZID=("?)([^";:]+)\1/i.exec(params) || [])[2];
      try { if (m[6]) stamp = zoneToLocal(date, time, 'UTC'); else if (zone) stamp = zoneToLocal(date, time, zone); }
      catch (e) { warnings.push('منطقة زمنية غير معروفة: ' + zone); }
      return { date: stamp.slice(0, 10), time: stamp.slice(11, 16) };
    };
    for (const line of lines) {
      if (/^BEGIN:VEVENT/i.test(line)) { cur = { skip: [] }; inner = 0; continue; }
      if (!cur) continue;
      if (/^END:VEVENT/i.test(line)) {
        if (cur.start) events.push(finishEvent(cur, warnings));
        else warnings.push('موعد بدون تاريخ صالح: ' + (cur.title || ''));
        cur = null; continue;
      }
      if (/^BEGIN:/i.test(line)) { inner++; continue; }
      if (/^END:/i.test(line)) { inner--; continue; }
      const m = /^([A-Za-z-]+)((?:;(?:"[^"]*"|[^:"])*)?):(.*)$/.exec(line);
      if (!m || inner) { if (inner && m && /^TRIGGER$/i.test(m[1])) { const t = /^-PT(?:(\d+)H)?(?:(\d+)M)?/.exec(m[3]); if (t) (cur.remind = cur.remind || []).push((+t[1] || 0) * 60 + (+t[2] || 0)); } continue; }
      const key = m[1].toUpperCase();
      if (key === 'SUMMARY') cur.title = unesc(m[3]);
      else if (key === 'DESCRIPTION') cur.notes = unesc(m[3]);
      else if (key === 'LOCATION') cur.place = unesc(m[3]);
      else if (key === 'UID') cur.uid = m[3].replace(/@hatoomi-secretary$/, '');
      else if (key === 'DTSTART') cur.start = when(m[3], m[2]);
      else if (key === 'DTEND') cur.end = when(m[3], m[2]);
      else if (key === 'DURATION') { const t = /^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?/.exec(m[3]); if (t) cur.dur = (+t[1] || 0) * 1440 + (+t[2] || 0) * 60 + (+t[3] || 0); }
      else if (key === 'RRULE') cur.rrule = m[3];
      else if (key === 'EXDATE') for (const v of m[3].split(',')) { const d = when(v, m[2]); if (d) cur.skip.push(d.date); }
      else if (key === 'STATUS' && /CANCELLED/i.test(m[3])) cur.cancelled = true;
    }
    return { events: events.filter(e => !e.cancelled), warnings: [...new Set(warnings)] };
  }
  function finishEvent(c, warnings) {
    const e = { uid: c.uid || null, title: c.title || 'بدون عنوان', date: c.start.date, time: c.start.time, dur: c.dur || 60, rep: null, notes: c.notes || '', place: c.place || '', remind: c.remind || [], cancelled: !!c.cancelled };
    if (c.end && c.start.time && c.end.time) e.dur = Math.max(5, diffDays(c.start.date, c.end.date) * 1440 + toMin(c.end.time) - toMin(c.start.time));
    if (c.rrule) {
      const p = Object.fromEntries(c.rrule.toUpperCase().split(';').map(x => x.split('=')));
      const type = { DAILY: 'daily', WEEKLY: 'weekly', MONTHLY: 'monthly', YEARLY: 'monthly' }[p.FREQ];
      const days = p.BYDAY ? p.BYDAY.split(',').map(d => ICS_DAYS.indexOf(d)) : [];
      const plain = type && !p.BYSETPOS && !p.BYWEEKNO && !p.BYYEARDAY && !days.includes(-1) && !(p.BYDAY && type === 'monthly') &&
        !(p.BYMONTHDAY && p.BYMONTHDAY !== String(+c.start.date.slice(8))) && !(p.BYMONTH && (p.FREQ !== 'YEARLY' || +p.BYMONTH !== +c.start.date.slice(5, 7)));
      if (!plain) warnings.push('تكرار غير مدعوم، أُضيف أول موعد فقط: ' + e.title);
      else {
        e.rep = { type: days.length && type === 'daily' ? 'weekly' : type, every: (+p.INTERVAL || 1) * (p.FREQ === 'YEARLY' ? 12 : 1), days };
        if (c.skip.length) e.rep.skip = c.skip;
        if (p.UNTIL) { const u = p.UNTIL.slice(0, 4) + '-' + p.UNTIL.slice(4, 6) + '-' + p.UNTIL.slice(6, 8); if (isDate(u)) e.rep.until = u; }
        /* COUNT includes excluded dates, so it is counted without them. */
        if (+p.COUNT) { let d = e.date; const bare = { ...e.rep, skip: null }; for (let i = 1; i < Math.min(+p.COUNT, 1000); i++) d = nextOccurrence(bare, e.date, d) || d; e.rep.until = d; }
      }
    }
    return e;
  }

  /* ================= Backup ================= */
  const MIGRATIONS = {}; // {from: data => data of version from+1}. Version 1 is the first one.
  const CHECK = {
    tasks: x => typeof x.title === 'string' && (!x.date || isDate(x.date)) && (!x.time || isTime(x.time)),
    events: x => typeof x.title === 'string' && isDate(x.date) && (!x.time || isTime(x.time)),
    habits: x => typeof x.title === 'string' && isDate(x.created) && !!x.log && typeof x.log === 'object',
    money: x => Number.isFinite(x.amount) && isDate(x.date), bills: x => Number.isFinite(x.amount) && isDate(x.date),
    focus: x => Number.isFinite(x.min) && isDate(String(x.start).slice(0, 10)), health: x => isDate(x.id), reviews: x => isDate(x.id),
    plans: x => isDate(x.id) && Array.isArray(x.blocks), places: x => Number.isFinite(x.lat) && Number.isFinite(x.lng), files: x => typeof x.data === 'string' && x.data.startsWith('data:')
  };
  /* Checks a parsed export file. Bad records stop the import: nothing is dropped silently. */
  function validateBackup(obj) {
    const errors = [], counts = {};
    if (!obj || typeof obj !== 'object' || obj.app !== 'hatoomi-secretary') return { ok: false, errors: ['هذا ليس ملف نسخة من السكرتير'], counts };
    if (!Number.isInteger(obj.version) || obj.version < 1) return { ok: false, errors: ['رقم إصدار النسخة غير صالح'], counts };
    if (obj.version > SCHEMA) return { ok: false, errors: ['النسخة من إصدار أحدث من هذه الصفحة'], counts };
    let data = obj.data;
    if (!data || typeof data !== 'object') return { ok: false, errors: ['لا توجد بيانات في الملف'], counts };
    for (let v = obj.version; v < SCHEMA; v++) data = MIGRATIONS[v](data);
    for (const k of KINDS) {
      const list = data[k] === undefined ? [] : data[k];
      if (!Array.isArray(list)) { errors.push('قسم تالف: ' + k); continue; }
      const ids = new Set();
      let bad = 0;
      for (const x of list) {
        const ok = x && typeof x === 'object' && typeof x.id === 'string' && x.id && !ids.has(x.id) && (!CHECK[k] || CHECK[k](x));
        if (ok) ids.add(x.id); else bad++;
      }
      if (bad) errors.push('سجلات تالفة في ' + k + ': ' + ar(bad));
      counts[k] = list.length;
    }
    if (obj.settings !== undefined && (!obj.settings || typeof obj.settings !== 'object' || Array.isArray(obj.settings))) errors.push('الإعدادات تالفة');
    return { ok: !errors.length, errors, counts, data, settings: obj.settings || {} };
  }

  return { SCHEMA, KINDS, DAY_NAMES, MONTH_NAMES, XP, CATEGORIES: [...CATS.map(c => c[0]), 'أخرى'],
    addDays, diffDays, dow, addMonths, startOfWeek, isDate, isTime, toMin, fromMin, stampOf, msOf, shiftMinutes,
    latinDigits, ar, norm, count, fmtTime, fmtDate, fmtDur,
    expand, nextOccurrence, completeTask, rescheduleMissed, describeRule,
    parseText, parseCommand, matchTasks, applyMove, guessCategory,
    isBlocked, wouldCycle, sortTasks, projectStats, capacity, freeGaps, planDay, moveBlock, planWeek,
    streak, adherence, canFreeze, canRecover, daysBehind, habitDue, isScheduled, weekState, didIt,
    taskXp, focusXp, xpByDay, levelOf, elapsed, remaining, focusStats, bestFocusWindow,
    monthMoney, billsDue, goalProgress, sleepEffect, insights, remindersBetween, isQuiet,
    foldLine, ruleToRrule, icsRule, reminderEvents, buildIcs, parseIcs, validateBackup };
});
