"use client";

import React, { useState, useRef, useEffect } from "react";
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
  Upload,
  Link2,
  FileText,
  Trash2,
  Video,
  Edit3,
  Plus,
  ChevronUp,
  ChevronDown,
  ChevronsUp,
  ChevronsDown,
  Save,
  X,
  RotateCcw,
  ExternalLink,
  Eye,
  EyeOff,
  ListOrdered,
  FolderUp,
} from "lucide-react";
import {
  AdminInquiryItem,
  AdminIssuanceRecord,
  CertificateCourse,
  DEFAULT_SITE_SETTINGS,
  ExamQuestion,
  LectureItem,
  SERVICE_MENUS,
  ServicePageType,
  SiteSettings,
  SuccessStory,
  getCourseLectures,
} from "@/data/certificates";
import {
  AuthModalMode,
  UserSession,
  UploadedLectureVideo,
  UploadedCourseMaterial,
} from "./AuthAndAdminModal";
import {
  detectVideoDurationFromFile,
  detectVideoDurationFromUrl,
  formatDurationSeconds,
  formatTotalCourseDuration,
  normalizeExternalMaterialUrl,
  parseDurationToSeconds,
  parseVideoSource,
  uploadFilePersistent,
} from "@/lib/uploadHelper";

interface ServicePagesViewProps {
  courses: CertificateCourse[];
  activePage: Exclude<ServicePageType, "home">;
  selectedCourse: CertificateCourse;
  onSelectCourse: (course: CertificateCourse) => void;
  onNavigatePage: (page: ServicePageType) => void;
  user: UserSession | null;
  onSaveCourse: (course: CertificateCourse, isNew: boolean) => void;
  onReorderLectures: (
    courseId: string,
    fromIndex: number,
    toIndex: number
  ) => void;
  uploadedVideos: UploadedLectureVideo[];
  onSaveVideo: (video: UploadedLectureVideo) => void;
  onDeleteVideo: (courseId: string, lectureNo: number) => void;
  uploadedMaterials: UploadedCourseMaterial[];
  onSaveMaterial: (material: UploadedCourseMaterial) => void;
  onUpdateMaterial: (material: UploadedCourseMaterial) => void;
  onDeleteMaterial: (id: string) => void;
  onOpenAdminModal?: (mode: AuthModalMode) => void;
  siteSettings?: SiteSettings;
  inquiries: AdminInquiryItem[];
  onUpdateInquiries: React.Dispatch<React.SetStateAction<AdminInquiryItem[]>>;
  issuanceHistory: AdminIssuanceRecord[];
  onUpdateIssuanceHistory: React.Dispatch<
    React.SetStateAction<AdminIssuanceRecord[]>
  >;
  reviewsList: SuccessStory[];
  onUpdateReviews: React.Dispatch<React.SetStateAction<SuccessStory[]>>;
}

export type IssuanceRecord = AdminIssuanceRecord;

