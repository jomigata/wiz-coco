export type EgoOkReportPrintBlockInput = {
  id?: string;
  title: string;
  subtitle?: string;
  root: HTMLElement;
  /** 다중 블록 인쇄 시 바깥 h2·부제 생략 (본문에 동일 타이틀 있음) */
  omitSectionHeading?: boolean;
  /** 단일 블록 인쇄 시 h1을 「{탭명} — {suffix}」 로 표시 */
  documentHeadingSuffix?: string;
};

const INNER_MIND_INSIGHTS_ID = /^inner-mind-(.+)-insights$/;
const INNER_MIND_SELF_HELP_ID = /^inner-mind-(.+)-self-help$/;
const POLARITY_INSIGHTS_ID = /^polarity-(.+)-insights$/;
const POLARITY_SELF_HELP_ID = /^polarity-(.+)-self-help$/;

function innerMindEgoIdFromInsightsBlock(id: string | undefined): string | null {
  if (!id) return null;
  const m = id.match(INNER_MIND_INSIGHTS_ID);
  return m?.[1] ?? null;
}

function innerMindEgoIdFromSelfHelpBlock(id: string | undefined): string | null {
  if (!id) return null;
  const m = id.match(INNER_MIND_SELF_HELP_ID);
  return m?.[1] ?? null;
}

function polarityEgoIdFromInsightsBlock(id: string | undefined): string | null {
  if (!id) return null;
  const m = id.match(POLARITY_INSIGHTS_ID);
  return m?.[1] ?? null;
}

function polarityEgoIdFromSelfHelpBlock(id: string | undefined): string | null {
  if (!id) return null;
  const m = id.match(POLARITY_SELF_HELP_ID);
  return m?.[1] ?? null;
}

/** 부정성 — 해석·상담 다음 내담자 자율치료를 한 인쇄 섹션으로 붙임 */
export function shouldMergePolarityInsightsWithSelfHelp(
  insights: EgoOkReportPrintBlockInput,
  selfHelp: EgoOkReportPrintBlockInput | undefined,
): boolean {
  if (!selfHelp) return false;
  const egoId = polarityEgoIdFromInsightsBlock(insights.id);
  if (!egoId) return false;
  return polarityEgoIdFromSelfHelpBlock(selfHelp.id) === egoId;
}

/** 속마음 — 해석·상담 다음 내담자 자율치료를 한 인쇄 섹션으로 붙임 */
export function shouldMergeInnerMindInsightsWithSelfHelp(
  insights: EgoOkReportPrintBlockInput,
  selfHelp: EgoOkReportPrintBlockInput | undefined,
): boolean {
  if (!selfHelp) return false;
  const egoId = innerMindEgoIdFromInsightsBlock(insights.id);
  if (!egoId) return false;
  return innerMindEgoIdFromSelfHelpBlock(selfHelp.id) === egoId;
}

export type PositionedPrintBlock = EgoOkReportPrintBlockInput & {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type PrintLayoutCanvas = {
  width: number;
  height: number;
  scale: number;
  items: PositionedPrintBlock[];
};

const A4_PRINTABLE_WIDTH_PX = 680;

/** 접힌(hidden) 패널도 측정 — 0이면 offset 크기 사용 */
export function measurePrintBlockRect(root: HTMLElement): DOMRect {
  const rect = root.getBoundingClientRect();
  if (rect.width > 0 && rect.height > 0) return rect;
  const width = Math.max(root.offsetWidth, root.scrollWidth, 320);
  const height = Math.max(root.offsetHeight, root.scrollHeight, 40);
  const left = rect.width > 0 ? rect.left : 0;
  const top = rect.height > 0 ? rect.top : 0;
  return {
    x: left,
    y: top,
    left,
    top,
    right: left + width,
    bottom: top + height,
    width,
    height,
    toJSON: () => ({}),
  } as DOMRect;
}

export function sortPrintBlocksByDocumentOrder(
  blocks: EgoOkReportPrintBlockInput[],
): EgoOkReportPrintBlockInput[] {
  return [...blocks].sort((a, b) => {
    const pos = a.root.compareDocumentPosition(b.root);
    if (pos & Node.DOCUMENT_POSITION_FOLLOWING) return -1;
    if (pos & Node.DOCUMENT_POSITION_PRECEDING) return 1;
    return 0;
  });
}

/** 화면에서 블록 rect 기준 — 상대 좌표 캔버스 */
export function buildScreenRelativePrintLayout(
  blocks: EgoOkReportPrintBlockInput[],
): PrintLayoutCanvas | null {
  if (blocks.length < 2) return null;
  const items = blocks.map((block) => {
    const rect = measurePrintBlockRect(block.root);
    return { ...block, rect };
  });

  if (items.length < 2) return null;

  const minLeft = Math.min(...items.map((b) => b.rect.left));
  const minTop = Math.min(...items.map((b) => b.rect.top));
  const maxRight = Math.max(...items.map((b) => b.rect.right));
  const maxBottom = Math.max(...items.map((b) => b.rect.bottom));
  const width = Math.max(1, maxRight - minLeft);
  const height = Math.max(1, maxBottom - minTop);
  const scale = width > A4_PRINTABLE_WIDTH_PX ? A4_PRINTABLE_WIDTH_PX / width : 1;
  const unreliableY = items.every((b) => b.rect.top <= minTop + 1);

  const positioned = items.map((b, index) => ({
    title: b.title,
    subtitle: b.subtitle,
    root: b.root,
    x: Math.max(0, b.rect.left - minLeft),
    y: unreliableY ? index * (b.rect.height + PRINT_LAYOUT_BLOCK_GAP_PX) : b.rect.top - minTop,
    width: Math.max(b.rect.width, 1),
    height: Math.max(b.rect.height, 1),
  }));

  return compressPrintLayoutVertical({
    width,
    height,
    scale,
    items: positioned,
  });
}

const PRINT_LAYOUT_ROW_SLACK_PX = 10;
const PRINT_LAYOUT_BLOCK_GAP_PX = 14;

/** 미선택 블록으로 비었던 화면 Y 간격 제거 — 선택 블록만 위에서부터 쌓기 */
export function compressPrintLayoutVertical(canvas: PrintLayoutCanvas): PrintLayoutCanvas {
  const sorted = [...canvas.items].sort((a, b) => a.y - b.y || a.x - b.x);
  const rows: PositionedPrintBlock[][] = [];
  for (const item of sorted) {
    const band = rows.find((row) => Math.abs(row[0]!.y - item.y) <= PRINT_LAYOUT_ROW_SLACK_PX);
    if (band) band.push(item);
    else rows.push([item]);
  }

  let cursorY = 0;
  const compressed: PositionedPrintBlock[] = [];
  for (const row of rows) {
    const rowHeight = Math.max(...row.map((i) => i.height));
    for (const item of row) {
      compressed.push({ ...item, y: cursorY });
    }
    cursorY += rowHeight + PRINT_LAYOUT_BLOCK_GAP_PX;
  }

  const height = Math.max(1, cursorY > 0 ? cursorY - PRINT_LAYOUT_BLOCK_GAP_PX : 0);
  return { ...canvas, height, items: compressed };
}