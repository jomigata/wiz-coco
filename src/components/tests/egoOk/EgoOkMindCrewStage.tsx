'use client';

import {
  buildMindCrewScene,
  generateMindCrewReportPngDataUrl,
  MIND_CREW_CANVAS,
  MIND_CREW_FALLBACK_SRC,
  type MindCrewScene,
} from '@/lib/egoOkMindCrew';
import type { EgoOkReport } from '@/lib/egoOkScoring';
import { useCallback, useMemo, useState } from 'react';

function reportCrewVisualKey(report: EgoOkReport): string {
  return [
    report.patternCode,
    ...report.egogram.map((s) => `${s.id}:${s.raw}`),
  ].join('|');
}

export default function EgoOkMindCrewStage({ report }: { report: EgoOkReport }) {
  const visualKey = reportCrewVisualKey(report);
  const scene: MindCrewScene = useMemo(() => buildMindCrewScene(report), [report, visualKey]);
  const [exporting, setExporting] = useState(false);
  const [bgError, setBgError] = useState(false);

  const handleDownloadPng = useCallback(async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const dataUrl = await generateMindCrewReportPngDataUrl(scene);
      const a = document.createElement('a');
      a.href = dataUrl;
      const safeCode = (scene.patternCode || 'report').replace(/[^A-Za-z0-9_-]/g, '');
      a.download = `ego-ok-mind-crew-${safeCode}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch {
      // 다운로드 실패 시 조용히 종료
    } finally {
      setExporting(false);
    }
  }, [exporting, scene]);

  const bottomPct =
    ((MIND_CREW_CANVAS.height - MIND_CREW_CANVAS.footY) / MIND_CREW_CANVAS.height) * 100;

  return (
    <div className="mb-2.5 w-full">
      <div
        className="relative w-full overflow-hidden rounded-lg bg-[#f9f6ee] shadow-sm ring-1 ring-white/20"
        style={{ aspectRatio: `${MIND_CREW_CANVAS.width} / ${MIND_CREW_CANVAS.height}` }}
        data-mind-crew-pattern={scene.patternDotLabel}
      >
        {/* 1. 배경 무대 + 243+ 권장구간 A/B/C level 가이드선 */}
        <img
          src={bgError ? MIND_CREW_FALLBACK_SRC : scene.stageBgSrc}
          alt={scene.bannerTitle}
          className="block h-full w-full select-none object-cover"
          onError={() => setBgError(true)}
        />

        {/* 2. 점수(10~50) 비례 사전 생성 캐릭터 5인 (머리끝선 = 검사값 높이 일치) */}
        {!bgError &&
          scene.slots.map((slot) => {
            const leftPct = (slot.centerX / MIND_CREW_CANVAS.width) * 100;
            const heightPct = (slot.charHeightPx / MIND_CREW_CANVAS.height) * 100;
            return (
              <img
                key={`${slot.id}-${slot.clampedScore}`}
                src={slot.charSrc}
                alt={`${slot.id} (${slot.roleLabel}) ${slot.clampedScore}점 ${slot.tierSuperLabel}`}
                data-crew-scale={slot.id}
                data-crew-score={slot.clampedScore}
                className="pointer-events-none absolute w-auto max-w-none -translate-x-1/2 select-none"
                style={{
                  left: `${leftPct}%`,
                  bottom: `${bottomPct}%`,
                  height: `${heightPct}%`,
                }}
              />
            );
          })}

        {/* 3. 1024×768 단일 좌표계 SVG 텍스트·배지·점수 오버레이 (모든 화면폭에서 완벽 비례) */}
        {!bgError && (
          <svg
            viewBox={`0 0 ${MIND_CREW_CANVAS.width} ${MIND_CREW_CANVAS.height}`}
            className="pointer-events-none absolute inset-0 h-full w-full select-none"
            role="img"
            aria-label={`${scene.bannerTitle} — ${scene.slots
              .map((s) => `${s.footerLine1} ${s.footerLine2}`)
              .join(', ')}`}
          >
            {/* 상단 리본 배너 타이틀 */}
            <text
              x={MIND_CREW_CANVAS.width / 2}
              y={MIND_CREW_CANVAS.ribbonCenterY}
              textAnchor="middle"
              dominantBaseline="central"
              fill="#231f1b"
              fontSize="29"
              fontWeight="800"
              style={{
                fontFamily:
                  '"Pretendard", "Noto Sans KR", "Malgun Gothic", "Apple SD Gothic Neo", sans-serif',
              }}
            >
              {scene.bannerTitle}
            </text>

            {/* 캐릭터 머리 위 이름표 배지 + 하단 단상 점수·상태 텍스트 */}
            {scene.slots.map((slot) => {
              const bx = slot.centerX - slot.badgeWidth / 2;
              const by = slot.badgeTopY;
              return (
                <g key={slot.id}>
                  <rect
                    x={bx}
                    y={by}
                    width={slot.badgeWidth}
                    height={slot.badgeHeight}
                    rx={12}
                    ry={12}
                    fill={slot.badgeBg}
                    stroke={slot.badgeBorder}
                    strokeWidth="1.5"
                  />
                  <text
                    x={slot.centerX}
                    y={by + 23}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#26201a"
                    fontSize="22"
                    fontWeight="800"
                  >
                    {slot.id}
                  </text>
                  <text
                    x={slot.centerX}
                    y={by + 46}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#322a23"
                    fontSize="15"
                    fontWeight="700"
                  >
                    ({slot.roleLabel})
                  </text>

                  {/* 하단 단상 정면: 점수·단계 + 상태 태그 */}
                  <text
                    x={slot.centerX}
                    y={MIND_CREW_CANVAS.podiumFrontCenterY - 12}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#2a241e"
                    fontSize="18"
                    fontWeight="700"
                  >
                    {slot.footerLine1}
                  </text>
                  <text
                    x={slot.centerX}
                    y={MIND_CREW_CANVAS.podiumFrontCenterY + 14}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={slot.bandColor}
                    fontSize="16"
                    fontWeight="700"
                  >
                    {slot.footerLine2}
                  </text>
                </g>
              );
            })}
          </svg>
        )}
      </div>

      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-400">
        <span>
          머리끝 높이는 검사 점수(10~50)와 비례하며, 주황 점선 구간이{' '}
          <strong className="font-semibold text-amber-300">243+ 권장구간(B · 24~36)</strong>입니다.
        </span>
        <button
          type="button"
          onClick={handleDownloadPng}
          disabled={exporting || bgError}
          className="rounded-md border border-sky-400/35 bg-sky-500/15 px-2 py-0.5 text-[10px] font-semibold text-sky-200 transition hover:bg-sky-500/25 disabled:opacity-50"
        >
          {exporting ? '이미지 생성 중…' : '리포트 이미지 저장 (PNG)'}
        </button>
      </div>
    </div>
  );
}
