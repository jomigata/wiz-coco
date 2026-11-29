/**
 * 99문항 readingText 줄바꿈 — `build-items-99-final.mjs` 및 문서 기준.
 * 런타임 좁은 화면 보정은 `src/lib/egoOkQuestionBreaks.ts` (동일 규칙 유지).
 */

/** 쉼표 없을 때 한 줄 허용 최대 글자 수 */
export const READING_SINGLE_LINE_MAX = 40;
/** 2줄(또는 줄 단위) 목표 최대 글자 수 */
export const READING_LINE_MAX = 42;

function commaSpacePositions(text) {
  const positions = [];
  for (let i = 0; i < text.length - 1; i += 1) {
    if (text[i] === ',' && text[i + 1] === ' ') positions.push(i);
  }
  return positions;
}

function breakAtCommaSpace(text, commaAt) {
  return `${text.slice(0, commaAt + 1)}\n${text.slice(commaAt + 2)}`;
}

function commaSplitFitsTwoLines(text, commaAt, lineMax = READING_LINE_MAX) {
  const line1 = text.slice(0, commaAt + 1);
  const line2 = text.slice(commaAt + 2);
  return line1.length <= lineMax && line2.length <= lineMax;
}

function commaSegments(text) {
  const parts = text.split(', ');
  if (parts.length === 1) return [text];
  return parts.map((p, i) => (i < parts.length - 1 ? `${p},` : p));
}

/** 쉼표 단위로 줄을 채움 — 2줄 우선, 필요 시 3줄 이상 */
export function packLinesAtCommas(text, lineMax = READING_LINE_MAX) {
  const segments = commaSegments(text);
  if (segments.length === 1) {
    if (text.length <= lineMax) return text;
    return splitTwoBalancedAtSpace(text, lineMax);
  }

  const lines = [];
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

function splitTwoBalancedAtSpace(text, lineMax = READING_LINE_MAX) {
  let bestAt = -1;
  let bestDiff = Infinity;
  for (let i = 0; i < text.length; i += 1) {
    if (text[i] !== ' ') continue;
    const line1 = text.slice(0, i);
    const line2 = text.slice(i + 1);
    if (!line1 || !line2) continue;
    if (line1.length > lineMax || line2.length > lineMax) continue;
    const diff = Math.abs(line1.length - line2.length);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestAt = i;
    }
  }
  if (bestAt < 0) {
    const packed = packLinesAtCommas(text, lineMax);
    if (packed.includes('\n')) return packed;
    const mid = Math.floor(text.length / 2);
    const space = text.indexOf(' ', mid);
    if (space > 0) return `${text.slice(0, space)}\n${text.slice(space + 1)}`;
    return text;
  }
  return `${text.slice(0, bestAt)}\n${text.slice(bestAt + 1)}`;
}

/** 저장용 readingText — 쉼표·@·길이 기준 */
export function wrapReadingText(text) {
  const withBreaks = text.replace(/@/g, '\n');
  if (withBreaks.includes('\n')) return withBreaks.trimEnd();

  const commas = commaSpacePositions(withBreaks);

  if (commas.length === 0) {
    if (withBreaks.length <= READING_SINGLE_LINE_MAX) return withBreaks;
    return splitTwoBalancedAtSpace(withBreaks);
  }

  if (commas.length === 1) {
    const commaAt = commas[0];
    if (commaSplitFitsTwoLines(withBreaks, commaAt)) {
      return breakAtCommaSpace(withBreaks, commaAt);
    }
    return packLinesAtCommas(withBreaks);
  }

  let bestComma = -1;
  let bestCommaDiff = Infinity;
  for (const commaAt of commas) {
    if (!commaSplitFitsTwoLines(withBreaks, commaAt)) continue;
    const line1 = withBreaks.slice(0, commaAt + 1);
    const line2 = withBreaks.slice(commaAt + 2);
    const diff = Math.abs(line1.length - line2.length);
    if (diff < bestCommaDiff) {
      bestCommaDiff = diff;
      bestComma = commaAt;
    }
  }

  if (bestComma >= 0) return breakAtCommaSpace(withBreaks, bestComma);

  return packLinesAtCommas(withBreaks);
}