#!/usr/bin/env node
/**
 * 정상·주의·무효 부가 설명 각 100문장 — 간결한 결과 한 줄(접두어 없음)
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(__dirname, '../docs/internal-materials/ego-ok/validity-status-blurbs.json');

const BASE = {
  normal: [
    '이번 지표는 정상입니다. 성격·오케이 결과를 그대로 참고하셔도 됩니다.',
    '응답 품질이 충분합니다. 오늘 결과를 활용하셔도 좋습니다.',
    '검사 참여가 충실해 보입니다. 점수 해석에 큰 걸림돌은 없습니다.',
    '특이 응답은 두드러지지 않습니다. 결과를 편하게 읽으셔도 됩니다.',
    '이 지표는 통과로 보시면 됩니다.',
    '솔직하고 현실적인 답에 가깝습니다.',
    '타당도보다 성격 본문이 더 중요한 수준입니다.',
    '재검사를 권할 만큼의 문제는 보이지 않습니다.',
    '이번 검사 응답은 신뢰할 만한 편입니다.',
    '척도 해석을 본론으로 진행해도 됩니다.',
    '프로파일 수치를 근거로 사용해도 됩니다.',
    '해석 강도는 보통 수준으로 두면 됩니다.',
    '이 지표 때문에 해석을 보류할 필요는 없습니다.',
    '다른 지표와 모순 없으면 추가 확인 없이 진행해도 됩니다.',
    '보고 내용을 그대로 전달해도 됩니다.',
    '검사가 잘 반영된 것으로 보면 됩니다.',
    '성격·오케이 설명을 중심으로 상담하면 됩니다.',
    '타당도 설명은 짧게만 해도 충분합니다.',
    '결과 공유에 부담이 적은 편입니다.',
    '숫자를 확정 결론처럼 말할 필요는 없고, 그대로 참고하면 됩니다.',
  ],
  caution: [
    '이번 지표는 주의입니다. 결과는 참고로 보시고 당시 컨디션도 함께 떠올려 주세요.',
    '응답이 조금 특이할 수 있어 점수는 넓게 이해해 주세요.',
    '피곤하거나 급했을 수 있으니 검사 당시 상황을 짧게 점검해 보세요.',
    '숫자만으로 결론 내리기보다 상담 설명을 함께 들으시면 더 정확합니다.',
    '이 지표만으로 성격이 틀렸다고 보긴 어렵습니다.',
    '오늘 결과는 가능성의 범위로 이해해 주세요.',
    '재검사 여부는 상담에서 함께 정하면 됩니다.',
    '대략적인 방향 정도로 받아들이셔도 됩니다.',
    '다른 지표가 괜찮다면 전체 그림은 참고할 만합니다.',
    '조건부로 해석하는 편이 안전합니다.',
    '확정처럼 말하기보다 여지를 두고 설명하세요.',
    '정상인 항목과 함께 균형 있게 보세요.',
    '수치는 범위를 넓게 읽는 편이 좋습니다.',
    '무효로 격상하지 말고 주의 구간에서 설명하세요.',
    '주의 이유는 한 문장으로만 짚어도 됩니다.',
    '이 항목만으로 전체 프로파일을 부정하지 마세요.',
    '맥락 확인이 해석보다 먼저일 수 있습니다.',
    '강한 단정은 피하고 가능성으로 말하세요.',
    '컨디션·동기를 물어본 뒤 결과를 연결하세요.',
    '점수는 참고 수준으로 기록하면 됩니다.',
  ],
  invalid: [
    '이번 지표는 무효에 가깝습니다. 재검사·대화를 먼저 권합니다.',
    '응답 신뢰도가 낮아 성격 숫자만으로 결론 내리지 마세요.',
    '검사가 잘 반영되지 않았을 수 있습니다. 여유 있을 때 다시 보세요.',
    '이번 성격 점수는 참고용이 아닙니다.',
    '검사 과정을 짧게 돌아본 뒤 다음 단계를 정하세요.',
    '숫자에 무리하게 맞추려 하지 않아도 됩니다.',
    '다른 날 다시 하면 더 도움이 될 수 있습니다.',
    '오늘은 검사 품질 점검 결과로 받아들이면 됩니다.',
    '해석보다 재검사·상담 일정을 먼저 잡는 편이 좋습니다.',
    '프로파일 수치 해석은 보류하세요.',
    '성격 본문 해석은 최소화하세요.',
    '오늘 점수는 확정이 아님을 분명히 전달하세요.',
    '다른 지표가 정상이어도 이 항목은 신뢰를 낮게 두세요.',
    '법·의료 판단에 이번 수치를 직접 쓰지 마세요.',
    '응답 습관·평가 불안·급함 여부를 확인하세요.',
    '재검사 전까지 척도 문장을 단정적으로 읽지 마세요.',
    '무효 사유를 이해 가능한 한 문장으로 공유하세요.',
    '임의·극단 응답 가능성을 염두에 두세요.',
    '이번 프로파일 전반의 신뢰는 낮게 봅니다.',
    '상담은 성격 규명보다 검사 환경 정리부터 해도 됩니다.',
  ],
};

const VARIANT_ENDINGS = [
  '',
  ' (이 지표만 해당)',
  ' (다른 지표와 함께 보세요)',
  ' (짧게 기록하면 됩니다)',
  ' (과장해 읽지 마세요)',
];

function buildPool(status) {
  const bases = BASE[status];
  const set = new Set();
  for (let i = 0; i < bases.length; i++) {
    for (let j = 0; j < VARIANT_ENDINGS.length; j++) {
      set.add(`${bases[i]}${VARIANT_ENDINGS[j]}`.replace(/\s+/g, ' ').trim());
    }
  }
  if (set.size !== 100) {
    throw new Error(`${status}: expected 100 unique lines, got ${set.size}`);
  }
  return [...set];
}

const payload = {
  v: 3,
  normal: buildPool('normal'),
  caution: buildPool('caution'),
  invalid: buildPool('invalid'),
};

for (const key of ['normal', 'caution', 'invalid']) {
  if (payload[key].length !== 100 || new Set(payload[key]).size !== 100) {
    console.error(`${key} invalid count`, payload[key].length);
    process.exit(1);
  }
  for (const line of payload[key]) {
    if (/^(내담자|상담사)\s*—/.test(line) || /^(안내|결과|요약|참고)\s*·/.test(line)) {
      console.error(`${key} still has prefix:`, line);
      process.exit(1);
    }
  }
}

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
console.log('Wrote', OUT);