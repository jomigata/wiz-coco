import { formatInnerMindGapPct, type InnerMindAnalysisRow } from '@/lib/egoOkInnerMind';

export type InnerMindEgoTherapyGuide = {
  counselorTasks: string[];
  clientSelfHelpLead: string;
  clientSelfHelpSteps: string[];
};

type InnerMindEgoDir = 'matched' | 'innerHigher' | 'outerHigher';

function innerMindEgoDirection(row: InnerMindAnalysisRow): InnerMindEgoDir {
  if (row.band === 'aligned' || row.okMinusEgo === 0) return 'matched';
  return row.okMinusEgo > 0 ? 'innerHigher' : 'outerHigher';
}

function gapPhrase(row: InnerMindAnalysisRow): string {
  return formatInnerMindGapPct(row.okMinusEgo, row.gapPct);
}

function counselorExplainGap(row: InnerMindAnalysisRow, dir: InnerMindEgoDir): string {
  const gap = gapPhrase(row);
  if (dir === 'matched') {
    return `겉(${row.egoShort}) ${row.egoScore}점 · 속(${row.okShort}) ${row.okScore}점, 차이 ${gap}(${row.bandLabel})임을 짧게 설명하고 “지금은 역할 연기 부담이 작은 편”이라고 알려 줍니다.`;
  }
  if (dir === 'innerHigher') {
    return `속(${row.okShort})이 겉(${row.egoShort})보다 크다는 점(차이 ${gap}, ${row.bandLabel})을 수치로 보여 주고, 밖에서는 덜 드러나는데 안에서는 더 크게 느껴지는지 확인합니다.`;
  }
  return `겉(${row.egoShort})이 속(${row.okShort})보다 크다는 점(차이 ${gap}, ${row.bandLabel})을 수치로 보여 주고, 의도·직업·관계에서 ${row.egoShort} 역할을 “연기”한 적이 있는지 묻습니다.`;
}

function egoSceneProbe(row: InnerMindAnalysisRow, dir: InnerMindEgoDir): string {
  const bandHeavy = row.band === 'notice' || row.band === 'urgent';
  switch (row.egoId) {
    case 'CP':
      if (dir === 'matched') {
        return '이번 주 원칙·거절이 관계에 도움이 됐던 장면 하나를 짧게 짚고, 겉 말과 속 기분이 같았는지 확인합니다.';
      }
      if (dir === 'outerHigher') {
        return bandHeavy
          ? '단호·지적 역할만 버티다 지치거나, 혼자 있을 때 답답함이 남는 직장·가정 사례를 하나 골라 따라갑니다.'
          : '겉으로는 CP가 커 보이는데 속은 덜 단호했던 날이 있었는지, 그때 몸·기분 신호를 함께 봅니다.';
      }
      return '밖에서는 부드럽게 보였는데 속으로는 불만·경계(U−)가 커졌던 순간이 있었는지 구체적으로 묻습니다.';
    case 'NP':
      if (dir === 'matched') {
        return '돌봄·격려를 쓴 뒤 편했던 순간 하나를 이야기하게 하고, 겉·속이 같았는지 짧게 확인합니다.';
      }
      if (dir === 'outerHigher') {
        return bandHeavy
          ? '다 챙기는 역할 뒤 허탈·피로가 오는 패턴과, 거절하지 못한 부탁 장면을 하나 짚습니다.'
          : '겉으로는 덜 챙긴 것 같아도 속으로 미안함·책임감(U+)이 쌓이는 날이 있는지 묻습니다.';
      }
      return '속으로는 더 따뜻한데 밖으로는 덜 드러났던 관계 장면이 있었는지 짧게 탐색합니다.';
    case 'FC':
      if (dir === 'matched') {
        return '즐거움·표현을 쓴 날이 겉·속 모두 편했는지, 이번 주 10분 쉼 하나를 같이 정합니다.';
      }
      if (dir === 'outerHigher') {
        return bandHeavy
          ? '분위기 맞추며 표현을 누른 뒤, 혼자 있을 때 찜찜함·피로가 몰리는 흐름이 있는지 하루 일과를 따라갑니다.'
          : '겉에서는 맞춤만 하고 속(I+)은 덜 살아 있었던 장면이 있었는지 묻습니다.';
      }
      return '속으로는 표현·즐거움이 큰데 겉으로는 눌렀던 순간이 있었는지 사례를 하나 고릅니다.';
    case 'AC':
      if (dir === 'matched') {
        return '무리 없이 맞춘 일 하나를 되짚고, 겉 순응과 속 기분이 같았는지 확인합니다.';
      }
      if (dir === 'outerHigher') {
        return bandHeavy
          ? '눈치 보며 맞추기만 하다, 나중에 억울함·불안(I−)이 커진 장면을 구체적으로 묻습니다.'
          : '겉에서는 협조적이었는데 속으로는 불편했던 순간이 있었는지 짧게 탐색합니다.';
      }
      return '밖에서는 덜 순응해 보였는데 속으로는 불안·자기비하가 커졌던 때가 있었는지 묻습니다.';
    default:
      return '겉·속이 어긋났던 최근 장면 하나를 함께 골라 이야기합니다.';
  }
}

function counselorAlignWithCounsel(row: InnerMindAnalysisRow): string {
  const extra = row.counselPoints[1] ?? row.counselPoints[0];
  if (!extra?.trim()) return '상담 포인트를 오늘 대화의 행동 과제로 바꿀 날짜·상황 하나를 함께 정합니다.';
  return `상담 포인트(「${extra.replace(/\s+/g, ' ').trim().slice(0, 72)}${extra.length > 72 ? '…' : ''}」)를 다음 면담까지의 구체적 과제로 바꿔 적게 합니다.`;
}

