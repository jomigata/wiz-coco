import type {
  ClientTherapyExampleItem,
  ClientTherapyPlaybook,
} from '@/lib/egoOkSelfHelpTherapyRecommended';
import {
  buildPolaritySelfHelpPracticalScenarios,
  buildPracticalScenariosFromPlaybookSteps,
} from '@/lib/egoOkClientTherapyDialogueScene';
import { defaultTopicDetail } from '@/lib/egoOkClientTherapyTopicCopy';
import {
  buildEgogramPolarityCounselFocusRows,
  buildEgogramPolarityOverviewSummary,
  buildEgogramPolarityRows,
  type EgogramPolarityRow,
} from '@/lib/egoOkEgogramPolarity';
import { buildInnerMindSelfHelpPracticalScenarios } from '@/lib/egoOkClientTherapyDialogueScene';
import {
  buildInnerMindAnalysisRows,
  buildInnerMindOverviewSummary,
  buildInnerMindPairs,
  formatInnerMindCounselFlowChip,
  formatInnerMindEgoOkPairShort,
  formatInnerMindOkAxisLegend,
  formatInnerMindSelfHelpExampleTitle,
  type InnerMindAnalysisRow,
} from '@/lib/egoOkInnerMind';
import {
  buildLifePositionAnalysisBundle,
  buildLifePositionOverviewSummary,
} from '@/lib/egoOkLifePositionAnalysis';
import {
  isPolarityMildOrBelow,
  polaritySelfHelpDaPolish,
  polaritySelfHelpExampleTitle,
  polaritySelfHelpSpeakableAlternative,
  polishPolaritySelfHelpPlaybook,
} from '@/lib/egoOkPolaritySelfHelpCopy';
import type { EgoOkReport } from '@/lib/egoOkScoring';

export type SelfHelpTherapyDomainPlan = {
  domain: 'inner' | 'polarity' | 'life';
  title: string;
  headerBadge: string;
  stageLeadIn: string;
  summary: string;
  guidanceLines: string[];
  counselorTasks: string[];
  clientTherapyExamples: ClientTherapyExampleItem[];
};

function attachPlaybookScenarios(
  title: string,
  playbook: Omit<ClientTherapyPlaybook, 'scenarios'>,
): ClientTherapyPlaybook {
  return {
    ...playbook,
    scenarios: buildPracticalScenariosFromPlaybookSteps(title, playbook.purpose, playbook.steps),
  };
}

function attachPolarityPlaybookScenarios(
  row: EgogramPolarityRow,
  title: string,
  playbook: Omit<ClientTherapyPlaybook, 'scenarios'>,
): ClientTherapyPlaybook {
  return {
    ...playbook,
    scenarios: buildPolaritySelfHelpPracticalScenarios(row, title, playbook.purpose, playbook.steps),
  };
}

