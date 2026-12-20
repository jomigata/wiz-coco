/**
 * 44패턴별 스타일 태그 초안 생성 → JSON
 * node scripts/generate-ego-ok-pattern-style-tags.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const patternsPath = path.join(root, 'docs/internal-materials/ego-ok/patterns-44.json');
const outPath = path.join(root, 'docs/internal-materials/ego-ok/pattern-style-tags-by-pattern.json');

const DOMINANT_TAGS = {
  CP: ['까칠', '엄격', '잔소리', '규율', '비판', '단호', '원칙', '책임'],
  NP: ['따뜻', '다정', '돌봄', '헌신', '배려', '호인', '공감', '포근'],
  A: ['냉정', '이성', '분석', '계획', '판단', '차분', '논리', '실무'],
  FC: ['자유', '즉흥', '발랄', '표현', '유쾌', '창의', '모험', '충동'],
  AC: ['순응', '겸손', '맞춤', '착함', '내성', '자기비하', '협조', '경청'],
};

const NAME_HINTS = [
  [/염세|W형/, ['염세', '억압', '우울', '긴장', '외로움', '무표현', '스트레스', '진지']],
  [/명랑|낙관|M형|역U/, ['명랑', '낙관', '밝음', '해맑음', '유연', '조율', '희망', '순수']],
  [/우유|N형/, ['우유부단', '신중', '양가', '고민', '규범', '배려', '망설임', '온건']],
  [/하이 파워|역N/, ['주도', '추진', '감정표현', '적극', '열정', '카리스마', '대담', '리더']],
  [/역V|산형/, ['판단중심', '담담', '냉정', '정리형', '이성', '조용', '산형', '차분']],
  [/V형|두손/, ['역동', '다재다능', '양끝', '개방', '넓음', '활기', '균형', '유연']],
  [/U형|보금자리/, ['안정', '포용', '돌봄', '규범', '따뜻', '보호', '공동체', '의지']],
  [/잔소리|CP주도/, ['까칠', '잔소리', '엄격', '통제', '비판', '규율', '직설', '걱정']],
  [/호인|NP주도/, ['따뜻', '헌신', '다정', '돌봄', '수용', '배려', '상냥', '봉사']],
  [/컴퓨터|A주도/, ['냉정', '이성', '분석', '데이터', '객관', '계획', '실무', '담백']],
  [/자유|FC주도/, ['자유', '즉흥', '발랄', '유쾌', '표현', '모험', '장난', '개방']],
  [/자기 비하|AC주도/, ['자기비하', '순응', '겸손', '위축', '착함', '의존', '양보', '내성']],
  [/느슨|CP결핍/, ['느슨', '여유', '방임', '무계획', '자유로움', '게으름', '산만', '온순']],
  [/냉정|NP결핍/, ['냉담', '거리', '차가움', '공감부족', '무덤덤', '실용', '방어', '담백']],
  [/현실무시|A결핍/, ['몽상', '즉흥', '현실약함', '충동', '감성', '산만', '꿈', '이상']],
  [/FC\s*결핍|FC결핍/, ['위축', '폐쇄', '표현적음', '고립', '불안', '내향', '무기력', '경계']],
  [/제멋대로|AC결핍/, ['제멋대로', '자기중심', '고집', '반항', '협조약함', '독립', '거침', '도전']],
  [/범죄|우월|해병|경관/, ['강압', '지배', '공격', '우월', '단호', '냉혹', '통제', '경직']],
  [/순교|보디|간호|엄마/, ['헌신', '희생', '과한돌봄', '걱정', '보호', '간섭', '따뜻', '책임']],
  [/모험|예술|난봉|심술/, ['모험', '즉흥', '창의', '반항', '장난', '까다로움', '예민', '자유']],
  [/의존|까칠한 의존/, ['의존', '까칠', '위축', '불안', '순응', '고집', '양면', '경계']],
  [/올A|하이 레벨/, ['과잉', '압박', '완벽', '강박', '조절필요', '에너지과다', '긴장', '체력소모']],
  [/올B|중용/, ['균형', '안정', '온건', '무난', '조율', '유연', '차분', '중립']],
  [/올C|원시/, ['위축', '무기력', '에너지낮음', '소극', '방어', '불안', '회피', '피곤']],
  [/노동|외과|사서|예외/, ['성실', '근면', '냉철', '정확', '규칙', '전문', '담담', '책임']],
];

function tagsForPattern(p) {
  const set = new Set();
  const dom = String(p.dominant || '')
    .split(/[,·]/)
    .map((s) => s.trim())
    .filter(Boolean);
  for (const d of dom) {
    for (const t of DOMINANT_TAGS[d] ?? []) set.add(t);
  }
  const name = p.name ?? '';
  for (const [re, tags] of NAME_HINTS) {
    if (re.test(name)) for (const t of tags) set.add(t);
  }
  const summary = p.summary ?? '';
  if (/우울|억압/.test(summary)) ['염세', '억압', '우울'].forEach((t) => set.add(t));
  if (/따뜻|친절|돌보/.test(summary)) ['따뜻', '친절', '돌봄'].forEach((t) => set.add(t));
  if (/자유|표현/.test(summary)) ['자유', '표현'].forEach((t) => set.add(t));
  if (set.size < 6) ['복합', '개성', '상황적'].forEach((t) => set.add(t));
  return Array.from(set).slice(0, 12);
}

const data = JSON.parse(fs.readFileSync(patternsPath, 'utf8'));
const rows = data.patterns.map((p) => ({
  name: p.name,
  comparison: p.comparison,
  dominant: p.dominant,
  styleTags: tagsForPattern(p),
}));

const allTags = new Set();
for (const r of rows) for (const t of r.styleTags) allTags.add(t);

fs.writeFileSync(
  outPath,
  JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      patternCount: rows.length,
      uniqueTagCount: allTags.size,
      patterns: rows,
      allTags: Array.from(allTags).sort(),
    },
    null,
    2,
  ),
  'utf8',
);

console.log(`Wrote ${outPath} (${rows.length} patterns, ${allTags.size} unique tags)`);