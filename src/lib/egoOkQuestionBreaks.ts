/** 편집용 `@` · 저장용 `\n` — 선택적 고정 줄바꿈 */
export const EGO_OK_OPTIONAL_BREAK = '@';

export function hasOptionalLineBreak(text: string): boolean {
  return text.includes(EGO_OK_OPTIONAL_BREAK) || text.includes('\n');
}

export function applyOptionalLineBreaks(text: string): string {
  return text.replace(/@/g, '\n');
}

export function collapseOptionalLineBreaks(text: string): string {
  return text.replace(/@/g, ' ').replace(/\n+/g, ' ').replace(/\s+/g, ' ').trim();
}

/** canonical(JSON) → items-96 저장 형식 */
export function canonicalTextToStored(text: string): string {
  return applyOptionalLineBreaks(text);
}

export function commaSpaceIndices(text: string): number[] {
  const positions: number[] = [];
  for (let i = 0; i < text.length - 1; i += 1) {
    if (text[i] === ',' && text[i + 1] === ' ') positions.push(i);
  }
  return positions;
}

export function countCommaSpaces(text: string): number {
  return commaSpaceIndices(text).length;
}

export function breakAfterCommaAt(text: string, commaAt: number): string {
  return `${text.slice(0, commaAt + 1)}\n${text.slice(commaAt + 2)}`;
}

/** 쉼표(, ) 1개일 때만 그 뒤 줄바꿈 (문항 규칙: 문장당 쉼표 1개) */
export function applyCommaBreakForTwoLines(text: string): string | null {
  const indices = commaSpaceIndices(text);
  if (indices.length !== 1) return null;
  return breakAfterCommaAt(text, indices[0]);
}

/** 2줄·단어(공백) 경계 — 쉼표 줄바꿈이 3줄 이상일 때 대체 */
export function applyBalancedTwoLineBreak(text: string, lineMax: number): string | null {
  const collapsed = collapseOptionalLineBreaks(text);
  if (lineMax < 8 || collapsed.length <= lineMax) return collapsed;

  const spaces: number[] = [];
  for (let i = 0; i < collapsed.length; i += 1) {
    if (collapsed[i] === ' ') spaces.push(i);
  }
  if (spaces.length === 0) return null;

  let bestAt = -1;
  let bestDiff = Infinity;
  for (const sp of spaces) {
    const line1Len = sp;
    const line2Len = collapsed.length - sp - 1;
    if (line1Len > lineMax || line2Len > lineMax) continue;
    const diff = Math.abs(line1Len - line2Len);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestAt = sp;
    }
  }
  if (bestAt < 0) {
    const mid = Math.floor(collapsed.length / 2);
    let fallback = spaces.find((s) => s >= mid - 4 && s <= mid + 8);
    if (fallback == null) fallback = spaces[Math.floor(spaces.length / 2)];
    bestAt = fallback;
  }
  return `${collapsed.slice(0, bestAt)}\n${collapsed.slice(bestAt + 1)}`;
}

/** 뷰포트 너비(17px 고딕) 기준 대략적 한 줄 글자 수 */
export function estimateCharsPerLine(widthPx: number): number {
  if (widthPx <= 0) return 42;
  return Math.max(14, Math.floor(widthPx / 19));
}

function commaSegments(text: string): string[] {
  const parts = text.split(', ');
  if (parts.length === 1) return [text];
  return parts.map((p, i) => (i < parts.length - 1 ? `${p},` : p));
}

function splitTwoBalancedAtSpace(text: string, lineMax: number): string {
  let bestAt = -1;
  let bestDiff = Infinity;
  for (let i = 0; i < text.length; i += 1) {
    if (text[i] !== ' ') continue;
    const line1Len = i;
    const line2Len = text.length - i - 1;
    if (!line1Len || !line2Len) continue;
    if (line1Len > lineMax || line2Len > lineMax) continue;
    const diff = Math.abs(line1Len - line2Len);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestAt = i;
    }
  }
  if (bestAt < 0) {
    const mid = Math.floor(text.length / 2);
    const space = text.indexOf(' ', mid);
    if (space > 0) return `${text.slice(0, space)}\n${text.slice(space + 1)}`;
    return text;
  }
  return `${text.slice(0, bestAt)}\n${text.slice(bestAt + 1)}`;
}

/**
 * 쉼표 단위로 2줄을 우선 구성하고, 줄당 lineMax를 넘으면 3줄 이상(의미 단위 유지).
 * 저장 빌드와 동일 규칙 — `scripts/ego-ok-reading-wrap.mjs`
 */
export function applyCommaParagraphReflow(text: string, lineMax: number): string {
  const collapsed = collapseOptionalLineBreaks(text);
  if (lineMax < 8) return collapsed;

  const indices = commaSpaceIndices(collapsed);
  if (indices.length === 1) {
    const c = indices[0];
    const line1 = collapsed.slice(0, c + 1);
    const line2 = collapsed.slice(c + 2);
    if (line1.length <= lineMax && line2.length <= lineMax) {
      return breakAfterCommaAt(collapsed, c);
    }
  } else if (indices.length > 1) {
    let bestComma = -1;
    let bestDiff = Infinity;
    for (const c of indices) {
      const line1 = collapsed.slice(0, c + 1);
      const line2 = collapsed.slice(c + 2);
      if (line1.length > lineMax || line2.length > lineMax) continue;
      const diff = Math.abs(line1.length - line2.length);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestComma = c;
      }
    }
    if (bestComma >= 0) return breakAfterCommaAt(collapsed, bestComma);
  }

  const segments = commaSegments(collapsed);
  if (segments.length === 1) {
    if (collapsed.length <= lineMax) return collapsed;
    return splitTwoBalancedAtSpace(collapsed, lineMax);
  }

  const lines: string[] = [];
  let current = '';
  for (const seg of segments) {
    const joiner = current ? ' ' : '';
    const candidate = `${current}${joiner}${seg}`;
    if (!current || candidate.length <= lineMax) {
      current = candidate;
    } else {
      lines.push(current);
      current = seg;
    }
  }
  if (current) lines.push(current);
  return lines.join('\n');
}
