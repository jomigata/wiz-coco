import type { EgoOkReport } from '@/lib/egoOkScoring';
import type { BookletScaleId, BookletValidityStatus, ClientBookletProfile } from '@/lib/egoOkClientBooklet/types';
import type { ValidityScaleStatus, ValidityTraffic } from '@/lib/egoOkValidity';

function toStatus(status: ValidityTraffic | ValidityScaleStatus | undefined): BookletValidityStatus {
  if (status === 'invalid') return 'invalid';
  if (status === 'caution') return 'caution';
  return 'normal';
}

const SCALE_IDS: BookletScaleId[] = ['CP', 'NP', 'A', 'FC', 'AC'];

export function profileFromEgoOkReport(
  report: EgoOkReport,
  clientName: string,
  reportDate: string,
  demographics?: { birthYear?: number | null; gender?: string | null },
): ClientBookletProfile {
  const validity = report.validity;
  const okById = Object.fromEntries(report.okgram.map((score) => [score.id, score.raw]));

  return {
    id: 'session',
    sourceLabel: '이번 검사',
    clientName: clientName.trim() || '이름 미입력',
    reportDate,
    birthYear: demographics?.birthYear || null,
    gender: demographics?.gender?.trim() || '',
    validity: {
      overall: toStatus(validity?.overall),
      imc: toStatus(validity?.imc.status),
      lie: toStatus(validity?.lie.status),
      infreq: toStatus(validity?.infreq.status),
      vrin: toStatus(validity?.vrin.status),
      lieScore: validity?.lie.raw ?? 0,
      infreqScore: validity?.infreq.raw ?? 0,
      vrinMismatch: validity?.vrin.mismatchPairs ?? 0,
    },
    scales: SCALE_IDS.map((id) => {
      const scale = report.egogram.find((item) => item.id === id);
      const level = scale?.threeLevel;
      return {
        id,
        raw: scale?.raw ?? 0,
        positive: scale?.positiveRaw ?? 0,
        negative: scale?.negativeRaw ?? 0,
        level: level === 'A' || level === 'B' || level === 'C' ? level : 'C',
      };
    }),
    ok: {
      selfPlus: okById['I+'] ?? 0,
      selfMinus: okById['I-'] ?? 0,
      otherPlus: okById['U+'] ?? 0,
      otherMinus: okById['U-'] ?? 0,
      position: report.lifePosition.judgmentBracket,
    },
  };
}