export default function ServicePagesView({
  courses,
  activePage,
  selectedCourse,
  onSelectCourse,
  onNavigatePage,
  user,
  onSaveCourse,
  onReorderLectures,
  uploadedVideos,
  onSaveVideo,
  onDeleteVideo,
  uploadedMaterials,
  onSaveMaterial,
  onUpdateMaterial,
  onDeleteMaterial,
  onOpenAdminModal,
  siteSettings = DEFAULT_SITE_SETTINGS,
  inquiries,
  onUpdateInquiries,
  issuanceHistory,
  onUpdateIssuanceHistory,
  reviewsList,
  onUpdateReviews,
}: ServicePagesViewProps) {
  // Inline Admin Upload State inside Classroom
  const [inlineVideoType, setInlineVideoType] = useState<"url" | "file">("url");
  const [inlineVideoUrl, setInlineVideoUrl] = useState("");
  const [inlineVideoFile, setInlineVideoFile] = useState<File | null>(null);
  const [inlineLectureTitle, setInlineLectureTitle] = useState("");
  const [inlineVideoUploading, setInlineVideoUploading] = useState(false);
  const inlineVideoFileRef = useRef<HTMLInputElement | null>(null);

  const [inlineMaterialType, setInlineMaterialType] = useState<"file" | "url">(
    "file"
  );
  const [inlineMaterialTitle, setInlineMaterialTitle] = useState("");
  const [inlineMaterialUrl, setInlineMaterialUrl] = useState("");
  const [inlineMaterialCategory, setInlineMaterialCategory] = useState<
    NonNullable<UploadedCourseMaterial["category"]>
  >("교안 PDF");
  const [inlineMaterialScope, setInlineMaterialScope] = useState<
    "course" | "lecture"
  >("course");
  const [inlineMaterialFile, setInlineMaterialFile] = useState<File | null>(
    null
  );
  const [inlineMaterialUploading, setInlineMaterialUploading] = useState(false);
  const inlineMaterialFileRef = useRef<HTMLInputElement | null>(null);

  // Direct Material Room Panel Uploader & Editor State
  const [showMaterialPanelUploader, setShowMaterialPanelUploader] =
    useState(false);
  const [panelMatType, setPanelMatType] = useState<"file" | "url">("file");
  const [panelMatTitle, setPanelMatTitle] = useState("");
  const [panelMatUrl, setPanelMatUrl] = useState("");
  const [panelMatCategory, setPanelMatCategory] = useState<
    NonNullable<UploadedCourseMaterial["category"]>
  >("교안 PDF");
  const [panelMatScope, setPanelMatScope] = useState<"course" | "lecture">(
    "course"
  );
  const [panelMatFile, setPanelMatFile] = useState<File | null>(null);
  const [panelMatUploading, setPanelMatUploading] = useState(false);
  const [panelMatMsg, setPanelMatMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const panelMatFileRef = useRef<HTMLInputElement | null>(null);

  const [editingMaterialId, setEditingMaterialId] = useState<string | null>(
    null
  );
  const [editMatTitle, setEditMatTitle] = useState("");
  const [editMatUrl, setEditMatUrl] = useState("");
  const [editMatCategory, setEditMatCategory] =
    useState<NonNullable<UploadedCourseMaterial["category"]>>("교안 PDF");

  // Direct Syllabus (강의 목차) Inline Editor State
  const [isEditingSyllabus, setIsEditingSyllabus] = useState(false);
  const [editingLectureNo, setEditingLectureNo] = useState<number | null>(null);
  const [editLecTitle, setEditLecTitle] = useState("");
  const [editLecSubtitle, setEditLecSubtitle] = useState("");
  const [editLecWeek, setEditLecWeek] = useState("1주차");
  const [editLecFreeSample, setEditLecFreeSample] = useState(false);
  const [syllabusNotice, setSyllabusNotice] = useState("");

  const [inlineAdminMsg, setInlineAdminMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  // Admin Inline Exam Editor State
  const [isEditingExam, setIsEditingExam] = useState(false);
  const [examDraftQuestions, setExamDraftQuestions] = useState<ExamQuestion[]>(
    selectedCourse.sampleQuestions
  );
  const [examEditorMsg, setExamEditorMsg] = useState("");

  // Admin Inline Inquiry Reply Editor State
  const [replyingInquiryId, setReplyingInquiryId] = useState<string | null>(
    null
  );
  const [replyDraftText, setReplyDraftText] = useState("");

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
    2: 0,
    3: 1,
    4: 0,
    5: 0,
  });
  const [examSubmitted, setExamSubmitted] = useState(false);

  // 5. 발급내역 (History) Preview State
  const [showCertificatePreview, setShowCertificatePreview] = useState(false);

  // 6. 합격후기 (Reviews) Form State
  const [newReviewQuote, setNewReviewQuote] = useState("");
  const [newReviewGoal, setNewReviewGoal] = useState(
    "자격증 취득 후 취업·실무 활용 성공"
  );
  const [reviewPosted, setReviewPosted] = useState(false);

  // 7. 1:1문의 (Inquiry) Form State
  const [inquiryCategory, setInquiryCategory] = useState<
    "수강관련문의" | "자격증배송문의" | "입금/결제문의" | "단체수강문의"
  >("수강관련문의");
  const [inquiryTitle, setInquiryTitle] = useState("");
  const [inquiryContent, setInquiryContent] = useState("");

  // Sync draft questions & lecture bounds when selectedCourse changes
  useEffect(() => {
    setExamDraftQuestions(selectedCourse.sampleQuestions);
    setIsEditingExam(false);
    setEditingLectureNo(null);
    const totalLec = getCourseLectures(selectedCourse).length;
    setCurrentLectureNo((prev) => (prev > totalLec ? 1 : prev));
  }, [selectedCourse.id, selectedCourse.sampleQuestions, selectedCourse.lectures?.length]);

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
                      {courses.map((c) => {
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
                      onUpdateIssuanceHistory((prev) => [newRec, ...prev]);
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
          const lectures = getCourseLectures(selectedCourse);
          const totalLectures = lectures.length;
          const safeCurrentNo = Math.min(Math.max(1, currentLectureNo), totalLectures);
          const currentLectureItem =
            lectures.find((l) => l.lectureNo === safeCurrentNo) || lectures[0];

          const activeUploadedVideo = uploadedVideos.find(
            (v) =>
              v.courseId === selectedCourse.id &&
              v.lectureNo === safeCurrentNo
          );
          const courseMaterials = uploadedMaterials.filter(
            (m) => m.courseId === selectedCourse.id
          );

          const parsedVideo = activeUploadedVideo
            ? parseVideoSource(activeUploadedVideo.videoUrl)
            : null;

          const validCompletedCount = completedLectures.filter(
            (n) => n >= 1 && n <= totalLectures
          ).length;
          const progressPercent = Math.round(
            (validCompletedCount / Math.max(1, totalLectures)) * 100
          );

          const getEffectiveLectureDuration = (lec: LectureItem) => {
            const vid = uploadedVideos.find(
              (v) =>
                v.courseId === selectedCourse.id &&
                v.lectureNo === lec.lectureNo
            );
            if (vid?.duration) return vid.duration;
            if (lec.durationSeconds && lec.durationSeconds > 0) {
              return formatDurationSeconds(lec.durationSeconds);
            }
            if (vid && lec.duration) return lec.duration;
            return "";
          };

          const totalVideoSeconds = lectures.reduce((sum, lec) => {
            const vid = uploadedVideos.find(
              (v) =>
                v.courseId === selectedCourse.id &&
                v.lectureNo === lec.lectureNo
            );
            if (vid?.durationSeconds) return sum + vid.durationSeconds;
            if (vid?.duration) return sum + parseDurationToSeconds(vid.duration);
            if (lec.durationSeconds) return sum + lec.durationSeconds;
            return sum;
          }, 0);
          const totalVideoTimeLabel =
            formatTotalCourseDuration(totalVideoSeconds);

          const saveUpdatedLectures = (nextList: LectureItem[], message: string) => {
            const renumbered = nextList.map((item, idx) => ({
              ...item,
              lectureNo: idx + 1,
            }));
            const sumSec = renumbered.reduce(
              (s, l) =>
                s +
                (l.durationSeconds ||
                  (uploadedVideos.some(
                    (v) =>
                      v.courseId === selectedCourse.id &&
                      v.lectureNo === l.lectureNo
                  )
                    ? parseDurationToSeconds(l.duration)
                    : 0)),
              0
            );
            const sumText = formatTotalCourseDuration(sumSec);
            onSaveCourse(
              {
                ...selectedCourse,
                lectures: renumbered,
                lectureCount: renumbered.length,
                duration: sumText
                  ? `총 ${renumbered.length}강 · ${sumText}`
                  : selectedCourse.duration.includes("총")
                  ? selectedCourse.duration.replace(
                      /총\s*\d+강/,
                      `총 ${renumbered.length}강`
                    )
                  : `총 ${renumbered.length}강`,
              },
              false
            );
            setSyllabusNotice(message);
            setTimeout(() => setSyllabusNotice(""), 3200);
          };

          const startEditLecture = (lec: LectureItem) => {
            setEditingLectureNo(lec.lectureNo);
            setEditLecTitle(lec.title);
            setEditLecSubtitle(lec.subtitle || "");
            setEditLecWeek(lec.weekLabel || "1주차");
            setEditLecFreeSample(!!lec.isFreeSample);
          };

          const handleCommitLectureEdit = () => {
            if (editingLectureNo === null) return;
            const trimmedTitle = editLecTitle.trim();
            if (!trimmedTitle) return;
            const updated = lectures.map((lec) =>
              lec.lectureNo === editingLectureNo
                ? {
                    ...lec,
                    title: trimmedTitle,
                    subtitle: editLecSubtitle.trim(),
                    weekLabel: editLecWeek.trim() || lec.weekLabel,
                    isFreeSample: editLecFreeSample,
                  }
                : lec
            );
            saveUpdatedLectures(
              updated,
              `✓ 제${editingLectureNo}강 목차가 즉시 수정·저장되었습니다.`
            );
            setEditingLectureNo(null);
          };

          const handleAddLecture = () => {
            const nextNo = lectures.length + 1;
            const newItem: LectureItem = {
              lectureNo: nextNo,
              title: `${selectedCourse.title} 신규 강의 (${nextNo}차시)`,
              subtitle: "핵심 이론 및 현장 실무 적용",
              duration: "",
              weekLabel: `${Math.ceil(nextNo / 5)}주차`,
              isFreeSample: false,
            };
            const nextList = [...lectures, newItem];
            saveUpdatedLectures(
              nextList,
              `✓ 제${nextNo}강이 목차에 추가되었습니다. 제목을 바로 수정할 수 있습니다.`
            );
            setIsEditingSyllabus(true);
            startEditLecture(newItem);
          };

          const handleMoveLectureTo = (fromIdx: number, toIdx: number) => {
            if (
              fromIdx === toIdx ||
              fromIdx < 0 ||
              toIdx < 0 ||
              fromIdx >= lectures.length ||
              toIdx >= lectures.length
            ) {
              return;
            }
            onReorderLectures(selectedCourse.id, fromIdx, toIdx);
            if (safeCurrentNo === fromIdx + 1) {
              setCurrentLectureNo(toIdx + 1);
            }
            if (editingLectureNo === fromIdx + 1) {
              setEditingLectureNo(toIdx + 1);
            }
            const label =
              toIdx === 0
                ? `✓ 제${fromIdx + 1}강을 맨 위(제1강)로 이동했습니다.`
                : toIdx === lectures.length - 1
                ? `✓ 제${fromIdx + 1}강을 맨 아래(제${lectures.length}강)로 이동했습니다.`
                : `✓ 강의 순서를 변경했습니다. (제${fromIdx + 1}강 → 제${toIdx + 1}강)`;
            setSyllabusNotice(label);
            setTimeout(() => setSyllabusNotice(""), 3000);
          };

          const handleDeleteLecture = (lecNo: number) => {
            if (lectures.length <= 1) {
              setSyllabusNotice("⚠️ 최소 1개 이상의 강의 차시가 필요합니다.");
              setTimeout(() => setSyllabusNotice(""), 3000);
              return;
            }
            if (!confirm(`제${lecNo}강을 목차에서 삭제하시겠습니까?`)) return;
            const nextList = lectures.filter((l) => l.lectureNo !== lecNo);
            saveUpdatedLectures(
              nextList,
              `✓ 제${lecNo}강이 목차에서 삭제되었습니다.`
            );
            if (editingLectureNo === lecNo) setEditingLectureNo(null);
            if (safeCurrentNo > nextList.length) {
              setCurrentLectureNo(nextList.length);
            }
          };

          const handleResetSyllabus = () => {
            if (!confirm("이 과정의 강의 목차를 기본 커리큘럼 기준으로 초기화하시겠습니까?")) {
              return;
            }
            const nextCourse: CertificateCourse = {
              ...selectedCourse,
              lectures: undefined,
            };
            onSaveCourse(nextCourse, false);
            setEditingLectureNo(null);
            setSyllabusNotice("✓ 기본 강의 목차로 복원되었습니다.");
            setTimeout(() => setSyllabusNotice(""), 3000);
          };

          const handleDownloadDefaultGuide = () => {
            const lines = [
              `==================================================`,
              `[${selectedCourse.title}] 표준 핵심 요약 교안`,
              `등록번호: ${selectedCourse.pqiNumber} | 지도교수: ${selectedCourse.instructor.name}`,
              `==================================================`,
              ``,
              `1. 과정 개요`,
              selectedCourse.summary,
              ``,
              `2. 핵심 실무 역량`,
              ...selectedCourse.coreCompetencies.map((c, i) => `  ${i + 1}) ${c}`),
              ``,
              `3. 주차별 커리큘럼`,
              ...selectedCourse.curriculum.flatMap((mod) => [
                `[${mod.week}] ${mod.title} (${mod.duration})`,
                ...mod.topics.map((t) => `   - ${t}`),
              ]),
              ``,
              `4. 전 차시 강의 목차 (총 ${lectures.length}강)`,
              ...lectures.map(
                (l) => `  제${l.lectureNo}강. ${l.title} (${l.duration})`
              ),
              ``,
              `※ 채움자격개발원 (CheumEdu) 무료 제공 표준 교안`,
            ];
            const blob = new Blob(["\uFEFF" + lines.join("\r\n")], {
              type: "text/plain;charset=utf-8",
            });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.style.display = "none";
            a.href = url;
            a.download = `${selectedCourse.title.replace(/[\\/:*?"<>|]/g, "_")}_표준_핵심_요약_교안.txt`;
            document.body.appendChild(a);
            a.click();
            setTimeout(() => {
              if (a.parentNode) document.body.removeChild(a);
              URL.revokeObjectURL(url);
            }, 10000);
          };

          const handlePanelMaterialUpload = async (e: React.FormEvent) => {
            e.preventDefault();
            setPanelMatMsg(null);

            if (panelMatType === "file") {
              if (!panelMatFile) {
                setPanelMatMsg({
                  type: "err",
                  text: "업로드할 파일을 먼저 선택해 주세요.",
                });
                return;
              }
              setPanelMatUploading(true);
              try {
                const uploaded = await uploadFilePersistent(
                  panelMatFile,
                  "materials"
                );
                onSaveMaterial({
                  id: `MAT-${Date.now()}`,
                  courseId: selectedCourse.id,
                  title: panelMatTitle.trim() || uploaded.fileName,
                  fileName: uploaded.fileName,
                  fileSize: uploaded.fileSize,
                  fileUrl: uploaded.url,
                  sourceType: "file",
                  category: panelMatCategory,
                  lectureNo:
                    panelMatScope === "lecture" ? safeCurrentNo : undefined,
                  uploadedAt: new Date().toLocaleDateString("ko-KR"),
                });
                setPanelMatTitle("");
                setPanelMatFile(null);
                if (panelMatFileRef.current) panelMatFileRef.current.value = "";
                setPanelMatMsg({
                  type: "ok",
                  text:
                    uploaded.warning ||
                    `✓ [${uploaded.fileName}] 자료가 강의 자료실에 영구 등록되었습니다!`,
                });
                setTimeout(() => setPanelMatMsg(null), 4000);
              } catch (err) {
                setPanelMatMsg({
                  type: "err",
                  text:
                    err instanceof Error
                      ? err.message
                      : "파일 업로드 중 오류가 발생했습니다.",
                });
              } finally {
                setPanelMatUploading(false);
              }
            } else {
              const trimmedUrl = panelMatUrl.trim();
              if (!trimmedUrl) {
                setPanelMatMsg({
                  type: "err",
                  text: "자료 링크(구글 드라이브, PDF 주소 등)를 입력해 주세요.",
                });
                return;
              }
              const normalizedUrl = /^https?:\/\//i.test(trimmedUrl)
                ? trimmedUrl
                : `https://${trimmedUrl}`;
              let domainLabel = "외부 링크 자료";
              try {
                domainLabel = new URL(normalizedUrl).hostname;
              } catch {
                // ignore
              }
              onSaveMaterial({
                id: `MAT-${Date.now()}`,
                courseId: selectedCourse.id,
                title: panelMatTitle.trim() || `${selectedCourse.title} 강의 자료`,
                fileName: domainLabel,
                fileSize: "링크(URL)",
                fileUrl: normalizedUrl,
                sourceType: "url",
                category: panelMatCategory,
                lectureNo:
                  panelMatScope === "lecture" ? safeCurrentNo : undefined,
                uploadedAt: new Date().toLocaleDateString("ko-KR"),
              });
              setPanelMatTitle("");
              setPanelMatUrl("");
              setPanelMatMsg({
                type: "ok",
                text: "✓ 외부 링크 자료가 강의 자료실에 즉시 등록되었습니다!",
              });
              setTimeout(() => setPanelMatMsg(null), 4000);
            }
          };

          const handleInlineVideoUpload = async () => {
            setInlineAdminMsg(null);
            let vUrl = "";
            let fName: string | undefined = undefined;
            let warnText: string | undefined = undefined;
            let detectedDur: {
              duration: string;
              durationSeconds: number;
              title?: string;
            } | null = null;

            if (inlineVideoType === "file") {
              if (!inlineVideoFile) {
                setInlineAdminMsg({
                  type: "err",
                  text: "업로드할 동영상 파일을 먼저 선택해 주세요.",
                });
                return;
              }
              setInlineVideoUploading(true);
              try {
                const [uploaded, durInfo] = await Promise.all([
                  uploadFilePersistent(inlineVideoFile, "videos"),
                  detectVideoDurationFromFile(inlineVideoFile),
                ]);
                vUrl = uploaded.url;
                fName = uploaded.fileName;
                warnText = uploaded.warning;
                detectedDur = durInfo;
              } catch (err) {
                setInlineAdminMsg({
                  type: "err",
                  text:
                    err instanceof Error
                      ? err.message
                      : "동영상 업로드 중 오류가 발생했습니다.",
                });
                setInlineVideoUploading(false);
                return;
              } finally {
                setInlineVideoUploading(false);
              }
            } else {
              if (!inlineVideoUrl.trim()) {
                setInlineAdminMsg({
                  type: "err",
                  text: "유튜브, 구글 드라이브 또는 동영상 URL을 입력해 주세요.",
                });
                return;
              }
              vUrl = inlineVideoUrl.trim();
              setInlineVideoUploading(true);
              try {
                detectedDur = await detectVideoDurationFromUrl(vUrl);
              } finally {
                setInlineVideoUploading(false);
              }
            }

            const finalTitle =
              inlineLectureTitle.trim() ||
              currentLectureItem?.title ||
              detectedDur?.title ||
              `[${selectedCourse.title}] 제${safeCurrentNo}강 실무 핵심 강의`;

            onSaveVideo({
              courseId: selectedCourse.id,
              lectureNo: safeCurrentNo,
              title: finalTitle,
              sourceType: inlineVideoType,
              videoUrl: vUrl,
              fileName: fName,
              duration: detectedDur?.duration,
              durationSeconds: detectedDur?.durationSeconds,
              updatedAt: new Date().toLocaleTimeString("ko-KR", {
                hour: "2-digit",
                minute: "2-digit",
              }),
            });

            // Sync custom title if entered
            if (inlineLectureTitle.trim()) {
              const nextLectures = lectures.map((l) =>
                l.lectureNo === safeCurrentNo
                  ? {
                      ...l,
                      title: inlineLectureTitle.trim(),
                      duration: detectedDur?.duration || l.duration,
                      durationSeconds:
                        detectedDur?.durationSeconds ?? l.durationSeconds,
                    }
                  : l
              );
              onSaveCourse(
                {
                  ...selectedCourse,
                  lectures: nextLectures,
                  lectureCount: nextLectures.length,
                },
                false
              );
            }

            setInlineVideoUrl("");
            setInlineVideoFile(null);
            setInlineLectureTitle("");
            if (inlineVideoFileRef.current) inlineVideoFileRef.current.value = "";
            const durText = detectedDur?.duration
              ? ` (자동 계산 시간: ${detectedDur.duration})`
              : "";
            setInlineAdminMsg({
              type: "ok",
              text:
                warnText ||
                `✓ 제${safeCurrentNo}강 강의 영상이 상단 플레이어에 즉시 적용되었습니다!${durText}`,
            });
            setTimeout(() => setInlineAdminMsg(null), 4500);
          };

          const handleInlineMaterialUpload = async () => {
            setInlineAdminMsg(null);
            if (inlineMaterialType === "file") {
              if (!inlineMaterialFile) {
                setInlineAdminMsg({
                  type: "err",
                  text: "업로드할 강의 자료 파일을 먼저 선택해 주세요.",
                });
                return;
              }
              setInlineMaterialUploading(true);
              try {
                const uploaded = await uploadFilePersistent(
                  inlineMaterialFile,
                  "materials"
                );
                onSaveMaterial({
                  id: `MAT-${Date.now()}`,
                  courseId: selectedCourse.id,
                  title: inlineMaterialTitle.trim() || uploaded.fileName,
                  fileName: uploaded.fileName,
                  fileSize: uploaded.fileSize,
                  fileUrl: uploaded.url,
                  sourceType: "file",
                  category: inlineMaterialCategory,
                  lectureNo:
                    inlineMaterialScope === "lecture"
                      ? safeCurrentNo
                      : undefined,
                  uploadedAt: new Date().toLocaleDateString("ko-KR"),
                });
                setInlineMaterialTitle("");
                setInlineMaterialFile(null);
                if (inlineMaterialFileRef.current)
                  inlineMaterialFileRef.current.value = "";
                setInlineAdminMsg({
                  type: "ok",
                  text:
                    uploaded.warning ||
                    `✓ [${uploaded.fileName}] 자료가 우측 강의 자료실에 영구 등록되었습니다!`,
                });
                setTimeout(() => setInlineAdminMsg(null), 4000);
              } catch (err) {
                setInlineAdminMsg({
                  type: "err",
                  text:
                    err instanceof Error
                      ? err.message
                      : "자료 업로드 중 오류가 발생했습니다.",
                });
              } finally {
                setInlineMaterialUploading(false);
              }
            } else {
              const trimmedUrl = inlineMaterialUrl.trim();
              if (!trimmedUrl) {
                setInlineAdminMsg({
                  type: "err",
                  text: "자료 링크(구글 드라이브, PDF 주소 등)를 입력해 주세요.",
                });
                return;
              }
              const normalizedUrl = /^https?:\/\//i.test(trimmedUrl)
                ? trimmedUrl
                : `https://${trimmedUrl}`;
              let domainLabel = "외부 링크";
              try {
                domainLabel = new URL(normalizedUrl).hostname;
              } catch {
                // ignore
              }
              onSaveMaterial({
                id: `MAT-${Date.now()}`,
                courseId: selectedCourse.id,
                title:
                  inlineMaterialTitle.trim() || `${selectedCourse.title} 교안 자료`,
                fileName: domainLabel,
                fileSize: "링크(URL)",
                fileUrl: normalizedUrl,
                sourceType: "url",
                category: inlineMaterialCategory,
                lectureNo:
                  inlineMaterialScope === "lecture" ? safeCurrentNo : undefined,
                uploadedAt: new Date().toLocaleDateString("ko-KR"),
              });
              setInlineMaterialTitle("");
              setInlineMaterialUrl("");
              setInlineAdminMsg({
                type: "ok",
                text: "✓ 외부 링크 자료가 우측 강의 자료실에 등록되었습니다!",
              });
              setTimeout(() => setInlineAdminMsg(null), 4000);
            }
          };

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
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-full bg-[#0F766E] text-xs font-extrabold">
                        나의 강의실 · 제{safeCurrentNo}강 학습 중
                      </span>
                      {currentLectureItem?.weekLabel && (
                        <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-emerald-200 text-[11px] font-bold">
                          {currentLectureItem.weekLabel}
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-emerald-300 font-bold">
                      지도교수: {selectedCourse.instructor.name} ·{" "}
                      {activeUploadedVideo
                        ? activeUploadedVideo.sourceType === "file"
                          ? `업로드 영상 (${activeUploadedVideo.fileName || "파일"})`
                          : parsedVideo?.providerLabel || "외부 링크 연동 영상"
                        : "1080p FHD 기본 강의"}
                    </span>
                  </div>

                  {/* Render Real Uploaded Video or YouTube/GoogleDrive/Vimeo Embed if Present */}
                  {activeUploadedVideo && parsedVideo ? (
                    <div className="space-y-3">
                      <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black border border-white/15">
                        {parsedVideo.kind === "iframe" ? (
                          <iframe
                            src={parsedVideo.src}
                            title={activeUploadedVideo.title}
                            className="w-full h-full"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          />
                        ) : (
                          <video
                            key={parsedVideo.src}
                            src={parsedVideo.src}
                            controls
                            onLoadedMetadata={(e) => {
                              const sec = Math.round(e.currentTarget.duration);
                              if (
                                Number.isFinite(sec) &&
                                sec > 0 &&
                                activeUploadedVideo &&
                                activeUploadedVideo.durationSeconds !== sec
                              ) {
                                onSaveVideo({
                                  ...activeUploadedVideo,
                                  duration: formatDurationSeconds(sec),
                                  durationSeconds: sec,
                                });
                              }
                            }}
                            className="w-full h-full object-contain"
                          />
                        )}
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1">
                        <span className="font-extrabold text-white">
                          제{safeCurrentNo}강. {currentLectureItem?.title || activeUploadedVideo.title}
                        </span>
                        <span className="text-emerald-400 font-bold">
                          {activeUploadedVideo.duration
                            ? `재생시간 ${activeUploadedVideo.duration} · `
                            : ""}
                          업로드 시각: {activeUploadedVideo.updatedAt}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div className="py-8 text-center space-y-3">
                        <PlayCircle className="w-14 h-14 text-[#10B981] mx-auto animate-pulse" />
                        <h2 className="text-xl sm:text-2xl font-extrabold">
                          [{selectedCourse.title}] 제{safeCurrentNo}강.{" "}
                          {currentLectureItem?.title || "실무 핵심 강의"}
                        </h2>
                        <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto">
                          {currentLectureItem?.subtitle ||
                            selectedCourse.curriculum[
                              Math.min(
                                Math.floor((safeCurrentNo - 1) / 5),
                                selectedCourse.curriculum.length - 1
                              )
                            ]?.title}
                        </p>
                      </div>

                      {/* Player Controls */}
                      <div className="mt-4 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-2">
                          <Volume2 className="w-4 h-4 text-[#10B981]" />
                          <span>
                            {getEffectiveLectureDuration(currentLectureItem)
                              ? `재생시간 ${getEffectiveLectureDuration(currentLectureItem)} (자동 출석인정)`
                              : "영상 업로드 시 재생시간이 자동 계산됩니다"}
                          </span>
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
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
                      <span className="text-slate-800 dark:text-white">
                        현재 나의 수강 진도율 ({validCompletedCount} / {totalLectures}강 완료)
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-[#0F766E] dark:text-[#10B981] text-sm">
                          {progressPercent}% 달성{" "}
                          {progressPercent >= 80
                            ? "(시험 응시 가능!)"
                            : "(80% 이상 시 시험 응시 가능)"}
                        </span>
                        {user?.isAdmin && (
                          <button
                            type="button"
                            onClick={() =>
                              setCompletedLectures(
                                validCompletedCount >= totalLectures
                                  ? [1]
                                  : lectures.map((l) => l.lectureNo)
                              )
                            }
                            className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-200"
                            title="관리자용 진도율 테스트 토글"
                          >
                            {validCompletedCount >= totalLectures
                              ? "진도초기화"
                              : "전체완료(테스트)"}
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#0F766E] to-[#10B981] rounded-full transition-all"
                        style={{
                          width: `${Math.min(100, progressPercent)}%`,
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
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-black/5 dark:border-white/10">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-extrabold flex items-center gap-1">
                        <Video className="w-3.5 h-3.5" />
                        최고관리자 전용
                      </span>
                      <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                        [{selectedCourse.title}] 제{safeCurrentNo}강 영상 및 강의자료 직접 업로드
                      </h3>
                    </div>
                    <div className="flex items-center gap-2">
                      {onOpenAdminModal && (
                        <button
                          type="button"
                          onClick={() => onOpenAdminModal("lecture-manager")}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold"
                        >
                          <ListOrdered className="w-3.5 h-3.5 text-emerald-400" />
                          <span>전체 목차·자료 통합 관리</span>
                        </button>
                      )}
                      {activeUploadedVideo && (
                        <button
                          type="button"
                          onClick={() =>
                            onDeleteVideo(selectedCourse.id, safeCurrentNo)
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500/10 text-rose-600 text-xs font-extrabold"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>현재 차시 영상 초기화</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {/* Left: Upload Lecture Video (File or Link) */}
                    <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-black/10 space-y-3">
                      <div className="text-xs font-extrabold text-slate-800 dark:text-white flex items-center justify-between gap-2">
                        <span>1. 제{safeCurrentNo}강 강의 영상 등록</span>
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
                            링크(URL) 등록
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
                        placeholder={`제${safeCurrentNo}강 제목 수정 (비우면 기존 목차 제목 유지)`}
                        className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-black/10 text-xs"
                      />

                      {inlineVideoType === "url" ? (
                        <div key="inline-vid-url-wrap" className="space-y-1">
                          <input
                            key="inline-vid-url"
                            type="url"
                            value={inlineVideoUrl}
                            onChange={(e) => setInlineVideoUrl(e.target.value)}
                            placeholder="유튜브 / 구글드라이브 / Vimeo / MP4 주소 입력"
                            className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-black/10 text-xs font-mono"
                          />
                          <p className="text-[10px] text-slate-400">
                            * YouTube(youtu.be, watch, shorts), Google 드라이브 공유링크 자동 재생 지원
                          </p>
                        </div>
                      ) : (
                        <div key="inline-vid-file-wrap" className="space-y-1">
                          <input
                            key="inline-vid-file"
                            ref={inlineVideoFileRef}
                            type="file"
                            accept="video/*"
                            onChange={(e) =>
                              setInlineVideoFile(e.target.files?.[0] || null)
                            }
                            className="w-full text-xs file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-extrabold file:bg-[#0F766E]/10 file:text-[#0F766E]"
                          />
                          {inlineVideoFile && (
                            <p className="text-[10px] font-bold text-[#0F766E]">
                              선택됨: {inlineVideoFile.name} (
                              {(inlineVideoFile.size / (1024 * 1024)).toFixed(2)} MB)
                            </p>
                          )}
                        </div>
                      )}

                      <button
                        type="button"
                        disabled={inlineVideoUploading}
                        onClick={handleInlineVideoUpload}
                        className="w-full py-2.5 rounded-xl bg-[#0F766E] hover:bg-teal-800 disabled:opacity-60 text-white text-xs font-extrabold flex items-center justify-center gap-1.5"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>
                          {inlineVideoUploading
                            ? "동영상 서버 저장 중..."
                            : `제${safeCurrentNo}강 영상 즉시 적용하기`}
                        </span>
                      </button>
                    </div>

                    {/* Right: Upload Course Material (File OR Link URL) */}
                    <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-black/10 space-y-3 flex flex-col justify-between">
                      <div className="space-y-2.5">
                        <div className="text-xs font-extrabold text-slate-800 dark:text-white flex items-center justify-between gap-2">
                          <span>2. 강의 자료실(교안·기출) 추가</span>
                          <div className="flex gap-1">
                            <button
                              type="button"
                              onClick={() => setInlineMaterialType("file")}
                              className={`px-2 py-1 rounded text-[11px] font-extrabold ${
                                inlineMaterialType === "file"
                                  ? "bg-emerald-600 text-white"
                                  : "bg-slate-100 dark:bg-slate-800 text-slate-500"
                              }`}
                            >
                              파일 업로드
                            </button>
                            <button
                              type="button"
                              onClick={() => setInlineMaterialType("url")}
                              className={`px-2 py-1 rounded text-[11px] font-extrabold ${
                                inlineMaterialType === "url"
                                  ? "bg-emerald-600 text-white"
                                  : "bg-slate-100 dark:bg-slate-800 text-slate-500"
                              }`}
                            >
                              링크(URL)
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-1.5">
                          <select
                            value={inlineMaterialCategory}
                            onChange={(e) =>
                              setInlineMaterialCategory(
                                e.target.value as NonNullable<
                                  UploadedCourseMaterial["category"]
                                >
                              )
                            }
                            className="px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-black/10 text-[11px] font-bold"
                          >
                            <option value="교안 PDF">교안 PDF</option>
                            <option value="기출문제">기출문제</option>
                            <option value="실습·워크북">실습·워크북</option>
                            <option value="참고 링크">참고 링크</option>
                          </select>
                          <select
                            value={inlineMaterialScope}
                            onChange={(e) =>
                              setInlineMaterialScope(
                                e.target.value as "course" | "lecture"
                              )
                            }
                            className="px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-black/10 text-[11px] font-bold"
                          >
                            <option value="course">과정 전체 공통</option>
                            <option value="lecture">
                              제{safeCurrentNo}강 전용
                            </option>
                          </select>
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

                        {inlineMaterialType === "file" ? (
                          <div key="inline-mat-file-wrap" className="space-y-1">
                            <input
                              key="inline-mat-file"
                              ref={inlineMaterialFileRef}
                              type="file"
                              accept=".pdf,.doc,.docx,.ppt,.pptx,.hwp,.hwpx,.zip,.xlsx,.xls,.txt,.png,.jpg,.jpeg"
                              onChange={(e) =>
                                setInlineMaterialFile(
                                  e.target.files?.[0] || null
                                )
                              }
                              className="w-full text-xs file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-extrabold file:bg-emerald-500/15 file:text-emerald-700"
                            />
                            {inlineMaterialFile && (
                              <p className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                                선택됨: {inlineMaterialFile.name}
                              </p>
                            )}
                          </div>
                        ) : (
                          <input
                            key="inline-mat-url"
                            type="url"
                            value={inlineMaterialUrl}
                            onChange={(e) =>
                              setInlineMaterialUrl(e.target.value)
                            }
                            placeholder="구글 드라이브 공유링크 또는 PDF URL 입력"
                            className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-black/10 text-xs font-mono"
                          />
                        )}
                      </div>

                      <button
                        type="button"
                        disabled={inlineMaterialUploading}
                        onClick={handleInlineMaterialUpload}
                        className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs font-extrabold flex items-center justify-center gap-1.5"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>
                          {inlineMaterialUploading
                            ? "강의 자료 저장 중..."
                            : inlineMaterialType === "file"
                            ? "강의 자료 파일 업로드하기"
                            : "강의 자료 링크 등록하기"}
                        </span>
                      </button>
                    </div>
                  </div>

                  {inlineAdminMsg && (
                    <p
                      className={`text-xs font-extrabold p-2.5 rounded-xl ${
                        inlineAdminMsg.type === "ok"
                          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                          : "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                      }`}
                    >
                      {inlineAdminMsg.text}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Right: Uploaded Course Materials & Editable Lecture Syllabus */}
            <div className="lg:col-span-4 space-y-4">
              {/* Uploaded Course Materials Box (With Direct Admin Upload & Edit!) */}
              <div className="bento-card p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-[#0F766E] dark:text-[#10B981]" />
                    <span>강의 자료실 (교안 · 기출문제)</span>
                  </h3>
                  {user?.isAdmin ? (
                    <button
                      type="button"
                      onClick={() =>
                        setShowMaterialPanelUploader((prev) => !prev)
                      }
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold inline-flex items-center gap-1 transition-colors ${
                        showMaterialPanelUploader
                          ? "bg-slate-800 text-white"
                          : "bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm"
                      }`}
                    >
                      {showMaterialPanelUploader ? (
                        <>
                          <X className="w-3 h-3" />
                          <span>닫기</span>
                        </>
                      ) : (
                        <>
                          <FolderUp className="w-3.5 h-3.5" />
                          <span>자료 올리기</span>
                        </>
                      )}
                    </button>
                  ) : (
                    <span className="text-[11px] font-bold text-emerald-600">
                      무료 다운로드
                    </span>
                  )}
                </div>

                {/* Direct Inline Material Uploader inside Material Room */}
                {user?.isAdmin && showMaterialPanelUploader && (
                  <form
                    onSubmit={handlePanelMaterialUpload}
                    className="p-3.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-500/30 space-y-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-extrabold text-emerald-900 dark:text-emerald-300 text-[11px]">
                        새 강의 자료 등록
                      </span>
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => setPanelMatType("file")}
                          className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
                            panelMatType === "file"
                              ? "bg-emerald-600 text-white"
                              : "bg-white dark:bg-slate-800 text-slate-600"
                          }`}
                        >
                          파일 업로드
                        </button>
                        <button
                          type="button"
                          onClick={() => setPanelMatType("url")}
                          className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
                            panelMatType === "url"
                              ? "bg-emerald-600 text-white"
                              : "bg-white dark:bg-slate-800 text-slate-600"
                          }`}
                        >
                          링크(URL)
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5">
                      <select
                        value={panelMatCategory}
                        onChange={(e) =>
                          setPanelMatCategory(
                            e.target.value as NonNullable<
                              UploadedCourseMaterial["category"]
                            >
                          )
                        }
                        className="px-2 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-black/10 text-[11px] font-bold"
                      >
                        <option value="교안 PDF">교안 PDF</option>
                        <option value="기출문제">기출문제</option>
                        <option value="실습·워크북">실습·워크북</option>
                        <option value="참고 링크">참고 링크</option>
                      </select>
                      <select
                        value={panelMatScope}
                        onChange={(e) =>
                          setPanelMatScope(
                            e.target.value as "course" | "lecture"
                          )
                        }
                        className="px-2 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-black/10 text-[11px] font-bold"
                      >
                        <option value="course">과정 전체 공통</option>
                        <option value="lecture">제{safeCurrentNo}강 전용</option>
                      </select>
                    </div>

                    <input
                      type="text"
                      value={panelMatTitle}
                      onChange={(e) => setPanelMatTitle(e.target.value)}
                      placeholder="자료 제목 (예: 핵심 요약 교안 / 기출문제)"
                      className="w-full px-2.5 py-2 rounded-lg bg-white dark:bg-slate-900 border border-black/10 text-xs"
                    />

                    {panelMatType === "file" ? (
                      <input
                        key="panel-mat-file"
                        ref={panelMatFileRef}
                        type="file"
                        accept=".pdf,.doc,.docx,.ppt,.pptx,.hwp,.hwpx,.zip,.xlsx,.xls,.txt,.png,.jpg,.jpeg"
                        onChange={(e) =>
                          setPanelMatFile(e.target.files?.[0] || null)
                        }
                        className="w-full text-[11px] file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-[11px] file:font-extrabold file:bg-emerald-600 file:text-white"
                      />
                    ) : (
                      <input
                        key="panel-mat-url"
                        type="url"
                        value={panelMatUrl}
                        onChange={(e) => setPanelMatUrl(e.target.value)}
                        placeholder="구글 드라이브 공유링크 또는 파일 URL"
                        className="w-full px-2.5 py-2 rounded-lg bg-white dark:bg-slate-900 border border-black/10 text-xs font-mono"
                      />
                    )}

                    {panelMatMsg && (
                      <p
                        className={`text-[11px] font-extrabold ${
                          panelMatMsg.type === "ok"
                            ? "text-emerald-700 dark:text-emerald-300"
                            : "text-rose-600 dark:text-rose-400"
                        }`}
                      >
                        {panelMatMsg.text}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={panelMatUploading}
                      className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs font-extrabold inline-flex items-center justify-center gap-1"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>
                        {panelMatUploading
                          ? "저장 중..."
                          : "자료실에 즉시 등록"}
                      </span>
                    </button>
                  </form>
                )}

                <div className="space-y-2">
                  {/* Default Course Textbook (Working Download + Real Delete Button!) */}
                  {!selectedCourse.hideDefaultMaterial && (
                    <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-black/5 flex items-center justify-between gap-2 text-xs">
                      <div className="min-w-0">
                        <div className="font-bold text-slate-800 dark:text-slate-100 truncate">
                          [{selectedCourse.title}] 표준 핵심 요약 교안
                        </div>
                        <div className="text-[10px] text-slate-400">
                          기본 제공 커리큘럼 요약 교안 (.txt)
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={handleDownloadDefaultGuide}
                          className="px-2.5 py-1.5 rounded-lg bg-[#0F766E]/10 hover:bg-[#0F766E]/20 text-[#0F766E] dark:text-emerald-300 font-extrabold text-[11px] inline-flex items-center gap-1"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>받기</span>
                        </button>
                        {user?.isAdmin && (
                          <button
                            type="button"
                            onClick={() => {
                              if (
                                confirm(
                                  "기본 샘플 교안을 강의 자료실에서 삭제하시겠습니까?"
                                )
                              ) {
                                onSaveCourse(
                                  {
                                    ...selectedCourse,
                                    hideDefaultMaterial: true,
                                  },
                                  false
                                );
                              }
                            }}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg"
                            title="기본 샘플 교안 삭제"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Admin Uploaded Custom Materials */}
                  {courseMaterials.map((mat) => {
                    const normalized = normalizeExternalMaterialUrl(mat.fileUrl);
                    const isEditingThis = editingMaterialId === mat.id;

                    if (isEditingThis && user?.isAdmin) {
                      return (
                        <div
                          key={mat.id}
                          className="p-3 rounded-xl bg-amber-50/80 dark:bg-slate-800 border border-amber-400/50 space-y-2 text-xs"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-extrabold text-amber-800 dark:text-amber-300 text-[11px]">
                              자료 정보 수정
                            </span>
                            <button
                              type="button"
                              onClick={() => setEditingMaterialId(null)}
                              className="text-slate-400 hover:text-slate-700"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <input
                            type="text"
                            value={editMatTitle}
                            onChange={(e) => setEditMatTitle(e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-black/10 text-xs font-bold"
                            placeholder="자료 제목"
                          />
                          <div className="grid grid-cols-2 gap-1.5">
                            <select
                              value={editMatCategory}
                              onChange={(e) =>
                                setEditMatCategory(
                                  e.target.value as NonNullable<
                                    UploadedCourseMaterial["category"]
                                  >
                                )
                              }
                              className="px-2 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-black/10 text-[11px] font-bold"
                            >
                              <option value="교안 PDF">교안 PDF</option>
                              <option value="기출문제">기출문제</option>
                              <option value="실습·워크북">실습·워크북</option>
                              <option value="참고 링크">참고 링크</option>
                            </select>
                            <button
                              type="button"
                              onClick={() => {
                                onUpdateMaterial({
                                  ...mat,
                                  title: editMatTitle.trim() || mat.title,
                                  category: editMatCategory,
                                  fileUrl:
                                    mat.sourceType === "url" && editMatUrl.trim()
                                      ? editMatUrl.trim()
                                      : mat.fileUrl,
                                });
                                setEditingMaterialId(null);
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-[#0F766E] text-white text-[11px] font-extrabold inline-flex items-center justify-center gap-1"
                            >
                              <Save className="w-3 h-3" />
                              <span>저장</span>
                            </button>
                          </div>
                          {mat.sourceType === "url" && (
                            <input
                              type="url"
                              value={editMatUrl}
                              onChange={(e) => setEditMatUrl(e.target.value)}
                              className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-black/10 text-[11px] font-mono"
                              placeholder="링크 URL"
                            />
                          )}
                        </div>
                      );
                    }

                    return (
                      <div
                        key={mat.id}
                        className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1 mb-0.5">
                            <span className="px-1.5 py-0.5 rounded bg-emerald-600/15 text-emerald-800 dark:text-emerald-300 text-[10px] font-extrabold">
                              {mat.category || "교안 자료"}
                            </span>
                            {mat.lectureNo && (
                              <span className="px-1.5 py-0.5 rounded bg-[#0F766E]/15 text-[#0F766E] dark:text-emerald-300 text-[10px] font-extrabold">
                                제{mat.lectureNo}강
                              </span>
                            )}
                          </div>
                          <div className="font-extrabold text-emerald-950 dark:text-emerald-200 truncate">
                            {mat.title}
                          </div>
                          <div className="text-[10px] text-emerald-700 dark:text-emerald-400 truncate">
                            {mat.fileName} ({mat.fileSize}) · {mat.uploadedAt}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          {normalized.isExternal ? (
                            <a
                              href={normalized.viewUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-[11px] inline-flex items-center gap-1"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span>열기</span>
                            </a>
                          ) : (
                            <a
                              href={normalized.downloadUrl}
                              download={mat.fileName}
                              className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-[11px] inline-flex items-center gap-1"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>받기</span>
                            </a>
                          )}
                          {user?.isAdmin && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingMaterialId(mat.id);
                                  setEditMatTitle(mat.title);
                                  setEditMatUrl(mat.fileUrl);
                                  setEditMatCategory(mat.category || "교안 PDF");
                                }}
                                className="p-1.5 text-slate-600 hover:text-[#0F766E] hover:bg-white rounded-lg"
                                title="자료 수정"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (confirm(`"${mat.title}" 자료를 삭제하시겠습니까?`)) {
                                    onDeleteMaterial(mat.id);
                                  }
                                }}
                                className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                                title="자료 삭제"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {courseMaterials.length === 0 &&
                    selectedCourse.hideDefaultMaterial && (
                      <p className="text-xs text-slate-400 text-center py-3">
                        등록된 강의 자료가 없습니다.
                      </p>
                    )}
                </div>
              </div>

              {/* Editable Lecture Syllabus List */}
              <div className="bento-card p-5 space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                      전 차시 강의 목차 (총 {lectures.length}강)
                    </h3>
                    {totalVideoTimeLabel && (
                      <span className="text-[11px] font-bold text-[#0F766E] dark:text-emerald-400">
                        총 등록 영상시간: {totalVideoTimeLabel} (자동 합산)
                      </span>
                    )}
                  </div>
                  {user?.isAdmin ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={handleAddLecture}
                        className="px-2.5 py-1 rounded-lg bg-[#0F766E]/10 hover:bg-[#0F766E]/20 text-[#0F766E] dark:text-emerald-300 text-[11px] font-extrabold inline-flex items-center gap-1"
                        title="새 차시 추가"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>차시 추가</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsEditingSyllabus((prev) => !prev);
                          if (isEditingSyllabus) setEditingLectureNo(null);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold inline-flex items-center gap-1 transition-colors ${
                          isEditingSyllabus
                            ? "bg-amber-500 text-slate-950"
                            : "bg-slate-900 hover:bg-slate-700 text-white"
                        }`}
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>{isEditingSyllabus ? "편집 완료" : "목차 편집"}</span>
                      </button>
                    </div>
                  ) : (
                    <span className="text-[11px] font-bold text-slate-400">
                      클릭 시 재생
                    </span>
                  )}
                </div>

                {/* Admin Syllabus Toolbar when in edit mode */}
                {user?.isAdmin && isEditingSyllabus && (
                  <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="font-extrabold text-amber-900 dark:text-amber-300">
                      목차 편집 모드 (각 차시 제목·시간·순서 수정 가능)
                    </span>
                    <div className="flex items-center gap-1.5">
                      {onOpenAdminModal && (
                        <button
                          type="button"
                          onClick={() => onOpenAdminModal("lecture-manager")}
                          className="px-2 py-1 rounded bg-white dark:bg-slate-800 border border-black/10 font-bold text-slate-700 dark:text-slate-200 hover:text-[#0F766E]"
                        >
                          일괄 편집
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleResetSyllabus}
                        className="px-2 py-1 rounded bg-white dark:bg-slate-800 border border-black/10 font-bold text-slate-600 dark:text-slate-300 inline-flex items-center gap-1 hover:text-rose-600"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>초기화</span>
                      </button>
                    </div>
                  </div>
                )}

                {syllabusNotice && (
                  <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-[11px] font-extrabold text-emerald-800 dark:text-emerald-300">
                    {syllabusNotice}
                  </div>
                )}

                <div className="space-y-1.5 max-h-[430px] overflow-y-auto pr-1 pb-24">
                  {lectures.map((lec, idx) => {
                    const lecNo = lec.lectureNo;
                    const isDone = completedLectures.includes(lecNo);
                    const isCurrent = safeCurrentNo === lecNo;
                    const customVid = uploadedVideos.find(
                      (v) =>
                        v.courseId === selectedCourse.id &&
                        v.lectureNo === lecNo
                    );
                    const autoDuration = getEffectiveLectureDuration(lec);
                    const isEditingRow =
                      user?.isAdmin && editingLectureNo === lecNo;

                    if (isEditingRow) {
                      return (
                        <div
                          key={`edit-${lecNo}`}
                          className="p-3 rounded-xl bg-amber-50/90 dark:bg-slate-800 border-2 border-amber-500/60 space-y-2 text-xs"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-extrabold text-amber-900 dark:text-amber-300">
                              제{lecNo}강 목차 수정
                            </span>
                            <button
                              type="button"
                              onClick={() => setEditingLectureNo(null)}
                              className="p-1 text-slate-400 hover:text-slate-700"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <input
                            type="text"
                            value={editLecTitle}
                            onChange={(e) => setEditLecTitle(e.target.value)}
                            placeholder="강의 제목 입력"
                            className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-black/15 text-xs font-extrabold"
                          />
                          <input
                            type="text"
                            value={editLecSubtitle}
                            onChange={(e) => setEditLecSubtitle(e.target.value)}
                            placeholder="학습 내용 요약 / 부제 (선택)"
                            className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-black/10 text-[11px]"
                          />
                          <div className="grid grid-cols-2 gap-1.5 items-center">
                            <input
                              type="text"
                              value={editLecWeek}
                              onChange={(e) => setEditLecWeek(e.target.value)}
                              placeholder="주차 (예: 1주차)"
                              className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-black/10 text-[11px]"
                            />
                            <div className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-900/70 border border-black/5 text-[11px] font-bold text-slate-500 dark:text-slate-400 truncate">
                              ⏱ {autoDuration || "영상 등록 시 자동계산"}
                            </div>
                          </div>
                          <div className="flex items-center justify-between pt-1">
                            <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={editLecFreeSample}
                                onChange={(e) =>
                                  setEditLecFreeSample(e.target.checked)
                                }
                                className="accent-[#0F766E]"
                              />
                              <span>무료샘플 표기</span>
                            </label>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => setEditingLectureNo(null)}
                                className="px-2.5 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-bold"
                              >
                                취소
                              </button>
                              <button
                                type="button"
                                onClick={handleCommitLectureEdit}
                                className="px-3 py-1.5 rounded-lg bg-[#0F766E] hover:bg-teal-800 text-white text-[11px] font-extrabold inline-flex items-center gap-1"
                              >
                                <Save className="w-3 h-3" />
                                <span>저장</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={`lec-${lecNo}-${lec.title.slice(0, 16)}`}
                        className={`w-full p-2.5 rounded-xl border text-left text-xs flex items-center justify-between gap-2 transition-all ${
                          isCurrent
                            ? "bg-[#0F766E] text-white border-[#0F766E] font-extrabold"
                            : "bg-slate-50 dark:bg-slate-800/60 border-black/5 text-slate-700 dark:text-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setCurrentLectureNo(lecNo);
                            if (!completedLectures.includes(lecNo)) {
                              setCompletedLectures((prev) => [...prev, lecNo]);
                            }
                          }}
                          className="min-w-0 flex-1 text-left"
                        >
                          <div className="flex items-center gap-1.5">
                            <span className="truncate block">
                              제{lecNo}강. {lec.title}
                            </span>
                            {lec.isFreeSample && (
                              <span
                                className={`px-1.5 py-0.2 rounded text-[9px] font-black shrink-0 ${
                                  isCurrent
                                    ? "bg-white/20 text-white"
                                    : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                                }`}
                              >
                                샘플
                              </span>
                            )}
                          </div>
                          <div
                            className={`text-[10px] mt-0.5 flex items-center gap-2 ${
                              isCurrent
                                ? "text-emerald-100"
                                : "text-slate-400"
                            }`}
                          >
                            {lec.weekLabel && <span>{lec.weekLabel}</span>}
                            <span>
                              {autoDuration
                                ? `⏱ ${autoDuration}`
                                : customVid
                                ? "⏱ 재생 시 자동계산"
                                : "영상 미등록"}
                            </span>
                            {customVid && (
                              <span
                                className={`font-bold ${
                                  isCurrent
                                    ? "text-emerald-200"
                                    : "text-emerald-600 dark:text-emerald-400"
                                }`}
                              >
                                ★ 영상등록됨
                              </span>
                            )}
                          </div>
                        </button>

                        <div className="flex items-center gap-0.5 shrink-0">
                          {user?.isAdmin && isEditingSyllabus ? (
                            <>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  handleMoveLectureTo(idx, 0);
                                }}
                                disabled={idx === 0}
                                className={`p-1 rounded disabled:opacity-25 ${
                                  isCurrent
                                    ? "hover:bg-white/20 text-white"
                                    : "hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
                                }`}
                                title="맨 위로 한 번에 이동"
                              >
                                <ChevronsUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  handleMoveLectureTo(idx, idx - 1);
                                }}
                                disabled={idx === 0}
                                className={`p-1 rounded disabled:opacity-25 ${
                                  isCurrent
                                    ? "hover:bg-white/20 text-white"
                                    : "hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
                                }`}
                                title="한 칸 위로 이동"
                              >
                                <ChevronUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  handleMoveLectureTo(idx, idx + 1);
                                }}
                                disabled={idx === lectures.length - 1}
                                className={`p-1 rounded disabled:opacity-25 ${
                                  isCurrent
                                    ? "hover:bg-white/20 text-white"
                                    : "hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
                                }`}
                                title="한 칸 아래로 이동"
                              >
                                <ChevronDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  handleMoveLectureTo(idx, lectures.length - 1);
                                }}
                                disabled={idx === lectures.length - 1}
                                className={`p-1 rounded disabled:opacity-25 ${
                                  isCurrent
                                    ? "hover:bg-white/20 text-white"
                                    : "hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
                                }`}
                                title="맨 아래로 한 번에 이동"
                              >
                                <ChevronsDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  startEditLecture(lec);
                                }}
                                className={`p-1 rounded ${
                                  isCurrent
                                    ? "hover:bg-white/20 text-white"
                                    : "hover:bg-emerald-100 text-[#0F766E]"
                                }`}
                                title="차시 수정"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  handleDeleteLecture(lecNo);
                                }}
                                className={`p-1 rounded ${
                                  isCurrent
                                    ? "hover:bg-white/20 text-rose-200"
                                    : "hover:bg-rose-100 text-rose-500"
                                }`}
                                title="차시 삭제"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          ) : (
                            <>
                              {user?.isAdmin && (
                                <button
                                  type="button"
                                  onClick={() => startEditLecture(lec)}
                                  className={`p-1 rounded transition-colors ${
                                    isCurrent
                                      ? "hover:bg-white/20 text-emerald-100"
                                      : "hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 hover:text-[#0F766E]"
                                  }`}
                                  title={`제${lecNo}강 제목·내용 수정`}
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                              )}
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                                  isCurrent
                                    ? "bg-white text-[#0F766E]"
                                    : isDone
                                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                                    : "bg-slate-200 dark:bg-slate-700 text-slate-600"
                                }`}
                              >
                                {isCurrent
                                  ? "재생중"
                                  : isDone
                                  ? "수강완료"
                                  : "수강하기"}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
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
                <div className="flex flex-wrap items-center gap-2">
                  {user?.isAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        setExamDraftQuestions(selectedCourse.sampleQuestions);
                        setIsEditingExam((prev) => !prev);
                        setExamEditorMsg("");
                      }}
                      className={`px-3.5 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors ${
                        isEditingExam
                          ? "bg-amber-500 text-slate-950"
                          : "bg-emerald-600 hover:bg-emerald-500 text-white"
                      }`}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>
                        {isEditingExam
                          ? "문항 편집 닫기"
                          : "최고관리자: 시험 문항 편집"}
                      </span>
                    </button>
                  )}
                  <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs sm:text-sm font-extrabold">
                    <Clock className="w-4 h-4 text-[#10B981]" />
                    <span>남은 시험시간: 58분 40초</span>
                  </div>
                </div>
              </div>

              {/* Admin Inline CBT Exam Editor */}
              {user?.isAdmin && isEditingExam && (
                <div className="my-6 p-5 rounded-2xl bg-amber-50/70 dark:bg-slate-800/80 border-2 border-amber-500/40 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-extrabold text-amber-800 dark:text-amber-300 block">
                        최고관리자 전용 · CBT 출제 문항 관리
                      </span>
                      <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                        [{selectedCourse.title}] 시험 문항 편집 (총 {examDraftQuestions.length}문항 · 합격기준 {siteSettings.passScore}점)
                      </h3>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const nextNo = examDraftQuestions.length + 1;
                          setExamDraftQuestions((prev) => [
                            ...prev,
                            {
                              no: nextNo,
                              question: `${selectedCourse.title} 관련 신규 출제 문항 ${nextNo}`,
                              options: [
                                "보기 1 내용을 입력하세요",
                                "보기 2 내용을 입력하세요",
                                "보기 3 내용을 입력하세요",
                                "보기 4 내용을 입력하세요",
                              ],
                              correctIndex: 0,
                              explanation: "정답 해설을 입력하세요.",
                            },
                          ]);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#0F766E] text-white text-xs font-extrabold inline-flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>문항 추가</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const normalized = examDraftQuestions.map((q, idx) => ({
                            ...q,
                            no: idx + 1,
                          }));
                          onSaveCourse(
                            {
                              ...selectedCourse,
                              sampleQuestions: normalized,
                            },
                            false
                          );
                          setExamEditorMsg(
                            `✓ 총 ${normalized.length}개 시험 문항이 저장되어 즉시 시험장에 반영되었습니다!`
                          );
                          setTimeout(() => setExamEditorMsg(""), 3500);
                        }}
                        className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold inline-flex items-center gap-1"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>변경사항 저장</span>
                      </button>
                    </div>
                  </div>

                  {examEditorMsg && (
                    <div className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 text-xs font-extrabold">
                      {examEditorMsg}
                    </div>
                  )}

                  <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
                    {examDraftQuestions.map((q, qIdx) => (
                      <div
                        key={qIdx}
                        className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-black/10 space-y-2.5 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-extrabold text-[#0F766E] dark:text-emerald-400">
                            문항 {qIdx + 1}
                          </span>
                          {examDraftQuestions.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setExamDraftQuestions((prev) =>
                                  prev
                                    .filter((_, i) => i !== qIdx)
                                    .map((item, idx) => ({
                                      ...item,
                                      no: idx + 1,
                                    }))
                                )
                              }
                              className="text-rose-500 hover:underline font-bold inline-flex items-center gap-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>문항 삭제</span>
                            </button>
                          )}
                        </div>
                        <input
                          type="text"
                          value={q.question}
                          onChange={(e) => {
                            const val = e.target.value;
                            setExamDraftQuestions((prev) =>
                              prev.map((item, i) =>
                                i === qIdx ? { ...item, question: val } : item
                              )
                            );
                          }}
                          className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-black/10 font-bold"
                          placeholder="문제 지문 입력"
                        />
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {q.options.map((opt, oIdx) => (
                            <div key={oIdx} className="flex items-center gap-1.5">
                              <input
                                type="radio"
                                name={`edit-correct-${qIdx}`}
                                checked={q.correctIndex === oIdx}
                                onChange={() =>
                                  setExamDraftQuestions((prev) =>
                                    prev.map((item, i) =>
                                      i === qIdx
                                        ? { ...item, correctIndex: oIdx }
                                        : item
                                    )
                                  )
                                }
                                title="정답으로 지정"
                                className="accent-[#0F766E]"
                              />
                              <input
                                type="text"
                                value={opt}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setExamDraftQuestions((prev) =>
                                    prev.map((item, i) =>
                                      i === qIdx
                                        ? {
                                            ...item,
                                            options: item.options.map(
                                              (o, oi) =>
                                                oi === oIdx ? val : o
                                            ),
                                          }
                                        : item
                                    )
                                  );
                                }}
                                className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-black/10"
                                placeholder={`보기 ${oIdx + 1}`}
                              />
                            </div>
                          ))}
                        </div>
                        <input
                          type="text"
                          value={q.explanation}
                          onChange={(e) => {
                            const val = e.target.value;
                            setExamDraftQuestions((prev) =>
                              prev.map((item, i) =>
                                i === qIdx ? { ...item, explanation: val } : item
                              )
                            );
                          }}
                          className="w-full px-3 py-1.5 rounded-lg bg-emerald-50/60 dark:bg-slate-800 border border-emerald-500/20"
                          placeholder="정답 해설 입력"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Exam Result Banner (If Submitted) */}
              {examSubmitted && (() => {
                const isPassed = examScore >= siteSettings.passScore;
                return (
                <div
                  className={`my-6 p-6 rounded-2xl text-white shadow-xl space-y-4 ${
                    isPassed
                      ? "bg-gradient-to-r from-emerald-600 to-teal-600"
                      : "bg-gradient-to-r from-rose-600 to-amber-600"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <span className="px-2.5 py-1 rounded-full bg-white/20 text-xs font-extrabold">
                        자동 채점 완료 · PQI {selectedCourse.pqiNumber}
                      </span>
                      <h3 className="text-2xl font-black mt-2">
                        {isPassed
                          ? `축하합니다! ${examScore}점으로 최종 [합격] 하셨습니다!`
                          : `${examScore}점으로 합격 기준(${siteSettings.passScore}점)에 미달했습니다.`}
                      </h3>
                      <p className="text-xs sm:text-sm text-white/90 mt-1">
                        {isPassed
                          ? `합격 기준(${siteSettings.passScore}점 이상)을 충족하여 지금 즉시 상장형·카드형 자격증 및 디지털 오픈배지 발급 신청이 가능합니다.`
                          : "채움자격개발원은 불합격 시 추가 비용 없이 즉시 무료 재시험 응시가 가능합니다. 아래 해설을 확인 후 다시 도전해 주세요!"}
                      </p>
                    </div>
                    <div className="text-center p-4 rounded-2xl bg-white text-slate-900 shrink-0">
                      <span className="text-xs font-bold block">최종 득점</span>
                      <span className="text-3xl font-black">{examScore}점</span>
                    </div>
                  </div>
                  <div className="pt-2 flex flex-wrap gap-2.5">
                    {isPassed ? (
                      <>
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
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setExamSubmitted(false)}
                        className="px-5 py-3 rounded-xl bg-white text-rose-700 text-xs sm:text-sm font-extrabold shadow hover:bg-rose-50"
                      >
                        무료 재시험 다시 응시하기 →
                      </button>
                    )}
                  </div>
                </div>
                );
              })()}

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
                        {user?.isAdmin && (
                          <div className="pt-2 flex flex-wrap items-center gap-2 text-xs">
                            <select
                              value={item.status}
                              onChange={(e) => {
                                const nextStatus = e.target
                                  .value as AdminIssuanceRecord["status"];
                                onUpdateIssuanceHistory((prev) =>
                                  prev.map((r) =>
                                    r.id === item.id
                                      ? { ...r, status: nextStatus }
                                      : r
                                  )
                                );
                              }}
                              className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-[#0F766E]/30 font-bold text-[11px]"
                            >
                              <option value="자격심사 중">자격심사 중</option>
                              <option value="금박압인 제작 및 우체국 등기 발송준비">
                                금박압인 제작 및 우체국 등기 발송준비
                              </option>
                              <option value="우체국 등기 발송완료">
                                우체국 등기 발송완료
                              </option>
                              <option value="자격심사 완료 · 발급 승인">
                                자격심사 완료 · 발급 승인
                              </option>
                            </select>
                            <input
                              type="text"
                              value={item.trackingNumber}
                              onChange={(e) => {
                                const val = e.target.value;
                                onUpdateIssuanceHistory((prev) =>
                                  prev.map((r) =>
                                    r.id === item.id
                                      ? { ...r, trackingNumber: val }
                                      : r
                                  )
                                );
                              }}
                              className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-black/10 font-mono text-[11px] w-56"
                              placeholder="등기 송장번호 입력"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                if (confirm("이 발급 내역을 삭제하시겠습니까?")) {
                                  onUpdateIssuanceHistory((prev) =>
                                    prev.filter((r) => r.id !== item.id)
                                  );
                                }
                              }}
                              className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                              title="발급내역 삭제"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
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
                  onUpdateReviews((prev) => [created, ...prev]);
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
                    <div className="flex items-center gap-2">
                      <span>작성일: {rev.date}</span>
                      {user?.isAdmin && (
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm("이 합격후기를 삭제하시겠습니까?")) {
                              onUpdateReviews((prev) =>
                                prev.filter((r) => r.id !== rev.id)
                              );
                            }
                          }}
                          className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-600 hover:bg-rose-500/20 font-extrabold inline-flex items-center gap-1"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>삭제</span>
                        </button>
                      )}
                    </div>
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
                    onUpdateInquiries((prev) => [
                      {
                        id: `INQ-${Date.now().toString().slice(-4)}`,
                        category: inquiryCategory,
                        courseTitle: selectedCourse.title,
                        authorName: user?.name || applicantName,
                        title: inquiryTitle,
                        content: inquiryContent,
                        date: new Date().toLocaleDateString("ko-KR"),
                        status: "답변대기",
                        answer: `문의가 정상 접수되었습니다. 채움자격개발원 학사지원팀에서 확인 후 신속히 답변드리겠습니다. (대표번호: ${siteSettings.phone})`,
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
                    {inq.content && (
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        {inq.content}
                      </p>
                    )}
                    {user?.isAdmin && replyingInquiryId === inq.id ? (
                      <div className="p-3 rounded-xl bg-amber-50/80 dark:bg-slate-900 border border-amber-400/50 space-y-2 text-xs">
                        <span className="font-extrabold text-amber-800 dark:text-amber-300 block">
                          최고관리자 공식 답변 작성/수정
                        </span>
                        <textarea
                          rows={3}
                          value={replyDraftText}
                          onChange={(e) => setReplyDraftText(e.target.value)}
                          className="w-full p-2.5 rounded-lg bg-white dark:bg-slate-800 border border-black/10 text-xs"
                        />
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setReplyingInquiryId(null)}
                            className="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-700 font-bold"
                          >
                            취소
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateInquiries((prev) =>
                                prev.map((item) =>
                                  item.id === inq.id
                                    ? {
                                        ...item,
                                        answer: replyDraftText.trim() || item.answer,
                                        status: "답변완료",
                                      }
                                    : item
                                )
                              );
                              setReplyingInquiryId(null);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-[#0F766E] text-white font-extrabold inline-flex items-center gap-1"
                          >
                            <Save className="w-3.5 h-3.5" />
                            <span>답변 저장</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-black/5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed flex flex-col gap-2">
                        <div>
                          <strong className="text-[#0F766E] dark:text-emerald-400">
                            [채움자격개발원 전담 답변]
                          </strong>{" "}
                          {inq.answer}
                        </div>
                        {user?.isAdmin && (
                          <div className="flex items-center justify-end gap-1.5 pt-1 border-t border-black/5">
                            <button
                              type="button"
                              onClick={() => {
                                setReplyingInquiryId(inq.id);
                                setReplyDraftText(inq.answer);
                              }}
                              className="px-2.5 py-1 rounded-lg bg-[#0F766E]/10 text-[#0F766E] dark:text-emerald-300 text-[11px] font-extrabold inline-flex items-center gap-1"
                            >
                              <Edit3 className="w-3 h-3" />
                              <span>답변 수정</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (confirm("이 1:1 문의를 삭제하시겠습니까?")) {
                                  onUpdateInquiries((prev) =>
                                    prev.filter((item) => item.id !== inq.id)
                                  );
                                }
                              }}
                              className="px-2.5 py-1 rounded-lg bg-rose-500/10 text-rose-600 text-[11px] font-extrabold inline-flex items-center gap-1"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>삭제</span>
                            </button>
                          </div>
                        )}
                      </div>
                    )}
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
                  {courses.filter(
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
                      대표 상담전화: {siteSettings.phone} ({siteSettings.operatingHours})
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

