'use client';

import { useMemo } from 'react';
import type { EgoOkReport } from '@/lib/egoOkScoring';
import type { EgoScaleId, OkScaleId } from '@/lib/egoOkScoring';
import { buildPersonalityScaleBreakdown, type PersonalityScaleBreakdownRow } from '@/lib/egoOkPersonalityScaleBreakdown';
import { Pattern243PlusCode, Plus243StageExponentMark } from '@/components/tests/egoOk/Plus243Display';
import { rawScoreToPlus243Tier, type Plus243Letter, type Plus243Tier } from '@/lib/egogram243Plus';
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

const EGO_POS_BAR = '#9cc9e8';
const EGO_NEG_BAR = '#e8954a';

const PATTERN_LETTER_CLASS: Record<Plus243Letter, string> = {
  A: 'text-pink-400',
  B: 'text-emerald-400',
  C: 'text-sky-400',
};

function rowsForScale(rows: PersonalityScaleBreakdownRow[], scaleId: EgoScaleId, pole: 'positive' | 'negative') {
  const type = `${scaleId.toLowerCase()}_${pole}` as PersonalityScaleBreakdownRow['scaleType'];
  return rows.find((r) => r.scaleType === type);
}

function TraitPatternGlyph({
  tier,
  prominence,
}: {
  tier: Plus243Tier;
  prominence: 'hero' | 'bar';
}) {
  const letterClass = PATTERN_LETTER_CLASS[tier.letter];
  const size = prominence === 'hero' ? 'text-4xl sm:text-5xl' : 'text-2xl sm:text-3xl';
  const exponentSize = prominence === 'hero' ? 'lg' : 'lg';
  return (
    <span className={`inline-flex items-baseline font-mono font-black leading-none ${size}`}>
      <span className={letterClass}>{tier.letter}</span>
      <Plus243StageExponentMark stage={tier.stage} size={exponentSize} />
    </span>
  );
}

function Pattern243TightCode({ patternCode }: { patternCode: string }) {
  return (
    <span className="inline-flex font-mono text-3xl font-black leading-none tracking-tight sm:text-4xl">
      {patternCode.split('').map((ch, index) => (
        <span
          key={`${ch}-${index}`}
          className={PATTERN_LETTER_CLASS[ch as Plus243Letter] ?? 'text-white'}
        >
          {ch}
        </span>
      ))}
    </span>
  );
}

function ScaleTraitsPatternHero({
  patternCode,
  plus,
}: {
  patternCode: string;
  plus: EgoOkReport['pattern243Plus'];
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="rounded-xl bg-indigo-500/10 px-4 py-4 ring-1 ring-indigo-400/25">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-300/90">243 패턴</p>
        <p className="mt-2">
          <Pattern243TightCode patternCode={patternCode} />
        </p>
      </div>
      <div className="rounded-xl bg-violet-500/10 px-4 py-4 ring-1 ring-violet-400/25">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-violet-300/90">243+ 플러스</p>
        <p className="mt-2">
          <Pattern243PlusCode
            plus={plus}
            gapClassName="gap-0"
            exponentSize="lg"
            colorLetterByStage
            letterClassName="text-3xl font-black sm:text-4xl"
          />
        </p>
      </div>
    </div>
  );
}

