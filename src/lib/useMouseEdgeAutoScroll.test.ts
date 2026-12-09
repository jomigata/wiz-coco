import { PANEL_VERTICAL_SCROLL_HINT, verticalScrollDyInHintBoxes } from '@/lib/useMouseEdgeAutoScroll';

const { widthPx, rightInsetPx, bandHeightPx } = PANEL_VERTICAL_SCROLL_HINT;

describe('panel vertical scroll hint hit zones', () => {
  const rect = { left: 100, top: 200, right: 500, bottom: 800 };

  it('scrolls up when pointer is in top-right hint box', () => {
    const x = rect.right - rightInsetPx - widthPx / 2;
    const y = rect.top + bandHeightPx / 2;
    expect(verticalScrollDyInHintBoxes(x, y, rect)).toBeLessThan(0);
  });

  it('scrolls down when pointer is in bottom-right hint box', () => {
    const x = rect.right - rightInsetPx - widthPx / 2;
    const y = rect.bottom - bandHeightPx / 2;
    expect(verticalScrollDyInHintBoxes(x, y, rect)).toBeGreaterThan(0);
  });

  it('ignores pointer left of hint column', () => {
    const x = rect.left + 50;
    expect(verticalScrollDyInHintBoxes(x, rect.top + 10, rect)).toBe(0);
  });
});