/** 속마음 분석 행별 — 자율치료 탭 「속마음」 주제와 동일 playbook */
export function buildInnerMindRowClientTherapyExample(row: InnerMindAnalysisRow): ClientTherapyExampleItem {
  const title = formatInnerMindSelfHelpExampleTitle(row);
  const pairLine = formatInnerMindEgoOkPairShort(row);
  const axisLegend = formatInnerMindOkAxisLegend(row);
  const whySelfHelp =
    '두 줄 메모만으로 끝나 상담 없이도 시작할 수 있고, 겉·속 차이가 클 때 역할 피로를 스스로 점검하는 자율치료에 맞습니다.';
  const egoTherapyImpact = `${pairLine} 쌍 치료는 겉으로 보이는 태도와 속마음(오케이)이 어긋날 때 역할 피로·찜찜함을 줄이는 데 초점을 둡니다. 이 연습은 “연기한 나”와 “진짜 기분”을 맞춰 보게 해, ${row.egoShort} 자율치료의 겉·속 조율과 직접 연결됩니다.`;
  const alignedMaintain =
    row.band === 'aligned'
      ? `겉·속이 맞는 ${pairLine} 축에서도, 이번 주 잘 통했던 장면 하나를 골라 같은 방식으로 한 번 더 써 봅니다.`
      : null;
  const stepThree =
    row.counselPoints[0] ??
    (alignedMaintain ?? '이번 주에 겉·속을 조금만 맞출 말·행동 한 가지를 정합니다.');

  const purpose = `${pairLine}에서 겉으로 보이는 나와 속마음이 다를 때, 그 차이를 알아차리고 한 번만 맞춰 보는 연습이에요.`;
  const topicSummary = `「${title}」은 ${pairLine}에서 겉모습과 속마음이 어긋날 때, 차이를 알아차리고 한 번만 맞춰 보는 주제예요.`;
  const steps = [
    `최근 「겉으로는 ○○인데 속으로는 △△했다」던 ${row.egoLabel}(${row.egoShort}) 장면 하나를 떠올립니다.`,
    `종이 왼쪽에 겉(${row.egoShort})에서 한 말·태도, 오른쪽에 속(${row.okShort}) 기분을 각각 한 줄로 적습니다.`,
    stepThree,
    '해 본 뒤: 편안함(0~10)과 상대 반응을 한 줄씩 적어 두었다가 다음 상담에 가져갑니다.',
  ];

  return {
    title,
    playbook: {
      purpose,
      topicSummary,
      topicDetail: `${axisLegend}. 관계에서 말·태도와 속 기분이 다르면 역할 피로가 쌓일 수 있어요. 왼쪽·오른쪽에 한 줄씩 적고, 이번 주에 맞출 말·행동 하나만 정해 보면 됩니다. ${defaultTopicDetail(whySelfHelp, egoTherapyImpact)}`,
      whySelfHelp,
      egoTherapyImpact,
      expectedEffects: [
        `${pairLine}에서 겉말과 속기분을 나란히 보며 패턴을 알아차릴 수 있어요.`,
        '이번 주에 맞출 한 가지 행동이 구체적으로 정해질 수 있어요.',
        '찜찜했던 장면을 다음 상담 사례로 말하기 쉬워져요.',
      ],
      steps,
      scenarios: buildInnerMindSelfHelpPracticalScenarios(row, title, purpose, steps),
    },
  };
}

function innerClientExamples(rows: InnerMindAnalysisRow[]): ClientTherapyExampleItem[] {
  let picks = [...rows]
    .filter((r) => r.gapPct >= 6)
    .sort((a, b) => b.gapPct - a.gapPct)
    .slice(0, 3);
  if (picks.length === 0 && rows[0]) picks = [rows[0]];

  return picks.map((row) => buildInnerMindRowClientTherapyExample(row));
}

export function buildSelfHelpInnerMindTherapyPlan(report: EgoOkReport): SelfHelpTherapyDomainPlan {
  const rows = buildInnerMindAnalysisRows(buildInnerMindPairs(report.egogram, report.okgram));
  const sorted = [...rows].sort((a, b) => b.gapPct - a.gapPct);
  const peak = sorted[0];
  const alertRows = rows.filter((r) => r.band !== 'aligned');

  const headerBadge = peak ? formatInnerMindCounselFlowChip(peak) : '겉·속 비교';
  const stageLeadIn = peak
    ? `가장 차이가 큰 축: ${peak.egoLabel} · ${peak.bandLabel} (${peak.gapPct}%).`
    : '겉과 속 에너지가 전반적으로 비슷합니다.';

  const guidanceLines = alertRows.slice(0, 3).map((r) => `주의: ${r.caution}`);
  if (alertRows.length === 0) {
    guidanceLines.push('권장: CP·NP·FC·AC 네 쌍 모두 차이가 작아 현재 균형 유지가 목표입니다.');
  }

  const counselorTasks: string[] = [];
  for (const r of alertRows.slice(0, 2)) {
    for (const p of r.counselPoints.slice(0, 2)) {
      if (p.trim()) counselorTasks.push(p);
    }
  }
  if (counselorTasks.length === 0) {
    counselorTasks.push(
      '겉·속이 맞는 편임을 설명하고, 역할 피로 신호가 없는지 가볍게 확인합니다.',
      '이번 주에는 겉·속 일치를 유지하는 대화 한 가지만 관찰해 오게 합니다.',
    );
  }

  return {
    domain: 'inner',
    title: '속마음 분석',
    headerBadge,
    stageLeadIn,
    summary: buildInnerMindOverviewSummary(rows),
    guidanceLines: guidanceLines.slice(0, 4),
    counselorTasks: counselorTasks.slice(0, 3),
    clientTherapyExamples: innerClientExamples(rows),
  };
}

