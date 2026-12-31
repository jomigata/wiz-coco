export type EgoOkReportPrintBlockInput = {
  title: string;
  subtitle?: string;
  root: HTMLElement;
};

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

/** 화면에서 블록 rect 기준 — 상대 좌표 캔버스 */
export function buildScreenRelativePrintLayout(
  blocks: EgoOkReportPrintBlockInput[],
): PrintLayoutCanvas | null {
  if (blocks.length < 2) return null;
  const items = blocks
    .map((block) => {
      const rect = block.root.getBoundingClientRect();
      return { ...block, rect };
    })
    .filter((b) => b.rect.width > 0 && b.rect.height > 0);

  if (items.length < 2) return null;

  const minLeft = Math.min(...items.map((b) => b.rect.left));
  const minTop = Math.min(...items.map((b) => b.rect.top));
  const maxRight = Math.max(...items.map((b) => b.rect.right));
  const maxBottom = Math.max(...items.map((b) => b.rect.bottom));
  const width = Math.max(1, maxRight - minLeft);
  const height = Math.max(1, maxBottom - minTop);
  const scale = width > A4_PRINTABLE_WIDTH_PX ? A4_PRINTABLE_WIDTH_PX / width : 1;

  const positioned = items.map((b) => ({
    title: b.title,
    subtitle: b.subtitle,
    root: b.root,
    x: b.rect.left - minLeft,
    y: b.rect.top - minTop,
    width: b.rect.width,
    height: b.rect.height,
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