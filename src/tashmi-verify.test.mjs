/* Tests for tashmi-verify.js. Run: node --test src/tashmi-verify.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import {verify, expectedChecks, follow, joinPieces, pieceMemory} from './tashmi-verify.js';

const FATIHA_2 = 'ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَٰلَمِينَ';
const FATIHA_4 = 'مَٰلِكِ يَوْمِ ٱلدِّينِ';
const IKHLAS_4 = 'وَلَمْ يَكُن لَّهُۥ كُفُوًا أَحَدٌۢ';
const KAWTHAR_1 = 'إِنَّآ أَعْطَيْنَٰكَ ٱلْكَوْثَرَ';
const NASR_1 = 'إِذَا جَآءَ نَصْرُ ٱللَّهِ وَٱلْفَتْحُ';
const ZALZALA_7 = 'فَمَن يَعْمَلْ مِثْقَالَ ذَرَّةٍ خَيْرًۭا يَرَهُۥ';
const KAFIRUN_1 = 'قُلْ يَٰٓأَيُّهَا ٱلْكَٰفِرُونَ';
const id = (ayah, rule, kind) => expectedChecks(ayah).find(c => c.rule === rule && (!kind || c.kind === kind)).id;

test('1. correct reading: 100, although the spelling differs', () => {
  const r = verify(FATIHA_2, 'الحمد لله رب العالمين');
  assert.equal(r.accuracy, 100);
  assert.equal(r.counts.correct, 4);
  assert.deepEqual(r.violations, []);
});

test('2. missing letter: ملك for مالك', () => {
  const r = verify(FATIHA_4, 'ملك يوم الدين'), w = r.words[0];
  assert.equal(w.status, 'wrong');
  assert.equal(w.accuracy, 75);
  assert.deepEqual(w.letters.map(l => [l.type, l.expected]), [['missing', 'ا']]);
  assert.match(w.letters[0].reason, /ناقص/);
});

test('3. extra letter: نصرو for نصر', () => {
  const w = verify(NASR_1, 'إذا جاء نصرو الله والفتح').words[2];
  assert.deepEqual(w.letters.map(l => [l.type, l.heard]), [['extra', 'و']]);
  assert.equal(w.accuracy, 75);
});

test('4. changed letter: مسقال for مثقال', () => {
  const r = verify(ZALZALA_7, 'فمن يعمل مسقال ذرة خيرا يره');
  assert.deepEqual(r.words[2].letters.map(l => [l.type, l.expected, l.heard]), [['changed', 'ث', 'س']]);
  assert.equal(r.counts.wrong, 1);
});

test('5. missing word', () => {
  const r = verify(NASR_1, 'إذا جاء نصر والفتح');
  assert.deepEqual(r.missingWords.map(w => w.n), [4]);
  assert.equal(r.accuracy, 80);
  assert.equal(r.counts.correct, 4);
});

test('6. extra word, and a repeated word that costs nothing', () => {
  const extra = verify(FATIHA_4, 'مالك يوم القيامة الدين');
  assert.deepEqual(extra.extraWords.map(w => [w.text, w.after, w.repeated]), [['القيامة', 2, false]]);
  assert.equal(extra.accuracy, 75);
  const again = verify(FATIHA_4, 'مالك يوم مالك يوم الدين');
  assert.equal(again.counts.repeated, 2);
  assert.equal(again.accuracy, 100);
});

test('7. madd too short: a separated madd of 2 or 4 is right, 1 is an error', () => {
  const m = id(KAWTHAR_1, 'madd_munfasil');
  const bad = verify(KAWTHAR_1, 'إنا أعطيناك الكوثر', {measured: {[m]: 1}});
  assert.deepEqual(bad.violations.map(v => [v.word, v.error]), [[1, 'madd_short']]);
  assert.match(bad.violations[0].reason, /المد قصير/);
  assert.equal(bad.accuracy, 100);                          // rules never change the letter score
  for (const v of [2, 4, 5]) assert.equal(verify(KAWTHAR_1, 'إنا أعطيناك الكوثر', {measured: {[m]: v}}).counts.rulesOk, 1);
  assert.deepEqual(verify(KAWTHAR_1, 'إنا أعطيناك الكوثر', {measured: {[m]: 7}}).violations.map(v => v.error), ['madd_long']);
});

test('8. missing ghunna', () => {
  const g = id(KAWTHAR_1, 'ghunna');
  const r = verify(KAWTHAR_1, 'إنا أعطيناك الكوثر', {measured: {[g]: false}});
  assert.deepEqual(r.violations.map(v => v.error), ['missing_ghunna']);
  assert.match(r.violations[0].reason, /الغنة لم تُسمع/);
});

test('9. wrong idgham: ghunna with lam, no merge, and merging what must stay clear', () => {
  const lam = id(IKHLAS_4, 'idgham_no_ghunna'), heard = 'ولم يكن له كفوا أحد';
  for (const v of ['with_ghunna', false]) assert.deepEqual(verify(IKHLAS_4, heard, {measured: {[lam]: v}}).violations.map(x => x.error), ['wrong_idgham']);
  assert.equal(verify(IKHLAS_4, heard, {measured: {[lam]: 'without_ghunna'}}).violations.length, 0);
  const clear = id(IKHLAS_4, 'izhar');
  assert.match(verify(IKHLAS_4, heard, {measured: {[clear]: true}}).violations[0].reason, /حقه الإظهار/);
  const ya = id(ZALZALA_7, 'idgham_ghunna', 'idgham');
  assert.match(verify(ZALZALA_7, 'فمن يعمل مثقال ذرة خيرا يره', {measured: {[ya]: 'without_ghunna'}}).violations[0].reason, /بقاء الغنة/);
});

test('10. text only: every rule is "cannot judge", never a pass or a violation', () => {
  const r = verify(KAWTHAR_1, 'إنا أعطيناك الكوثر'), rules = r.words.flatMap(w => w.rules);
  assert.ok(rules.length > 0);
  assert.ok(rules.every(x => x.verdict === 'cannot_judge' && /لا يمكن الحكم/.test(x.reason)));
  assert.equal(r.counts.rulesOk + r.counts.rulesViolated, 0);
  assert.ok(r.notice);
});

test('11. one mushaf word heard as two, and two as one', () => {
  assert.equal(verify(KAFIRUN_1, 'قل يا أيها الكافرون').accuracy, 100);
  assert.equal(verify('أَن لَّا تَعْبُدُوٓا۟ إِلَّا ٱللَّهَ', 'ألا تعبدوا إلا الله').accuracy, 100);
});

test('12. opening letters, as letters or as names', () => {
  for (const t of ['الم', 'ألف لام ميم']) assert.equal(verify('الٓمٓ', t).accuracy, 100, t);
  assert.equal(verify('كٓهيعٓصٓ', 'كاف ها يا عين صاد').accuracy, 100);
});

test('13. isti\'adha and basmala before the ayah are not extra words', () => {
  const r = verify(FATIHA_4, 'أعوذ بالله من الشيطان الرجيم بسم الله الرحمن الرحيم مالك يوم الدين');
  assert.equal(r.accuracy, 100);
  assert.equal(r.extraWords.length, 0);
  const joined = verify('بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ ' + KAWTHAR_1, 'إنا أعطيناك الكوثر');
  assert.equal(joined.accuracy, 100);
  assert.equal(joined.counts.skipped, 4);
});

test('14. a rule that depends on an unread word is not judged, even with a value', () => {
  const m = id(KAWTHAR_1, 'madd_munfasil');
  const r = verify(KAWTHAR_1, 'إنا الكوثر', {measured: {[m]: 2}});
  assert.equal(r.violations.length, 0);
  assert.match(r.words[0].rules.find(x => x.id === m).reason, /الكلمة التالية/);
});

test('15. stopping changes the rules', () => {
  assert.ok(expectedChecks(KAWTHAR_1).some(c => c.rule === 'madd_munfasil'));
  assert.ok(!expectedChecks(KAWTHAR_1, {stops: [1]}).some(c => c.rule === 'madd_munfasil'));
});

test('16. empty or unusable input is reported and does not throw', () => {
  for (const t of ['', null, undefined, [], '123']) assert.equal(verify(FATIHA_4, t).accuracy, 0);
  assert.equal(verify('', 'قل').accuracy, 0);
  const r = verify(KAWTHAR_1, 'إنا أعطيناك الكوثر', {measured: {'1.madd.1': 'طويل', '9.madd.1': 4}});
  assert.equal(r.problems.length, 2);
  assert.equal(r.violations.length + r.counts.rulesOk, 0);
});

test('17. a wrong long vowel is a mistake, even at the end of a word', () => {
  for (const [ayah, heard, expected, got] of [
    ['إِنِّىٓ أَنَا۠ رَبُّكَ', 'إنا أنا ربك', 'ي', 'ا'],
    ['ٱلَّذِى خَلَقَ فَسَوَّىٰ', 'الذا خلق فسوى', 'ي', 'ا'],
    ['إِلَىٰ رَبِّكَ مُنتَهَىٰهَآ', 'إلا ربك منتهاها', 'ى', 'ا']
  ]) {
    const r = verify(ayah, heard);
    assert.deepEqual(r.words[0].letters.map(l => [l.type, l.expected, l.heard]), [['changed', expected, got]], heard);
    assert.equal(r.counts.wrong, 1, heard);
  }
});

test('18. hamza: آمن and امن are accepted, أمن and مومن are not', () => {
  const ayah = 'ءَامَنَ ٱلرَّسُولُ';
  for (const t of ['آمن الرسول', 'امن الرسول']) assert.equal(verify(ayah, t).accuracy, 100, t);
  assert.deepEqual(verify(ayah, 'أمن الرسول').words[0].letters.map(l => [l.type, l.expected]), [['missing', 'ا']]);
  assert.deepEqual(verify('وَٱلْمُؤْمِنُونَ', 'والمومنون').words[0].letters.map(l => [l.type, l.expected, l.heard]), [['changed', 'ؤ', 'و']]);
});

test('19. the alif of tanween: خير for خيرا', () => {
  const w = verify(ZALZALA_7, 'فمن يعمل مثقال ذرة خير يره').words[4];
  assert.deepEqual(w.letters.map(l => [l.type, l.expected]), [['missing', 'ا']]);
});

test('20. a word that occurs nearby is still an extra word', () => {
  const r = verify('إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ', 'إياك نعبد وإياك نعبد نستعين');
  assert.deepEqual(r.extraWords.map(w => [w.text, w.after, w.repeated]), [['نعبد', 3, false]]);
  assert.equal(r.accuracy, 80);
});

test('21. going back several words costs nothing', () => {
  const r = verify(NASR_1, 'إذا جاء نصر الله جاء نصر الله والفتح');
  assert.equal(r.accuracy, 100);
  assert.deepEqual([r.counts.repeated, r.counts.extra], [3, 0]);
});

test('22. a short word left out is missing, not a wrong letter in its neighbour', () => {
  const r = verify('يَخْرُجُونَ مِنَ ٱلْأَجْدَاثِ', 'يخرجون الأجداث');
  assert.deepEqual(r.missingWords.map(w => w.n), [2]);
  assert.equal(r.counts.wrong, 0);
});

test('23. ghunna of a merge: in ٱركب مّعنا, and implied by with_ghunna', () => {
  assert.ok(expectedChecks('ٱرْكَب مَّعَنَا').some(c => c.kind === 'ghunna' && c.word === 1));
  const ya = id(ZALZALA_7, 'idgham_ghunna', 'idgham');
  assert.equal(verify(ZALZALA_7, 'فمن يعمل مثقال ذرة خيرا يره', {measured: {[ya]: 'with_ghunna'}}).counts.rulesOk, 2);
});

/* ---------- Following a live recitation ---------- */
const L = (text, ayah = 1) => text.split(' ').map(raw => ({raw, ayah, nInSurah: ayah}));
const ZALZALA = [...L('إِذَا زُلْزِلَتِ ٱلْأَرْضُ زِلْزَالَهَا', 1), ...L('وَأَخْرَجَتِ ٱلْأَرْضُ أَثْقَالَهَا', 2), ...L('وَقَالَ ٱلْإِنسَـٰنُ مَا لَهَا', 3), ...L('يَوْمَئِذٍۢ تُحَدِّثُ أَخْبَارَهَا', 4)];
const heard = (...pieces) => joinPieces(pieces.map(t => ({t, fin: true})));

