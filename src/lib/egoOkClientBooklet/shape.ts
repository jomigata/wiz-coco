/** 이고그램 5막대(CP·NP·A·FC·AC)가 이루는 형태. 원고 23패턴의 곡선 이름. */

export type GlanceShape = {
  code: string;
  /** 그래프에 붙이는 형태 이름. 예: N형, 역N형 */
  name: string;
  /** 원고의 별칭 */
  title: string;
  /** 막대 높이를 한 줄로 읽은 설명 */
  plain: string;
};

const STEP = 4;

type Raw5 = [number, number, number, number, number];

function asFive(raws: number[]): Raw5 | null {
  if (raws.length !== 5 || raws.some((value) => !Number.isFinite(value))) return null;
  return [raws[0]!, raws[1]!, raws[2]!, raws[3]!, raws[4]!];
}

function shape(code: string, name: string, title: string, plain: string): GlanceShape {
  return { code, name, title, plain };
}

function isW([cp, np, a, fc, ac]: Raw5): boolean {
  const highs = [cp, a, ac];
  const lows = [np, fc];
  if (Math.min(...highs) < Math.max(...lows) + STEP) return false;
  if (a < (cp + ac) / 2 - STEP) return false;
  return cp >= np + STEP && a >= np + STEP && a >= fc + STEP && ac >= fc + STEP;
}

function isM([cp, np, a, fc, ac]: Raw5): boolean {
  const highs = [np, fc];
  const lows = [cp, a, ac];
  if (Math.min(...highs) < Math.max(...lows) + STEP) return false;
  return np >= cp + STEP && np >= a + STEP && fc >= a + STEP && fc >= ac + STEP;
}

function isN([cp, np, a, fc, ac]: Raw5): boolean {
  if (a > np || a > ac) return false;
  return Math.min(np, ac) >= Math.max(cp, fc) + STEP && np >= cp + STEP && ac >= fc + STEP;
}

function isInvN([cp, np, a, fc, ac]: Raw5): boolean {
  if (a > cp || a > fc) return false;
  return Math.min(cp, fc) >= Math.max(np, ac) + STEP && cp >= np + STEP && fc >= ac + STEP;
}

function isV([cp, np, a, fc, ac]: Raw5): boolean {
  if (a > np - 2 || a > fc - 2) return false;
  if (cp < np || ac < fc) return false;
  return cp >= a + STEP && ac >= a + STEP;
}

function isU([cp, np, a, fc, ac]: Raw5): boolean {
  const middle = [np, a, fc];
  const spread = Math.max(...middle) - Math.min(...middle);
  return Math.min(cp, ac) >= Math.max(...middle) + STEP && spread <= 8;
}

function isInvU([cp, np, a, fc, ac]: Raw5): boolean {
  const middle = [np, a, fc];
  const spread = Math.max(...middle) - Math.min(...middle);
  return Math.min(...middle) >= Math.max(cp, ac) + STEP && spread <= 8;
}

function isMountain([cp, np, a, fc, ac]: Raw5): boolean {
  return a >= np && a >= fc && a >= cp + STEP && a >= ac + STEP && np >= cp && fc >= ac;
}

function isDown([cp, np, a, fc, ac]: Raw5): boolean {
  return (
    cp >= a &&
    np >= a &&
    fc <= a - 1 &&
    ac <= a &&
    cp >= fc + STEP &&
    np >= ac + STEP &&
    (cp + np) / 2 >= (fc + ac) / 2 + STEP &&
    Math.max(cp, np) - Math.min(cp, np) <= 8
  );
}

function isUp([cp, np, a, fc, ac]: Raw5): boolean {
  return (
    fc >= a &&
    ac >= a &&
    cp <= a &&
    np <= a &&
    fc >= cp + STEP &&
    ac >= np + STEP &&
    (fc + ac) / 2 >= (cp + np) / 2 + STEP &&
    Math.max(fc, ac) - Math.min(fc, ac) <= 8
  );
}

const LACK: GlanceShape[] = [
  shape('lackCP', 'CP결핍형', '느슨한 형', '기준만 낮고 나머지 네 목소리는 나란합니다.'),
  shape('lackNP', 'NP결핍형', '냉정한 형', '돌봄만 낮고 나머지 네 목소리는 나란합니다.'),
  shape('lackA', 'A결핍형', '현실 무시형', '현실만 낮고 나머지 네 목소리는 나란합니다.'),
  shape('lackFC', 'FC결핍형', '자폐자형', '자유만 낮고 나머지 네 목소리는 나란합니다.'),
  shape('lackAC', 'AC결핍형', '제멋대로형', '맞춤만 낮고 나머지 네 목소리는 나란합니다.'),
];

