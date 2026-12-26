/* Run from the repository folder:  node --test src/secretary-logic.test.mjs
   2026-12-25 is a Friday. */
import test from 'node:test';
import assert from 'node:assert/strict';
import L from './secretary-logic.js';

const NOW = '2026-12-25T08:00', TODAY = '2026-12-25';
const eq = assert.deepEqual;
const parse = s => L.parseText(s, NOW);
const pick = (o, ...k) => Object.fromEntries(k.map(x => [x, o[x]]));
const habit = (log, extra) => ({ id: 'h', title: 'القراءة', created: '2026-12-01', perWeek: null, days: [], log, ...extra });
const daysLog = (from, n, v = 'done') => Object.fromEntries(Array.from({ length: n }, (_, i) => [L.addDays(from, i), v]));

/* ---------- dates ---------- */
test('weekday, week start on Saturday, and month clamp', () => {
  eq(L.dow(TODAY), 5);
  eq(L.startOfWeek(TODAY), '2026-12-19');
  eq(L.startOfWeek('2026-12-19'), '2026-12-19');
  eq(L.startOfWeek(TODAY, 0), '2026-12-20');
  eq(L.addMonths('2027-01-31', 1), '2027-02-28');
  eq(L.addMonths('2026-12-15', 1), '2027-01-15');
  eq(L.isDate('2026-02-30'), false);
});
test('moving minutes crosses midnight both ways', () => {
  eq(L.shiftMinutes('2026-12-31', '23:30', 60), { date: '2027-01-01', time: '00:30' });
  eq(L.shiftMinutes('2027-01-01', '00:15', -30), { date: '2026-12-31', time: '23:45' });
});

/* ---------- repeat ---------- */
test('repeat: every 3 days', () => eq(L.expand({ type: 'daily', every: 3 }, '2026-12-01', '2026-12-05', '2026-12-14'), ['2026-12-07', '2026-12-10', '2026-12-13']));
test('repeat: chosen weekdays', () => eq(L.expand({ type: 'weekly', every: 1, days: [0, 2] }, '2026-12-20', '2026-12-20', '2026-12-31'), ['2026-12-20', '2026-12-22', '2026-12-27', '2026-12-29']));
test('repeat: every two weeks keeps its rhythm', () => eq(L.expand({ type: 'weekly', every: 2, days: [0] }, '2026-12-06', '2026-12-06', '2027-01-05'), ['2026-12-06', '2026-12-20', '2027-01-03']));
test('repeat: monthly on the 31st falls back, then returns', () => eq(L.expand({ type: 'monthly', every: 1 }, '2027-01-31', '2027-01-01', '2027-04-30'), ['2027-01-31', '2027-02-28', '2027-03-31', '2027-04-30']));
test('repeat: end date, skipped day and holiday', () => {
  const rule = { type: 'daily', every: 1, until: '2026-12-29', skip: ['2026-12-26'], noHolidays: true };
  eq(L.expand(rule, TODAY, TODAY, '2027-01-10', { holidays: ['2026-12-28'] }), ['2026-12-25', '2026-12-27', '2026-12-29']);
});
test('next occurrence: weekly, ended rule, and yearly', () => {
  eq(L.nextOccurrence({ type: 'weekly', every: 1, days: [5] }, TODAY, TODAY), '2027-01-01');
  eq(L.nextOccurrence({ type: 'daily', every: 1, until: TODAY }, '2026-12-01', TODAY), null);
  eq(L.nextOccurrence({ type: 'monthly', every: 12 }, '2026-12-25', TODAY), '2027-12-25');
  eq(L.nextOccurrence({ type: 'weekly', every: 30, days: [5] }, TODAY, TODAY), L.addDays(TODAY, 210));
});
test('next occurrence: "after completion" counts from the completion day', () => eq(L.nextOccurrence({ type: 'after', every: 3 }, '2026-12-01', TODAY), '2026-12-28'));
test('completing a repeating task keeps history and moves on', () => {
  const t = { id: 'a', title: 'x', date: '2026-12-22', start: '2026-12-01', rep: { type: 'daily', every: 1 }, done: false };
  const r = L.completeTask(t, NOW, 'copy');
  eq(pick(r.finished, 'id', 'done', 'doneAt', 'rep', 'from'), { id: 'copy', done: true, doneAt: NOW, rep: null, from: 'a' });
  eq(pick(r.next, 'id', 'date', 'done'), { id: 'a', date: '2026-12-26', done: false });
});
test('completing early does not repeat the same occurrence', () => {
  const t = { id: 'a', title: 'x', date: '2026-12-27', start: '2026-12-06', rep: { type: 'weekly', every: 1, days: [0] } };
  eq(L.completeTask(t, NOW, 'c').next.date, '2027-01-03');
});
test('completing the last occurrence ends the task', () => {
  const r = L.completeTask({ id: 'a', title: 'x', date: TODAY, rep: { type: 'daily', every: 1, until: TODAY } }, NOW, 'c');
  eq([r.next, r.finished.id, r.finished.done], [null, 'a', true]);
});
test('missed task: today, tomorrow, drop', () => {
  const t = { id: 'a', title: 'x', date: '2026-12-20', start: '2026-12-20', rep: { type: 'weekly', every: 1, days: [0] } };
  eq(L.rescheduleMissed(t, 'today', TODAY).date, TODAY);
  eq(L.rescheduleMissed(t, 'tomorrow', TODAY).date, '2026-12-26');
  eq(L.rescheduleMissed(t, 'drop', TODAY).date, '2026-12-27');
  eq(L.rescheduleMissed({ ...t, rep: null }, 'drop', TODAY), null);
});