function CompareBarRow({
  label,
  raw,
  max,
  fillColor,
  tier,
}: {
  label: string;
  raw: number;
  max: number;
  fillColor: string;
  tier: Plus243Tier;
}) {
  const pct = Math.min(100, Math.max(0, (raw / max) * 100));
  return (
    <div className="space-y-1">
      <div className="flex items-end justify-between gap-2">
        <span className="text-xs font-semibold text-slate-300">{label}</span>
        <TraitPatternGlyph tier={tier} prominence="bar" />
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-white/10 ring-1 ring-white/10">
        <div
          className="h-full rounded-full transition-[width] duration-300"
          style={{ width: `${pct}%`, background: fillColor }}
        />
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
        report.patternCode,
        posRow?.itemNos ?? [],
        negRow?.itemNos ?? [],
        posTier,
        negTier,
      ),
    [scaleId, scale, entry, report.patternCode, posRow?.itemNos, negRow?.itemNos, scale.positiveRaw, scale.negativeRaw],
  );

  return (
    <article className="rounded-xl bg-black/25 p-4 ring-1 ring-white/10 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-300/90">이고그램</p>
          <h3 className="mt-0.5 text-base font-bold text-white">{scaleDisplayMiddle(scaleId)}</h3>
          <p className="mt-1 text-xs text-slate-400">
            243+ 척도 합 {entry.tier.label} · 243 패턴 「{entry.pattern243Letter}」
          </p>
        </div>
        <TraitPatternGlyph tier={entry.tier} prominence="hero" />
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <CompareBarRow
          label="긍정"
          raw={scale.positiveRaw}
          max={25}
          fillColor={EGO_POS_BAR}
          tier={posTier}
        />
        <CompareBarRow
          label="부정"
          raw={scale.negativeRaw}
          max={25}
          fillColor={EGO_NEG_BAR}
          tier={negTier}
        />
      </div>

      <ul className="mt-4 space-y-2 border-t border-white/10 pt-3 text-sm leading-relaxed text-slate-200">
        {bullets.map((line) => (
          <li key={line} className="flex gap-2">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400/90" aria-hidden />
            <span>{line}</span>
          </li>
        ))}
      </ul>

      {nav && tabNo != null ? (
        <button
          type="button"
          onClick={() => nav.selectTab('egogram')}
          className="mt-3 text-xs font-medium text-indigo-300 hover:text-indigo-200"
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
  const plusTier = rawScoreToPlus243Tier(plus.raw);
  const minusTier = rawScoreToPlus243Tier(minus.raw);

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
    <article className="rounded-xl bg-black/25 p-4 ring-1 ring-white/10 sm:p-5">
      <div className="border-b border-white/10 pb-3">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-violet-300/90">오케이그램</p>
        <h3 className="mt-0.5 text-base font-bold text-white">{axisLabel}</h3>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <CompareBarRow
          label={plus.label}
          raw={plus.raw}
          max={50}
          fillColor="#a7f3d0"
          tier={plusTier}
        />
        <CompareBarRow
          label={minus.label}
          raw={minus.raw}
          max={50}
          fillColor="#fda4af"
          tier={minusTier}
        />
      </div>
      <ul className="mt-4 space-y-2 border-t border-white/10 pt-3 text-sm leading-relaxed text-slate-200">
        {bullets.map((line) => (
          <li key={line} className="flex gap-2">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-400/90" aria-hidden />
            <span>{line}</span>
          </li>
        ))}
      </ul>
      {nav && tabNo != null ? (
        <button
          type="button"
          onClick={() => nav.selectTab('ok-life')}
          className="mt-3 text-xs font-medium text-violet-300 hover:text-violet-200"
        >
          → {formatEgoOkSectionTitle(tabNo, '오케이그램')} 상세
        </button>
      ) : null}
    </article>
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
    <section className={embedded ? 'space-y-4' : 'space-y-4 rounded-2xl border-2 border-white bg-gradient-to-br from-slate-900/90 via-slate-950/95 to-indigo-950/80 p-4 shadow-xl shadow-black/30 sm:p-6'}>
      {!embedded ? (
        <header className="border-b border-white/10 pb-3">
          <h2 className="text-base font-semibold tracking-tight text-white sm:text-lg">척도별 특징</h2>
        </header>
      ) : null}

      <ScaleTraitsPatternHero patternCode={report.patternCode} plus={report.pattern243Plus} />

      <section className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">이고그램 5척도</p>
        <div className="grid gap-4 xl:grid-cols-2">
          {EGO_SCALE_PATTERN_ORDER.map((id) => (
            <EgoScaleTraitBlock key={id} scaleId={id} report={report} rows={rows} />
          ))}
        </div>
      </section>

      <section className="space-y-4 border-t border-white/10 pt-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">오케이그램 U · I</p>
        <div className="grid gap-4 lg:grid-cols-2">
          <OkAxisTraitBlock axisLabel="타인 (U)" plusId="U+" minusId="U-" report={report} rows={rows} />
          <OkAxisTraitBlock axisLabel="자기 (I)" plusId="I+" minusId="I-" report={report} rows={rows} />
        </div>
      </section>
    </section>
  );
}