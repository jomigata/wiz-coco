'use client';

import { useState, useEffect, useLayoutEffect, useMemo } from 'react';
import { questions } from '@/data/mbtiProQuestions';
import { EGO_OK_QUESTION_COUNT, EGO_OK_QUESTIONS, type EgoOkScaleKind } from '@/data/egoOkQuestions';
import { buildEgoOkJoinResponses } from '@/lib/egoOkJoinResponses';
import {
  createLocalPsychTestClientInfo,
  isLocalPsychTestDirectActive,
} from '@/lib/localPsychTestDirectStart';
import { saveEgoOkReportDraft } from '@/lib/egoOkReportSession';
import {
  localArchiveEgoOkResultHref,
  localArchiveListHref,
  saveLocalPsychTestArchive,
} from '@/lib/localPsychTestArchive';
import { EGO_OK_LIKERT_HEIGHT_BY_LETTER, EGO_OK_LIKERT_OPTIONS } from '@/lib/egoOkLikert';
import { EgoOkQuestionReading } from '@/lib/egoOkQuestionReading';
import { findEgoOkIncompleteQuestionNumbers } from '@/lib/egoOkScoring';
import Link from 'next/link';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import MbtiProClientInfo, { ClientInfo } from './MbtiProClientInfo';
import { clearTestProgress, generateTestId } from '@/utils/testResume';
import { MBTI_PRO_TEST_FLOW, type MbtiProTestFlowConfig } from '@/config/mbtiProTestFlow';
import { getMbtiProVisualTheme, resolveMbtiProPageShell } from '@/config/mbtiProVisualTheme';
import { normalizeAccessCodeInput, isValidAccessCodeInput } from '@/lib/accessCodeFormat';
import { lookupPublicAssessment, submitResult, listResults, clearForceGuestForAccessCode, setForceGuestForAccessCode, getClientResult, updateClientResult } from '@/lib/assessmentApi';
import { ensureJoinGuestSession, clearJoinGuestSession } from '@/lib/joinGuestSession';
import { clearJoinParticipantSession } from '@/lib/joinParticipantSession';
import { isPortalModeForAccessCode } from '@/lib/joinFlowMode';
import { JOIN_STORAGE_KEY } from '@/lib/joinAssessmentSession';
import { buildPortalProgressReturnUrl, getPortalReturnPath, setPortalReturnPath } from '@/lib/portalReturnPath';
import { buildMbtiProJoinResponses, mbtiProResponsesChanged, parseMbtiProJoinResponses } from '@/lib/mbtiProJoinResponses';
import { readClientPortalSession } from '@/lib/clientPortalSession';

function PortalAmbientBackground() {
  return (
    <>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(56,189,248,0.08),transparent)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_45%_at_85%_100%,rgba(99,102,241,0.06),transparent)]" />
    </>
  );
}

interface Answer {
  [key: string]: number;
}

interface MbtiProQuestion {
  number: number;
  text: string;
  baseScore: number;
  codeScore: number;
  direction: string;
  type: string;
  category: string;
  subCategory: string;
  relatedType: string;
  note?: string;
}

type SelectedQuestion =
  | MbtiProQuestion
  | {
      number: number;
      text: string;
      readingText?: string;
      scaleKind: EgoOkScaleKind;
    };

function isEgoOkQuestion(q: SelectedQuestion): q is {
  number: number;
  text: string;
  readingText?: string;
  scaleKind: EgoOkScaleKind;
} {
  return 'scaleKind' in q;
}

const QUESTION_ENTER_DURATION = 0.52;
const QUESTION_EXIT_DURATION = 0.46;
const QUESTION_SLIDE_OFFSET = '100%';
const QUESTION_ENTER_DELAY = QUESTION_EXIT_DURATION * 0.1;
const QUESTION_EXIT_EASE: [number, number, number, number] = [0, 0, 0.2, 1];
const QUESTION_ENTER_EASE: [number, number, number, number] = [0.4, 0, 1, 1];

/** 로컬 임시: 문항 전환 프리뷰 (1~5) */
type QuestionTransitionStyleId = 1 | 2 | 3 | 4 | 5;

type QuestionTransitionCustom = { dir: number; q: number };

const QUESTION_TRANSITION_STYLES: Record<
  QuestionTransitionStyleId,
  { title: string; hint: string }
> = {
  1: { title: '세로 슬라이드', hint: '카드 상·하 100%' },
  2: { title: '크로스페이드', hint: '이동 없음, scale 0.96' },
  3: { title: '방향 교차', hint: '문항번호 %3: 세로/가로/페이드' },
  4: { title: '페이드+힌트', hint: '±12px 세로 + 페이드' },
  5: { title: '즉시 전환', hint: '0.12s 페이드, 진행률 강조' },
};

