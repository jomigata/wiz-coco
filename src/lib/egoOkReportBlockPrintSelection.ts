/** 대표 선택 시 사용자가 끈 하위 블록 id (접기/펼침 후에도 유지) */
export type ParentChildPrintOverrides = Map<string, Set<string>>;

export function findPrintParentIdForChild(
  childId: string,
  parentChildren: Map<string, string[]>,
): string | null {
  for (const [parentId, children] of Array.from(parentChildren.entries())) {
    if (children.includes(childId)) return parentId;
  }
  return null;
}

export function getChildPrintOverrideSet(
  overrides: ParentChildPrintOverrides,
  parentId: string,
): Set<string> {
  let set = overrides.get(parentId);
  if (!set) {
    set = new Set();
    overrides.set(parentId, set);
  }
  return set;
}

export function applyParentChildPrintCascade(
  parentId: string,
  selected: boolean,
  next: Set<string>,
  parentChildren: Map<string, string[]>,
  overrides: ParentChildPrintOverrides,
): void {
  const children = parentChildren.get(parentId);
  if (!children?.length) return;
  if (!selected) {
    for (const childId of children) next.delete(childId);
    return;
  }
  const off = overrides.get(parentId);
  for (const childId of children) {
    if (off?.has(childId)) continue;
    next.add(childId);
  }
}