/* ---------- Arabic parsing ---------- */
test('parse: "بكرة 7" gives a date and an hour', () => eq(pick(parse('اتصل بالبنك بكرة 7'), 'kind', 'title', 'date', 'time', 'guessedTime'), { kind: 'task', title: 'اتصل بالبنك', date: '2026-12-26', time: '07:00', guessedTime: true }));
test('parse: Arabic-Indic digits and evening', () => eq(pick(parse('اجتماع القسم بكرة الساعة ٧:٣٠ مساءً'), 'kind', 'title', 'date', 'time'), { kind: 'event', title: 'اجتماع القسم', date: '2026-12-26', time: '19:30' }));
test('parse: a bare afternoon hour', () => eq(parse('النادي اليوم 5').time, '17:00'));
test('parse: half, quarter and quarter to', () => {
  eq(parse('موعد الطبيب بكرة الساعة 4 ونص').time, '16:30');
  eq(parse('موعد الطبيب بكرة الساعة 9 وربع').time, '09:15');
  eq(parse('موعد الطبيب بكرة الساعة 9 إلا ربع').time, '08:45');
});
test('parse: "كل أحد" repeats on Sundays', () => eq(pick(parse('كل أحد غسيل السيارة'), 'title', 'date', 'rep'), { title: 'غسيل السيارة', date: '2026-12-27', rep: { type: 'weekly', every: 1, days: [0] } }));
test('parse: several weekdays with an hour', () => eq(pick(parse('نادي كل أحد وثلاثاء الساعة 6'), 'title', 'time', 'rep'), { title: 'نادي', time: '18:00', rep: { type: 'weekly', every: 1, days: [0, 2] } }));
test('parse: every N days, after completion, monthly until', () => {
  eq(parse('سقي الزرع كل 3 أيام').rep, { type: 'daily', every: 3 });
  eq(parse('سقي الزرع 3 أيام بعد الإنجاز').rep, { type: 'after', every: 3 });
  eq(parse('تقرير كل شهر حتى 1/6').rep, { type: 'monthly', every: 1, until: '2027-06-01' });
});
test('parse: relative dates and times', () => {
  eq(parse('تسليم البحث بعد يومين').date, '2026-12-27');
  eq(parse('مراجعة الملف بعد أسبوع').date, '2027-01-01');
  eq(pick(parse('الدواء بعد نص ساعة'), 'date', 'time'), { date: TODAY, time: '08:30' });
  eq(parse('السفر بعد بكرة').date, '2026-12-27');
});
test('parse: named day, numeric date, month name', () => {
  eq(parse('زيارة خالد يوم الاثنين').date, '2026-12-28');
  eq(parse('التسليم يوم الجمعة').date, '2027-01-01');
  eq(parse('التسليم 15/1').date, '2027-01-15');
  eq(parse('التسليم 3 فبراير').date, '2027-02-03');
  eq(parse('التسليم 30/2').date, null);
});
test('parse: "أحد" as "someone" is not Sunday', () => eq(parse('اسأل أحد الزملاء').date, null));
test('parse: money with units', () => {
  eq(pick(parse('10 آلاف'), 'kind', 'money'), { kind: 'money', money: { amount: 10000, income: false } });
  eq(pick(parse('قهوة ١٨ ريال'), 'kind', 'title', 'money', 'cat'), { kind: 'money', title: 'قهوة', money: { amount: 18, income: false }, cat: 'طعام' });
  eq(parse('صرفت 1,250 ريال').money.amount, 1250);
  eq(parse('١٢٫٥ ريال قهوة').money.amount, 12.5);
});
test('parse: money from the verb, income, and bill', () => {
  eq(pick(parse('دفعت 50 بنزين'), 'title', 'money', 'cat'), { title: 'بنزين', money: { amount: 50, income: false }, cat: 'مواصلات' });
  eq(parse('استلمت راتب 9000').money, { amount: 9000, income: true });
  eq(pick(parse('فاتورة الكهرباء 300 ريال يوم 1/1'), 'kind', 'date'), { kind: 'bill', date: '2027-01-01' });
});
test('parse: big numbers that are not money', () => eq(parse('امش 10 آلاف خطوة').kind, 'task'));
test('parse: idea becomes a note, and its text is left alone', () => eq(pick(parse('فكرة: تطبيق يفتح بكرة 7'), 'kind', 'title', 'date'), { kind: 'note', title: 'تطبيق يفتح بكرة 7', date: null }));
test('parse: link, duration and priority', () => {
  eq(pick(parse('https://example.com/a?b=1 مقال مفيد'), 'kind', 'url', 'title'), { kind: 'note', url: 'https://example.com/a?b=1', title: 'مقال مفيد' });
  eq(pick(parse('مذاكرة القلب لمدة 45 دقيقة مهم'), 'dur', 'prio', 'title', 'time'), { dur: 45, prio: 1, title: 'مذاكرة القلب', time: null });
});
test('parse: plain text stays a plain task', () => eq(pick(parse('ترتيب المكتب'), 'kind', 'title', 'date', 'time', 'rep', 'money'), { kind: 'task', title: 'ترتيب المكتب', date: null, time: null, rep: null, money: null }));

