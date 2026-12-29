// node tools/tashmi-measure.mjs: how follow() judges 96 recitations.
// Public reciters' audio, cut and joined into correct and wrong recitations, was heard by Chrome's
// own recogniser (ar-SA). tashmi-recordings.json keeps only the text it returned.
//   ok, repeat, fixed = no mistake to report (fixed: a wrong word, then going back)
//   skip, skipayah, sub, add = one mistake, at mistake.i
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { follow, joinPieces } from '../src/tashmi-verify.js';
const list = JSON.parse(fs.readFileSync(new URL('./tashmi-recordings.json', import.meta.url), 'utf8'));

export function measure() {
  const n = { right: 0, wordsOnRight: 0, falseStops: 0, notesOnRight: 0, wrong: 0, stoppedAtIt: 0, namedRight: 0, notedAtIt: 0, missed: 0, stopElsewhere: 0 };
  for (const x of list) {
    const words = x.words.map(([raw, ayah]) => ({ raw, ayah, nInSurah: ayah }));
    const { issues } = follow(words, 0, joinPieces(x.heard.map(([t, gap, ...alts]) => ({ t, fin: true, gap: !!gap, alts }))));
    const stop = issues.find(i => i.sure), m = x.mistake;
    const at = i => i.i <= m.i && m.i <= Math.max(i.to, i.type === 'extra' ? i.i + 1 : 0);
    if (!m) { n.right++; n.wordsOnRight += words.length; if (stop) n.falseStops++; n.notesOnRight += issues.length; continue; }
    n.wrong++;
    if (stop && !at(stop)) n.stopElsewhere++;
    if (stop && at(stop)) { n.stoppedAtIt++; if (stop.type === m.type) n.namedRight++; }
    else if (issues.some(at)) n.notedAtIt++;
    else n.missed++;
  }
  return n;
}
if (process.argv[1] && process.argv[1].endsWith('tashmi-measure.mjs')) console.log(measure());
