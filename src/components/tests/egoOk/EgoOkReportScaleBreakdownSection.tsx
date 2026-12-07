'use client';

import { useMemo } from 'react';
import type { EgoOkReport } from '@/lib/egoOkScoring';
import type { EgoScaleId, OkScaleId } from '@/lib/egoOkScoring';
import { buildPersonalityScaleBreakdown, type PersonalityScaleBreakdownRow } from '@/lib/egoOkPersonalityScaleBreakdown';
import { Plus243StageExponentMark } from '@/components/tests/egoOk/Plus243Display';
import { Pattern243PlusLead } from '@/components/tests/egoOk/pattern243PlusLead';
import type { Plus243Letter, Plus243Tier } from '@/lib/egogram243Plus';
import {
  buildEgoScaleTraitBullets,
  buildOkPairTraitBullets,
  egoSubscaleRawToPlus243Tier,
  scaleDisplayMiddle,
  EGO_SCALE_PATTERN_ORDER,
} from '@/lib/egoOkScaleTraitNarrative';
import {
  egoOkReportSectionNumber,
  formatEgoOkSectionTitle,
  useEgoOkReportTabNav,
} from '@/components/tests/egoOk/egoOkReportTabNav';

const BAR_POS = '#fb923c';
const BAR_NEG = '#94a3b8';
const BAR_OK_POS = '#fdba74';
const BAR_OK_NEG = '#f87171';

const PATTERN_LETTER_CLASS: Record<Plus243Letter, string> = {
  A: 'text-pink-400',
  B: 'text-emerald-400',
  C: 'text-sky-400',
};

const REPORT_CARD = 'rounded-2xl bg-white/[0.06] ring-1 ring-white/10';
const ACCENT_PILL =
  'inline-flex shrink-0 rounded-full bg-orange-500/20 px-3 py-1 text-[11px] font-bold tracking-wide text-orange-300 ring-1 ring-orange-400/35';

function pctOf(raw: number, max: number): number {
  return Math.min(100, Math.max(0, (raw / max) * 100));
}

function pctLabel(pct: number): string {
  const rounded = Math.round(pct * 10) / 10;
  return `${rounded}%`.replace(/\.0%$/, '%');
}

function rowsForScale(rows: PersonalityScaleBreakdownRow[], scaleId: EgoScaleId, pole: 'positive' | 'negative') {
  const type = `${scaleId.toLowerCase()}_${pole}` as PersonalityScaleBreakdownRow['scaleType'];
  return rows.find((r) => r.scaleType === type);
}

function TraitPatternGlyph({ tier }: { tier: Plus243Tier }) {
  const letterClass = PATTERN_LETTER_CLASS[tier.letter];
  return (
    <span className="inline-flex items-baseline font-mono text-4xl font-black leading-none sm:text-5xl">
      <span className={letterClass}>{tier.letter}</span>
      <Plus243StageExponentMark stage={tier.stage} size="lg" />
    </span>
  );
}

