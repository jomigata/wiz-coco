/**
 * 99문항별 Likert A~E 라벨 제안 (적용 전 검토용)
 * node scripts/propose-ego-ok-likert-labels.mjs
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const bank = JSON.parse(
  fs.readFileSync(path.join(root, 'docs/internal-materials/ego-ok/items-99.json'), 'utf8'),
);

/** @type {Record<string, { letter: string; lines: [string, string] }[]>} */
const TEMPLATES = {
  action: [
    { letter: 'A', lines: ['거의 항상', '그렇게 한다'] },
    { letter: 'B', lines: ['자주', '그렇게 한다'] },
    { letter: 'C', lines: ['상황에 따라', '다르다'] },
    { letter: 'D', lines: ['가끔만', '그렇게 한다'] },
    { letter: 'E', lines: ['거의', '하지 않는다'] },
  ],
  pyeon: [
    { letter: 'A', lines: ['거의 항상', '그런 편이다'] },
    { letter: 'B', lines: ['대체로', '그런 편이다'] },
    { letter: 'C', lines: ['어느 정도', '그런 편이다'] },
    { letter: 'D', lines: ['별로', '그렇지 않다'] },
    { letter: 'E', lines: ['거의', '그렇지 않다'] },
  ],
  think: [
    { letter: 'A', lines: ['거의 항상', '그렇게 생각한다'] },
    { letter: 'B', lines: ['자주', '그렇게 생각한다'] },
    { letter: 'C', lines: ['어느 정도', '그렇게 생각한다'] },
    { letter: 'D', lines: ['가끔만', '그렇게 생각한다'] },
    { letter: 'E', lines: ['거의', '그렇지 않는다'] },
  ],
  feel_sometimes: [
    { letter: 'A', lines: ['매우 자주', '그렇게 느껴진다'] },
    { letter: 'B', lines: ['자주', '그렇게 느껴진다'] },
    { letter: 'C', lines: ['가끔', '그렇게 느껴진다'] },
    { letter: 'D', lines: ['드물게', '그렇게 느껴진다'] },
    { letter: 'E', lines: ['거의', '느껴지지 않는다'] },
  ],
  feel_often: [
    { letter: 'A', lines: ['매우 자주', '그렇게 느낀다'] },
    { letter: 'B', lines: ['자주', '그렇게 느낀다'] },
    { letter: 'C', lines: ['가끔', '그렇게 느낀다'] },
    { letter: 'D', lines: ['드물게', '그렇게 느낀다'] },
    { letter: 'E', lines: ['거의', '느끼지 않는다'] },
  ],
  feel_state: [
    { letter: 'A', lines: ['거의 항상', '그렇게 느낀다'] },
    { letter: 'B', lines: ['자주', '그렇게 느낀다'] },
    { letter: 'C', lines: ['가끔', '그렇게 느낀다'] },
    { letter: 'D', lines: ['드물게', '그렇게 느낀다'] },
    { letter: 'E', lines: ['거의', '느끼지 않는다'] },
  ],
  hear: [
    { letter: 'A', lines: ['매우 자주', '그렇게 듣는다'] },
    { letter: 'B', lines: ['자주', '그렇게 듣는다'] },
    { letter: 'C', lines: ['가끔', '그렇게 듣는다'] },
    { letter: 'D', lines: ['드물게', '그렇게 듣는다'] },
    { letter: 'E', lines: ['거의', '듣지 않는다'] },
  ],
  desire: [
    { letter: 'A', lines: ['거의 항상', '그렇게 느낀다'] },
    { letter: 'B', lines: ['자주', '그렇게 느낀다'] },
    { letter: 'C', lines: ['가끔', '그렇게 느낀다'] },
    { letter: 'D', lines: ['드물게', '그렇게 느낀다'] },
    { letter: 'E', lines: ['거의', '느끼지 않는다'] },
  ],
  effort: [
    { letter: 'A', lines: ['거의 항상', '그렇게 노력한다'] },
    { letter: 'B', lines: ['자주', '그렇게 노력한다'] },
    { letter: 'C', lines: ['어느 정도', '노력하는 편이다'] },
    { letter: 'D', lines: ['가끔만', '그렇게 노력한다'] },
    { letter: 'E', lines: ['거의', '하지 않는다'] },
  ],
  state_present: [
    { letter: 'A', lines: ['거의 항상', '그렇다'] },
    { letter: 'B', lines: ['대체로', '그렇다'] },
    { letter: 'C', lines: ['어느 정도', '그렇다'] },
    { letter: 'D', lines: ['별로', '그렇지 않다'] },
    { letter: 'E', lines: ['거의', '그렇지 않다'] },
  ],
  agree: [
    { letter: 'A', lines: ['거의 항상', '그렇다'] },
    { letter: 'B', lines: ['자주', '그런 편이다'] },
    { letter: 'C', lines: ['상황에 따라', '다르다'] },
    { letter: 'D', lines: ['가끔만', '그렇다'] },
    { letter: 'E', lines: ['거의', '그렇지 않다'] },
  ],
  validity_stmt: [
    { letter: 'A', lines: ['매우', '그렇다'] },
    { letter: 'B', lines: ['대체로', '그렇다'] },
    { letter: 'C', lines: ['보통', '그렇다'] },
    { letter: 'D', lines: ['별로', '그렇지 않다'] },
    { letter: 'E', lines: ['거의', '그렇지 않다'] },
  ],
  imc_meta: [
    { letter: 'A', lines: ['A', '거의 항상 그렇다'] },
    { letter: 'B', lines: ['B', '자주 그런 편이다'] },
    { letter: 'C', lines: ['C', '상황에 따라 다르다'] },
    { letter: 'D', lines: ['D', '가끔만 그렇다'] },
    { letter: 'E', lines: ['E', '거의 그렇지 않다'] },
  ],
};

