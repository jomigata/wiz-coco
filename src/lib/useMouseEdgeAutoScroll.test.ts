import {
  EDGE_BAND_PX,
  computeEdgeScrollVector,
  edgeScrollMagnitudeFromDistance,
  verticalScrollDyInHintBoxes,
} from '@/lib/useMouseEdgeAutoScroll';

describe('edge scroll magnitude', () => {
  it('is zero outside the edge band', () => {
    expect(edgeScrollMagnitudeFromDistance(EDGE_BAND_PX)).toBe(0);
    expect(edgeScrollMagnitudeFromDistance(EDGE_BAND_PX + 10)).toBe(0);
  });

  it('increases as pointer nears the edge', () => {
    const mid = edgeScrollMagnitudeFromDistance(EDGE_BAND_PX / 2);
    const near = edgeScrollMagnitudeFromDistance(4);
    expect(near).toBeGreaterThan(mid);
    expect(mid).toBeGreaterThan(0);
  });
});

describe('computeEdgeScrollVector', () => {
  const rect = { left: 100, top: 200, right: 500, bottom: 800 };

  it('scrolls up when pointer is along the top edge', () => {
    const { dx, dy } = computeEdgeScrollVector(rect.left + 200, rect.top + 8, rect);
    expect(dx).toBe(0);
    expect(dy).toBeLessThan(0);
  });

  it('scrolls down when pointer is along the bottom edge', () => {
    const { dy } = computeEdgeScrollVector(rect.left + 200, rect.bottom - 8, rect);
    expect(dy).toBeGreaterThan(0);
  });

  it('scrolls horizontally near left/right edges', () => {
    expect(computeEdgeScrollVector(rect.left + 5, rect.top + 100, rect).dx).toBeLessThan(0);
    expect(computeEdgeScrollVector(rect.right - 5, rect.top + 100, rect).dx).toBeGreaterThan(0);
  });
});

describe('verticalScrollDyInHintBoxes (full-width top/bottom)', () => {
  const rect = { left: 100, top: 200, right: 500, bottom: 800 };

  it('scrolls up when pointer is in the top band (any horizontal position)', () => {
    const x = rect.left + 50;
    const y = rect.top + 10;
    expect(verticalScrollDyInHintBoxes(x, y, rect)).toBeLessThan(0);
  });

  it('scrolls down when pointer is in the bottom band', () => {
    const x = rect.left + 50;
    const y = rect.bottom - 10;
    expect(verticalScrollDyInHintBoxes(x, y, rect)).toBeGreaterThan(0);
  });

  it('ignores pointer in the center', () => {
    const y = (rect.top + rect.bottom) / 2;
    expect(verticalScrollDyInHintBoxes(rect.left + 200, y, rect)).toBe(0);
  });
});