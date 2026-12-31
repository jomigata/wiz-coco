import type { ClientTherapyPlaybook } from '@/lib/egoOkSelfHelpTherapyRecommended';
import type { EgogramNegativeBand, EgogramPolarityRow } from '@/lib/egoOkEgogramPolarity';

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