"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  ShieldCheck,
  Clock,
  BookOpen,
  UserCheck,
  FileCheck2,
  CheckCircle2,
  PlayCircle,
  ExternalLink,
  Copy,
  Check,
  Award,
  AlertTriangle,
} from "lucide-react";
import {
  CertificateCourse,
  SERVICE_MENUS,
  ServicePageType,
} from "@/data/certificates";

interface CourseDetailModalProps {
  course: CertificateCourse | null;
  initialTab?: "overview" | "curriculum" | "instructor" | "qualification";
  onClose: () => void;
  onStartSampleLecture: (course: CertificateCourse) => void;
  onNavigateToServicePage: (
    course: CertificateCourse,
    page: ServicePageType
  ) => void;
}

export default function CourseDetailModal({
  course,
  initialTab = "overview",
  onClose,
  onStartSampleLecture,
  onNavigateToServicePage,
}: CourseDetailModalProps) {
  const [activeTab, setActiveTab] = useState<
    "overview" | "curriculum" | "instructor" | "qualification"
  >(initialTab);
  const [copiedPqi, setCopiedPqi] = useState(false);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab, course]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (course) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [course, onClose]);

  if (!course) return null;

  const tabs: {
    id: "overview" | "curriculum" | "instructor" | "qualification";
    label: string;
    icon: React.ElementType;
  }[] = [
    { id: "overview", label: "개요", icon: BookOpen },
    { id: "curriculum", label: "커리큘럼", icon: Clock },
    { id: "instructor", label: "교수진", icon: UserCheck },
    { id: "qualification", label: "자격정보", icon: FileCheck2 },
  ];

  const handleCopyPqi = () => {
    navigator.clipboard?.writeText(course.pqiNumber);
    setCopiedPqi(true);
    setTimeout(() => setCopiedPqi(false), 2000);
  };

  return (
    <AnimatePresence>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-course-title"
        className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto bg-slate-950/65 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-4xl max-h-[92vh] flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-black/[0.08] dark:border-white/10 shadow-2xl overflow-hidden"
        >
          {/* Modal Header with Course Photo + Certificate Photo + 8 Service Menus */}
          <div className="p-5 sm:p-6 bg-slate-900 text-white border-b border-white/10 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="flex items-center gap-2 shrink-0">
                  <img
                    src={course.thumbnailUrl}
                    alt={course.title}
                    className="w-20 h-20 rounded-xl object-cover border border-white/20 shadow"
                  />
                  <img
                    src="/images/certificate-showcase.jpg"
                    alt="자격증 실물"
                    className="w-20 h-20 rounded-xl object-cover border border-white/20 shadow"
                  />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                    <span className="px-2.5 py-0.5 rounded-md bg-[#0F766E] text-white text-xs font-extrabold">
                      {course.category}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-md bg-[#10B981]/20 text-emerald-300 text-xs font-bold">
                      {course.ministryBadge}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold">
                      <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                      등록민간자격 ({course.pqiNumber})
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyPqi}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[11px] font-semibold text-slate-200"
                    >
                      {copiedPqi ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-400" />
                          <span>복사됨</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>번호복사</span>
                        </>
                      )}
                    </button>
                  </div>
                  <h2
                    id="modal-course-title"
                    className="text-xl sm:text-2xl font-extrabold text-white tracking-tight"
                  >
                    {course.title}
                  </h2>
                  <p className="text-xs text-slate-300 mt-0.5">
                    지도교수: {course.instructor.name} · 총 {course.lectureCount}강 ({course.duration}) · 수강료 400,000원 → 100% 장학지원 0원
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="창 닫기"
                className="touch-target p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 8 Quick Menus Bar right inside the Certificate Modal! */}
            <div className="pt-2 border-t border-white/10">
              <span className="block text-[11px] font-extrabold text-emerald-300 mb-2">
                [{course.title}] 전용 페이지 바로가기 (클릭 시 해당 페이지로 이동):
              </span>
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
                {SERVICE_MENUS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      onNavigateToServicePage(course, m.id);
                    }}
                    className={`py-2 px-2 rounded-xl text-xs font-extrabold transition-all text-center ${
                      m.id === "enroll"
                        ? "bg-[#0F766E] hover:bg-teal-700 text-white shadow"
                        : m.id === "issuance"
                        ? "bg-[#10B981] hover:bg-emerald-400 text-slate-950 shadow"
                        : "bg-white/10 hover:bg-white/20 text-white border border-white/10"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 4 Modal Tabs (개요, 커리큘럼, 교수진, 자격정보) */}
          <div
            role="tablist"
            aria-label="과정 상세 정보 탭"
            className="px-5 sm:px-6 pt-3 bg-white dark:bg-slate-900 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center gap-2 overflow-x-auto"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={isSelected}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative touch-target inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-extrabold transition-colors whitespace-nowrap ${
                    isSelected
                      ? "text-[#0F766E] dark:text-[#10B981]"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                  }`}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                  <span>{tab.label}</span>
                  {isSelected && (
                    <motion.span
                      layoutId="courseModalTabIndicator"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#0F766E] dark:bg-[#10B981]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Modal Body Content */}
          <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1">
            {activeTab === "overview" && (
              <div className="space-y-5">
                <div>
                  <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#0F766E] dark:text-[#10B981]">
                    과정 핵심 요약
                  </h3>
                  <p className="mt-2 text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed break-keep">
                    {course.summary}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-black/[0.05] dark:border-white/[0.06]">
                    <h4 className="text-xs font-extrabold text-slate-900 dark:text-white mb-2.5">
                      핵심 습득 실무 역량
                    </h4>
                    <ul className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                      {course.coreCompetencies.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <CheckCircle2
                            className="w-4 h-4 text-[#0F766E] dark:text-[#10B981] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-black/[0.05] dark:border-white/[0.06]">
                    <h4 className="text-xs font-extrabold text-slate-900 dark:text-white mb-2.5">
                      권장 수강 대상
                    </h4>
                    <ul className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                      {course.recommendedFor.map((target) => (
                        <li key={target} className="flex items-start gap-2">
                          <Award
                            className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{target}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Transparent Fee Breakdown Summary Box */}
                <div className="p-4 rounded-xl bg-[#ECFDF5]/60 dark:bg-slate-800 border border-[#0F766E]/20">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-extrabold text-[#0F766E] dark:text-emerald-300">
                      자격기본법 표시의무 준수 · 100% 장학지원 비용 안내
                    </span>
                    <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                      추가 교재비·갱신비 0원
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900">
                      <span className="text-slate-500 block">강의 수강료</span>
                      <strong className="text-sm font-extrabold text-emerald-700 dark:text-emerald-400">
                        0원 (장학지원)
                      </strong>
                    </div>
                    <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900">
                      <span className="text-slate-500 block">검정 응시료</span>
                      <strong className="text-sm font-extrabold text-emerald-700 dark:text-emerald-400">
                        0원 (장학면제)
                      </strong>
                    </div>
                    <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900">
                      <span className="text-slate-500 block">자격증 발급비</span>
                      <strong className="text-sm font-extrabold text-slate-900 dark:text-white">
                        {course.fees.issuance.toLocaleString()}원
                      </strong>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#0F766E] text-white">
                      <span className="text-emerald-200 block">발급 선택 시 총비용</span>
                      <strong className="text-sm font-extrabold">
                        {course.fees.total.toLocaleString()}원
                      </strong>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "curriculum" && (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pb-1">
                  <span>총 {course.lectureCount}강 마이크로러닝 커리큘럼 (PDF 교안 무료 다운로드)</span>
                  <span>수료 기준: 진도율 80% 이상</span>
                </div>

                {course.curriculum.map((module) => (
                  <div
                    key={module.week}
                    className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-black/[0.06] dark:border-white/[0.08]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-lg bg-[#0F766E] text-white text-xs font-extrabold">
                          {module.week}
                        </span>
                        <h4 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                          {module.title}
                        </h4>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          {module.duration}
                        </span>
                        {module.hasFreeSample && (
                          <button
                            type="button"
                            onClick={() => onStartSampleLecture(course)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#10B981]/15 text-[#059669] dark:text-emerald-300 text-xs font-bold hover:bg-[#10B981]/25"
                          >
                            <PlayCircle className="w-3.5 h-3.5" />
                            <span>무료 샘플 보기</span>
                          </button>
                        )}
                      </div>
                    </div>

                    <ul className="mt-3 space-y-1.5 pl-2 border-l-2 border-[#0F766E]/30 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                      {module.topics.map((topic, i) => (
                        <li key={i} className="pl-2">
                          • {topic}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "instructor" && (
              <div className="space-y-4">
                <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-black/[0.06] dark:border-white/[0.08] flex flex-col sm:flex-row items-start gap-5">
                  <img
                    src={course.instructor.photoUrl}
                    alt={course.instructor.name}
                    className="w-24 h-24 rounded-2xl object-cover shrink-0 shadow-md ring-2 ring-[#0F766E]/20"
                  />
                  <div className="space-y-2">
                    <div>
                      <span className="text-xs font-bold text-[#0F766E] dark:text-[#10B981]">
                        {course.instructor.role}
                      </span>
                      <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                        {course.instructor.name}
                      </h3>
                      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {course.instructor.affiliation}
                      </p>
                    </div>

                    <blockquote className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-black/[0.05] dark:border-white/[0.06] text-xs sm:text-sm italic text-slate-700 dark:text-slate-200">
                      &ldquo;{course.instructor.message}&rdquo;
                    </blockquote>

                    <div className="pt-2">
                      <h4 className="text-xs font-extrabold text-slate-900 dark:text-white mb-1.5">
                        주요 학력 및 실무 약력
                      </h4>
                      <ul className="space-y-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                        {course.instructor.credentials.map((cred) => (
                          <li key={cred} className="flex items-center gap-2">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#10B981] shrink-0" />
                            <span>{cred}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "qualification" && (
              <div className="space-y-4">
                <div className="overflow-hidden rounded-xl border border-black/[0.08] dark:border-white/10">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <tbody className="divide-y divide-black/[0.06] dark:divide-white/[0.08]">
                      <tr>
                        <th className="w-1/3 bg-slate-50 dark:bg-slate-800/80 px-4 py-3 font-bold text-slate-700 dark:text-slate-200">
                          자격명 / 급수
                        </th>
                        <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">
                          {course.title}
                        </td>
                      </tr>
                      <tr>
                        <th className="bg-slate-50 dark:bg-slate-800/80 px-4 py-3 font-bold text-slate-700 dark:text-slate-200">
                          자격 종류 및 등록번호
                        </th>
                        <td className="px-4 py-3 font-bold text-[#0F766E] dark:text-[#10B981]">
                          등록민간자격 (한국직업능력연구원 {course.pqiNumber})
                        </td>
                      </tr>
                      <tr>
                        <th className="bg-slate-50 dark:bg-slate-800/80 px-4 py-3 font-bold text-slate-700 dark:text-slate-200">
                          자격 발급기관
                        </th>
                        <td className="px-4 py-3 text-slate-700 dark:text-slate-200">
                          (주)채움자격개발원 평생교육원 (대표전화: 1544-0000)
                        </td>
                      </tr>
                      <tr>
                        <th className="bg-slate-50 dark:bg-slate-800/80 px-4 py-3 font-bold text-slate-700 dark:text-slate-200">
                          검정 방법 및 합격 기준
                        </th>
                        <td className="px-4 py-3 text-slate-700 dark:text-slate-200">
                          {course.examInfo.method} / {course.examInfo.criteria}
                        </td>
                      </tr>
                      <tr>
                        <th className="bg-slate-50 dark:bg-slate-800/80 px-4 py-3 font-bold text-slate-700 dark:text-slate-200">
                          재응시 및 유효기간
                        </th>
                        <td className="px-4 py-3 text-slate-700 dark:text-slate-200">
                          {course.examInfo.retakePolicy} · {course.examInfo.validity}
                        </td>
                      </tr>
                      <tr>
                        <th className="bg-slate-50 dark:bg-slate-800/80 px-4 py-3 font-bold text-slate-700 dark:text-slate-200">
                          디지털 배지 규격
                        </th>
                        <td className="px-4 py-3 font-mono text-xs text-slate-700 dark:text-slate-200">
                          1EdTech Open Badges v3.0 (코드: {course.badgeCode})
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3">
                  <AlertTriangle
                    className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <p className="text-xs text-amber-950 dark:text-amber-200 leading-relaxed">
                    <strong>자격기본법 제33조에 따른 표시의무 고지:</strong> 본 자격은 국가공인 자격 또는 법정 면허가 아닌 한국직업능력연구원 정식 등록민간자격입니다. 민간자격 등록 및 공인 제도에 관한 상세 내용은 민간자격정보서비스(www.pqi.or.kr)에서 조회하실 수 있습니다.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Modal Footer */}
          <div className="p-4 sm:px-6 bg-slate-50 dark:bg-slate-950 border-t border-black/[0.06] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
            <a
              href="https://www.pqi.or.kr"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-[#0F766E] dark:hover:text-[#10B981]"
            >
              <span>한국직업능력연구원(pqi.or.kr)에서 등록번호 직접 대조하기</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>

            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigateToServicePage(course, "issuance");
                }}
                className="touch-target px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold text-[#0F766E] dark:text-emerald-300 bg-[#0F766E]/10 hover:bg-[#0F766E]/20"
              >
                자격증 발급신청
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigateToServicePage(course, "enroll");
                }}
                className="touch-target inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold bg-[#0F766E] hover:bg-teal-800 text-white shadow-sm"
              >
                <span>무료 장학 수강신청 바로가기 →</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

