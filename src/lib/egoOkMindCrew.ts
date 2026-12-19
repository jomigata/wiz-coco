import {
  EGO_SCALE_PATTERN_ORDER,
  plus243RecommendedRawRange,
  plus243StageBand,
  rawScoreToPlus243Tier,
  type Plus243StageBand,
  type Plus243Tier,
} from '@/lib/egogram243Plus';
import type { EgoOkReport, EgoScaleId } from '@/lib/egoOkScoring';

/**
 * 5인 마음 크루 동적 합성 캔버스 단일 진실 좌표계 (1024×768, 4:3)
 * - scripts/build-ego-ok-mind-crew-assets.ps1 의 상수와 100% 동일 유지
 * - 각 캐릭터 PNG (`characters/{scale}/{10..50}.png`)의 픽셀 높이 = Round((score / 50) * 440)
 * - 발바닥은 footY(656)에 고정 → 머리끝선 = footY - charHeightPx = ScoreToHeadY(score)
 */
export const MIND_CREW_CANVAS = {
  width: 1024,
  height: 768,
  footY: 656,
  maxCharHeight: 440,
  minScore: 10,
  maxScore: 50,
  ribbonCenterY: 77,
  ribbonBottomY: 108,
  podiumFrontTopY: 685,
  podiumFrontCenterY: 726,
} as const;

export const MIND_CREW_STAGE_BG_SRC = '/ego-ok/mind-crew/stage-bg.png';
export const MIND_CREW_FALLBACK_SRC = '/ego-ok/four-moods/trait-overview-mind-crew.jpg';

export type MindCrewScaleMeta = {
  id: EgoScaleId;
  slug: 'cp' | 'np' | 'a' | 'fc' | 'ac';
  roleLabel: string;
  centerX: number;
  badgeBg: string;
  badgeBorder: string;
};

export const MIND_CREW_SCALE_META: Record<EgoScaleId, MindCrewScaleMeta> = {
  CP: {
    id: 'CP',
    slug: 'cp',
    roleLabel: '원칙·책임',
    centerX: 156,
    badgeBg: '#d8c5b2',
    badgeBorder: '#bfa68e',
  },
  NP: {
    id: 'NP',
    slug: 'np',
    roleLabel: '배려·공감',
    centerX: 327,
    badgeBg: '#f4bbb0',
    badgeBorder: '#df9c8f',
  },
  A: {
    id: 'A',
    slug: 'a',
    roleLabel: '이성·합리',
    centerX: 498,
    badgeBg: '#c1d9ea',
    badgeBorder: '#9cbdd4',
  },
  FC: {
    id: 'FC',
    slug: 'fc',
    roleLabel: '표현·즐거움',
    centerX: 669,
    badgeBg: '#f8de99',
    badgeBorder: '#e2c16f',
  },
  AC: {
    id: 'AC',
    slug: 'ac',
    roleLabel: '협조·신중',
    centerX: 840,
    badgeBg: '#e7d7b9',
    badgeBorder: '#ceba95',
  },
};

export function clampMindCrewScore(raw: number): number {
  if (!Number.isFinite(raw)) return MIND_CREW_CANVAS.minScore;
  return Math.min(
    MIND_CREW_CANVAS.maxScore,
    Math.max(MIND_CREW_CANVAS.minScore, Math.round(raw)),
  );
}

/** 점수(10~50)에 비례하는 사전 생성 캐릭터 이미지 높이(px) */
export function mindCrewScoreToHeightPx(score: number): number {
  const s = clampMindCrewScore(score);
  return Math.round((s / MIND_CREW_CANVAS.maxScore) * MIND_CREW_CANVAS.maxCharHeight);
}

/** 점수(실수·경계선 포함)에 대응하는 캔버스 Y 좌표(머리끝선) */
export function mindCrewScoreToHeadY(score: number): number {
  return MIND_CREW_CANVAS.footY - (score / MIND_CREW_CANVAS.maxScore) * MIND_CREW_CANVAS.maxCharHeight;
}

