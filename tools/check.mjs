// questions.js와 bank.js의 모든 문제를 검사합니다. 쓰는 법: node tools/check.mjs
import fs from 'node:fs';
import vm from 'node:vm';
const root = new URL('../', import.meta.url), ctx = { window: {} }, bad = [], ids = new Set(), seen = new Set(), count = {};
for (const f of ['questions.js', 'bank.js']) vm.runInNewContext(fs.readFileSync(new URL(f, root), 'utf8'), ctx);
const worldKeys = new Set(Object.keys(JSON.parse(fs.readFileSync(new URL('world.js', root), 'utf8').match(/^window\.WORLD=(.*);$/m)[1]).box));
const { CATS, QUESTIONS } = ctx.window;
for (const [id, cat, q, a, w, e, pic] of QUESTIONS) {
  const no = m => bad.push(`${id} ${m}: ${q}`), key = [q, a, pic].join('|');
  if (ids.has(id)) no('번호가 겹침');
  if (seen.has(key)) no('같은 문제');
  if (!CATS[cat]) no('없는 분야');
  if (!Array.isArray(w) || w.length !== 3 || new Set([a, ...w]).size !== 4) no('보기가 잘못됨');
  if (![q, a, ...w, e].every(s => typeof s === 'string' && s.trim() === s && s && !/[<>\n]/.test(s))) no('빈칸이나 금지된 글자');
  const [t, v] = (pic || '').split(':');
  if (t === 'flag' && !fs.existsSync(new URL(`flags/${v}.svg`, root))) no('국기 그림 없음');
  if (t === 'world' && !worldKeys.has(v)) no('세계 지도 위치 없음');
  ids.add(id); seen.add(key); count[cat] = (count[cat] || 0) + 1;
}
console.log(`모두 ${QUESTIONS.length}문제`, Object.entries(count).map(([c, n]) => `${CATS[c]} ${n}`).join(', '));
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log('검사 통과');
