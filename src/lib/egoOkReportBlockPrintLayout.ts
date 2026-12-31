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

  return {
    width,
    height,
    scale,
    items: items.map((b) => ({
      title: b.title,
      subtitle: b.subtitle,
      root: b.root,
      x: b.rect.left - minLeft,
      y: b.rect.top - minTop,
      width: b.rect.width,
      height: b.rect.height,
    })),
  };
}