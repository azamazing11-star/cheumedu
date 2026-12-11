"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  BookOpen,
  Award,
  Laptop,
  ClipboardCheck,
  FileCheck,
  CheckCircle2,
  MessageSquare,
  Headphones,
  ArrowLeft,
  PlayCircle,
  Download,
  Clock,
  Star,
  Truck,
  Printer,
  Send,
  Sparkles,
  User,
  Phone,
  MapPin,
  CreditCard,
  AlertCircle,
  Volume2,
  BadgeCheck,
} from "lucide-react";
import {
  CERTIFICATES,
  CertificateCourse,
  SERVICE_MENUS,
  ServicePageType,
  SUCCESS_STORIES,
  SuccessStory,
} from "@/data/certificates";
import {
  UserSession,
  UploadedLectureVideo,
  UploadedCourseMaterial,
} from "./AuthAndAdminModal";
import {
  Upload,
  Link2,
  FileText,
  Trash2,
  Video,
} from "lucide-react";

interface ServicePagesViewProps {
  courses: CertificateCourse[];
  activePage: Exclude<ServicePageType, "home">;
  selectedCourse: CertificateCourse;
  onSelectCourse: (course: CertificateCourse) => void;
  onNavigatePage: (page: ServicePageType) => void;
  user: UserSession | null;
  uploadedVideos: UploadedLectureVideo[];
  onSaveVideo: (video: UploadedLectureVideo) => void;
  onDeleteVideo: (courseId: string, lectureNo: number) => void;
  uploadedMaterials: UploadedCourseMaterial[];
  onSaveMaterial: (material: UploadedCourseMaterial) => void;
  onDeleteMaterial: (id: string) => void;
}

export interface IssuanceRecord {
  id: string;
  courseTitle: string;
  pqiNumber: string;
  applicantName: string;
  engName: string;
  appliedDate: string;
  status: "금박압인 제작 및 우체국 등기 발송준비" | "자격심사 완료 · 발급 승인";
  trackingNumber: string;
  address: string;
  certificateNo: string;
}