function polarityDomainMaintainExample(): ClientTherapyExampleItem {
  return {
    title: '긍정 기능 유지 점검',
    playbook: attachPlaybookScenarios('긍정 기능 유지 점검', {
      purpose: '이번 주에 나에게 도움이 됐던 말·행동을 하나만 골라, 비슷한 날에 또 써 보는 연습입니다.',
      topicSummary:
        '이번 주에 잘 썼던 말·행동을 하나만 골라, 비슷한 날에 한 번 더 써 보는 유지형 주제예요.',
      topicDetail:
        '부정 비율이 권장 안일 때는 크게 고치기보다 잘 쓰인 CP·NP·A·FC·AC를 다시 쓰는 연습이 맞아요. 한 번 기록하고 비슷한 상황에서 똑같이 써 보면 됩니다.',
      whySelfHelp:
        '부정 비율이 권장 안일 때 크게 고치기보다 잘 쓰인 순간을 한 번 더 쓰는 유지형 과제라, 혼자 기록하며 진행하기 좋습니다.',
      egoTherapyImpact:
        '부정성 분석에서 권장 구간일 때 치료는 각 자아의 긍정 기능을 유지·강화하는 쪽입니다. 잘 쓰인 CP·NP·A·FC·AC를 골라 반복하면, 5자아 자율치료가 “고치기”만이 아니라 “잘하는 축을 다시 쓰기”로 이어지고, 부정 반응이 커지기 전 예방에도 도움이 됩니다.',
      expectedEffects: [
        '해당 자아의 강점을 의식적으로 다시 쓸 수 있어요.',
        '부정 반응이 커지기 전에 긍정 습관을 붙잡아 둘 수 있어요.',
        '도움이 됐던 한 문장을 상담에 공유하기 쉬워져요.',
      ],
      steps: [
        'CP·NP·A·FC·AC 중 이번 주에 잘 썼다고 느낀 쪽을 하나 고릅니다.',
        '그때 도움이 됐던 말·행동을 한 문장으로 적습니다.',
        '이번 주 비슷한 상황이 오면, 그 문장을 한 번만 그대로 써 보면 됩니다.',
        '그날 밤: 전보다 편했는지 한 줄로 적습니다.',
      ],
    }),
  };
}

