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

/** 대표(내담자 자율치료 등)가 선택되면 하위 id는 별도 캔버스에 두지 않음 */
export function filterSelectedBlockIdsForPrint(
  selectedIds: Set<string>,
  parentChildren: Map<string, string[]>,
): string[] {
  const suppressed = new Set<string>();
  for (const [parentId, children] of Array.from(parentChildren.entries())) {
    if (!selectedIds.has(parentId)) continue;
    for (const childId of children) suppressed.add(childId);
  }
  return Array.from(selectedIds).filter((id) => !suppressed.has(id));
}