'use client';

import { useCallback, type KeyboardEvent, type ReactNode } from 'react';
import type { EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';
import {
  EGO_OK_SCALE_ANALYSIS_TAB,
  useEgoOkReportTabNav,
} from '@/components/tests/egoOk/egoOkReportTabNav';
import {
  buildPlus243CounselBrief,
  counselBriefPatternCard,
  counselEnergyExtremeLines,
  counselEnergyExtremeScaleGroups,
  counselRelativeLowEnergyLabel,
  type CounselScaleRow,
} from '@/lib/egoOkPlus243CounselBrief';
import { Plus243KeyText, Plus243StagePatternParen } from '@/components/tests/egoOk/Plus243Display';
import EgoOkReportScrollRegion from '@/components/tests/egoOk/EgoOkReportScrollRegion';
import {
  PLUS243_RECOMMENDED_STAGE_MAX,
  PLUS243_RECOMMENDED_STAGE_MIN,
} from '@/lib/egogram243Plus';
import { ReportInsightBlock } from '@/components/tests/egoOk/egoOkReportInsight';
import { ScaleGraphSideCard } from '@/components/tests/egoOk/EgoOkReportScaleBreakdownSection';
import { egoOkValidityJudgmentAccentClass } from '@/lib/egoOkValidityStatusStyle';
import { EGO_OK_REPORT_READABLE_BODY_COMPACT } from '@/components/tests/egoOk/egoOkReportReadable';

/** 타당도 탭 차트·판정과 동일 계열 (#34d399 · #facc15 · #ef4444) */
function meterCellClass(stage: number, index: number): string {
  if (index >= stage) return 'bg-white/10';
  if (stage <= 3) return 'bg-yellow-400';
  if (stage >= 7) return 'bg-red-400';
  return 'bg-emerald-400';
}

function bandClass(bandLabel: string): string {
  if (bandLabel === '권장') return egoOkValidityJudgmentAccentClass('normal');
  if (bandLabel === '부족' || bandLabel === '매우 낮음') return egoOkValidityJudgmentAccentClass('caution');
  if (bandLabel === '과잉') return egoOkValidityJudgmentAccentClass('invalid');
  return 'text-slate-200';
}

function StageMeter({ stage }: { stage: number }) {
  return (
    <span
      className="inline-flex max-w-none flex-nowrap items-center gap-2 whitespace-nowrap"
      aria-label={`${stage}단계`}
    >
      <span className="inline-flex shrink-0 gap-0.5" aria-hidden>
        {Array.from({ length: 9 }, (_, index) => (
          <span key={index} className={`h-3 w-1.5 rounded-sm ${meterCellClass(stage, index)}`} />
        ))}
      </span>
      <span
        className={`inline-flex shrink-0 flex-nowrap items-baseline tabular-nums font-semibold ${egoOkValidityJudgmentAccentClass(
          stage <= 3 ? 'caution' : stage >= 7 ? 'invalid' : 'normal',
        )}`}
      >
        {stage}
        <Plus243StagePatternParen stage={stage} />
      </span>
    </span>
  );
}

function tableCellPad(compact: boolean): string {
  return compact ? 'px-2 py-1' : 'px-3 py-2';
}

/** 243+ 9단계 표 — 칼럼 타이틀 + 셀 값 범주 안내(소타이틀) */
function ScaleTableColumnHead({
  pad,
  title,
  subtitle,
  className = '',
}: {
  pad: string;
  title: string;
  subtitle?: string;
  className?: string;
}) {
  if (!subtitle) {
    return <th className={`${pad} whitespace-nowrap ${className}`}>{title}</th>;
  }
  return (
    <th className={`${pad} align-bottom font-semibold`}>
      <div className="flex flex-col gap-0.5 leading-tight">
        <span className="tracking-wide text-slate-300">{title}</span>
        <span className="text-[10px] font-normal tracking-normal text-slate-400">{subtitle}</span>
      </div>
    </th>
  );
}

function Plus243ScaleRowDetailAffordance({ compact }: { compact?: boolean }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-end gap-0.5 font-medium text-slate-400 ${
        compact ? 'text-[11px]' : 'text-xs'
      }`}
    >
      상세보기
      <svg
        className="h-3.5 w-3.5 shrink-0 text-rose-400"
        viewBox="0 0 20 20"
        fill="currentColor"
        aria-hidden
      >
        <path d="M7.75 5.25 12.5 10l-4.75 4.75V5.25z" />
      </svg>
    </span>
  );
}

function ScaleTable({ rows, compact = false }: { rows: CounselScaleRow[]; compact?: boolean }) {
  const pad = tableCellPad(compact);
  const bodyLead = compact ? 'leading-snug' : 'leading-relaxed';
  const tabNav = useEgoOkReportTabNav();

  const goToScaleTab = useCallback(
    (scaleId: EgoScaleId) => {
      tabNav?.selectTab(EGO_OK_SCALE_ANALYSIS_TAB[scaleId]);
    },
    [tabNav],
  );

  const onRowKeyDown = useCallback(
    (event: KeyboardEvent, scaleId: EgoScaleId) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        goToScaleTab(scaleId);
      }
    },
    [goToScaleTab],
  );

  return (
    <EgoOkReportScrollRegion
      className="rounded-xl border border-white/10 bg-black/15"
      scrollClassName="overflow-x-auto"
      axes="horizontal"
    >
      <table className="w-full min-w-[34rem] border-collapse text-left text-sm text-slate-200">
        <thead>
          <tr className="bg-white/[0.06] text-xs font-semibold tracking-wide text-slate-300">
            <ScaleTableColumnHead pad={pad} title="자아" className="min-w-[5.5rem]" />
            <th className={`${pad} min-w-[9.5rem] whitespace-nowrap`}>9단계</th>
            <ScaleTableColumnHead pad={pad} title="에너지" className="min-w-[6.5rem]" />
            <ScaleTableColumnHead pad={pad} title="특징" className="min-w-[3.25rem]" />
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr
              key={row.id}
              className={`cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-sky-400/50 ${
                index % 2 === 0 ? 'bg-black/20' : 'bg-white/[0.04]'
              }`}
              tabIndex={0}
              role="link"
              aria-label={`${row.id} ${row.name} 자아 상세보기`}
              onClick={() => goToScaleTab(row.id)}
              onKeyDown={(event) => onRowKeyDown(event, row.id)}
            >
              <td className={`whitespace-nowrap ${pad} font-semibold text-slate-100`}>
                {row.id}
                <span className="ml-1 font-normal text-slate-400">{row.name}</span>
              </td>
              <td className={`${pad} min-w-[9.5rem] whitespace-nowrap`}>
                <StageMeter stage={row.stage} />
              </td>
              <td
                className={`min-w-[6.5rem] whitespace-nowrap ${pad} font-semibold ${bandClass(row.bandLabel)}`}
              >
                {row.bandLabel}
              </td>
              <td className={`${pad} ${bodyLead} align-top`}>
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-x-2 gap-y-1">
                  <div className="min-w-0 text-left">
                    <Plus243KeyText text={row.focus} />
                  </div>
                  <div className="shrink-0 justify-self-end">
                    <Plus243ScaleRowDetailAffordance compact={compact} />
                  </div>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </EgoOkReportScrollRegion>
  );
}

function PairsTable({
  rows,
  compact = false,
}: {
  rows: ReturnType<typeof buildPlus243CounselBrief>['pairs'];
  compact?: boolean;
}) {
  const pad = tableCellPad(compact);
  const bodyLead = compact ? 'leading-snug' : 'leading-relaxed';
  return (
    <EgoOkReportScrollRegion
      className="rounded-xl border border-white/10 bg-black/15"
      scrollClassName="overflow-x-auto"
      axes="horizontal"
    >
      <table className="w-full min-w-[36rem] border-collapse text-left text-sm text-slate-200">
        <thead>
          <tr className="bg-white/[0.06] text-xs font-semibold tracking-wide text-slate-300">
            <th className={pad}>관계</th>
            <th className={pad}>현재 단계</th>
            <th className={pad}>쉽게 읽기</th>
            <th className={pad}>상담</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={row.id} className={index % 2 === 0 ? 'bg-black/20' : 'bg-white/[0.04]'}>
              <td className={`whitespace-nowrap ${pad} font-semibold text-slate-100`}>
                <Plus243KeyText text={row.title} />
              </td>
              <td className={`whitespace-nowrap ${pad} tabular-nums`}>
                <Plus243KeyText text={row.stages} />
              </td>
              <td className={`${pad} ${bodyLead}`}>
                <Plus243KeyText text={row.influence} />
              </td>
              <td className={`${pad} font-medium ${bodyLead}`}>
                <Plus243KeyText text={row.counsel} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </EgoOkReportScrollRegion>
  );
}

function HeroSideCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <ScaleGraphSideCard title={title} titleClassName="text-indigo-200/90">
      {children}
    </ScaleGraphSideCard>
  );
}

const ENERGY_TIE_META = '(같음)';

function recommendedBandMeta(): string {
  return `(권장구간 ${PLUS243_RECOMMENDED_STAGE_MIN}~${PLUS243_RECOMMENDED_STAGE_MAX}단계)`;
}

/** CP / A — 7단계 · 동일 단계면 뒤에 (같음) */
function formatEnergyCore(rows: CounselScaleRow[]): { text: string; tie: boolean } {
  if (!rows.length) return { text: '—', tie: false };
  const stage = rows[0]!.stage;
  const sameStage = rows.every((row) => row.stage === stage);
  if (rows.length > 1 && sameStage) {
    const ids = rows.map((row) => row.id).join(' / ');
    return { tie: true, text: `${ids} — ${stage}단계` };
  }
  if (rows.length === 1) {
    return { tie: false, text: `${rows[0]!.id} — ${stage}단계` };
  }
  return {
    tie: false,
    text: rows.map((row) => `${row.id} — ${row.stage}단계`).join(' · '),
  };
}

function peakEnergyParts(rows: CounselScaleRow[]): { core: string; meta: string } {
  const core = formatEnergyCore(rows);
  return {
    core: core.text,
    meta: core.tie ? ENERGY_TIE_META : '',
  };
}

function weakEnergyParts(rows: CounselScaleRow[]): { core: string; meta: string } {
  const core = formatEnergyCore(rows);
  const meta = [core.tie ? ENERGY_TIE_META : '', recommendedBandMeta()].filter(Boolean).join(' ');
  return { core: core.text, meta };
}

function EnergyLineMeta({ text }: { text: string }) {
  return <span className="font-normal text-slate-500">{text ? ` ${text}` : null}</span>;
}

function EnergyLineBlock({
  label,
  labelClass,
  core,
  meta,
}: {
  label: string;
  labelClass: string;
  core: string;
  meta: string;
}) {
  return (
    <p className="min-w-0 leading-snug">
      <span className={`font-semibold ${labelClass}`}>{label} </span>
      <Plus243KeyText text={core} />
      <EnergyLineMeta text={meta} />
    </p>
  );
}

function EnergyExtremeSideCard({ scales, compact = false }: { scales: CounselScaleRow[]; compact?: boolean }) {
  const groups = counselEnergyExtremeScaleGroups(scales);
  const { weak: flatWeakNote } = counselEnergyExtremeLines(scales);
  const lowLabels = counselRelativeLowEnergyLabel(
    groups.flatStage != null ? scales : groups.weaks,
  );

  if (groups.flatStage != null) {
    const note = flatWeakNote?.replace(/^[^:]+:\s*/, '') ?? '';
    return (
      <HeroSideCard title={lowLabels.cardTitle}>
        <p className={compact ? BRIEF_COMPACT_BODY : 'text-slate-200'}>
          <span className="font-semibold text-emerald-300">5자아 </span>
          <Plus243KeyText text={`${groups.flatStage}단계`} />
          <EnergyLineMeta text={recommendedBandMeta()} />
          {note ? (
            <>
              <span className="text-slate-500"> · </span>
              <span className="text-slate-300">
                <Plus243KeyText text={note} />
              </span>
            </>
          ) : null}
        </p>
      </HeroSideCard>
    );
  }

  const peak = peakEnergyParts(groups.peaks);
  const weak = weakEnergyParts(groups.weaks);

  return (
    <HeroSideCard title={lowLabels.cardTitle}>
      <div className={`flex flex-col ${compact ? 'gap-1' : 'gap-2'}`}>
        <EnergyLineBlock label="주력" labelClass="text-emerald-300" core={peak.core} meta={peak.meta} />
        <EnergyLineBlock
          label={lowLabels.lineLabel}
          labelClass="text-sky-300"
          core={weak.core}
          meta={weak.meta}
        />
      </div>
    </HeroSideCard>
  );
}

function ChartHeroSummaryColumn({
  patternCard,
  scales,
  compact = false,
}: {
  patternCard: ReturnType<typeof counselBriefPatternCard>;
  scales: CounselScaleRow[];
  compact?: boolean;
}) {
  return (
    <div className={`flex min-w-0 w-full flex-1 flex-col ${compact ? 'gap-1.5' : 'gap-2.5'}`}>
      <HeroSideCard title="이 검사의 윤곽">
        <p className={compact ? BRIEF_COMPACT_BODY : undefined}>
          <Plus243KeyText text={patternCard.situation} />
        </p>
        <p
          className={`border-t border-white/10 text-slate-200 ${compact ? 'mt-1.5 pt-1.5' : 'mt-2 pt-2'} ${compact ? BRIEF_COMPACT_BODY : ''}`}
        >
          <span className="text-[11px] font-semibold tracking-wide text-indigo-200/90">상담 방향</span>
          <span className="mt-1 block">
            <Plus243KeyText text={patternCard.counselFocus} />
          </span>
        </p>
      </HeroSideCard>
      <EnergyExtremeSideCard compact={compact} scales={scales} />
    </div>
  );
}

/** 9단계 표 본문과 동일 — 종합 해석 탭 압축용 */
const BRIEF_COMPACT_BODY = EGO_OK_REPORT_READABLE_BODY_COMPACT;

export default function EgoOkPlus243CounselBriefPanel({
  egogram,
  chart,
  basicPattern = '',
  variant = 'full',
}: {
  egogram: EgoOkScaleScore[];
  chart?: ReactNode;
  /** 43/44 기본 형태명 — 스타일 한줄 요약 가중치에 사용 */
  basicPattern?: string;
  /** 종합 해석 탭: 전 섹션 표시, 여백·글자 축소 */
  variant?: 'full' | 'compactSummary';
}) {
  const brief = buildPlus243CounselBrief(egogram, basicPattern);
  const patternCard = counselBriefPatternCard(brief.scales, egogram, basicPattern);

  const compact = variant === 'compactSummary';

  return (
    <div className={compact ? 'space-y-2' : 'space-y-3'}>
      <ReportInsightBlock compact={compact} tone="indigo" className={compact ? '!p-2.5' : undefined}>
        <div
          className={`flex w-full flex-col items-stretch lg:flex-row lg:items-center ${compact ? 'gap-2 lg:gap-3' : 'gap-4 lg:gap-4'}`}
        >
          {chart ? (
            <div className="mx-auto w-full max-w-[16.75rem] shrink-0 lg:mx-0">{chart}</div>
          ) : null}
          <ChartHeroSummaryColumn compact={compact} patternCard={patternCard} scales={brief.scales} />
        </div>
      </ReportInsightBlock>

      <ReportInsightBlock
        compact={compact}
        tone="emerald"
        className={compact ? '!p-2.5' : undefined}
        title={
          <span className="text-base font-bold tracking-tight sm:text-lg">243+(플러스) - 9단계</span>
        }
      >
        <ScaleTable rows={brief.scales} compact={compact} />
      </ReportInsightBlock>

      <ReportInsightBlock
        compact={compact}
        tone="indigo"
        className={compact ? '!p-2.5' : undefined}
        title={<span className="text-base font-bold tracking-tight sm:text-lg">자아 사이 영향</span>}
      >
        <PairsTable rows={brief.pairs} compact={compact} />
      </ReportInsightBlock>
    </div>
  );
}
