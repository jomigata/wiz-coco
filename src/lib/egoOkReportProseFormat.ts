/**
 * 이고-오케 상담 리포트(탭 1~10) 본문 가독성 후처리.
 * 문장부호 · 가운뎃점 목록 · 공백 · 진단/행동 분리.
 */

import { applyPlus243StageWording } from '@/lib/egoOkPlus243StageWording';

export type ReportProseStructure = {
  /** 연속 문단(진단·설명) */
  diagnosis: string;
  /** 행동 지침·실천 항목 */
  bullets: string[];
};

/** 연속 공백 1칸, 앞뒤 trim */
export function collapseReportWhitespace(text: string): string {
  return text.replace(/\u00a0/g, ' ').replace(/\s{2,}/g, ' ').trim();
}

/** 『A』 『B』 → 『A』, 『B』 */
export function normalizeReportBookQuotes(text: string): string {
  return text.replace(/(』)\s+(?=『)/g, '$1, ');
}

/** 종결 어미 뒤 쉼표 → 마침표, 「입니다, 그리고」 분리 */
export function normalizeReportTerminalPunctuation(text: string): string {
  let t = text;
  t = t.replace(/(입니다|합니다|됩니다|있습니다|하세요|십시오),/g, '$1.');
  t = t.replace(/(입니다|합니다|됩니다|있습니다),\s*그리고\s+/g, '$1. ');
  t = t.replace(/(입니다|합니다|됩니다|있습니다)\.\s*그리고\s+/g, '$1. ');
  t = t.replace(/,\s*그리고\s+/g, '. ');
  return t;
}

/** 줄글 속 나열용 `, ·` / 문장 뒤 `·` → 줄바꿈 + 불릿 */
export function expandReportInlineListMarkers(text: string): string {
  let t = text;
  t = t.replace(/,\s*·\s*/g, '\n• ');
  t = t.replace(/([.!?…])\s+·\s+/g, '$1\n• ');
  t = t.replace(/(니다|요)\.\s+·\s+/g, '$1.\n• ');
  // 한 줄에만 있는 연속 ` · ` 행동 나열(문장 종결 뒤)
  t = t.replace(
    /([.!?…])(\s+)([^·\n]+?)\s+·\s+([^·\n]+?)\s+·\s+([^\n.!?]+[.!?]?)/g,
    (_, end, _sp, _a, b, c) => `${end}\n• ${b.trim()}\n• ${c.trim()}`,
  );
  return t;
}

export function normalizeReportProse(text: string): string {
  if (!text?.trim()) return '';
  let t = text.replace(/\r\n/g, '\n');
  t = normalizeReportBookQuotes(t);
  t = normalizeReportTerminalPunctuation(t);
  t = expandReportInlineListMarkers(t);
  t = t
    .split('\n')
    .map((line) => collapseReportWhitespace(line))
    .join('\n');
  t = applyPlus243StageWording(t);
  return collapseReportWhitespace(t.replace(/\n{3,}/g, '\n\n'));
}

function isBulletLine(line: string): boolean {
  const t = line.trim();
  return /^[•·]\s/.test(t) || /^[-–]\s/.test(t);
}

function stripBulletPrefix(line: string): string {
  return line.trim().replace(/^[•·\-–]\s*/, '');
}

/** 정규화 후 진단 문단과 불릿 목록 분리 */
export function parseReportProseStructure(raw: string): ReportProseStructure {
  const normalized = normalizeReportProse(raw);
  if (!normalized) return { diagnosis: '', bullets: [] };

  const lines = normalized.split(/\n+/).map((l) => l.trim()).filter(Boolean);
  const bullets: string[] = [];
  const proseLines: string[] = [];

  for (const line of lines) {
    if (isBulletLine(line)) {
      bullets.push(stripBulletPrefix(line));
    } else {
      proseLines.push(line);
    }
  }

  if (!bullets.length && proseLines.length === 1) {
    const single = proseLines[0]!;
    const parts = single.split(/\s+·\s+(?=[『가-힣])/);
    if (parts.length >= 2 && parts.every((p) => /[.!?…]$/.test(p.trim()) || p.length > 12)) {
      const [head, ...rest] = parts;
      const headEndsSentence = /[.!?…]$/.test(head.trim());
      if (headEndsSentence && rest.length >= 2) {
        return {
          diagnosis: head.trim(),
          bullets: rest.map((r) => r.trim()),
        };
      }
    }
  }

  const diagnosis = proseLines.join(' ').trim();
  return { diagnosis, bullets };
}

/** 부정 우선 뒤 4~6단계 강점 문장이 이어질 때 「맞춥니다. ○○」 → 「맞춤으로써, ○○」 */
export function bridgeEnergyStepToStrengthHintInProse(text: string): string {
  return text.replace(
    /([A-Z]{2}) 단계·에너지는 그다음에 한 단계 맞춥니다\.\s+/g,
    '$1 단계·에너지는 그다음에 한 단계 맞춤으로써, ',
  );
}

/** 리포트 카드용: 설명은 마침표로 이어 붙이고, `•` 줄은 줄바꿈으로 유지 */
export function joinReportNoteLines(lines: string[]): string {
  const proseChunks: string[] = [];
  const bulletLines: string[] = [];

  for (const line of lines) {
    const t = line.trim();
    if (!t) continue;
    if (/^[•·]/.test(t)) {
      const body = stripBulletPrefix(t);
      if (body) bulletLines.push(`• ${body}`);
      continue;
    }
    proseChunks.push(t);
  }

  const sentences = proseChunks
    .flatMap((line) => line.split(/(?<=[.。])\s+/))
    .map((part) => part.trim().replace(/[.。]$/, ''))
    .filter(Boolean);

  let diagnosis = sentences
    .map((s) => (s.endsWith('!') || s.endsWith('?') ? s : `${s}.`))
    .join(' ');

  diagnosis = bridgeEnergyStepToStrengthHintInProse(diagnosis);

  if (!bulletLines.length) return diagnosis;
  if (!diagnosis) return bulletLines.join('\n');
  return `${diagnosis}\n${bulletLines.join('\n')}`;
}