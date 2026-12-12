"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck,
  Clock,
  BarChart3,
  ChevronDown,
  BookOpen,
  PlayCircle,
  CheckCircle2,
  Star,
  Receipt,
  RotateCcw,
  Award,
  Laptop,
  ClipboardCheck,
  FileCheck,
  MessageSquare,
  Headphones,
  Bell,
  ArrowRight,
  Sparkles,
  Edit3,
  PlusCircle,
} from "lucide-react";
import {
  CATEGORIES,
  CategoryType,
  CertificateCourse,
  NOTICE_ITEMS,
  NoticeItem,
  SERVICE_MENUS,
  ServicePageType,
} from "@/data/certificates";

interface CourseCatalogSectionProps {
  courses: CertificateCourse[];
  selectedCategory: CategoryType;
  onSelectCategory: (cat: CategoryType) => void;
  searchQuery: string;
  onResetFilters: () => void;
  onOpenCourseModal: (
    course: CertificateCourse,
    initialTab?: "overview" | "curriculum" | "instructor" | "qualification"
  ) => void;
  onOpenSampleLecture: (course: CertificateCourse) => void;
  onSelectCourseAndGoToPage: (
    course: CertificateCourse,
    page: ServicePageType
  ) => void;
  isAdmin?: boolean;
  onAdminEditCourse?: (course: CertificateCourse) => void;
  onAdminAddCourse?: () => void;
  notices?: NoticeItem[];
  onAdminManageNotices?: () => void;
}

