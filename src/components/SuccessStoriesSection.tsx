"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Award,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  GraduationCap,
  Quote,
} from "lucide-react";
import { SUCCESS_STORIES, CERTIFICATES } from "@/data/certificates";

export default function SuccessStoriesSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  useEffect(() => {
    if (!isAutoPlaying) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SUCCESS_STORIES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [isAutoPlaying]);

  const activeStory = SUCCESS_STORIES[activeIndex];

  const handlePrev = () => {
    setActiveIndex(
      (prev) => (prev - 1 + SUCCESS_STORIES.length) % SUCCESS_STORIES.length
    );
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % SUCCESS_STORIES.length);
  };

  return (
    <section
      aria-labelledby="visual-stories-heading"
      className="py-12 sm:py-16 bg-gradient-to-b from-white via-[#ECFDF5]/35 to-[#FAFAFB] dark:from-slate-900 dark:via-slate-900/80 dark:to-[#0B0F19] border-b border-black/[0.05] dark:border-white/[0.06] overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Section Title */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0F766E] dark:text-[#10B981]">
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              VERIFIED GRADUATES & VISUAL CREDIBILITY
            </span>
            <h2
              id="visual-stories-heading"
              className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white"
            >
              품격 있는 실물 자격증 · 석박사 교수진 · 취업 성공 스토리
            </h2>
          </div>
          <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
            자격증 취득이 실제 취업·이직·승진으로 이어진 수료생들의 검증된 사례입니다
          </p>
        </div>

        {/* 1. Three Visual Photography Showcase Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Visual Card 1: Official Certificate & Smart ID Card */}
          <div className="bento-card-interactive overflow-hidden group flex flex-col">
            <div className="relative h-52 overflow-hidden bg-slate-900">
              <img
                src="/images/certificate-showcase.jpg"
                alt="금박 인장 상장형 자격증 및 QR 모바일 자격카드 실물 사진"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-[#0F766E] text-white text-[11px] font-extrabold shadow">
                실물 패키지 2종 동시 발송
              </span>
              <div className="absolute bottom-3 left-3 right-3 text-white">
                <p className="text-xs text-emerald-300 font-bold">
                  PQI 등록번호 & 금박 압인 마크
                </p>
                <h3 className="text-base font-extrabold">
                  상장형 자격증 + PVC 스마트 자격카드
                </h3>
              </div>
            </div>
            <div className="p-4 flex-1 flex flex-col justify-between bg-white dark:bg-slate-900">
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                위변조 방지 금박 인장이 찍힌 고급 케이스 상장형 자격증과 QR 검증이 가능한 PVC 정식 자격카드를 우편 발송합니다.
              </p>
              <div className="mt-3 pt-2.5 border-t border-black/[0.05] dark:border-white/[0.06] flex items-center justify-between text-[11px] font-bold text-[#0F766E] dark:text-[#10B981]">
                <span>우체국 등기 안심 배송</span>
                <span>디지털 오픈배지 무료 포함</span>
              </div>
            </div>
          </div>

          {/* Visual Card 2: PhD & Industry Lead Instructors */}
          <div className="bento-card-interactive overflow-hidden group flex flex-col">
            <div className="relative h-52 overflow-hidden bg-slate-900">
              <img
                src="/images/instructors-team.jpg"
                alt="카이스트·연세대·이화여대 출신 석박사 수석교수진"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-[#10B981] text-slate-950 text-[11px] font-extrabold shadow">
                석·박사 수석교수진 100% 직강
              </span>
              <div className="absolute bottom-3 left-3 right-3 text-white">
                <p className="text-xs text-emerald-300 font-bold">
                  KAIST · 서울대 · 연세대 · 이화여대 석·박사
                </p>
                <h3 className="text-base font-extrabold">
                  실무와 학계를 아우르는 검증된 교수진
                </h3>
              </div>
            </div>
            <div className="p-4 flex-1 flex flex-col justify-between bg-white dark:bg-slate-900">
              {/* Instructor Avatar Strip */}
              <div className="flex items-center justify-between">
                <div className="flex -space-x-2.5 overflow-hidden">
                  {CERTIFICATES.slice(0, 6).map((c) => (
                    <img
                      key={c.id}
                      src={c.instructor.photoUrl}
                      alt={c.instructor.name}
                      title={`${c.instructor.name} (${c.title})`}
                      className="inline-block h-9 w-9 rounded-full ring-2 ring-white dark:ring-slate-900 object-cover"
                    />
                  ))}
                </div>
                <span className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
                  전임·수석교수 7인
                </span>
              </div>
              <div className="mt-3 pt-2.5 border-t border-black/[0.05] dark:border-white/[0.06] flex items-center justify-between text-[11px] font-bold text-[#0F766E] dark:text-[#10B981]">
                <span className="inline-flex items-center gap-1">
                  <GraduationCap className="w-3.5 h-3.5" />
                  직접 집필 PDF 교안 무료 제공
                </span>
                <span>1:1 질의응답 지원</span>
              </div>
            </div>
          </div>

          {/* Visual Card 3: Graduate Career Success */}
          <div className="bento-card-interactive overflow-hidden group flex flex-col">
            <div className="relative h-52 overflow-hidden bg-slate-900">
              <img
                src="/images/graduate-success.jpg"
                alt="자격증 취득 후 취업에 성공한 수료생"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-emerald-500 text-slate-950 text-[11px] font-extrabold shadow">
                누적 48,200+ 수료생 배출
              </span>
              <div className="absolute bottom-3 left-3 right-3 text-white">
                <p className="text-xs text-emerald-300 font-bold">
                  기업 채용 · 병원 코디네이터 · 공공기관 강사
                </p>
                <h3 className="text-base font-extrabold">
                  이력서와 면접에서 즉시 통하는 실무 자격
                </h3>
              </div>
            </div>
            <div className="p-4 flex-1 flex flex-col justify-between bg-white dark:bg-slate-900">
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                링크드인·노션 포트폴리오에 원클릭 연동되는 디지털 배지와 PQI 정식 등록번호로 서류 전형 신뢰도를 높입니다.
              </p>
              <div className="mt-3 pt-2.5 border-t border-black/[0.05] dark:border-white/[0.06] flex items-center justify-between text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                <span>검정 합격률 94.2%</span>
                <span>수강 만족도 4.9 / 5.0</span>
              </div>
            </div>
          </div>
        </div>

        {/* 2. Animated Graduate Employment Success Story Spotlight + Continuous Marquee */}
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-black/[0.07] dark:border-white/10 shadow-bento p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div className="flex items-center gap-2.5">
              <span className="px-3 py-1 rounded-full bg-[#0F766E] text-white text-xs font-extrabold flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5" />
                수료생 취업·커리어 전환 성공 사례 LIVE
              </span>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                자동 슬라이드 애니메이션 진행 중 ({activeIndex + 1} / {SUCCESS_STORIES.length})
              </span>
            </div>

            {/* Playback & Navigation Controls */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsAutoPlaying(!isAutoPlaying)}
                aria-label={isAutoPlaying ? "애니메이션 일시정지" : "애니메이션 재생"}
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 text-xs font-bold inline-flex items-center gap-1"
              >
                {isAutoPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">일시정지</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">자동재생</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="이전 사례"
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="다음 사례"
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Featured Animated Transition Card */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeStory.id}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.35 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center p-5 rounded-2xl bg-gradient-to-br from-[#ECFDF5]/80 via-white to-[#F0FDF9]/70 dark:from-slate-800/90 dark:via-slate-900 dark:to-slate-800/70 border border-[#0F766E]/20"
            >
              {/* Graduate Photo & Badge */}
              <div className="lg:col-span-4 flex items-center gap-4">
                <div className="relative shrink-0">
                  <img
                    src={activeStory.photoUrl}
                    alt={activeStory.name}
                    className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover shadow-md border-2 border-white dark:border-slate-700"
                  />
                  <span className="absolute -bottom-2 -right-2 px-2 py-0.5 rounded-md bg-emerald-600 text-white text-[10px] font-extrabold shadow">
                    {activeStory.studyPeriod}
                  </span>
                </div>
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#0F766E]/10 dark:bg-emerald-500/20 text-[#0F766E] dark:text-emerald-300 text-[11px] font-extrabold">
                    {activeStory.companyTag}
                  </span>
                  <h3 className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">
                    {activeStory.name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {activeStory.ageGroup}
                  </p>
                  <div className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>PQI {activeStory.pqiNumber} 취득</span>
                  </div>
                </div>
              </div>

              {/* Career Transition Visual Flow & Quote */}
              <div className="lg:col-span-8 space-y-3">
                {/* Before -> After Pill Bar */}
                <div className="flex flex-wrap items-center gap-2 p-3 rounded-xl bg-white dark:bg-slate-950/80 border border-black/[0.06] dark:border-white/10">
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold">
                    취득 전: {activeStory.beforeRole}
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#0F766E] dark:text-[#10B981]" />
                  <span className="px-3 py-1 rounded-lg bg-[#0F766E] text-white text-xs font-extrabold shadow-sm">
                    취득 후: {activeStory.afterRole}
                  </span>
                  <span className="ml-auto text-xs font-extrabold text-[#059669] dark:text-emerald-300 flex items-center gap-1">
                    <Award className="w-3.5 h-3.5" />
                    {activeStory.highlightBadge}
                  </span>
                </div>

                {/* Graduate Quote */}
                <div className="flex items-start gap-2.5">
                  <Quote className="w-5 h-5 text-[#0F766E]/40 shrink-0 mt-0.5" />
                  <p className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 leading-relaxed">
                    {activeStory.quote}
                  </p>
                </div>

                <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                  취득 자격증:{" "}
                  <strong className="text-slate-800 dark:text-slate-200">
                    {activeStory.certificateTitle} (등록번호: {activeStory.pqiNumber})
                  </strong>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Interactive Avatar Selector Strip Below */}
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {SUCCESS_STORIES.map((story, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={story.id}
                  type="button"
                  onClick={() => {
                    setActiveIndex(idx);
                    setIsAutoPlaying(false);
                  }}
                  className={`p-2.5 rounded-xl border text-left transition-all flex items-center gap-2.5 ${
                    isSelected
                      ? "bg-[#0F766E] text-white border-[#0F766E] shadow-sm"
                      : "bg-slate-50 dark:bg-slate-800/50 border-black/[0.05] dark:border-white/[0.06] hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  <img
                    src={story.photoUrl}
                    alt={story.name}
                    className="w-9 h-9 rounded-full object-cover shrink-0 ring-2 ring-white/50"
                  />
                  <div className="min-w-0">
                    <p
                      className={`text-xs font-extrabold truncate ${
                        isSelected
                          ? "text-white"
                          : "text-slate-900 dark:text-white"
                      }`}
                    >
                      {story.name}
                    </p>
                    <p
                      className={`text-[10px] truncate ${
                        isSelected
                          ? "text-emerald-200"
                          : "text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      {story.companyTag}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

