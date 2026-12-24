import { EGO_OK_QUESTIONS } from '@/data/egoOkQuestions';
import type { EgoOkValidityProfile } from '@/lib/egoOkValidity';
import {
  buildValidityScaleDisplayRows,
  type ValidityScaleDisplayRow,
  type ValidityScaleId,
} from '@/lib/egoOkValidityDisplay';
import { VALIDITY_SCALE_LABELS } from '@/lib/egoOkValidity';

export type ValidityCounselorItemRow = {
  no: number;
  text: string;
  /** 5지선다 1~5, 없으면 null */
  answerRaw: number | null;
  /** 예: 4점 */
  answerChoiceLabel: string | null;
  /** 예: 3점 이하일 때 해당 */
  criterionRule: string;
  /** 기준에 걸리지 않음(통과) */
  withinCriterion: boolean;
};

export type ValidityCounselorVrinPairRow = {
  a: number;
  aText: string;
  b: number;
  bText: string;
  theme: string;
  mismatch: boolean;
  answerA: number | null;
  answerB: number | null;
};

export type ValidityCounselorScaleDetail = {
  row: ValidityScaleDisplayRow;
  fullLabel: string;
  counselorNote: string;
  scoringDetailLine: string;
  itemRows: ValidityCounselorItemRow[];
  vrinPairs: ValidityCounselorVrinPairRow[];
  bankOverview: string;
};

function answerByNo(answers: Record<string, number> | undefined, no: number): number | undefined {
  if (!answers) return undefined;
  const v = answers[String(no - 1)] ?? answers[no - 1];
  return v === undefined ? undefined : v;
}

function questionText(no: number): string {
  return EGO_OK_QUESTIONS.find((q) => q.no === no)?.text.replace(/\n/g, ' ').trim() ?? `${no}번`;
}

export function formatValidityLikertChoice(raw: number): string {
  return `${Math.round(raw)}점`;
}

/** 타당도 지표 상단 — `4. 일관성 (VRIN) - 기준 : 불일치 쌍 …` */
export const VALIDITY_SCALE_CRITERIA_LABEL = ' - 기준 : ';

export function formatValidityScaleCriteriaHeader(fullLabel: string, criteriaDetail: string): string {
  return `${fullLabel}${VALIDITY_SCALE_CRITERIA_LABEL}${criteriaDetail}`;
}

const CRITERION_RULE: Record<'imc' | 'lie' | 'infreq', string> = {
  imc: '3점 이하일 때 해당',
  lie: '2점 이하일 때 해당',
  infreq: '3점 이상일 때 해당',
};

const BANK_OVERVIEW: Record<ValidityScaleId, string> = {
  imc: '99문항 검사 중 IMC(반응 성실도) 전용 타당도 문항으로, 누구나 겪을 법한 일상·정서 경험을 지나치게 부정(1~3점)했는지 봅니다. 집중·무성의·주의 반응 탐지에 쓰입니다.',
  lie: 'L(사회적 바람직성) 전용 문항으로, 흔한 짜증·게으름·서운함·부러움 등을 없다고 한(1~2점) 정도를 봅니다. 나를 지나치게 좋게 포장한 응답 탐지에 쓰입니다.',
  infreq: 'F(비전형 왜곡) 전용 문항으로, 현실과 동떨어진 과장·드문 경험에 과하게 동의(4~5점)했는지 봅니다. 무작위·과장 응답 탐지에 쓰입니다.',
  vrin: '성격 본문항 10문항을 5쌍으로 묶어, 서로 반대되는 진술에 양쪽 모두 강하게(4~5점) 동의했는지 일관성을 봅니다. VRIN은 별도 타당도 문항이 아니라 본문항 쌍 비교입니다.',
};

function scoringDetailLine(id: ValidityScaleId, validity: EgoOkValidityProfile): string {
  if (id === 'imc') return validity.imc.detail;
  if (id === 'lie') return validity.lie.detail;
  if (id === 'infreq') return validity.infreq.detail;
  return validity.vrin.detail;
}

function buildItemRows(
  id: ValidityScaleId,
  validity: EgoOkValidityProfile,
  answers?: Record<string, number>,
): ValidityCounselorItemRow[] {
  let itemNos: number[] = [];
  let flaggedSet = new Set<number>();

  if (id === 'imc') {
    itemNos = [...validity.imc.itemNos];
    flaggedSet = new Set(validity.imc.flaggedItemNos);
  } else if (id === 'lie') {
    itemNos = [...validity.lie.itemNos];
    flaggedSet = new Set(validity.lie.flaggedItemNos);
  } else if (id === 'infreq') {
    itemNos = [...validity.infreq.itemNos];
    flaggedSet = new Set(validity.infreq.flaggedItemNos);
  }

  const criterionRule =
    id === 'imc' || id === 'lie' || id === 'infreq' ? CRITERION_RULE[id] : '—';

  return itemNos.map((no) => {
    const raw = answerByNo(answers, no);
    const flagged = flaggedSet.has(no);
    return {
      no,
      text: questionText(no),
      answerRaw: raw ?? null,
      answerChoiceLabel: raw !== undefined ? formatValidityLikertChoice(raw) : null,
      criterionRule,
      withinCriterion: raw !== undefined ? !flagged : false,
    };
  });
}

function buildVrinPairs(
  validity: EgoOkValidityProfile,
  answers?: Record<string, number>,
): ValidityCounselorVrinPairRow[] {
  return validity.vrin.pairItems.map((pair) => ({
    a: pair.a,
    aText: questionText(pair.a),
    b: pair.b,
    bText: questionText(pair.b),
    theme: pair.theme,
    mismatch: pair.mismatch,
    answerA: answerByNo(answers, pair.a) ?? null,
    answerB: answerByNo(answers, pair.b) ?? null,
  }));
}

function counselorNoteFor(id: ValidityScaleId, validity: EgoOkValidityProfile): string {
  const label = VALIDITY_SCALE_LABELS[id];
  const hit = validity.counselorNotes.find((n) => n.label === label);
  return hit?.body ?? '';
}

export function buildValidityCounselorScaleDetails(
  validity: EgoOkValidityProfile,
  answers?: Record<string, number>,
): ValidityCounselorScaleDetail[] {
  const rows = buildValidityScaleDisplayRows(validity);
  return rows.map((row) => ({
    row,
    fullLabel: VALIDITY_SCALE_LABELS[row.id],
    counselorNote: counselorNoteFor(row.id, validity),
    scoringDetailLine: scoringDetailLine(row.id, validity),
    itemRows: row.id === 'vrin' ? [] : buildItemRows(row.id, validity, answers),
    vrinPairs: row.id === 'vrin' ? buildVrinPairs(validity, answers) : [],
    bankOverview: BANK_OVERVIEW[row.id],
  }));
}