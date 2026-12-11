"use client";

import React from "react";
import { MessageSquareText, ShieldCheck, PhoneCall } from "lucide-react";

interface FloatingQuickBarProps {
  onOpenConsultModal: () => void;
  onOpenPqiVerifier: () => void;
}

export default function FloatingQuickBar({
  onOpenConsultModal,
  onOpenPqiVerifier,
}: FloatingQuickBarProps) {
  return (
    <aside
      aria-label="빠른 실행 도구모음"
      className="fixed bottom-20 md:bottom-6 right-3 sm:right-6 z-30 flex items-center justify-end pointer-events-none"
    >
      <div className="pointer-events-auto liquid-glass rounded-2xl p-1.5 sm:p-2 flex items-center gap-1.5 sm:gap-2 shadow-xl border border-black/[0.08] dark:border-white/15">
        <button
          type="button"
          onClick={onOpenPqiVerifier}
          className="touch-target inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-extrabold text-slate-800 dark:text-white bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-black/[0.06] dark:border-white/10 transition-all shadow-sm"
        >
          <ShieldCheck
            className="w-4 h-4 text-[#0F766E] dark:text-[#10B981]"
            aria-hidden="true"
          />
          <span>등록번호 검증</span>
        </button>

        <button
          type="button"
          onClick={onOpenConsultModal}
          className="touch-target inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-extrabold text-white bg-gradient-to-r from-[#0F766E] to-[#10B981] hover:opacity-95 transition-all shadow-sm shadow-[#0F766E]/30"
        >
          <MessageSquareText className="w-4 h-4" aria-hidden="true" />
          <span className="hidden xs:inline">실시간 상담 문의</span>
          <span className="xs:hidden">상담문의</span>
          <PhoneCall
            className="w-3.5 h-3.5 hidden sm:inline opacity-90"
            aria-hidden="true"
          />
        </button>
      </div>
    </aside>
  );
}

