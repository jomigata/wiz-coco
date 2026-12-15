import type { EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';
import {
  EGO_SCALE_PATTERN_ORDER,
  isPlus243RecommendedStage,
  plus243TierToAscii,
  rawScoreToPlus243Tier,
  type Pattern243Plus,
} from '@/lib/egogram243Plus';
import { egogramContourShortLabel } from '@/lib/egoOkEgogramContour';
import { isDeficitStage, isExcessStage } from '@/lib/egogramManualNineStage';
import {
  buildPlus243CounselBrief,
  type CounselScaleRow,
  type CounselTopic,
  type Plus243CounselBrief,
} from '@/lib/egoOkPlus243CounselBrief';

export type CounselPageTopic = {
  title: string;
  label: string;
  /** 핵심 현상 */
  phenomenon: string;
  /** 원인·역동 (선택) */
  dynamics?: string;
  /** 상담 포인트 — 질문은 「」로 감싸 두면 화면에서 강조됩니다 */
  counselPoint: string;
  /** 심화 주제 여부 */
  extended?: boolean;
};

export type CounselDynamicsMemo = {
  title: string;
  body: string;
};

export type Plus243CounselPage = {
  patternCode: string;
  formLabel: string;
  profileLine: string;
  peakLine: string;
  weakLine: string;
  adjustPrinciple: string;
  summary: string;
  topics: CounselPageTopic[];
  dynamicsMemos: CounselDynamicsMemo[];
};

function profileLine(egogram: readonly EgoOkScaleScore[]): string {
  const byId = Object.fromEntries(egogram.map((s) => [s.id, s]));
  return EGO_SCALE_PATTERN_ORDER.flatMap((id) => {
    const scale = byId[id];
    if (!scale) return [];
    const tier = rawScoreToPlus243Tier(scale.raw);
    return [`${id} ${scale.raw}(${plus243TierToAscii(tier)})`];
  }).join(' · ');
}

function peakWeakLines(scales: CounselScaleRow[]): { peak: string; weak: string } {
  const maxStage = Math.max(...scales.map((row) => row.stage));
  const minStage = Math.min(...scales.map((row) => row.stage));
  const highs = scales.filter((row) => row.stage === maxStage);
  const lows = scales.filter((row) => row.stage === minStage);
  const peak =
    highs.length > 1
      ? `주력 에너지: ${highs.map((row) => `${row.id}(${row.stage}단계)`).join(' · ')} (같은 높이)`
      : `주력 에너지: ${highs[0]!.id}(${highs[0]!.stage}단계)`;
  const weak =
    lows.length > 1
      ? `상대적 취약: ${lows.map((row) => `${row.id}(${row.stage}단계)`).join(' · ')} (같은 낮이)`
      : `상대적 취약: ${lows[0]!.id}(${lows[0]!.stage}단계)`;
  return { peak, weak };
}

function stageRow(scales: CounselScaleRow[], id: EgoScaleId): CounselScaleRow | undefined {
  return scales.find((row) => row.id === id);
}

function enrichTopic(
  topic: CounselTopic,
  scales: CounselScaleRow[],
  brief: Plus243CounselBrief,
): CounselPageTopic {
  const base: CounselPageTopic = {
    title: topic.title,
    label: topic.label,
    phenomenon: topic.evidence,
    counselPoint: topic.counsel,
  };

  if (topic.title.includes('표현·즐거움(FC)') && topic.title.includes('올리기')) {
    const fc = stageRow(scales, 'FC');
    const np = stageRow(scales, 'NP');
    const ac = stageRow(scales, 'AC');
    return {
      ...base,
      phenomenon:
        '자기표현과 놀이·즐거움 에너지가 낮아 겉으로 위축되거나 닫혀 보이기 쉽습니다.',
      dynamics:
        np && ac
          ? `${np.id}(${np.stage}단계) 돌봄·${ac.id}(${ac.stage}단계) 맞춤이 주변에서 잘 보이는 가운데, 자발적 욕구·즐거움을 여는 FC가 저활성에 머물 때 나타나기 쉽습니다.`
          : undefined,
      counselPoint: [
        '「언제 마음이 막히는지」「작은 즐거움을 어디에 둘지」를 함께 탐색합니다.',
        '거창한 변화 대신 표현·즐거움을 딱 한 단계만 키우는 작은 시도에 초점을 맞춥니다.',
      ].join(' '),
    };
  }

  if (topic.title.includes('표현·즐거움(FC)') && topic.title.includes('배려·맞춤(AC)')) {
    const fc = stageRow(scales, 'FC');
    const ac = stageRow(scales, 'AC');
    return {
      ...base,
      phenomenon:
        fc && ac
          ? `타인에 대한 배려·맞춤(${ac.id} ${ac.stage}단계)에 비해 내면의 자발성·즐거움(${fc.id} ${fc.stage}단계)이 상대적으로 약합니다.`
          : base.phenomenon,
      dynamics:
        '상대를 맞추고 배려하는 과정에서 자신의 감정이나 욕구(FC)를 뒤로 미루고 있는지 살펴봅니다.',
      counselPoint:
        'AC를 무조건 줄이기보다, 배려·맞춤을 유지하면서 「내가 편하고 즐거운 지점을 작게 덧붙이는 방식」으로 균형을 잡도록 돕습니다.',
    };
  }

  if (topic.title.includes('성인 자아') || (topic.title.includes('A') && topic.title.includes('조율'))) {
    const adult = brief.pairs.find((row) => row.id === 'A');
    if (adult) {
      return {
        ...base,
        dynamics: adult.influence,
        counselPoint: adult.counsel,
      };
    }
  }

  if (topic.title.includes('규칙') && topic.title.includes('돌봄')) {
    const cpNp = brief.pairs.find((row) => row.id === 'CP-NP');
    if (cpNp && topic.label === cpNp.stages) {
      return { ...base, dynamics: cpNp.influence, counselPoint: cpNp.counsel };
    }
  }

  return {
    ...base,
    counselPoint: [topic.evidence, topic.counsel].filter(Boolean).join(' '),
  };
}

function buildExtendedTopics(scales: CounselScaleRow[]): CounselPageTopic[] {
  const extra: CounselPageTopic[] = [];
  const np = stageRow(scales, 'NP');
  const fc = stageRow(scales, 'FC');
  const cp = stageRow(scales, 'CP');
  const a = stageRow(scales, 'A');

  if (np && np.stage >= 6 && fc && isDeficitStage(fc.stage)) {
    extra.push({
      title: '돌봄·공감(NP) 과부하 점검',
      label: `NP ${np.stage}단계 · FC ${fc.stage}단계`,
      extended: true,
      phenomenon: '공감과 돌봄 강점이 큰 만큼, 타인을 챙기느라 본인의 FC 에너지가 소진되기 쉽습니다.',
      dynamics: '「챙기는 역할」이 익숙할수록 자기 즐거움·표현은 더 뒤로 밀릴 수 있습니다.',
      counselPoint:
        '「누구를 챙기다 본인이 지친 순간」을 짚고, 돌봄을 유지할지·한 번 쉴지를 FC와 함께 한 줄로 정합니다.',
    });
  }

  if (
    cp &&
    a &&
    isPlus243RecommendedStage(cp.stage) &&
    isPlus243RecommendedStage(a.stage) &&
    fc &&
    isDeficitStage(fc.stage)
  ) {
    extra.push({
      title: '기준·조율(CP·A)로 FC 키우기',
      label: `CP ${cp.stage} · A ${a.stage} · FC ${fc.stage}`,
      extended: true,
      phenomenon: 'CP와 A가 권장 구간에서 안정적으로 작동해, 변화를 정리할 기반은 있습니다.',
      dynamics: 'FC가 커질 때 CP의 지나친 자기검열이나 비판으로 다시 누르지 않도록 조율이 필요합니다.',
      counselPoint:
        'A로 「이번 주 FC 한 단계 실천」을 한 문장으로 정한 뒤, CP는 「해야 한다」보다 「해도 된다」는 말로 지지합니다.',
    });
  }

  if (cp && isExcessStage(cp.stage) && !scales.some((row) => row.id === 'CP' && row.action.startsWith('lower'))) {
    extra.push({
      title: '비판·통제(CP) 한 단계 내리기',
      label: `CP ${cp.stage}단계 · ${cp.bandLabel}`,
      extended: true,
      phenomenon: cp.focus,
      counselPoint:
        '「비판이 먼저 나오던 장면」을 짚고, 말하기 전에 한 박자 쉬어 CP를 한 단계만 낮추는 연습을 합니다.',
    });
  }

  return extra;
}

function buildDynamicsMemos(brief: Plus243CounselBrief): CounselDynamicsMemo[] {
  const memos: CounselDynamicsMemo[] = [];
  for (const pair of brief.pairs) {
    if (!pair.attention) continue;
    memos.push({
      title: pair.title,
      body: `${pair.influence} → ${pair.counsel}`,
    });
  }
  const urgent = brief.scales.filter((row) => row.action === 'raise-urgent');
  if (urgent.length) {
    memos.push({
      title: '회기 주의',
      body: `${urgent.map((row) => row.id).join(' · ')}는 매우 낮습니다. 과잉 비교보다 한 단계 키우기부터 다룹니다.`,
    });
  }
  memos.push({
    title: '표기 기준',
    body: '상담 카드는 9단계(1~9)를 기준으로 읽습니다. 그래프 옆 원점수·등급(B, B⁺ 등)은 검사 근거 확인용입니다.',
  });
  return memos;
}

export function buildPlus243CounselPage(
  egogram: readonly EgoOkScaleScore[],
  pattern243Plus: Pattern243Plus,
): Plus243CounselPage {
  const brief = buildPlus243CounselBrief(egogram);
  const { peak, weak } = peakWeakLines(brief.scales);
  const form = egogramContourShortLabel([...egogram]);

  const coreTopics = brief.topics.map((topic) => enrichTopic(topic, brief.scales, brief));
  const extended = buildExtendedTopics(brief.scales).filter(
    (extra) => !coreTopics.some((core) => core.title === extra.title),
  );

  return {
    patternCode: pattern243Plus.codeAscii,
    formLabel: form,
    profileLine: profileLine(egogram),
    peakLine: peak,
    weakLine: weak,
    adjustPrinciple:
      '급격한 성격 변화보다, 약한 축을 한 단계 올리거나 과한 축을 한 단계 내리는 현실적인 조정을 목표로 합니다.',
    summary: brief.summary,
    topics: [...coreTopics, ...extended],
    dynamicsMemos: buildDynamicsMemos(brief),
  };
}