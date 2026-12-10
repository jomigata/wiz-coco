'use client';

import { useMemo } from 'react';
import type { EgoOkReport } from '@/lib/egoOkScoring';
import type { EgoScaleId, OkScaleId } from '@/lib/egoOkScoring';
import { buildPersonalityScaleBreakdown, type PersonalityScaleBreakdownRow } from '@/lib/egoOkPersonalityScaleBreakdown';
import { Plus243StageExponentMark } from '@/components/tests/egoOk/Plus243Display';
import { Pattern243PlusLead } from '@/components/tests/egoOk/pattern243PlusLead';
import {
  plus243StageBand,
  plus243StageBandLabel,
  plus243TierToAscii,
  type Plus243Letter,
  type Plus243Tier,
} from '@/lib/egogram243Plus';
import { EGO_ENERGY_DISPLAY_NAMES } from '@/lib/egogramEnergyStageComments';
import { buildManualNineStageInsight } from '@/lib/egogramManualNineStage';
import {
  buildEgoScaleOverviewContent,
  buildOkPairTraitBullets,
  egoSubscaleRawToPlus243Tier,
  EGO_SCALE_PATTERN_ORDER,
} from '@/lib/egoOkScaleTraitNarrative';
import {
  egoOkReportSectionNumber,
  formatEgoOkSectionTitle,
  useEgoOkReportTabNav,
} from '@/components/tests/egoOk/egoOkReportTabNav';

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

function PosterSectionTitle({ no, ko, en }: { no: string; ko: string; en: string }) {
  return (
    <div className="mb-2.5 flex items-baseline gap-2 border-b border-sky-400/25 pb-1.5">
      <span className="text-sm font-black tabular-nums text-sky-400">{no}</span>
      <span className="text-sm font-bold text-white">{ko}</span>
      <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">{en}</span>
    </div>
  );
}

function KpiTile({ label, value, unit }: { label: string; value: string; unit?: string }) {
  return (
    <div className="rounded-lg bg-white/[0.04] px-3 py-3 ring-1 ring-white/10">
      <p className="text-[11px] font-medium text-slate-400">{label}</p>
      <p className="mt-1 font-black tabular-nums leading-none text-sky-300">
        <span className="text-2xl sm:text-3xl">{value}</span>
        {unit ? <span className="ml-0.5 text-sm font-bold text-sky-200/80">{unit}</span> : null}
      </p>
    </div>
  );
}