test('follow: a correct reading, a repeat and a corrected word are not mistakes', () => {
  for (const t of ['اذا زلزلت الارض زلزالها واخرجت الارض اثقالها وقال الانسان ما لها يومئذ تحدث اخبارها',
    'اذا زلزلت الارض زلزالها واخرجت الارض زلزالها واخرجت الارض اثقالها وقال الانسان ما لها يومئذ تحدث اخبارها',
    'اذا زلزلت الارض زلزالها واخرجت السماء واخرجت الارض اثقالها وقال الانسان ما لها يومئذ تحدث اخبارها']) {
    const r = follow(ZALZALA, 0, heard(t));
    assert.equal(r.issues.some(i => i.sure), false, t);
    assert.equal(r.next, ZALZALA.length);
  }
});

test('follow: a word cut between two pieces is one word', () => {
  const r = follow(ZALZALA, 0, joinPieces([{t: 'اذا زلز', fin: true}, {t: 'لت الارض', fin: true}, {t: ' زلزالها', fin: true}]));
  assert.equal(r.next, 4);
  assert.deepEqual(r.issues, []);
});

test('follow: Android repeats the whole text in every piece', () => {
  const r = follow(ZALZALA, 0, heard('اذا', 'اذا زلزلت', 'اذا زلزلت الارض'));
  assert.equal(r.next, 3);
  assert.deepEqual(r.issues, []);
});

