import { EGO_ENERGY_DISPLAY_NAMES } from '@/lib/egogramEnergyStageComments';
import { buildEgogramContourSummary } from '@/lib/egoOkEgogramContour';
import { buildInnerMindPairs } from '@/lib/egoOkInnerMind';
import { buildIntegratedTraitSections } from '@/lib/egoOkTraitOverviewSummary';
import type { EgoOkReport, EgoScaleId } from '@/lib/egoOkScoring';
import { EGO_SCALE_PATTERN_ORDER, plus243StageBand, plus243StageBandLabel } from '@/lib/egogram243Plus';
import { buildManualNineStageInsight, buildSelfHelpTherapyScalePlan } from '@/lib/egogramManualNineStage';
import type { ValidityScaleStatus } from '@/lib/egoOkValidity';

export type EgoOkDeckKind = 'result' | 'report';
export type EgoOkDeckAudience = 'client' | 'counselor' | 'both';
export type EgoOkDeckActId = 'trust' | 'whole' | 'scale' | 'life';

export type EgoOkDeckBar = {
  label: string;
  value: number;
  max: number;
};

export type EgoOkDeckPage = {
  id: string;
  no: number;
  actId: EgoOkDeckActId;
  actLabel: string;
  kind: EgoOkDeckKind;
  audience: EgoOkDeckAudience;
  title: string;
  subtitle: string;
  kpis: { label: string; value: string }[];
  bars: EgoOkDeckBar[];
  stage: number | null;
  tableHead: string[];
  tableRows: string[][];
  lead: string;
  summary: string;
  implication: string;
};

const ACT: Record<EgoOkDeckActId, string> = {
  trust: '1막 · 신뢰',
  whole: '2막 · 전체',
  scale: '3막 · 척도',
  life: '4막 · 생활',
};

function pct(raw: number, max: number): string {
  if (max <= 0) return '0%';
  const n = Math.round((raw / max) * 1000) / 10;
  return `${n}%`.replace(/\.0%$/, '%');
}

function signed(n: number): string {
  return n > 0 ? `+${n}` : String(n);
}

function statusKo(status: ValidityScaleStatus): string {
  if (status === 'normal') return '정상';
  if (status === 'caution') return '주의';
  return '해석 보류';
}

function scaleInsight(report: EgoOkReport, id: EgoScaleId) {
  const scale = report.egogram.find((s) => s.id === id)!;
  const entry = report.pattern243Plus.byScale[id];
  const band = plus243StageBand(entry.tier.stage);
  const stages = Object.fromEntries(
    report.egogram.map((s) => [s.id, report.pattern243Plus.byScale[s.id].tier.stage]),
  );
  const manual = buildManualNineStageInsight(
    id,
    scale.raw,
    band === 'normal' ? 'inRange' : band === 'deficit' ? 'low' : 'peak',
    stages,
  );
  return { scale, entry, band, manual };
}

