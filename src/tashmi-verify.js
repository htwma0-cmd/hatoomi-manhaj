/*
 * Hatoomi tashmi verification: compares what was heard with the Uthmani text.
 * ES module, pure functions, no DOM, no network, no dependencies.
 *
 * ---------------------------------------------------------------------------
 * WHAT A TRANSCRIPT CAN AND CANNOT PROVE
 * ---------------------------------------------------------------------------
 * Text shows which words and letters were heard. It does NOT show how long a
 * madd was held, whether a ghunna was heard, or whether two letters were merged.
 * So tajweed rules are judged only from `measured` values, which must come from
 * the audio (an analyser or a teacher). Without a value the verdict is
 * 'cannot_judge': never a pass and never a violation.
 *
 * Vowel marks are not compared and all alef forms are one letter, so a wrong
 * haraka, or إن for أن, is not detected. Speech recognisers also tend to "repair"
 * mistakes, which this module cannot see.
 *
 * ---------------------------------------------------------------------------
 * PUBLIC API
 * ---------------------------------------------------------------------------
 * expectedChecks(ayah, {stops}) -> [{id, word, text, kind, rule, name, required, range, reason}]
 *   Everything that should be measured in the ayah. id = "<word>.<kind>.<nth>",
 *   for example "2.madd.1". Words are counted from 1.
 *
 * verify(ayah, transcript, {measured, stops, tolerance}) -> result
 *   ayah        vocalised Uthmani text (the app's quran-uthmani edition)
 *   transcript  string, or an array of strings / {text} objects
 *   measured    {[check id]: value}
 *                 madd    number of harakat held, for example 4
 *                 ghunna  true | false | number of harakat
 *                 idgham  true (merged) | false (not merged) |
 *                         'with_ghunna' | 'without_ghunna'
 *   stops       word numbers after which the reciter stopped. The last word and
 *               the mandatory stop sign always count as stops.
 *   tolerance   accepted measuring error in harakat, default 0.5
 *
 * result = {
 *   accuracy      0-100 for letters and words only, never for rules
 *   words:        [{n, text, heard, status, accuracy, letters, rules}]
 *                   status: 'correct' | 'wrong' | 'missing' | 'skipped'
 *                   letters: [{type:'missing'|'extra'|'changed', expected, heard, reason}]
 *                   rules: [check + {verdict:'ok'|'violation'|'cannot_judge', error, value, reason}]
 *                     error: 'madd_short' | 'madd_long' | 'missing_ghunna' | 'wrong_idgham' | null
 *   missingWords: [{n, text, reason}]
 *   extraWords:   [{text, after, repeated, reason}]   after = word number, 0 = before the first
 *                   repeated: the reciter went back and read these words again.
 *                   This is reported but does not lower the accuracy.
 *   violations:   the rule entries that failed, each with its word number
 *   counts:       {words, correct, wrong, missing, skipped, extra, repeated,
 *                  rulesOk, rulesViolated, rulesNotJudged}
 *   ignored:      heard tokens with no Arabic letters
 *   problems:     Arabic messages about unusable input
 *   notice:       Arabic sentence to show when rules were not judged, or null
 * }
 */

/* ---------- Characters ---------- */
const FATHA = '\u064E', DAMMA = '\u064F', KASRA = '\u0650', SHADDA = '\u0651', SUKUN = '\u0652', SUKUN_U = '\u06E1',
      MADDAH = '\u0653', HAMZA_UP = '\u0654', HAMZA_DOWN = '\u0655', DAGGER = '\u0670',
      SILENT = '\u06DF', SILENT_WASL = '\u06E0', TASHIL = '\u06EC', TATWEEL = '\u0640', MUST_STOP = '\u06D8';
const TAN = {'\u064B':'an','\u08F0':'an','\u0657':'an','\u064C':'un','\u08F1':'un','\u065E':'un','\u064D':'in','\u08F2':'in','\u0656':'in'};
const SMALL_MEEM = ['\u06E2', '\u06ED'];
const SMALL_LETTER = {'\u06E5':'w', '\u06E6':'y', '\u06E7':'y'};
const SMALL_SEEN = /[\u06DC\u06E3]/;
const MARK = /[\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7\u06E8\u06EA-\u06ED\u08F0-\u08F2]/;
const HAMZA = 'ءأإؤئ';
const HALQ = HAMZA + 'هعحغخ', IKHFA = 'صذثكجشقسدطزفتضظ';
const HARAKA = [FATHA, DAMMA, KASRA, SHADDA, SUKUN, SUKUN_U, DAGGER, ...Object.keys(TAN)];

const digits = n => String(n).replace('.', '٫').replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const clean = s => String(s == null ? '' : s)
  .replace(/[\uFB50-\uFDCF\uFDF0-\uFDFF\uFE70-\uFEFC]/g, c => c.normalize('NFKC'))
  .replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g, '');
const stripMarks = s => [...s].filter(c => !MARK.test(c) && c !== TATWEEL && !SMALL_LETTER[c]).join('');
/* Plain key: no marks, one form for alef, hamza seats, ya and ta marbuta. */
const plain = s => stripMarks(s).replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ة/g, 'ه').replace(/[^\u0621-\u064A]/g, '');

/* ---------- Tajweed rules ----------
   range: accepted harakat. A separated madd is 2, 4 or 5 (the user's decision of 2026-12-26),
   the same as in tajweed-audit.html. */
const RULES = {
  ghunna:           {name:'غنة', nasal:true, must:true},
  ikhfa:            {name:'إخفاء حقيقي', nasal:true, must:true},
  iqlab:            {name:'إقلاب', nasal:true, must:true},
  idgham_ghunna:    {name:'إدغام بغنة', nasal:true, must:true, merge:true},
  idgham_no_ghunna: {name:'إدغام بلا غنة', must:true, merge:true},
  izhar:            {name:'إظهار حلقي', merge:false},
  izhar_mutlaq:     {name:'إظهار مطلق', merge:false},
  ikhfa_shafawi:    {name:'إخفاء شفوي', nasal:true, must:true},
  idgham_shafawi:   {name:'إدغام شفوي', nasal:true, must:true, merge:true},
  izhar_shafawi:    {name:'إظهار شفوي', merge:false},
  madd_muttasil:    {name:'مد متصل', must:true, range:[4, 5]},
  madd_munfasil:    {name:'مد منفصل', must:true, range:[2, 5]},
  madd_lazim:       {name:'مد لازم', must:true, range:[6, 6]},
  madd_natural:     {name:'مد طبيعي', range:[2, 2]},
  madd_aarid:       {name:'مد عارض للسكون', range:[2, 6]},
  madd_leen:        {name:'مد لين', range:[2, 6]},
  idgham_other:     {name:'إدغام متماثلين أو متجانسين أو متقاربين', merge:true},
  idgham_shamsi:    {name:'إدغام شمسي', merge:true}
};