/** 부정성 분석 행별 — 자율치료 탭 「부정성」 주제와 동일 playbook */
export function buildPolarityRowClientTherapyExample(
  row: EgogramPolarityRow,
  _counselLead?: string,
): ClientTherapyExampleItem {
  const title = polaritySelfHelpExampleTitle(row);
  const speakExample = polaritySelfHelpSpeakableAlternative(row);
  const alternativeStep = isPolarityMildOrBelow(row.band)
    ? `긍정 말 예시: 「${speakExample}」 — 상황에 맞게 한 문장으로 고친다.`
    : `대신 할 말 예시: 「${speakExample}」 — 상황에 맞게 한 문장으로 고친다.`;
  if (isPolarityMildOrBelow(row.band)) {
    const whySelfHelp =
      '경미·권장 구간은 짧게 기록하며 진행하기 좋아, 상담 사이 자율치료에 맞는다.';
    const egoTherapyImpact = `${row.id} 자율치료는 부정이 더 커지지 않게 조기에 살피고, 잘 쓰인 긍정 반응을 한 번 더 쓰는 방향이다.`;
    const purpose =
      row.band === 'within40'
        ? `부정 ${row.negativePct}%는 권장 구간이다. 이번 주 ${row.id}에서 잘 쓴 긍정 말·행동을 한 번 더 반복한다.`
        : `부정 ${row.negativePct}%는 경미한 주의 구간이다. 무리하게 고치기보다 이번 주 한 가지만 지켜 더 오르지 않게 한다.`;
    const topicSummary = `이 주제는 ${row.id}에서 부정이 아직 경미할 때, 악화만 막고 긍정을 한 번 더 쓰는 내용이다.`;
    const mildSteps = [
      `이번 주 ${row.id}(${row.label})에서 부정이 스친 장면이 있었는지 떠올린다.`,
      '겉으로 나간 말·속마음을 각각 한 줄로 적는다.',
      alternativeStep,
      '한 줄 메모: 부정이 이전보다 늘었는지, 줄었는지 적는다.',
    ];
    const playbook = polishPolaritySelfHelpPlaybook(
      attachPolarityPlaybookScenarios(row, title, {
        purpose,
        topicSummary,
        topicDetail: defaultTopicDetail(whySelfHelp, egoTherapyImpact),
        whySelfHelp,
        egoTherapyImpact,
        expectedEffects: [
          `${row.id} 부정이 더 커지기 전에 패턴을 알아챈다.`,
          '이번 주에 지킬 한 가지가 분명해진다.',
          '다음 상담에 짧게 공유할 메모가 남는다.',
        ],
        steps: mildSteps,
      }),
    );
    return { title: polaritySelfHelpDaPolish(title), playbook };
  }

  const whySelfHelp = `${row.id} 부정 동의가 높은 축을 일상 한 번의 시도로 다루기에, 상담 사이 조절 연습에 적합하다.`;
  const egoTherapyImpact = `${row.id} 자율치료는 부정 반응이 나오기 쉬울 때 대안 말·행동을 짧게 바꾼다. 상담에서 다룬 ${row.id} 대책을 일상에 한 번 옮겨 본다.`;
  const alertSteps = [
    `이번 주 ${row.id}가 힘들었던 상황을 하나 떠올린다.`,
    row.remedies[0] ?? '그 상황을 한 줄로 적는다.',
    alternativeStep,
    '한 번 시도한 뒤, 내 기분·상대 반응을 한 줄씩 메모한다.',
  ];
  const playbook = polishPolaritySelfHelpPlaybook(
    attachPolarityPlaybookScenarios(row, title, {
      purpose: `${row.id}에서 부정적으로 나가기 쉬운 날, 말·행동을 짧게 바꿔 보는 연습이다. 한 번만 해도 된다.`,
      topicSummary: `이 주제는 ${row.id}에서 부정 순간에 말·행동을 짧게 바꿔 보는 내용이다.`,
      topicDetail: defaultTopicDetail(whySelfHelp, egoTherapyImpact),
      whySelfHelp,
      egoTherapyImpact,
      expectedEffects: [
        `${row.id}에서 부정 반응 전에 대안 말·행동을 준비한다.`,
        '작은 변화를 기록해 다음 면담에 활용한다.',
        '완벽한 수정보다 한 번 시도에 초점을 맞춘다.',
      ],
      steps: alertSteps,
    }),
  );
  return { title: polaritySelfHelpDaPolish(title), playbook };
}

function polarityClientExamples(focus: EgogramPolarityRow[]): ClientTherapyExampleItem[] {
  const picks = focus.slice(0, 3);
  if (picks.length === 0) {
    return [polarityDomainMaintainExample()];
  }
  return picks.map((row) => buildPolarityRowClientTherapyExample(row));
}

export function buildSelfHelpPolarityTherapyPlan(report: EgoOkReport): SelfHelpTherapyDomainPlan {
  const rows = buildEgogramPolarityCounselFocusRows(report.egogram);
  const peak = [...buildEgogramPolarityRows(report.egogram)].sort(
    (a, b) => b.negativePct - a.negativePct,
  )[0];
  const allSummary = buildEgogramPolarityOverviewSummary(report.egogram);
  const within = rows.length === 0;

  const headerBadge = within ? '권장' : peak ? `${peak.id} ${peak.negativePct}%` : '부정 비율';
  const stageLeadIn = within
    ? '5자아 부정 동의가 권장(40% 이하) 구간입니다.'
    : `주의 축 ${rows.length}곳 · 최고 ${peak?.id} ${peak?.negativePct}%.`;

  const guidanceLines = rows.slice(0, 3).map((r) => `주의: ${r.cautions[0] ?? r.label}`);
  if (within) guidanceLines.push('권장: 긍정 기능·강점 유지를 보며 각 자아 자율치료를 이어갑니다.');

  const counselorTasks = rows.slice(0, 2).flatMap((r) => r.remedies.slice(0, 2)).slice(0, 3);
  if (counselorTasks.length === 0) {
    counselorTasks.push(
      '부정 비율이 권장 안임을 설명하고, 긍정·강점 사례 하나를 짚습니다.',
      '이번 주에는 부정 반응이 튀지 않도록 잘 쓰인 자아 한 가지를 유지·기록하게 합니다.',
    );
  }

  return {
    domain: 'polarity',
    title: '부정성 분석',
    headerBadge,
    stageLeadIn,
    summary: allSummary,
    guidanceLines: guidanceLines.slice(0, 4),
    counselorTasks,
    clientTherapyExamples: polarityClientExamples(rows),
  };
}

