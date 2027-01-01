'use client';

import { useLayoutEffect } from 'react';
import { useEgoOkReportBlockPrintOptional } from '@/components/tests/egoOk/egoOkReportBlockPrintContext';

/** 탭 패널 마운트 시 전체 인쇄 h1·메타에 쓸 탭 이름 (활성 탭만 블록 등록됨) */
export function useEgoOkReportPrintTabLabel(label: string) {
  const ctx = useEgoOkReportBlockPrintOptional();
  useLayoutEffect(() => {
    ctx?.setReportLabel(label);
  }, [ctx, label]);
}