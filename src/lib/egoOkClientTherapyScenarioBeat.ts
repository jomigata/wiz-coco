import type { ClientTherapyScenarioBeat } from '@/lib/egoOkClientTherapyPracticalScenarios';

export type NormalizedScenarioBeat = {
  speaker?: string;
  direction?: string;
  line?: string;
};

function stripWrappingQuotes(line: string): string {
  const t = line.trim();
  if ((t.startsWith('「') && t.endsWith('」')) || (t.startsWith('"') && t.endsWith('"'))) {
    return t.slice(1, -1).trim();
  }
  return t;
}

function parseTextIntoDirectionAndLine(raw: string): { direction?: string; line?: string } {
  const trimmed = raw.trim();
  if (!trimmed) return {};

  const onlyParen = trimmed.match(/^\(([^)]*)\)$/);
  if (onlyParen) return { direction: onlyParen[1].trim() };

  let direction: string | undefined;
  let rest = trimmed;
  const leadParen = rest.match(/^\(([^)]+)\)\s*/);
  if (leadParen) {
    direction = leadParen[1].trim();
    rest = rest.slice(leadParen[0].length).trim();
  }

  if (!rest) return { direction };

  const innerOnly = rest.match(/^\(([^)]*)\)$/);
  if (innerOnly && !direction) return { direction: innerOnly[1].trim() };

  return { direction, line: stripWrappingQuotes(rest) };
}

/** 실전예제 한 줄 — 지문·대사 분리 (상황 이해용) */
export function normalizeScenarioBeat(beat: ClientTherapyScenarioBeat): NormalizedScenarioBeat {
  if (beat.direction !== undefined || beat.line !== undefined) {
    return {
      speaker: beat.speaker,
      direction: beat.direction?.trim() || undefined,
      line: beat.line?.trim() || undefined,
    };
  }

  const text = beat.text?.trim() ?? '';
  if (!beat.speaker) {
    const parsed = parseTextIntoDirectionAndLine(text);
    return { direction: parsed.direction, line: parsed.line };
  }

  const parsed = parseTextIntoDirectionAndLine(text);
  return {
    speaker: beat.speaker,
    direction: parsed.direction,
    line: parsed.line,
  };
}

export function displayScenarioSpeakerLabel(speaker?: string): string | undefined {
  if (!speaker) return undefined;
  if (speaker === '상대자') return '상대';
  if (speaker === '내담자') return '나';
  return speaker;
}