import type { ClientTherapyExampleItem } from '@/lib/egoOkSelfHelpTherapyRecommended';
import { collectClientTherapyTermsForExample } from '@/lib/egoOkClientTherapyTermPopups';

/** 실천 주제가 같은 치료 도구 묶음이면 하나의 「진행 방법」으로 통합 */
export function clientTherapyTopicMergeKey(example: ClientTherapyExampleItem): string {
  const terms = collectClientTherapyTermsForExample(example);
  if (terms.length > 0) {
    return `tools:${[...terms].sort().join('\u0001')}`;
  }
  const norm = example.title
    .replace(/\u2026$/, '')
    .replace(/\s+/g, '')
    .replace(/[「」『』]/g, '')
    .toLowerCase();
  return `title:${norm}`;
}

function mergePlaybooks(a: ClientTherapyExampleItem, b: ClientTherapyExampleItem): ClientTherapyExampleItem['playbook'] {
  const purpose =
    a.playbook.purpose === b.playbook.purpose
      ? a.playbook.purpose
      : `${a.playbook.purpose} ${b.playbook.purpose}`.trim();
  const topicSummary =
    a.playbook.topicSummary === b.playbook.topicSummary
      ? a.playbook.topicSummary
      : `${a.playbook.topicSummary} ${b.playbook.topicSummary}`.trim();
  const topicDetail =
    a.playbook.topicDetail === b.playbook.topicDetail
      ? a.playbook.topicDetail
      : `${a.playbook.topicDetail}\n\n${b.playbook.topicDetail}`.trim();
  const whySelfHelp =
    a.playbook.whySelfHelp === b.playbook.whySelfHelp
      ? a.playbook.whySelfHelp
      : `${a.playbook.whySelfHelp} ${b.playbook.whySelfHelp}`.trim();
  const egoTherapyImpact =
    a.playbook.egoTherapyImpact === b.playbook.egoTherapyImpact
      ? a.playbook.egoTherapyImpact
      : `${a.playbook.egoTherapyImpact} ${b.playbook.egoTherapyImpact}`.trim();
  const expectedEffects = [...a.playbook.expectedEffects];
  for (const line of b.playbook.expectedEffects) {
    if (!expectedEffects.includes(line)) expectedEffects.push(line);
  }
  const steps = [...a.playbook.steps];
  for (const step of b.playbook.steps) {
    if (!steps.includes(step)) steps.push(step);
  }
  const scenarios = [...a.playbook.scenarios];
  const scenarioKeys = new Set(scenarios.map((s) => `${s.mode}\u0001${s.heading}`));
  for (const sc of b.playbook.scenarios) {
    const key = `${sc.mode}\u0001${sc.heading}`;
    if (!scenarioKeys.has(key)) {
      scenarioKeys.add(key);
      scenarios.push(sc);
    }
  }
  return {
    purpose,
    topicSummary,
    topicDetail,
    whySelfHelp,
    egoTherapyImpact,
    expectedEffects: expectedEffects.slice(0, 5),
    steps: steps.slice(0, 6),
    scenarios: scenarios.slice(0, 4),
  };
}

function mergeTwoClientTherapyExamples(
  kept: ClientTherapyExampleItem,
  next: ClientTherapyExampleItem,
): ClientTherapyExampleItem {
  const title =
    kept.title.length <= next.title.length ? kept.title : next.title;
  return {
    title,
    playbook: mergePlaybooks(kept, next),
  };
}

export function mergeSimilarClientTherapyExamples(
  examples: ClientTherapyExampleItem[],
): ClientTherapyExampleItem[] {
  const merged: ClientTherapyExampleItem[] = [];
  for (const ex of examples) {
    const key = clientTherapyTopicMergeKey(ex);
    const idx = merged.findIndex((m) => clientTherapyTopicMergeKey(m) === key);
    if (idx >= 0) {
      merged[idx] = mergeTwoClientTherapyExamples(merged[idx], ex);
    } else {
      merged.push(ex);
    }
  }
  return merged;
}