/** 243+ 권장구간(4~6단계: 24~36점) 기준 A/B/C level 수평 경계 좌표 */
export function mindCrewLevelBounds() {
  const rec = plus243RecommendedRawRange(); // { min: 24, max: 36 }
  return {
    recommendedMin: rec.min,
    recommendedMax: rec.max,
    yAUpper: mindCrewScoreToHeadY(MIND_CREW_CANVAS.maxScore), // 50점 -> 216
    yABBoundary: mindCrewScoreToHeadY(rec.max + 0.5), // 36.5점 -> 334.8
    yBCBoundary: mindCrewScoreToHeadY(rec.min - 0.5), // 23.5점 -> 449.2
    yCLower: mindCrewScoreToHeadY(MIND_CREW_CANVAS.minScore), // 10점 -> 568
  };
}

/** 41개(10~50) × 5 이고그램 사전 생성 PNG 경로 */
export function mindCrewCharacterSrc(scaleId: EgoScaleId, raw: number): string {
  const meta = MIND_CREW_SCALE_META[scaleId];
  const score = clampMindCrewScore(raw);
  return `/ego-ok/mind-crew/characters/${meta.slug}/${score}.png`;
}

/** 243+ 지수를 위첨자 유니코드로 변환 (예: B+ -> B⁺, C− -> C⁻) */
export function formatMindCrewSuperscriptLabel(tierLabel: string): string {
  return tierLabel.replace(/\+/g, '⁺').replace(/[−-]/g, '⁻');
}

export function mindCrewBandTag(band: Plus243StageBand, stage: number): string {
  if (band === 'excess') return '[과잉]';
  if (band === 'deficit') return '[부족]';
  return stage === 5 ? '[안정]' : '[권장]';
}

export function mindCrewBandColor(band: Plus243StageBand): string {
  if (band === 'excess') return '#b45309';
  if (band === 'deficit') return '#0369a1';
  return '#15803d';
}

export type MindCrewSlot = {
  id: EgoScaleId;
  roleLabel: string;
  raw: number;
  clampedScore: number;
  tier: Plus243Tier;
  tierSuperLabel: string;
  band: Plus243StageBand;
  bandTag: string;
  bandColor: string;
  charSrc: string;
  charHeightPx: number;
  headY: number;
  footY: number;
  centerX: number;
  badgeBg: string;
  badgeBorder: string;
  /** 이름표 배지 상단 Y (머리끝 바로 위, 리본 하단 침범 방지) */
  badgeTopY: number;
  badgeWidth: number;
  badgeHeight: number;
  footerLine1: string;
  footerLine2: string;
};

export type MindCrewScene = {
  bannerTitle: string;
  patternDotLabel: string;
  patternCode: string;
  stageBgSrc: string;
  slots: MindCrewSlot[];
};

const BADGE_WIDTH = 126;
const BADGE_HEIGHT = 64;
const BADGE_GAP_ABOVE_HEAD = 14;
const BADGE_MIN_TOP_Y = 118; // 리본 하단(108) 아래 10px 여유

export function buildMindCrewScene(report: EgoOkReport): MindCrewScene {
  const byId = Object.fromEntries(report.egogram.map((s) => [s.id, s])) as Partial<
    Record<EgoScaleId, (typeof report.egogram)[number]>
  >;

  const slots: MindCrewSlot[] = EGO_SCALE_PATTERN_ORDER.map((id) => {
    const meta = MIND_CREW_SCALE_META[id];
    const raw = byId[id]?.raw ?? 30;
    const clampedScore = clampMindCrewScore(raw);
    const tier = rawScoreToPlus243Tier(clampedScore);
    const tierSuperLabel = formatMindCrewSuperscriptLabel(tier.label);
    const band = plus243StageBand(tier.stage);
    const bandTag = mindCrewBandTag(band, tier.stage);
    const bandColor = mindCrewBandColor(band);
    const charHeightPx = mindCrewScoreToHeightPx(clampedScore);
    const headY = MIND_CREW_CANVAS.footY - charHeightPx;
    const badgeTopY = Math.max(
      BADGE_MIN_TOP_Y,
      headY - BADGE_GAP_ABOVE_HEAD - BADGE_HEIGHT,
    );

    return {
      id,
      roleLabel: meta.roleLabel,
      raw,
      clampedScore,
      tier,
      tierSuperLabel,
      band,
      bandTag,
      bandColor,
      charSrc: mindCrewCharacterSrc(id, clampedScore),
      charHeightPx,
      headY,
      footY: MIND_CREW_CANVAS.footY,
      centerX: meta.centerX,
      badgeBg: meta.badgeBg,
      badgeBorder: meta.badgeBorder,
      badgeTopY,
      badgeWidth: BADGE_WIDTH,
      badgeHeight: BADGE_HEIGHT,
      footerLine1: `${id}: ${clampedScore} (${tierSuperLabel})`,
      footerLine2: bandTag,
    };
  });

  const patternDotLabel = slots.map((s) => s.tierSuperLabel).join('·');
  const bannerTitle = `내 안의 5인 마음 크루 (${patternDotLabel} 패턴)`;

  return {
    bannerTitle,
    patternDotLabel,
    patternCode: report.patternCode,
    stageBgSrc: MIND_CREW_STAGE_BG_SRC,
    slots,
  };
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
    img.src = src;
  });
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * 리포트별 5인 마음 크루 완성 이미지(1024×768 PNG)를 브라우저 Canvas에서 합성 생성한다.
 * - 배경(`stage-bg.png`) + 5개 비례 캐릭터(`characters/{scale}/{score}.png`) + 배너/배지/점수 오버레이
 */
