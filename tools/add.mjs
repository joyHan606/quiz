// 새 문제를 검사해서 questions.js 끝에 붙이고, index.html의 ?v= 숫자를 올립니다.
// 쓰는 법: node tools/add.mjs 새문제.json [--write]   (--write가 없으면 검사만 합니다)
// 새문제.json: [{"cat":"news","q":"문제","a":"정답","w":["오답","오답","오답"],"e":"해설","src":["https://출처"]}]
import fs from 'node:fs';
import vm from 'node:vm';
const root = new URL('../', import.meta.url), file = n => new URL(n, root);
const [input, flag] = process.argv.slice(2);
const code = fs.readFileSync(file('questions.js'), 'utf8'), ctx = { window: {} };
vm.runInNewContext(code, ctx);
vm.runInNewContext(fs.readFileSync(file('bank.js'), 'utf8'), ctx); // 번호 20001부터의 상식 문제 은행. 중복 검사에만 씁니다
const { CATS, QUESTIONS } = ctx.window, list = JSON.parse(fs.readFileSync(input, 'utf8')), errors = [];
const norm = s => s.replace(/[\s'"‘’“”《》「」『』?,.·()]/g, ''), seen = new Set(QUESTIONS.map(q => norm(q[2])));
let id = Math.max(1000, ...QUESTIONS.map(q => q[0]).filter(n => n < 20000));
const today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10), rows = [];
if (!list.length || list.length > 200) errors.push('한 번에 1~200문제만 넣을 수 있습니다.');
for (const [i, x] of list.entries()) {
  const bad = m => errors.push(`${i + 1}번째 문제: ${m}`), text = (v, n) => typeof v === 'string' && v.trim() === v && v.length > 0 && v.length <= n && !/[<>\n\\]/.test(v);
  if (!CATS[x.cat]) bad('없는 분야입니다.');
  if (!text(x.q, 60)) bad('문제는 60자까지, 줄바꿈과 꺾쇠 없이 적습니다.');
  if (!Array.isArray(x.w) || x.w.length !== 3) { bad('오답은 3개여야 합니다.'); continue; }
  if (![x.a, ...x.w].every(v => text(v, 22))) bad('보기는 22자까지입니다.');
  if (new Set([x.a, ...x.w].map(v => norm(String(v)))).size !== 4) bad('보기가 겹칩니다.');
  if (!text(x.e, 110)) bad('해설은 110자까지입니다.');
  if (!Array.isArray(x.src) || !x.src.length || !x.src.every(u => /^https:\/\/\S+$/.test(u))) bad('출처 주소가 필요합니다.');
  if (seen.has(norm(String(x.q)))) bad('이미 있는 문제입니다.');
  if (String(x.q).includes(x.a)) bad('문제에 정답이 들어 있습니다.');
  const same = QUESTIONS.filter(q => q[1] === x.cat && q[3] === x.a);
  if (same.length) console.log(`확인하세요. ${i + 1}번째 문제와 정답이 같은 문제: ${same.map(q => q[2]).join(' / ')}`);
  seen.add(norm(String(x.q)));
  rows.push([++id, x.cat, x.q, x.a, x.w, x.e]);
}
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
const end = code.indexOf('\n];', code.indexOf('window.QUESTIONS=')), next = code.slice(0, end).trimEnd().replace(/,$/, '') + ',\n' + rows.map(r => JSON.stringify(r)).join(',\n') + code.slice(end);
const own = { window: {} }, before = { window: {} };
vm.runInNewContext(code, before);
vm.runInNewContext(next, own);
if (own.window.QUESTIONS.length !== before.window.QUESTIONS.length + rows.length) throw new Error('붙인 뒤 문제 수가 맞지 않습니다.');
if (flag === '--write') {
  fs.writeFileSync(file('questions.js'), next);
  const html = fs.readFileSync(file('index.html'), 'utf8'), v = Math.max(...[...html.matchAll(/\?v=(\d+)/g)].map(m => +m[1])) + 1;
  fs.writeFileSync(file('index.html'), html.replace(/\?v=\d+/g, `?v=${v}`));
  fs.appendFileSync(file('tools/sources.md'), `\n## ${today}\n\n` + rows.map((r, i) => `- ${r[0]} ${r[2]} → ${r[3]}: ${list[i].src.join(' , ')}`).join('\n') + '\n');
  console.log(`${rows.length}문제를 넣었습니다. 모두 ${QUESTIONS.length + rows.length}문제, 파일 버전 ${v}`);
} else console.log(`검사 통과: ${rows.length}문제`);