export function buildSelfHelpLifeTherapyPlan(report: EgoOkReport): SelfHelpTherapyDomainPlan {
  const bundle = buildLifePositionAnalysisBundle(report);
  const block = bundle.block;
  const kind = report.lifePosition.kind;
  const uBand = bundle.uAxis?.bandLabel ?? '균형';
  const iBand = bundle.iAxis?.bandLabel ?? '균형';

  const headerBadge = kind;
  const stageLeadIn = `자기(I) ${iBand} · 타인(U) ${uBand}.`;

  const counselorTasks = (block.counselPoints ?? []).slice(0, 3);
  if (counselorTasks.length === 0) {
    counselorTasks.push(
      `${kind} 판정을 설명하고, 자기·타인 축 중 이번에 손볼 한 가지를 정합니다.`,
      '다음 면담까지 그 한 가지만 실천·기록하게 합니다.',
    );
  }

  const guidanceLines: string[] = [];
  if (bundle.uAxis && bundle.uAxis.band !== 'aligned') {
    guidanceLines.push(`주의: 타인 축 — ${bundle.uAxis.summary?.slice(0, 80) ?? bundle.uAxis.bandLabel}`);
  }
  if (bundle.iAxis && bundle.iAxis.band !== 'aligned') {
    guidanceLines.push(`주의: 자기 축 — ${bundle.iAxis.summary?.slice(0, 80) ?? bundle.iAxis.bandLabel}`);
  }
  if (guidanceLines.length === 0) {
    guidanceLines.push('권장: 현재 인생태도를 유지·강화하는 대화가 적합합니다.');
  }

  return {
    domain: 'life',
    title: '인생태도',
    headerBadge,
    stageLeadIn,
    summary: buildLifePositionOverviewSummary(report, bundle),
    guidanceLines: guidanceLines.slice(0, 3),
    counselorTasks,
    clientTherapyExamples: [
      {
        title: '자기·타인 축 한 가지 실천',
        playbook: attachPlaybookScenarios('자기·타인 축 한 가지 실천', {
          purpose: `인생태도 「${kind}」에 맞게, “나” 쪽이든 “상대” 쪽이든 이번 주에 손보고 싶은 한 가지만 일상에서 해 봅니다.`,
          topicSummary: `인생태도 「${kind}」에 맞춰, 나(I)·상대(U) 중 이번 주 손보고 싶은 축을 하나만 고르는 주제예요.`,
          topicDetail:
            '인생태도는 “나는 괜찮은가, 타인은 어떤가”에 대한 기본 태도예요. 한 문장·한 번 실행으로 끝나 부담이 적고, 5자아 자율치료와 겹치지 않게 관계 전반을 가볍게 점검할 수 있어요.',
          whySelfHelp:
            '자기·타인 축 중 하나만, 한 문장·한 번 실행으로 끝나 일상 속 자율 실천에 맞고, 인생태도 전체를 바꾸려 하지 않아 부담이 적습니다.',
          egoTherapyImpact: `인생태도 「${kind}」 치료는 “나(I)”와 “타인(U)”에 대한 기본 태도를 일상 말·행동으로 조율하는 것입니다. 한 가지 실천은 관계 전반의 자기·타인 신념이 이번 주 대화에서 어떻게 드러나는지 보여 줍니다.`,
          expectedEffects: [
            '이번 주에 손댈 축(나/상대)이 분명해질 수 있어요.',
            '관계·기분 변화를 짧게라도 체감할 수 있어요.',
            '다음 상담에서 인생태도와 연결해 이야기하기 쉬워져요.',
          ],
          steps: [
            '자기(I)와 타인(U) 중 이번 주에 더 손보고 싶은 쪽을 하나 고릅니다.',
            '그쪽에서 바꿀 말·행동·태도를 한 문장으로 적습니다. (예: 「오늘은 내 감정도 한 줄 말하겠다」)',
            '달력에 해 볼 날을 하나 잡고, 그날 딱 한 번만 실행합니다.',
            '그날 저녁: 내 기분과 관계가 어떻게 달라졌는지 한 줄씩 적습니다.',
          ],
        }),
      },
    ],
  };
}