export async function renderMindCrewReportToCanvas(
  scene: MindCrewScene,
  canvas?: HTMLCanvasElement,
): Promise<HTMLCanvasElement> {
  const target = canvas ?? document.createElement('canvas');
  target.width = MIND_CREW_CANVAS.width;
  target.height = MIND_CREW_CANVAS.height;
  const ctx = target.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  const [bgImg, ...charImgs] = await Promise.all([
    loadHtmlImage(scene.stageBgSrc),
    ...scene.slots.map((slot) => loadHtmlImage(slot.charSrc)),
  ]);

  // 1. 무대 배경 (243+ 권장구간 A/B/C level 선 포함)
  ctx.clearRect(0, 0, target.width, target.height);
  ctx.drawImage(bgImg, 0, 0, target.width, target.height);

  // 2. 5개 캐릭터 이미지 (발끝 footY=656 기준, 머리끝선=headY 일치)
  scene.slots.forEach((slot, idx) => {
    const ch = charImgs[idx];
    const drawH = slot.charHeightPx;
    const drawW = Math.round((ch.naturalWidth / Math.max(1, ch.naturalHeight)) * drawH);
    const drawX = Math.round(slot.centerX - drawW / 2);
    const drawY = slot.footY - drawH;
    ctx.drawImage(ch, drawX, drawY, drawW, drawH);
  });

  const fontStack =
    '"Pretendard", "Noto Sans KR", "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';

  // 3. 상단 리본 배너 텍스트 오버레이
  ctx.save();
  ctx.font = `800 30px ${fontStack}`;
  ctx.fillStyle = '#231f1b';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(scene.bannerTitle, MIND_CREW_CANVAS.width / 2, MIND_CREW_CANVAS.ribbonCenterY, 620);
  ctx.restore();

  // 4. 캐릭터별 머리 위 이름표 배지 오버레이
  scene.slots.forEach((slot) => {
    const bx = slot.centerX - slot.badgeWidth / 2;
    const by = slot.badgeTopY;
    ctx.save();
    drawRoundedRectPath(ctx, bx, by, slot.badgeWidth, slot.badgeHeight, 12);
    ctx.fillStyle = slot.badgeBg;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = slot.badgeBorder;
    ctx.stroke();

    ctx.fillStyle = '#26201a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `800 22px ${fontStack}`;
    ctx.fillText(slot.id, slot.centerX, by + 23);
    ctx.font = `700 15px ${fontStack}`;
    ctx.fillText(`(${slot.roleLabel})`, slot.centerX, by + 46);
    ctx.restore();
  });

  // 5. 하단 단상 정면 텍스트·점수 오버레이
  scene.slots.forEach((slot) => {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 18px ${fontStack}`;
    ctx.fillStyle = '#2a241e';
    ctx.fillText(slot.footerLine1, slot.centerX, MIND_CREW_CANVAS.podiumFrontCenterY - 12);
    ctx.font = `700 16px ${fontStack}`;
    ctx.fillStyle = slot.bandColor;
    ctx.fillText(slot.footerLine2, slot.centerX, MIND_CREW_CANVAS.podiumFrontCenterY + 14);
    ctx.restore();
  });

  return target;
}

export async function generateMindCrewReportPngDataUrl(scene: MindCrewScene): Promise<string> {
  const canvas = await renderMindCrewReportToCanvas(scene);
  return canvas.toDataURL('image/png');
}
