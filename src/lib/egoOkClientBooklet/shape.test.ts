import { classifyGlanceShape } from '@/lib/egoOkClientBooklet/shape';

describe('ego-ok glance shape', () => {
  it('names manuscript contours from the five raw scores', () => {
    expect(classifyGlanceShape([18, 36, 26, 16, 34]).name).toBe('N형');
    expect(classifyGlanceShape([38, 16, 26, 36, 18]).name).toBe('역N형');
    expect(classifyGlanceShape([36, 18, 34, 16, 36]).name).toBe('W형');
    expect(classifyGlanceShape([18, 36, 16, 34, 18]).name).toBe('M형');
    expect(classifyGlanceShape([36, 24, 14, 22, 36]).name).toBe('V형');
    expect(classifyGlanceShape([38, 18, 24, 16, 36]).name).toBe('U형');
    expect(classifyGlanceShape([16, 32, 34, 33, 18]).name).toBe('역U형');
    expect(classifyGlanceShape([16, 26, 38, 24, 14]).name).toBe('산형');
    expect(classifyGlanceShape([36, 34, 26, 16, 18]).name).toBe('좌상우하형');
    expect(classifyGlanceShape([16, 18, 26, 34, 36]).name).toBe('좌하우상형');
    expect(classifyGlanceShape([38, 36, 38, 35, 29]).name).toBe('AC결핍형');
    expect(classifyGlanceShape([42, 28, 27, 26, 25]).name).toBe('CP주도형');
    expect(classifyGlanceShape([28, 30, 29, 27, 28]).name).toBe('올B형');
    expect(classifyGlanceShape([40, 38, 39, 41, 37]).name).toBe('올A형');
    expect(classifyGlanceShape([28, 34, 31, 26, 22]).code).toBe('mixed');
  });
});