function clientLead(row: InnerMindAnalysisRow, dir: InnerMindEgoDir): string {
  if (dir === 'matched') {
    return `${row.egoShort} 축에서 겉·속이 맞는 편이므로, 이번 주에는 잘 맞았던 장면을 짧게 기록하며 균형을 유지하는 자율치료가 적합합니다.`;
  }
  return `${row.egoShort}↔${row.okShort}에서 겉과 속이 ${dir === 'innerHigher' ? '벌어져 속마음이 더 크게' : '벌어져 겉역할이 더 크게'} 느껴질 때, 혼자서도 할 수 있는 겉·속 맞춤 연습입니다. 다음 상담까지 한 번만 해 보면 됩니다.`;
}

function clientSteps(row: InnerMindAnalysisRow, dir: InnerMindEgoDir): string[] {
  const action =
    row.counselPoints[0]?.replace(/\s+/g, ' ').trim() ||
    '이번 주에 겉·속을 조금만 맞출 말·행동 한 가지를 정합니다.';
  const tail =
    row.band === 'notice' || row.band === 'urgent'
      ? '해 본 뒤 편안함(0~10)과 상대 반응을 한 줄씩 적어 다음 상담에 가져갑니다.'
      : '해 본 뒤 겉·속이 조금이라도 가까워졌는지 0~10으로만 적어 둡니다.';

  if (dir === 'matched') {
    switch (row.egoId) {
      case 'CP':
        return [
          '이번 주 “원칙·거절이 도움이 됐던” 장면 하나를 한 줄로 적습니다.',
          '그날 겉에서 한 말과 속 기분이 같았는지 ✅/△/✗로 표시합니다.',
          '다음 주에도 같은 방식이 필요한 상황 하나를 미리 골라 둡니다.',
        ];
      case 'NP':
        return [
          '나 또는 다른 사람을 돌본 뒤 편했던 순간 하나를 적습니다.',
          '그때 겉 배려와 속 마음이 같은지 한 줄로 씁니다.',
          '과하게 챙기지 않아도 되는 일 하나를 “넘기기”로 표시해 둡니다.',
        ];
      case 'FC':
        return [
          '즐거움·표현이 살아 있었던 10분을 떠올려 한 줄로 적습니다.',
          '겉 표정·말과 속 기분이 맞았는지 체크합니다.',
          '다음 주 같은 10분을 달력에 하나만 넣어 둡니다.',
        ];
      case 'AC':
        return [
          '무리 없이 맞춘 일 하나를 적고, 속으로도 괜찮았는지 표시합니다.',
          '맞춤이 부담이 됐던 순간이 있었는지 ✅/△/✗로 표시합니다.',
          '이번 주는 “그대로 유지”할 맞춤 방식 하나만 골라 둡니다.',
        ];
      default:
        return ['잘 맞았던 장면 하나를 적고, 겉·속 일치 여부를 표시합니다.', tail];
    }
  }

  const journal = `최근 「겉으로는 ${row.egoShort}인데 속(${row.okShort})은 다르게 느꼈다」던 장면 하나를 떠올립니다.`;
  const sheet = `종이 왼쪽에 겉에서 한 말·태도, 오른쪽에 속 기분을 각각 한 줄로 적습니다.`;
  const pick = `이번 주 ${row.egoShort} 축에서 맞출 행동·말 한 가지를 정합니다. (${action})`;

  switch (row.egoId) {
    case 'CP':
      if (dir === 'outerHigher') {
        return [
          journal,
          sheet,
          pick,
          tail,
        ].slice(0, 4);
      }
      return [journal, sheet, '속 불만이 커지기 전에 말로 꺼낼 수 있는 I-메시지 한 문장을 적어 본다.', tail];
    case 'NP':
      if (dir === 'outerHigher') {
        return [
          journal,
          sheet,
          '도움을 줄이거나 나를 위한 시간 20분을 이번 주 어느 날로 정해 달력에 적는다.',
          tail,
        ];
      }
      return [journal, sheet, '속으로는 챙기고 싶은 마음을 인정하는 한 줄 일기를 쓴다.', tail];
    case 'FC':
      if (dir === 'outerHigher') {
        return [
          journal,
          sheet,
          '솔직한 말 한마디·짧은 휴식·혼자 즐기는 시간 중 하나를 이번 주 일정에 넣는다.',
          tail,
        ];
      }
      return [journal, sheet, '속에서 올라온 즐거움·표현을 안전한 대상에게 한 줄로 전한다.', tail];
    case 'AC':
      if (dir === 'outerHigher') {
        return [
          journal,
          sheet,
          '거절·휴식·하고 싶은 말 중 하나를 이번 주에 실행할 날짜를 정한다.',
          tail,
        ];
      }
      return [journal, sheet, '속 불안이 커질 때 쓸 자기에게 하는 한 줄 안심 문장을 적어 본다.', tail];
    default:
      return [journal, sheet, pick, tail];
  }
}

/** 속마음 쌍별 — 상담사 할 일 · 내담자 자율치료 (분석 상세 카드용) */
export function buildInnerMindEgoTherapyGuide(row: InnerMindAnalysisRow): InnerMindEgoTherapyGuide {
  const dir = innerMindEgoDirection(row);
  const counselorTasks = [
    counselorExplainGap(row, dir),
    egoSceneProbe(row, dir),
    counselorAlignWithCounsel(row),
  ];
  return {
    counselorTasks,
    clientSelfHelpLead: clientLead(row, dir),
    clientSelfHelpSteps: clientSteps(row, dir),
  };
}