/* ---------- commands ---------- */
const cmd = s => L.parseCommand(s, NOW);
test('commands: fixed phrases', () => {
  eq(cmd('صباح الخير').cmd, 'morning');
  eq(cmd('مراجعة').cmd, 'review');
  eq(cmd('مراجعة الفصل الثالث').cmd, 'capture');
  eq(cmd('كم أنجزت اليوم؟'), { cmd: 'done', range: 'today' });
  eq(cmd('إيش فاتني؟').cmd, 'missed');
  eq(cmd('خطّط أسبوعي').cmd, 'planWeek');
  eq(cmd('خطّط يومي').cmd, 'planDay');
});
test('commands: postpone and bring forward', () => {
  eq(cmd('أجّل التقرير'), { cmd: 'postpone', query: 'التقرير', to: null, shift: { days: 1 } });
  eq(cmd('أجّل التقرير يومين'), { cmd: 'postpone', query: 'التقرير', shift: { days: 2 } });
  eq(cmd('قدّم الاجتماع ٣٠ دقيقة'), { cmd: 'advance', query: 'الاجتماع', shift: { min: 30 } });
  const a = cmd('أجّل التقرير لبكرة'), b = cmd('أجّل التقرير ليوم الأحد');
  eq([a.query, a.to], ['التقرير', { date: '2026-12-26', time: null }]);
  eq([b.query, b.to], ['التقرير', { date: '2026-12-27', time: null }]);
  const c = cmd('أجّل الاجتماع للساعة 5');
  eq([c.query, c.to], ['الاجتماع', { date: null, time: '17:00' }]);
});
test('commands: cancel, complete, remind, add habit', () => {
  eq(cmd('ألغِ موعد الأسنان'), { cmd: 'cancel', query: 'موعد الأسنان' });
  eq(cmd('أكمل التقرير'), { cmd: 'complete', query: 'التقرير' });
  eq(pick(cmd('ذكّرني بموعد الطبيب بكرة ٤ العصر').item, 'title', 'date', 'time', 'remind'), { title: 'موعد الطبيب', date: '2026-12-26', time: '16:00', remind: [0] });
  eq(pick(cmd('ذكرني بكرة أشتري حليب').item, 'title', 'date', 'time'), { title: 'أشتري حليب', date: '2026-12-26', time: '09:00' });
  eq(pick(cmd('أضف عادة القراءة 3 مرات في الأسبوع').item, 'kind', 'title', 'perWeek'), { kind: 'habit', title: 'القراءة', perWeek: 3 });
});
test('commands: finding the task they mean', () => {
  const tasks = [{ id: 1, title: 'كتابة تقرير الحالة' }, { id: 2, title: 'شراء حليب' }, { id: 3, title: 'التقرير القديم', done: true }];
  eq(L.matchTasks('التقرير', tasks).map(t => t.id), [1]);
  eq(L.matchTasks('السفر', tasks), []);
});
test('commands: moving an overdue task starts from today', () => {
  eq(L.applyMove({ date: '2026-12-10', time: null }, { shift: { days: 1 } }, 1, TODAY).date, '2026-12-26');
  eq(pick(L.applyMove({ date: TODAY, time: '10:00' }, { shift: { min: 30 } }, -1, TODAY), 'date', 'time'), { date: TODAY, time: '09:30' });
});