function scalePages(report: EgoOkReport, id: EgoScaleId, resultNo: number): EgoOkDeckPage[] {
  const { scale, entry, band, manual } = scaleInsight(report, id);
  const name = EGO_ENERGY_DISPLAY_NAMES[id];
  const diff = scale.positiveRaw - scale.negativeRaw;
  const bars: EgoOkDeckBar[] = [
    { label: '긍정', value: scale.positiveRaw, max: 25 },
    { label: '부정', value: scale.negativeRaw, max: 25 },
  ];
  const kpis = [
    { label: '긍정', value: pct(scale.positiveRaw, 25) },
    { label: '부정', value: pct(scale.negativeRaw, 25) },
    { label: '합계', value: `${scale.raw}` },
    { label: '243+', value: `${entry.tier.stage}단계` },
  ];
  const tableHead = ['구분', '긍정', '부정', '차이'];
  const tableRows = [
    ['원점수', String(scale.positiveRaw), String(scale.negativeRaw), signed(diff)],
    ['비율', pct(scale.positiveRaw, 25), pct(scale.negativeRaw, 25), pct(diff, 25)],
    ['243+', `${entry.tier.stage}단계`, plus243StageBandLabel(band), '—'],
  ];
  const subtitle = `${name} · ${entry.tier.stage}단계 · 합 ${scale.raw}점`;

  const result: EgoOkDeckPage = {
    id: `${id}-result`,
    no: resultNo,
    actId: 'scale',
    actLabel: ACT.scale,
    kind: 'result',
    audience: 'counselor',
    title: `${id} 결과`,
    subtitle,
    kpis,
    bars,
    stage: entry.tier.stage,
    tableHead,
    tableRows,
    lead: `${id} 합 ${scale.raw}점, 긍정 ${scale.positiveRaw} · 부정 ${scale.negativeRaw}. 에너지는 ${plus243StageBandLabel(band)}입니다.`,
    summary: manual.strengths[0] ?? `${name} 수치를 기준 점수로 둡니다.`,
    implication: manual.cautions[0] ?? '다음 보고 장에서 해석을 잇습니다.',
  };

  const reportPage: EgoOkDeckPage = {
    id: `${id}-report`,
    no: resultNo + 1,
    actId: 'scale',
    actLabel: ACT.scale,
    kind: 'report',
    audience: 'client',
    title: `${id} 보고`,
    subtitle,
    kpis,
    bars,
    stage: entry.tier.stage,
    tableHead,
    tableRows,
    lead: manual.trait,
    summary: manual.strengths[0] ?? `${name}의 강점을 상담에서 먼저 확인합니다.`,
    implication: manual.cautions[0] ?? `${name}의 균형을 다음 장면에서 살핍니다.`,
  };

  return [result, reportPage];
}

