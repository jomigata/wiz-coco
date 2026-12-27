import type { ClientTherapyExampleItem } from '@/lib/egoOkSelfHelpTherapyRecommended';
import {
  buildEgogramPolarityCounselFocusRows,
  buildEgogramPolarityOverviewSummary,
  buildEgogramPolarityRows,
  type EgogramPolarityRow,
} from '@/lib/egoOkEgogramPolarity';
import {
  buildInnerMindAnalysisRows,
  buildInnerMindOverviewSummary,
  buildInnerMindPairs,
  formatInnerMindCounselFlowChip,
  type InnerMindAnalysisRow,
} from '@/lib/egoOkInnerMind';
import {
  buildLifePositionAnalysisBundle,
  buildLifePositionOverviewSummary,
} from '@/lib/egoOkLifePositionAnalysis';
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

function innerClientExamples(rows: InnerMindAnalysisRow[]): ClientTherapyExampleItem[] {
  let picks = [...rows]
    .filter((r) => r.gapPct >= 6)
    .sort((a, b) => b.gapPct - a.gapPct)
    .slice(0, 3);
  if (picks.length === 0 && rows[0]) picks = [rows[0]];

  return picks.map((row) => ({
    title: `${row.egoId} 겉·속(${formatInnerMindCounselFlowChip(row)}) 맞추기`,
    playbook: {
      purpose: `${row.egoShort} 축에서 겉(이고)과 속(오케이) 차이를 인식하고, 역할 피로·찜찜함을 줄이는 연습입니다.`,
      steps: [
        `최근 「겉으로는 … 속으로는 …」였던 ${row.egoShort} 상황을 하나만 떠올립니다.`,
        `겉에서 보인 말·태도와 속의 기분을 각각 한 줄로 적습니다.`,
        row.counselPoints[0] ?? '상담사와 차이가 큰 축을 확인하고, 이번 주에 바꿀 말·행동 한 가지를 정합니다.',
        '실천 후 편안함(0~10)과 상대 반응을 한두 문장으로 기록해 다음 면담에 가져옵니다.',
      ],
    },
  }));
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

function polarityClientExamples(focus: EgogramPolarityRow[]): ClientTherapyExampleItem[] {
  const picks = focus.slice(0, 3);
  if (picks.length === 0) {
    return [
      {
        title: '긍정 기능 유지 점검',
        playbook: {
          purpose: '부정 비율이 권장 안에 있을 때, 각 자아의 긍정·강점을 의식적으로 유지합니다.',
          steps: [
            '이번 주 잘 쓰인 자아(CP·NP·A·FC·AC 중 하나)를 하나 고릅니다.',
            '그때 도움이 된 말·행동을 한 줄로 적습니다.',
            '비슷한 상황에서 한 번 더 써 봅니다.',
            '느낌을 한 줄 기록합니다.',
          ],
        },
      },
    ];
  }
  return picks.map((row) => ({
    title: `${row.id} 부정 ${row.negativePct}% — ${row.remedies[0]?.slice(0, 28) ?? '조절'} 연습`,
    playbook: {
      purpose: `${row.id} 축 부정 진술 동의가 높을 때, 아래 대책을 짧게 실천합니다.`,
      steps: [
        `상담사와 ${row.id} 부정 ${row.negativePct}% 구간을 확인합니다.`,
        row.remedies[0] ?? '부정 반응이 나올 만한 상황을 한 가지 적습니다.',
        row.remedies[1] ?? '대안 말·행동을 한 문장으로 연습합니다.',
        '실천 후 변화를 한두 문장으로 기록합니다.',
      ],
    },
  }));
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
        playbook: {
          purpose: `인생태도 「${kind}」에 맞춰 자기(I)·타인(U) 축 중 한 가지를 이번 주에 조절합니다.`,
          steps: [
            '상담사와 손볼 축(자기/타인)을 하나만 고릅니다.',
            '그 축에서 바꿀 말·행동·태도를 한 문장으로 적습니다.',
            '이번 주 일정에 넣고 한 번 실행합니다.',
            '실행 후 기분·관계 변화를 한두 문장으로 기록합니다.',
          ],
        },
      },
    ],
  };
}