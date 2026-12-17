'use client';

import type { ReactNode } from 'react';
import type { EgoOkScaleScore } from '@/lib/egoOkScoring';
import {
  buildPlus243CounselBrief,
  counselBriefPatternCard,
  counselEnergyExtremeLines,
  counselEnergyExtremeScaleGroups,
  counselRelativeLowEnergyLabel,
  type CounselBriefAction,
  type CounselScaleRow,
  type CounselTopic,
} from '@/lib/egoOkPlus243CounselBrief';
import { Plus243CounselTopicText, Plus243KeyText } from '@/components/tests/egoOk/Plus243Display';
import {
  PLUS243_RECOMMENDED_STAGE_MAX,
  PLUS243_RECOMMENDED_STAGE_MIN,
} from '@/lib/egogram243Plus';
import { ReportInsightBlock } from '@/components/tests/egoOk/egoOkReportInsight';
import { buildEgogramPolarityCounselBriefNote } from '@/lib/egoOkEgogramPolarity';
import { egoOkValidityJudgmentAccentClass } from '@/lib/egoOkValidityStatusStyle';

/** 타당도 탭 차트·판정과 동일 계열 (#34d399 · #facc15 · #ef4444) */
function meterCellClass(stage: number, index: number): string {
  if (index >= stage) return 'bg-white/10';
  if (stage <= 3) return 'bg-yellow-400';
  if (stage >= 7) return 'bg-red-400';
  return 'bg-emerald-400';
}

function actionClass(action: CounselBriefAction): string {
  if (action === 'raise-urgent' || action === 'lower-urgent') return egoOkValidityJudgmentAccentClass('invalid');
  if (action === 'raise' || action === 'lower') return egoOkValidityJudgmentAccentClass('caution');
  return egoOkValidityJudgmentAccentClass('normal');
}

function bandClass(bandLabel: string): string {
  if (bandLabel === '권장') return egoOkValidityJudgmentAccentClass('normal');
  if (bandLabel === '부족' || bandLabel === '매우 낮음') return egoOkValidityJudgmentAccentClass('caution');
  if (bandLabel === '과잉') return egoOkValidityJudgmentAccentClass('invalid');
  return 'text-slate-200';
}

function StageMeter({ stage }: { stage: number }) {
  return (
    <span className="inline-flex items-center gap-1" aria-label={`${stage}단계`}>
      <span className="inline-flex gap-0.5" aria-hidden>
        {Array.from({ length: 9 }, (_, index) => (
          <span key={index} className={`h-3 w-1.5 rounded-sm ${meterCellClass(stage, index)}`} />
        ))}
      </span>
      <span
        className={`tabular-nums font-semibold ${egoOkValidityJudgmentAccentClass(
          stage <= 3 ? 'caution' : stage >= 7 ? 'invalid' : 'normal',
        )}`}
      >
        {stage}
      </span>
    </span>
  );
}