/* ---------- dependencies and projects ---------- */
test('dependencies: blocked and loop check', () => {
  const byId = new Map([['a', { id: 'a', deps: ['b'] }], ['b', { id: 'b', deps: ['c'] }], ['c', { id: 'c', done: true }]]);
  eq(L.isBlocked(byId.get('a'), byId), true);
  eq(L.isBlocked(byId.get('b'), byId), false);
  eq(L.wouldCycle('c', 'a', byId), true);
  eq(L.wouldCycle('a', 'c', byId), false);
});
test('project progress and next action skip blocked tasks', () => {
  const tasks = [{ id: 'a', project: 'p', done: true }, { id: 'b', project: 'p', deps: ['c'], prio: 1 }, { id: 'c', project: 'p', prio: 2 }, { id: 'z', project: 'q' }];
  const s = L.projectStats({ id: 'p', milestones: [{ t: 'm', done: true }] }, tasks, new Map(tasks.map(t => [t.id, t])));
  eq([s.pct, s.next.id, s.blocked, s.total], [50, 'c', 1, 3]);
});

/* ---------- capacity and planning ---------- */
test('capacity: fits, tight, overloaded, no time at all', () => {
  eq(L.capacity(100, 200), { planned: 100, free: 200, over: 0, pct: 50, level: 'ok' });
  eq(L.capacity(190, 200).level, 'tight');
  eq(pick(L.capacity(300, 200), 'over', 'pct', 'level'), { over: 100, pct: 150, level: 'over' });
  eq(L.capacity(30, 0).level, 'over');
});
const plan = extra => L.planDay({ date: TODAY, now: '2026-12-25T08:58', energy: 3, freeMin: 240, workStart: '08:00', workEnd: '17:00', tasks: [], habits: [], events: [], ...extra });
test('plan day: priority first, around events, never in the past, no overlap', () => {
  const r = plan({ tasks: [{ id: '1', title: 'a', dur: 60, prio: 3, date: TODAY }, { id: '2', title: 'b', dur: 60, prio: 1, date: TODAY }], events: [{ id: 'e', title: 'ev', time: '10:30', dur: 60 }] });
  eq(r.blocks.map(b => [b.id, L.fromMin(b.start)]), [['t2', '09:00'], ['ee', '10:30'], ['t1', '11:30']]);
  for (let i = 1; i < r.blocks.length; i++) assert.ok(r.blocks[i].start >= r.blocks[i - 1].start + r.blocks[i - 1].dur);
});
test('plan day: overload is reported, not hidden', () => {
  const r = plan({ freeMin: 60, tasks: [{ id: '1', title: 'a', dur: 50, prio: 1 }, { id: '2', title: 'b', dur: 50, prio: 2 }] });
  eq([r.overflow, r.capacity.over, r.capacity.level], [['2'], 40, 'over']);
});
test('plan day: a task with its own hour stays there', () => eq(plan({ tasks: [{ id: '1', title: 'a', dur: 30, date: TODAY, time: '14:00' }] }).blocks[0].start, 14 * 60));
test('dragging a block pushes tasks but never events', () => {
  const blocks = [{ id: 'ta', kind: 'task', start: 540, dur: 60 }, { id: 'tb', kind: 'task', start: 600, dur: 30 }, { id: 'ee', kind: 'event', start: 660, dur: 60 }];
  const r = Object.fromEntries(L.moveBlock(blocks, 'ta', 602).map(b => [b.id, b.start]));
  eq(r, { ta: 600, ee: 660, tb: 720 });
  eq(L.moveBlock(blocks, 'ee', 0), blocks);
});
test('plan week: keeps set dates, fills free days, reports the rest', () => {
  const r = L.planWeek({ from: TODAY, freeMin: 60, workdays: [0, 1, 2, 3, 4], restShare: 0, tasks: [
    { id: 'fixed', date: '2026-12-27', dur: 60 }, { id: 'late', date: '2026-12-01', dur: 60, prio: 1 }, { id: 'loose', dur: 60 }, { id: 'huge', dur: 500 }] });
  eq(r.moves[0], { id: 'late', date: '2026-12-28' });
  eq(r.moves.length, 2);
  eq(r.overflow, ['huge']);
});

