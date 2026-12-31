import type { ClientTherapyExampleItem } from '@/lib/egoOkSelfHelpTherapyRecommended';

/** 자율치료 therapyPrintScopeId 하위 인쇄 블록 id */
export function buildTherapySubPrintBlockIds(
  therapyPrintScopeId: string,
  example: Pick<ClientTherapyExampleItem, 'playbook'>,
): string[] {
  const ids = [`${therapyPrintScopeId}-practice`, `${therapyPrintScopeId}-effects`];
  if (example.playbook.scenarios.length > 0) {
    ids.splice(1, 0, `${therapyPrintScopeId}-scenarios`);
  }
  return ids;
}

export function buildTherapySubPrintBlockIdsForExamples(
  therapyPrintScopeId: string,
  examples: Pick<ClientTherapyExampleItem, 'playbook'>[],
): string[] {
  const merged = new Set<string>();
  for (const example of examples) {
    for (const id of buildTherapySubPrintBlockIds(therapyPrintScopeId, example)) {
      merged.add(id);
    }
  }
  return Array.from(merged);
}