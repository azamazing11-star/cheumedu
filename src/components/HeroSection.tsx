"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Search,
  ShieldCheck,
  X,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Users,
  BadgeCheck,
  BookOpen,
  Award,
  Laptop,
  ClipboardCheck,
  FileCheck,
  MessageSquare,
  Headphones,
  Flame,
} from "lucide-react";
import {
  CATEGORIES,
  CategoryType,
  CERTIFICATES,
  CertificateCourse,
  POPULAR_SEARCH_KEYWORDS,
  SERVICE_MENUS,
  ServicePageType,
} from "@/data/certificates";

interface HeroSectionProps {
  courses: CertificateCourse[];
  searchQuery: string;
  onSearchChange: (val: string) => void;
  selectedCategory: CategoryType;
  onSelectCategory: (cat: CategoryType) => void;
  totalMatchingCount: number;
  onScrollToCatalog: () => void;
  onSelectCourseAndGoToPage: (
    course: CertificateCourse,
    page: ServicePageType
  ) => void;
  onOpenCourseModal: (course: CertificateCourse) => void;
}

export default function HeroSection({
  courses,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onSelectCategory,
  totalMatchingCount,
  onScrollToCatalog,
  onSelectCourseAndGoToPage,
  onOpenCourseModal,
}: HeroSectionProps) {
  const [activeVisualTab, setActiveVisualTab] = useState<
    "certificate" | "graduate" | "instructors"
  >("certificate");

  const visualSlides = {
    certificate: {
      image: "/images/certificate-showcase.jpg",
      badge: "한국직업능력연구원(PQI) 정식 민간자격등록증 · 상장철 패키지",
      title: "한국직업능력연구원 정식 등록 민간자격증 & 상장철 패키지",
      subtitle:
        "민간자격 등록번호(제2021-002184호 등)가 정식 등재된 공신력 있는 자격증과 모바일 QR 자격카드를 발급합니다.",
    },
    graduate: {
      image: "/images/graduate-success.jpg",
      badge: "채움인지교육연구소 부설 · 시니어 인지·돌봄 전문강사 배출",
      title: "복지관·치매안심센터·지자체 돌봄 현장에 진출한 수료생들",
      subtitle:
        "시니어 두뇌훈련, 건강걷기, 웰빙웃음코칭, 드론인지, 병원동행·일상돌봄 매니저까지 실무에 강한 정식 등록 자격증.",
    },
    instructors: {
      image: "/images/instructors-team.jpg",
      badge: "채움인지교육연구소 석·박사 연구위원 및 수석교수진 직강",
      title: "인지교육 교보재 개발진과 석·박사 교수진 100% 직강",
      subtitle:
        "전 과목 장학지원(수강료 0원) 및 채움 표준 PDF 핵심 교안·현장 수업 계획안을 무료 제공합니다.",
    },
  };

  const currentSlide = visualSlides[activeVisualTab];

  // Live instant search preview matching dynamic courses (including admin-added courses!)
  const quickSearchMatches =
    searchQuery.trim().length > 0
      ? courses.filter(
          (c) =>
            c.title.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
            c.category
              .toLowerCase()
              .includes(searchQuery.trim().toLowerCase()) ||
            c.pqiNumber
              .toLowerCase()
              .includes(searchQuery.trim().toLowerCase()) ||
            c.subCategoryTag
              .toLowerCase()
              .includes(searchQuery.trim().toLowerCase())
        )
      : [];

  const getMenuIcon = (id: ServicePageType) => {
    switch (id) {
      case "enroll":
        return BookOpen;
      case "issuance":
        return Award;
      case "classroom":
        return Laptop;
      case "exam":
        return ClipboardCheck;
      case "history":
        return FileCheck;
      case "reviews":
        return CheckCircle2;
      case "inquiry":
        return MessageSquare;
      case "counseling":
        return Headphones;
      default:
        return BookOpen;
    }
  };

  return (
    <section
      aria-labelledby="hero-heading"
      className="relative overflow-hidden pt-6 pb-10 sm:pt-10 sm:pb-14 border-b border-black/[0.05] dark:border-white/[0.06]"
    >
      {/* Ambient background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -top-36 left-1/3 -translate-x-1/2 w-[960px] h-[480px] rounded-full bg-gradient-to-tr from-[#0F766E]/[0.08] via-[#10B981]/[0.07] to-transparent blur-3xl dark:from-[#0F766E]/20 dark:via-[#10B981]/15" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column: Headline, Search, Popular Keywords TOP 10, Category Filter */}
          <div className="lg:col-span-7 text-left">
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white dark:bg-slate-900 border border-[#0F766E]/20 dark:border-emerald-400/30 shadow-sm mb-4"
            >
              <Sparkles
                className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#10B981]"
                aria-hidden="true"
              />
              <span className="text-xs font-extrabold text-[#0F766E] dark:text-emerald-300 tracking-tight">
                채움인지교육연구소 부설 채움자격개발원 (CheumEdu) · 시니어 인지·돌봄·AI·숲체험
              </span>
            </motion.div>

            <motion.h1
              id="hero-heading"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.05 }}
              className="text-3xl sm:text-4xl xl:text-[42px] font-extrabold tracking-tight text-[#111827] dark:text-white leading-[1.24] break-keep"
            >
              배움으로 삶을 채우다,{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0F766E] to-[#10B981] dark:from-emerald-400 dark:to-teal-300">
                채움자격개발원 공식 자격증·특강
              </span>
              으로 전문가 데뷔.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="mt-3 text-sm sm:text-base font-medium text-[#4B5563] dark:text-slate-300 break-keep"
            >
              시니어 두뇌훈련·건강걷기·웃음코칭·드론인지·병원동행·일상돌봄 자격증부터 숲체험·AI·전자책 특강까지 한 곳에서
            </motion.p>

            {/* Interactive Search Bar & Instant Search Result Card with Photo + 8 Menus */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.15 }}
              className="mt-5 liquid-glass rounded-2xl p-3 sm:p-4"
            >
              <div className="relative flex items-center">
                <label htmlFor="course-search-input" className="sr-only">
                  자격증 과정명, PQI 등록번호 또는 직무 키워드 검색
                </label>
                <Search
                  className="w-5 h-5 text-[#0F766E] dark:text-[#10B981] absolute left-4 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="course-search-input"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      onScrollToCatalog();
                    }
                  }}
                  placeholder="자격증·특강 검색 (예: 두뇌훈련, 건강걷기, 웃음코칭, 병원동행, 일상돌봄, 드론, AI, 전자책, 숲체험...)"
                  className="w-full pl-11 pr-28 py-3 rounded-xl bg-white dark:bg-slate-950 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 text-sm font-medium border border-black/[0.08] dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-[#0F766E] transition-all"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange("")}
                    aria-label="검색어 지우기"
                    className="absolute right-24 p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={onScrollToCatalog}
                  className="absolute right-1.5 touch-target inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-[#0F766E] hover:bg-teal-800 text-white text-xs sm:text-sm font-bold transition-colors"
                >
                  <span>검색 ({totalMatchingCount})</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              {/* Instant Search Results Panel with Photo & 8 Menus! */}
              {quickSearchMatches.length > 0 && (
                <div className="mt-3 p-3 rounded-xl bg-white dark:bg-slate-900 border-2 border-[#0F766E] space-y-3 max-h-80 overflow-y-auto shadow-lg">
                  <div className="flex items-center justify-between text-xs font-extrabold text-[#0F766E] dark:text-emerald-400">
                    <span>
                      검색된 자격증 ({quickSearchMatches.length}건) — 원하는 메뉴를 클릭하면 해당 페이지로 즉시 이동합니다
                    </span>
                    <button
                      type="button"
                      onClick={() => onSearchChange("")}
                      className="text-slate-400 hover:text-slate-600"
                    >
                      닫기 ✕
                    </button>
                  </div>
                  {quickSearchMatches.map((matched) => (
                    <div
                      key={matched.id}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-black/5 space-y-2.5"
                    >
                      <div
                        onClick={() => onOpenCourseModal(matched)}
                        className="flex items-center gap-3 cursor-pointer"
                      >
                        <img
                          src={matched.thumbnailUrl}
                          alt={matched.title}
                          className="w-14 h-14 rounded-xl object-cover shrink-0 border border-black/10"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="px-2 py-0.5 rounded bg-[#0F766E] text-white text-[10px] font-extrabold">
                              {matched.category}
                            </span>
                            <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                              PQI {matched.pqiNumber}
                            </span>
                            <span className="text-[11px] font-extrabold text-amber-600">
                              수강료 0원 장학지원
                            </span>
                          </div>
                          <h4 className="text-sm font-extrabold text-slate-900 dark:text-white mt-0.5">
                            {matched.title}
                          </h4>
                        </div>
                      </div>

                      {/* 8 Menus directly inside the search result! */}
                      <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 pt-1">
                        {SERVICE_MENUS.map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() =>
                              onSelectCourseAndGoToPage(matched, m.id)
                            }
                            className="py-1.5 px-1.5 rounded-lg bg-white dark:bg-slate-900 hover:bg-[#0F766E] hover:text-white text-slate-800 dark:text-slate-200 border border-black/10 text-[11px] font-extrabold text-center transition-colors"
                          >
                            {m.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Real-Time Popular Search Keywords Ranking TOP 10 (From korea-kca.com) */}
              <div className="mt-3 pt-2.5 border-t border-black/[0.05] dark:border-white/[0.06]">
                <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-slate-500 dark:text-slate-400 mb-2">
                  <Flame className="w-3.5 h-3.5 text-rose-500" />
                  <span>실시간 인기 검색 자격증 TOP 10 (클릭 시 즉시 메뉴 오픈):</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {POPULAR_SEARCH_KEYWORDS.map((item) => (
                    <button
                      key={item.rank}
                      type="button"
                      onClick={() => {
                        const found = CERTIFICATES.find(
                          (c) => c.id === item.courseId
                        );
                        if (found) {
                          onOpenCourseModal(found);
                        } else {
                          onSearchChange(item.keyword);
                        }
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 hover:bg-[#0F766E] hover:text-white text-slate-700 dark:text-slate-200 border border-black/[0.06] dark:border-white/10 text-xs font-bold transition-colors shadow-sm"
                    >
                      <span className="text-[#0F766E] dark:text-emerald-400 font-black">
                        {item.rank}
                      </span>
                      <span>{item.keyword}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Instant Category Filters */}
              <div className="mt-3 pt-2.5 border-t border-black/[0.05] dark:border-white/[0.06] flex flex-wrap items-center gap-1.5">
                {CATEGORIES.map((cat) => {
                  const isActive = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        onSelectCategory(cat.id);
                        onScrollToCatalog();
                      }}
                      className={`relative px-3 py-1.5 rounded-xl text-xs font-bold transition-colors min-h-[34px] ${
                        isActive
                          ? "text-white"
                          : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800/60"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="heroCategoryIndicator"
                          className="absolute inset-0 rounded-xl bg-[#0F766E] shadow-sm shadow-[#0F766E]/30 -z-10"
                          transition={{
                            type: "spring",
                            stiffness: 380,
                            damping: 30,
                          }}
                        />
                      )}
                      <span>{cat.label}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </div>

          {/* Right Column: Interactive Visual Showcase Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <div className="relative rounded-3xl bg-white dark:bg-slate-900 border border-black/[0.08] dark:border-white/10 shadow-xl overflow-hidden p-3">
              {/* Visual Switcher Tabs */}
              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800 mb-3">
                <button
                  type="button"
                  onClick={() => setActiveVisualTab("certificate")}
                  className={`py-2 px-2 rounded-xl text-xs font-extrabold transition-all flex items-center justify-center gap-1 ${
                    activeVisualTab === "certificate"
                      ? "bg-white dark:bg-slate-900 text-[#0F766E] dark:text-emerald-300 shadow-sm"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                  }`}
                >
                  <BadgeCheck className="w-3.5 h-3.5" />
                  <span>실물 자격증</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveVisualTab("graduate")}
                  className={`py-2 px-2 rounded-xl text-xs font-extrabold transition-all flex items-center justify-center gap-1 ${
                    activeVisualTab === "graduate"
                      ? "bg-white dark:bg-slate-900 text-[#0F766E] dark:text-emerald-300 shadow-sm"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>취업 성공사례</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveVisualTab("instructors")}
                  className={`py-2 px-2 rounded-xl text-xs font-extrabold transition-all flex items-center justify-center gap-1 ${
                    activeVisualTab === "instructors"
                      ? "bg-white dark:bg-slate-900 text-[#0F766E] dark:text-emerald-300 shadow-sm"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>석·박사 교수진</span>
                </button>
              </div>

              {/* Main Studio Image with Floating Overlay */}
              <div className="relative h-[300px] sm:h-[340px] rounded-2xl overflow-hidden bg-slate-900">
                <motion.img
                  key={currentSlide.image}
                  initial={{ opacity: 0.4, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4 }}
                  src={currentSlide.image}
                  alt={currentSlide.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent" />

                <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950/75 backdrop-blur-md text-white border border-white/20 text-[11px] font-bold">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    {currentSlide.badge}
                  </span>
                </div>

                <div className="absolute bottom-3 left-3 right-3 p-4 rounded-xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-white/40 dark:border-white/10">
                  <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                    {currentSlide.title}
                  </h2>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                    {currentSlide.subtitle}
                  </p>
                </div>
              </div>

              {/* Thumbnail Strip Below */}
              <div className="mt-3 grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setActiveVisualTab("certificate")}
                  className={`group relative h-16 rounded-xl overflow-hidden border-2 transition-all ${
                    activeVisualTab === "certificate"
                      ? "border-[#0F766E] ring-2 ring-[#0F766E]/20"
                      : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                >
                  <img
                    src="/images/certificate-showcase.jpg"
                    alt="상장형 및 카드형 자격증"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute inset-0 bg-slate-950/40 flex items-end p-1.5 text-[10px] font-bold text-white">
                    상장+스마트카드
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveVisualTab("graduate")}
                  className={`group relative h-16 rounded-xl overflow-hidden border-2 transition-all ${
                    activeVisualTab === "graduate"
                      ? "border-[#0F766E] ring-2 ring-[#0F766E]/20"
                      : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                >
                  <img
                    src="/images/graduate-success.jpg"
                    alt="취업 성공 수료생"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute inset-0 bg-slate-950/40 flex items-end p-1.5 text-[10px] font-bold text-white">
                    취업 성공 수료생
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveVisualTab("instructors")}
                  className={`group relative h-16 rounded-xl overflow-hidden border-2 transition-all ${
                    activeVisualTab === "instructors"
                      ? "border-[#0F766E] ring-2 ring-[#0F766E]/20"
                      : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                >
                  <img
                    src="/images/instructors-team.jpg"
                    alt="석박사 수석교수진"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute inset-0 bg-slate-950/40 flex items-end p-1.5 text-[10px] font-bold text-white">
                    석·박사 교수진
                  </span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