/* ---------- habits ---------- */
test('streak: today not done yet does not break it', () => eq(L.streak(habit(daysLog('2026-12-20', 5)), TODAY), 5));
test('streak: skip and freeze neither add nor break', () => eq(L.streak(habit({ ...daysLog('2026-12-20', 6), '2026-12-22': 'skip', '2026-12-23': 'freeze' }), TODAY), 4));
test('streak: a missed day breaks it, a made-up day does not', () => {
  const log = daysLog('2026-12-20', 6);
  delete log['2026-12-23'];
  eq(L.streak(habit(log), TODAY), 2);
  eq(L.streak(habit({ ...log, '2026-12-23': 'late' }), TODAY), 6);
});
test('streak: days that are not scheduled are ignored', () => eq(L.streak(habit({ '2026-12-20': 'done', '2026-12-22': 'done' }, { days: [0, 2] }), TODAY), 2));
test('streak: three times a week is counted in weeks', () => {
  const log = { ...daysLog('2026-12-05', 3), ...daysLog('2026-12-12', 3), '2026-12-20': 'done' };
  eq(L.streak(habit(log, { perWeek: 3 }), TODAY), 2);
});
test('adherence: percent of what was expected', () => {
  eq(L.adherence(habit({ ...daysLog('2026-12-15', 6), '2026-12-21': 'skip' }), '2026-12-15', TODAY, TODAY), 67); // 6 of 9
  eq(L.adherence(habit({}, { created: TODAY }), TODAY, TODAY, TODAY), null);
});
test('freeze once a month, and making up yesterday', () => {
  const h = habit({ '2026-12-10': 'freeze' });
  eq([L.canFreeze(h, TODAY), L.canFreeze(h, '2027-01-02')], [false, true]);
  eq(L.canRecover(h, TODAY), true);
  eq(L.canRecover(habit({ '2026-12-24': 'done' }), TODAY), false);
});

