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
): ClientBookletProfile {
  const validity = report.validity;
  const okById = Object.fromEntries(report.okgram.map((score) => [score.id, score.raw]));

  return {
    id: 'session',
    sourceLabel: '이번 검사',
    clientName: clientName.trim() || '이름 미입력',
    reportDate,
    validity: {
      overall: toStatus(validity?.overall),
      imc: toStatus(validity?.imc.status),
      lie: toStatus(validity?.lie.status),
      infreq: toStatus(validity?.infreq.status),
      vrin: toStatus(validity?.vrin.status),
    },
    scales: SCALE_IDS.map((id) => ({
      id,
      raw: report.egogram.find((scale) => scale.id === id)?.raw ?? 0,
    })),
    ok: {
      selfPlus: okById['I+'] ?? 0,
      selfMinus: okById['I-'] ?? 0,
      otherPlus: okById['U+'] ?? 0,
      otherMinus: okById['U-'] ?? 0,
      position: report.lifePosition.kind,
    },
  };
}