/* ---------- 1. Tokenizer ---------- */
function tokenizeAyah(text) {
  const words = [];
  const stop = () => { if (words.length) words[words.length - 1].stop = true; };
  for (const line of clean(text).split(/\r?\n/)) {
    const prepared = line.replace(/[﴿﴾()\[\]{}«»"“”]/g, ' ').replace(/[0-9٠-٩۰-۹\u06DD.*|]+/g, ' \u0001 ').replace(/[،,؛;:؟?!\u06DE\u06E9-]/g, ' ');
    for (const tok of prepared.split(/\s+/)) {
      if (!tok) continue;
      if (tok === '\u0001') { stop(); continue; }
      if (!/\p{L}/u.test(tok) || !plain(tok)) { if (tok.includes(MUST_STOP)) stop(); continue; }
      words.push({text: tok, stop: tok.includes(MUST_STOP)});
    }
    stop();
  }
  return words;
}

function tokenizeHeard(transcript) {
  const list = Array.isArray(transcript) ? transcript.map(t => (t && typeof t === 'object' ? t.text : t)) : [transcript];
  const heard = [], ignored = [];
  for (const part of list) for (const tok of clean(part).replace(/[^\p{L}\p{M}\p{N}\u0640\u06E5\u06E6]+/gu, ' ').split(' ')) {
    if (!tok) continue;
    if (plain(tok)) heard.push(tok); else if (/[\p{L}\p{N}]/u.test(tok)) ignored.push(tok);
  }
  return {heard, ignored};
}

/* ---------- 2. Word -> units (base letter + marks) ---------- */
function toUnits(word) {
  const units = [];
  for (const ch of word) {
    const last = units[units.length - 1];
    if (SMALL_SEEN.test(ch)) { if (last && last.c === 'ص') last.seen = true; continue; }
    if (/[\u06D6-\u06DB]/.test(ch)) continue;                                 // pause signs
    if (SMALL_LETTER[ch]) { units.push({c: ch, m: new Set()}); continue; }
    if (ch === '\u06E8') { units.push({c: 'ن', m: new Set([SUKUN])}); continue; } // small high noon
    if (MARK.test(ch)) { if (last) last.m.add(ch === '\u06E4' ? MADDAH : ch); continue; }
    units.push({c: ch, m: new Set()});
  }
  const out = [];
  for (const u of units) {
    const last = out[out.length - 1], up = u.m.has(HAMZA_UP) || u.m.has(HAMZA_DOWN);
    if (u.c === TATWEEL) {
      if (up) u.c = 'ء';                                                      // hamza seated on a tatweel
      else { if (last) u.m.forEach(x => last.m.add(x)); continue; }
    } else if (up) {
      const seat = {'ا': u.m.has(HAMZA_DOWN) ? 'إ' : 'أ', 'و':'ؤ', 'ي':'ئ', 'ى':'ئ'}[u.c];
      if (seat) u.c = seat;
    }
    if (u.c === 'ا' && u.m.has(MADDAH)) u.c = 'آ';
    out.push(u);
  }
  return out;
}
const vowelOf = u => u.m.has(FATHA) ? 'a' : u.m.has(DAMMA) ? 'u' : u.m.has(KASRA) ? 'i' : null;
const tanOf = u => { for (const m of u.m) if (TAN[m]) return TAN[m]; return null; };
const isSuk = u => u.m.has(SUKUN) || u.m.has(SUKUN_U);

/* ---------- 3. Units -> phonemes ----------
   Steps 3 and 4 follow the engine in tajweed-audit.html, so both tools expect the
   same rules. Differences: every occurrence is kept, because each one is measured
   alone; ٱركب مّعنا (11:42) has a ghunna; ءا۬عجمي (41:44) has no madd.
   Phoneme: {c, v 'a|u|i', sh shadda, tan tanween, suk sukun, madd 'a|w|y', dagger, silah} */
const OPENERS = {'الم':['idgham_shafawi'],'المص':['idgham_shafawi'],'الر':[],'المر':['idgham_shafawi'],'كهيعص':['ikhfa'],'طه':[],'طسم':['idgham_ghunna'],'طس':['ikhfa'],'يس':[],'ص':[],'حم':[],'عسق':['ikhfa'],'ق':[],'ن':[]};

function parseWord(w, ctx) {
  const units = toUnits(w.text), P = [];
  w.p = P; w.wasl = false; w.judged = true; w.opener = null;
  const letters = units.map(u => u.c).join('');
  const vocalised = units.some(u => HARAKA.some(m => u.m.has(m)));
  const bareKey = letters.replace(/آ/g, 'ا');
  if (!vocalised && Object.hasOwn(OPENERS, bareKey) && (w.first || units.some(u => u.m.has(MADDAH)))) { w.opener = bareKey; return; }
  if (!vocalised || !/^[\u0621-\u064A\u0671\u06E5-\u06E7]+$/.test(letters)) w.judged = false;
  const isBare = u => !vowelOf(u) && !tanOf(u) && !isSuk(u) && !u.m.has(SHADDA) && !u.m.has(DAGGER);

  for (let i = 0; i < units.length; i++) {
    const u = units[i], c = u.c, last = P[P.length - 1], nx = units[i + 1], nx2 = units[i + 2];
    const v = vowelOf(u), sh = u.m.has(SHADDA), suk = isSuk(u), dag = u.m.has(DAGGER), tan = tanOf(u);
    if (u.m.has(SILENT)) continue;
    if (SMALL_LETTER[c]) { if (last) { last.madd = SMALL_LETTER[c]; last.silah = last.c === 'ه' && i === units.length - 1; } continue; }
    if (c === 'ٱ') { if (!P.length) w.wasl = true; continue; }
    if (c === 'ا' && u.m.has(TASHIL)) { P.push({c:'أ', v:'a', madd:null}); continue; } // ءا۬عجمي: a softened hamza, no madd
    if (c === 'ا') {
      if (!P.length) { w.wasl = true; continue; }            // bare initial alif is hamzat al-wasl
      if (tan) { last.tan = tan; last.v = null; continue; }  // tanween typed on the alif
      if (last.tan || last.suk || last.madd) continue;       // supporting or silent alif
      if (nx && nx2 && P.length <= 3 && P.every(x => 'أوفبكل'.includes(x.c))) { // imlaei prefix + hamzat al-wasl
        if (nx.c === 'ل' && (isBare(nx) || isSuk(nx) || nx.m.has(SHADDA))) continue;
        if (isSuk(nx)) continue;
        if (!ctx.uthmani && nx.m.has(SHADDA) && 'وفل'.includes(last.c) && 'تدطذظزصث'.includes(nx.c)) continue;
      }
      if (last.v === 'a') last.madd = 'a';
      else if (last.v === null && !'وي'.includes(last.c)) { last.v = 'a'; last.madd = 'a'; }
      if (u.m.has(SILENT_WASL)) last.stopOnly = true;        // as in أنا۠: heard only when stopping
      continue;
    }
    if (c === 'آ') {
      const strong = nx && (HAMZA.includes(nx.c) || nx.m.has(SHADDA) || (nx.c === 'ل' && isBare(nx) && nx2 && nx2.m.has(SHADDA)) || (isSuk(nx) && nx2));
      if (last && !last.suk && !last.madd && (last.v === 'a' || last.v === null) && (!nx || strong)) { last.v = 'a'; last.madd = 'a'; }
      else P.push({c:'ء', v:'a', madd:'a'});
      continue;
    }
    if ('ويى'.includes(c) && !v && !tan && !sh && last) {
      if (dag) { if (!last.suk) { last.v = 'a'; last.madd = 'a'; } continue; } // الصلوٰة / موسىٰ
      if (last.tan) continue;                                                // هدًى
      if (c === 'و' && last.v === 'u') {
        if (suk && u.m.has(SUKUN) && ctx.kfgqpc) continue;                   // that encoding marks silent letters this way
        if (silentUlaWaw(P, units, i)) continue;
        last.madd = 'w'; continue;
      }
      if (c !== 'و' && last.v === 'i') { last.madd = 'y'; continue; }
      if (c === 'ى' && !suk && last.v !== 'u') { if (!last.suk) { last.v = 'a'; last.madd = 'a'; } continue; }
    }
    const ph = {c: c === 'ى' ? 'ي' : c, v: dag && !v ? 'a' : v, sh, tan, suk, madd: dag ? 'a' : null, dagger: dag};
    if (HAMZA.includes(c) && u.m.has(MADDAH)) { ph.v = 'a'; ph.madd = 'a'; }
    if (SMALL_MEEM.some(m => u.m.has(m))) { if (c === 'ن' && !v) ph.suk = true; else if (v && !tan) { ph.tan = {a:'an',u:'un',i:'in'}[v]; ph.v = null; } }
    P.push(ph);
  }
  if (!P.length || P.filter(x => x.v || x.tan || x.suk || x.sh).length / P.length < 0.5) w.judged = false;
  if (w.judged) impliedLongVowels(w);
}

// The waw of أولئك / أولي / أولو / أولات is written but not read (unlike أُولى).
function silentUlaWaw(P, units, i) {
  if (P[P.length - 1].c !== 'أ' || P.length > 2 || (P.length === 2 && !'وفلبي'.includes(P[0].c))) return false;
  const l = units[i + 1], a = units[i + 2], b = units[i + 3];
  if (!l || l.c !== 'ل') return false;
  if (l.m.has(KASRA) || l.m.has(DAMMA) || l.m.has(DAGGER)) return true;
  return !!a && (a.c === 'ئ' || ('اآ'.includes(a.c) && !!b && 'تء'.includes(b.c)));
}

// Long vowels that the spelling leaves out: هذا، ذلك، لكن، الرحمن، إله، هؤلاء، أولئك، الله.
function impliedLongVowels(w) {
  const cs = w.p.map(x => x.c).join('');
  const add = (re, offset, ok) => {
    const m = re.exec(cs); if (!m) return;
    const k = m.index + m[0].length - offset, x = w.p[k];
    if (x && !x.madd && !x.tan && !x.suk && (x.v === 'a' || x.v === null) && (!ok || ok(k))) { x.v = 'a'; x.madd = 'a'; x.dagger = true; }
  };
  add(/^[وفبكل]*هذ/, 2);
  add(/^[وفبك]*ذلك/, 3);
  add(/^و?لكن/, 3, k => w.p[k + 1].v === 'i');
  add(/رحمن/, 2);
  add(/إله/, 2);
  add(/^[وفبل]*هؤل/, 3);
  add(/^[وفبل]*ألئك/, 3);
  add(/لله(م)?$/, cs.endsWith('م') ? 3 : 2, k => w.p[k].sh);
}
const ROOT_HA = /^([وفل]?[أنيت](فقه|كره|شبه|نته|سفه)|[وفل]?يرضه|[وفل]?(ال)?(فوكه|متشبه|تشبه|سفه))$/;

/* ---------- 4. Phonemes -> expected rules ---------- */
function derive(words, ctx) {
  words.forEach((w, i) => {
    w.expected = [];
    if (!w.judged) return;
    const next = w.stop ? null : words[i + 1];
    const add = (rule, why, extra) => w.expected.push(Object.assign({rule, why, must: !!RULES[rule].must, range: RULES[rule].range || null, cross: false}, extra));
    if (w.opener) {
      for (const c of w.opener) {
        if ('نقصعسلكم'.includes(c)) add('madd_lazim', `«${c}» من فواتح السور، وتُمد ست حركات.` + (c === 'ع' ? ' ويجوز في العين ٤ أيضًا.' : ''), c === 'ع' ? {range: [4, 6]} : null);
        else if ('حيطهر'.includes(c)) add('madd_natural', `«${c}» من فواتح السور، وتُمد حركتين.`);
      }
      OPENERS[w.opener].forEach(r => add(r, 'يقع في أسماء حروف الفاتحة عند وصلها.', {must: false}));
      return;
    }
    const P = w.p, end = P.length - 1, L = P[end], cs = P.map(x => x.c).join('');
    const nextFirst = !next ? null : next.wasl ? 'wasl' : next.opener ? next.opener[0] : next.p[0] ? next.p[0].c : null;

    const silahLike = !ctx.uthmani && L.c === 'ه' && (L.v === 'u' || L.v === 'i') && !L.madd && end >= 1 && P[end-1].v && !P[end-1].madd && !ROOT_HA.test(cs);
    if (silahLike && next && nextFirst !== 'wasl') { L.madd = L.v === 'u' ? 'w' : 'y'; L.silah = true; }
    if (L.silah && w.stop) L.madd = null;                    // the pronoun's vowel drops when stopping
    const isAna = /^[وف]?أن$/.test(cs) && L.v === 'a' && !L.sh && P[end-1].v === 'a';
    if (L.madd && !w.stop && (isAna || L.stopOnly)) L.madd = null;

    P.forEach((x, j) => {
      const n = P[j + 1], n2 = P[j + 2];
      const lastAtStop = n && j + 1 === end && w.stop && !n.madd && !(n.tan === 'an' && n.c !== 'ة');
      if (x.madd) {
        if (!n) {
          if (w.stop) add('madd_natural', 'حرف مد في آخر الكلمة عند الوقف.');
          else if (nextFirst === 'wasl' || nextFirst === null) return;       // dropped before a sakin letter
          else if (HAMZA.includes(nextFirst)) add('madd_munfasil', `حرف المد آخر الكلمة، والهمزة أول «${next.text}».`, {cross: true});
          else add('madd_natural', 'حرف مد ليس بعده همزة ولا سكون.');
        } else if (HAMZA.includes(n.c)) {
          const atHead = j === 0 || (j === 1 && 'وف'.includes(P[0].c));
          const vocative = x.c === 'ي' && atHead && x.madd === 'a' && j + 1 < end;
          const pointing = x.c === 'ه' && atHead && x.madd === 'a' && (x.dagger || /هأنتم/.test(cs));
          if (vocative || pointing) add('madd_munfasil', `«${x.c}ا» كلمة مستقلة متصلة في الرسم، وبعدها همزة.`);
          else add('madd_muttasil', 'حرف المد والهمزة في كلمة واحدة.', lastAtStop ? {range: [4, 6]} : null);
        } else if (n.sh) add('madd_lazim', `بعد حرف المد حرف مشدد (${n.c}) في الكلمة نفسها.`);
        else if (x.madd === 'a' && n.c === 'ل' && !n.v && !n.tan && n2 && (n2.sh || n.suk)) add('madd_lazim', 'بعد حرف المد سكون أصلي في الكلمة نفسها.');
        else if (lastAtStop) add('madd_aarid', 'حرف المد قبل آخر حرف، وسكّن الوقف الحرف الأخير.');
        else add('madd_natural', 'حرف مد ليس بعده همزة ولا سكون.');
      } else if ('وي'.includes(x.c) && !x.v && !x.tan && !x.sh && j > 0 && P[j-1].v === 'a' && !P[j-1].madd && lastAtStop && !n.sh) {
        add('madd_leen', 'واو أو ياء ساكنة بعد فتح قبل الحرف الموقوف عليه.');
      }
    });

    P.forEach((x, j) => {
      const inWord = j < end, n = P[j + 1], cross = !inWord;
      // A shadda on the first letter only shows idgham from the word before, which has its own check.
      if (x.sh && 'نم'.includes(x.c)) { if (j > 0) add('ghunna', `${x.c === 'ن' ? 'نون' : 'ميم'} مشددة تُغن بمقدار حركتين.`); }
      const f = inWord ? n.c : nextFirst;                    // the following consonant
      if (!f || f === 'wasl') return;
      const sakin = !x.v && !x.tan && !x.sh && (x.suk || (inWord ? !!(n.v || n.sh || n.tan || n.suk) : !(j > 0 && P[j-1].madd)));
      const after = x.tan ? 'بعده' : 'بعدها', where = inWord ? `${after} (${f}) في الكلمة نفسها` : `${after} (${f}) أول «${next.text}»`;
      if ((x.c === 'ن' && sakin) || (x.tan && !inWord)) {
        const who = x.tan ? 'تنوين' : 'نون ساكنة';
        if (inWord && 'ويمن'.includes(f)) add('izhar_mutlaq', `${who} ${where}. الإدغام لا يكون إلا بين كلمتين، فالحكم إظهار مطلق.`);
        else if (HALQ.includes(f)) add('izhar', `${who} ${where}، وهو من حروف الحلق.`, {cross});
        else if (f === 'ب') add('iqlab', `${who} ${where}، فتُقلب ميمًا مع الغنة.`, {cross});
        else if ('ينمو'.includes(f)) add('idgham_ghunna', `${who} ${where}، وهو من حروف (ينمو).`, {cross});
        else if ('لر'.includes(f)) { if (!(cs === 'من' && plain(next.text) === 'راق')) add('idgham_no_ghunna', `${who} ${where}، واللام والراء تُدغمان بلا غنة.`, {cross}); }
        else if (IKHFA.includes(f)) add('ikhfa', `${who} ${where}، وهو من حروف الإخفاء.`, {cross});
      } else if (x.c === 'م' && sakin) {
        if (f === 'ب') add('ikhfa_shafawi', `ميم ساكنة ${where}.`, {cross});
        else if (f === 'م') add('idgham_shafawi', `ميم ساكنة ${where}.`, {cross});
        else add('izhar_shafawi', `ميم ساكنة ${where}، والميم تُظهر قبل غير الباء والميم.`, {cross});
      } else if (sakin) {
        const nFirst = inWord ? n : next.p[0];
        const near = ['دت','تد','تط','طت','ذظ','ثذ','لر','قك'].includes(x.c + f) || (x.c + f === 'بم' && nFirst && nFirst.sh);
        const article = x.c === 'ل' && inWord && n.sh && !x.suk;
        const sakt = cs === 'بل' && plain(next ? next.text : '') === 'ران'; // Hafs pauses here, no idgham
        if (article && f !== 'ل') add('idgham_shamsi', `لام التعريف بعدها حرف شمسي (${f}).`);
        else if (!article && !sakt && (x.c === f || near)) {
          add('idgham_other', `${x.c} ساكنة ${where}.`, {cross});
          if (x.c + f === 'بم') add('ghunna', 'الباء أُدغمت في الميم فصارت ميمًا مشددة تُغن بمقدار حركتين.', {cross}); // ٱركب مّعنا
        }
      }
    });
  });
}

function analyse(ayah, stops, forceStop) {
  const src = clean(ayah), words = tokenizeAyah(src);
  const ctx = {uthmani: /[ٱ\u06E5\u06E6\u06E1\u06DF]/.test(src), kfgqpc: /\u06E1/.test(src)};
  [...(stops || []), ...(forceStop || [])].forEach(n => { if (words[n - 1]) words[n - 1].stop = true; });
  words.forEach((w, i) => { w.n = i + 1; w.first = i === 0 || words[i - 1].stop; });
  words.forEach(w => parseWord(w, ctx));
  derive(words, ctx);
  // One expected rule can need two checks: idgham with ghunna is a merge and a nasal sound.
  for (const w of words) {
    const nth = {madd: 0, ghunna: 0, idgham: 0};
    w.checks = [];
    for (const e of w.expected) {
      const r = RULES[e.rule];
      const kinds = [r.range && 'madd', r.merge !== undefined && 'idgham', r.nasal && 'ghunna'].filter(Boolean);
      for (const kind of kinds) w.checks.push({
        id: `${w.n}.${kind}.${++nth[kind]}`, word: w.n, text: w.text, kind, rule: e.rule, name: r.name,
        required: e.must, range: kind === 'madd' ? e.range : null, reason: e.why, cross: e.cross
      });
    }
  }
  return words;
}

export function expectedChecks(ayah, opts = {}) {
  return analyse(ayah, opts.stops).flatMap(w => w.checks.map(({cross, ...c}) => c));
}

/* ---------- 5. Letters for comparison ----------
   The Uthmani word becomes a list of units {c: letter, ok: letters accepted for it, opt: may be absent}.
   This absorbs differences of spelling (الصلوٰة / الصلاة) without hiding wrong letters.
   All alef forms are one letter, and a hamza may sit on any seat. A hamza heard as a plain
   waw or ya (مومن for مؤمن) is a changed letter. */
const LETTER_NAMES = {'ا':'الف','ل':'لام','م':'ميم','ص':'صاد','ر':'را','ك':'كاف','ه':'ها','ي':'يا','ع':'عين','ط':'طا','س':'سين','ح':'حا','ق':'قاف','ن':'نون'};
// Words whose usual spelling has no alif where the mushaf has a small one.
const NO_ALIF = /^[وفبكلا]*(هذ|هذه|هذا|هذان|هذين|هانتم|هولا|هولاء|هكذا|ذلك|ذلكم|ذلكما|ذلكن|كذلك|لكن|لكنا|لكنه|لكنهم|لكني|لكنكم|اله|الها|الهكم|الهنا|الهه|الهك|الهين|الله|لله|اللهم|رحمن|لرحمن|اءله|هذن|اوليك|اوليكم|طه|يس)$/;
// Words written so differently from ordinary spelling that no general rule covers them.
const OTHER_SPELLING = {'يبنوم':'ياابنأم', 'ليكه':'الأيكة', 'لتخذت':'لاتخذت'};
const ACCEPTED = {'ا':'أإٱى', 'ي':'ى', 'ى':'اي', 'ة':'هت', 'ت':'ة'};
for (const h of HAMZA) ACCEPTED[h] = HAMZA + 'ا';

function spellings(w) {
  // alt adds to the letters usually accepted, only replaces them.
  const unit = (c, {alt = '', only, opt = false} = {}) => ({c, ok: c + (only ?? ACCEPTED[c] ?? '') + alt, opt, w: w.n});
  if (w.opener) {
    const named = [];
    for (const c of w.opener) { for (const x of LETTER_NAMES[c]) named.push(unit(x)); if ('رهيطح'.includes(c)) named.push(unit('ء', {opt: true})); }
    return [[...w.opener].map(c => unit(c)), named];
  }
  const U = toUnits(w.text), out = [], bare = plain(w.text), noAlif = NO_ALIF.test(bare);
  const isSilent = u => u.m.has(SILENT) || u.m.has(SILENT_WASL);
  const onAlif = i => !!U[i - 1] && vowelOf(U[i - 1]) === 'a';               // a hamza after a fatha sits on an alif
  U.forEach((u, i) => {
    const c = u.c, prev = U[i - 1], nx = U[i + 1], dag = u.m.has(DAGGER), silent = isSilent(u);
    const unmarked = !vowelOf(u) && !tanOf(u) && !u.m.has(SHADDA) && !isSuk(u);
    const afterHamza = !!prev && HAMZA.includes(prev.c);
    // A final ى and ا sound the same (عصا / عصى), but not in إلى and إلا.
    const ending = !nx && /^[وف]?ال[اي]$/.test(bare);
    if (c === '\u06E7') out.push(unit('ي'));                                 // إبراهـۧم
    else if (SMALL_LETTER[c]) {
      // The long vowel of the pronoun (لهۥ) is not spelled. Inside a word it is (يلوۥن / يلوون).
      const waw = c === '\u06E5';
      out.push(unit(waw ? 'و' : 'ي', {alt: waw ? 'ؤ' : 'ئ', opt: !nx || bare.includes('داود')}));
    }
    else if (c === 'ٱ') {
      out.push(unit('ا', {opt: !!nx && nx.c === 'ب' && /^[وف]?ابن/.test(bare)}));  // عيسى بن مريم
      if (nx && nx.c === 'ل' && nx.m.has(SHADDA)) out.push(unit('ل', {opt: true})); // ٱلَّيل / الليل
    }
    else if (c === 'ا' && u.m.has(TASHIL)) out.push(unit('أ'));              // ءا۬عجمي
    else if (c === 'ا' || c === 'آ') {
      // The alif of tanween is always spelled (خيرًا), except after some hamzas (ملجأ).
      // After a hamza, أ alone is not a long alif: أمن is not آمن.
      const tan = tanOf(u) || (prev && tanOf(prev));
      out.push(unit('ا', tan ? {alt: 'ن', opt: silent || (afterHamza && onAlif(i - 1))}
        : {only: afterHamza ? 'ٱى' : ending ? 'أإٱ' : undefined, opt: silent && !/^[وف]?انا$/.test(bare)}));
    }
    else if (ending && c === 'ى' && unmarked) out.push(unit('ى', {only: 'ي'}));
    else if ('ويى'.includes(c) && dag && unmarked) out.push(unit('ا', {alt: c === 'و' ? 'و' : 'ي'})); // الصلوٰة، موسىٰ
    else if (c === 'ى') out.push(unit(unmarked && prev && (vowelOf(prev) === 'a' || tanOf(prev)) ? 'ى' : 'ي', {opt: silent})); // على or فى
    else {
      // Hamza + long alif may be written with a plain alif (امنوا), so there the hamza may be absent.
      const long = HAMZA.includes(c) && !tanOf(u) && (dag || (!!nx && 'اآ'.includes(nx.c) && !isSilent(nx) && !nx.m.has(TASHIL)));
      const seated = HAMZA.includes(c) && tanOf(u) === 'an' && !!nx && !onAlif(i);      // شيئا: شيا has lost the hamza
      out.push(unit(c, {opt: silent || long, alt: u.seen ? 'س' : '', only: seated ? HAMZA : undefined}));
      if (dag) out.push(unit('ا', {opt: noAlif, only: HAMZA.includes(c) ? 'ٱى' : undefined}));
      if (tanOf(u) === 'an' && !nx) out.push(unit('ا', {opt: true, alt: 'ن'}));
    }
  });
  // Letters that ordinary spelling adds: واسأل for وسـٔل, جاءوا for جآءو, يحيي for يحى.
  const head = U[0], second = U[1], tail = U[U.length - 1];
  if (second && 'وف'.includes(head.c) && second.c === 'س' && isSuk(second) && U[2] && U[2].c === 'ء') out.splice(1, 0, unit('ا', {opt: true}));
  if (tail.c === 'و' && !vowelOf(tail) && !tail.m.has(SHADDA)) out.push(unit('ا', {opt: true}));
  if (/حي$/.test(bare) && vowelOf(tail) === 'i') out.push(unit('ي', {opt: true}));
  return OTHER_SPELLING[bare] ? [out, [...OTHER_SPELLING[bare]].map(c => unit(c))] : [out];
}

/* آ becomes hamza + alif. A transcript in Uthmani script goes through the same conversion as the ayah. */
function heardLetters(tok) {
  if (/[ٱ\u0654\u0655\u0670\u06DF-\u06E8]/.test(tok)) return spellings({text: tok, n: 0})[0].map(u => u.c).join('');
  return stripMarks(tok).replace(/آ/g, 'أا').replace(/[^\u0621-\u064A]/g, '');
}

/* Number of wrong letters. Keeps one row only, because it runs for every pair of words. */
function wrongLetters(units, heard) {
  const m = heard.length, row = [];
  for (let j = 0; j <= m; j++) row[j] = j;
  for (const u of units) {
    const skip = u.opt ? 0 : 1;
    let diagonal = row[0];
    row[0] += skip;
    for (let j = 1; j <= m; j++) {
      const above = row[j];
      row[j] = Math.min(diagonal + (u.ok.includes(heard[j - 1]) ? 0 : 1), above + skip, row[j - 1] + 1);
      diagonal = above;
    }
  }
  return row[m];
}

/* The same comparison with the whole table, to say which letters are wrong. */
function letterErrors(units, heard) {
  const n = units.length, m = heard.length, D = [Array.from({length: m + 1}, (_, j) => j)], out = [];
  for (let i = 1; i <= n; i++) {
    const u = units[i - 1], skip = u.opt ? 0 : 1, row = D[i] = [D[i - 1][0] + skip];
    for (let j = 1; j <= m; j++) row[j] = Math.min(D[i - 1][j - 1] + (u.ok.includes(heard[j - 1]) ? 0 : 1), D[i - 1][j] + skip, row[j - 1] + 1);
  }
  for (let i = n, j = m; i || j;) {
    const u = units[i - 1], skip = u && u.opt ? 0 : 1, h = heard[j - 1], here = D[i][j];
    if (i && j && u.ok.includes(h) && here === D[i - 1][j - 1]) { i--; j--; }
    else if (i && here === D[i - 1][j] + skip) {
      if (skip) out.push({w: u.w, type: 'missing', expected: u.c, heard: null, reason: `حرف «${u.c}» ناقص.`});
      i--;
    } else if (j && here === D[i][j - 1] + 1) {
      out.push({w: (u || units[0]).w, type: 'extra', expected: null, heard: h, reason: `حرف «${h}» زائد.`});
      j--;
    } else {
      out.push({w: u.w, type: 'changed', expected: u.c, heard: h, reason: `سُمع «${h}» بدل «${u.c}».`});
      i--; j--;
    }
  }
  return out.reverse();
}

/* ---------- 6. Word alignment ----------
   Besides 1:1, one mushaf word may be several heard words (يـٰٓأيها / يا أيها) and two
   mushaf words may be heard as one (أن لا / ألا).
   Returns steps {i, j, a, b, units, text}: a mushaf words from i were heard as b words from j. */
// Costs: a missing or an extra word is 1. Joining pays more than that for one wrong letter, so it
// is chosen only where the letters fit, and never hides a word that was left out or added.
const PAIR = 1.6, JOIN = 0.05, JOIN_LETTER = 1.1, MAX_JOIN = 0.2, NEW_RUN = 0.01;
function alignWords(words, forms, letters) {
  const n = words.length, m = letters.length;
  const best = (lists, texts) => {
    let r = null;
    for (const units of lists) for (const text of texts) {
      const wrong = wrongLetters(units, text), share = wrong / Math.max(units.filter(u => !u.opt).length, text.length, 1);
      if (!r || share < r.share) r = {wrong, share, units, text};
    }
    return r;
  };
  // Cheap test that keeps joining from being tried on every pair of words.
  const mayStart = (units, ch) => (!!units[0] && units[0].ok.includes(ch)) || (!!units[1] && units[1].ok.includes(ch));
  const pairs = forms.map(([A], i) => {
    if (i + 1 === n) return null;
    const B = forms[i + 1][0], tail = A[A.length - 1];
    const merges = tail && tail.c === 'ن' && B[0] && 'ينمولر'.includes(B[0].c);
    return [...(merges ? [...A.slice(0, -1), {...tail, opt: true}] : A), ...B];
  });
  // run = best cost that ends in an extra word. Starting a run costs a little more than going on,
  // so words that were read twice stay in one piece.
  const grid = () => Array.from({length: n + 1}, () => new Float64Array(m + 1).fill(Infinity));
  const cost = grid(), run = grid(), from = cost.map(() => []), goesOn = cost.map(() => []), EXTRA = {a: 0, b: 1};
  cost[0][0] = 0;
  const reach = (i, j, c, step) => { if (c < cost[i][j] - 1e-9) { cost[i][j] = c; from[i][j] = step; } };
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
    reach(i, j, run[i][j], EXTRA);
    const c = cost[i][j];
    if (i < n && j < m) {
      const one = best(forms[i], [letters[j]]), first = letters[j][0];
      reach(i + 1, j + 1, c + PAIR * one.share, {a: 1, b: 1, units: one.units, text: one.text});
      if (forms[i].some(u => mayStart(u, first))) {
        const len = Math.max(...forms[i].map(u => u.length)), most = words[i].opener ? 5 : 3;
        for (let b = 2, joined = letters[j]; b <= most && j + b <= m; b++) {
          const prev = joined, last = letters[j + b - 1];
          joined += last;
          if (joined.length > len + 2) break;
          const {wrong, share, units, text} = best(forms[i], /[نم]$/.test(prev) ? [joined, prev.slice(0, -1) + last] : [joined]); // من ما = مما
          if (share <= MAX_JOIN) reach(i + 1, j + b, c + JOIN + JOIN_LETTER * wrong, {a: 1, b, units, text});
        }
      }
      if (pairs[i] && letters[j].length >= 3 && mayStart(pairs[i], first)) {
        const {wrong, share, units, text} = best([pairs[i]], [letters[j]]);
        if (share <= MAX_JOIN) reach(i + 2, j + 1, c + JOIN + JOIN_LETTER * wrong, {a: 2, b: 1, units, text});
      }
    }
    if (i < n) reach(i + 1, j, c + 1, {a: 1, b: 0});
    if (j < m) { goesOn[i][j + 1] = run[i][j] < c + NEW_RUN; run[i][j + 1] = 1 + Math.min(run[i][j], c + NEW_RUN); }
  }
  const steps = [];
  for (let i = n, j = m, inRun = false; i || j;) {
    const s = inRun ? EXTRA : from[i][j];
    inRun = s === EXTRA && goesOn[i][j];
    i -= s.a; j -= s.b; steps.push({i, j, ...s});
  }
  return steps.reverse();
}

/* Going back and reading some words again is normal in recitation. A run of unmatched words
   before mushaf word i is a repeat where it equals the words that follow, or the words just read.
   Any other word is extra, even when the same word occurs elsewhere in the ayah.
   Returns one boolean for each heard word of the run. */
const MAX_BACK = 40;        // longest repeat that is searched for, in words
function repeatedWords(forms, i, run) {
  const again = new Array(run.length).fill(false);
  // Reads mushaf words from k as long as the run matches them, starting at heard word t.
  const read = (k, t, lastWord, lastHeard) => {
    while (k < lastWord && t < lastHeard) {
      let used = 0;
      for (let b = 1, text = ''; b <= 5 && t + b <= lastHeard && !used; b++) { text += run[t + b - 1]; if (forms[k].some(u => wrongLetters(u, text) === 0)) used = b; }
      if (!used) break;
      k++; t += used;
    }
    return [k, t];
  };
  const stepBack = (start, end) => {
    for (let t = Math.max(start, end - MAX_BACK); t < end; t++) for (let k = Math.max(0, i - (end - t)); k < i; k++) {
      const [word, tok] = read(k, t, i, end);
      if (word === i && tok === end) return t;
    }
    return end;
  };
  let start = 0, end = run.length, left;
  do {
    left = end - start;
    start = read(i, start, forms.length, end)[1];
    end = stepBack(start, end);
  } while (end > start && end - start < left);
  return again.map((_, t) => t < start || t >= end);
}

/* ---------- 7. Judging one rule from a measured value ---------- */
const spell = ([a, b]) => a === 2 && b === 5 ? '٢ أو ٤ أو ٥ حركات' : a === b ? (a === 2 ? 'حركتان' : `${digits(a)} حركات`) : `من ${digits(a)} إلى ${digits(b)} حركات`;
const NOT_MEASURED = {
  madd: 'لا يمكن الحكم: طول المد لا يظهر في النص المكتوب، ويحتاج قياسًا من الصوت.',
  ghunna: 'لا يمكن الحكم: الغنة لا تظهر في النص المكتوب، وتحتاج قياسًا من الصوت.',
  idgham: 'لا يمكن الحكم: الإدغام لا يظهر في النص المكتوب، ويحتاج قياسًا من الصوت.'
};
function validValue(kind, v) {
  if (typeof v === 'number') return kind !== 'idgham' && Number.isFinite(v) && v >= 0;
  if (kind === 'madd') return false;
  return typeof v === 'boolean' || (kind === 'idgham' && (v === 'with_ghunna' || v === 'without_ghunna'));
}
function judge(check, v, tol) {
  const bad = (error, text) => ({verdict: 'violation', error, reason: `${check.reason} ${text}`});
  const ok = {verdict: 'ok', error: null, reason: check.reason};
  if (check.kind === 'madd') {
    const [min, max] = check.range;
    if (v < min - tol) return bad('madd_short', `المد قصير: المطلوب ${spell(check.range)}، والمقيس ${digits(v)}.`);
    if (v > max + tol) return bad('madd_long', `المد زائد: المطلوب ${spell(check.range)}، والمقيس ${digits(v)}.`);
    return ok;
  }
  if (check.kind === 'ghunna') {
    if (v === false || v === 0) return bad('missing_ghunna', 'الغنة لم تُسمع.');
    if (typeof v === 'number' && v < 2 - tol) return bad('missing_ghunna', `الغنة ناقصة: المطلوب حركتان، والمقيس ${digits(v)}.`);
    return ok;
  }
  const r = RULES[check.rule];
  if (!r.merge) return v ? bad('wrong_idgham', 'أُدغم الحرف وحقه الإظهار.') : ok;
  if (!v) return bad('wrong_idgham', 'لم يُدغم الحرف وحقه الإدغام.');
  if (r.nasal && v === 'without_ghunna') return bad('wrong_idgham', 'أُدغم بلا غنة، والواجب بقاء الغنة.');
  if (check.rule === 'idgham_no_ghunna' && v === 'with_ghunna') return bad('wrong_idgham', 'أُدغم بغنة، ولا غنة مع اللام والراء.');
  return ok;
}

/* ---------- 8. Verification ---------- */
const BASMALA = ['بسم', 'الله', 'الرحمن', 'الرحيم'], ISTIADHA = ['اعوذ', 'بالله', 'من', 'الشيطان', 'الرجيم'];
const startsWith = (list, head) => head.every((x, i) => list[i] === x);

export function verify(ayah, transcript, opts = {}) {
  const measured = opts.measured || {}, tol = opts.tolerance === undefined ? 0.5 : opts.tolerance;
  const {heard: tokens, ignored} = tokenizeHeard(transcript), problems = [];
  let heard = tokens;

  // Isti'adha and basmala before the ayah are good manners, not extra words.
  const ayahKeys = tokenizeAyah(ayah).map(w => plain(w.text));
  const drop = head => { const k = heard.map(plain); if (startsWith(k, head) && !startsWith(ayahKeys, head)) heard = heard.slice(head.length); };
  drop(ISTIADHA); drop(BASMALA);
  // The app's text joins the basmala to ayah 1 of a surah. Leaving it out is not a mistake.
  const skipped = ayahKeys.length > 4 && startsWith(ayahKeys, BASMALA) && heard.length > 0 && heard.slice(0, 4).filter(x => BASMALA.includes(plain(x))).length < 2 ? 4 : 0;

  const words = analyse(ayah, opts.stops, skipped ? [skipped] : []);
  if (!words.length) problems.push('نص الآية فارغ.');
  if (!heard.length) problems.push('لا يوجد كلام مسموع.');
  if (words.some(w => !w.judged)) problems.push('بعض كلمات الآية بلا تشكيل كافٍ، فلا تُستخرج أحكامها: ' + words.filter(w => !w.judged).map(w => w.text).join('، '));

  const out = words.map(w => ({n: w.n, text: w.text, heard: null, status: w.n <= skipped ? 'skipped' : 'missing', accuracy: w.n <= skipped ? null : 0, letters: [], rules: []}));
  const extraWords = [], brokenAfter = new Set();
  const asked = words.slice(skipped), forms = asked.map(spellings), letters = heard.map(heardLetters);
  const steps = alignWords(asked, forms, letters);
  for (let s = 0; s < steps.length; s++) {
    const {i, j, a, b, units, text} = steps[s], first = i + skipped;
    if (!a) {
      let last = s;
      while (steps[last + 1] && !steps[last + 1].a) last++;
      repeatedWords(forms, i, letters.slice(j, j + last - s + 1)).forEach((repeated, k) => {
        const word = heard[j + k];
        extraWords.push({text: word, after: first, repeated, reason: repeated ? `«${word}» مكررة.` : `«${word}» كلمة زائدة ليست في هذا الموضع.`});
        if (!repeated) brokenAfter.add(first);
      });
      s = last;
      continue;
    }
    if (!b) continue;
    const errors = letterErrors(units, text), needed = units.filter(u => !u.opt);
    for (let k = first; k < first + a; k++) {
      const o = out[k], mine = errors.filter(e => e.w === o.n);
      const size = Math.max(a === 1 ? Math.max(needed.length, text.length) : needed.filter(u => u.w === o.n).length, 1);
      o.heard = heard.slice(j, j + b).join(' ');
      o.letters = mine.map(({w, ...e}) => e);
      o.status = mine.length ? 'wrong' : 'correct';
      o.accuracy = Math.max(0, Math.floor(100 * (1 - mine.length / size)));
    }
  }

  const known = new Set();
  words.forEach((w, k) => {
    const o = out[k], after = out[k + 1];
    const broken = brokenAfter.has(w.n) || (after && after.status !== 'correct');
    const merges = {};                                       // how each idgham was read; its ghunna follows from that
    o.rules = w.checks.map(({cross, ...c}) => {
      known.add(c.id);
      let v = Object.hasOwn(measured, c.id) ? measured[c.id] ?? null : null;
      const cannot = reason => ({...c, value: v, verdict: 'cannot_judge', error: null, reason});
      if (o.status === 'missing' || o.status === 'skipped') return cannot('لا يمكن الحكم: الكلمة لم تُقرأ.');
      if (cross && broken) return cannot('لا يمكن الحكم: الحكم مرتبط بالكلمة التالية، ولم تُقرأ كما هي.');
      if (v !== null && !validValue(c.kind, v)) { problems.push(`قيمة القياس ${c.id} غير صالحة.`); return cannot('لا يمكن الحكم: قيمة القياس غير صالحة.'); }
      const merge = c.kind === 'ghunna' ? merges[c.rule] : undefined;
      if (v === null && merge === 'with_ghunna') v = true;
      if (v === null) return cannot(merge === false || merge === 'without_ghunna' ? 'لا يمكن الحكم: الإدغام نفسه خطأ، والغنة تابعة له.' : NOT_MEASURED[c.kind]);
      if (c.kind === 'idgham') merges[c.rule] = v;
      return {...c, value: v, ...judge(c, v, tol)};
    });
  });
  Object.keys(measured).filter(id => !known.has(id)).forEach(id => problems.push(`لا يوجد في الآية حكم رقمه ${id}.`));

  const rules = out.flatMap(o => o.rules), count = (list, f) => list.filter(f).length;
  const repeated = count(extraWords, e => e.repeated), notJudged = count(rules, r => r.verdict === 'cannot_judge');
  const scored = out.filter(o => o.status !== 'skipped'), total = scored.length + extraWords.length - repeated;
  return {
    accuracy: scored.length ? Math.floor(scored.reduce((sum, o) => sum + o.accuracy, 0) / total) : 0,
    words: out,
    missingWords: out.filter(o => o.status === 'missing').map(o => ({n: o.n, text: o.text, reason: `«${o.text}» لم تُقرأ.`})),
    extraWords,
    violations: rules.filter(r => r.verdict === 'violation'),
    counts: {
      words: out.length, correct: count(out, o => o.status === 'correct'), wrong: count(out, o => o.status === 'wrong'),
      missing: count(out, o => o.status === 'missing'), skipped, extra: extraWords.length - repeated, repeated,
      rulesOk: count(rules, r => r.verdict === 'ok'), rulesViolated: count(rules, r => r.verdict === 'violation'), rulesNotJudged: notJudged
    },
    ignored, problems,
    notice: notJudged ? 'النسبة للكلمات والحروف فقط. الأحكام التي بلا قياس صوتي لم يُحكم عليها بصواب ولا خطأ.' : null
  };
}

/* ---------- 9. Following a live recitation ----------
   follow() reads everything heard since the microphone opened and finds where the reciter is.
   It never looks at one word alone: a recogniser cuts words in two, joins them, drops short ones
   and rewrites its text, and a reciter goes back to correct himself. So a word is only called a
   mistake when the words after it show that the reading went on without it.

   words   [{raw, ayah, nInSurah}] the words asked for, in order
   start   index of the first word expected when the microphone opened
   heard   [{t: text, fin: true if the recogniser will not change it any more}]
   Returns {
     next     index of the word expected next
     read     {index: {status: 'ok' | 'near', heard, tok}}
                 near: accepted, but heard with a letter that recognisers often change
     issues   [{type, i, to, said, sure, tok, letters, ayah, reason}] in reading order
                 type: 'skipped' (words i..to) | 'wrong' | 'extra' (said before word i) | 'swapped' (i and i+1)
                 sure: false = the recogniser may be at fault, so ask for a repeat, do not call it a mistake
     tail     text heard after the last word that fitted, or ''
   } */
const FORMS = new Map(), SCORES = new Map();
function formsOf(raw) {
  let f = FORMS.get(raw);
  if (!f) {
    const w = analyse(raw)[0];
    f = {lists: w ? spellings(w) : [], opener: !!(w && w.opener)};
    f.size = f.lists.length ? f.lists[0].filter(u => !u.opt).length : 0;
    FORMS.set(raw, f);
  }
  return f;
}
// Share of wrong letters: 0 = the same word, 1 = nothing in common.
function score(raw, text) {
  const key = raw + '|' + text;
  let s = SCORES.get(key);
  if (s === undefined) {
    s = 1;
    for (const units of formsOf(raw).lists) {
      const size = Math.max(units.filter(u => !u.opt).length, text.length, 1);
      s = Math.min(s, wrongLetters(units, text) / size);
    }
    if (SCORES.size > 60000) SCORES.clear();
    SCORES.set(key, s);
  }
  return s;
}
// Letters a recogniser cannot be trusted to tell apart in recitation: the emphatic pairs, letters
// with one place of articulation, and long vowels, whose length it does not write reliably.
const ALIKE = ['سصثز', 'تطد', 'ذزظضد', 'قكغ', 'هحة', 'اأإآءؤئعى', 'ايىئ', 'اوؤ', 'نم'];
const alike = (a, b) => ALIKE.some(g => g.includes(a) && g.includes(b));
const WEAK = 'اوىيأإآءؤئةهن';
// Recognisers write numbers as digits (30 for ثلاثون).
const NUMBERS = {1:'واحد|احد', 2:'اثن|مثني', 3:'ثلث|ثلاث', 4:'اربع', 5:'خمس', 6:'ست', 7:'سبع', 8:'ثمن|ثماني', 9:'تسع', 10:'عشر', 20:'عشر', 30:'ثلث|ثلاث', 40:'اربع', 50:'خمس', 60:'ست', 70:'سبع', 80:'ثمن|ثمان', 90:'تسع', 100:'ما?[يء]ه', 1000:'ال?ف'};
const numeral = t => {
  const n = +t.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  const one = k => ({t: String(k), l: '#' + k, num: new RegExp('^[وفبل]*(ال)?(' + NUMBERS[k] + ')')});
  if (NUMBERS[n]) return [one(n)];
  return n > 10 && n < 100 ? [one(n % 10), one(n - n % 10)] : [];
};
const fits = (raw, x) => x.num ? (x.num.test(plain(raw).replace(/ى/g, 'ي')) ? 0 : 1) : score(raw, x.l);
function nearWord(raw, text) {
  if (score(raw, text) > 0.34) return false;
  return formsOf(raw).lists.some(units => {
    const errors = letterErrors(units, text);
    // The first letter carries meaning (يعلمون / تعلمون, وقال / فقال), so it is never waved through as weak.
    const first = units.find(u => !u.opt);
    // One letter lost or added inside or at the end of a longer word: the recogniser, far more often than the reciter.
    if (errors.length === 1 && errors[0].type !== 'changed' && units.length >= 5 && score(raw, text) <= 0.25 && text[0] && first && first.ok.includes(text[0])) return true;
    return errors.length === 1 && errors.every(e => e.type === 'changed' ? alike(e.expected, e.heard)
      : e.type === 'missing' ? WEAK.includes(e.expected) && !(first && first.c === e.expected && 'وف'.includes(e.expected)) : WEAK.includes(e.heard));
  });
}
const lettersOf = (raw, text) => {
  let best = null;
  for (const units of formsOf(raw).lists) { const e = letterErrors(units, text); if (!best || e.length < best.length) best = e; }
  return (best || []).map(({w, ...e}) => e);
};

const F = {EXTRA: 1, NOISE: 0.7, SKIP: 0.75, SKIP_MORE: 0.3, BACK: 0.75, BACK_MORE: 0.015, WRONG: 1.55, JOINED: 0.06, FIT: 0.4, WINDOW_BACK: 40, WINDOW_ON: 45};

export function follow(words, start, heard, opts = {}) {
  let toks = [];
  for (const h of heard) {
    let gap = !!h.gap;
    for (const t of clean(h.t).replace(/[^\p{L}\p{M}\p{N}\u0640\u06E5\u06E6]+/gu, ' ').split(' ')) {
      const list = /^[\d٠-٩]+$/.test(t) ? numeral(t) : t && plain(t) ? [{t, l: heardLetters(t)}] : [];
      for (const x of list) { toks.push({...x, fin: h.fin !== false, alts: h.alts, gap}); gap = false; }
    }
  }
  // The isti'adha at the start of a session, and the basmala before the first word of a surah, are not asked for.
  const keys = toks.map(x => plain(x.t));
  const asked = i => plain(words[i] ? words[i].raw : '');
  let from = 0;
  if (startsWith(keys, ISTIADHA) && asked(start) !== ISTIADHA[0]) from = ISTIADHA.length;
  else if (keys.length < ISTIADHA.length && keys.length && keys.every((k, i) => k === ISTIADHA[i]) && asked(start) !== ISTIADHA[0]) return {next: start, read: {}, issues: [], tail: ''};
  toks = toks.slice(from);
  for (let i = 0; i + 3 < toks.length; i++) {
    if (!BASMALA.every((b, k) => plain(toks[i + k].t) === b)) continue;
    const inPage = words.some((w, k) => k >= start - 4 && BASMALA.every((b, q) => asked(k + q) === b));
    if (!inPage) toks.splice(i, 4);
  }
  if (!words.some((w, k) => k >= start && k < start + 2 && asked(k) === BASMALA[0]) && toks.length < 4 && toks.length && toks.every((x, i) => plain(x.t) === BASMALA[i])) return {next: start, read: {}, issues: [], tail: ''};
  const T = toks.length, lo = Math.max(0, start - F.WINDOW_BACK), hi = Math.min(words.length, start + T + F.WINDOW_ON), W = hi - lo;
  if (!T || W < 1) return {next: start, read: {}, issues: [], tail: ''};

  const cost = Array.from({length: T + 1}, () => new Float64Array(W + 1).fill(Infinity)), from_ = cost.map(() => new Array(W + 1));
  cost[0][start - lo] = 0;
  const put = (j, p, c, step) => { if (c < cost[j][p] - 1e-9) { cost[j][p] = c; from_[j][p] = step; } };
  for (let j = 0; j <= T; j++) {
    // Jumps, from the positions reached by hearing only (jumps are never chained).
    if (j < T) {
      const base = Float64Array.from(cost[j]);
      for (let p = 0, best = Infinity, at = -1; p <= W; p++) {
        if (at >= 0) put(j, p, best + F.SKIP + F.SKIP_MORE * p, {k: 'skip', j, p: at});
        if (base[p] - F.SKIP_MORE * p < best) { best = base[p] - F.SKIP_MORE * p; at = p; }
      }
      for (let p = W, best = Infinity, at = -1; p >= 0; p--) {
        if (at >= 0) put(j, p, best + F.BACK - F.BACK_MORE * p, {k: 'back', j, p: at});
        if (base[p] + F.BACK_MORE * p < best) { best = base[p] + F.BACK_MORE * p; at = p; }
      }
      const x = toks[j], live = !x.fin && j === T - 1;
      for (let p = 0; p <= W; p++) {
        const c = cost[j][p]; if (c === Infinity) continue;
        put(j + 1, p, c + (x.l.length <= 2 ? F.NOISE : F.EXTRA), {k: 'extra', j, p});
        if (p === W) continue;
        const raw = words[lo + p].raw;
        let s = fits(raw, x);
        // The last word of unfinished text is often half a word.
        if (live && s > 0 && !x.num && x.l.length >= 1 && formsOf(raw).lists.some(u => { const need = u.filter(q => !q.opt); return need.length > x.l.length && [...x.l].every((ch, q) => need[q].ok.includes(ch)); })) s = 0.05;
        put(j + 1, p + 1, c + F.WRONG * s, {k: 'word', j, p, n: 1, a: 1, s});
        const size = formsOf(raw).size, most = formsOf(raw).opener ? 5 : 3;
        for (let n = 2, text = x.l; !x.num && n <= most && j + n <= T; n++) {          // one word heard in pieces
          text += toks[j + n - 1].l;
          if (text.length > size + 3 && !formsOf(raw).opener) break;
          const q = score(raw, text), alone = Math.min(...toks.slice(j, j + n).map(z => score(raw, z.l)));
          if (q <= 0.25 && alone > 0.12 && q < alone) put(j + n, p + 1, c + F.WRONG * q + F.JOINED, {k: 'word', j, p, n, a: 1, s: q});
        }
        if (p + 1 < W && !x.num && x.l.length >= 4) {                                  // two words heard as one
          const A = formsOf(raw).lists[0], B = formsOf(words[lo + p + 1].raw).lists[0];
          if (A && B && A.length && B.length) {
            const tail = A[A.length - 1], units = [...(tail.c === 'ن' && 'ينمولر'.includes(B[0].c) ? [...A.slice(0, -1), {...tail, opt: true}] : A), ...B];
            const need = units.filter(u => !u.opt).length;
            if (Math.abs(need - x.l.length) <= 2) { const q = wrongLetters(units, x.l) / Math.max(need, x.l.length); if (q <= 0.2) put(j + 1, p + 2, c + F.WRONG * q + F.JOINED, {k: 'word', j, p, n: 1, a: 2, s: q}); }
          }
        }
      }
    }
  }
  let end = 0;
  for (let p = 1; p <= W; p++) if (cost[T][p] < cost[T][end] - 1e-9) end = p;
  const path = [];
  for (let j = T, p = end; from_[j][p];) { const s = from_[j][p]; path.push(s); j = s.j; p = s.p; }
  path.reverse();

  // What became of each word: the last reading counts, so a corrected word is not a mistake.
  const read = {}, state = {}, extras = [];
  let furthest = start, tailFrom = T;
  path.forEach((s, x) => {
    if (s.k === 'skip') {
      const to = path[x + 1] ? path[x + 1].p : end;
      // Going forward again after a repeat is not skipping: only words that were never reached count.
      for (let p = Math.max(s.p, furthest - lo); p < to; p++) state[lo + p] = {k: 'skipped', j: s.j};
    } else if (s.k === 'extra') {
      // A word said by mistake and taken back at once (the reciter returns and goes on) was corrected.
      const nx = path.slice(x + 1).find(q => q.k !== 'extra');
      if (!nx || nx.k !== 'back') extras.push({j: s.j, p: lo + s.p, text: toks[s.j].t, l: toks[s.j].l});
    } else if (s.k === 'word') {
      const text = toks.slice(s.j, s.j + s.n).map(q => q.t).join(s.n > 1 ? '' : ' '), l = toks.slice(s.j, s.j + s.n).map(q => q.l).join('');
      for (let a = 0; a < s.a; a++) {
        const i = lo + s.p + a, raw = words[i].raw;
        const k = s.s === 0 || s.a > 1 || (s.s <= 0.06) ? 'ok' : nearWord(raw, l) ? 'near' : 'wrong';
        const was = state[i], again = !!was && was.k === 'wrong' && k === 'wrong' && score(was.t, l) <= 0.34;
        state[i] = {k, again, t: text, j: s.j, end: s.j + s.n, text, l, s: s.s, letters: k === 'ok' ? [] : lettersOf(raw, l)};
        furthest = Math.max(furthest, i + 1);
      }
    }
  });
  const good = i => state[i] && (state[i].k === 'ok' || state[i].k === 'near');
  const last = lo + end;
  // How well the reading went on after token j: words that fitted, long ones counting fully.
  const support = (j, dir = 1) => {
    let n = 0;
    const list = dir > 0 ? path.filter(s => s.j >= j) : path.filter(s => s.j < j).reverse();
    let begun = false;
    for (const s of list) {
      if (!begun && s.k !== 'word') continue;                              // the jump or the odd word itself
      begun = true;
      if (s.k !== 'word' || s.s > 0.25) break;
      n += toks[s.j].l.length >= 3 ? 1 : 0.5;
      if (n >= 4) break;
    }
    return n;
  };
  const sureEnough = j => { if (opts.ended) return true; const n = support(j); return n >= (toks[Math.min(T - 1, j + 2)] && toks[Math.min(T - 1, j + 2)].fin ? 2 : 3); };
  // Another guess of the recogniser for the same piece had the right word: no reason to doubt the reciter.
  const guessed = (i, j) => (toks[Math.min(j, T - 1)].alts || []).some(a => a.split(' ').some(t => t && score(words[i].raw, heardLetters(t)) === 0));

  // Text that was recognised between two words that did not fit it: a piece came back empty, so words were lost, not left out.
  const lost = j => [j, j + 1].some(q => toks[q] && toks[q].gap);
  const onPage = l => l.length >= 4 && words.slice(lo, hi).some(w => score(w.raw, l) === 0);
  const issues = [];
  const add = o => issues.push(Object.assign({to: o.i, said: '', letters: [], ayah: words[o.i] ? words[o.i].nInSurah : null}, o));
  for (let i = lo; i < Math.max(last, furthest); i++) {
    const s = state[i];
    if (good(i)) { read[i] = {status: s.k, heard: s.text, tok: s.j}; continue; }
    if (!s) continue;
    if (s.k === 'wrong' && guessed(i, s.j)) { read[i] = {status: 'near', heard: s.text, tok: s.j}; continue; }
    if (s.k === 'skipped') {
      let to = i; while (to + 1 < furthest && state[to + 1] && state[to + 1].k === 'skipped') to++;
      const past = to, fresh = q => q === 0 || words[q].ayah !== words[q - 1].ayah, same = (a, b) => words[a] && words[b] && plain(words[a].raw) === plain(words[b].raw);
      // Where the text repeats itself (ليلة القدر … ليلة القدر) the gap can be put in several places: take the one that starts an ayah.
      let from = i, till = to;
      for (let q = 1; !fresh(from) && q <= 8 && same(i + q - 1, to + q); q++) if (fresh(i + q)) { from = i + q; till = to + q; }
      for (let q = 1; !fresh(from) && q <= 8 && i - q >= 0 && same(i - q, to - q + 1); q++) if (fresh(i - q)) { from = i - q; till = to - q; }
      const size = words.slice(i, to + 1).reduce((n, w) => n + formsOf(w.raw).size, 0);
      if (sureEnough(s.j)) add({type: 'skipped', i: from, to: till, tok: s.j, sure: to > i && size >= 6 && !lost(s.j) && support(s.j) >= 2 && support(s.j, -1) >= 1});
      i = past; continue;
    }
    if (state[i + 1] && state[i + 1].k === 'wrong' && i + 1 < last && score(words[i].raw, state[i + 1].l) <= 0.2 && score(words[i + 1].raw, s.l) <= 0.2) {
      if (sureEnough(state[i + 1].end)) add({type: 'swapped', i, to: i + 1, said: s.text + ' ' + state[i + 1].text, tok: s.j, sure: true});
      i++; continue;
    }
    if (sureEnough(s.end)) {
      const run = state[i + 1] && state[i + 1].k === 'wrong' || state[i - 1] && state[i - 1].k === 'wrong';
      add({type: 'wrong', i, said: s.text, tok: s.j, letters: s.letters, share: s.s, run: !!run,
        // Clearly another word of these ayahs, with good reading on both sides.
        sure: s.again || (!run && s.s >= 0.5 && onPage(s.l) && support(s.end) >= 2 && support(s.j, -1) >= 2)});
    }
  }
  for (let q = 0; q < extras.length; q++) {
    let r = q; while (extras[r + 1] && extras[r + 1].j === extras[r].j + 1 && extras[r + 1].p === extras[q].p) r++;
    const text = extras.slice(q, r + 1).map(e => e.text).join(' ');
    if (extras[q].p >= start && sureEnough(extras[r].j + 1)) add({type: 'extra', i: extras[q].p, said: text, tok: extras[q].j, n: r - q + 1, sure: false});
    q = r;
  }
  // One word left out where another was said is one mistake: a word in place of a word.
  for (const e of issues.filter(x => x.type === 'extra')) {
    const s = issues.find(x => x.type === 'skipped' && x.to === x.i && (x.i === e.i || x.i === e.i - 1));
    if (!s) continue;
    Object.assign(s, {type: 'wrong', sure: e.sure, said: e.said, tok: Math.min(s.tok, e.tok), letters: lettersOf(words[s.i].raw, heardLetters(e.said.replace(/ /g, ''))), share: 1});
    issues.splice(issues.indexOf(e), 1);
  }
  issues.sort((a, b) => a.i - b.i);
  const lastFit = path.filter(s => s.k === 'word' && s.s <= 0.34).pop();
  tailFrom = lastFit ? lastFit.j + lastFit.n : 0;
  let next = start;
  if (lastFit) next = lo + lastFit.p + lastFit.a;
  return {next, read, issues, tail: toks.slice(tailFrom).map(x => x.t).join(' '), tailFin: tailFrom < T && toks.slice(tailFrom).every(x => x.fin)};
}

/* Remembers what the recogniser showed and then dropped. A piece can be shown word by word and then
   end empty, or start again from later words. The first is read from memory, the second is marked
   (gap), so that words lost by the recogniser are not taken for words left out by the reciter.
   Make one for each time the microphone opens; call it with every list of results. */
export function pieceMemory() {
  let shown = '', at = -1;
  const kept = {}, gaps = {};
  const head = s => (heardLetters(clean(s).trim().split(/\s+/)[0] || '')).slice(0, 2);
  return results => {
    let k = results.findIndex(r => !r.fin); if (k < 0) k = results.length;
    const now = results.slice(k).map(r => r.t || '').join('');
    if (at >= 0 && k > at && shown.trim() && !results.slice(at, k).some(r => String(r.t || '').trim())) kept[at] = shown;
    else if (at === k && shown.trim() && now.trim() && head(shown).length > 1 && head(now).length > 1 && head(shown) !== head(now)) gaps[k] = true;
    if (k !== at || now.trim()) shown = now;
    at = k;
    return results.map((r, i) => ({...r, t: String(r.t || '').trim() ? r.t : kept[i] || '', gap: !!gaps[i]}));
  };
}

/* The recogniser gives its text in pieces and may cut in the middle of a word. Chrome starts a piece
   with a space when a new word begins; Android repeats the whole text in every piece.
   results: [{t, fin}] in order. Returns the same list, ready for follow(). */
export function joinPieces(results) {
  const list = [], out = [];
  let gap = false;
  for (const r of results) if (r && String(r.t || '').trim()) { list.push({...r, gap: !!r.gap || (gap && list.length > 0)}); gap = false; } else if (r && r.fin) gap = true;
  const spaced = list.some((r, i) => i > 0 && /^\s/.test(r.t));
  for (const r of list) {
    const last = out[out.length - 1], t = String(r.t), bare = plain(t);
    if (last) {
      const before = plain(last.t);
      if (before && bare.startsWith(before) && (bare.length > before.length || !spaced) && !/^\s/.test(t)) { out[out.length - 1] = {...r, t, gap: last.gap}; continue; }
      if (spaced && !/^\s/.test(t) && !/\s$/.test(last.t)) {                 // the piece goes on with the same word
        const cut = t.search(/\s|$/);
        last.t += t.slice(0, cut);
        if (!r.fin) last.fin = false;
        if (t.slice(cut).trim()) out.push({...r, t: t.slice(cut), gap: false});
        continue;
      }
    }
    out.push({...r, t});
  }
  return out;
}