function PosNegBarChart({ pos, neg }: { pos: number; neg: number }) {
  const max = 25;
  const bars = [
    { label: '긍정', value: pos, color: '#38bdf8' },
    { label: '부정', value: neg, color: '#818cf8' },
  ];
  return (
    <div>
      <div className="flex h-36 items-end gap-6 border-b border-l border-white/15 px-4 pb-0 pt-2">
        {bars.map((bar) => (
          <div key={bar.label} className="flex flex-1 flex-col items-center justify-end gap-1">
            <span className="text-xs font-bold tabular-nums text-slate-200">{bar.value}</span>
            <div
              className="w-full max-w-[3.25rem] rounded-t-sm"
              style={{ height: `${Math.max(6, (bar.value / max) * 112)}px`, background: bar.color }}
            />
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex gap-6 px-4">
        {bars.map((bar) => (
          <span key={bar.label} className="flex-1 text-center text-[11px] font-semibold text-slate-400">
            {bar.label}
          </span>
        ))}
      </div>
      <p className="mt-2 text-center text-[11px] text-slate-500">그림 1. 긍정·부정 원점수 (만점 25)</p>
    </div>
  );
}

function StageMarkerChart({ stage }: { stage: number }) {
  return (
    <div>
      <div className="relative mx-2 mt-6 h-24">
        <div className="absolute left-0 right-0 top-8 h-px bg-white/20" />
        <div className="absolute left-[33%] right-[33%] top-8 h-px bg-sky-400/70" />
        <div className="relative flex h-full items-start justify-between">
          {Array.from({ length: 9 }, (_, i) => {
            const n = i + 1;
            const active = n === stage;
            const recommended = n >= 4 && n <= 6;
            return (
              <div key={n} className="flex w-6 flex-col items-center">
                <span className={`mb-1 text-[10px] font-bold tabular-nums ${active ? 'text-sky-300' : 'text-transparent'}`}>
                  {n}
                </span>
                <span
                  className={`z-10 h-3 w-3 rounded-full ring-2 ${
                    active
                      ? 'bg-sky-400 ring-sky-200'
                      : recommended
                        ? 'bg-sky-500/50 ring-sky-400/40'
                        : 'bg-slate-700 ring-slate-500/40'
                  }`}
                />
                <span className={`mt-2 text-[10px] tabular-nums ${active ? 'font-bold text-white' : 'text-slate-500'}`}>{n}</span>
              </div>
            );
          })}
        </div>
      </div>
      <p className="mt-1 text-center text-[11px] text-slate-500">그림 2. 243+ 단계 (4~6 권장)</p>
    </div>
  );
}

function CompositionDonut({ pos, neg }: { pos: number; neg: number }) {
  const total = Math.max(1, pos + neg);
  const posShare = (pos / total) * 100;
  return (
    <div className="flex items-center gap-4">
      <div
        className="relative h-28 w-28 shrink-0 rounded-full"
        style={{ background: `conic-gradient(#38bdf8 0 ${posShare}%, #818cf8 ${posShare}% 100%)` }}
        role="img"
        aria-label={`긍정 ${Math.round(posShare)}%, 부정 ${Math.round(100 - posShare)}%`}
      >
        <div className="absolute inset-[22%] flex items-center justify-center rounded-full bg-[#070d18] text-center">
          <span className="text-[11px] font-bold leading-tight text-slate-300">
            합
            <br />
            {pos + neg}
          </span>
        </div>
      </div>
      <ul className="space-y-1.5 text-xs text-slate-300">
        <li className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-sky-400" />
          긍정 {Math.round(posShare)}%
        </li>
        <li className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-indigo-400" />
          부정 {Math.round(100 - posShare)}%
        </li>
      </ul>
    </div>
  );
}

function EgoScalePoster({
  index,
  scaleId,
  report,
  rows,
}: {
  index: number;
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
  const name = EGO_ENERGY_DISPLAY_NAMES[scaleId];
  const band = plus243StageBand(entry.tier.stage);
  const posTier = egoSubscaleRawToPlus243Tier(scale.positiveRaw);
  const negTier = egoSubscaleRawToPlus243Tier(scale.negativeRaw);
  const manual = buildManualNineStageInsight(
    scaleId,
    scale.raw,
    band === 'normal' ? 'inRange' : band === 'deficit' ? 'low' : 'peak',
  );
  const overview = buildEgoScaleOverviewContent(
    scaleId,
    scale,
    entry,
    posRow?.itemNos ?? [],
    negRow?.itemNos ?? [],
  );
  const posPct = pctOf(scale.positiveRaw, 25);
  const negPct = pctOf(scale.negativeRaw, 25);
  const diff = scale.positiveRaw - scale.negativeRaw;
  const posItems = posRow?.itemNos.length ?? 0;
  const negItems = negRow?.itemNos.length ?? 0;

  return (
    <article className="overflow-hidden rounded-2xl bg-[#070d18] ring-1 ring-white/10">
      <header className="relative overflow-hidden bg-gradient-to-r from-black via-indigo-950 to-violet-700 px-5 py-5 sm:px-6 sm:py-6">
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-[46%] opacity-50"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.55) 1.1px, transparent 1.2px)',
            backgroundSize: '7px 7px',
            maskImage: 'linear-gradient(90deg, transparent, black 28%)',
          }}
          aria-hidden
        />
        <div className="relative flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-[0.22em] text-sky-200/80">
              SCALE {String(index + 1).padStart(2, '0')}
            </p>
            <h3 className="mt-1 text-xl font-black tracking-tight text-white sm:text-2xl">
              {scaleId} · {name}
            </h3>
            <p className="mt-1.5 text-sm text-slate-200/90">
              243+ {entry.tier.label} · {entry.tier.stage}단계 · 합 {scale.raw}점 · 에너지 {plus243StageBandLabel(band)}
            </p>
          </div>
          <TraitPatternGlyph tier={entry.tier} />
        </div>
      </header>

      <div className="grid gap-6 p-4 sm:p-5 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.35fr)] lg:gap-8">
        <div className="space-y-5">
          <section>
            <PosterSectionTitle no="01" ko="개요" en="Abstract" />
            <div className="space-y-4">
              {overview.blocks.map((block) => (
                <div key={block.title}>
                  <p
                    className={`text-[12px] font-bold tracking-wide ${
                      block.title.includes('이번 검사') ? 'text-amber-300/95' : 'text-sky-300/95'
                    }`}
                  >
                    {block.title}
                  </p>
                  <ul className="mt-1.5 list-disc space-y-1.5 pl-4 text-[13px] leading-relaxed text-slate-300">
                    {block.lines.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section>
            <PosterSectionTitle no="02" ko="구성" en="Composition" />
            <div className="space-y-2">
              {(
                [
                  { k: '긍정', v: `${scale.positiveRaw}/25 · ${plus243TierToAscii(posTier)}` },
                  { k: '부정', v: `${scale.negativeRaw}/25 · ${plus243TierToAscii(negTier)}` },
                  { k: '5단계', v: `${scale.fiveLevel} · ${plus243StageBandLabel(band)} 에너지` },
                ] as const
              ).map((row) => (
                <div key={row.k} className="rounded-lg bg-white/[0.04] px-3 py-2 ring-1 ring-white/10">
                  <p className="text-[11px] font-bold text-sky-300">{row.k}</p>
                  <p className="mt-0.5 text-[13px] leading-snug text-slate-200">{row.v}</p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <PosterSectionTitle no="03" ko="근거" en="Basis" />
            <dl className="space-y-2 text-[13px] text-slate-300">
              <div>
                <dt className="font-bold text-white">문항</dt>
                <dd>긍정 {posItems}문항 · 부정 {negItems}문항</dd>
              </div>
              <div>
                <dt className="font-bold text-white">강점</dt>
                <dd>{manual.strengths[0] ?? '—'}</dd>
              </div>
              <div>
                <dt className="font-bold text-white">주의</dt>
                <dd>{manual.cautions[0] ?? '—'}</dd>
              </div>
            </dl>
          </section>
        </div>

        <div>
          <PosterSectionTitle no="04" ko="척도 결과" en="Results" />
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <KpiTile label="긍정 비율" value={pctLabel(posPct)} />
            <KpiTile label="부정 비율" value={pctLabel(negPct)} />
            <KpiTile label="척도 합" value={String(scale.raw)} unit="점" />
            <KpiTile label="243+ 단계" value={String(entry.tier.stage)} unit="단계" />
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="rounded-lg bg-white/[0.03] p-3 ring-1 ring-white/10">
              <PosNegBarChart pos={scale.positiveRaw} neg={scale.negativeRaw} />
            </div>
            <div className="rounded-lg bg-white/[0.03] p-3 ring-1 ring-white/10">
              <StageMarkerChart stage={entry.tier.stage} />
            </div>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="rounded-lg bg-white/[0.03] p-3 ring-1 ring-white/10">
              <p className="mb-3 text-xs font-bold text-slate-200">그림 3. 합계 구성 (%)</p>
              <CompositionDonut pos={scale.positiveRaw} neg={scale.negativeRaw} />
            </div>
            <div className="overflow-hidden rounded-lg ring-1 ring-white/10">
              <p className="bg-white/[0.03] px-3 py-2 text-xs font-bold text-slate-200">표 1. 긍정·부정 비교</p>
              <table className="w-full text-left text-[12px] text-slate-200">
                <thead className="bg-indigo-600/80 text-[11px] text-white">
                  <tr>
                    <th className="px-2 py-1.5 font-semibold">구분</th>
                    <th className="px-2 py-1.5 font-semibold">긍정</th>
                    <th className="px-2 py-1.5 font-semibold">부정</th>
                    <th className="px-2 py-1.5 font-semibold">차이</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t border-white/10">
                    <td className="px-2 py-1.5 text-slate-400">원점수</td>
                    <td className="px-2 py-1.5 tabular-nums">{scale.positiveRaw}</td>
                    <td className="px-2 py-1.5 tabular-nums">{scale.negativeRaw}</td>
                    <td className="px-2 py-1.5 tabular-nums">{diff > 0 ? `+${diff}` : diff}</td>
                  </tr>
                  <tr className="border-t border-white/10">
                    <td className="px-2 py-1.5 text-slate-400">비율</td>
                    <td className="px-2 py-1.5 tabular-nums">{pctLabel(posPct)}</td>
                    <td className="px-2 py-1.5 tabular-nums">{pctLabel(negPct)}</td>
                    <td className="px-2 py-1.5 tabular-nums">{pctLabel(posPct - negPct)}</td>
                  </tr>
                  <tr className="border-t border-white/10">
                    <td className="px-2 py-1.5 text-slate-400">243+</td>
                    <td className="px-2 py-1.5 font-mono">{plus243TierToAscii(posTier)}</td>
                    <td className="px-2 py-1.5 font-mono">{plus243TierToAscii(negTier)}</td>
                    <td className="px-2 py-1.5 font-mono text-sky-300">{entry.tier.label}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg bg-white/[0.03] px-3 py-3 ring-1 ring-white/10">
              <p className="text-xs font-bold text-sky-300">결과 요약</p>
              <p className="mt-1.5 text-[13px] leading-relaxed text-slate-300">
                {manual.strengths[0] ?? `${name} 합 ${scale.raw}점, 243+ ${entry.tier.label}.`}
              </p>
            </div>
            <div className="rounded-lg bg-white/[0.03] px-3 py-3 ring-1 ring-white/10">
              <p className="text-xs font-bold text-sky-300">시사점</p>
              <p className="mt-1.5 text-[13px] leading-relaxed text-slate-300">
                {manual.cautions[0] ?? `${name}의 긍정·부정 균형을 상담에서 함께 확인합니다.`}
              </p>
            </div>
          </div>

          {nav && tabNo != null ? (
            <button
              type="button"
              onClick={() => nav.selectTab('egogram')}
              className="mt-3 text-xs font-semibold text-sky-300 hover:text-sky-200"
            >
              → {formatEgoOkSectionTitle(tabNo, '이고그램')} 상세
            </button>
          ) : null}
        </div>
      </div>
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

      <section className="space-y-5">
        <SectionHeading pill="이고그램" title="CP · NP · A · FC · AC" />
        <div className="space-y-6">
          {EGO_SCALE_PATTERN_ORDER.map((id, index) => (
            <EgoScalePoster key={id} index={index} scaleId={id} report={report} rows={rows} />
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