export function buildEgoOkTwentyDeck(report: EgoOkReport, clientName?: string): EgoOkDeckPage[] {
  const traits = buildIntegratedTraitSections(report);
  const validity = report.validity;
  const sorted = [...report.egogram].sort((a, b) => b.raw - a.raw);
  const peak = sorted[0];
  const low = sorted[sorted.length - 1];
  const peakTier = report.pattern243Plus.byScale[peak.id];
  const lowTier = report.pattern243Plus.byScale[low.id];
  const pairs = buildInnerMindPairs(report.egogram, report.okgram);
  const notable = [...pairs].sort((a, b) => Math.abs(b.okMinusEgo) - Math.abs(a.okMinusEgo))[0];
  const plans = report.egogram.map((scale) => buildSelfHelpTherapyScalePlan(scale, report.egogram));
  const priority = plans.find((plan) => !plan.inRecommended) ?? plans[0];

  const egoBars: EgoOkDeckBar[] = EGO_SCALE_PATTERN_ORDER.map((id) => {
    const scale = report.egogram.find((s) => s.id === id)!;
    return { label: id, value: scale.raw, max: 50 };
  });

  const pages: EgoOkDeckPage[] = [
    {
      id: 'profile-result',
      no: 1,
      actId: 'trust',
      actLabel: ACT.trust,
      kind: 'result',
      audience: 'counselor',
      title: '기본 · 종합 결과',
      subtitle: clientName ? `${clientName} · 응답 ${report.answeredCount}문항` : `응답 ${report.answeredCount}문항`,
      kpis: [
        { label: '243 패턴', value: report.patternCode || '—' },
        { label: '243+', value: report.pattern243Plus.codeLabel },
        { label: '인생태도', value: report.lifePosition.judgmentBracket },
        { label: '타당도', value: validity?.overallTitle ?? '없음' },
      ],
      bars: egoBars,
      stage: null,
      tableHead: ['척도', '합계', '5단계', '243+'],
      tableRows: EGO_SCALE_PATTERN_ORDER.map((id) => {
        const scale = report.egogram.find((s) => s.id === id)!;
        const entry = report.pattern243Plus.byScale[id];
        return [id, String(scale.raw), scale.fiveLevel, `${entry.tier.stage}단계`];
      }),
      lead: `이고 5척도 합과 243+ ${report.pattern243Plus.codeLabel}를 이 장의 기준 숫자로 둡니다.`,
      summary: traits.contour,
      implication: '숫자 해석은 2막 보고 장에서 이어집니다. 이 장은 결과만 고정합니다.',
    },
    {
      id: 'validity-result',
      no: 2,
      actId: 'trust',
      actLabel: ACT.trust,
      kind: 'result',
      audience: 'counselor',
      title: '타당도 결과',
      subtitle: validity ? validity.overallTitle : '타당도 프로파일 없음',
      kpis: validity
        ? [
            { label: '성실도', value: statusKo(validity.imc.status) },
            { label: '바람직성', value: statusKo(validity.lie.status) },
            { label: '비전형', value: statusKo(validity.infreq.status) },
            { label: '일관성', value: statusKo(validity.vrin.status) },
          ]
        : [{ label: '상태', value: '없음' }],
      bars: [],
      stage: null,
      tableHead: ['지표', '판정', '요지'],
      tableRows: validity
        ? [
            ['IMC', statusKo(validity.imc.status), validity.imc.detail],
            ['L', statusKo(validity.lie.status), validity.lie.detail],
            ['F', statusKo(validity.infreq.status), validity.infreq.detail],
            ['VRIN', statusKo(validity.vrin.status), validity.vrin.detail],
          ]
        : [['—', '—', '저장된 타당도 결과가 없습니다.']],
      lead: validity?.overallSummary ?? '타당도 수치가 없어 해석 신뢰도를 이 장에서 확정하지 않습니다.',
      summary: validity?.counselorNotes[0]?.body ?? '응답 품질을 확인한 뒤 이후 장을 읽습니다.',
      implication: '주의·보류이면 보고 문장보다 재검사 여부를 먼저 판단합니다.',
    },
    {
      id: 'validity-report',
      no: 3,
      actId: 'trust',
      actLabel: ACT.trust,
      kind: 'report',
      audience: 'client',
      title: '검사 태도 보고',
      subtitle: '수검자에게 전할 응답 태도',
      kpis: validity
        ? [
            { label: '종합', value: validity.overallTitle },
            { label: '성실도', value: statusKo(validity.imc.status) },
            { label: '일관성', value: statusKo(validity.vrin.status) },
            { label: '응답', value: String(report.answeredCount) },
          ]
        : [{ label: '종합', value: '확인 필요' }],
      bars: [],
      stage: null,
      tableHead: [],
      tableRows: [],
      lead: validity?.overallSummary ?? '이번 검사의 응답 태도를 함께 확인한 뒤 성격 해석으로 넘어갑니다.',
      summary: '이 장은 점수를 늘리지 않고, 결과를 어느 정도 믿을 수 있는지 말합니다.',
      implication: validity?.counselorNotes[0]?.body ?? '응답이 안정적이면 다음 전체 그림으로 진행합니다.',
    },
    {
      id: 'ktaa-result',
      no: 4,
      actId: 'whole',
      actLabel: ACT.whole,
      kind: 'result',
      audience: 'counselor',
      title: 'KTAA 종합 결과',
      subtitle: '이고 5척도 합계 · 상세 그래프는 KTAA 탭',
      kpis: EGO_SCALE_PATTERN_ORDER.map((id) => {
        const scale = report.egogram.find((s) => s.id === id)!;
        return { label: id, value: String(scale.raw) };
      }),
      bars: egoBars,
      stage: null,
      tableHead: ['척도', '긍정', '부정', '합계'],
      tableRows: EGO_SCALE_PATTERN_ORDER.map((id) => {
        const scale = report.egogram.find((s) => s.id === id)!;
        return [id, String(scale.positiveRaw), String(scale.negativeRaw), String(scale.raw)];
      }),
      lead: `최고 ${peak.id} ${peak.raw}점, 최저 ${low.id} ${low.raw}점입니다.`,
      summary: traits.contour,
      implication: '막대 높이는 결과입니다. 성격 문장은 6·7장 보고에서 읽습니다.',
    },
    {
      id: 'plus-result',
      no: 5,
      actId: 'whole',
      actLabel: ACT.whole,
      kind: 'result',
      audience: 'counselor',
      title: '243+ 프로파일 결과',
      subtitle: '척도별 1~9단계 (243+ 9단계 척도)',
      kpis: [
        { label: 'CP+NP', value: `${report.pattern243Plus.groups.cpNp.tier.stage}단계` },
        { label: 'A(어른)', value: `${report.pattern243Plus.groups.a.tier.stage}단계` },
        { label: 'FC+AC', value: `${report.pattern243Plus.groups.fcAc.tier.stage}단계` },
        { label: '243패턴', value: report.patternCode || '—' },
      ],
      bars: EGO_SCALE_PATTERN_ORDER.map((id) => ({
        label: id,
        value: report.pattern243Plus.byScale[id].tier.stage,
        max: 9,
      })),
      stage: null,
      tableHead: ['척도', '단계', '에너지', '합계'],
      tableRows: EGO_SCALE_PATTERN_ORDER.map((id) => {
        const entry = report.pattern243Plus.byScale[id];
        const scale = report.egogram.find((s) => s.id === id);
        return [
          id,
          `${entry.tier.stage}단계`,
          plus243StageBandLabel(plus243StageBand(entry.tier.stage)),
          scale ? String(scale.raw) : '—',
        ];
      }),
      lead: '각 척도(CP·NP·A·FC·AC)는 1~9단계로 표기합니다. 권장은 4~6단계입니다.',
      summary: '권장구간은 권장 에너지, 부족·과잉은 각 검사 단계(1~9)로 표기합니다.',
      implication: '그룹 합(CP+NP, A, FC+AC)은 개별 척도 장을 열기 전에 보는 결과입니다.',
    },
    {
      id: 'trait-report',
      no: 6,
      actId: 'whole',
      actLabel: ACT.whole,
      kind: 'report',
      audience: 'client',
      title: '종합 성격 보고',
      subtitle: '수검자에게 전할 전체 윤곽',
      kpis: [
        { label: '높은 척도', value: peak.id },
        { label: '낮은 척도', value: low.id },
        { label: '인생태도', value: report.lifePosition.judgmentBracket },
        { label: '243+', value: report.pattern243Plus.codeLabel },
      ],
      bars: egoBars,
      stage: peakTier.tier.stage,
      tableHead: [],
      tableRows: [],
      lead: traits.contour,
      summary: traits.composite,
      implication: traits.dynamics[0] ?? '에너지가 한곳에 몰리면 재배치의 대상으로 봅니다.',
    },
    {
      id: 'energy-report',
      no: 7,
      actId: 'whole',
      actLabel: ACT.whole,
      kind: 'report',
      audience: 'client',
      title: '에너지 보고',
      subtitle: `${peak.id} ${peakTier.tier.stage}단계 · ${low.id} ${lowTier.tier.stage}단계`,
      kpis: [
        { label: '최고', value: `${peak.id} ${peak.raw}` },
        { label: '최저', value: `${low.id} ${low.raw}` },
        { label: '최고 단계', value: `${peakTier.tier.stage}` },
        { label: '최저 단계', value: `${lowTier.tier.stage}` },
      ],
      bars: egoBars,
      stage: peakTier.tier.stage,
      tableHead: [],
      tableRows: [],
      lead: `가장 높이 쓰인 에너지는 ${peak.id} ${EGO_ENERGY_DISPLAY_NAMES[peak.id]}, 상대적으로 낮은 쪽은 ${low.id} ${EGO_ENERGY_DISPLAY_NAMES[low.id]}입니다.`,
      summary: traits.scaleBlocks.find((block) => block.id === peak.id)?.strength || traits.scaleBlocks[0]?.strength || '',
      implication: traits.scaleBlocks.find((block) => block.id === low.id)?.caution || '낮은 척도는 결함보다 쉬고 있는 에너지로 설명합니다.',
    },
  ];

  let no = 8;
  for (const id of EGO_SCALE_PATTERN_ORDER) {
    pages.push(...scalePages(report, id, no));
    no += 2;
  }

  pages.push(
    {
      id: 'ok-result',
      no: 18,
      actId: 'life',
      actLabel: ACT.life,
      kind: 'result',
      audience: 'counselor',
      title: '오케이그램 결과',
      subtitle: `${report.lifePosition.judgmentBracket} · I ${signed(report.okDifference.iDiff)} · U ${signed(report.okDifference.uDiff)}`,
      kpis: report.okgram.map((scale) => ({ label: scale.id, value: String(scale.raw) })),
      bars: report.okgram.map((scale) => ({ label: scale.id, value: scale.raw, max: scale.max })),
      stage: null,
      tableHead: ['척도', '점수', '만점'],
      tableRows: report.okgram.map((scale) => [scale.id, String(scale.raw), String(scale.max)]),
      lead: report.lifePosition.summary,
      summary: `자기 축 차이 ${signed(report.okDifference.iDiff)}점, 타인 축 차이 ${signed(report.okDifference.uDiff)}점.`,
      implication: '인생태도 문장과 속마음 비교는 19장 보고입니다.',
    },
    {
      id: 'inner-report',
      no: 19,
      actId: 'life',
      actLabel: ACT.life,
      kind: 'report',
      audience: 'client',
      title: '인생태도 · 속마음 보고',
      subtitle: report.lifePosition.judgmentBracket,
      kpis: pairs.map((pair) => ({ label: `${pair.egoShort}/${pair.okShort}`, value: signed(pair.okMinusEgo) })),
      bars: pairs.map((pair) => ({
        label: pair.egoShort,
        value: Math.abs(pair.okMinusEgo),
        max: 20,
      })),
      stage: null,
      tableHead: ['겉', '속', '차이', '요지'],
      tableRows: pairs.map((pair) => [pair.egoShort, pair.okShort, signed(pair.okMinusEgo), pair.summary]),
      lead: `인생태도는 ${report.lifePosition.judgmentBracket}입니다. ${report.lifePosition.summary}`,
      summary: notable?.summary ?? '겉모습과 속마음의 차이가 큰 쌍을 먼저 말합니다.',
      implication: notable?.caution || '차이가 작은 쌍은 동일 수준으로 두고, 큰 쌍만 상담 주제로 올립니다.',
    },
    {
      id: 'plan-report',
      no: 20,
      actId: 'life',
      actLabel: ACT.life,
      kind: 'report',
      audience: 'both',
      title: '대책 보고',
      subtitle: priority ? `${priority.scaleId} · ${priority.tierLabel}` : '대책',
      kpis: priority
        ? [
            { label: '우선 척도', value: priority.scaleId },
            { label: '단계', value: String(priority.stage) },
            { label: '권장', value: priority.inRecommended ? '안' : '밖' },
            { label: '243+', value: priority.tierLabel },
          ]
        : [],
      bars: [],
      stage: priority?.stage ?? null,
      tableHead: [],
      tableRows: [],
      lead: priority?.summary ?? '권장 구간을 벗어난 척도를 우선 대책으로 둡니다.',
      summary: priority?.clientTasks[0] ? `오늘 실천: ${priority.clientTasks[0]}` : '수검자가 바로 할 수 있는 한 가지를 정합니다.',
      implication: priority?.counselorTasks[0] ? `상담사: ${priority.counselorTasks[0]}` : '상담사는 우선 척도의 강도를 한 단계만 조정합니다.',
    },
  );

  return pages;
}
