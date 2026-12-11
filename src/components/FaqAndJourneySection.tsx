"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  HelpCircle,
  ChevronDown,
  CheckCircle2,
  Compass,
  Scale,
} from "lucide-react";
import { FAQ_ITEMS, PROCESS_STEPS } from "@/data/certificates";

export default function FaqAndJourneySection() {
  const [openFaqId, setOpenFaqId] = useState<string>("faq-1");

  return (
    <section
      id="learning-journey"
      aria-labelledby="journey-faq-heading"
      className="py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24 space-y-16"
    >
      {/* Part 1: 4-Stage Learning Journey (취득 절차 안내) */}
      <div>
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0F766E] dark:text-[#10B981]">
            <Compass className="w-4 h-4" aria-hidden="true" />
            STEP-BY-STEP LEARNING JOURNEY
          </span>
          <h2
            id="journey-faq-heading"
            className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white"
          >
            수강부터 디지털 오픈배지 발급까지 4단계 투명 절차
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
            복잡한 오프라인 서류 제출 없이 전 과정 온라인으로 투명하고 신속하게 진행됩니다.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PROCESS_STEPS.map((item) => (
            <div
              key={item.step}
              className="bento-card-interactive p-6 flex flex-col justify-between relative"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="w-10 h-10 rounded-xl bg-[#0F766E] text-white font-extrabold text-sm flex items-center justify-center shadow-sm shadow-[#0F766E]/25">
                    STEP {item.step}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold text-[#0F766E] dark:text-emerald-300">
                    {item.timeRequired}
                  </span>
                </div>
                <h3 className="mt-4 text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed break-keep">
                  {item.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-black/[0.05] dark:border-white/[0.06] flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>모바일·PC 100% 지원</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Part 2: Interactive FAQ Accordion */}
      <div id="faq-section" className="scroll-mt-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0F766E] dark:text-[#10B981]">
              <HelpCircle className="w-4 h-4" aria-hidden="true" />
              FREQUENTLY ASKED QUESTIONS
            </span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              자주 묻는 핵심 질문 (자격 효력·비용·디지털 배지)
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            수강생이 가장 궁금해하는 법적 지위와 비용 투명성을 숨김없이 답변합니다.
          </p>
        </div>

        <div className="space-y-3">
          {FAQ_ITEMS.map((faq, idx) => {
            const isOpen = openFaqId === faq.id;
            return (
              <div
                key={faq.id}
                className={`bento-card overflow-hidden transition-colors ${
                  isOpen
                    ? "border-[#0F766E] dark:border-emerald-400 ring-1 ring-[#0F766E]/20"
                    : ""
                }`}
              >
                <h3>
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? "" : faq.id)}
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${faq.id}`}
                    className="w-full touch-target p-5 sm:p-6 flex items-center justify-between gap-4 text-left hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <div className="flex items-start sm:items-center gap-3.5">
                      <span className="w-7 h-7 rounded-lg bg-[#0F766E]/10 dark:bg-emerald-500/20 text-[#0F766E] dark:text-emerald-300 font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5 sm:mt-0">
                        Q{idx + 1}
                      </span>
                      <div>
                        <span className="text-[11px] font-bold text-[#0F766E] dark:text-[#10B981] block mb-0.5">
                          [{faq.category}]
                        </span>
                        <span className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                          {faq.question}
                        </span>
                      </div>
                    </div>

                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                        isOpen
                          ? "bg-[#0F766E] text-white"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      <ChevronDown
                        className={`w-5 h-5 transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </div>
                  </button>
                </h3>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`faq-panel-${faq.id}`}
                      role="region"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22 }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-6 sm:px-6 pt-2 border-t border-black/[0.06] dark:border-white/[0.08] space-y-3">
                        <div className="p-3.5 rounded-xl bg-[#ECFDF5]/70 dark:bg-slate-800 border border-[#0F766E]/20 text-xs sm:text-sm font-bold text-[#0F766E] dark:text-emerald-300">
                          핵심 답변: {faq.shortHighlight}
                        </div>
                        <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed break-keep">
                          {faq.answer}
                        </p>
                        {faq.legalRef && (
                          <div className="pt-1 flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                            <Scale className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#10B981]" aria-hidden="true" />
                            <span>{faq.legalRef}</span>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