function ScaleTable({ rows }: { rows: CounselScaleRow[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-white/10 bg-black/15">
      <table className="w-full min-w-[36rem] border-collapse text-left text-sm text-slate-200">
        <thead>
          <tr className="bg-white/[0.06] text-xs font-semibold tracking-wide text-slate-300">
            <th className="px-3 py-2">자아</th>
            <th className="px-3 py-2">9단계</th>
            <th className="px-3 py-2">구간</th>
            <th className="px-3 py-2">이번 상담</th>
            <th className="px-3 py-2">쉽게 읽기</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={row.id} className={index % 2 === 0 ? 'bg-black/20' : 'bg-white/[0.04]'}>
              <td className="whitespace-nowrap px-3 py-2 font-semibold text-slate-100">
                {row.id}
                <span className="ml-1 font-normal text-slate-400">{row.name}</span>
              </td>
              <td className="px-3 py-2">
                <StageMeter stage={row.stage} />
              </td>
              <td className={`whitespace-nowrap px-3 py-2 font-semibold ${bandClass(row.bandLabel)}`}>
                {row.bandLabel}
              </td>
              <td className={`whitespace-nowrap px-3 py-2 font-semibold ${actionClass(row.action)}`}>
                <Plus243KeyText text={row.actionLabel} />
              </td>
              <td className="px-3 py-2 leading-relaxed">
                <Plus243KeyText text={row.focus} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function HeroSideCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="w-full rounded-lg border border-white/15 bg-black/25 px-3 py-3 sm:px-4 sm:py-3.5">
      <p className="text-[11px] font-semibold tracking-wide text-indigo-200/90">{title}</p>
      <div className="mt-2 text-sm leading-relaxed text-slate-300 sm:text-[15px] [word-break:keep-all]">
        {children}
      </div>
    </div>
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

function EnergyExtremeSideCard({ scales }: { scales: CounselScaleRow[] }) {
  const groups = counselEnergyExtremeScaleGroups(scales);
  const { weak: flatWeakNote } = counselEnergyExtremeLines(scales);
  const lowLabels = counselRelativeLowEnergyLabel(
    groups.flatStage != null ? scales : groups.weaks,
  );

  if (groups.flatStage != null) {
    const note = flatWeakNote?.replace(/^[^:]+:\s*/, '') ?? '';
    return (
      <HeroSideCard title={lowLabels.cardTitle}>
        <p className="text-slate-200">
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
      <div className="flex flex-col gap-2">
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
}: {
  patternCard: ReturnType<typeof counselBriefPatternCard>;
  scales: CounselScaleRow[];
}) {
  return (
    <div className="flex min-w-0 w-full flex-1 flex-col gap-2.5">
      <HeroSideCard title="패턴 한줄 요약">
        <p>
          <Plus243KeyText text={patternCard.situation} />
        </p>
        <p className="mt-2 border-t border-white/10 pt-2 text-slate-200">
          <span className="text-[11px] font-semibold tracking-wide text-indigo-200/90">상담 방향</span>
          <span className="mt-1 block">
            <Plus243KeyText text={patternCard.counselFocus} />
          </span>
        </p>
      </HeroSideCard>
      <EnergyExtremeSideCard scales={scales} />
    </div>
  );
}

function counselTopicIsPriority(topic: CounselTopic): boolean {
  const hay = `${topic.label} ${topic.title} ${topic.evidence}`;
  return /매우 낮음|과잉/.test(hay);
}

function PolarityTopicsNote({ egogram }: { egogram: EgoOkScaleScore[] }) {
  const note = buildEgogramPolarityCounselBriefNote(egogram);

  if (!note.items.length) {
    return (
      <p className="mb-3 rounded-xl border border-emerald-500/20 bg-emerald-950/20 px-3 py-2.5 text-sm leading-relaxed text-slate-300 sm:px-4">
        <span className="font-semibold text-emerald-200/95">부정성</span>
        <span className="text-slate-500"> · </span>
        {note.headline}
      </p>
    );
  }

  return (
    <div className="mb-3 rounded-xl border border-rose-500/25 bg-rose-950/15 px-3 py-3 sm:px-4">
      <p className="text-sm font-semibold text-rose-200/95">부정성 — 주의할 자아</p>
      <p className="mt-1 text-xs leading-relaxed text-slate-400 sm:text-sm">{note.headline}</p>
      <ul className="mt-2.5 space-y-2 text-sm leading-relaxed text-slate-300 sm:text-[15px]">
        {note.items.map((item) => (
          <li key={item.id} className="flex gap-2">
            <span className="shrink-0 font-mono text-xs font-bold text-slate-200 sm:text-sm">{item.id}</span>
            <span className="min-w-0">
              <span className="font-semibold tabular-nums text-rose-300/95">부정 {item.negativePct}%</span>
              {item.comment ? (
                <>
                  <span className="text-slate-600"> — </span>
                  {item.comment}
                </>
              ) : null}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function TopicCard({ topic, index }: { topic: CounselTopic; index: number }) {
  const priority = counselTopicIsPriority(topic);
  const numberClass = priority
    ? 'bg-rose-500/20 text-rose-50 ring-rose-400/35'
    : 'bg-white/10 text-slate-100 ring-white/15';
  const rowClass = priority ? 'bg-rose-950/15' : '';

  return (
    <li
      className={`flex flex-col gap-2 border-t border-white/10 px-3 py-3 first:border-t-0 sm:flex-row sm:items-start sm:gap-4 sm:px-4 ${rowClass}`}
    >
      <div className="flex min-w-[5.5rem] shrink-0 items-center gap-2 sm:flex-col sm:items-start sm:gap-1">
        <span
          className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-sm font-bold ring-1 ${numberClass}`}
        >
          {index + 1}
        </span>
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-slate-100 sm:text-base">
          <Plus243CounselTopicText variant="title" text={topic.title} />
        </p>
        {topic.label ? (
          <p className="mt-1 text-xs font-medium tracking-wide text-slate-400 sm:text-sm">
            <Plus243CounselTopicText variant="label" text={topic.label} />
          </p>
        ) : null}
        {topic.evidence ? (
          <p className="mt-2 text-sm leading-relaxed text-slate-400 sm:text-[15px]">
            <Plus243CounselTopicText variant="body" text={topic.evidence} />
          </p>
        ) : null}
        {topic.counsel ? (
          <p className="mt-2 text-sm leading-relaxed text-slate-300 sm:text-[15px]">
            <span className="text-[11px] font-semibold tracking-wide text-slate-500">상담 포인트</span>
            <span className="text-slate-600"> · </span>
            <Plus243CounselTopicText variant="body" text={topic.counsel} />
          </p>
        ) : null}
      </div>
    </li>
  );
}

export default function EgoOkPlus243CounselBriefPanel({
  egogram,
  chart,
  basicPattern = '',
}: {
  egogram: EgoOkScaleScore[];
  chart?: ReactNode;
  /** 43/44 기본 형태명 — 스타일 한줄 요약 가중치에 사용 */
  basicPattern?: string;
}) {
  const brief = buildPlus243CounselBrief(egogram, basicPattern);
  const patternCard = counselBriefPatternCard(brief.scales, egogram, basicPattern);

  return (
    <div className="space-y-3">
      <ReportInsightBlock
        tone="indigo"
        title={<span className="text-base font-bold tracking-tight sm:text-lg">한눈에 읽는 해석</span>}
      >
        <div className="flex w-full flex-col items-stretch gap-4 lg:flex-row lg:items-start lg:gap-4">
          {chart ? (
            <div className="mx-auto w-full max-w-[16.75rem] shrink-0 lg:mx-0">{chart}</div>
          ) : null}
          <ChartHeroSummaryColumn patternCard={patternCard} scales={brief.scales} />
        </div>
      </ReportInsightBlock>

      <ReportInsightBlock
        tone="sky"
        title={<span className="text-base font-bold tracking-tight sm:text-lg">상담에 꼭 필요한 주제</span>}
      >
        <p className="mb-3 text-sm leading-relaxed text-slate-400 sm:text-base">
          검사 결과를 바탕으로, 이번 상담에서 우선 다룰 주제와 대화 내용을 정리했습니다.
        </p>
        <PolarityTopicsNote egogram={egogram} />
        <ol className="divide-y divide-white/10 rounded-xl border border-white/10 bg-black/15">
          {brief.topics.map((topic, index) => (
            <TopicCard key={`${topic.title}-${topic.label}`} topic={topic} index={index} />
          ))}
        </ol>
      </ReportInsightBlock>

      <ReportInsightBlock
        tone="emerald"
        title={<span className="text-base font-bold tracking-tight sm:text-lg">9단계 위치</span>}
      >
        <ScaleTable rows={brief.scales} />
      </ReportInsightBlock>

      <ReportInsightBlock
        tone="indigo"
        title={<span className="text-base font-bold tracking-tight sm:text-lg">자아 사이 영향</span>}
      >
        <div className="overflow-x-auto rounded-xl border border-white/10 bg-black/15">
          <table className="w-full min-w-[36rem] border-collapse text-left text-sm text-slate-200">
            <thead>
              <tr className="bg-white/[0.06] text-xs font-semibold tracking-wide text-slate-300">
                <th className="px-3 py-2">관계</th>
                <th className="px-3 py-2">현재 단계</th>
                <th className="px-3 py-2">쉽게 읽기</th>
                <th className="px-3 py-2">상담</th>
              </tr>
            </thead>
            <tbody>
              {brief.pairs.map((row, index) => (
                <tr key={row.id} className={index % 2 === 0 ? 'bg-black/20' : 'bg-white/[0.04]'}>
                  <td className="whitespace-nowrap px-3 py-2 font-semibold text-slate-100">
                    <Plus243KeyText text={row.title} />
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 tabular-nums">
                    <Plus243KeyText text={row.stages} />
                  </td>
                  <td className="px-3 py-2 leading-relaxed">
                    <Plus243KeyText text={row.influence} />
                  </td>
                  <td className="px-3 py-2 font-medium leading-relaxed">
                    <Plus243KeyText text={row.counsel} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ReportInsightBlock>
    </div>
  );
}