function ScaleTraitsPatternHero({ report }: { report: EgoOkReport }) {
  const { patternCode, pattern243Plus, egogram } = report;
  return (
    <article className={`${REPORT_CARD} overflow-hidden`}>
      <div className="grid gap-5 border-b border-white/10 p-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-start">
        <div>
          <span className={ACCENT_PILL}>243+ 종합 유형</span>
          <h3 className="mt-3 text-lg font-bold tracking-tight text-white sm:text-xl">검사 243+ 프로파일</h3>
          <p className="mt-3">
            <Pattern243PlusLead plus={pattern243Plus} patternCode={patternCode} theme="dark" exponentSize="lg" />
          </p>
          <p className="mt-4 text-sm leading-relaxed text-slate-400">
            아래 카드는 척도별 긍·부 비율과 243+ 단계에 따른 해석입니다. 243 패턴은 상단에 한 번만 표기합니다.
          </p>
        </div>
        <div>
          <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">척도별 243+ · 합계</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
            {EGO_SCALE_PATTERN_ORDER.map((id) => {
              const entry = pattern243Plus.byScale[id];
              const raw = egogram.find((s) => s.id === id)?.raw ?? 0;
              return (
                <div
                  key={id}
                  className="rounded-xl bg-black/35 px-3 py-2.5 ring-1 ring-white/[0.07]"
                >
                  <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">{id}</p>
                  <p className="mt-1 font-mono text-base font-bold text-orange-300">{entry.tier.label}</p>
                  <p className="mt-0.5 text-[11px] tabular-nums text-slate-500">{raw}점</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </article>
  );
}

function VerticalComparePair({
  leftLabel,
  leftRaw,
  rightLabel,
  rightRaw,
  max,
  leftColor,
  rightColor,
}: {
  leftLabel: string;
  leftRaw: number;
  rightLabel: string;
  rightRaw: number;
  max: number;
  leftColor: string;
  rightColor: string;
}) {
  const leftPct = pctOf(leftRaw, max);
  const rightPct = pctOf(rightRaw, max);
  const chartH = 'h-[6.5rem]';

  return (
    <div className="rounded-xl bg-black/25 px-4 py-4 ring-1 ring-white/[0.06]">
      <div className="flex items-end justify-center gap-8 sm:gap-12">
        {(
          [
            { label: leftLabel, pct: leftPct, color: leftColor },
            { label: rightLabel, pct: rightPct, color: rightColor },
          ] as const
        ).map((col) => (
          <div key={col.label} className="flex flex-col items-center gap-2">
            <span className="rounded-full bg-orange-500/20 px-3 py-0.5 text-sm font-bold tabular-nums text-orange-200 ring-1 ring-orange-400/30">
              {pctLabel(col.pct)}
            </span>
            <div className={`flex ${chartH} w-11 items-end rounded-lg bg-white/[0.08] sm:w-12`}>
              <div
                className="w-full rounded-lg transition-[height] duration-300"
                style={{ height: `${col.pct}%`, background: col.color }}
              />
            </div>
            <span className="text-center text-xs font-semibold text-slate-400">{col.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function EgoScaleTraitBlock({
  scaleId,
  report,
  rows,
}: {
  scaleId: EgoScaleId;
  report: EgoOkReport;
  rows: PersonalityScaleBreakdownRow[];
}) {
  const nav = useEgoOkReportTabNav();
  const scale = report.egogram.find((s) => s.id === scaleId)!;
  const entry = report.pattern243Plus.byScale[scaleId];
  const posRow = rowsForScale(rows, scaleId, 'positive');
  const negRow = rowsForScale(rows, scaleId, 'negative');
  const tabNo = egoOkReportSectionNumber('egogram');

  const posTier = egoSubscaleRawToPlus243Tier(scale.positiveRaw);
  const negTier = egoSubscaleRawToPlus243Tier(scale.negativeRaw);

  const bullets = useMemo(
    () =>
      buildEgoScaleTraitBullets(
        scaleId,
        scale,
        entry,
        posRow?.itemNos ?? [],
        negRow?.itemNos ?? [],
        posTier,
        negTier,
      ),
    [scaleId, scale, entry, posRow?.itemNos, negRow?.itemNos, scale.positiveRaw, scale.negativeRaw],
  );

  return (
    <article className={`${REPORT_CARD} p-4 sm:p-5`}>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <span className={ACCENT_PILL}>{entry.tier.stage}단계</span>
          <h3 className="mt-2 text-base font-bold text-white sm:text-lg">{scaleDisplayMiddle(scaleId)}</h3>
          <p className="mt-1 text-sm text-slate-400">
            243+ <span className="font-semibold text-orange-200">{entry.tier.label}</span>
            <span className="text-slate-500"> · 합 {scale.raw}점</span>
          </p>
        </div>
        <TraitPatternGlyph tier={entry.tier} />
      </div>

      <div className="mt-4">
        <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">긍정 · 부정 비율</p>
        <VerticalComparePair
          leftLabel="긍정"
          leftRaw={scale.positiveRaw}
          rightLabel="부정"
          rightRaw={scale.negativeRaw}
          max={25}
          leftColor={BAR_POS}
          rightColor={BAR_NEG}
        />
      </div>

      <ul className="mt-4 space-y-2.5 border-t border-white/10 pt-4 text-sm leading-relaxed text-slate-200 sm:text-[15px]">
        {bullets.map((line) => (
          <li key={line} className="border-l-2 border-orange-500/70 pl-3">
            {line}
          </li>
        ))}
      </ul>

      {nav && tabNo != null ? (
        <button
          type="button"
          onClick={() => nav.selectTab('egogram')}
          className="mt-4 text-xs font-semibold text-orange-300/90 hover:text-orange-200"
        >
          → {formatEgoOkSectionTitle(tabNo, '이고그램')} 상세
        </button>
      ) : null}
    </article>
  );
}

function OkAxisTraitBlock({
  axisLabel,
  plusId,
  minusId,
  report,
  rows,
}: {
  axisLabel: string;
  plusId: OkScaleId;
  minusId: OkScaleId;
  report: EgoOkReport;
  rows: PersonalityScaleBreakdownRow[];
}) {
  const nav = useEgoOkReportTabNav();
  const plus = report.okgram.find((s) => s.id === plusId)!;
  const minus = report.okgram.find((s) => s.id === minusId)!;
  const plusRow = rows.find((r) => r.scaleType === (plusId === 'U+' ? 'u_plus' : plusId === 'U-' ? 'u_minus' : plusId === 'I+' ? 'i_plus' : 'i_minus'));
  const minusRow = rows.find((r) => r.scaleType === (minusId === 'U+' ? 'u_plus' : minusId === 'U-' ? 'u_minus' : minusId === 'I+' ? 'i_plus' : 'i_minus'));

  const bullets = useMemo(
    () =>
      buildOkPairTraitBullets(
        plus,
        minus,
        plusRow?.itemNos ?? [],
        minusRow?.itemNos ?? [],
        axisLabel,
        report.lifePosition.kind,
      ),
    [plus, minus, plusRow?.itemNos, minusRow?.itemNos, axisLabel, report.lifePosition.kind],
  );
  const tabNo = egoOkReportSectionNumber('ok-life');

  return (
    <article className={`${REPORT_CARD} p-4 sm:p-5`}>
      <div className="border-b border-white/10 pb-4">
        <span className={ACCENT_PILL}>오케이그램</span>
        <h3 className="mt-2 text-base font-bold text-white sm:text-lg">{axisLabel}</h3>
      </div>
      <div className="mt-4">
        <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">양극 비율</p>
        <VerticalComparePair
          leftLabel={plus.label}
          leftRaw={plus.raw}
          rightLabel={minus.label}
          rightRaw={minus.raw}
          max={50}
          leftColor={BAR_OK_POS}
          rightColor={BAR_OK_NEG}
        />
      </div>
      <ul className="mt-4 space-y-2.5 border-t border-white/10 pt-4 text-sm leading-relaxed text-slate-200 sm:text-[15px]">
        {bullets.map((line) => (
          <li key={line} className="border-l-2 border-orange-500/70 pl-3">
            {line}
          </li>
        ))}
      </ul>
      {nav && tabNo != null ? (
        <button
          type="button"
          onClick={() => nav.selectTab('ok-life')}
          className="mt-4 text-xs font-semibold text-orange-300/90 hover:text-orange-200"
        >
          → {formatEgoOkSectionTitle(tabNo, '오케이그램')} 상세
        </button>
      ) : null}
    </article>
  );
}

function SectionHeading({ pill, title }: { pill: string; title: string }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className={ACCENT_PILL}>{pill}</span>
      <h4 className="text-sm font-bold text-slate-200 sm:text-base">{title}</h4>
    </div>
  );
}

export default function EgoOkReportScaleBreakdownSection({
  report,
  embedded,
}: {
  report: EgoOkReport;
  embedded?: boolean;
}) {
  const rows = useMemo(() => buildPersonalityScaleBreakdown(report), [report]);

  return (
    <section className={embedded ? 'space-y-5' : 'space-y-5 rounded-2xl border-2 border-white bg-gradient-to-br from-slate-900/90 via-slate-950/95 to-indigo-950/80 p-4 shadow-xl shadow-black/30 sm:p-6'}>
      {!embedded ? (
        <header className="border-b border-white/10 pb-3">
          <h2 className="text-base font-semibold tracking-tight text-white sm:text-lg">척도별 특징</h2>
        </header>
      ) : null}

      <ScaleTraitsPatternHero report={report} />

      <section className="space-y-4">
        <SectionHeading pill="이고그램" title="5척도 긍·부 비교" />
        <div className="grid gap-4 xl:grid-cols-2">
          {EGO_SCALE_PATTERN_ORDER.map((id) => (
            <EgoScaleTraitBlock key={id} scaleId={id} report={report} rows={rows} />
          ))}
        </div>
      </section>

      <section className="space-y-4 border-t border-white/10 pt-5">
        <SectionHeading pill="오케이그램" title="타인(U) · 자기(I)" />
        <div className="grid gap-4 lg:grid-cols-2">
          <OkAxisTraitBlock axisLabel="타인 (U)" plusId="U+" minusId="U-" report={report} rows={rows} />
          <OkAxisTraitBlock axisLabel="자기 (I)" plusId="I+" minusId="I-" report={report} rows={rows} />
        </div>
      </section>

      <footer className="rounded-xl bg-slate-950/70 px-4 py-3 text-sm leading-relaxed text-slate-400 ring-1 ring-white/[0.06]">
        243+ 4~6단계(권장 에너지)와 비교해 긍·부 비율이 높은 척도를 상담 시 우선 연결하세요.
      </footer>
    </section>
  );
}