export default function CourseCatalogSection({
  courses,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onResetFilters,
  onOpenCourseModal,
  onOpenSampleLecture,
  onSelectCourseAndGoToPage,
  isAdmin,
  onAdminEditCourse,
  onAdminAddCourse,
  notices = NOTICE_ITEMS,
  onAdminManageNotices,
}: CourseCatalogSectionProps) {
  const [selectedAgeFilter, setSelectedAgeFilter] = useState<string>("전체");
  const [expandedNoticeId, setExpandedNoticeId] = useState<string | null>(null);
  const [openCostIds, setOpenCostIds] = useState<Record<string, boolean>>({
    "senior-brain-training-1": true,
    "senior-healthy-walking-1": true,
  });

  const toggleCostAccordion = (id: string) => {
    setOpenCostIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const ageFilteredCourses = courses.filter((c) => {
    if (selectedAgeFilter === "전체") return true;
    return (
      c.ageRecommend === selectedAgeFilter || c.ageRecommend === "전 연령 추천"
    );
  });

  return (
    <section
      id="courses"
      aria-labelledby="catalog-heading"
      className="py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24 space-y-14"
    >
      <div>
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0F766E] dark:text-[#10B981]">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              CheumEdu OFFICIAL SCHOLARSHIP LINEUP
            </span>
            <h2
              id="catalog-heading"
              className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white"
            >
              주무부처별 · 연령별 100% 장학지원 자격증 전체 라인업
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              원하는 자격증을 클릭하거나 하단의 [수강신청 · 발급신청 · 나의강의실 · 시험응시 · 발급내역 · 합격후기 · 1:1문의 · 학습상담] 메뉴로 즉시 이동하세요.
            </p>
          </div>

          {/* Age Group Recommendation Filter + Admin Add Course Button */}
          <div className="flex flex-wrap items-center gap-2">
            {isAdmin && onAdminAddCourse && (
              <button
                type="button"
                onClick={onAdminAddCourse}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-sm"
              >
                <PlusCircle className="w-4 h-4" />
                <span>+ 새 자격증 과정 추가 (관리자)</span>
              </button>
            )}
            <div className="flex flex-wrap items-center gap-1.5 bg-white dark:bg-slate-900 p-1.5 rounded-xl border border-black/[0.06] dark:border-white/10">
            {["전체", "20~30대 추천", "40~50대 추천", "60대+ 추천"].map(
              (age) => (
                <button
                  key={age}
                  type="button"
                  onClick={() => setSelectedAgeFilter(age)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all ${
                    selectedAgeFilter === age
                      ? "bg-[#10B981] text-slate-950 shadow-sm"
                      : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  {age === "전체" ? "전 연령 전체" : age}
                </button>
              )
            )}
            </div>
          </div>
        </div>

        {/* Live Category Filter Bar with Animated Indicator */}
        <div className="mb-8 p-2 rounded-2xl bg-white dark:bg-slate-900 border border-black/[0.06] dark:border-white/[0.08] shadow-bento flex flex-wrap items-center justify-between gap-2">
          <div
            role="tablist"
            aria-label="과정 카테고리 선택"
            className="flex flex-wrap items-center gap-1.5"
          >
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  className={`relative touch-target px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
                    active
                      ? "text-white"
                      : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-slate-800/60"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="catalogCategoryIndicator"
                      className="absolute inset-0 rounded-xl bg-[#0F766E] shadow-sm shadow-[#0F766E]/25 -z-10"
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 32,
                      }}
                    />
                  )}
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>

          {(selectedCategory !== "전체" ||
            searchQuery.trim() !== "" ||
            selectedAgeFilter !== "전체") && (
            <button
              type="button"
              onClick={() => {
                onResetFilters();
                setSelectedAgeFilter("전체");
              }}
              className="touch-target inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-[#0F766E]"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>필터 초기화</span>
            </button>
          )}
        </div>

        {/* Empty State */}
        {ageFilteredCourses.length === 0 ? (
          <div className="bento-card p-12 text-center">
            <p className="text-lg font-bold text-slate-900 dark:text-white">
              검색 조건에 일치하는 자격증 과정이 없습니다.
            </p>
            <button
              type="button"
              onClick={() => {
                onResetFilters();
                setSelectedAgeFilter("전체");
              }}
              className="mt-4 touch-target inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F766E] text-white text-sm font-bold"
            >
              전체 자격증 과정 보기
            </button>
          </div>
        ) : (
          /* Visual Course Cards Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {ageFilteredCourses.map((course) => {
              const isCostOpen = !!openCostIds[course.id];

              return (
                <article
                  key={course.id}
                  className="bento-card-interactive overflow-hidden flex flex-col justify-between group"
                >
                  <div>
                    {/* Visual Photography Header with PQI, Ministry & Scholarship Overlay */}
                    <div
                      onClick={() => onOpenCourseModal(course, "overview")}
                      className="relative h-52 overflow-hidden bg-slate-900 cursor-pointer"
                    >
                      <img
                        src={course.thumbnailUrl}
                        alt={course.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent" />

                      {/* Top Badges on Image */}
                      <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-1.5">
                        <div className="flex items-center gap-1.5">
                          <span className="px-2.5 py-1 rounded-lg bg-[#0F766E] text-white text-[11px] font-extrabold shadow">
                            {course.subCategoryTag}
                          </span>
                          <span className="px-2.5 py-1 rounded-lg bg-slate-950/80 backdrop-blur-md text-emerald-300 border border-emerald-400/30 text-[11px] font-extrabold">
                            {course.ministryBadge}
                          </span>
                        </div>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600/95 text-white text-[11px] font-extrabold shadow">
                          <Sparkles className="w-3 h-3" />
                          {course.ageRecommend} · 100% 장학
                        </span>
                      </div>

                      {/* Bottom Instructor Portrait & Rating Overlay */}
                      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={course.instructor.photoUrl}
                            alt={course.instructor.name}
                            className="w-10 h-10 rounded-full object-cover ring-2 ring-white shadow-md"
                          />
                          <div className="text-white">
                            <span className="text-[11px] text-emerald-300 font-bold block leading-none">
                              {course.instructor.role}
                            </span>
                            <span className="text-xs sm:text-sm font-extrabold">
                              {course.instructor.name} 직강
                            </span>
                          </div>
                        </div>

                        <div className="px-2.5 py-1 rounded-lg bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm flex items-center gap-1 text-xs font-extrabold text-slate-900 dark:text-white">
                          <Star
                            className="w-3.5 h-3.5 text-amber-500 fill-amber-500"
                            aria-hidden="true"
                          />
                          <span>{course.rating.toFixed(2)}</span>
                          <span className="text-[11px] text-slate-500 font-semibold">
                            ({course.studentCount.toLocaleString()}명)
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="p-5 sm:p-6">
                      {/* PQI Registration & Tuition 0 Won Banner + Admin Quick Edit */}
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border border-emerald-500/20 text-xs font-extrabold">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          등록민간자격 (PQI {course.pqiNumber})
                        </span>
                        <div className="flex items-center gap-1.5 text-xs">
                          {isAdmin && onAdminEditCourse && (
                            <button
                              type="button"
                              onClick={() => onAdminEditCourse(course)}
                              className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-[#0F766E] text-white text-[11px] font-extrabold inline-flex items-center gap-1"
                            >
                              <Edit3 className="w-3 h-3" />
                              <span>과정 수정</span>
                            </button>
                          )}
                          <span className="line-through text-slate-400 font-semibold">
                            {course.fees.originalTuition.toLocaleString()}원
                          </span>
                          <span className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-600 dark:text-rose-400 font-black">
                            수강료 0원
                          </span>
                        </div>
                      </div>

                      {/* Course Title */}
                      <h3
                        onClick={() => onOpenCourseModal(course, "overview")}
                        className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight hover:text-[#0F766E] dark:hover:text-emerald-400 cursor-pointer transition-colors"
                      >
                        {course.title}
                      </h3>
                      <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                        {course.summary}
                      </p>

                      {/* Core Competency Pills */}
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {course.coreCompetencies.map((comp) => (
                          <span
                            key={comp}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border border-black/[0.05] dark:border-white/[0.06]"
                          >
                            <CheckCircle2
                              className="w-3 h-3 text-[#0F766E] dark:text-[#10B981]"
                              aria-hidden="true"
                            />
                            {comp}
                          </span>
                        ))}
                      </div>

                      {/* Explicit Cost Breakdown Accordion */}
                      <div className="mt-4 rounded-xl border border-[#0F766E]/20 dark:border-emerald-400/25 bg-[#ECFDF5]/40 dark:bg-slate-800/50 overflow-hidden">
                        <button
                          type="button"
                          onClick={() => toggleCostAccordion(course.id)}
                          aria-expanded={isCostOpen}
                          className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-[#0F766E]/[0.06] dark:hover:bg-slate-800 transition-colors"
                        >
                          <div className="flex items-center gap-1.5">
                            <Receipt
                              className="w-4 h-4 text-[#0F766E] dark:text-[#10B981]"
                              aria-hidden="true"
                            />
                            <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                              투명 비용 명세
                            </span>
                            <span className="text-xs font-bold text-[#0F766E] dark:text-emerald-300">
                              (수강료 0원 · 응시료 0원 · 발급선택시 80,000원)
                            </span>
                          </div>
                          <ChevronDown
                            className={`w-4 h-4 text-slate-600 dark:text-slate-300 transition-transform duration-200 ${
                              isCostOpen ? "rotate-180" : ""
                            }`}
                            aria-hidden="true"
                          />
                        </button>

                        <AnimatePresence initial={false}>
                          {isCostOpen && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden"
                            >
                              <div className="px-3.5 pb-3 pt-2 border-t border-[#0F766E]/15 dark:border-white/10 space-y-1 text-xs">
                                <div className="flex items-center justify-between">
                                  <span className="text-slate-600 dark:text-slate-300">
                                    • 강의 수강료 (정가 400,000원):
                                  </span>
                                  <span className="font-extrabold text-emerald-700 dark:text-emerald-400">
                                    0원 (100% 장학지원)
                                  </span>
                                </div>
                                <div className="flex items-center justify-between">
                                  <span className="text-slate-600 dark:text-slate-300">
                                    • 온라인 시험 응시료 (재시험 포함):
                                  </span>
                                  <span className="font-extrabold text-emerald-700 dark:text-emerald-400">
                                    0원 (전액 면제)
                                  </span>
                                </div>
                                <div className="flex items-center justify-between">
                                  <span className="text-slate-600 dark:text-slate-300">
                                    • 자격증 발급비 (상장형+카드형+오픈배지):
                                  </span>
                                  <span className="font-bold text-slate-900 dark:text-white">
                                    {course.fees.issuance.toLocaleString()}원
                                  </span>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                    </div>
                  </div>

                  {/* Bottom Primary Action Row */}
                  <div className="px-5 pb-5 sm:px-6 sm:pb-6 pt-1 grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => onOpenCourseModal(course, "overview")}
                      className="touch-target inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold text-white bg-[#0F766E] hover:bg-teal-800 shadow-sm shadow-[#0F766E]/20 transition-colors"
                    >
                      <BookOpen
                        className="w-4 h-4"
                        aria-hidden="true"
                      />
                      <span>수강·발급신청 및 상세메뉴</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenSampleLecture(course)}
                      className="touch-target inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-slate-800 dark:text-white bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 transition-colors"
                    >
                      <PlayCircle className="w-4 h-4 text-[#0F766E] dark:text-[#10B981]" aria-hidden="true" />
                      <span>무료 샘플 강의</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Notice Board & 4 Customer Center Quick Inquiry Cards (From korea-kca.com) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-6 border-t border-black/[0.06] dark:border-white/10">
        {/* Official Notices */}
        <div className="lg:col-span-7 bento-card p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-[#0F766E] dark:text-[#10B981]" />
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                채움자격개발원 공지사항 및 학사 안내
              </h3>
            </div>
            <div className="flex items-center gap-2">
              {isAdmin && onAdminManageNotices && (
                <button
                  type="button"
                  onClick={onAdminManageNotices}
                  className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-[#0F766E] text-white text-[11px] font-extrabold inline-flex items-center gap-1"
                >
                  <Edit3 className="w-3 h-3" />
                  <span>공지 관리</span>
                </button>
              )}
              <button
                type="button"
                onClick={() =>
                  onSelectCourseAndGoToPage(courses[0] || ageFilteredCourses[0], "inquiry")
                }
                className="text-xs font-extrabold text-[#0F766E] dark:text-emerald-400 hover:underline"
              >
                고객센터 전체보기 →
              </button>
            </div>
          </div>

          <div className="divide-y divide-black/[0.06] dark:divide-white/10">
            {notices.map((notice) => {
              const isExpanded = expandedNoticeId === notice.id;
              return (
                <div key={notice.id} className="py-3">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedNoticeId(isExpanded ? null : notice.id)
                    }
                    className="w-full text-left flex flex-col sm:flex-row sm:items-center justify-between gap-2 group"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-extrabold shrink-0 ${
                          notice.tag === "필독"
                            ? "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                            : notice.tag === "장학공지"
                            ? "bg-[#0F766E]/15 text-[#0F766E] dark:text-emerald-300"
                            : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                        }`}
                      >
                        {notice.tag}
                      </span>
                      <span className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 group-hover:text-[#0F766E] dark:group-hover:text-emerald-400 truncate">
                        {notice.title}
                      </span>
                    </div>
                    <span className="text-xs text-slate-400 font-mono shrink-0">
                      {notice.date}
                    </span>
                  </button>
                  {isExpanded && (
                    <div className="mt-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {notice.content}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* 4 Customer Support Quick Desks (수강관련문의 / 자격증배송문의 / 입금·결제문의 / 단체수강문의) */}
        <div className="lg:col-span-5 bento-card p-6 flex flex-col justify-between space-y-4">
          <div>
            <span className="text-xs font-extrabold text-[#0F766E] dark:text-emerald-400">
              CUSTOMER SERVICE DESK
            </span>
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">
              분야별 1:1 전담 문의 바로가기
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              클릭하시면 해당 문의 게시판 및 실시간 상담 페이지로 연결됩니다.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {[
              {
                title: "수강관련문의",
                desc: "장학신청 · 진도율 · 시험응시",
                page: "inquiry" as ServicePageType,
              },
              {
                title: "자격증배송문의",
                desc: "우체국 등기조회 · 주소변경",
                page: "history" as ServicePageType,
              },
              {
                title: "입금/결제문의",
                desc: "발급비 영수증 · 환불신청",
                page: "inquiry" as ServicePageType,
              },
              {
                title: "단체수강·학습상담",
                desc: "기관·기업 단체 및 진로설계",
                page: "counseling" as ServicePageType,
              },
            ].map((desk) => (
              <button
                key={desk.title}
                type="button"
                onClick={() =>
                  onSelectCourseAndGoToPage(
                    courses[0] || ageFilteredCourses[0],
                    desk.page
                  )
                }
                className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 hover:bg-[#0F766E] hover:text-white border border-black/5 text-left transition-all group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white group-hover:text-white">
                    {desk.title}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#0F766E] group-hover:text-white" />
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 group-hover:text-emerald-100 mt-1">
                  {desk.desc}
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

