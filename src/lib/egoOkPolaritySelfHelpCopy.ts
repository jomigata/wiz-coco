import type { ClientTherapyPlaybook } from '@/lib/egoOkSelfHelpTherapyRecommended';
import type { EgogramNegativeBand, EgogramPolarityRow } from '@/lib/egoOkEgogramPolarity';
import type { EgoScaleId } from '@/lib/egoOkScoring';

/** 부정성 자율치료 문안 — 평서형 「~다.」 (말줄임 없음) */
export function polaritySelfHelpDaPolish(text: string): string {
  let t = text.replace(/\s+/g, ' ').trim();
  t = t.replace(/…+/g, '');
  t = t.replace(/\.+$/, '');
  if (/권합니다$/.test(t)) t = t.replace(/권합니다$/, '권한다');
  else if (/필요합니다$/.test(t)) t = t.replace(/필요합니다$/, '필요하다');
  else if (/하세요$/.test(t)) t = t.replace(/하세요$/, '한다');
  else if (/보세요$/.test(t)) t = t.replace(/보세요$/, '본다');
  else if (/주세요$/.test(t)) t = t.replace(/주세요$/, '준다');
  else if (/적으세요$/.test(t)) t = t.replace(/적으세요$/, '적는다');
  else if (/있어요$/.test(t)) t = t.replace(/있어요$/, '있다');
  else if (/예요$/.test(t)) t = t.replace(/예요$/, '이다');
  else if (/해요$/.test(t)) t = t.replace(/해요$/, '한다');
  else if (/합니다$/.test(t)) t = t.replace(/합니다$/, '한다');
  else if (/됩니다$/.test(t)) t = t.replace(/됩니다$/, '된다');
  else if (/입니다$/.test(t)) t = t.replace(/입니다$/, '이다');
  else if (/습니다$/.test(t)) t = t.replace(/습니다$/, '다');
  if (!/다\.?$/.test(t.slice(-2))) {
    t = `${t}다`;
  }
  return t.endsWith('다.') ? t : `${t.replace(/다$/, '다')}.`;
}

export function isPolarityMildOrBelow(band: EgogramNegativeBand): boolean {
  return band === 'within40' || band === '41-45';
}

/** 상담 포인트·이번 검사 해석문 — 실전 대사로 쓰면 안 되는 패턴 */
export function isPolarityReportInterpretText(text: string): boolean {
  const t = text.replace(/\s+/g, ' ').trim();
  if (!t) return false;
  return (
    /이번 검사/.test(t) ||
    /권장구간/.test(t) ||
    /차이가\s*부정/.test(t) ||
    /\d+점\)/.test(t) ||
    /부정\s*[+−-]?\d+%/.test(t) ||
    /상담에서는/.test(t) ||
    /(강한 주의|고강도 주의|즉시 개입)/.test(t)
  );
}

function isPolarityCounselMetaText(text: string): boolean {
  return /살펴\s*주십시오|확인해\s*주십시오|점검해\s*주십시오|봐\s*주십시오/.test(text);
}

type PolaritySpeakTier = 'mild' | 'mid' | 'high';

function polaritySpeakTier(band: EgogramNegativeBand): PolaritySpeakTier {
  if (isPolarityMildOrBelow(band)) return 'mild';
  if (band === '46-50' || band === '51-55') return 'mid';
  return 'high';
}