function classify(item) {
  const t = item.text.replace(/\n/g, ' ').trim();
  const st = item.scaleType;

  if (st === 'validity_imc' && /선택해 주세요/.test(t)) return 'imc_meta';
  if (st.startsWith('validity')) return 'validity_stmt';
  if (/느낄 때가 많다/.test(t)) return 'feel_often';
  if (/느껴질 때도 있다/.test(t)) return 'feel_sometimes';
  if (/곤 한다/.test(t)) return 'action';
  if (/생각하는 편이다/.test(t)) return 'think';
  if (/생각한다\.?$/.test(t)) return 'think';
  if (/듣(는다|곤 한다)/.test(t)) return 'hear';
  if (/하고 싶어진다/.test(t)) return 'desire';
  if (/노력한다\.?$/.test(t)) return 'effort';
  if (/편이다\.?$/.test(t)) return 'pyeon';
  if (/느끼는 편이다/.test(t)) return 'pyeon';
  if (/느낀다\.?$/.test(t) || /느끼곤 한다/.test(t)) return 'feel_state';
  if (/접곤|들곤|나곤|부치곤|어울리곤/.test(t)) return 'action';
  if (/이어가고 있다|있다\.?$/.test(t) && !/편이다/.test(t)) return 'state_present';
  return 'agree';
}

/** @type {Record<number, string>} */
const MANUAL_TEMPLATE_BY_NO = {
  42: 'hear',
  50: 'pyeon',
  68: 'desire',
  75: 'pyeon',
  89: 'feel_state',
};

function labelsForItem(item) {
  const key = MANUAL_TEMPLATE_BY_NO[item.no] ?? classify(item);
  const tpl = TEMPLATES[key] ?? TEMPLATES.agree;
  return { templateKey: key, options: tpl.map((o) => ({ ...o, value: o.letter === 'A' ? 5 : o.letter === 'B' ? 4 : o.letter === 'C' ? 3 : o.letter === 'D' ? 2 : 1 })) };
}

function formatOpt(o) {
  return `${o.letter}: ${o.lines.join(' ')}`;
}

const proposals = bank.items.map((item) => {
  const { templateKey, options } = labelsForItem(item);
  const plain = item.text.replace(/\n/g, ' ');
  return {
    no: item.no,
    scaleType: item.scaleType,
    templateKey,
    text: plain,
    options,
    previewA: `「${plain}」 → ${options[0].lines.join(' ')}`,
    previewE: `「${plain}」 → ${options[4].lines.join(' ')}`,
  };
});

const jsonOut = path.join(root, 'docs/internal-materials/ego-ok/items-99-likert-labels-proposal.json');
fs.writeFileSync(
  jsonOut,
  `${JSON.stringify({ note: '검토용 — 아직 검사 UI 미적용', generatedBy: 'scripts/propose-ego-ok-likert-labels.mjs', items: proposals }, null, 2)}\n`,
  'utf8',
);

const mdLines = [
  '# 이고-오케이 99문항 — 문항별 Likert 답변 문구 (제안 · 미적용)',
  '',
  '현재 검사 UI는 모든 문항에 동일한 **「거의 항상 그렇다」** 식 5지선다를 씁니다. 아래는 문장 어미(행동·「~편이다」·「~생각한다」 등)에 맞춘 **A~E 라벨 제안**입니다.',
  '',
  '**아직 코드에 반영하지 않았습니다.** 확인 후 적용 요청해 주세요.',
  '',
  '| No | 유형 | 템플릿 | 질문 | A | B | C | D | E |',
  '|---:|---|---|---|---|---|---|---|---|',
];

for (const p of proposals) {
  const q = p.text.replace(/\|/g, '\\|').slice(0, 48) + (p.text.length > 48 ? '…' : '');
  const cells = p.options.map((o) => o.lines.join(' ').replace(/\|/g, '\\|'));
  mdLines.push(`| ${p.no} | ${p.scaleType} | ${p.templateKey} | ${q} | ${cells.join(' | ')} |`);
}

mdLines.push('');
mdLines.push('## 읽기 예시 (A / E)');
mdLines.push('');
for (const p of proposals) {
  mdLines.push(`- **${p.no}** ${p.previewA} / ${p.previewE}`);
}

const mdOut = path.join(root, 'docs/internal-materials/ego-ok/items-99-likert-labels-proposal-ko.md');
fs.writeFileSync(mdOut, `${mdLines.join('\n')}\n`, 'utf8');

console.log(`Wrote ${jsonOut}`);
console.log(`Wrote ${mdOut}`);