/* ---------- XP, focus, money ---------- */
test('XP rules', () => {
  eq(L.taskXp({ done: true, doneAt: NOW, date: TODAY, prio: 1 }), 20);
  eq(L.taskXp({ done: true, doneAt: NOW, date: '2026-12-20', prio: 2 }), 10);
  eq(L.taskXp({ done: false }), 0);
  eq([L.focusXp(24), L.focusXp(25), L.focusXp(900)], [4, 5, 60]);
  const m = L.xpByDay({ tasks: [{ done: true, doneAt: NOW, date: TODAY }], habits: [habit({ [TODAY]: 'done', '2026-12-24': 'skip' })], focus: [{ start: NOW, min: 13 }, { start: NOW, min: 12 }], reviews: [{ id: TODAY }], plans: [] });
  eq([...m], [[TODAY, 15 + 5 + 5 + 10]]);
  eq(pick(L.levelOf(250), 'level', 'next', 'pct'), { level: 2, next: 400, pct: 50 });
});
test('timer keeps counting from timestamps', () => {
  eq(L.elapsed({ acc: 1000, since: 5000 }, 9000), 5000);
  eq(L.remaining({ target: 1, acc: 30000, since: null }, 1), 30000);
  eq(L.remaining({ target: 1, acc: 90000, since: null }, 1), 0);
});
test('money: month totals against budget, and bills due this week', () => {
  const r = L.monthMoney([{ date: TODAY, amount: 60, cat: 'طعام' }, { date: TODAY, amount: 60, cat: 'طعام' }, { date: TODAY, amount: 500, income: true }, { date: '2026-11-30', amount: 9 }], '2026-12', { 'طعام': 100, 'سكن': 50 });
  eq([r.expense, r.net, r.cats[0].pct, r.cats[1]], [120, 380, 120, { cat: 'سكن', spent: 0, budget: 50, pct: 0 }]);
  eq(L.billsDue([{ id: 1, date: '2026-12-31' }, { id: 2, date: '2027-01-01' }, { id: 3, date: '2026-12-01' }, { id: 4, date: TODAY, paid: true }], TODAY).map(b => b.id), [3, 1]);
});

/* ---------- reminders ---------- */
test('reminders fire once in their window', () => {
  const x = [{ kind: 'task', id: 'a', title: 't', date: TODAY, time: '10:00', remind: [0, 15] }], at = t => L.msOf(TODAY, t);
  eq(L.remindersBetween(x, at('09:44'), at('09:45')).map(r => r.before), [15]);
  eq(L.remindersBetween(x, at('09:45'), at('09:59')), []);
});
test('quiet hours across midnight', () => eq([L.isQuiet('23:30', '23:00', '07:00'), L.isQuiet('06:59', '23:00', '07:00'), L.isQuiet('07:00', '23:00', '07:00'), L.isQuiet('12:00', '08:00', '08:00')], [true, true, false, false]));