const LEAD: GlanceShape[] = [
  shape('leadCP', 'CP주도형', '잔소리형', '기준만 높고 나머지 네 목소리는 나란합니다.'),
  shape('leadNP', 'NP주도형', '호인형', '돌봄만 높고 나머지 네 목소리는 나란합니다.'),
  shape('leadA', 'A주도형', '컴퓨터형', '현실만 높고 나머지 네 목소리는 나란합니다.'),
  shape('leadFC', 'FC주도형', '자유 분방형', '자유만 높고 나머지 네 목소리는 나란합니다.'),
  shape('leadAC', 'AC주도형', '자기 비하형', '맞춤만 높고 나머지 네 목소리는 나란합니다.'),
];

function singleGap(raws: Raw5, pick: 'low' | 'high'): number {
  const indexed = raws.map((value, index) => ({ index, value }));
  indexed.sort((a, b) => (pick === 'low' ? a.value - b.value : b.value - a.value));
  const gap = pick === 'low' ? indexed[1]!.value - indexed[0]!.value : indexed[0]!.value - indexed[1]!.value;
  const rest = raws.filter((_, index) => index !== indexed[0]!.index);
  const restSpread = Math.max(...rest) - Math.min(...rest);
  if (gap >= 6 && restSpread <= 8) return indexed[0]!.index;
  return -1;
}

export function classifyGlanceShape(raws: number[]): GlanceShape {
  const five = asFive(raws);
  if (!five) {
    return shape('mixed', '복합형', '단일 곡선 아님', '다섯 점수가 한 글자 곡선으로 모이지 않습니다.');
  }
  const spread = Math.max(...five) - Math.min(...five);
  const mean = five.reduce((sum, value) => sum + value, 0) / 5;
  if (spread <= 6) {
    if (mean >= 36) return shape('allA', '올A형', '하이 레벨형', '다섯 목소리가 모두 높은 편에서 나란합니다.');
    if (mean <= 22) return shape('allC', '올C형', '원시인형', '다섯 목소리가 모두 낮은 편에서 나란합니다.');
    return shape('allB', '올B형', '중용형', '다섯 목소리가 크게 치우치지 않습니다.');
  }
  if (isW(five)) return shape('W', 'W형', '염세형', '기준·현실·맞춤이 높고, 돌봄과 자유는 낮습니다.');
  if (isM(five)) return shape('M', 'M형', '명랑 낙관형', '돌봄과 자유가 높고, 기준·현실·맞춤은 낮습니다.');
  if (isN(five)) return shape('N', 'N형', '우유부단형', '돌봄과 맞춤이 높고, 기준과 자유는 낮습니다.');
  if (isInvN(five)) return shape('invN', '역N형', '하이 파워형', '기준과 자유가 높고, 돌봄과 맞춤은 낮습니다.');
  if (isV(five)) return shape('V', 'V형', '두손벌린형', '양 끝이 높고 현실 자아가 가장 낮습니다.');
  if (isU(five)) return shape('U', 'U형', '전형적 보금자리형', '양 끝이 높고 가운데 세 목소리가 낮습니다.');
  if (isInvU(five)) return shape('invU', '역U형', '기탄없이 말하는 형', '가운데 세 목소리가 높고 양 끝은 낮습니다.');
  if (isMountain(five)) return shape('mountain', '산형', '대두형', '현실 자아가 봉우리이고 양 끝은 낮습니다.');
  if (isDown(five)) return shape('down', '좌상우하형', '완고한 아버지형', '부모 쪽(기준·돌봄)이 높고 아이 쪽이 낮습니다.');
  if (isUp(five)) return shape('up', '좌하우상형', '개구쟁이형', '아이 쪽(자유·맞춤)이 높고 부모 쪽이 낮습니다.');
  const lackAt = singleGap(five, 'low');
  if (lackAt >= 0) return LACK[lackAt]!;
  const leadAt = singleGap(five, 'high');
  if (leadAt >= 0) return LEAD[leadAt]!;
  const labels = ['기준 CP', '돌봄 NP', '현실 A', '자유 FC', '맞춤 AC'];
  const loud = five.indexOf(Math.max(...five));
  const quiet = five.indexOf(Math.min(...five));
  return shape(
    'mixed',
    '복합형',
    '단일 곡선 아님',
    `한 글자로 떨어지지 않습니다. 가장 큰 막대는 ${labels[loud]}, 가장 낮은 막대는 ${labels[quiet]}입니다.`,
  );
}