export default function ServicePagesView({
  courses,
  activePage,
  selectedCourse,
  onSelectCourse,
  onNavigatePage,
  user,
  uploadedVideos,
  onSaveVideo,
  onDeleteVideo,
  uploadedMaterials,
  onSaveMaterial,
  onDeleteMaterial,
}: ServicePagesViewProps) {
  // Inline Admin Upload State inside Classroom
  const [inlineVideoType, setInlineVideoType] = useState<"url" | "file">("url");
  const [inlineVideoUrl, setInlineVideoUrl] = useState("");
  const [inlineVideoFile, setInlineVideoFile] = useState<File | null>(null);
  const [inlineLectureTitle, setInlineLectureTitle] = useState("");
  const [inlineMaterialTitle, setInlineMaterialTitle] = useState("");
  const [inlineMaterialFile, setInlineMaterialFile] = useState<File | null>(null);
  const [inlineAdminMsg, setInlineAdminMsg] = useState("");
  // 1. 수강신청 (Enroll) State
  const [enrolledCourseIds, setEnrolledCourseIds] = useState<string[]>([
    selectedCourse.id,
    "senior-brain-training-1",
    "hospital-escort-manager-1",
  ]);
  const [applicantName, setApplicantName] = useState(user?.name || "홍길동");
  const [applicantPhone, setApplicantPhone] = useState("010-2026-1544");
  const [enrollSuccess, setEnrollSuccess] = useState(false);

  // 2. 발급신청 (Issuance) State
  const [issueKorName, setIssueKorName] = useState(user?.name || "홍길동");
  const [issueEngName, setIssueEngName] = useState("HONG GIL DONG");
  const [issueBirth, setIssueBirth] = useState("1982.05.14");
  const [issueAddress, setIssueAddress] = useState(
    "서울특별시 서초구 서초대로 396 강남빌딩 8층"
  );
  const [issuePayment, setIssuePayment] = useState<
    "card" | "kakao" | "naver" | "bank"
  >("card");
  const [issuanceSuccess, setIssuanceSuccess] = useState(false);

  // 3. 나의 강의실 (Classroom) State
  const [currentLectureNo, setCurrentLectureNo] = useState(1);
  const [playbackSpeed, setPlaybackSpeed] = useState("1.25x");
  const [completedLectures, setCompletedLectures] = useState<number[]>([
    1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17,
  ]);

  // 4. 시험 응시 (Exam) State
  const [selectedAnswers, setSelectedAnswers] = useState<
    Record<number, number>
  >({
    1: 0,
    2: 1,
    3: 0,
    4: 1,
    5: 0,
  });
  const [examSubmitted, setExamSubmitted] = useState(false);

  // 5. 발급내역 (History) State
  const [issuanceHistory, setIssuanceHistory] = useState<IssuanceRecord[]>([
    {
      id: "ISS-2026-88412",
      courseTitle: selectedCourse.title,
      pqiNumber: selectedCourse.pqiNumber,
      applicantName: user?.name || "홍길동",
      engName: "HONG GIL DONG",
      appliedDate: "2026.11.25",
      status: "금박압인 제작 및 우체국 등기 발송준비",
      trackingNumber: "우체국 등기 6894-2026-44102",
      address: "서울특별시 서초구 서초대로 396 (강남빌딩)",
      certificateNo: "제CheumEdu-2026-09481호",
    },
    {
      id: "ISS-2026-87109",
      courseTitle: "시니어 두뇌훈련 지도사 1급",
      pqiNumber: "제2026-002101호",
      applicantName: user?.name || "홍길동",
      engName: "HONG GIL DONG",
      appliedDate: "2026.11.18",
      status: "자격심사 완료 · 발급 승인",
      trackingNumber: "우체국 등기 6894-2026-31098 (배송완료)",
      address: "서울특별시 서초구 서초대로 396 (강남빌딩)",
      certificateNo: "제CheumEdu-2026-08112호",
    },
  ]);
  const [showCertificatePreview, setShowCertificatePreview] = useState(false);

  // 6. 합격후기 (Reviews) State
  const [reviewsList, setReviewsList] =
    useState<SuccessStory[]>(SUCCESS_STORIES);
  const [newReviewQuote, setNewReviewQuote] = useState("");
  const [newReviewGoal, setNewReviewGoal] = useState(
    "자격증 취득 후 취업·실무 활용 성공"
  );
  const [reviewPosted, setReviewPosted] = useState(false);

  // 7. 1:1문의 (Inquiry) State
  const [inquiryCategory, setInquiryCategory] = useState<
    "수강관련문의" | "자격증배송문의" | "입금/결제문의" | "단체수강문의"
  >("수강관련문의");
  const [inquiryTitle, setInquiryTitle] = useState("");
  const [inquiryContent, setInquiryContent] = useState("");
  const [inquiries, setInquiries] = useState([
    {
      id: "INQ-102",
      category: "자격증배송문의",
      courseTitle: selectedCourse.title,
      title: "상장형 자격증과 PVC 카드형 자격증이 함께 동봉되어 오나요?",
      date: "2026.11.24",
      status: "답변완료",
      answer:
        "네, 채움자격개발원에서는 금박 압인이 찍힌 상장형 자격증(고급 네이비 하드케이스 포함)과 QR 진위확인이 가능한 PVC 카드형 자격증을 함께 우체국 안심등기로 발송해 드립니다.",
    },
    {
      id: "INQ-101",
      category: "수강관련문의",
      courseTitle: "시니어 두뇌훈련 지도사 1급",
      title: "모바일로 출퇴근길에 수강하고 시험도 스마트폰으로 볼 수 있나요?",
      date: "2026.11.20",
      status: "답변완료",
      answer:
        "네, PC와 스마트폰·태블릿 진도율이 100% 실시간 연동되며, 온라인 자격검정 시험 역시 스마트폰이나 PC에서 장소 제약 없이 응시하고 즉시 합격 점수를 확인하실 수 있습니다.",
    },
  ]);

  // 8. 학습상담 (Counseling) State
  const [counselAge, setCounselAge] = useState<
    "20~30대 추천" | "40~50대 추천" | "60대+ 추천"
  >("40~50대 추천");
  const [counselTime, setCounselTime] = useState("오전 10:00 ~ 12:00");
  const [counselTopic, setCounselTopic] = useState(
    "취업·재취업 유망 자격증 추천 및 장학수강 안내"
  );
  const [counselSubmitted, setCounselSubmitted] = useState(false);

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

  // Exam Score Calculation
  const questions = selectedCourse.sampleQuestions;
  const correctCount = questions.reduce((acc, q) => {
    return selectedAnswers[q.no] === q.correctIndex ? acc + 1 : acc;
  }, 0);
  const examScore = Math.round((correctCount / questions.length) * 100);

  return (
    <div className="min-h-screen pb-20 bg-[#FAFAFB] dark:bg-[#0B0F19]">
      {/* ================= TOP CERTIFICATE HERO BANNER & 8-MENU NAVIGATION HUB ================= */}
      <div className="bg-slate-900 text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {/* Top Breadcrumb & Course Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-white/10">
            <button
              type="button"
              onClick={() => onNavigatePage("home")}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs sm:text-sm font-extrabold text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4 text-[#10B981]" />
              <span>전체 자격증 홈으로 돌아가기</span>
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <label
                htmlFor="service-course-switcher"
                className="text-xs font-bold text-emerald-300"
              >
                현재 선택된 자격증 변경:
              </label>
              <select
                id="service-course-switcher"
                value={selectedCourse.id}
                onChange={(e) => {
                  const found = courses.find(
                    (c) => c.id === e.target.value
                  );
                  if (found) onSelectCourse(found);
                }}
                className="px-3.5 py-2 rounded-xl bg-slate-800 border border-emerald-400/30 text-white text-xs sm:text-sm font-extrabold focus:outline-none focus:ring-2 focus:ring-[#10B981]"
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    [{c.category}] {c.title} ({c.pqiNumber})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Selected Certificate Visual Header with Photos */}
          <div className="py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Course Photo + Real Certificate Photo Duo */}
            <div className="lg:col-span-5 grid grid-cols-2 gap-3">
              <div className="relative h-36 sm:h-40 rounded-2xl overflow-hidden border border-white/15 shadow-lg">
                <img
                  src={selectedCourse.thumbnailUrl}
                  alt={selectedCourse.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-transparent to-transparent" />
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-[#0F766E] text-[10px] font-extrabold">
                  {selectedCourse.subCategoryTag}
                </span>
                <span className="absolute bottom-2 left-2 right-2 text-[11px] font-extrabold text-white truncate">
                  {selectedCourse.title}
                </span>
              </div>

              <div className="relative h-36 sm:h-40 rounded-2xl overflow-hidden border border-white/15 shadow-lg">
                <img
                  src="/images/certificate-showcase.jpg"
                  alt="상장형 및 카드형 자격증 실물"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-transparent to-transparent" />
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-emerald-600 text-[10px] font-extrabold">
                  PQI 정식등록
                </span>
                <span className="absolute bottom-2 left-2 right-2 text-[11px] font-extrabold text-emerald-200 truncate">
                  상장형 + PVC 자격카드
                </span>
              </div>
            </div>

            {/* Selected Certificate Core Info & Instructor */}
            <div className="lg:col-span-7 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-[#10B981]/20 text-emerald-300 border border-[#10B981]/30 text-xs font-extrabold">
                  {selectedCourse.ministryBadge}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-extrabold flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  등록번호: {selectedCourse.pqiNumber}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 text-xs font-extrabold">
                  수강료 400,000원 → 100% 장학지원 0원
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                {selectedCourse.title}
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {selectedCourse.summary}
              </p>

              <div className="pt-1 flex flex-wrap items-center gap-4 text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <img
                    src={selectedCourse.instructor.photoUrl}
                    alt={selectedCourse.instructor.name}
                    className="w-7 h-7 rounded-full object-cover ring-2 ring-[#10B981]"
                  />
                  <span>
                    지도교수:{" "}
                    <strong className="text-white">
                      {selectedCourse.instructor.name}
                    </strong>{" "}
                    ({selectedCourse.instructor.role})
                  </span>
                </div>
                <span>• 교육기간: {selectedCourse.duration}</span>
                <span>• 평균 합격률: {selectedCourse.passingRate}%</span>
              </div>
            </div>
          </div>

          {/* 8 Dedicated Service Menus Tab Bar */}
          <div className="pt-2 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
            {SERVICE_MENUS.map((menu) => {
              const Icon = getMenuIcon(menu.id);
              const isActive = activePage === menu.id;
              return (
                <button
                  key={menu.id}
                  type="button"
                  onClick={() => onNavigatePage(menu.id)}
                  className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between ${
                    isActive
                      ? "bg-gradient-to-br from-[#0F766E] to-[#10B981] text-white border-sky-300 shadow-lg scale-[1.02]"
                      : "bg-slate-800/80 hover:bg-slate-800 text-slate-200 border-white/10"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <Icon
                      className={`w-4 h-4 ${
                        isActive ? "text-white" : "text-[#10B981]"
                      }`}
                    />
                    {menu.badge && (
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded font-black ${
                          isActive
                            ? "bg-white text-[#0F766E]"
                            : "bg-white/10 text-emerald-300"
                        }`}
                      >
                        {menu.badge}
                      </span>
                    )}
                  </div>
                  <div className="mt-2">
                    <div className="text-xs sm:text-sm font-extrabold">
                      {menu.label}
                    </div>
                    <div
                      className={`text-[10px] truncate ${
                        isActive ? "text-emerald-100" : "text-slate-400"
                      }`}
                    >
                      {menu.shortDesc}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ================= ACTIVE SERVICE PAGE CONTENT ================= */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* ----------------- PAGE 1: 수강신청 (ENROLL) ----------------- */}
        {activePage === "enroll" && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8"
          >
            <div className="lg:col-span-7 space-y-6">
              <div className="bento-card p-6 sm:p-7">
                <div className="flex items-center justify-between pb-4 border-b border-black/[0.06] dark:border-white/10">
                  <div>
                    <span className="text-xs font-extrabold text-[#0F766E] dark:text-emerald-400">
                      STEP 01 · 1인 최대 3과목 100% 교육비 장학지원
                    </span>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                      온라인 무료 장학 수강신청서
                    </h2>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-extrabold">
                    수강료·응시료 0원
                  </span>
                </div>

                <div className="mt-5 space-y-4">
                  <div>
                    <label className="block text-xs font-extrabold text-slate-700 dark:text-slate-300 mb-2">
                      장학 수강할 자격증 과정 선택 (현재 선택 과정 자동 포함 · 최대 3과목 선택 가능)
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-64 overflow-y-auto p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-black/5">
                      {CERTIFICATES.map((c) => {
                        const checked = enrolledCourseIds.includes(c.id);
                        return (
                          <label
                            key={c.id}
                            className={`p-2.5 rounded-xl border text-xs flex items-center gap-2.5 cursor-pointer transition-colors ${
                              checked
                                ? "bg-[#0F766E]/10 border-[#0F766E] dark:bg-emerald-500/20 dark:border-emerald-400 font-extrabold text-[#0F766E] dark:text-white"
                                : "bg-white dark:bg-slate-900 border-black/5 text-slate-700 dark:text-slate-300"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => {
                                if (checked) {
                                  setEnrolledCourseIds((prev) =>
                                    prev.filter((id) => id !== c.id)
                                  );
                                } else if (enrolledCourseIds.length < 3) {
                                  setEnrolledCourseIds((prev) => [...prev, c.id]);
                                }
                              }}
                              className="accent-[#0F766E]"
                            />
                            <img
                              src={c.thumbnailUrl}
                              alt={c.title}
                              className="w-8 h-8 rounded-lg object-cover shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="truncate">{c.title}</div>
                              <div className="text-[10px] text-emerald-600 dark:text-emerald-400">
                                400,000원 → 0원
                              </div>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        수강생 성명
                      </label>
                      <input
                        type="text"
                        value={applicantName}
                        onChange={(e) => setApplicantName(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 dark:border-white/10 text-sm font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        휴대폰 번호 (수강승인·시험안내 알림톡)
                      </label>
                      <input
                        type="tel"
                        value={applicantPhone}
                        onChange={(e) => setApplicantPhone(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 dark:border-white/10 text-sm font-bold"
                      />
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-[#ECFDF5]/60 dark:bg-slate-800 border border-[#0F766E]/20 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600 dark:text-slate-300">
                        선택 과목 수강료 ({enrolledCourseIds.length}과목 × 400,000원)
                      </span>
                      <span className="line-through text-slate-400 font-bold">
                        {(enrolledCourseIds.length * 400000).toLocaleString()}원
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600 dark:text-slate-300">
                        채움자격개발원 국민장학지원 할인
                      </span>
                      <span className="text-emerald-700 dark:text-emerald-400 font-extrabold">
                        -{(enrolledCourseIds.length * 400000).toLocaleString()}원 (100% 면제)
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600 dark:text-slate-300">
                        강의 교안(PDF) 및 기출예상문제집
                      </span>
                      <span className="text-emerald-700 dark:text-emerald-400 font-extrabold">
                        무료 다운로드 제공
                      </span>
                    </div>
                    <div className="pt-2 border-t border-[#0F766E]/20 flex items-center justify-between text-sm">
                      <span className="font-extrabold text-slate-900 dark:text-white">
                        수강신청 결제 금액
                      </span>
                      <span className="text-lg font-black text-[#0F766E] dark:text-[#10B981]">
                        0원 (즉시 강의실 오픈)
                      </span>
                    </div>
                  </div>

                  {enrollSuccess ? (
                    <div className="p-5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-center space-y-3">
                      <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                      <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                        [{selectedCourse.title}] 외 장학 수강신청이 완료되었습니다!
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        지금 바로 [나의 강의실]에서 1강부터 강의를 수강하고 교안을 다운로드하실 수 있습니다.
                      </p>
                      <div className="flex flex-wrap justify-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => onNavigatePage("classroom")}
                          className="px-5 py-2.5 rounded-xl bg-[#0F766E] text-white text-xs sm:text-sm font-extrabold"
                        >
                          나의 강의실 바로 입장하기 →
                        </button>
                        <button
                          type="button"
                          onClick={() => onNavigatePage("exam")}
                          className="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 text-slate-800 dark:text-white border border-black/10 text-xs sm:text-sm font-bold"
                        >
                          온라인 시험장 미리보기
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setEnrollSuccess(true)}
                      className="w-full touch-target py-4 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white text-base font-extrabold shadow-lg shadow-[#0F766E]/25 transition-all"
                    >
                      100% 장학지원 무료 수강신청 완료하기 (0원)
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Right Sidebar: Selected Course Curriculum & Instructor Summary */}
            <div className="lg:col-span-5 space-y-5">
              <div className="bento-card p-6 space-y-4">
                <div className="flex items-center gap-3.5">
                  <img
                    src={selectedCourse.instructor.photoUrl}
                    alt={selectedCourse.instructor.name}
                    className="w-16 h-16 rounded-2xl object-cover ring-2 ring-[#0F766E]/30"
                  />
                  <div>
                    <span className="text-xs font-bold text-[#0F766E] dark:text-emerald-400">
                      {selectedCourse.instructor.role}
                    </span>
                    <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                      {selectedCourse.instructor.name} 직강
                    </h3>
                    <p className="text-xs text-slate-500">
                      {selectedCourse.instructor.affiliation}
                    </p>
                  </div>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 italic bg-slate-50 dark:bg-slate-800 p-3 rounded-xl">
                  &ldquo;{selectedCourse.instructor.message}&rdquo;
                </p>
                <div className="space-y-2">
                  <h4 className="text-xs font-extrabold text-slate-900 dark:text-white">
                    주차별 핵심 커리큘럼 ({selectedCourse.duration})
                  </h4>
                  {selectedCourse.curriculum.map((item) => (
                    <div
                      key={item.week}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-black/5 text-xs"
                    >
                      <div className="flex items-center justify-between font-extrabold text-slate-900 dark:text-white">
                        <span>
                          [{item.week}] {item.title}
                        </span>
                        <span className="text-[11px] text-[#0F766E] dark:text-emerald-400">
                          {item.duration}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* ----------------- PAGE 2: 발급신청 (ISSUANCE) ----------------- */}
        {activePage === "issuance" && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8"
          >
            {/* Left: Visual Certificate Live Preview */}
            <div className="lg:col-span-5 space-y-5">
              <div className="bento-card overflow-hidden">
                <div className="relative h-56 bg-slate-900">
                  <img
                    src="/images/certificate-showcase.jpg"
                    alt="상장형 자격증 및 카드형 자격증 실물"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 text-white">
                    <span className="px-2 py-0.5 rounded bg-[#0F766E] text-[10px] font-extrabold">
                      실물 2종 + 디지털 오픈배지 동시 발급
                    </span>
                    <h3 className="text-base font-extrabold mt-1">
                      금박 압인 상장형 자격증 + PVC 스마트 자격카드
                    </h3>
                  </div>
                </div>

                {/* Live Certificate Preview Card */}
                <div className="p-5 bg-gradient-to-b from-amber-50/70 to-white dark:from-slate-800 dark:to-slate-900 border-t-4 border-amber-500 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold text-amber-800 dark:text-amber-300">
                      실시간 자격증 인쇄 정보 미리보기
                    </span>
                    <span className="font-mono text-[11px] font-bold text-slate-500">
                      PQI {selectedCourse.pqiNumber}
                    </span>
                  </div>

                  <div className="p-4 rounded-xl bg-white dark:bg-slate-950 border-2 border-amber-500/40 shadow-sm text-center space-y-2">
                    <div className="text-xs font-bold text-slate-400">
                      제 CheumEdu-2026-09481 호
                    </div>
                    <div className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
                      자 격 증 ({selectedCourse.title})
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300 space-y-0.5 pt-1">
                      <div>
                        성 명: <strong className="text-slate-900 dark:text-white">{issueKorName}</strong> ({issueEngName})
                      </div>
                      <div>생년월일: {issueBirth}</div>
                    </div>
                    <p className="text-[11px] text-slate-500 pt-1 leading-relaxed">
                      위 사람은 채움자격개발원 소정의 교육과정을 이수하고 자격기본법에 의거한 자격검정에 합격하였으므로 이 증서를 수여합니다.
                    </p>
                    <div className="pt-2 text-xs font-extrabold text-[#0F766E] dark:text-emerald-400">
                      채움자격개발원장 [금박직인]
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Issuance Application Form */}
            <div className="lg:col-span-7">
              <div className="bento-card p-6 sm:p-7 space-y-5">
                <div className="flex items-center justify-between pb-4 border-b border-black/[0.06] dark:border-white/10">
                  <div>
                    <span className="text-xs font-extrabold text-[#0F766E] dark:text-emerald-400">
                      한국직업능력연구원 정식 등록번호 ({selectedCourse.pqiNumber}) 각인
                    </span>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                      [{selectedCourse.title}] 자격증 발급신청
                    </h2>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-extrabold">
                    우체국 등기 무료배송
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      한글 성명
                    </label>
                    <input
                      type="text"
                      value={issueKorName}
                      onChange={(e) => setIssueKorName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 dark:border-white/10 text-sm font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      영문 성명 (카드·영문증서 표기)
                    </label>
                    <input
                      type="text"
                      value={issueEngName}
                      onChange={(e) => setIssueEngName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 dark:border-white/10 text-sm font-bold uppercase"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      생년월일
                    </label>
                    <input
                      type="text"
                      value={issueBirth}
                      onChange={(e) => setIssueBirth(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 dark:border-white/10 text-sm font-bold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    실물 자격증 수령 도로명 주소 (우체국 안심등기 발송)
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      value={issueAddress}
                      onChange={(e) => setIssueAddress(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 dark:border-white/10 text-sm font-medium"
                    />
                  </div>
                </div>

                {/* Package & Transparent Fee Breakdown */}
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-black/5 space-y-2 text-xs">
                  <div className="font-extrabold text-slate-900 dark:text-white">
                    발급 패키지 구성 내역 (추가 갱신비·보수교육비 0원)
                  </div>
                  <ul className="space-y-1 text-slate-600 dark:text-slate-300">
                    <li>✓ 금박 인장 정식 상장형 자격증 + 고급 네이비 가죽질감 케이스</li>
                    <li>✓ QR 진위확인 PVC 스마트 자격카드 (증명사진 인쇄)</li>
                    <li>✓ 기관·기업 제출용 온라인 자격취득확인서 즉시 발급</li>
                    <li>✓ LinkedIn·이력서 연동용 W3C Open Badge 디지털 인증서</li>
                  </ul>
                  <div className="pt-2 border-t border-black/5 flex items-center justify-between text-sm font-extrabold">
                    <span>총 발급 비용 (수강료·응시료 장학 면제)</span>
                    <span className="text-lg text-[#0F766E] dark:text-[#10B981]">
                      {selectedCourse.fees.total.toLocaleString()}원
                    </span>
                  </div>
                </div>

                {/* Payment Method Selector */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                    결제 수단 선택
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-extrabold">
                    {[
                      { id: "card", label: "신용/체크카드" },
                      { id: "kakao", label: "카카오페이" },
                      { id: "naver", label: "네이버페이" },
                      { id: "bank", label: "무통장/가상계좌" },
                    ].map((pm) => (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() =>
                          setIssuePayment(
                            pm.id as "card" | "kakao" | "naver" | "bank"
                          )
                        }
                        className={`py-2.5 px-3 rounded-xl border transition-all ${
                          issuePayment === pm.id
                            ? "bg-[#0F766E] text-white border-[#0F766E]"
                            : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-black/10"
                        }`}
                      >
                        {pm.label}
                      </button>
                    ))}
                  </div>
                </div>

                {issuanceSuccess ? (
                  <div className="p-5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-center space-y-3">
                    <BadgeCheck className="w-10 h-10 text-emerald-600 mx-auto" />
                    <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                      [{selectedCourse.title}] 자격증 발급 신청이 접수되었습니다!
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      [발급내역] 페이지에서 등기 송장번호 조회 및 온라인 자격취득확인서 즉시 출력이 가능합니다.
                    </p>
                    <button
                      type="button"
                      onClick={() => onNavigatePage("history")}
                      className="px-5 py-2.5 rounded-xl bg-[#0F766E] text-white text-xs sm:text-sm font-extrabold"
                    >
                      발급내역 및 온라인 증명서 확인하기 →
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      const newRec: IssuanceRecord = {
                        id: `ISS-2026-${Math.floor(10000 + Math.random() * 89999)}`,
                        courseTitle: selectedCourse.title,
                        pqiNumber: selectedCourse.pqiNumber,
                        applicantName: issueKorName,
                        engName: issueEngName,
                        appliedDate: "2026.11.26 (방금 전)",
                        status: "금박압인 제작 및 우체국 등기 발송준비",
                        trackingNumber: "우체국 등기 6894-2026-99201",
                        address: issueAddress,
                        certificateNo: `제CheumEdu-2026-${Math.floor(
                          10000 + Math.random() * 89999
                        )}호`,
                      };
                      setIssuanceHistory((prev) => [newRec, ...prev]);
                      setIssuanceSuccess(true);
                    }}
                    className="w-full touch-target py-4 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white text-base font-extrabold shadow-lg shadow-[#0F766E]/25 flex items-center justify-center gap-2"
                  >
                    <CreditCard className="w-5 h-5" />
                    <span>
                      [{selectedCourse.title}] 자격증 정식 발급신청 완료하기
                    </span>
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* ----------------- PAGE 3: 나의 강의실 (CLASSROOM) ----------------- */}
        {activePage === "classroom" && (() => {
          const activeUploadedVideo = uploadedVideos.find(
            (v) =>
              v.courseId === selectedCourse.id &&
              v.lectureNo === currentLectureNo
          );
          const courseMaterials = uploadedMaterials.filter(
            (m) => m.courseId === selectedCourse.id
          );

          const getYoutubeEmbedUrl = (url: string): string | null => {
            try {
              if (url.includes("youtube.com/embed/")) return url;
              const match = url.match(
                /(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/
              );
              return match ? `https://www.youtube.com/embed/${match[1]}` : null;
            } catch {
              return null;
            }
          };

          const ytEmbed = activeUploadedVideo
            ? getYoutubeEmbedUrl(activeUploadedVideo.videoUrl)
            : null;

          return (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8"
          >
            {/* Left: HD Video Player & Progress & Admin Inline Uploader */}
            <div className="lg:col-span-8 space-y-5">
              <div className="bento-card overflow-hidden">
                {/* Video Screen */}
                <div className="bg-slate-950 text-white p-5 sm:p-7 relative">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <span className="px-3 py-1 rounded-full bg-[#0F766E] text-xs font-extrabold">
                      나의 강의실 · 제{currentLectureNo}강 학습 중
                    </span>
                    <span className="text-xs text-emerald-300 font-bold">
                      지도교수: {selectedCourse.instructor.name} ·{" "}
                      {activeUploadedVideo
                        ? activeUploadedVideo.sourceType === "file"
                          ? `업로드 영상 (${activeUploadedVideo.fileName})`
                          : "외부 링크 연동 영상"
                        : "1080p FHD 기본 강의"}
                    </span>
                  </div>

                  {/* Render Real Uploaded Video or YouTube Embed if Present */}
                  {activeUploadedVideo ? (
                    <div className="space-y-3">
                      <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black border border-white/15">
                        {ytEmbed ? (
                          <iframe
                            src={ytEmbed}
                            title={activeUploadedVideo.title}
                            className="w-full h-full"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          />
                        ) : (
                          <video
                            key={activeUploadedVideo.videoUrl}
                            src={activeUploadedVideo.videoUrl}
                            controls
                            className="w-full h-full object-contain"
                          />
                        )}
                      </div>
                      <div className="flex items-center justify-between text-xs pt-1">
                        <span className="font-extrabold text-white">
                          {activeUploadedVideo.title}
                        </span>
                        <span className="text-emerald-400 font-bold">
                          업로드 시각: {activeUploadedVideo.updatedAt}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div className="py-8 text-center space-y-3">
                        <PlayCircle className="w-14 h-14 text-[#10B981] mx-auto animate-pulse" />
                        <h2 className="text-xl sm:text-2xl font-extrabold">
                          [{selectedCourse.title}] 제{currentLectureNo}강 실무 핵심 강의
                        </h2>
                        <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto">
                          {
                            selectedCourse.curriculum[
                              Math.min(
                                Math.floor((currentLectureNo - 1) / 5),
                                selectedCourse.curriculum.length - 1
                              )
                            ]?.title
                          }
                        </p>
                      </div>

                      {/* Player Controls */}
                      <div className="mt-4 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-2">
                          <Volume2 className="w-4 h-4 text-[#10B981]" />
                          <span>12:40 / 25:00 (자동 출석인정 완료)</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {["1.0x", "1.25x", "1.5x", "2.0x"].map((spd) => (
                            <button
                              key={spd}
                              type="button"
                              onClick={() => setPlaybackSpeed(spd)}
                              className={`px-2.5 py-1 rounded font-bold ${
                                playbackSpeed === spd
                                  ? "bg-[#10B981] text-slate-950"
                                  : "bg-white/10 text-slate-300"
                              }`}
                            >
                              {spd}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Progress Bar & Exam Eligibility Notice */}
                <div className="p-5 sm:p-6 bg-white dark:bg-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex-1 space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-extrabold">
                      <span className="text-slate-800 dark:text-white">
                        현재 나의 수강 진도율 ({completedLectures.length} / 20강 완료)
                      </span>
                      <span className="text-[#0F766E] dark:text-[#10B981] text-sm">
                        {Math.round((completedLectures.length / 20) * 100)}% 달성 (시험 응시 가능!)
                      </span>
                    </div>
                    <div className="h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#0F766E] to-[#10B981] rounded-full transition-all"
                        style={{
                          width: `${Math.round(
                            (completedLectures.length / 20) * 100
                          )}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onNavigatePage("exam")}
                      className="touch-target px-4 py-2.5 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white text-xs sm:text-sm font-extrabold shadow-sm"
                    >
                      온라인 자격시험 응시하기 →
                    </button>
                  </div>
                </div>
              </div>

              {/* ADMIN ONLY: Direct Inline Lecture Video (File/Link) & Material Upload Box */}
              {user?.isAdmin && (
                <div className="bento-card p-6 border-2 border-emerald-500/40 bg-emerald-500/[0.03] space-y-5">
                  <div className="flex items-center justify-between pb-3 border-b border-black/5 dark:border-white/10">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-extrabold flex items-center gap-1">
                        <Video className="w-3.5 h-3.5" />
                        최고관리자 전용
                      </span>
                      <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                        [{selectedCourse.title}] 제{currentLectureNo}강 영상 및 강의자료 직접 업로드
                      </h3>
                    </div>
                    {activeUploadedVideo && (
                      <button
                        type="button"
                        onClick={() =>
                          onDeleteVideo(selectedCourse.id, currentLectureNo)
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500/10 text-rose-600 text-xs font-extrabold"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>현재 차시 영상 초기화</span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {/* Left: Upload Lecture Video (File or Link) */}
                    <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-black/10 space-y-3">
                      <div className="text-xs font-extrabold text-slate-800 dark:text-white flex items-center justify-between">
                        <span>1. 제{currentLectureNo}강 강의 영상 등록</span>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => setInlineVideoType("url")}
                            className={`px-2 py-1 rounded text-[11px] font-extrabold ${
                              inlineVideoType === "url"
                                ? "bg-[#0F766E] text-white"
                                : "bg-slate-100 dark:bg-slate-800 text-slate-500"
                            }`}
                          >
                            링크(URL)로 등록
                          </button>
                          <button
                            type="button"
                            onClick={() => setInlineVideoType("file")}
                            className={`px-2 py-1 rounded text-[11px] font-extrabold ${
                              inlineVideoType === "file"
                                ? "bg-[#0F766E] text-white"
                                : "bg-slate-100 dark:bg-slate-800 text-slate-500"
                            }`}
                          >
                            파일 직접 업로드
                          </button>
                        </div>
                      </div>

                      <input
                        type="text"
                        value={inlineLectureTitle}
                        onChange={(e) => setInlineLectureTitle(e.target.value)}
                        placeholder={`제${currentLectureNo}강 강의 제목 입력 (선택)`}
                        className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-black/10 text-xs"
                      />

                      {inlineVideoType === "url" ? (
                        <input
                          type="url"
                          value={inlineVideoUrl}
                          onChange={(e) => setInlineVideoUrl(e.target.value)}
                          placeholder="유튜브 링크(https://youtu.be/...) 또는 동영상 URL 입력"
                          className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-black/10 text-xs font-mono"
                        />
                      ) : (
                        <input
                          type="file"
                          accept="video/*"
                          onChange={(e) =>
                            setInlineVideoFile(e.target.files?.[0] || null)
                          }
                          className="w-full text-xs file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-extrabold file:bg-[#0F766E]/10 file:text-[#0F766E]"
                        />
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          let vUrl = "";
                          let fName: string | undefined = undefined;
                          if (inlineVideoType === "file") {
                            if (!inlineVideoFile) return;
                            vUrl = URL.createObjectURL(inlineVideoFile);
                            fName = inlineVideoFile.name;
                          } else {
                            if (!inlineVideoUrl.trim()) return;
                            vUrl = inlineVideoUrl.trim();
                          }
                          onSaveVideo({
                            courseId: selectedCourse.id,
                            lectureNo: currentLectureNo,
                            title:
                              inlineLectureTitle.trim() ||
                              `[${selectedCourse.title}] 제${currentLectureNo}강 실무 핵심 강의`,
                            sourceType: inlineVideoType,
                            videoUrl: vUrl,
                            fileName: fName,
                            updatedAt: new Date().toLocaleTimeString("ko-KR", {
                              hour: "2-digit",
                              minute: "2-digit",
                            }),
                          });
                          setInlineVideoUrl("");
                          setInlineVideoFile(null);
                          setInlineLectureTitle("");
                          setInlineAdminMsg(
                            `✓ 제${currentLectureNo}강 강의 영상이 상단 플레이어에 즉시 적용되었습니다!`
                          );
                          setTimeout(() => setInlineAdminMsg(""), 3000);
                        }}
                        className="w-full py-2.5 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white text-xs font-extrabold flex items-center justify-center gap-1.5"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>제{currentLectureNo}강 영상 즉시 적용하기</span>
                      </button>
                    </div>

                    {/* Right: Upload Course Material File */}
                    <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-black/10 space-y-3 flex flex-col justify-between">
                      <div className="space-y-3">
                        <div className="text-xs font-extrabold text-slate-800 dark:text-white">
                          2. 이 과정의 강의 자료(교안·기출 파일) 추가 업로드
                        </div>
                        <input
                          type="text"
                          value={inlineMaterialTitle}
                          onChange={(e) =>
                            setInlineMaterialTitle(e.target.value)
                          }
                          placeholder="자료명 (예: 제1~20강 통합 핵심교안 PDF)"
                          className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-black/10 text-xs"
                        />
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx,.ppt,.pptx,.hwp,.zip,.xlsx"
                          onChange={(e) =>
                            setInlineMaterialFile(e.target.files?.[0] || null)
                          }
                          className="w-full text-xs file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-extrabold file:bg-emerald-500/15 file:text-emerald-700"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (!inlineMaterialFile) return;
                          const fUrl = URL.createObjectURL(inlineMaterialFile);
                          const sizeMB = (
                            inlineMaterialFile.size /
                            (1024 * 1024)
                          ).toFixed(2);
                          onSaveMaterial({
                            id: `MAT-${Date.now()}`,
                            courseId: selectedCourse.id,
                            title:
                              inlineMaterialTitle.trim() ||
                              inlineMaterialFile.name,
                            fileName: inlineMaterialFile.name,
                            fileSize: `${sizeMB} MB`,
                            fileUrl: fUrl,
                            uploadedAt: new Date().toLocaleDateString("ko-KR"),
                          });
                          setInlineMaterialTitle("");
                          setInlineMaterialFile(null);
                          setInlineAdminMsg(
                            "✓ 강의 자료 파일이 우측 강의 자료실에 등록되었습니다!"
                          );
                          setTimeout(() => setInlineAdminMsg(""), 3000);
                        }}
                        className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold flex items-center justify-center gap-1.5"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>강의 자료 파일 업로드하기</span>
                      </button>
                    </div>
                  </div>

                  {inlineAdminMsg && (
                    <p className="text-xs font-extrabold text-emerald-600">
                      {inlineAdminMsg}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Right: 20-Lecture Episode List & Uploaded Course Materials */}
            <div className="lg:col-span-4 space-y-4">
              {/* Uploaded Course Materials Box */}
              <div className="bento-card p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-[#0F766E] dark:text-[#10B981]" />
                    <span>강의 자료실 (교안 · 기출문제)</span>
                  </h3>
                  <span className="text-[11px] font-bold text-emerald-600">
                    무료 다운로드
                  </span>
                </div>

                <div className="space-y-2">
                  {/* Default Course Textbook PDF */}
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-black/5 flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <div className="font-bold text-slate-800 dark:text-slate-100 truncate">
                        [{selectedCourse.title}] 표준 핵심 요약 교안.pdf
                      </div>
                      <div className="text-[10px] text-slate-400">
                        기본 제공 교안 · 4.2 MB
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        alert(
                          `[${selectedCourse.title}] 표준 핵심 요약 교안(PDF) 다운로드를 시작합니다.`
                        )
                      }
                      className="px-2.5 py-1.5 rounded-lg bg-[#0F766E]/10 text-[#0F766E] dark:text-emerald-300 font-extrabold text-[11px] shrink-0 inline-flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>받기</span>
                    </button>
                  </div>

                  {/* Admin Uploaded Custom Materials */}
                  {courseMaterials.map((mat) => (
                    <div
                      key={mat.id}
                      className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-extrabold text-emerald-950 dark:text-emerald-200 truncate">
                          {mat.title}
                        </div>
                        <div className="text-[10px] text-emerald-700 dark:text-emerald-400 truncate">
                          {mat.fileName} ({mat.fileSize}) · {mat.uploadedAt}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <a
                          href={mat.fileUrl}
                          download={mat.fileName}
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white font-extrabold text-[11px] inline-flex items-center gap-1"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>다운로드</span>
                        </a>
                        {user?.isAdmin && (
                          <button
                            type="button"
                            onClick={() => onDeleteMaterial(mat.id)}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                            title="자료 삭제"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 20-Lecture Episode List */}
              <div className="bento-card p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                    전 차시 강의 목차 (총 20강)
                  </h3>
                  <span className="text-[11px] font-bold text-slate-400">
                    클릭 시 재생
                  </span>
                </div>

                <div className="space-y-1.5 max-h-[380px] overflow-y-auto pr-1">
                  {Array.from({ length: 20 }, (_, i) => i + 1).map((lecNo) => {
                    const isDone = completedLectures.includes(lecNo);
                    const isCurrent = currentLectureNo === lecNo;
                    const customVid = uploadedVideos.find(
                      (v) =>
                        v.courseId === selectedCourse.id &&
                        v.lectureNo === lecNo
                    );
                    return (
                      <button
                        key={lecNo}
                        type="button"
                        onClick={() => {
                          setCurrentLectureNo(lecNo);
                          if (!completedLectures.includes(lecNo)) {
                            setCompletedLectures((prev) => [...prev, lecNo]);
                          }
                        }}
                        className={`w-full p-2.5 rounded-xl border text-left text-xs flex items-center justify-between gap-2 transition-all ${
                          isCurrent
                            ? "bg-[#0F766E] text-white border-[#0F766E] font-extrabold"
                            : "bg-slate-50 dark:bg-slate-800/60 border-black/5 text-slate-700 dark:text-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        <div className="min-w-0">
                          <span className="truncate block">
                            제{lecNo}강.{" "}
                            {customVid
                              ? customVid.title
                              : `${selectedCourse.title} 실무 핵심 (${lecNo}차시)`}
                          </span>
                          {customVid && (
                            <span
                              className={`text-[10px] font-bold ${
                                isCurrent
                                  ? "text-emerald-200"
                                  : "text-emerald-600 dark:text-emerald-400"
                              }`}
                            >
                              ★ 관리자 업로드 영상 등록됨
                            </span>
                          )}
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                            isCurrent
                              ? "bg-white text-[#0F766E]"
                              : isDone
                              ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                              : "bg-slate-200 dark:bg-slate-700 text-slate-600"
                          }`}
                        >
                          {isCurrent ? "재생중" : isDone ? "수강완료" : "수강하기"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
          );
        })()}

        {/* ----------------- PAGE 4: 시험 응시 (EXAM CBT) ----------------- */}
        {activePage === "exam" && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl mx-auto space-y-6"
          >
            <div className="bento-card p-6 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-black/[0.06] dark:border-white/10">
                <div>
                  <span className="text-xs font-extrabold text-[#0F766E] dark:text-emerald-400">
                    채움자격개발원 온라인 CBT 정기·상시 자격검정 시험장
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                    [{selectedCourse.title}] 자격검정 시험 응시
                  </h2>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs sm:text-sm font-extrabold">
                  <Clock className="w-4 h-4 text-[#10B981]" />
                  <span>남은 시험시간: 58분 40초</span>
                </div>
              </div>

              {/* Exam Result Banner (If Submitted) */}
              {examSubmitted && (
                <div className="my-6 p-6 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-xl space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <span className="px-2.5 py-1 rounded-full bg-white/20 text-xs font-extrabold">
                        자동 채점 완료 · PQI {selectedCourse.pqiNumber}
                      </span>
                      <h3 className="text-2xl font-black mt-2">
                        축하합니다! {examScore}점으로 최종 [합격] 하셨습니다!
                      </h3>
                      <p className="text-xs sm:text-sm text-emerald-100 mt-1">
                        합격 기준(60점 이상)을 충족하여 지금 즉시 상장형·카드형 자격증 및 디지털 오픈배지 발급 신청이 가능합니다.
                      </p>
                    </div>
                    <div className="text-center p-4 rounded-2xl bg-white text-emerald-900 shrink-0">
                      <span className="text-xs font-bold block">최종 득점</span>
                      <span className="text-3xl font-black">{examScore}점</span>
                    </div>
                  </div>
                  <div className="pt-2 flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => onNavigatePage("issuance")}
                      className="px-5 py-3 rounded-xl bg-white text-emerald-950 text-xs sm:text-sm font-extrabold shadow hover:bg-emerald-50"
                    >
                      합격 자격증 발급신청 바로가기 →
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigatePage("reviews")}
                      className="px-4 py-3 rounded-xl bg-emerald-800/60 text-white text-xs sm:text-sm font-bold hover:bg-emerald-800"
                    >
                      합격후기 남기러 가기
                    </button>
                  </div>
                </div>
              )}

              {/* Questions List */}
              <div className="mt-6 space-y-6">
                {questions.map((q) => (
                  <div
                    key={q.no}
                    className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-black/[0.06] dark:border-white/10 space-y-3"
                  >
                    <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                      문항 {q.no}. {q.question}
                    </h3>
                    <div className="space-y-2">
                      {q.options.map((opt, idx) => {
                        const isChosen = selectedAnswers[q.no] === idx;
                        return (
                          <label
                            key={idx}
                            className={`p-3 rounded-xl border text-xs sm:text-sm flex items-center gap-3 cursor-pointer transition-all ${
                              isChosen
                                ? "bg-[#0F766E] text-white border-[#0F766E] font-bold"
                                : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-black/5 hover:bg-slate-100"
                            }`}
                          >
                            <input
                              type="radio"
                              name={`question-${q.no}`}
                              checked={isChosen}
                              onChange={() =>
                                setSelectedAnswers((prev) => ({
                                  ...prev,
                                  [q.no]: idx,
                                }))
                              }
                              className="accent-white"
                            />
                            <span>
                              {idx + 1}번. {opt}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                    {examSubmitted && (
                      <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-900 dark:text-emerald-200">
                        <strong>정답 ({q.correctIndex + 1}번) 해설:</strong>{" "}
                        {q.explanation}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-5 border-t border-black/5 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500">
                  * 불합격 시에도 재시험 응시료 0원으로 즉시 재응시가 가능합니다.
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setExamSubmitted(true);
                    window.scrollTo({ top: 150, behavior: "smooth" });
                  }}
                  className="touch-target px-6 py-3.5 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white text-sm font-extrabold shadow-lg shadow-[#0F766E]/25"
                >
                  답안지 최종 제출 및 즉시 채점하기
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* ----------------- PAGE 5: 발급내역 (HISTORY) ----------------- */}
        {activePage === "history" && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="bento-card p-6 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-black/[0.06] dark:border-white/10">
                <div>
                  <span className="text-xs font-extrabold text-[#0F766E] dark:text-emerald-400">
                    우체국 안심등기 배송조회 및 기관제출용 온라인 증명서 즉시 출력
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                    나의 자격증 발급내역 및 진위확인서
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigatePage("issuance")}
                  className="px-4 py-2.5 rounded-xl bg-[#0F766E] text-white text-xs sm:text-sm font-extrabold"
                >
                  + 추가 자격증 발급신청
                </button>
              </div>

              <div className="mt-6 space-y-4">
                {issuanceHistory.map((item) => (
                  <div
                    key={item.id}
                    className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-black/[0.06] dark:border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                  >
                    <div className="flex items-start gap-4">
                      <img
                        src="/images/certificate-showcase.jpg"
                        alt="발급 자격증"
                        className="w-20 h-20 rounded-xl object-cover shrink-0 border border-black/10"
                      />
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-[#0F766E] text-white text-[11px] font-extrabold">
                            {item.certificateNo}
                          </span>
                          <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                            PQI {item.pqiNumber}
                          </span>
                          <span className="text-xs text-slate-400">
                            신청일: {item.appliedDate}
                          </span>
                        </div>
                        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                          {item.courseTitle} (상장형 + PVC 스마트카드 패키지)
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          수령인: <strong>{item.applicantName}</strong> ({item.engName}) · 배송지: {item.address}
                        </p>
                        <div className="pt-1 flex flex-wrap items-center gap-3 text-xs font-extrabold text-[#0F766E] dark:text-emerald-300">
                          <span className="inline-flex items-center gap-1">
                            <Truck className="w-3.5 h-3.5" />
                            진행상태: {item.status}
                          </span>
                          <span className="text-slate-500 dark:text-slate-400 font-mono">
                            ({item.trackingNumber})
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setShowCertificatePreview(!showCertificatePreview)}
                        className="touch-target px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-black/10 dark:border-white/15 text-xs font-extrabold inline-flex items-center gap-1.5 shadow-sm"
                      >
                        <Printer className="w-4 h-4 text-[#0F766E]" />
                        <span>온라인 자격취득확인서 출력</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {showCertificatePreview && (
                <div className="mt-6 p-6 rounded-2xl bg-white dark:bg-slate-950 border-2 border-[#0F766E] space-y-4">
                  <div className="flex items-center justify-between border-b pb-3">
                    <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                      [기관·기업 제출용] 채움자격개발원 자격취득확인서
                    </h4>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="px-3.5 py-1.5 rounded-lg bg-[#0F766E] text-white text-xs font-extrabold inline-flex items-center gap-1"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>인쇄 / PDF 저장</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
                    <div>• 자격명: <strong>{selectedCourse.title}</strong></div>
                    <div>• 한국직업능력연구원 등록번호: <strong>{selectedCourse.pqiNumber}</strong></div>
                    <div>• 자격증 번호: <strong>제CheumEdu-2026-09481호</strong></div>
                    <div>• 발급기관: <strong>(주)채움자격개발원 평생교육원</strong></div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* ----------------- PAGE 6: 합격후기 (REVIEWS) ----------------- */}
        {activePage === "reviews" && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            {/* Write a Review Form */}
            <div className="bento-card p-6 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-black/[0.06] dark:border-white/10">
                <div>
                  <span className="text-xs font-extrabold text-[#0F766E] dark:text-emerald-400">
                    17만 실제 합격수기의 증명 · 작성 즉시 스타벅스 커피 기프티콘 100% 증정
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                    [{selectedCourse.title}] 생생 합격후기 게시판
                  </h2>
                </div>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newReviewQuote.trim()) return;
                  const created: SuccessStory = {
                    id: `story-user-${Date.now()}`,
                    name: `${user?.name || "김수료"} 수료생`,
                    ageGroup: "실명 인증 수료생",
                    beforeRole: "채움자격개발원 장학수강생",
                    afterRole: newReviewGoal,
                    companyTag: "신규 합격수기 등록",
                    certificateId: selectedCourse.id,
                    certificateTitle: selectedCourse.title,
                    pqiNumber: selectedCourse.pqiNumber,
                    photoUrl: "/images/graduate-success.jpg",
                    highlightBadge: "방금 작성된 실시간 합격후기",
                    quote: newReviewQuote,
                    studyPeriod: "온라인 시험 합격",
                    rating: 5.0,
                    date: "2026.11.26",
                  };
                  setReviewsList((prev) => [created, ...prev]);
                  setNewReviewQuote("");
                  setReviewPosted(true);
                  setTimeout(() => setReviewPosted(false), 3000);
                }}
                className="mt-4 space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={newReviewGoal}
                    onChange={(e) => setNewReviewGoal(e.target.value)}
                    placeholder="취득 목적 또는 취업/활용 성과 (예: 병원안심동행 매니저 합격)"
                    className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 text-xs sm:text-sm font-bold"
                  />
                  <div className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 text-xs sm:text-sm font-bold text-[#0F766E] dark:text-emerald-300">
                    후기 대상 자격증: {selectedCourse.title} ({selectedCourse.pqiNumber})
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    required
                    value={newReviewQuote}
                    onChange={(e) => setNewReviewQuote(e.target.value)}
                    placeholder="강의 만족도, 시험 난이도, 자격증 활용 후기를 작성해 주세요!"
                    className="flex-1 px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 text-xs sm:text-sm"
                  />
                  <button
                    type="submit"
                    className="touch-target px-6 py-3 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white text-xs sm:text-sm font-extrabold shrink-0"
                  >
                    합격후기 등록하기
                  </button>
                </div>
                {reviewPosted && (
                  <p className="text-xs font-extrabold text-emerald-600">
                    ✓ 소중한 합격후기가 실시간 등록되었습니다!
                  </p>
                )}
              </form>
            </div>

            {/* Reviews Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {reviewsList.map((rev) => (
                <div
                  key={rev.id}
                  className="bento-card p-5 sm:p-6 flex flex-col justify-between space-y-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <img
                          src={rev.photoUrl}
                          alt={rev.name}
                          className="w-12 h-12 rounded-2xl object-cover ring-2 ring-[#0F766E]/20"
                        />
                        <div>
                          <span className="text-[11px] font-extrabold text-[#0F766E] dark:text-emerald-400">
                            {rev.companyTag}
                          </span>
                          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                            {rev.name}{" "}
                            <span className="text-xs font-normal text-slate-400">
                              ({rev.ageGroup})
                            </span>
                          </h3>
                        </div>
                      </div>
                      <div className="flex items-center gap-0.5 text-amber-500">
                        {[...Array(5)].map((_, idx) => (
                          <Star
                            key={idx}
                            className="w-3.5 h-3.5 fill-current"
                          />
                        ))}
                      </div>
                    </div>

                    <div className="mt-3 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs font-extrabold text-slate-800 dark:text-slate-200">
                      취득과정: {rev.certificateTitle} (PQI {rev.pqiNumber}) ·{" "}
                      <span className="text-[#0F766E] dark:text-emerald-300">
                        {rev.afterRole}
                      </span>
                    </div>

                    <p className="mt-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      &ldquo;{rev.quote}&rdquo;
                    </p>
                  </div>

                  <div className="pt-3 border-t border-black/5 flex items-center justify-between text-[11px] font-bold text-slate-400">
                    <span>{rev.highlightBadge}</span>
                    <span>작성일: {rev.date}</span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* ----------------- PAGE 7: 1:1문의 (INQUIRY) ----------------- */}
        {activePage === "inquiry" && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8"
          >
            {/* Left: New 1:1 Inquiry Form */}
            <div className="lg:col-span-5">
              <div className="bento-card p-6 space-y-4">
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
                  1:1 맞춤 문의 등록
                </h2>
                <p className="text-xs text-slate-500">
                  수강관련·자격증배송·입금결제·단체수강 문의를 남겨주시면 전담 학사팀이 신속히 답변드립니다.
                </p>

                <div className="grid grid-cols-2 gap-1.5 text-xs font-extrabold">
                  {(
                    [
                      "수강관련문의",
                      "자격증배송문의",
                      "입금/결제문의",
                      "단체수강문의",
                    ] as const
                  ).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setInquiryCategory(cat)}
                      className={`py-2 px-2.5 rounded-xl border ${
                        inquiryCategory === cat
                          ? "bg-[#0F766E] text-white border-[#0F766E]"
                          : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-black/5"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!inquiryTitle.trim()) return;
                    setInquiries((prev) => [
                      {
                        id: `INQ-${prev.length + 101}`,
                        category: inquiryCategory,
                        courseTitle: selectedCourse.title,
                        title: inquiryTitle,
                        date: "2026.11.26 (방금 전)",
                        status: "답변완료 (AI·학사팀 즉시답변)",
                        answer: `안녕하세요, 채움자격개발원 학사지원팀입니다. 문의하신 [${selectedCourse.title}] (${inquiryCategory}) 건은 정상 확인되었으며, 수강생님의 강의실 및 발급내역에 즉시 반영 처리되었습니다. 추가 문의는 대표번호 1544-0000으로 연락 주시면 친절히 안내해 드리겠습니다.`,
                      },
                      ...prev,
                    ]);
                    setInquiryTitle("");
                    setInquiryContent("");
                  }}
                  className="space-y-3"
                >
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      문의 제목
                    </label>
                    <input
                      type="text"
                      required
                      value={inquiryTitle}
                      onChange={(e) => setInquiryTitle(e.target.value)}
                      placeholder="예: 자격증 발급 신청 후 주소 변경 문의드립니다"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 text-xs sm:text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      상세 문의 내용
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={inquiryContent}
                      onChange={(e) => setInquiryContent(e.target.value)}
                      placeholder="문의하실 내용을 입력해 주세요."
                      className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 text-xs sm:text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full touch-target py-3 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white text-sm font-extrabold flex items-center justify-center gap-1.5"
                  >
                    <Send className="w-4 h-4" />
                    <span>1:1 문의 등록하기</span>
                  </button>
                </form>
              </div>
            </div>

            {/* Right: Inquiry List & Answers */}
            <div className="lg:col-span-7 space-y-4">
              <div className="bento-card p-6 space-y-4">
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  나의 1:1 문의 및 답변 내역 ({inquiries.length}건)
                </h3>
                {inquiries.map((inq) => (
                  <div
                    key={inq.id}
                    className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-black/5 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-[#0F766E]/10 text-[#0F766E] dark:text-emerald-300 text-[11px] font-extrabold">
                          {inq.category}
                        </span>
                        <span className="text-xs font-bold text-slate-500">
                          [{inq.courseTitle}]
                        </span>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[11px] font-extrabold">
                        {inq.status} · {inq.date}
                      </span>
                    </div>
                    <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                      Q. {inq.title}
                    </h4>
                    <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-black/5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      <strong className="text-[#0F766E] dark:text-emerald-400">
                        [채움자격개발원 전담 답변]
                      </strong>{" "}
                      {inq.answer}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* ----------------- PAGE 8: 학습상담 (COUNSELING) ----------------- */}
        {activePage === "counseling" && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8"
          >
            {/* Left: Age-Group Career Roadmap Recommendation */}
            <div className="lg:col-span-7 space-y-5">
              <div className="bento-card p-6 space-y-4">
                <div>
                  <span className="text-xs font-extrabold text-[#0F766E] dark:text-emerald-400">
                    연령대별 · 목표별 맞춤 자격증 큐레이션
                  </span>
                  <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                    나에게 꼭 맞는 100% 장학지원 유망 자격증 추천
                  </h2>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {(
                    ["20~30대 추천", "40~50대 추천", "60대+ 추천"] as const
                  ).map((age) => (
                    <button
                      key={age}
                      type="button"
                      onClick={() => setCounselAge(age)}
                      className={`py-2.5 px-3 rounded-xl text-xs font-extrabold border transition-all ${
                        counselAge === age
                          ? "bg-[#0F766E] text-white border-[#0F766E]"
                          : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-black/5"
                      }`}
                    >
                      {age}
                    </button>
                  ))}
                </div>

                <div className="space-y-2.5">
                  {CERTIFICATES.filter(
                    (c) =>
                      c.ageRecommend === counselAge ||
                      c.ageRecommend === "전 연령 추천"
                  ).map((c) => (
                    <div
                      key={c.id}
                      className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-black/5 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={c.thumbnailUrl}
                          alt={c.title}
                          className="w-14 h-14 rounded-xl object-cover shrink-0"
                        />
                        <div>
                          <span className="text-[11px] font-bold text-[#0F766E] dark:text-emerald-300">
                            {c.ministryBadge} · PQI {c.pqiNumber}
                          </span>
                          <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                            {c.title}
                          </h4>
                          <p className="text-xs text-slate-500">
                            지도교수: {c.instructor.name} · 수강료 0원 장학지원
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectCourse(c);
                          onNavigatePage("enroll");
                        }}
                        className="px-3.5 py-2 rounded-xl bg-[#0F766E] text-white text-xs font-extrabold shrink-0"
                      >
                        장학 수강신청 →
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: 1:1 Career Learning Consultation Booking */}
            <div className="lg:col-span-5">
              <div className="bento-card p-6 space-y-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-[#0F766E] text-white flex items-center justify-center">
                    <Headphones className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                      전문 교육플래너 1:1 학습·진로 상담 예약
                    </h3>
                    <p className="text-xs text-slate-500">
                      대표 상담전화: 1544-0000 (평일 09:00 ~ 18:00)
                    </p>
                  </div>
                </div>

                {counselSubmitted ? (
                  <div className="p-6 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-center space-y-2">
                    <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                    <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                      1:1 맞춤 학습상담 예약이 완료되었습니다!
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      선택하신 희망 시간대({counselTime})에 전담 교육플래너가 안내드리고 100% 장학코드를 발송해 드립니다.
                    </p>
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setCounselSubmitted(true);
                    }}
                    className="space-y-3"
                  >
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        상담 신청자 성명 / 연락처
                      </label>
                      <input
                        type="text"
                        required
                        defaultValue={`${applicantName} / ${applicantPhone}`}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 text-xs sm:text-sm font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        희망 상담 시간대
                      </label>
                      <select
                        value={counselTime}
                        onChange={(e) => setCounselTime(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 text-xs sm:text-sm font-bold"
                      >
                        <option>빠른 시간 내 즉시 상담 (알림톡+전화)</option>
                        <option>오전 10:00 ~ 12:00</option>
                        <option>오후 13:30 ~ 16:00</option>
                        <option>오후 16:00 ~ 18:00</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        상담 희망 분야 및 진로 고민
                      </label>
                      <textarea
                        rows={3}
                        value={counselTopic}
                        onChange={(e) => setCounselTopic(e.target.value)}
                        className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 text-xs sm:text-sm"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full touch-target py-3.5 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white text-sm font-extrabold"
                    >
                      무료 학습상담 및 장학지원 예약하기
                    </button>
                  </form>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