/* ---------- iCalendar ---------- */
const ics = items => L.buildIcs(items, { name: 'س', utc: '20261225T050000Z' });
test('ics export: timed event with repeat, alarm and escaping', () => {
  const lines = ics([{ uid: 'u1', title: 'اجتماع, مهم; جدا', date: '2026-12-27', time: '23:30', dur: 60, remind: [15], rep: { type: 'weekly', every: 2, days: [0, 2], until: '2027-02-01', skip: ['2026-12-29'] } }]).split('\r\n');
  for (const l of ['BEGIN:VCALENDAR', 'UID:u1@hatoomi-secretary', 'DTSTAMP:20261225T050000Z', 'SUMMARY:اجتماع\\, مهم\\; جدا', 'DTSTART:20261227T233000', 'DTEND:20261228T003000',
    'RRULE:FREQ=WEEKLY;INTERVAL=2;BYDAY=SU,TU;UNTIL=20270201T235959', 'EXDATE:20261229T233000', 'TRIGGER:-PT15M', 'END:VCALENDAR']) assert.ok(lines.includes(l), l);
});
test('ics export: all-day event ends the next day', () => {
  const t = ics([{ uid: 'u', title: 'x', date: '2026-12-31' }]);
  assert.match(t, /DTSTART;VALUE=DATE:20261231\r\nDTEND;VALUE=DATE:20270101/);
});
test('ics export: no line over 75 bytes, and folding is reversible', () => {
  const title = 'محاضرة طويلة جدا '.repeat(20).trim(), t = ics([{ uid: 'u', title, date: TODAY }]);
  for (const l of t.split('\r\n')) assert.ok(Buffer.byteLength(l) <= 75);
  eq(L.parseIcs(t).events[0].title, title);
});
test('ics import: what was exported comes back', () => {
  const rep = { type: 'weekly', every: 1, days: [0], until: '2027-02-01' };
  const e = L.parseIcs(ics([{ uid: 'u1', title: 'سطر\nثان، \\ "x"', date: '2026-12-27', time: '09:00', dur: 45, notes: 'n', place: 'p', rep, remind: [5] }])).events[0];
  eq(pick(e, 'uid', 'title', 'date', 'time', 'dur', 'notes', 'place', 'rep', 'remind'), { uid: 'u1', title: 'سطر\nثان، \\ "x"', date: '2026-12-27', time: '09:00', dur: 45, notes: 'n', place: 'p', rep, remind: [5] });
});
test('ics import: UTC and named zones become local time', () => {
  const at = l => { const e = L.parseIcs('BEGIN:VCALENDAR\nBEGIN:VEVENT\n' + l + '\nEND:VEVENT\nEND:VCALENDAR').events[0]; return e.date + 'T' + e.time; };
  const local = L.stampOf(new Date(Date.UTC(2026, 11, 25, 18, 0)));
  eq(at('DTSTART:20261225T180000Z'), local);
  eq(at('DTSTART;TZID=America/New_York:20261225T130000'), local);
});
test('ics import: COUNT, unsupported repeat, cancelled, and junk', () => {
  const f = l => L.parseIcs('BEGIN:VCALENDAR\nBEGIN:VEVENT\nSUMMARY:x\nDTSTART;VALUE=DATE:20261225\n' + l + '\nEND:VEVENT\nEND:VCALENDAR');
  eq(f('RRULE:FREQ=DAILY;COUNT=3').events[0].rep.until, '2026-12-27');
  const odd = f('RRULE:FREQ=MONTHLY;BYDAY=2MO');
  eq([odd.events[0].rep, odd.warnings.length], [null, 1]);
  eq(f('STATUS:CANCELLED').events.length, 0);
  eq(L.parseIcs('hello').warnings.length, 1);
});

test('ics export: holidays become excluded days', () => {
  eq(L.icsRule({ type: 'daily', every: 1, noHolidays: true, skip: ['2027-01-02'] }, ['2027-01-01']).skip, ['2027-01-01', '2027-01-02']);
  eq(L.icsRule({ type: 'daily', every: 1 }, ['2027-01-01']).skip, undefined);
});
test('reminders for the phone calendar: only what still has a reminder', () => {
  const none = { tasks: [], events: [], habits: [], meds: [], bills: [] }, ids = d => L.reminderEvents({ ...none, ...d }, TODAY).map(x => [x.uid, x.date, x.time]);
  const t = { title: 'x', date: TODAY, time: '10:00', remind: [15] };
  eq(ids({ tasks: [{ ...t, id: 'a' }, { ...t, id: 'done', done: true }, { ...t, id: 'old', date: '2026-12-01' }, { ...t, id: 'silent', remind: [] }, { ...t, id: 'untimed', time: null }] }), [['a', TODAY, '10:00']]);
  eq(ids({ events: [{ ...t, id: 'ended', date: '2026-12-01', rep: { type: 'daily', every: 1, until: '2026-12-10' } }, { ...t, id: 'on', date: '2026-12-01', rep: { type: 'daily', every: 1 } }] }), [['on', '2026-12-01', '10:00']]);
  eq(ids({ habits: [habit({}, { time: '06:00', remind: [0], days: [0] })], meds: [{ id: 'm', title: 'd', times: ['08:00', '20:00'] }] }), [['h', '2026-12-27', '06:00'], ['m-0800', TODAY, '08:00'], ['m-2000', TODAY, '20:00']]);
  eq(L.reminderEvents({ ...none, bills: [{ id: 'b', title: 'f', date: '2026-12-30' }, { id: 'p', title: 'f', date: '2026-12-30', paid: true }] }, TODAY).map(x => [x.uid, x.time, x.remind]), [['b', '09:00', [0, 1440]]]);
});

