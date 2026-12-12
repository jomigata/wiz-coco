'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { EgoOkReport, EgoOkScaleScore, EgoScaleId, OkScaleId } from '@/lib/egoOkScoring';
import { buildPersonalityScaleBreakdown, type PersonalityScaleBreakdownRow } from '@/lib/egoOkPersonalityScaleBreakdown';
import { Plus243StageExponentMark } from '@/components/tests/egoOk/Plus243Display';
import { Pattern243PlusLead } from '@/components/tests/egoOk/pattern243PlusLead';
import {
  plus243StageBand,
  EGO_SCALE_PATTERN_ORDER,
  type Plus243Letter,
  type Plus243ScaleEntry,
  type Plus243Tier,
} from '@/lib/egogram243Plus';
import { EGO_ENERGY_DISPLAY_NAMES } from '@/lib/egogramEnergyStageComments';
import {
  buildManualNineStageInsight,
  type ManualNineStageInsight,
} from '@/lib/egogramManualNineStage';
import {
  buildEgoScaleOverviewContent,
  buildOkPairTraitBullets,
  egoPolaritySharePercents,
  type EgogramLinkageRow,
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
  'inline-flex shrink-0 rounded-full bg-orange-500/20 px-3 py-1 text-xs font-bold tracking-wide text-orange-300 ring-1 ring-orange-400/35';

function pctOf(raw: number, max: number): number {
  return Math.min(100, Math.max(0, (raw / max) * 100));
}

function pctLabel(pct: number): string {
  const rounded = Math.round(pct * 10) / 10;
  return `${rounded}%`.replace(/\.0%$/, '%');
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
  const { patternCode, pattern243Plus } = report;
  return (
    <article className={`${REPORT_CARD} overflow-hidden`}>
      <div className="border-b border-white/10 p-5">
        <span className={ACCENT_PILL}>243+ 종합 유형</span>
        <p className="mt-3">
          <Pattern243PlusLead plus={pattern243Plus} patternCode={patternCode} theme="dark" exponentSize="lg" />
        </p>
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
            <span className="text-center text-sm font-semibold text-slate-300">{col.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const LINKAGE_PEER_ID_COLOR = '#8ec5ff';
const LINKAGE_PEER_PAREN_COLOR = '#e8bc55';
const LINKAGE_SELF_ID_COLOR = '#c4b5fd';
const LINKAGE_SELF_PAREN_COLOR = '#6ecf9a';

function LinkageStageLabel({
  id,
  stage,
  role,
}: {
  id: EgoScaleId;
  stage: number;
  role: 'peer' | 'self';
}) {
  const idColor = role === 'peer' ? LINKAGE_PEER_ID_COLOR : LINKAGE_SELF_ID_COLOR;
  const parenColor = role === 'peer' ? LINKAGE_PEER_PAREN_COLOR : LINKAGE_SELF_PAREN_COLOR;
  return (
    <span className="inline-block">
      <span style={{ color: idColor }}>{id}</span>
      <span className="font-bold tabular-nums" style={{ color: parenColor }}>
        ({stage}단계)
      </span>
    </span>
  );
}

function EgogramLinkageTable({
  selfId,
  rows,
}: {
  selfId: EgoScaleId;
  rows: EgogramLinkageRow[];
}) {
  if (rows.length === 0) {
    return <p className="mt-1.5 text-sm leading-relaxed text-slate-400 sm:text-base">이고그램 연계를 표시할 데이터가 없습니다.</p>;
  }
  return (
    <div className="mt-2 overflow-x-auto rounded-lg ring-1 ring-white/10">
      <table className="w-full min-w-[36rem] table-fixed border-collapse text-left text-sm leading-relaxed text-slate-200 sm:text-base">
        <colgroup>
          <col className="w-[34%] sm:w-[32%]" />
          <col className="w-[33%]" />
          <col className="w-[33%]" />
        </colgroup>
        <thead>
          <tr className="border-b border-white/15 bg-white/[0.04]">
            <th className="px-1 py-2 text-center font-bold text-sky-300/95 sm:px-1.5">이고그램 연계</th>
            <th className="px-2.5 py-2 text-center font-bold text-sky-300/95">{selfId} 상향</th>
            <th className="px-2.5 py-2 text-center font-bold text-sky-300/95">{selfId} 하향</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.peerId} className="border-b border-white/10 last:border-0">
              <td className="w-full whitespace-nowrap px-1 py-2 align-middle sm:px-1.5">
                <span className="block w-full text-center text-sm font-semibold tabular-nums leading-tight text-slate-200">
                  <LinkageStageLabel id={row.peerId} stage={row.peerStage} role="peer" /> +{' '}
                  <LinkageStageLabel id={selfId} stage={row.selfStage} role="self" />
                </span>
              </td>
              <td className="px-2.5 py-2 align-top text-sm leading-relaxed sm:text-base">
                <RichEgogramText text={row.ifSelfRises} />
              </td>
              <td className="px-2.5 py-2 align-top text-sm leading-relaxed sm:text-base">
                <RichEgogramText text={row.ifSelfFalls} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ScalePatternSummaryLine({
  tierLabel,
  stage,
  raw,
}: {
  tierLabel: string;
  stage: number;
  raw: number;
}) {
  return (
    <p className="mt-3 mb-5 text-base font-medium leading-relaxed text-slate-200 sm:mt-4 sm:mb-6 sm:text-[17px]">
      243+ 패턴{' '}
      <span className="font-bold text-sky-300/95">{tierLabel}</span>
      <span className="text-slate-500"> · </span>
      <span className="font-bold tabular-nums text-sky-300/95">{stage}단계</span>
      <span className="text-slate-500"> · 합 </span>
      <span className="font-bold tabular-nums text-sky-300/95">{raw}점</span>
    </p>
  );
}

function PosterSectionTitle({ no, ko, en }: { no: string; ko: string; en: string }) {
  return (
    <div className="mb-2.5 flex items-baseline gap-2 border-b border-sky-400/25 pb-1.5">
      <span className="text-base font-black tabular-nums text-sky-400 sm:text-lg">{no}</span>
      <span className="text-base font-bold text-white sm:text-lg">{ko}</span>
      <span className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">{en}</span>
    </div>
  );
}

/** 부정 표기 — 붉은 계열 (가독용으로 선명도 상향) */
const EGO_NEG_COLOR = '#e07d72';
/** 그림 2 범례·라벨 — 도넛 슬라이스보다 한 톤 더 선명 */
const EGO_NEG_LEGEND_COLOR = '#ff6b7a';
/** 설명 강조 — 본문(slate-300) 대비 한 단계 더 뚜렷하게 */
const EGO_SOFT = {
  pos: '#5ec8e8',
  stage: '#e8bc55',
  scale: '#8ec5ff',
  high: '#f0a04a',
  low: '#6aaee8',
  mid: '#6ecf9a',
  warn: '#f09588',
  action: '#c4a8f0',
  keyword: '#9ec4dd',
} as const;

/** 긴 패턴을 앞에 두어 분할이 안정적으로 되도록 함 */
const EGO_SOFT_TOKEN =
  /((?:CP|NP|FC|AC|A)\((?:긍정|부정)\)|주의·개입|주의·비판|함께 살펴|권장 구간|6단계 이하|6단계 방향|4~6단계|\d+~\d+단계|\d+단계|\d+점|긍정·부정|비판·통제|비판·제약|돌봄·격려|위축·반발|배려·돌봄|강점 활용|다소 낮춤|모두 높|중간상태|높은 상태|낮은 상태|필요합니다|상담에서|상태로| 두드러져 | 상대적으로 | — | · |에너지|비판|통제|돌봄|격려|위축|반발|규범|책임|권위|이성|판단|협조|순응|창의|경직|분노|소진|과보호|양면|예:|낮춤|보완|유지|높은|높고|낮은|낮고|함께|(?<![가-힣])주의(?![가-힣·])|(?<![가-힣])강점(?![가-힣])|(?<![가-힣])활용(?![가-힣])|(?<![가-힣])현재(?![가-힣])|(?<![가-힣])먼저(?![가-힣])|(?<![가-힣])살펴(?![가-힣])|(?<![가-힣])확인(?![가-힣])|(?<![가-힣])탐색(?![가-힣])|(?<![A-Za-z])(?:CP|NP|FC|AC|A)(?![A-Za-z(]))/g;

function softTone(token: string): string | undefined {
  if (token === ' — ' || token === ' · ') return 'rgba(148, 163, 184, 0.55)';
  if (token === ' 두드러져 ' || token === ' 상대적으로 ') return EGO_SOFT.keyword;
  if (/\(부정\)$/.test(token)) return EGO_NEG_COLOR;
  if (/\(긍정\)$/.test(token) || token === '예:') return EGO_SOFT.pos;
  if (
    token.includes('단계') ||
    token === '권장 구간' ||
    token === '6단계 이하' ||
    token === '6단계 방향' ||
    token === '4~6단계'
  ) {
    return EGO_SOFT.stage;
  }
  if (
    token === '높은' ||
    token === '높고' ||
    token === '낮춤' ||
    token === '다소 낮춤' ||
    token === '모두 높' ||
    token === '높은 상태'
  ) {
    return EGO_SOFT.high;
  }
  if (token === '낮은' || token === '낮고' || token === '낮은 상태') return EGO_SOFT.low;
  if (
    token === '중간상태' ||
    token === '보완' ||
    token === '유지' ||
    token === '함께' ||
    token === '상태로'
  ) {
    return EGO_SOFT.mid;
  }
  if (
    token === '주의' ||
    token === '주의·개입' ||
    token === '위축' ||
    token === '반발' ||
    token === '위축·반발' ||
    token === '경직' ||
    token === '분노' ||
    token === '비판' ||
    token === '통제' ||
    token === '비판·통제' ||
    token === '주의·비판' ||
    token === '비판·제약'
  ) {
    return EGO_SOFT.warn;
  }
  if (
    token === '필요합니다' ||
    token === '상담에서' ||
    token === '확인' ||
    token === '살펴' ||
    token === '탐색' ||
    token === '먼저' ||
    token === '강점 활용' ||
    token === '강점' ||
    token === '활용' ||
    token === '함께 살펴'
  ) {
    return EGO_SOFT.action;
  }
  if (
    token === '에너지' ||
    token === '양면' ||
    token === '돌봄' ||
    token === '격려' ||
    token === '돌봄·격려' ||
    token === '배려·돌봄' ||
    token === '규범' ||
    token === '책임' ||
    token === '권위' ||
    token === '이성' ||
    token === '판단' ||
    token === '협조' ||
    token === '순응' ||
    token === '창의' ||
    token === '소진' ||
    token === '과보호' ||
    token === '긍정·부정' ||
    token === '현재' ||
    token.endsWith('점')
  ) {
    return EGO_SOFT.keyword;
  }
  if (/^(CP|NP|FC|AC|A)$/.test(token)) return EGO_SOFT.scale;
  return undefined;
}

function RichEgogramText({ text, className }: { text: string; className?: string }) {
  const parts = text.split(EGO_SOFT_TOKEN);
  return (
    <span className={className}>
      {parts.map((part, index) => {
        const color = softTone(part);
        return color ? (
          <span key={`${index}-${part}`} style={{ color }}>
            {part}
          </span>
        ) : (
          <span key={`${index}-${part}`}>{part}</span>
        );
      })}
    </span>
  );
}

const RESULTS_VIS_TITLE =
  'bg-white/[0.03] px-3 py-2.5 text-sm font-bold leading-snug text-slate-100 sm:text-base';
const RESULTS_VIS_RULE = 'mx-3 border-b border-white/15';

function ResultsVisCard({
  title,
  children,
  balance = false,
  marker = '◈',
}: {
  title: string;
  children: ReactNode;
  balance?: boolean;
  /** 「그림 N」 대신 타이틀 앞 장식 기호 */
  marker?: string;
}) {
  return (
    <div className="overflow-hidden rounded-lg ring-1 ring-white/10">
      <p className={`${RESULTS_VIS_TITLE} flex items-center gap-2`}>
        <span
          className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-sm bg-sky-500/20 text-xs font-black leading-none text-sky-300"
          aria-hidden
        >
          {marker}
        </span>
        <span>{title}</span>
      </p>
      <div className={RESULTS_VIS_RULE} />
      <div
        className={
          balance
            ? 'flex min-h-[11rem] flex-col justify-center pt-2 pb-3'
            : 'pt-2 pb-3'
        }
      >
        {children}
      </div>
    </div>
  );
}

function CompositionDonut({
  pos,
  neg,
  posPct,
  negPct,
}: {
  pos: number;
  neg: number;
  posPct: number;
  negPct: number;
}) {
  const diffPct = posPct - negPct;
  const diffLabel = `${diffPct > 0 ? '+' : ''}${diffPct}%`;
  return (
    <div className="flex items-center justify-center gap-4 px-2 sm:justify-start">
      <div
        className="relative h-28 w-28 shrink-0 rounded-full"
        style={{ background: `conic-gradient(#38bdf8 0 ${posPct}%, ${EGO_NEG_COLOR} ${posPct}% 100%)` }}
        role="img"
        aria-label={`긍정 ${posPct}%, 부정 ${negPct}%, 차이 ${diffLabel}`}
      >
        <div className="absolute inset-[18%] flex flex-col items-center justify-center rounded-full bg-[#070d18] text-center leading-tight">
          <span className="text-xs font-bold text-sky-300">긍정 {pos}</span>
          <span className="mt-0.5 text-xs font-bold" style={{ color: EGO_NEG_LEGEND_COLOR }}>
            부정 {neg}
          </span>
        </div>
      </div>
      <ul className="space-y-1.5 text-sm leading-relaxed text-slate-200 sm:text-base">
        <li className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-sky-400" />
          긍정 {pos}점 · {posPct}%
        </li>
        <li className="flex items-center gap-2 font-semibold" style={{ color: EGO_NEG_LEGEND_COLOR }}>
          <span className="h-2.5 w-2.5 rounded-sm" style={{ background: EGO_NEG_LEGEND_COLOR }} />
          부정 {neg}점 · {negPct}%
        </li>
        <li className="flex items-center gap-2 font-semibold text-rose-300">
          <span className="h-2.5 w-2.5 rounded-sm bg-rose-400" />
          차이 {diffLabel}
        </li>
      </ul>
    </div>
  );
}

function StageMarkerChart({ stage }: { stage: number }) {
  return (
    <div className="px-1">
      <div className="relative mx-2 h-24">
        <div className="absolute left-0 right-0 top-8 h-px bg-white/20" />
        <div className="absolute left-[33%] right-[33%] top-8 h-px bg-sky-400/70" />
        <div className="relative flex h-full items-start justify-between">
          {Array.from({ length: 9 }, (_, i) => {
            const n = i + 1;
            const active = n === stage;
            const recommended = n >= 4 && n <= 6;
            return (
              <div key={n} className="flex w-6 flex-col items-center">
                <span className={`mb-1 text-xs font-bold tabular-nums ${active ? 'text-sky-300' : 'text-transparent'}`}>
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
                <span className={`mt-2 text-xs tabular-nums ${active ? 'font-bold text-white' : 'text-slate-400'}`}>{n}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function ScaleOutcomeNarrative({
  scaleId,
  name,
  scale,
  entry,
  manual,
}: {
  scaleId: EgoScaleId;
  name: string;
  scale: EgoOkScaleScore;
  entry: Plus243ScaleEntry;
  manual: ManualNineStageInsight;
}) {
  const summaryLead =
    manual.strengths[0] ?? `${name} 합 ${scale.raw}점 · 243+ ${entry.tier.label} (${entry.tier.stage}단계)`;
  const cautionLead =
    manual.cautions[0] ?? '긍정·부정 균형을 상담에서 함께 확인해 주십시오.';
  const extraStrengths = manual.strengths.slice(1, 3);
  const extraCautions = manual.cautions.slice(1, 3);

  return (
    <div className="space-y-4 px-1">
      <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
        {scaleId} · 243+ {entry.tier.label} · {entry.tier.stage}단계 · 이고그램 합 {scale.raw}점
      </p>
      <div>
        <p className="text-sm font-bold tracking-wide text-sky-300 sm:text-base">결과 요약</p>
        <p className="mt-2 text-base leading-relaxed text-slate-200 sm:text-[17px]">
          <RichEgogramText text={summaryLead} />
        </p>
        {extraStrengths.length > 0 ? (
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-200 sm:text-base">
            {extraStrengths.map((line) => (
              <li key={line}>
                <RichEgogramText text={line} />
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <div>
        <p className="text-sm font-bold tracking-wide text-sky-300 sm:text-base">주의 및 시사점</p>
        <p className="mt-2 text-base leading-relaxed text-slate-200 sm:text-[17px]">
          <RichEgogramText text={cautionLead} />
        </p>
        {extraCautions.length > 0 ? (
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-200 sm:text-base">
            {extraCautions.map((line) => (
              <li key={line}>
                <RichEgogramText text={line} />
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}

function EgoScalePoster({
  index,
  scaleId,
  report,
  anchorRef,
}: {
  index: number;
  scaleId: EgoScaleId;
  report: EgoOkReport;
  anchorRef?: (el: HTMLElement | null) => void;
}) {
  const scale = report.egogram.find((s) => s.id === scaleId)!;
  const entry = report.pattern243Plus.byScale[scaleId];
  const name = EGO_ENERGY_DISPLAY_NAMES[scaleId];
  const band = plus243StageBand(entry.tier.stage);
  const manual = buildManualNineStageInsight(
    scaleId,
    scale.raw,
    band === 'normal' ? 'inRange' : band === 'deficit' ? 'low' : 'peak',
  );
  const overview = buildEgoScaleOverviewContent(
    scaleId,
    scale,
    entry,
    EGO_SCALE_PATTERN_ORDER.filter((id) => id !== scaleId).map((id) => ({
      id,
      stage: report.pattern243Plus.byScale[id].tier.stage,
    })),
  );
  const { posPct, negPct } = egoPolaritySharePercents(scale.positiveRaw, scale.negativeRaw);
  return (
    <article
      ref={anchorRef}
      id={`ego-ok-scale-${scaleId}`}
      className="overflow-hidden rounded-2xl bg-[#070d18] ring-1 ring-white/10"
    >
      <header
        className={`relative overflow-hidden px-5 py-5 sm:px-6 sm:py-6 ${EGO_HEADER_GRADIENT[scaleId]}`}
      >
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
            <p className="text-xs font-semibold tracking-[0.22em] text-sky-200/80">
              SCALE {String(index + 1).padStart(2, '0')}
            </p>
            <h3 className="mt-1 text-xl font-black tracking-tight text-white sm:text-2xl">
              {scaleId} · {name}
            </h3>
          </div>
          <TraitPatternGlyph tier={entry.tier} />
        </div>
      </header>

      <div className="grid gap-6 p-4 sm:p-5">
        <section>
          <PosterSectionTitle no="01" ko="검사 결과" en="Results" />
          <ScalePatternSummaryLine
            tierLabel={entry.tier.label}
            stage={entry.tier.stage}
            raw={scale.raw}
          />
          <div className="grid gap-4 md:grid-cols-2 md:items-stretch">
            <ResultsVisCard title="243+플러스 총 9단계" balance>
              <StageMarkerChart stage={entry.tier.stage} />
            </ResultsVisCard>
            <ResultsVisCard title="긍정·부정 비교" balance>
              <CompositionDonut
                pos={scale.positiveRaw}
                neg={scale.negativeRaw}
                posPct={posPct}
                negPct={negPct}
              />
            </ResultsVisCard>
          </div>
        </section>

        <section className="space-y-5">
          <PosterSectionTitle no="02" ko="요약" en="Summary" />
          <div className="space-y-4">
            {overview.blocks.map((block) => (
              <div key={block.title}>
                  <p
                    className={`text-base font-bold tracking-wide ${
                      block.title.includes('이번 검사') ? 'text-amber-300' : 'text-sky-300'
                    }`}
                  >
                    <RichEgogramText text={block.title} />
                  </p>
                  {block.linkage ? (
                    <EgogramLinkageTable selfId={block.linkage.selfId} rows={block.linkage.rows} />
                  ) : (
                    <ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-200 sm:text-base">
                      {block.lines.map((line) => (
                        <li key={line}>
                          <RichEgogramText text={line} />
                        </li>
                      ))}
                    </ul>
                  )}
              </div>
            ))}
          </div>
          <ScaleOutcomeNarrative
            scaleId={scaleId}
            name={name}
            scale={scale}
            entry={entry}
            manual={manual}
          />
        </section>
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
        <p className="mb-2 text-sm font-bold tracking-wide text-slate-300">양극 비율</p>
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
      <ul className="mt-4 space-y-2.5 border-t border-white/10 pt-4 text-base leading-relaxed text-slate-200 sm:text-[17px]">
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
          className="mt-4 text-sm font-semibold text-orange-300/90 hover:text-orange-200"
        >
          → {formatEgoOkSectionTitle(tabNo, '오케이그램')} 상세
        </button>
      ) : null}
    </article>
  );
}

const EGO_HEADER_GRADIENT: Record<EgoScaleId, string> = {
  CP: 'bg-gradient-to-r from-black via-orange-950 to-orange-600',
  NP: 'bg-gradient-to-r from-black via-emerald-950 to-emerald-600',
  A: 'bg-gradient-to-r from-black via-sky-950 to-sky-600',
  FC: 'bg-gradient-to-r from-black via-fuchsia-950 to-fuchsia-600',
  AC: 'bg-gradient-to-r from-black via-violet-950 to-violet-600',
};

const EGO_QUICK_NAV_RING: Record<EgoScaleId, string> = {
  CP: 'ring-orange-400/50 hover:bg-orange-500/20 text-orange-100',
  NP: 'ring-emerald-400/50 hover:bg-emerald-500/20 text-emerald-100',
  A: 'ring-sky-400/50 hover:bg-sky-500/20 text-sky-100',
  FC: 'ring-fuchsia-400/50 hover:bg-fuchsia-500/20 text-fuchsia-100',
  AC: 'ring-violet-400/50 hover:bg-violet-500/20 text-violet-100',
};

function EgogramScaleQuickNav({ onJump }: { onJump: (id: EgoScaleId) => void }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return createPortal(
    <nav
      className="pointer-events-none fixed right-2 top-1/2 z-[60] flex -translate-y-1/2 flex-col gap-1.5 sm:right-4 sm:gap-2"
      aria-label="이고그램 바로가기"
    >
      {EGO_SCALE_PATTERN_ORDER.map((id) => (
        <button
          key={id}
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onJump(id);
          }}
          className={`pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full bg-[#070d18]/90 text-[10px] font-black tabular-nums shadow-lg ring-1 backdrop-blur-sm transition sm:h-10 sm:w-10 sm:text-[11px] ${EGO_QUICK_NAV_RING[id]}`}
          title={`${id} — ${EGO_ENERGY_DISPLAY_NAMES[id]}`}
        >
          {id}
        </button>
      ))}
    </nav>,
    document.body,
  );
}

function SectionHeading({ pill, title }: { pill: string; title: string }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className={ACCENT_PILL}>{pill}</span>
      <h4 className="text-base font-bold text-white sm:text-lg">{title}</h4>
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
  const tabNav = useEgoOkReportTabNav();
  const scaleAnchors = useRef<Partial<Record<EgoScaleId, HTMLElement>>>({});

  const jumpToScale = useCallback(
    (id: EgoScaleId) => {
      const run = () => {
        const target = scaleAnchors.current[id];
        if (!target || !tabNav) return;
        tabNav.scrollPanelElementToTop(target);
      };
      run();
      requestAnimationFrame(run);
    },
    [tabNav],
  );

  return (
    <section
      className={`relative mx-auto w-full space-y-5 pr-11 sm:pr-0 md:max-w-[42rem] ${
        embedded
          ? ''
          : 'rounded-2xl border-2 border-white bg-slate-900/50 p-4 shadow-xl sm:p-6'
      }`}
    >
      <EgogramScaleQuickNav onJump={jumpToScale} />
      {!embedded ? (
        <header className="border-b border-white/10 pb-3">
          <h2 className="text-base font-semibold tracking-tight text-white sm:text-lg">이고그램 특징</h2>
        </header>
      ) : null}

      <ScaleTraitsPatternHero report={report} />

      <section className="space-y-5">
        <SectionHeading pill="이고그램" title="CP · NP · A · FC · AC" />
        <div className="space-y-6">
          {EGO_SCALE_PATTERN_ORDER.map((id, index) => (
            <EgoScalePoster
              key={id}
              index={index}
              scaleId={id}
              report={report}
              anchorRef={(el) => {
                if (el) scaleAnchors.current[id] = el;
                else delete scaleAnchors.current[id];
              }}
            />
          ))}
        </div>
      </section>

      <section className="space-y-4 border-t border-white/10 pt-5">
        <SectionHeading pill="오케이그램" title="타인(U) · 자기(I)" />
        <div className="grid gap-4">
          <OkAxisTraitBlock axisLabel="타인 (U)" plusId="U+" minusId="U-" report={report} rows={rows} />
          <OkAxisTraitBlock axisLabel="자기 (I)" plusId="I+" minusId="I-" report={report} rows={rows} />
        </div>
      </section>

      <footer className="rounded-xl bg-slate-950/70 px-4 py-3 text-sm leading-relaxed text-slate-300 ring-1 ring-white/[0.06] sm:text-base">
        243+ 4~6단계(권장) 대비, 긍·부 비율이 높은 이고그램을 상담에서 우선 연결해 주십시오.
      </footer>
    </section>
  );
}