function buildQuestionTextVariants(styleId: QuestionTransitionStyleId) {
  const instant = styleId === 5;
  const enterDur = instant ? 0.12 : styleId === 4 ? 0.4 : styleId === 2 ? 0.42 : QUESTION_ENTER_DURATION;
  const exitDur = instant ? 0.1 : styleId === 4 ? 0.35 : styleId === 2 ? 0.38 : QUESTION_EXIT_DURATION;
  const enterDelay = instant ? 0 : styleId === 2 ? 0.05 : QUESTION_ENTER_DELAY;

  const transitionFor = (isEnter: boolean) => ({
    duration: isEnter ? enterDur : exitDur,
    ease: isEnter ? QUESTION_ENTER_EASE : QUESTION_EXIT_EASE,
    ...(isEnter ? { delay: enterDelay } : {}),
  });

  const motionFor = (custom: QuestionTransitionCustom, phase: 'enter' | 'exit') => {
    const dir = custom.dir;
    const sub = custom.q % 3;

    if (styleId === 5) {
      return { x: 0, y: 0, opacity: 0, scale: 1 };
    }
    if (styleId === 2) {
      return { x: 0, y: 0, opacity: 0, scale: 0.96 };
    }
    if (styleId === 4) {
      const hint = 12;
      return phase === 'enter'
        ? { x: 0, y: dir >= 0 ? hint : -hint, opacity: 0, scale: 0.99 }
        : { x: 0, y: dir >= 0 ? -hint : hint, opacity: 0, scale: 0.99 };
    }
    if (styleId === 3) {
      if (sub === 0) {
        const off = '30%';
        return phase === 'enter'
          ? { x: 0, y: dir >= 0 ? off : `-${off}`, opacity: 0, scale: 0.92 }
          : { x: 0, y: dir >= 0 ? `-${off}` : off, opacity: 0, scale: 0.92 };
      }
      if (sub === 1) {
        const off = '15%';
        return phase === 'enter'
          ? { x: dir >= 0 ? off : `-${off}`, y: 0, opacity: 0, scale: 0.97 }
          : { x: dir >= 0 ? `-${off}` : off, y: 0, opacity: 0, scale: 0.97 };
      }
      return { x: 0, y: 0, opacity: 0, scale: 0.96 };
    }
    return phase === 'enter'
      ? {
          x: 0,
          y: dir >= 0 ? QUESTION_SLIDE_OFFSET : `-${QUESTION_SLIDE_OFFSET}`,
          opacity: 0,
          scale: 0.5,
        }
      : {
          x: 0,
          y: dir >= 0 ? `-${QUESTION_SLIDE_OFFSET}` : QUESTION_SLIDE_OFFSET,
          opacity: 0,
          scale: 0.5,
        };
  };

  const transitionBlock = transitionFor(true);
  const exitTransition = transitionFor(false);

  return {
    enter: (custom: QuestionTransitionCustom) => motionFor(custom, 'enter'),
    center: {
      x: 0,
      y: 0,
      opacity: 1,
      scale: 1,
      transition: {
        x: transitionBlock,
        y: transitionBlock,
        opacity: transitionBlock,
        scale: transitionBlock,
      },
    },
    exit: (custom: QuestionTransitionCustom) => ({
      ...motionFor(custom, 'exit'),
      transition: {
        x: exitTransition,
        y: exitTransition,
        opacity: exitTransition,
        scale: exitTransition,
      },
    }),
  };
}

interface MbtiProTestProps {
  isLoggedIn: boolean;
  flow?: MbtiProTestFlowConfig;
}

