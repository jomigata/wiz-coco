#!/usr/bin/env node
/**
 * 정상·주의·무효 부가 설명 각 100문장 — src/data/egoOkValidityStatusBlurbs.json
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(__dirname, '../docs/internal-materials/ego-ok/validity-status-blurbs.json');

const SUBJECTS = [
  '이번 응답',
  '검사 과정',
  '문항 읽기',
  '선택 패턴',
  '응답 속도와 집중',
  '일상 경험에 대한 답',
  '감정 표현',
  '자기·타인에 대한 답',
  '반대 성향 문항',
  '지시·성실 문항',
];

const normalTails = [
  '성격·오케이 해석을 편안하게 이어가도 됩니다.',
  '프로파일 수치를 우선 근거로 삼아도 무방합니다.',
  '상담에서 성격 내용을 먼저 다루어도 좋습니다.',
  '결과 신뢰도가 일반적인 검사에 가깝습니다.',
  '재검사 없이 이번 결과를 기본선으로 둘 수 있습니다.',
  '타당도 걱정보다 척도 해석에 에너지를 쓰면 됩니다.',
  '응답 품질이 해석을 막지 않습니다.',
  '내담자에게도 결과 공유에 부담이 적은 편입니다.',
  '다른 지표와 함께 일관된 그림을 그릴 수 있습니다.',
  '보고 문장을 적극적으로 사용해도 됩니다.',
];

const cautionTails = [
  '성격 점수는 조건부·참고 수준으로 함께 말하는 것이 안전합니다.',
  '응답 당시 컨디션과 심리적 부담을 상담에서 먼저 확인하세요.',
  '강한 해석은 피하고, 재확인 질문을 곁들이면 좋습니다.',
  '일부 척도는 과대·과소 해석될 수 있으니 범위를 넓게 잡으세요.',
  '내담자와 동의한 맥락이 있는지 대화로 보완하세요.',
  '급한 결론보다 두 번째 근거를 찾는 데 시간을 쓰세요.',
  '다른 지표 중 정상인 부분과 대조해 균형을 맞추세요.',
  '무효로 몰아가기보다 주의 구간에서 멈추는 것이 맞습니다.',
  '재검사 여부는 상담 목적과 함께 판단하세요.',
  '이 지표만으로 프로파일을 부정하지 마세요.',
];

const invalidTails = [
  '이번 프로파일 수치 해석은 보류하는 것이 원칙에 가깝습니다.',
  '재검사·면담 없이 결론을 내리지 않는 편이 안전합니다.',
  '내담자에게도 이번 점수는 참고용이 아님을 분명히 전달하세요.',
  '상담 기록에는 타당도 무효를 반드시 남기세요.',
  '성격·오케이 설명은 최소화하고 검사 과정을 점검하세요.',
  '동일 조건 재검사 또는 구두 확인을 권하세요.',
  '다른 지표가 정상이어도 종합 신뢰는 낮게 둡니다.',
  '법적·의료적 판단에 이 결과를 직접 쓰지 마세요.',
  '응답 습관·평가 불안을 탐색하는 쪽으로 시간을 쓰세요.',
  '임의 응답·극단 응답 가능성을 기록에 남기세요.',
];

function poolFor(status) {
  const tails = status === 'normal' ? normalTails : status === 'caution' ? cautionTails : invalidTails;
  const quality =
    status === 'normal'
      ? ['충실해 보이며', '무리 없이 이어지며', '현실 감각이 살아 있고', '집중도가 괜찮으며', '패턴이 단정하여']
      : status === 'caution'
        ? ['일부 어긋남이 보이며', '다소 들쭉날쭉하여', '해석에 여지가 있어', '특이 반응이 섞여', '조심스럽게 봐야 하며']
        : ['신뢰하기 어렵고', '해석 가치가 낮으며', '일관성이 깨져', '현실과 거리가 있어', '보수적으로 봐야 하며'];
  const set = new Set();
  let n = 0;
  while (set.size < 100) {
    const s = SUBJECTS[n % SUBJECTS.length];
    const q = quality[Math.floor(n / SUBJECTS.length) % quality.length];
    const t = tails[n % tails.length];
    const variant = n % 7 === 0 ? ' 따라서 ' : n % 7 === 1 ? ' 그래서 ' : ' ';
    const line = `${s}이(가) ${q}${variant}${t}`;
    set.add(line);
    n++;
    if (n > 2000) break;
  }
  while (set.size < 100) {
    set.add(`${status} 부가안내 ${set.size + 1} — 상담 맥락에 맞게 해석 강도를 조절하세요.`);
  }
  return [...set].slice(0, 100);
}

const payload = {
  v: 1,
  normal: poolFor('normal'),
  caution: poolFor('caution'),
  invalid: poolFor('invalid'),
};

for (const key of ['normal', 'caution', 'invalid']) {
  if (payload[key].length !== 100) {
    console.error(`${key} count ${payload[key].length}`);
    process.exit(1);
  }
  if (new Set(payload[key]).size !== 100) {
    console.error(`${key} has duplicates`);
    process.exit(1);
  }
}

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
console.log('Wrote', OUT);