test('follow: a skipped ayah is named, one unheard word is only asked for', () => {
  const [a] = follow(ZALZALA, 0, heard('اذا زلزلت الارض زلزالها وقال الانسان ما لها يومئذ تحدث')).issues;
  assert.deepEqual([a.type, a.i, a.to, a.sure], ['skipped', 4, 6, true]);
  const [b] = follow(ZALZALA, 0, heard('اذا زلزلت الارض زلزالها الارض اثقالها وقال الانسان ما لها')).issues;
  assert.deepEqual([b.type, b.i, b.sure], ['skipped', 4, false]);
});

test('follow: words the recogniser lost are not called skipped', () => {
  const lost = joinPieces([{t: 'اذا زلزلت الارض زلزالها', fin: true}, {t: '', fin: true}, {t: ' وقال الانسان ما لها يومئذ تحدث', fin: true}]);
  assert.equal(follow(ZALZALA, 0, lost).issues.some(i => i.sure), false);
});

test('follow: numbers written as digits', () => {
  const w = L('وَحَمْلُهُۥ وَفِصَـٰلُهُۥ ثَلَـٰثُونَ شَهْرًا حَتَّىٰٓ إِذَا بَلَغَ');
  assert.deepEqual(follow(w, 0, heard('وحمله وفصاله 30 شهرا حتى اذا بلغ')).issues, []);
});

test('pieceMemory: text shown and then dropped is kept', () => {
  const mem = pieceMemory();
  mem([{t: 'اذا زلزلت', fin: false}]);
  assert.equal(mem([{t: '', fin: true}])[0].t, 'اذا زلزلت');
});

test('follow: recordings of real reciters, no false stop on a correct recitation', async () => {
  const {measure} = await import('../tools/tashmi-measure.mjs'), n = measure();
  assert.equal(n.falseStops, 0);
  assert.ok(n.stoppedAtIt + n.notedAtIt >= 38, JSON.stringify(n));
});