export default function MbtiProTest({ isLoggedIn, flow = MBTI_PRO_TEST_FLOW }: MbtiProTestProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const localDirect = isLocalPsychTestDirectActive(searchParams);
  const uiTheme = flow.uiTheme ?? 'emerald';
  const v = getMbtiProVisualTheme(uiTheme);
  const pageShell = resolveMbtiProPageShell(flow.pageShellClassName, uiTheme);
  const screenTitle = flow.testScreenTitle ?? flow.displayName;
  const screenSubtitle =
    flow.testScreenSubtitle ?? '깊이 생각하지 말고, 자연스럽게 떠오르는 대로 선택해주세요.';
  const totalQuestions = flow.totalQuestions;
  const isEgoOkFlow = flow.codePrefix === 'EGO_PROFESSIONAL';
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Answer>({});
  const [isMouseMoved, setIsMouseMoved] = useState(false);
  const [direction, setDirection] = useState(0);
  const [questionTransitionStyle, setQuestionTransitionStyle] =
    useState<QuestionTransitionStyleId>(1);
  const [progressTransitionFlash, setProgressTransitionFlash] = useState(false);
  const [selectedQuestions, setSelectedQuestions] = useState<SelectedQuestion[]>([]);
  const [clientInfo, setClientInfo] = useState<ClientInfo | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [popupPosition, setPopupPosition] = useState<'bottom' | 'up'>('bottom');
  const [mouseIdleTimer, setMouseIdleTimer] = useState<NodeJS.Timeout | null>(null);
  
  // 검사 단계 상태 추가
  const [currentStep, setCurrentStep] = useState<'info' | 'test'>(() => 'info');
  const [joinAccessCode, setJoinAccessCode] = useState('');
  const [joinAssessmentTestId, setJoinAssessmentTestId] = useState('');
  const [joinFromPortal, setJoinFromPortal] = useState(false);
  const [joinAccessReady, setJoinAccessReady] = useState(true);
  const [joinAccessError, setJoinAccessError] = useState('');
  const [editResultId, setEditResultId] = useState('');
  const [editResultLoading, setEditResultLoading] = useState(false);
  const [editOriginalResponses, setEditOriginalResponses] = useState<unknown>(null);
  const [urlParsed, setUrlParsed] = useState(false);
  const testId = generateTestId(pathname || flow.defaultPath);

  useLayoutEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const params = new URLSearchParams(window.location.search);
      const code = normalizeAccessCodeInput(params.get('accessCode') || '');
      setJoinAccessCode(code);
      setJoinAssessmentTestId((params.get('testId') || '').trim());
      setJoinFromPortal((params.get('from') || '').trim() === 'portal');
      setEditResultId((params.get('resultId') || '').trim());
    } catch {
      setJoinAccessCode('');
      setJoinAssessmentTestId('');
      setJoinFromPortal(false);
    } finally {
      setUrlParsed(true);
    }
  }, []);

  useEffect(() => {
    if (localDirect) {
      setJoinAccessReady(true);
      setJoinAccessError('');
      return;
    }
    const code = joinAccessCode;
    if (!code || !isValidAccessCodeInput(code)) {
      setJoinAccessReady(true);
      return;
    }
    let cancelled = false;
    setJoinAccessReady(false);
    setJoinAccessError('');
    const run = async () => {
      try {
        await lookupPublicAssessment(code);
        const hasPortal = isPortalModeForAccessCode(code);
        if (hasPortal) {
          clearJoinGuestSession();
          clearJoinParticipantSession();
          try {
            await listResults(code);
            clearForceGuestForAccessCode(code);
          } catch {
            if (joinFromPortal) {
              await ensureJoinGuestSession(code);
              setForceGuestForAccessCode(code);
            } else {
              throw new Error('이 상담(코드)는 현재 로그인한 나의코드에 연결되어 있지 않습니다.');
            }
          }
        } else {
          await ensureJoinGuestSession(code);
        }
      } catch (err) {
        if (!cancelled) {
          setJoinAccessError(err instanceof Error ? err.message : '상담(코드)를 사용할 수 없습니다.');
        }
      } finally {
        if (!cancelled) setJoinAccessReady(true);
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [joinAccessCode, joinFromPortal, localDirect]);

  useEffect(() => {
    if (!localDirect || !urlParsed || clientInfo) return;
    setClientInfo(createLocalPsychTestClientInfo());
    setCurrentStep('test');
  }, [localDirect, urlParsed, clientInfo]);

  useEffect(() => {
    const code = joinAccessCode;
    const resultId = editResultId.trim();
    if (!resultId || !code || !isValidAccessCodeInput(code) || !joinAccessReady || joinAccessError) {
      return;
    }
    let cancelled = false;
    setEditResultLoading(true);
    getClientResult(resultId, code)
      .then((data) => {
        if (cancelled) return;
        setEditOriginalResponses(data.responses);
        const parsed = parseMbtiProJoinResponses(data.responses);
        if (parsed.answers && Object.keys(parsed.answers).length > 0) {
          setAnswers(parsed.answers);
        }
        let info = parsed.clientInfo;
        if (!info || (!info.name && !info.gender && !info.birthYear)) {
          const portal = readClientPortalSession();
          const displayName = portal?.portal?.displayName?.trim();
          if (displayName) {
            info = {
              birthYear: info?.birthYear || 0,
              groupCode: info?.groupCode || code,
              gender: info?.gender || '',
              maritalStatus: info?.maritalStatus || '',
              name: displayName,
              privacyAgreed: info?.privacyAgreed ?? true,
              phone: info?.phone || '',
            };
          }
        }
        if (info) {
          setClientInfo(info);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setJoinAccessError(err instanceof Error ? err.message : '기존 검사 정보를 불러오지 못했습니다.');
        }
      })
      .finally(() => {
        if (!cancelled) setEditResultLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [editResultId, joinAccessCode, joinAccessReady, joinAccessError]);

  // MBTI 유형 계산 함수
  const calculateMbtiType = (answers: Answer): string => {
    const scores = {
      E: 0, I: 0,
      S: 0, N: 0,
      T: 0, F: 0,
      J: 0, P: 0
    };
    
    // 각 답변에 대해 점수 계산
    Object.entries(answers).forEach(([questionIndex, answer]) => {
      const questionNum = parseInt(questionIndex);
      const question = selectedQuestions[questionNum];
      
      if (question && !isEgoOkQuestion(question)) {
        const direction = question.direction as keyof typeof scores;
        scores[direction] += answer;
      }
    });
    
    // MBTI 유형 결정
    const type = [
      scores.E >= scores.I ? 'E' : 'I',
      scores.S >= scores.N ? 'S' : 'N',
      scores.T >= scores.F ? 'T' : 'F',
      scores.J >= scores.P ? 'J' : 'P'
    ].join('');
    
    return type;
  };

  // 클라이언트 정보 제출 핸들러

  useEffect(() => {
    // clientInfo가 있을 때만 질문을 준비합니다
    if (!clientInfo) return;
    
    // 각 direction별로 3개씩 문항 선택 (총 24개)
    const directionCounts = {
      E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0
    };
    
    if (isEgoOkFlow) {
      setSelectedQuestions(
        EGO_OK_QUESTIONS.map((q) => ({
          number: q.no,
          text: q.text,
          readingText: q.readingText ?? q.text,
          scaleKind: q.scaleKind,
        })),
      );
      return;
    }

    const selected: MbtiProQuestion[] = [];

    for (const question of questions) {
      const dir = question.direction;
      if (directionCounts[dir as keyof typeof directionCounts] < 3) {
        selected.push(question);
        directionCounts[dir as keyof typeof directionCounts]++;
      }

      if (Object.values(directionCounts).every((count) => count === 3)) {
        break;
      }
    }

    setSelectedQuestions(selected);
  }, [clientInfo, isEgoOkFlow]);

  const answeredCount = useMemo(
    () => Object.values(answers).filter((v) => v !== undefined).length,
    [answers],
  );
  const progress = (answeredCount / totalQuestions) * 100;

  const handleClientInfoSubmit = (info: ClientInfo) => {
    console.log('MbtiProTest - 클라이언트 정보 제출 시작:', info);
    
    // 필수 정보 검증
    if (!info.birthYear || !info.gender || !info.maritalStatus || !info.privacyAgreed) {
      console.error('MbtiProTest - 필수 정보 누락:', {
        birthYear: info.birthYear,
        gender: info.gender,
        maritalStatus: info.maritalStatus,
        privacyAgreed: info.privacyAgreed
      });
      return;
    }
    
    const completeInfo: ClientInfo = {
      ...info,
      groupCode: info.groupCode || '',
      groupPassword: info.groupPassword || '',
      privacyAgreed: info.privacyAgreed || false
    };
    
    console.log('MbtiProTest - 완성된 클라이언트 정보:', completeInfo);
    
    // 상태 업데이트
    setClientInfo(completeInfo);
    setCurrentStep('test');
    
    console.log('MbtiProTest - 클라이언트 정보 설정 완료, 검사 시작');
  };

  const handleMouseMove = () => {
    // 첫 번째 문항에서는 항상 텍스트 보이게 설정
    if (currentQuestion === 0) {
      setIsMouseMoved(true);
      return;
    }

    setIsMouseMoved(true);
    
    // 기존 타이머가 있다면 클리어
    if (mouseIdleTimer) {
      clearTimeout(mouseIdleTimer);
    }
    
    // 마우스가 1초 이상 움직이지 않으면 텍스트 표시
    const timer = setTimeout(() => {
      setIsMouseMoved(true);
    }, 1000);
    
    setMouseIdleTimer(timer);
  };

  // 문항 변경 시 타이머 초기화 및 mouseMoved 상태 재설정
  useEffect(() => {
    // 첫 번째 문항에서는 항상 텍스트 보이게 설정
    if (currentQuestion === 0) {
      setIsMouseMoved(true);
      return;
    }
    
    // 초기 상태는 텍스트 숨김
    setIsMouseMoved(false);
    
    // 1초 후에 자동으로 텍스트 표시
    const timer = setTimeout(() => {
      setIsMouseMoved(true);
    }, 1000);
    
    setMouseIdleTimer(timer);
    
    // 컴포넌트 언마운트 시 타이머 정리
    return () => {
      if (mouseIdleTimer) {
        clearTimeout(mouseIdleTimer);
      }
    };
  }, [currentQuestion]);

  // 컴포넌트 언마운트 시 타이머 정리
  useEffect(() => {
    return () => {
      if (mouseIdleTimer) {
        clearTimeout(mouseIdleTimer);
      }
    };
  }, []);

  const handleAnswer = (value: number) => {
    // 로그인 상태 확인
    if (!isLoggedIn) {
      return;
    }
    
    const newAnswers = {
      ...answers,
      [currentQuestion]: value
    };
    setAnswers(newAnswers);
    setIsMouseMoved(false);
    setDirection(1);

    if (currentQuestion < totalQuestions - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handleComplete = async () => {
    // 로그인 상태 확인
    if (!isLoggedIn) {
      return;
    }
    
    setIsLoading(true); // 로딩 시작
    
    try {
      if (isEgoOkFlow) {
        const incomplete = findEgoOkIncompleteQuestionNumbers(answers);
        if (incomplete.length > 0) {
          window.alert(
            `${EGO_OK_QUESTION_COUNT}문항 모두 응답해야 결과를 볼 수 있습니다.\n미응답·오류 문항: ${
              incomplete.length <= 8
                ? incomplete.join(', ')
                : `${incomplete.slice(0, 8).join(', ')} … (${incomplete.length}개)`
            }`,
          );
          setIsLoading(false);
          return;
        }
      }

      if (localDirect && isEgoOkFlow) {
        clearTestProgress(testId);
        saveEgoOkReportDraft({ answers, clientInfo });
        const archiveId = saveLocalPsychTestArchive({
          kind: 'ego-ok-pro',
          title: flow.displayName,
          payload: { answers, clientInfo },
        });
        router.push(
          archiveId ? localArchiveEgoOkResultHref(archiveId) : '/tests/ego-ok-pro/result?localDirect=1',
        );
        setIsLoading(false);
        return;
      }

      if (localDirect) {
        clearTestProgress(testId);
        const mbtiType = calculateMbtiType(answers);
        const archiveId = saveLocalPsychTestArchive({
          kind: 'mbti-pro',
          title: flow.displayName,
          payload: { answers, clientInfo, mbtiType },
        });
        router.push(archiveId ? localArchiveListHref(archiveId) : '/tests/local-archive?localDirect=1');
        setIsLoading(false);
        return;
      }

      clearTestProgress(testId);
      try {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('mbti_pro_code_data');
          sessionStorage.setItem('testJustCompleted', 'true');
        }
      } catch {
        // ignore
      }

      const portalCode = joinAccessCode;
      const portalTestId = joinAssessmentTestId;
      if (!portalCode || !portalTestId || !isValidAccessCodeInput(portalCode)) {
        setIsLoading(false);
        router.push('/portal/');
        return;
      }

      const buildResponses = isEgoOkFlow ? buildEgoOkJoinResponses : buildMbtiProJoinResponses;
      const payload = buildResponses(answers, clientInfo);
      try {
        if (editResultId.trim()) {
          if (mbtiProResponsesChanged(editOriginalResponses, payload)) {
            await updateClientResult(editResultId.trim(), { responses: payload }, portalCode);
          }
        } else {
          await submitResult({
            accessCode: portalCode,
            testId: portalTestId,
            responses: payload,
          });
        }
      } catch (submitErr) {
        console.error('상담(코드) 결과 제출 실패:', submitErr);
        setIsLoading(false);
        window.alert(
          submitErr instanceof Error ? submitErr.message : '검사 결과 저장에 실패했습니다.',
        );
        return;
      }

      if (joinFromPortal) {
        let assessmentId = '';
        try {
          const raw = sessionStorage.getItem(JOIN_STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw) as { assessmentId?: string };
            assessmentId = (parsed.assessmentId || '').trim();
          }
        } catch {
          // ignore
        }
        const expandKey =
          assessmentId && portalTestId ? `${assessmentId}:${portalTestId}` : '';
        setPortalReturnPath(buildPortalProgressReturnUrl(expandKey || undefined));
        sessionStorage.setItem('returnToPortal', 'true');
      }

      await new Promise((resolve) => setTimeout(resolve, 800));
      router.push(getPortalReturnPath());
      setIsLoading(false);
    } catch (error) {
      console.error('검사 완료 중 오류 발생:', error);
      setIsLoading(false); // 오류 발생 시 로딩 상태 해제
    }
  };

  const handleEditComplete = async (overrideClientInfo?: ClientInfo) => {
    const portalCode = joinAccessCode;
    const resultId = editResultId.trim();
    if (!resultId || !portalCode || !isValidAccessCodeInput(portalCode)) {
      router.push(getPortalReturnPath());
      return;
    }
    setIsLoading(true);
    try {
      const info = overrideClientInfo ?? clientInfo;
      const buildResponses = isEgoOkFlow ? buildEgoOkJoinResponses : buildMbtiProJoinResponses;
      const payload = buildResponses(answers, info);
      if (mbtiProResponsesChanged(editOriginalResponses, payload)) {
        await updateClientResult(resultId, { responses: payload }, portalCode);
      }
      clearTestProgress(testId);
      await new Promise((resolve) => setTimeout(resolve, 300));
      router.push(getPortalReturnPath());
    } catch (err) {
      console.error('수정 저장 실패:', err);
      window.alert(err instanceof Error ? err.message : '수정 내용 저장에 실패했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePrevQuestion = () => {
    if (currentQuestion > 0) {
      setDirection(-1);
      setCurrentQuestion((prev) => prev - 1);
    } else {
      // 첫 번째 질문에서는 기본정보 입력 단계로 이동
      setCurrentStep('info');
    }
  };

  const handleNextQuestion = () => {
    if (currentQuestion < totalQuestions - 1 && answers[currentQuestion] !== undefined) {
      setDirection(1);
      setCurrentQuestion((prev) => prev + 1);
    }
  };

  const QUESTION_FRAME_HEIGHT = 112;

  const questionTextVariants = useMemo(
    () => buildQuestionTextVariants(questionTransitionStyle),
    [questionTransitionStyle],
  );

  const questionMotionCustom: QuestionTransitionCustom = useMemo(
    () => ({ dir: direction, q: currentQuestion }),
    [direction, currentQuestion],
  );

  useEffect(() => {
    if (currentStep !== 'test' || questionTransitionStyle !== 5) return;
    setProgressTransitionFlash(true);
    const t = window.setTimeout(() => setProgressTransitionFlash(false), 450);
    return () => window.clearTimeout(t);
  }, [currentQuestion, currentStep, questionTransitionStyle]);

  // 포털 상담(코드) 전용: accessCode 없이 직접 접근 차단 (로컬 메뉴 테스트는 예외)
  if (
    urlParsed &&
    !localDirect &&
    (!joinAccessCode || !isValidAccessCodeInput(joinAccessCode))
  ) {
    return (
      <div className={`flex min-h-screen flex-col items-center justify-center gap-4 px-4 ${pageShell}`}>
        <p className="text-center text-slate-300">
          이 검사는 상담(코드)를 통해 접속해야 합니다.
        </p>
        <Link href="/portal/" className="text-sky-400 hover:text-sky-300">
          내 검사실로 이동
        </Link>
      </div>
    );
  }

  // 단계별 렌더링
  if (!localDirect && joinAccessCode && isValidAccessCodeInput(joinAccessCode)) {
    if (!joinAccessReady || editResultLoading) {
      return (
        <div className={`flex min-h-screen items-center justify-center ${pageShell}`}>
          <p className="text-lg text-slate-300">검사 정보 확인 중…</p>
        </div>
      );
    }
    if (joinAccessError) {
      return (
        <div className={`flex min-h-screen flex-col items-center justify-center gap-4 px-4 ${pageShell}`}>
          <p className="text-center text-red-400">{joinAccessError}</p>
          {joinFromPortal ? (
            <Link href="/portal/" className="text-sky-400 hover:text-sky-300">
              내 검사실로 돌아가기
            </Link>
          ) : null}
        </div>
      );
    }
  }

  if (currentStep === 'info') {
    return (
      <>
        <div className="relative overflow-hidden bg-[#070b14]">
          {/* Background pattern */}
          <div className="absolute inset-0 z-0 opacity-10">
            <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
              <defs>
                <pattern id="grid" width="8" height="8" patternUnits="userSpaceOnUse">
                  <path d="M 8 0 L 0 0 0 8" fill="none" stroke="currentColor" strokeWidth="0.5" />
                </pattern>
              </defs>
              <rect width="100" height="100" fill="url(#grid)" />
            </svg>
          </div>
          
          {/* Gradient orbs */}
          {v.showOrbs && (
            <>
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
          <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-teal-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
          <div className="absolute bottom-1/4 right-1/3 w-96 h-96 bg-green-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
            </>
          )}
          {uiTheme === 'portal' && <PortalAmbientBackground />}

          <MbtiProClientInfo
            onSubmit={handleClientInfoSubmit} 
            isPersonalTest={true}
            initialData={clientInfo}
            uiTheme={uiTheme}
            screenTitle={flow.clientInfoScreenTitle ?? flow.testScreenTitle}
            clientNameFieldLabel={flow.codePrefix === 'EGO_PROFESSIONAL' ? '이름' : undefined}
            editMode={Boolean(editResultId.trim())}
            editCompleteLoading={isLoading || editResultLoading}
            onEditComplete={(info) => {
              setClientInfo(info);
              void handleEditComplete(info);
            }}
            onEditNext={(info) => {
              setClientInfo(info);
              setCurrentStep('test');
            }}
            onBack={
              joinFromPortal
                ? (info) => {
                    setClientInfo(info);
                    router.replace(getPortalReturnPath());
                  }
                : undefined
            }
          />
        </div>
      </>
    );
  }

  // 검사 단계 (currentStep === 'test')

  const answerGlowSky = 'after:from-sky-400/60';
  const answerGlowPink = 'after:from-pink-400/60';
  const answerBtnClass = (shape: string, py: string, glowExtra = '', fromColor = answerGlowSky) =>
    `group relative ${py} px-4 flex-1 ${shape} ${v.answerBtn} after:content-[''] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[15px] after:bg-gradient-to-t ${fromColor} after:to-transparent ${shape.includes('rounded-xl') ? 'after:rounded-b-xl' : 'after:rounded-b-[20px]'} after:pointer-events-none ${isMouseMoved ? `${v.answerBtnHover} ${glowExtra}` : ''}`;

  // 선택된 문항이 아직 로드되지 않았으면 로딩 표시
  if (selectedQuestions.length === 0) {
    return (
      <div className={`${pageShell} flex flex-col items-center justify-center relative overflow-y-auto pt-16`}>
        {/* Background pattern */}
        <div className="absolute inset-0 z-0 opacity-10">
          <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <defs>
              <pattern id="grid" width="8" height="8" patternUnits="userSpaceOnUse">
                <path d="M 8 0 L 0 0 0 8" fill="none" stroke="currentColor" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="100" height="100" fill="url(#grid)" />
          </svg>
        </div>
        
        {v.showOrbs && (
          <>
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-teal-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-1/4 right-1/3 w-96 h-96 bg-green-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
          </>
        )}
        {uiTheme === 'portal' && <PortalAmbientBackground />}
        <div className="relative z-10 text-white text-2xl">문항을 준비하는 중입니다...</div>
      </div>
    );
  }

  return (
    <div className={`${pageShell} fixed inset-x-0 top-16 bottom-0 z-10 overflow-y-auto pt-14 pb-14 px-3 sm:px-4`}>
      {/* Background pattern */}
      <div className="absolute inset-0 z-0 opacity-10">
        <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          <defs>
            <pattern id="grid" width="8" height="8" patternUnits="userSpaceOnUse">
              <path d="M 8 0 L 0 0 0 8" fill="none" stroke="currentColor" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100" height="100" fill="url(#grid)" />
        </svg>
      </div>
      
      {v.showOrbs && (
        <>
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
      <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-teal-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
      <div className="absolute bottom-1/4 right-1/3 w-96 h-96 bg-green-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
        </>
      )}
      {uiTheme === 'portal' && <PortalAmbientBackground />}
      
      <div className="max-w-2xl mx-auto relative z-10" onMouseMove={handleMouseMove}>
          <div className="text-center mb-2">
            {localDirect ? (
              <p className="mb-2 text-xs font-medium text-amber-200/90">
                로컬 테스트 모드 — 상담코드·서버 저장 생략 · 완료 시 브라우저 보관함에 임시 저장
              </p>
            ) : null}
            <h1 className="text-2xl font-bold text-white mb-1">{screenTitle}</h1>
            <p className={`${v.subtitle} max-w-lg mx-auto`}>
              {screenSubtitle}
            </p>
          </div>

          <div className={v.mainCard}>
            <div className="flex justify-between items-center mb-2">
              <div className={v.progressLabel}>문항 {currentQuestion + 1} / {totalQuestions}</div>
              <div className={v.progressLabel}>진행률: {Math.round(progress)}%</div>
            </div>

            <div
              className={`w-full ${v.progressTrack} rounded-full h-1.5 mb-5 ${
                progressTransitionFlash ? 'ring-2 ring-sky-400/50 ring-offset-2 ring-offset-transparent' : ''
              } transition-shadow duration-300`}
            >
              <div
                className={`${v.progressFill} h-1.5 rounded-full transition-all duration-300 ${
                  progressTransitionFlash ? 'brightness-125' : ''
                }`}
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="text-center mb-3">
              <div
                className={`${v.questionCard} relative mb-10 min-h-[112px] overflow-hidden ${isEgoOkFlow ? 'min-h-[136px] !backdrop-blur-none !shadow-none' : ''}`}
                style={{ height: isEgoOkFlow ? Math.max(QUESTION_FRAME_HEIGHT, 136) : QUESTION_FRAME_HEIGHT }}
              >
                <AnimatePresence initial={false} mode="sync" custom={questionMotionCustom}>
                  {isEgoOkFlow && isEgoOkQuestion(selectedQuestions[currentQuestion]) ? (
                    <motion.h2
                      key={currentQuestion}
                      custom={questionMotionCustom}
                      variants={questionTextVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      className="absolute inset-0 flex items-center justify-center px-5 py-4 text-center font-[inherit] tracking-normal will-change-[transform,opacity]"
                    >
                      <EgoOkQuestionReading
                        readingText={
                          selectedQuestions[currentQuestion].readingText ??
                          selectedQuestions[currentQuestion].text
                        }
                      />
                    </motion.h2>
                  ) : (
                    <motion.h2
                      key={currentQuestion}
                      custom={questionMotionCustom}
                      variants={questionTextVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      className={`absolute inset-0 flex items-center justify-center px-4 py-3 text-center will-change-[transform,opacity] text-xl leading-relaxed ${uiTheme === 'portal' ? 'text-white font-semibold tracking-tight' : 'text-slate-50 font-semibold'}`}
                    >
                      {selectedQuestions[currentQuestion].text}
                    </motion.h2>
                  )}
                </AnimatePresence>
              </div>
              
              <div className="flex flex-col gap-5">
                <div
                  className={`relative flex items-end justify-between ${
                    isEgoOkFlow ? 'gap-1 px-0 sm:gap-3 sm:px-4' : 'gap-2 px-2 sm:gap-3 sm:px-4'
                  }`}
                >
                  <div className={v.scaleArc}></div>
                  {isEgoOkFlow ? (
                    <>
                      {EGO_OK_LIKERT_OPTIONS.map((opt) => {
                        const circleClass =
                          opt.circle === 'lg'
                            ? 'w-14 h-14 text-lg'
                            : opt.circle === 'md'
                              ? 'w-12 h-12 text-lg'
                              : 'w-10 h-10 text-base';
                        const isCenterLikert = opt.letter === 'C';
                        const glow = opt.glowPink ? answerGlowPink : answerGlowSky;
                        /** C: B(하늘)·D(분홍)와 동일한 to-top 페이드, 좌·우 반씩 */
                        const cDualBottomGlow =
                          '[&::after]:!bg-[linear-gradient(to_top,rgba(56,189,248,0.6),transparent),linear-gradient(to_top,rgba(244,114,182,0.6),transparent)] [&::after]:![background-size:50%_100%,50%_100%] [&::after]:![background-position:left_bottom,right_bottom] [&::after]:!bg-no-repeat';
                        return (
                          <button
                            key={opt.letter}
                            type="button"
                            onClick={() => handleAnswer(opt.value)}
                            className={`${answerBtnClass(
                              opt.rounded,
                              'py-0',
                              isCenterLikert ? cDualBottomGlow : '',
                              isCenterLikert ? '' : glow,
                            )} ${EGO_OK_LIKERT_HEIGHT_BY_LETTER[opt.letter] ?? 'h-[9rem]'} flex min-w-0 flex-col justify-center !px-1`}
                          >
                            {answers[currentQuestion] === opt.value && (
                              <div
                                className={`absolute top-2 right-2 w-4 h-4 rounded-full ${v.checkDot} flex items-center justify-center`}
                              >
                                <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                                </svg>
                              </div>
                            )}
                            <div className="flex flex-col items-center justify-center w-full space-y-3">
                              <div
                                className={`${circleClass} rounded-full ${v.answerCircle} flex items-center justify-center transform group-hover:scale-110 transition-all duration-300`}
                              >
                                <span className="text-white font-bold">{opt.letter}</span>
                              </div>
                              <span
                                className={`flex w-full flex-col items-center gap-1 text-center font-bold leading-snug ${v.answerLabel} transform transition-all duration-500 ${isMouseMoved ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'}`}
                                style={{ fontSize: 'clamp(8px, 2.55vw, 12px)' }}
                              >
                                {opt.labelLines.map((line, i) => (
                                  <span key={`${opt.letter}-${i}`} className="block whitespace-nowrap">
                                    {line}
                                  </span>
                                ))}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </>
                  ) : (
                    <>
                  <button
                    onClick={() => handleAnswer(6)}
                    className={answerBtnClass('rounded-xl', 'py-12')}
                  >
                    {answers[currentQuestion] === 6 && (
                      <div className={`absolute top-2 right-2 w-4 h-4 rounded-full ${v.checkDot} flex items-center justify-center`}>
                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    )}
                    <div className="flex flex-col items-center justify-center w-full space-y-3">
                      <div className={`w-14 h-14 rounded-full ${v.answerCircle} flex items-center justify-center transform group-hover:scale-110 transition-all duration-300`}>
                        <span className="text-white text-lg font-bold">A</span>
                      </div>
                      <span className={`text-sm font-bold ${v.answerLabel} transform transition-all duration-500 ${isMouseMoved ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'}`}>매우<br/>그렇다</span>
                    </div>
                  </button>

                  <button
                    onClick={() => handleAnswer(5)}
                    className={answerBtnClass('rounded-[20px]', 'py-[2.625rem]')}
                  >
                    {answers[currentQuestion] === 5 && (
                      <div className={`absolute top-2 right-2 w-4 h-4 rounded-full ${v.checkDot} flex items-center justify-center`}>
                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    )}
                    <div className="flex flex-col items-center justify-center w-full space-y-3">
                      <div className={`w-12 h-12 rounded-full ${v.answerCircle} flex items-center justify-center transform group-hover:scale-110 transition-all duration-300`}>
                        <span className="text-white text-lg font-bold">B</span>
                      </div>
                      <span className={`text-sm font-bold ${v.answerLabel} transform transition-all duration-500 ${isMouseMoved ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'}`}>그렇다</span>
                    </div>
                  </button>

                  <button
                    onClick={() => handleAnswer(4)}
                    className={answerBtnClass('rounded-[20px]', 'py-5')}
                  >
                    {answers[currentQuestion] === 4 && (
                      <div className={`absolute top-2 right-2 w-4 h-4 rounded-full ${v.checkDot} flex items-center justify-center`}>
                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    )}
                    <div className="flex flex-col items-center justify-center w-full space-y-3">
                      <div className={`w-10 h-10 rounded-full ${v.answerCircle} flex items-center justify-center transform group-hover:scale-110 transition-all duration-300`}>
                        <span className="text-white text-lg font-bold">C</span>
                      </div>
                      <span className={`text-sm font-bold ${v.answerLabel} transform transition-all duration-500 ${isMouseMoved ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'}`}>약간<br/>그렇다</span>
                    </div>
                  </button>

                  <button
                    onClick={() => handleAnswer(3)}
                    className={answerBtnClass('rounded-[20px]', 'py-5', '', answerGlowPink)}
                  >
                    {answers[currentQuestion] === 3 && (
                      <div className={`absolute top-2 right-2 w-4 h-4 rounded-full ${v.checkDot} flex items-center justify-center`}>
                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    )}
                    <div className="flex flex-col items-center justify-center w-full space-y-3">
                      <div className={`w-10 h-10 rounded-full ${v.answerCircle} flex items-center justify-center transform group-hover:scale-110 transition-all duration-300`}>
                        <span className="text-white text-lg font-bold">D</span>
                      </div>
                      <span className={`text-sm font-bold ${v.answerLabel} transform transition-all duration-500 ${isMouseMoved ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'}`}>약간<br/>아니다</span>
                    </div>
                  </button>

                  <button
                    onClick={() => handleAnswer(2)}
                    className={answerBtnClass('rounded-[20px]', 'py-[2.625rem]', '', answerGlowPink)}
                  >
                    {answers[currentQuestion] === 2 && (
                      <div className={`absolute top-2 right-2 w-4 h-4 rounded-full ${v.checkDot} flex items-center justify-center`}>
                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    )}
                    <div className="flex flex-col items-center justify-center w-full space-y-3">
                      <div className={`w-12 h-12 rounded-full ${v.answerCircle} flex items-center justify-center transform group-hover:scale-110 transition-all duration-300`}>
                        <span className="text-white text-lg font-bold">E</span>
                      </div>
                      <span className={`text-sm font-bold ${v.answerLabel} transform transition-all duration-500 ${isMouseMoved ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'}`}>아니다</span>
                    </div>
                  </button>

                  <button
                    onClick={() => handleAnswer(1)}
                    className={answerBtnClass('rounded-[20px]', 'py-12', '', answerGlowPink)}
                  >
                    {answers[currentQuestion] === 1 && (
                      <div className={`absolute top-2 right-2 w-4 h-4 rounded-full ${v.checkDot} flex items-center justify-center`}>
                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    )}
                    <div className="flex flex-col items-center justify-center w-full space-y-3">
                      <div className={`w-14 h-14 rounded-full ${v.answerCircle} flex items-center justify-center transform group-hover:scale-110 transition-all duration-300`}>
                        <span className="text-white text-lg font-bold">F</span>
                      </div>
                      <span className={`text-sm font-bold ${v.answerLabel} transform transition-all duration-500 ${isMouseMoved ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'}`}>매우<br/>아니다</span>
                    </div>
                  </button>
                    </>
                  )}
                </div>
              </div>

              <div className="text-center mt-2">
                <p
                  className="text-sm font-medium text-gray-400"
                  style={isEgoOkFlow ? { wordBreak: 'keep-all' } : undefined}
                >
                  {isEgoOkFlow
                    ? "정답이나 오답은 없습니다. '있는 그대로의 나'를 편안하게 선택해 주세요."
                    : '깊이 생각하지 않고, 자연스럽게 떠오르는 대로 선택해주세요.'}
                </p>
              </div>

              <div className="flex justify-between mt-3">
                {(() => {
                  const currentAnswered = answers[currentQuestion] !== undefined;
                  const canGoNext =
                    currentQuestion < totalQuestions - 1 && currentAnswered;
                  const egoNavBright =
                    'bg-gray-700/45 text-gray-400 hover:bg-gray-700/65 hover:text-gray-300';
                  const egoNavDim =
                    'bg-gray-800/30 text-gray-600 cursor-not-allowed';
                  const prevClass = isEgoOkFlow
                    ? `px-5 py-2 text-sm rounded-lg font-medium transition-all duration-300 ${egoNavBright}`
                    : 'px-5 py-2 text-sm rounded-lg font-medium transition-all duration-300 bg-gray-800/25 text-gray-500 hover:bg-gray-800/40 hover:text-gray-400';
                  const nextClass = isEgoOkFlow
                    ? `px-5 py-2 text-sm rounded-lg font-medium transition-all duration-300 ${
                        canGoNext ? egoNavBright : egoNavDim
                      }`
                    : `px-5 py-2 text-sm rounded-lg font-medium transition-all duration-300 ${
                        canGoNext
                          ? 'bg-gray-700/50 text-gray-300 hover:bg-gray-700/70'
                          : egoNavDim
                      }`;
                  return (
                    <>
                      <button onClick={handlePrevQuestion} className={prevClass}>
                        {currentQuestion === 0 ? '이전 페이지' : '이전 문항'}
                      </button>

                      <button
                        onClick={handleNextQuestion}
                        className={nextClass}
                        disabled={!canGoNext}
                      >
                        {currentQuestion === totalQuestions - 1 ? '결과 확인' : '다음 문항'}
                      </button>
                    </>
                  );
                })()}
              </div>

              {editResultId.trim() ? (
                <div className="mt-3 flex justify-center">
                  <button
                    type="button"
                    onClick={() => void handleEditComplete()}
                    disabled={isLoading}
                    className="rounded-lg border border-white/15 bg-white/[0.04] px-4 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isLoading ? '저장 중…' : '수정완료'}
                  </button>
                </div>
              ) : null}

              {localDirect && currentStep === 'test' ? (
                <div
                  className="mt-4 border-t border-amber-500/25 pt-3"
                  aria-label="문항 전환 스타일 로컬 테스트"
                >
                  <p className="mb-2 text-center text-[11px] font-medium text-amber-200/90">
                    문항 전환 스타일 (로컬 전용)
                    <span className="mt-0.5 block text-[10px] font-normal text-amber-100/60">
                      {QUESTION_TRANSITION_STYLES[questionTransitionStyle].title} —{' '}
                      {QUESTION_TRANSITION_STYLES[questionTransitionStyle].hint}
                    </span>
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    {([1, 2, 3, 4, 5] as QuestionTransitionStyleId[]).map((id) => {
                      const active = questionTransitionStyle === id;
                      const meta = QUESTION_TRANSITION_STYLES[id];
                      return (
                        <button
                          key={id}
                          type="button"
                          title={`${id}. ${meta.title} (${meta.hint})`}
                          onClick={() => setQuestionTransitionStyle(id)}
                          className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold transition-all ${
                            active
                              ? 'bg-sky-500 text-white shadow-[0_0_12px_rgba(56,189,248,0.55)] ring-2 ring-sky-300/80'
                              : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white'
                          }`}
                          aria-pressed={active}
                          aria-label={`전환 스타일 ${id}: ${meta.title}`}
                        >
                          {id}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
      </div>

      {/* 검사완료 버튼 (마지막 질문에 답변 후 계속 표시) */}
      {!editResultId.trim() && currentQuestion === totalQuestions - 1 && answers[totalQuestions - 1] !== undefined && (
        <>
          <div
            className={`fixed left-0 right-0 z-50 mx-auto overflow-hidden text-center transition-all duration-500 ${
              isEgoOkFlow
                ? 'w-[min(22rem,calc(100%-1.5rem))] rounded-2xl border-2 border-sky-400/40 bg-gradient-to-b from-[#2a4568] to-[#1e3555] px-6 py-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_12px_32px_rgba(0,0,0,0.45)] after:pointer-events-none after:absolute after:bottom-0 after:left-0 after:right-0 after:h-4 after:bg-[linear-gradient(to_top,rgba(56,189,248,0.5),transparent),linear-gradient(to_top,rgba(244,114,182,0.45),transparent)] after:[background-size:50%_100%,50%_100%] after:[background-position:left_bottom,right_bottom] after:bg-no-repeat'
                : 'w-1/4 rounded-2xl border border-blue-800/50 bg-blue-900/90 px-10 py-6 shadow-lg backdrop-blur-sm'
            } ${popupPosition === 'bottom' ? 'bottom-[7%]' : 'bottom-[calc(7%+150px)] -translate-y-full'}`}
          >
            <button
              onClick={() => setPopupPosition(popupPosition === 'bottom' ? 'up' : 'bottom')}
              className={`absolute right-2 z-10 flex h-7 w-7 items-center justify-center rounded-full transition-all duration-500 ${
                isEgoOkFlow
                  ? 'border border-white/15 bg-[#1a3352]/80 text-white hover:bg-[#234568]'
                  : 'bg-blue-700/80 hover:bg-blue-600/80'
              } ${popupPosition === 'bottom' ? 'top-2' : 'bottom-2'}`}
              aria-label={popupPosition === 'bottom' ? '팝업 위로 이동' : '팝업 아래로 이동'}
            >
              {popupPosition === 'bottom' ? (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                </svg>
              )}
            </button>
            <p
              className={`relative z-10 mb-4 leading-relaxed ${
                isEgoOkFlow ? 'text-[15px] font-medium text-slate-100' : 'text-lg text-white'
              }`}
              style={isEgoOkFlow ? { wordBreak: 'keep-all' } : undefined}
            >
              검사가 완료되었습니다.
              <br />
              확인을 누르면, 내 검사실로 이동합니다.
            </p>
            <button
              onClick={handleComplete}
              className={`relative z-10 mx-auto w-3/4 rounded-xl py-3 px-8 font-medium text-white transition duration-200 ${
                isEgoOkFlow
                  ? 'bg-gradient-to-br from-sky-400 to-sky-500 font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_6px_16px_rgba(14,165,233,0.28)] hover:from-sky-300 hover:to-sky-400'
                  : 'bg-blue-500 shadow-md hover:bg-blue-600'
              }`}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white inline" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  내 검사실로 이동 중...
                </>
              ) : (
                '확인'
              )}
            </button>
          </div>
        </>
      )}

    </div>
  );
} 