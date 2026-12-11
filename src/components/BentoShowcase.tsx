"use client";

import React, { useState } from "react";
import {
  Trophy,
  ShieldCheck,
  Users,
  CheckCircle2,
  Star,
  Smartphone,
  QrCode,
  ExternalLink,
  Eye,
  Clock,
  Sparkles,
  Check,
} from "lucide-react";
import { CERTIFICATES, CertificateCourse } from "@/data/certificates";

interface BentoShowcaseProps {
  onSelectCourseForModal: (
    course: CertificateCourse,
    initialTab?: "overview" | "curriculum" | "instructor" | "qualification"
  ) => void;
  onOpenBadgeVerifierModal: () => void;
}

export default function BentoShowcase({
  onSelectCourseForModal,
  onOpenBadgeVerifierModal,
}: BentoShowcaseProps) {
  const top3Courses = CERTIFICATES.filter((c) => c.topRank).sort(
    (a, b) => (a.topRank || 99) - (b.topRank || 99)
  );
  const [selectedTopId, setSelectedTopId] = useState<string>(top3Courses[0].id);

  const activeTopCourse =
    top3Courses.find((c) => c.id === selectedTopId) || top3Courses[0];

  return (
    <section
      aria-labelledby="bento-showcase-heading"
      className="py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
    >
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0F766E] dark:text-[#10B981]">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            CURATED TRUST SHOWCASE
          </span>
          <h2
            id="bento-showcase-heading"
            className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white"
          >
            이달의 인기 과정 TOP 3 & 핵심 신뢰 지표
          </h2>
        </div>
        <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
          기준일: 2026년 한국직업능력연구원(PQI) 등록 및 학습자 실측 통계
        </p>
      </div>

      {/* Responsive 3-Column / 4-Card Bento Grid (16px gap, rounded-2xl) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Card 1 (Large 2x2): 이달의 공식 인증 실무 자격증 TOP 3 (With Course Photos & Instructor Portraits) */}
        <div className="lg:col-span-2 lg:row-span-2 bento-card-interactive p-6 flex flex-col justify-between relative overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-black/[0.06] dark:border-white/[0.08]">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-[#0F766E] text-white flex items-center justify-center shadow-sm shadow-[#0F766E]/25">
                <Trophy className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
                    이달의 공식 인증 실무 자격증 TOP 3
                  </h3>
                  <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
                    PQI 검증 완료
                  </span>
                </div>
              </div>
            </div>
            <span className="text-xs font-extrabold text-[#0F766E] dark:text-emerald-300 bg-[#ECFDF5] dark:bg-slate-800 px-3 py-1.5 rounded-lg">
              전 과정 수강료 0원 (장학지원)
            </span>
          </div>

          {/* Interactive TOP 3 Course List with Thumbnails & Instructor Portraits */}
          <div className="my-4 space-y-3">
            {top3Courses.map((course) => {
              const isSelected = course.id === activeTopCourse.id;
              return (
                <div
                  key={course.id}
                  onClick={() => setSelectedTopId(course.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedTopId(course.id);
                    }
                  }}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? "bg-[#0F766E]/[0.05] dark:bg-emerald-500/[0.09] border-[#0F766E] dark:border-emerald-400 shadow-sm"
                      : "bg-slate-50/70 dark:bg-slate-800/40 border-black/[0.05] dark:border-white/[0.06] hover:bg-slate-100/70 dark:hover:bg-slate-800/70"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
                    <div className="flex items-center gap-3.5">
                      {/* Course Thumbnail with Rank Badge */}
                      <div className="relative w-20 h-16 rounded-xl overflow-hidden shrink-0 bg-slate-900">
                        <img
                          src={course.thumbnailUrl}
                          alt={course.title}
                          className="w-full h-full object-cover"
                        />
                        <span
                          className={`absolute top-1 left-1 px-1.5 py-0.5 rounded text-[10px] font-extrabold text-white shadow ${
                            course.topRank === 1
                              ? "bg-[#0F766E]"
                              : course.topRank === 2
                              ? "bg-[#10B981]"
                              : "bg-slate-800"
                          }`}
                        >
                          TOP {course.topRank}
                        </span>
                      </div>

                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h4 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                            {course.title}
                          </h4>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-white dark:bg-slate-900 text-[#0F766E] dark:text-emerald-300 border border-[#0F766E]/20">
                            <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                            PQI {course.pqiNumber}
                          </span>
                        </div>

                        {/* Instructor Portrait Mini Row */}
                        <div className="mt-1.5 flex items-center gap-2">
                          <img
                            src={course.instructor.photoUrl}
                            alt={course.instructor.name}
                            className="w-5 h-5 rounded-full object-cover ring-1 ring-[#0F766E]/30"
                          />
                          <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                            {course.instructor.name}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            · {course.duration}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-black/[0.05] dark:border-white/[0.06]">
                      <div className="text-right">
                        <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          수료율
                        </span>
                        <span className="text-sm font-extrabold text-[#0F766E] dark:text-[#10B981]">
                          {course.completionRate}%
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectCourseForModal(course, "curriculum");
                        }}
                        className="touch-target inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-900 hover:bg-[#0F766E] hover:text-white text-slate-800 dark:text-slate-100 border border-black/[0.08] dark:border-white/15 shadow-sm transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>미리보기</span>
                      </button>
                    </div>
                  </div>

                  {/* Completion Progress Bar */}
                  <div className="mt-2.5 flex items-center gap-3">
                    <div className="flex-1 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#0F766E] to-[#10B981] rounded-full transition-all duration-500"
                        style={{ width: `${course.completionRate}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 shrink-0">
                      누적 {course.studentCount.toLocaleString()}명 수강
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Active Top Course Quick Summary Footer */}
          <div className="pt-3 border-t border-black/[0.06] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-300">
              <img
                src={activeTopCourse.instructor.photoUrl}
                alt={activeTopCourse.instructor.name}
                className="w-7 h-7 rounded-full object-cover ring-2 ring-[#0F766E]/30"
              />
              <span>
                <strong className="font-bold text-slate-900 dark:text-white">
                  {activeTopCourse.instructor.name}
                </strong>{" "}
                ({activeTopCourse.instructor.role}) 직강
              </span>
            </div>
            <button
              type="button"
              onClick={() => onSelectCourseForModal(activeTopCourse, "overview")}
              className="text-xs font-bold text-[#0F766E] dark:text-[#10B981] hover:underline inline-flex items-center gap-1"
            >
              <span>자격정보 및 총비용 명세 보기</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Card 2 (1x1 Metric): 수강생 신뢰 지표 */}
        <div className="bento-card-interactive p-6 flex flex-col justify-between bg-gradient-to-br from-white via-white to-[#ECFDF5]/60 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800/60">
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0F766E]/10 dark:bg-emerald-500/15 text-[#0F766E] dark:text-emerald-300 text-xs font-bold">
                <Users className="w-3.5 h-3.5" aria-hidden="true" />
                수강생 신뢰 지표
              </span>
              <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                실측 데이터 검증
              </span>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2.5">
              <div className="p-3 rounded-xl bg-white dark:bg-slate-950/80 border border-black/[0.05] dark:border-white/[0.06]">
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block">
                  누적 수강생
                </span>
                <p className="mt-1 text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  48,200<span className="text-[#0F766E] dark:text-[#10B981]">+</span>
                </p>
              </div>

              <div className="p-3 rounded-xl bg-white dark:bg-slate-950/80 border border-black/[0.05] dark:border-white/[0.06]">
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block">
                  검정 합격률
                </span>
                <p className="mt-1 text-xl sm:text-2xl font-extrabold text-[#0F766E] dark:text-[#10B981] tracking-tight">
                  94.2<span className="text-sm">%</span>
                </p>
              </div>

              <div className="p-3 rounded-xl bg-white dark:bg-slate-950/80 border border-black/[0.05] dark:border-white/[0.06]">
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block">
                  수강 평점
                </span>
                <p className="mt-1 text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-baseline gap-0.5">
                  4.9<span className="text-xs font-semibold text-slate-400">/5.0</span>
                </p>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-black/[0.05] dark:border-white/[0.06] flex items-center justify-between text-xs">
            <div className="flex items-center gap-1 text-amber-500">
              {[...Array(5)].map((_, idx) => (
                <Star key={idx} className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
              ))}
              <span className="ml-1 font-bold text-slate-700 dark:text-slate-200">
                실명 수료생 리뷰 12,480건
              </span>
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              환불 분쟁 0건
            </span>
          </div>
        </div>

        {/* Card 3 (1x1 Feature): 스마트 마이크로러닝 */}
        <div className="bento-card-interactive p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#10B981]/10 dark:bg-[#10B981]/20 text-[#059669] dark:text-emerald-300 text-xs font-bold">
                <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
                스마트 마이크로러닝
              </span>
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                iOS · Android · Web 호환
              </span>
            </div>

            <h3 className="mt-4 text-base sm:text-lg font-extrabold text-slate-900 dark:text-white break-keep leading-snug">
              하루 15분, 출퇴근길 모바일 시험 응시 및 즉시 결과 확인
            </h3>

            <div className="mt-4 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-black/[0.05] dark:border-white/[0.06] flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#0F766E] to-[#10B981] text-white flex flex-col items-center justify-center shrink-0 shadow-sm">
                <Clock className="w-4 h-4" aria-hidden="true" />
                <span className="text-[9px] font-extrabold mt-0.5">15 MIN</span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-100">
                  <span>모바일 클라우드 이어보기</span>
                  <span className="text-[#0F766E] dark:text-[#10B981]">100% 연동</span>
                </div>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  앱 설치 없이 웹에서 즉시 수강·검정 응시
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-black/[0.05] dark:border-white/[0.06] flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
              핵심 요약 PDF 교안 무료 제공
            </span>
            <span className="font-bold text-[#0F766E] dark:text-[#10B981]">배속·자막 지원</span>
          </div>
        </div>

        {/* Card 4 (2x1 Horizontal): 블록체인 기반 디지털 배지(Digital Open Badge) + 실물 자격증 이미지 */}
        <div className="lg:col-span-3 bento-card-interactive p-6 sm:p-7 bg-gradient-to-r from-slate-900 via-[#064E3B] to-slate-900 text-white relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-6 space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-emerald-300 text-xs font-bold">
                <QrCode className="w-3.5 h-3.5" aria-hidden="true" />
                <span>블록체인 기반 디지털 배지 (Digital Open Badge v3.0)</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white break-keep">
                실물 상장·스마트카드와 함께 링크드인(LinkedIn)에서 1초 만에 검증되는 디지털 인증서
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed break-keep">
                고유 암호화 해시(SHA-256)와 한국직업능력연구원(PQI) 등록 메타데이터가 내장되어 채용 담당자가 위변조 여부와 이수 역량을 즉시 검증할 수 있습니다.
              </p>
              <div className="pt-1 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onOpenBadgeVerifierModal}
                  className="touch-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#10B981] hover:bg-emerald-400 text-slate-950 font-extrabold text-xs sm:text-sm transition-colors shadow-sm"
                >
                  <QrCode className="w-4 h-4" aria-hidden="true" />
                  <span>디지털 배지 메타데이터 검증 미리보기</span>
                </button>
                <span className="text-xs text-slate-300 inline-flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                  LinkedIn · Notion · 사람인 포트폴리오 호환
                </span>
              </div>
            </div>

            {/* Certificate Image + Open Badge Metadata Visual */}
            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
              <div className="sm:col-span-5 h-44 rounded-2xl overflow-hidden border border-white/20 shadow-lg relative">
                <img
                  src="/images/certificate-showcase.jpg"
                  alt="상장형 자격증 및 스마트 자격카드"
                  className="w-full h-full object-cover"
                />
                <span className="absolute bottom-2 left-2 right-2 px-2 py-1 rounded bg-slate-950/80 backdrop-blur-sm text-[10px] font-bold text-white text-center">
                  실물 상장 + QR 자격카드
                </span>
              </div>

              <div className="sm:col-span-7 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 p-4 shadow-glass">
                <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-white/15">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#10B981] to-[#0F766E] flex items-center justify-center text-white font-extrabold text-[10px] leading-tight text-center shadow">
                      OPEN
                      <br />
                      BADGE
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-300 block">
                        W3C VERIFIABLE CREDENTIAL
                      </span>
                      <h4 className="text-xs sm:text-sm font-extrabold text-white line-clamp-1">
                        시니어 두뇌훈련 지도사 1급
                      </h4>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-emerald-400/20 text-emerald-300 border border-emerald-400/30 text-[10px] font-bold shrink-0">
                    VALID
                  </span>
                </div>

                <div className="mt-2.5 grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2 rounded-lg bg-slate-950/50 border border-white/10">
                    <span className="text-[10px] text-slate-400 block">PQI 등록번호</span>
                    <span className="font-mono font-bold text-emerald-300">제2026-002101호</span>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-950/50 border border-white/10">
                    <span className="text-[10px] text-slate-400 block">발급기관</span>
                    <span className="font-bold text-white truncate block">(주)채움자격개발원</span>
                  </div>
                </div>

                <div className="mt-2 px-2.5 py-1.5 rounded-lg bg-slate-950/70 border border-white/10 flex items-center justify-between text-[10px] font-mono text-slate-300">
                  <span className="truncate">verify://cheumedu.com/OB-2026</span>
                  <span className="text-emerald-400 font-sans font-bold shrink-0 ml-2">
                    SHA-256 일치
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