/** 자아·구간별 — 상대에게 말할 수 있는 대안 문장(대본용) */
const POLARITY_SPEAK_ALTERNATIVE: Record<EgoScaleId, Record<PolaritySpeakTier, string>> = {
  CP: {
    mild: '의도는 이해했어요. 같이 기준만 맞춰 볼까요?',
    mid: '돕고 싶은 마음은 있는데, 지금은 이렇게 말하는 게 나을 것 같아요.',
    high: '잠깐만요. 지금 멈추고, 다시 말할게요.',
  },
  NP: {
    mild: '오늘은 여기까지만 도와드릴게요.',
    mid: '이번 주말은 쉬는 날이라 어렵습니다. 다음 주 토요일 오전은 가능해요.',
    high: '지금은 제 한계라 못 합니다. 대신 다른 분을 연결해 드릴게요.',
  },
  A: {
    mild: '그렇게 느끼셨군요. 오늘은 감정 한 줄부터 얘기해 볼게요.',
    mid: '해결도 중요한데, 오늘은 연결부터 하고 싶어요. 10분만 들어 주실래요?',
    high: '지금은 감정이 올라와서 잠깐 쉬었다가 다시 얘기할게요.',
  },
  FC: {
    mild: '오늘은 미리 잡아 둔 일부터 끝내고 연락할게요.',
    mid: '10분만 생각할게. 오늘은 약속 지키는 쪽으로 갈게.',
    high: '지금은 결정 못 해. 내일 아침에 답할게.',
  },
  AC: {
    mild: '오늘은 여기까지만 도와드릴게요.',
    mid: '오늘은 일정이 꽉 차서 어렵습니다. 내일 오전에 다시 얘기할게요.',
    high: '지금은 어렵습니다. 대신 내일 이 시간에 가능한지 확인할게요.',
  },
};

export function polaritySelfHelpSpeakableAlternative(row: EgogramPolarityRow): string {
  return POLARITY_SPEAK_ALTERNATIVE[row.id][polaritySpeakTier(row.band)];
}

/** 실전예제·종이 적기 — 검사 해석·상담 메모가 아닌 실제 대화 문장 */
export function resolvePolarityAlternativeDialogueLine(
  row: EgogramPolarityRow,
  candidate?: string,
): string {
  const c = candidate?.replace(/\s+/g, ' ').trim();
  if (c && !isPolarityReportInterpretText(c) && !isPolarityCounselMetaText(c)) {
    if (/^[「『"']/.test(c) || /^(오늘|지금|네[,·]|죄송|이번)/.test(c)) {
      return c.replace(/^[「『"']/, '').replace(/[」』"']$/, '');
    }
  }
  return polaritySelfHelpSpeakableAlternative(row);
}

function polarityAlertTitleTail(band: EgogramNegativeBand): string {
  switch (band) {
    case '46-50':
      return '말·행동을 한 번 바꿔 본다';
    case '51-55':
      return '대안 말 한 문장을 연습한다';
    case '56-60':
      return '짧은 조절 루틴을 정한다';
    case 'over60':
      return '즉시 쓸 멈춤 문장을 정한다';
    default:
      return '조절을 한 번 연습한다';
  }
}

export function polaritySelfHelpExampleTitle(row: EgogramPolarityRow): string {
  const head = `${row.id} · 부정 ${row.negativePct}% —`;
  if (row.band === 'within40') {
    return polaritySelfHelpDaPolish(`${head} 긍정을 한 번 더 쓴다`);
  }
  if (row.band === '41-45') {
    return polaritySelfHelpDaPolish(`${head} 경미함을 알리고 더 오르지 않게 한다`);
  }
  return polaritySelfHelpDaPolish(`${head} ${polarityAlertTitleTail(row.band)}`);
}

export function polishPolaritySelfHelpPlaybook(playbook: ClientTherapyPlaybook): ClientTherapyPlaybook {
  return {
    ...playbook,
    purpose: polaritySelfHelpDaPolish(playbook.purpose),
    topicSummary: polaritySelfHelpDaPolish(playbook.topicSummary),
    topicDetail: playbook.topicDetail
      .split('\n\n')
      .map((chunk) => polaritySelfHelpDaPolish(chunk))
      .join('\n\n'),
    whySelfHelp: polaritySelfHelpDaPolish(playbook.whySelfHelp),
    egoTherapyImpact: polaritySelfHelpDaPolish(playbook.egoTherapyImpact),
    expectedEffects: playbook.expectedEffects.map(polaritySelfHelpDaPolish),
    steps: playbook.steps.map(polaritySelfHelpDaPolish),
  };
}