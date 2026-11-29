/**
 * TA 이고-오케이그램 검사 문항 (99, 타당도 9문항).
 * Generated from docs/internal-materials/ego-ok/items-99.json
 * Bank id: ego-ok-99 — do not edit by hand; run: npm run sync:ego-ok-questions
 */

export const EGO_OK_ITEM_BANK_ID = 'ego-ok-99' as const;

export type EgoOkScaleKind = 'egogram' | 'okgram' | 'validity';

export interface EgoOkQuestion {
  no: number;
  text: string;
  /** 화면 표시용(의미 그룹 · 넓은 간격). 없으면 text 사용 */
  readingText?: string;
  code: string;
  egoIndex: number | null;
  okIndex: number | null;
  scaleType: string;
  scaleKind: EgoOkScaleKind;
}

export const EGO_OK_QUESTIONS: EgoOkQuestion[] = [
  { no: 1, text: "평소 다른 사람을 볼 때,\n단점보다 장점을 먼저 칭찬하는 편이다.", readingText: "평소 다른 사람을 볼 때,\n단점보다 장점을 먼저 칭찬하는 편이다.", code: "BA", egoIndex: 1, okIndex: null, scaleType: "np_positive", scaleKind: 'egogram' },
  { no: 2, text: "업무나 일상에서 특별히 봐주기보다,\n정해진 절차와 기준을 그대로 맞추는 편이다.", readingText: "업무나 일상에서 특별히 봐주기보다,\n정해진 절차와 기준을 그대로 맞추는 편이다.", code: "CB", egoIndex: 20, okIndex: null, scaleType: "a_negative", scaleKind: 'egogram' },
  { no: 3, text: "평소에 나 자신의 성격과 삶의 방식을,\n있는 그대로 받아들이고 아끼는 편이다.", readingText: "평소에 나 자신의 성격과 삶의 방식을,\n있는 그대로 받아들이고 아끼는 편이다.", code: "DC", egoIndex: null, okIndex: 1, scaleType: "i_plus", scaleKind: 'okgram' },
  { no: 4, text: "함께하다가 의견이 갈릴 때,\n상대보다 내 판단이 맞다고 보고 끝까지 주장하는 편이다.", readingText: "함께하다가 의견이 갈릴 때,\n상대보다 내 판단이 맞다고 보고 끝까지 주장하는 편이다.", code: "AB", egoIndex: 2, okIndex: null, scaleType: "cp_negative", scaleKind: 'egogram' },
  { no: 5, text: "대화나 일을 할 때 의견이 달라도,\n서로 생각이 다를 수 있다고 받아들이는 편이다.", readingText: "대화나 일을 할 때 의견이 달라도,\n서로 생각이 다를 수 있다고 받아들이는 편이다.", code: "BC", egoIndex: null, okIndex: 8, scaleType: "u_plus", scaleKind: 'okgram' },
  { no: 6, text: "주변 시선이 신경 쓰여,\n사소한 행동도 지나치게 조심하는 편이다.", readingText: "주변 시선이 신경 쓰여,\n사소한 행동도 지나치게 조심하는 편이다.", code: "EB", egoIndex: 11, okIndex: null, scaleType: "ac_negative", scaleKind: 'egogram' },
  { no: 7, text: "사람들과 어울릴 때,\n속마음을 숨기기보다 편하게 웃고 즐기는 편이다.", readingText: "사람들과 어울릴 때,\n속마음을 숨기기보다 편하게 웃고 즐기는 편이다.", code: "DA", egoIndex: 4, okIndex: null, scaleType: "fc_positive", scaleKind: 'egogram' },
  { no: 8, text: "사람들에게 호감이나 좋은 인상을 주지 못한다고,\n느낄 때가 많다.", readingText: "사람들에게 호감이나 좋은 인상을 주지 못한다고,\n느낄 때가 많다.", code: "EC", egoIndex: null, okIndex: 2, scaleType: "i_minus", scaleKind: 'okgram' },
  { no: 9, text: "낯선 사람을 잠깐 만나도,\n금방 그 사람 성격을 거의 다 안다고 느낀다.", readingText: "낯선 사람을 잠깐 만나도,\n금방 그 사람 성격을 거의 다 안다고 느낀다.", code: "VX", egoIndex: null, okIndex: null, scaleType: "validity_infreq", scaleKind: 'validity' },
  { no: 10, text: "평소에 남들의 사소한 실수나 약속 어김이 보이면,\n대충 넘기거나 용서하기 어렵다.", readingText: "평소에 남들의 사소한 실수나 약속 어김이 보이면,\n대충 넘기거나 용서하기 어렵다.", code: "AC", egoIndex: null, okIndex: 36, scaleType: "u_minus", scaleKind: 'okgram' },
  { no: 11, text: "문제가 생겼을 때,\n감정보다 차분하고 이성적으로 대처하는 편이다.", readingText: "문제가 생겼을 때,\n감정보다 차분하고 이성적으로 대처하는 편이다.", code: "CB", egoIndex: 5, okIndex: null, scaleType: "a_positive", scaleKind: 'egogram' },
  { no: 12, text: "가까운 사람이 실수하지 않도록,\n미리 챙겨 알려 주는 편이다.", readingText: "가까운 사람이 실수하지 않도록,\n미리 챙겨 알려 주는 편이다.", code: "BB", egoIndex: 7, okIndex: null, scaleType: "np_negative", scaleKind: 'egogram' },
  { no: 13, text: "직장이나 모임처럼 내가 속한 곳에서,\n내 역할을 다하며 기여하고 있다고 느낀다.", readingText: "직장이나 모임처럼 내가 속한 곳에서,\n내 역할을 다하며 기여하고 있다고 느낀다.", code: "DC", egoIndex: null, okIndex: 6, scaleType: "i_plus", scaleKind: 'okgram' },
  { no: 14, text: "함께하는 사람의 행동이나 일 처리에,\n쓴소리나 지적을 쉽게 하는 편이다.", readingText: "함께하는 사람의 행동이나 일 처리에,\n쓴소리나 지적을 쉽게 하는 편이다.", code: "AB", egoIndex: 24, okIndex: null, scaleType: "cp_negative", scaleKind: 'egogram' },
  { no: 15, text: "누군가 잘나가는 모습을 볼 때,\n잠깐 부러움을 느낄 때가 있다.", readingText: "누군가 잘나가는 모습을 볼 때,\n잠깐 부러움을 느낄 때가 있다.", code: "VX", egoIndex: null, okIndex: null, scaleType: "validity_lie", scaleKind: 'validity' },
  { no: 16, text: "의견이 엇갈리면,\n양쪽이 조금씩 양보해 맞추려는 편이다.", readingText: "의견이 엇갈리면,\n양쪽이 조금씩 양보해 맞추려는 편이다.", code: "EA", egoIndex: 18, okIndex: null, scaleType: "ac_positive", scaleKind: 'egogram' },
  { no: 17, text: "해야 할 일이 있어도,\n기분에 따라 미루거나 바꿔 버리는 편이다.", readingText: "해야 할 일이 있어도,\n기분에 따라 미루거나 바꿔 버리는 편이다.", code: "DB", egoIndex: 8, okIndex: null, scaleType: "fc_negative", scaleKind: 'egogram' },
  { no: 18, text: "평소에 다른 사람이 자신의 뜻을 당당히 말하는 것은,\n바람직하다고 본다.", readingText: "평소에 다른 사람이 자신의 뜻을 당당히 말하는 것은,\n바람직하다고 본다.", code: "BC", egoIndex: null, okIndex: 25, scaleType: "u_plus", scaleKind: 'okgram' },
  { no: 19, text: "어릴 적,\n든든하게 받쳐 주는 관계가 없었다고 생각한다.", readingText: "어릴 적,\n든든하게 받쳐 주는 관계가 없었다고 생각한다.", code: "EC", egoIndex: null, okIndex: 4, scaleType: "i_minus", scaleKind: 'okgram' },
  { no: 20, text: "남들의 뚜렷한 성과나 좋은 결과에,\n선뜻 인정하고 칭찬해 주기가 어려운 편이다.", readingText: "남들의 뚜렷한 성과나 좋은 결과에,\n선뜻 인정하고 칭찬해 주기가 어려운 편이다.", code: "AC", egoIndex: null, okIndex: 37, scaleType: "u_minus", scaleKind: 'okgram' },
  { no: 21, text: "이야기할 때,\n상대 말에 귀 기울이고 마음을 헤아려 주는 편이다.", readingText: "이야기할 때,\n상대 말에 귀 기울이고 마음을 헤아려 주는 편이다.", code: "BA", egoIndex: 12, okIndex: null, scaleType: "np_positive", scaleKind: 'egogram' },
  { no: 22, text: "사람을 대하거나 일을 선택할 때,\n손해와 이익을 철저히 따져보는 편이다.", readingText: "사람을 대하거나 일을 선택할 때,\n손해와 이익을 철저히 따져보는 편이다.", code: "CB", egoIndex: 9, okIndex: null, scaleType: "a_negative", scaleKind: 'egogram' },
  { no: 23, text: "현실에만 안주하지 않고,\n더 높은 목표를 향해 꾸준히 노력하는 편이다.", readingText: "현실에만 안주하지 않고,\n더 높은 목표를 향해 꾸준히 노력하는 편이다.", code: "AA", egoIndex: 6, okIndex: null, scaleType: "cp_positive", scaleKind: 'egogram' },
  { no: 24, text: "힘들거나 곤란할 때,\n스스로보다 누군가에게 의지하고 싶어진다.", readingText: "힘들거나 곤란할 때,\n스스로보다 누군가에게 의지하고 싶어진다.", code: "EB", egoIndex: 17, okIndex: null, scaleType: "ac_negative", scaleKind: 'egogram' },
  { no: 25, text: "가까운 사람들이,\n나와 있으면 의지가 된다고 말하는 편이다.", readingText: "가까운 사람들이,\n나와 있으면 의지가 된다고 말하는 편이다.", code: "DC", egoIndex: null, okIndex: 10, scaleType: "i_plus", scaleKind: 'okgram' },
  { no: 26, text: "살면서 기쁨이나 분노를,\n마음 깊이 느껴본 적이 거의 없다.", readingText: "살면서 기쁨이나 분노를,\n마음 깊이 느껴본 적이 거의 없다.", code: "VX", egoIndex: null, okIndex: null, scaleType: "validity_infreq", scaleKind: 'validity' },
  { no: 27, text: "남이 잘되면,\n내 일처럼 기분이 좋아지는 편이다.", readingText: "남이 잘되면,\n내 일처럼 기분이 좋아지는 편이다.", code: "BC", egoIndex: null, okIndex: 28, scaleType: "u_plus", scaleKind: 'okgram' },
  { no: 28, text: "다른 사람 눈치나 규칙보다,\n내가 편한 방식을 먼저 택하는 편이다.", readingText: "다른 사람 눈치나 규칙보다,\n내가 편한 방식을 먼저 택하는 편이다.", code: "DB", egoIndex: 16, okIndex: null, scaleType: "fc_negative", scaleKind: 'egogram' },
  { no: 29, text: "내 능력이나 잠재력을,\n잘 믿지 못해 자주 불안해하는 편이다.", readingText: "내 능력이나 잠재력을,\n잘 믿지 못해 자주 불안해하는 편이다.", code: "EC", egoIndex: null, okIndex: 35, scaleType: "i_minus", scaleKind: 'okgram' },
  { no: 30, text: "주변 사람이 곤란해 보여도,\n나서 돕기보다 스스로 해결하게 두는 편이다.", readingText: "주변 사람이 곤란해 보여도,\n나서 돕기보다 스스로 해결하게 두는 편이다.", code: "AC", egoIndex: null, okIndex: 23, scaleType: "u_minus", scaleKind: 'okgram' },
  { no: 31, text: "일이 애매하거나 꼬이면,\n내 뜻대로 해석하기보다 사실과 근거부터 따져보는 편이다.", readingText: "일이 애매하거나 꼬이면,\n내 뜻대로 해석하기보다 사실과 근거부터 따져보는 편이다.", code: "CA", egoIndex: 19, okIndex: null, scaleType: "a_positive", scaleKind: 'egogram' },
  { no: 32, text: "가정이나 일터에서,\n남의 일에 자주 끼어들어 참견하는 편이다.", readingText: "가정이나 일터에서,\n남의 일에 자주 끼어들어 참견하는 편이다.", code: "BB", egoIndex: 14, okIndex: null, scaleType: "np_negative", scaleKind: 'egogram' },
  { no: 33, text: "새로운 것을 보면 호기심이 들어,\n직접 시도해 보고 싶어진다.", readingText: "새로운 것을 보면 호기심이 들어,\n직접 시도해 보고 싶어진다.", code: "DA", egoIndex: 10, okIndex: null, scaleType: "fc_positive", scaleKind: 'egogram' },
  { no: 34, text: "여럿이 함께 일할 때,\n내가 방향과 진행 속도를 잡아 가는 편이다. ", readingText: "여럿이 함께 일할 때,\n내가 방향과 진행 속도를 잡아 가는 편이다. ", code: "AB", egoIndex: 31, okIndex: null, scaleType: "cp_negative", scaleKind: 'egogram' },
  { no: 35, text: "일이나 결정에 있어서 내 방식이 더 낫다고 느껴도,\n억지로 따르게 하지 않는 편이다.", readingText: "일이나 결정에 있어서 내 방식이 더 낫다고 느껴도,\n억지로 따르게 하지 않는 편이다.", code: "BC", egoIndex: null, okIndex: 18, scaleType: "u_plus", scaleKind: 'okgram' },
  { no: 36, text: "서운한 일이 있어도,\n말로 풀지 못하고 혼자 마음에 담아 두는 편이다.", readingText: "서운한 일이 있어도,\n말로 풀지 못하고 혼자 마음에 담아 두는 편이다.", code: "EB", egoIndex: 29, okIndex: null, scaleType: "ac_negative", scaleKind: 'egogram' },
  { no: 37, text: "맡은 일이 생기면,\n스스로 잘 이끌 수 있다고 믿는 편이다.", readingText: "맡은 일이 생기면,\n스스로 잘 이끌 수 있다고 믿는 편이다.", code: "DC", egoIndex: null, okIndex: 11, scaleType: "i_plus", scaleKind: 'okgram' },
  { no: 38, text: "오래 미뤄 둔 일을 끝냈을 때,\n마음이 한결 가벼워진다.", readingText: "오래 미뤄 둔 일을 끝냈을 때,\n마음이 한결 가벼워진다.", code: "VX", egoIndex: null, okIndex: null, scaleType: "validity_imc", scaleKind: 'validity' },
  { no: 39, text: "문제가 생기거나 일이 어긋나면,\n먼저 내가 잘못한 것 같다고 느끼곤 한다.", readingText: "문제가 생기거나 일이 어긋나면,\n먼저 내가 잘못한 것 같다고 느끼곤 한다.", code: "EC", egoIndex: null, okIndex: 22, scaleType: "i_minus", scaleKind: 'okgram' },
  { no: 40, text: "사람들과 의견을 나눌 때,\n맞추기보다 내 원칙을 먼저 내세우는 편이다.", readingText: "사람들과 의견을 나눌 때,\n맞추기보다 내 원칙을 먼저 내세우는 편이다.", code: "AC", egoIndex: null, okIndex: 39, scaleType: "u_minus", scaleKind: 'okgram' },
  { no: 41, text: "여럿이 일할 때,\n서로 호흡을 맞추며 돕는 편이다.", readingText: "여럿이 일할 때,\n서로 호흡을 맞추며 돕는 편이다.", code: "EA", egoIndex: 3, okIndex: null, scaleType: "ac_positive", scaleKind: 'egogram' },
  { no: 42, text: "일상 대화에서 농담이나 감정 표현을 잘 안 하고,\n말투가 건조하게 들리는 편이다.", readingText: "일상 대화에서 농담이나 감정 표현을 잘 안 하고,\n말투가 건조하게 들리는 편이다.", code: "CB", egoIndex: 33, okIndex: null, scaleType: "a_negative", scaleKind: 'egogram' },
  { no: 43, text: "힘들어하는 사람을 보면,\n도움을 제안하며 함께 방법을 찾는 편이다.", readingText: "힘들어하는 사람을 보면,\n도움을 제안하며 함께 방법을 찾는 편이다.", code: "BA", egoIndex: 26, okIndex: null, scaleType: "np_positive", scaleKind: 'egogram' },
  { no: 44, text: "이익이 걸린 일이라도,\n양심에 부끄럽지 않게 바르게 행동하려는 편이다.", readingText: "이익이 걸린 일이라도,\n양심에 부끄럽지 않게 바르게 행동하려는 편이다.", code: "AA", egoIndex: 13, okIndex: null, scaleType: "cp_positive", scaleKind: 'egogram' },
  { no: 45, text: "내 외모나 첫인상에,\n대체로 만족하는 편이다.", readingText: "내 외모나 첫인상에,\n대체로 만족하는 편이다.", code: "DC", egoIndex: null, okIndex: 21, scaleType: "i_plus", scaleKind: 'okgram' },
  { no: 46, text: "어떤 일이 마음에 꽂히면,\n뒷일 생각 없이 일단 행동하는 편이다.", readingText: "어떤 일이 마음에 꽂히면,\n뒷일 생각 없이 일단 행동하는 편이다.", code: "DB", egoIndex: 36, okIndex: null, scaleType: "fc_negative", scaleKind: 'egogram' },
  { no: 47, text: "동료가 실수나 실패를 해도,\n비난하지 않고 따뜻하게 격려하는 편이다. ", readingText: "동료가 실수나 실패를 해도,\n비난하지 않고 따뜻하게 격려하는 편이다. ", code: "BC", egoIndex: null, okIndex: 34, scaleType: "u_plus", scaleKind: 'okgram' },
  { no: 48, text: "몸이 무겁게 지친 날에는,\n잠깐이라도 쉬고 싶어진다.", readingText: "몸이 무겁게 지친 날에는,\n잠깐이라도 쉬고 싶어진다.", code: "VX", egoIndex: null, okIndex: null, scaleType: "validity_lie", scaleKind: 'validity' },
  { no: 49, text: "가끔은 나 자신이,\n많이 부족하거나 무기력하게 느껴지는 편이다.", readingText: "가끔은 나 자신이,\n많이 부족하거나 무기력하게 느껴지는 편이다.", code: "EC", egoIndex: null, okIndex: 7, scaleType: "i_minus", scaleKind: 'okgram' },
  { no: 50, text: "가까운 사람이 나의 기대에 못 미칠 때,\n답답하고 화가 나는 편이다.", readingText: "가까운 사람이 나의 기대에 못 미칠 때,\n답답하고 화가 나는 편이다.", code: "AC", egoIndex: null, okIndex: 15, scaleType: "u_minus", scaleKind: 'okgram' },
  { no: 51, text: "문제가 생겼을 때,\n잘 풀릴 거라 믿기보다 지금 벌어진 상황부터 보는 편이다.", readingText: "문제가 생겼을 때,\n잘 풀릴 거라 믿기보다 지금 벌어진 상황부터 보는 편이다.", code: "CA", egoIndex: 22, okIndex: null, scaleType: "a_positive", scaleKind: 'egogram' },
  { no: 52, text: "주변 사람의 고민을 들으면,\n내 일처럼 끌어안고 신경 쓰는 편이다.", readingText: "주변 사람의 고민을 들으면,\n내 일처럼 끌어안고 신경 쓰는 편이다.", code: "BB", egoIndex: 25, okIndex: null, scaleType: "np_negative", scaleKind: 'egogram' },
  { no: 53, text: "뜻밖의 일이 생기면,\n따지기보다 첫 느낌으로 빠르게 상황을 보는 편이다.", readingText: "뜻밖의 일이 생기면,\n따지기보다 첫 느낌으로 빠르게 상황을 보는 편이다.", code: "DA", egoIndex: 27, okIndex: null, scaleType: "fc_positive", scaleKind: 'egogram' },
  { no: 54, text: "상식이나 기본 매너에서 벗어난 행동을 보면,\n받아들이기 어려운 편이다.", readingText: "상식이나 기본 매너에서 벗어난 행동을 보면,\n받아들이기 어려운 편이다.", code: "AB", egoIndex: 43, okIndex: null, scaleType: "cp_negative", scaleKind: 'egogram' },
  { no: 55, text: "나는 따뜻한 관심 속에서,\n자랐다고 느낀다.", readingText: "나는 따뜻한 관심 속에서,\n자랐다고 느낀다.", code: "DC", egoIndex: null, okIndex: 3, scaleType: "i_plus", scaleKind: 'okgram' },
  { no: 56, text: "사소한 선택도 혼자 정하기 어려워,\n결국 가까운 사람이 정한 쪽을 따르는 편이다.", readingText: "사소한 선택도 혼자 정하기 어려워,\n결국 가까운 사람이 정한 쪽을 따르는 편이다.", code: "EB", egoIndex: 39, okIndex: null, scaleType: "ac_negative", scaleKind: 'egogram' },
  { no: 57, text: "함께 지내는 사람의 단점이나 약한 점도,\n고치려 하기보다 있는 그대로 받아들이려 하는 편이다.", readingText: "함께 지내는 사람의 단점이나 약한 점도,\n고치려 하기보다 있는 그대로 받아들이려 하는 편이다.", code: "BC", egoIndex: null, okIndex: 9, scaleType: "u_plus", scaleKind: 'okgram' },
  { no: 58, text: "일상에서,\n다른 사람과 나를 비교해서 생각해 본 적이 거의 없다.", readingText: "일상에서,\n다른 사람과 나를 비교해서 생각해 본 적이 거의 없다.", code: "VX", egoIndex: null, okIndex: null, scaleType: "validity_infreq", scaleKind: 'validity' },
  { no: 59, text: "실패가 두려워,\n새로운 일이나 도전에 선뜻 나서지 못하는 편이다.", readingText: "실패가 두려워,\n새로운 일이나 도전에 선뜻 나서지 못하는 편이다.", code: "EC", egoIndex: null, okIndex: 12, scaleType: "i_minus", scaleKind: 'okgram' },
  { no: 60, text: "나와 생각이나 가치관이 다르면,\n거부감이 들어 마음을 닫는 편이다.", readingText: "나와 생각이나 가치관이 다르면,\n거부감이 들어 마음을 닫는 편이다.", code: "AC", egoIndex: null, okIndex: 26, scaleType: "u_minus", scaleKind: 'okgram' },
  { no: 61, text: "주위에서 예의 바르고 착하다는 말을,\n종종 듣는 편이다.", readingText: "주위에서 예의 바르고 착하다는 말을,\n종종 듣는 편이다.", code: "EA", egoIndex: 21, okIndex: null, scaleType: "ac_positive", scaleKind: 'egogram' },
  { no: 62, text: "의문이 생긴 말을 들으면,\n끝까지 사실·근거가 맞는지 확인하는 편이다.", readingText: "의문이 생긴 말을 들으면,\n끝까지 사실·근거가 맞는지 확인하는 편이다.", code: "CB", egoIndex: 41, okIndex: null, scaleType: "a_negative", scaleKind: 'egogram' },
  { no: 63, text: "후배나 동료가 노력하는 모습을 보면,\n말로 격려하며 힘이 되어 주는 편이다.", readingText: "후배나 동료가 노력하는 모습을 보면,\n말로 격려하며 힘이 되어 주는 편이다.", code: "BA", egoIndex: 23, okIndex: null, scaleType: "np_positive", scaleKind: 'egogram' },
  { no: 64, text: "남이 보지 않아도,\n공공 질서와 규칙을 지키는 편이다.", readingText: "남이 보지 않아도,\n공공 질서와 규칙을 지키는 편이다.", code: "AA", egoIndex: 28, okIndex: null, scaleType: "cp_positive", scaleKind: 'egogram' },
  { no: 65, text: "내가 잘하는 분야에서는,\n자신감이 있는 편이다.", readingText: "내가 잘하는 분야에서는,\n자신감이 있는 편이다.", code: "DC", egoIndex: null, okIndex: 24, scaleType: "i_plus", scaleKind: 'okgram' },
  { no: 66, text: "상대의 기분을 헤아리기보다,\n내 감정을 먼저 말하거나 행동할 때가 있다.", readingText: "상대의 기분을 헤아리기보다,\n내 감정을 먼저 말하거나 행동할 때가 있다.", code: "DB", egoIndex: 32, okIndex: null, scaleType: "fc_negative", scaleKind: 'egogram' },
  { no: 67, text: "다른 사람을 쉽게 의심하기보다,\n대체로 신뢰하는 편이다.", readingText: "다른 사람을 쉽게 의심하기보다,\n대체로 신뢰하는 편이다.", code: "BC", egoIndex: null, okIndex: 17, scaleType: "u_plus", scaleKind: 'okgram' },
  { no: 68, text: "칭찬이나 따뜻한 격려를 들으면,\n기분이 한결 나고 힘이 조금 생긴다.", readingText: "칭찬이나 따뜻한 격려를 들으면,\n기분이 한결 나고 힘이 조금 생긴다.", code: "VX", egoIndex: null, okIndex: null, scaleType: "validity_imc", scaleKind: 'validity' },
  { no: 69, text: "지나간 말이나 행동을,\n자책하며 되돌아볼 때가 많다.", readingText: "지나간 말이나 행동을,\n자책하며 되돌아볼 때가 많다.", code: "EC", egoIndex: null, okIndex: 14, scaleType: "i_minus", scaleKind: 'okgram' },
  { no: 70, text: "사람들과 이야기할 때,\n잘한 점보다 고칠 점을 먼저 말하는 편이다.", readingText: "사람들과 이야기할 때,\n잘한 점보다 고칠 점을 먼저 말하는 편이다.", code: "AC", egoIndex: null, okIndex: 16, scaleType: "u_minus", scaleKind: 'okgram' },
  { no: 71, text: "일이 뜻대로 안 풀릴 때,\n걱정만 하기보다 실행할 대안부터 찾는 편이다.", readingText: "일이 뜻대로 안 풀릴 때,\n걱정만 하기보다 실행할 대안부터 찾는 편이다.", code: "CA", egoIndex: 46, okIndex: null, scaleType: "a_positive", scaleKind: 'egogram' },
  { no: 72, text: "부탁받지 않아도,\n남의 할 일을 내가 대신 해 버리는 편이다.", readingText: "부탁받지 않아도,\n남의 할 일을 내가 대신 해 버리는 편이다.", code: "BB", egoIndex: 30, okIndex: null, scaleType: "np_negative", scaleKind: 'egogram' },
  { no: 73, text: "즐겁게 어울리는 자리에 있을 때,\n분위기에 맞춰 밝고 발랄하게 행동하는 편이다.", readingText: "즐겁게 어울리는 자리에 있을 때,\n분위기에 맞춰 밝고 발랄하게 행동하는 편이다.", code: "DA", egoIndex: 38, okIndex: null, scaleType: "fc_positive", scaleKind: 'egogram' },
  { no: 74, text: "사소한 일에도 답답해져,\n쉽게 욱하며 화를 내는 편이다.", readingText: "사소한 일에도 답답해져,\n쉽게 욱하며 화를 내는 편이다.", code: "AB", egoIndex: 50, okIndex: null, scaleType: "cp_negative", scaleKind: 'egogram' },
  { no: 75, text: "일상이나 사회생활에서 남들이 보통 해내는 일은,\n나도 해낼 수 있다고 생각한다.", readingText: "일상이나 사회생활에서 남들이 보통 해내는 일은,\n나도 해낼 수 있다고 생각한다.", code: "DC", egoIndex: null, okIndex: 38, scaleType: "i_plus", scaleKind: 'okgram' },
  { no: 76, text: "마음에 들지 않는 사람 앞에서도,\n겉으로는 평소처럼 대하는 편이다.", readingText: "마음에 들지 않는 사람 앞에서도,\n겉으로는 평소처럼 대하는 편이다.", code: "EB", egoIndex: 47, okIndex: null, scaleType: "ac_negative", scaleKind: 'egogram' },
  { no: 77, text: "평소 주변 사람들과,\n대체로 좋은 관계를 이어가는 편이다.", readingText: "평소 주변 사람들과,\n대체로 좋은 관계를 이어가는 편이다.", code: "BC", egoIndex: null, okIndex: 27, scaleType: "u_plus", scaleKind: 'okgram' },
  { no: 78, text: "일상에서 깜빡하거나 착각해,\n작은 실수를 한 적이 거의 없다.", readingText: "일상에서 깜빡하거나 착각해,\n작은 실수를 한 적이 거의 없다.", code: "VX", egoIndex: null, okIndex: null, scaleType: "validity_infreq", scaleKind: 'validity' },
  { no: 79, text: "사람들과 어울리는 게 부담스러워,\n혼자 시간을 보내는 것을 더 선호하는 편이다.", readingText: "사람들과 어울리는 게 부담스러워,\n혼자 시간을 보내는 것을 더 선호하는 편이다.", code: "EC", egoIndex: null, okIndex: 30, scaleType: "i_minus", scaleKind: 'okgram' },
  { no: 80, text: "평소 사람들이 친절하게 다가와도,\n진심이나 속마음까지는 믿기 어렵다고 느낀다.", readingText: "평소 사람들이 친절하게 다가와도,\n진심이나 속마음까지는 믿기 어렵다고 느낀다.", code: "AC", egoIndex: null, okIndex: 32, scaleType: "u_minus", scaleKind: 'okgram' },
  { no: 81, text: "여럿이 의논해 정한 결론이 있으면,\n내 생각과 달라도 따르는 편이다.", readingText: "여럿이 의논해 정한 결론이 있으면,\n내 생각과 달라도 따르는 편이다.", code: "EA", egoIndex: 35, okIndex: null, scaleType: "ac_positive", scaleKind: 'egogram' },
  { no: 82, text: "친한 사람이 힘들다고 털어놓으면,\n들어 주기보다 원인과 어떻게 할지를 먼저 말하는 편이다.", readingText: "친한 사람이 힘들다고 털어놓으면,\n들어 주기보다 원인과 어떻게 할지를 먼저 말하는 편이다.", code: "CB", egoIndex: 20, okIndex: null, scaleType: "a_negative", scaleKind: 'egogram' },
  { no: 83, text: "상대가 실수를 해도,\n탓하지 않고 상황을 이해하려는 편이다.", readingText: "상대가 실수를 해도,\n탓하지 않고 상황을 이해하려는 편이다.", code: "BA", egoIndex: 40, okIndex: null, scaleType: "np_positive", scaleKind: 'egogram' },
  { no: 84, text: "아무리 바빠도,\n말과 행동에서 기본 예의를 지키려는 편이다.", readingText: "아무리 바빠도,\n말과 행동에서 기본 예의를 지키려는 편이다.", code: "AA", egoIndex: 34, okIndex: null, scaleType: "cp_positive", scaleKind: 'egogram' },
  { no: 85, text: "사람들 앞에서는 대체로 긴장하지 않고,\n내 생각을 자연스럽게 표현하는 편이다.", readingText: "사람들 앞에서는 대체로 긴장하지 않고,\n내 생각을 자연스럽게 표현하는 편이다.", code: "DC", egoIndex: null, okIndex: 29, scaleType: "i_plus", scaleKind: 'okgram' },
  { no: 86, text: "조용하고 진지해야 할 자리에서,\n나도 모르게 가볍게 행동하는 편이다.", readingText: "조용하고 진지해야 할 자리에서,\n나도 모르게 가볍게 행동하는 편이다.", code: "DB", egoIndex: 44, okIndex: null, scaleType: "fc_negative", scaleKind: 'egogram' },
  { no: 87, text: "평소 가까운 사람의 개인적인 선택을,\n본인 뜻대로 하도록 존중하는 편이다.", readingText: "평소 가까운 사람의 개인적인 선택을,\n본인 뜻대로 하도록 존중하는 편이다.", code: "BC", egoIndex: null, okIndex: 33, scaleType: "u_plus", scaleKind: 'okgram' },
  { no: 88, text: "가까운 사람의 사소한 말이나 행동에,\n순간 서운함을 느낄 때가 있다.", readingText: "가까운 사람의 사소한 말이나 행동에,\n순간 서운함을 느낄 때가 있다.", code: "VX", egoIndex: null, okIndex: null, scaleType: "validity_lie", scaleKind: 'validity' },
  { no: 89, text: "평소 내 옷차림이나 스타일에,\n만족하지 못해 자신이 없는 편이다.", readingText: "평소 내 옷차림이나 스타일에,\n만족하지 못해 자신이 없는 편이다.", code: "EC", egoIndex: null, okIndex: 20, scaleType: "i_minus", scaleKind: 'okgram' },
  { no: 90, text: "중요한 일은 남에게 맡기기보다,\n내가 직접 처리하려는 편이다.", readingText: "중요한 일은 남에게 맡기기보다,\n내가 직접 처리하려는 편이다.", code: "AC", egoIndex: null, okIndex: 5, scaleType: "u_minus", scaleKind: 'okgram' },
  { no: 91, text: "업무나 일상에서 새로운 일이 생기면,\n바로 시작하기보다 순서와 계획을 먼저 정리하는 편이다.", readingText: "업무나 일상에서 새로운 일이 생기면,\n바로 시작하기보다 순서와 계획을 먼저 정리하는 편이다.", code: "CA", egoIndex: 37, okIndex: null, scaleType: "a_positive", scaleKind: 'egogram' },
  { no: 92, text: "다른 사람이 부탁을 하면,\n내가 힘들거나 바빠도 쉽게 거절하지 못하는 편이다.", readingText: "다른 사람이 부탁을 하면,\n내가 힘들거나 바빠도 쉽게 거절하지 못하는 편이다.", code: "BB", egoIndex: 45, okIndex: null, scaleType: "np_negative", scaleKind: 'egogram' },
  { no: 93, text: "화가 나면,\n상대가 내 말에 동의할 때까지 계속 밀어붙이는 편이다.", readingText: "화가 나면,\n상대가 내 말에 동의할 때까지 계속 밀어붙이는 편이다.", code: "AC", egoIndex: null, okIndex: 13, scaleType: "u_minus", scaleKind: 'okgram' },
  { no: 94, text: "평소 사소한 행동이라도,\n남에게 불편이 없도록 주위를 보며 행동하는 편이다.", readingText: "평소 사소한 행동이라도,\n남에게 불편이 없도록 주위를 보며 행동하는 편이다.", code: "EA", egoIndex: 42, okIndex: null, scaleType: "ac_positive", scaleKind: 'egogram' },
  { no: 95, text: "맡은 일이 힘들어도,\n책임을 느끼며 끝까지 해내려는 편이다.", readingText: "맡은 일이 힘들어도,\n책임을 느끼며 끝까지 해내려는 편이다.", code: "AA", egoIndex: 48, okIndex: null, scaleType: "cp_positive", scaleKind: 'egogram' },
  { no: 96, text: "나와 잘 맞지 않는 사람이라도,\n맡은 일에서는 역할을 인정하며 협력할 수 있다.", readingText: "나와 잘 맞지 않는 사람이라도,\n맡은 일에서는 역할을 인정하며 협력할 수 있다.", code: "BC", egoIndex: null, okIndex: 31, scaleType: "u_plus", scaleKind: 'okgram' },
  { no: 97, text: "혼자 결정해야 할 때,\n틀릴까 봐 걱정되어 쉽게 결론을 내지 못하는 편이다.", readingText: "혼자 결정해야 할 때,\n틀릴까 봐 걱정되어 쉽게 결론을 내지 못하는 편이다.", code: "EC", egoIndex: null, okIndex: 19, scaleType: "i_minus", scaleKind: 'okgram' },
  { no: 98, text: "일이 잘 안 풀려도,\n포기하지 않고 다시 시도하는 편이다.", readingText: "일이 잘 안 풀려도,\n포기하지 않고 다시 시도하는 편이다.", code: "DC", egoIndex: null, okIndex: 40, scaleType: "i_plus", scaleKind: 'okgram' },
  { no: 99, text: "일이나 취미를 할 때,\n뻔하지 않고 색다른 아이디어가 자주 떠오르는 편이다.", readingText: "일이나 취미를 할 때,\n뻔하지 않고 색다른 아이디어가 자주 떠오르는 편이다.", code: "DA", egoIndex: 49, okIndex: null, scaleType: "fc_positive", scaleKind: 'egogram' },
];

export const EGO_OK_QUESTION_COUNT = EGO_OK_QUESTIONS.length;