/* ---------- insights ---------- */
const base = { tasks: [], habits: [], health: [], focus: [], money: [] };
const texts = (d, now = NOW) => L.insights({ ...base, ...d }, now).map(x => x.text);
test('insight: weekly share and best day', () => {
  const tasks = Array.from({ length: 9 }, (_, i) => ({ id: 't' + i, date: '2026-12-21', done: i < 7, doneAt: i < 7 ? (i < 5 ? '2026-12-21' : '2026-12-22') + 'T10:00' : null }));
  eq(texts({ tasks }), ['أنجزت ٧٨٪ من مهامك هذا الأسبوع، أعلى يوم الاثنين']);
});
test('insight: best focus hours, only with enough data', () => {
  const focus = [22, 23, 24].map(d => ({ start: `2026-12-${d}T09:00`, min: 110 }));
  eq(texts({ focus }), ['أفضل ساعات تركيزك ٩-١١ص']);
  eq(texts({ focus: focus.slice(0, 2) }), []);
});
test('insight: late habit', () => eq(texts({ habits: [habit(daysLog('2026-12-01', 22))] }), ['عادة القراءة متأخرة يومين']));
test('insight: short sleep today is judged in the evening only', () => {
  const tasks = [], health = [{ id: TODAY, sleep: 5 }];
  for (let i = 1; i <= 5; i++) { const d = L.addDays(TODAY, -7 - i); health.push({ id: d, sleep: 8 }); for (let k = 0; k < 10; k++) tasks.push({ done: true, doneAt: d + 'T10:00' }); }
  for (let k = 0; k < 7; k++) tasks.push({ done: true, doneAt: TODAY + 'T10:00' });
  eq(texts({ tasks, health }, TODAY + 'T21:00'), ['نمتَ ٥ ساعات - مهامك اليوم قلّت ٣٠٪ عن المعتاد']);
  eq(texts({ tasks, health }), []);
});
test('insight: three at most, and none without data', () => {
  eq(texts({}), []);
  const focus = [22, 23, 24].map(d => ({ start: `2026-12-${d}T09:00`, min: 110 }));
  const tasks = [1, 2, 3].map(i => ({ id: i, date: '2026-12-21', done: true, doneAt: '2026-12-21T10:00' }));
  const money = [{ date: TODAY, amount: 95, cat: 'طعام' }];
  eq(L.insights({ ...base, focus, tasks, money, habits: [habit({})] }, NOW, { budgets: { 'طعام': 100 } }).length, 3);
});

/* ---------- backup ---------- */
test('backup validation accepts good files and explains bad ones', () => {
  const good = { app: 'hatoomi-secretary', version: 1, data: { tasks: [{ id: 'a', title: 'x', date: TODAY }] } };
  eq([L.validateBackup(good).ok, L.validateBackup(good).counts.tasks], [true, 1]);
  for (const bad of [null, {}, { ...good, version: 99 }, { ...good, data: null }, { ...good, data: { tasks: {} } }, { ...good, data: { tasks: [{ id: 'a', title: 'x', date: '2026-13-01' }] } }, { ...good, data: { tasks: [{ id: 'a', title: 'x' }, { id: 'a', title: 'y' }] } }])
    eq(L.validateBackup(bad).ok, false);
});
