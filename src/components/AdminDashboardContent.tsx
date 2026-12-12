"use client";

import React, { useState, useRef } from "react";
import {
  LayoutDashboard,
  Bell,
  ClipboardList,
  Users,
  Database,
  Plus,
  Trash2,
  Edit3,
  Save,
  Download,
  Upload,
  CheckCircle2,
  Github,
  GraduationCap,
  Video,
  FileText,
  MessageSquare,
  Award,
  Laptop,
  X,
} from "lucide-react";
import {
  AdminInquiryItem,
  AdminIssuanceRecord,
  CertificateCourse,
  ExamQuestion,
  NoticeItem,
  ServicePageType,
  SiteSettings,
  SuccessStory,
  getCourseLectures,
} from "@/data/certificates";
import type {
  AuthModalMode,
  UploadedCourseMaterial,
  UploadedLectureVideo,
} from "./AuthAndAdminModal";

interface StoredUserPreview {
  email: string;
  name: string;
  phone: string;
  provider: string;
}

interface AdminDashboardContentProps {
  courses: CertificateCourse[];
  onSaveCourse: (course: CertificateCourse, isNew: boolean) => void;
  uploadedVideos: UploadedLectureVideo[];
  uploadedMaterials: UploadedCourseMaterial[];
  notices: NoticeItem[];
  onUpdateNotices: React.Dispatch<React.SetStateAction<NoticeItem[]>>;
  siteSettings: SiteSettings;
  inquiries: AdminInquiryItem[];
  onUpdateInquiries: React.Dispatch<React.SetStateAction<AdminInquiryItem[]>>;
  issuanceHistory: AdminIssuanceRecord[];
  onUpdateIssuanceHistory: React.Dispatch<
    React.SetStateAction<AdminIssuanceRecord[]>
  >;
  reviewsList: SuccessStory[];
  onUpdateReviews: React.Dispatch<React.SetStateAction<SuccessStory[]>>;
  onImportBackup: (data: Record<string, unknown>) => void;
  onSwitchMode: (mode: AuthModalMode) => void;
  onClose: () => void;
  onNavigateToCoursePage?: (
    course: CertificateCourse,
    page: ServicePageType
  ) => void;
  initialTab?: "overview" | "notices" | "exams" | "operations" | "backup";
}

export default function AdminDashboardContent({
  courses,
  onSaveCourse,
  uploadedVideos,
  uploadedMaterials,
  notices,
  onUpdateNotices,
  siteSettings,
  inquiries,
  onUpdateInquiries,
  issuanceHistory,
  onUpdateIssuanceHistory,
  reviewsList,
  onUpdateReviews,
  onImportBackup,
  onSwitchMode,
  onClose,
  onNavigateToCoursePage,
  initialTab = "overview",
}: AdminDashboardContentProps) {
  const [activeTab, setActiveTab] = useState<
    "overview" | "notices" | "exams" | "operations" | "backup"
  >(initialTab);

  // Notice editor state
  const [noticeTag, setNoticeTag] = useState<NoticeItem["tag"]>("필독");
  const [noticeTitle, setNoticeTitle] = useState("");
  const [noticeContent, setNoticeContent] = useState("");
  const [editingNoticeId, setEditingNoticeId] = useState<string | null>(null);
  const [noticeMsg, setNoticeMsg] = useState("");

  // Exam editor state
  const [examCourseId, setExamCourseId] = useState(courses[0]?.id || "");
  const examCourse = courses.find((c) => c.id === examCourseId) || courses[0];
  const [examMsg, setExamMsg] = useState("");

  // Operations sub-tab
  const [opsSubTab, setOpsSubTab] = useState<
    "inquiries" | "issuance" | "members" | "reviews"
  >("inquiries");
  const [replyEditingId, setReplyEditingId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState("");

  // Backup state
  const [backupMsg, setBackupMsg] = useState("");
  const backupFileRef = useRef<HTMLInputElement | null>(null);

  const registeredUsers: StoredUserPreview[] = (() => {
    try {
      const raw = localStorage.getItem("cheumedu_registered_users_v1");
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  })();

  const totalLecturesAcrossCourses = courses.reduce(
    (sum, c) => sum + getCourseLectures(c).length,
    0
  );

  const handleSaveNotice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noticeTitle.trim()) return;
    const today = new Date()
      .toISOString()
      .slice(0, 10)
      .replace(/-/g, ".");

    if (editingNoticeId) {
      onUpdateNotices((prev) =>
        prev.map((n) =>
          n.id === editingNoticeId
            ? {
                ...n,
                tag: noticeTag,
                title: noticeTitle.trim(),
                content: noticeContent.trim() || noticeTitle.trim(),
              }
            : n
        )
      );
      setNoticeMsg("✓ 공지사항이 수정되어 메인 화면에 즉시 반영되었습니다.");
    } else {
      const newNotice: NoticeItem = {
        id: `notice-${Date.now()}`,
        tag: noticeTag,
        title: noticeTitle.trim(),
        date: today,
        content: noticeContent.trim() || noticeTitle.trim(),
      };
      onUpdateNotices((prev) => [newNotice, ...prev]);
      setNoticeMsg("✓ 새 공지사항이 등록되어 메인 화면에 즉시 반영되었습니다.");
    }

    setEditingNoticeId(null);
    setNoticeTitle("");
    setNoticeContent("");
    setTimeout(() => setNoticeMsg(""), 3000);
  };

  const handleUpdateExamQuestion = (
    qIdx: number,
    updater: (q: ExamQuestion) => ExamQuestion
  ) => {
    if (!examCourse) return;
    const nextQuestions = examCourse.sampleQuestions.map((q, idx) =>
      idx === qIdx ? updater(q) : q
    );
    onSaveCourse({ ...examCourse, sampleQuestions: nextQuestions }, false);
  };

  const handleAddExamQuestion = () => {
    if (!examCourse) return;
    const nextNo = examCourse.sampleQuestions.length + 1;
    const nextQuestions: ExamQuestion[] = [
      ...examCourse.sampleQuestions,
      {
        no: nextNo,
        question: `${examCourse.title} 신규 출제 문항 ${nextNo}`,
        options: [
          "보기 1 내용을 입력하세요",
          "보기 2 내용을 입력하세요",
          "보기 3 내용을 입력하세요",
          "보기 4 내용을 입력하세요",
        ],
        correctIndex: 0,
        explanation: "정답 해설을 입력하세요.",
      },
    ];
    onSaveCourse({ ...examCourse, sampleQuestions: nextQuestions }, false);
    setExamMsg(`✓ 문항 ${nextNo}이 추가되었습니다.`);
    setTimeout(() => setExamMsg(""), 2500);
  };

  const handleDeleteExamQuestion = (qIdx: number) => {
    if (!examCourse || examCourse.sampleQuestions.length <= 1) return;
    const nextQuestions = examCourse.sampleQuestions
      .filter((_, idx) => idx !== qIdx)
      .map((q, idx) => ({ ...q, no: idx + 1 }));
    onSaveCourse({ ...examCourse, sampleQuestions: nextQuestions }, false);
    setExamMsg("✓ 문항이 삭제되었습니다.");
    setTimeout(() => setExamMsg(""), 2500);
  };

  const handleExportBackupJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      customCourses: courses,
      uploadedVideos,
      uploadedMaterials,
      notices,
      siteSettings,
      inquiries,
      issuanceRecords: issuanceHistory,
      reviews: reviewsList,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cheumedu-admin-backup-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setBackupMsg("✓ 전체 관리자 데이터 백업 파일(.json)을 다운로드했습니다.");
    setTimeout(() => setBackupMsg(""), 3500);
  };

  const handleImportBackupFile = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || "{}"));
        onImportBackup(parsed);
        setBackupMsg(
          "✓ 백업 파일의 과정·목차·영상·자료·공지·설정 데이터가 정상 복원되었습니다!"
        );
      } catch {
        setBackupMsg("⚠️ 올바른 JSON 백업 파일이 아닙니다.");
      }
      if (backupFileRef.current) backupFileRef.current.value = "";
      setTimeout(() => setBackupMsg(""), 4000);
    };
    reader.readAsText(file);
  };

  const tabs = [
    { id: "overview" as const, label: "운영 현황", icon: LayoutDashboard },
    { id: "notices" as const, label: `공지사항 (${notices.length})`, icon: Bell },
    { id: "exams" as const, label: "시험 문항(CBT)", icon: ClipboardList },
    {
      id: "operations" as const,
      label: `회원·문의·발급`,
      icon: Users,
    },
    { id: "backup" as const, label: "백업·복원", icon: Database },
  ];

  return (
    <div>
      {/* Header */}
      <div className="p-5 bg-gradient-to-r from-slate-950 via-slate-900 to-[#064E3B] text-white flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-[#10B981] text-slate-950 flex items-center justify-center shadow">
            <LayoutDashboard className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-emerald-300 block">
              CHEUMEDU SUPER ADMIN CONTROL CENTER
            </span>
            <h3 className="text-base sm:text-lg font-extrabold">
              최고관리자 통합 운영 대시보드
            </h3>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-2 rounded-xl text-slate-300 hover:bg-white/10"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Tab Bar */}
      <div className="px-5 pt-3 bg-slate-50 dark:bg-slate-950 border-b border-black/[0.06] dark:border-white/10 flex items-center gap-1.5 overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2.5 rounded-t-xl text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap border-b-2 transition-colors ${
                active
                  ? "bg-white dark:bg-slate-900 text-[#0F766E] dark:text-[#10B981] border-[#0F766E] dark:border-[#10B981]"
                  : "text-slate-500 dark:text-slate-400 border-transparent hover:text-slate-800 dark:hover:text-white"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Body */}
      <div className="p-5 sm:p-6 max-h-[76vh] overflow-y-auto space-y-5">
        {/* TAB 1: OVERVIEW */}
        {activeTab === "overview" && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                {
                  label: "운영 자격과정",
                  value: `${courses.length}개`,
                  sub: `총 ${totalLecturesAcrossCourses}강 목차`,
                  icon: GraduationCap,
                  color: "text-[#0F766E] bg-[#0F766E]/10",
                },
                {
                  label: "등록 강의영상",
                  value: `${uploadedVideos.length}건`,
                  sub: "유튜브·드라이브·파일",
                  icon: Video,
                  color: "text-emerald-600 bg-emerald-500/10",
                },
                {
                  label: "강의 자료실 파일",
                  value: `${uploadedMaterials.length}건`,
                  sub: "교안·기출·링크",
                  icon: FileText,
                  color: "text-sky-600 bg-sky-500/10",
                },
                {
                  label: "문의 · 발급 신청",
                  value: `${inquiries.length} / ${issuanceHistory.length}`,
                  sub: `등록회원 ${registeredUsers.length}명`,
                  icon: MessageSquare,
                  color: "text-amber-600 bg-amber-500/10",
                },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-black/5 space-y-1.5"
                  >
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center ${stat.color}`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                      {stat.label}
                    </div>
                    <div className="text-xl font-black text-slate-900 dark:text-white">
                      {stat.value}
                    </div>
                    <div className="text-[10px] text-slate-400">{stat.sub}</div>
                  </div>
                );
              })}
            </div>

            {/* Quick Admin Shortcuts */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => onSwitchMode("lecture-manager")}
                className="p-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold flex items-center justify-center gap-1.5"
              >
                <Video className="w-4 h-4" />
                <span>목차·영상·자료 관리</span>
              </button>
              <button
                type="button"
                onClick={() => onSwitchMode("course-manager")}
                className="p-3 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white text-xs font-extrabold flex items-center justify-center gap-1.5"
              >
                <GraduationCap className="w-4 h-4" />
                <span>자격과정 추가·수정</span>
              </button>
              <button
                type="button"
                onClick={() => onSwitchMode("admin-settings")}
                className="p-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-extrabold flex items-center justify-center gap-1.5"
              >
                <Award className="w-4 h-4 text-emerald-400" />
                <span>기관·합격기준 설정</span>
              </button>
              <button
                type="button"
                onClick={() => onSwitchMode("github-connect")}
                className="p-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-xs font-extrabold flex items-center justify-center gap-1.5"
              >
                <Github className="w-4 h-4" />
                <span>GitHub 즉시 배포</span>
              </button>
            </div>

            {/* Course Content Status Table */}
            <div className="space-y-2">
              <h4 className="text-xs font-extrabold text-slate-800 dark:text-white">
                자격증 과정별 목차 · 영상 · 자료 현황 (클릭 시 강의실로 즉시 이동)
              </h4>
              <div className="max-h-72 overflow-y-auto rounded-xl border border-black/10 dark:border-white/10 divide-y divide-black/5 dark:divide-white/5 text-xs">
                {courses.map((c) => {
                  const lecCount = getCourseLectures(c).length;
                  const vidCount = uploadedVideos.filter(
                    (v) => v.courseId === c.id
                  ).length;
                  const matCount = uploadedMaterials.filter(
                    (m) => m.courseId === c.id
                  ).length;
                  return (
                    <div
                      key={c.id}
                      className="p-3 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="font-extrabold text-slate-900 dark:text-white truncate">
                          {c.title}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          목차 {lecCount}강 · 등록영상 {vidCount}건 · 자료실{" "}
                          {matCount}건 · 시험문항 {c.sampleQuestions.length}개
                        </div>
                      </div>
                      {onNavigateToCoursePage && (
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onNavigateToCoursePage(c, "classroom");
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-[#0F766E]/10 hover:bg-[#0F766E]/20 text-[#0F766E] dark:text-emerald-300 font-extrabold inline-flex items-center gap-1"
                          >
                            <Laptop className="w-3.5 h-3.5" />
                            <span>강의실</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onNavigateToCoursePage(c, "exam");
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold"
                          >
                            시험장
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: NOTICES */}
        {activeTab === "notices" && (
          <div className="space-y-5">
            <form
              onSubmit={handleSaveNotice}
              className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-black/10 space-y-3 text-xs"
            >
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-[#0F766E] dark:text-emerald-400">
                  {editingNoticeId
                    ? "공지사항 수정 중"
                    : "새 공지사항 등록 (메인 홈페이지 즉시 반영)"}
                </span>
                {editingNoticeId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingNoticeId(null);
                      setNoticeTitle("");
                      setNoticeContent("");
                    }}
                    className="text-slate-500 hover:underline font-bold"
                  >
                    수정 취소
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                <select
                  value={noticeTag}
                  onChange={(e) =>
                    setNoticeTag(e.target.value as NoticeItem["tag"])
                  }
                  className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-black/10 font-extrabold"
                >
                  <option value="필독">필독</option>
                  <option value="장학공지">장학공지</option>
                  <option value="제도안내">제도안내</option>
                  <option value="수상">수상</option>
                </select>
                <input
                  type="text"
                  required
                  value={noticeTitle}
                  onChange={(e) => setNoticeTitle(e.target.value)}
                  placeholder="공지사항 제목을 입력하세요"
                  className="sm:col-span-3 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-black/10 font-bold"
                />
              </div>
              <textarea
                rows={2}
                value={noticeContent}
                onChange={(e) => setNoticeContent(e.target.value)}
                placeholder="상세 공지 내용 (홈페이지 공지 클릭 시 표시됩니다)"
                className="w-full p-3 rounded-xl bg-white dark:bg-slate-900 border border-black/10"
              />
              <div className="flex items-center justify-between gap-2">
                {noticeMsg ? (
                  <span className="font-extrabold text-emerald-600">
                    {noticeMsg}
                  </span>
                ) : (
                  <span />
                )}
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white font-extrabold inline-flex items-center gap-1"
                >
                  {editingNoticeId ? (
                    <>
                      <Save className="w-3.5 h-3.5" />
                      <span>공지 수정 저장</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" />
                      <span>공지사항 등록</span>
                    </>
                  )}
                </button>
              </div>
            </form>

            <div className="space-y-2 text-xs">
              {notices.map((n) => (
                <div
                  key={n.id}
                  className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-black/10 flex items-start justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-[#0F766E]/10 text-[#0F766E] dark:text-emerald-300 text-[10px] font-extrabold">
                        {n.tag}
                      </span>
                      <span className="font-extrabold text-slate-900 dark:text-white">
                        {n.title}
                      </span>
                      <span className="text-[11px] text-slate-400 font-mono">
                        {n.date}
                      </span>
                    </div>
                    <p className="text-slate-500 dark:text-slate-400">
                      {n.content}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingNoticeId(n.id);
                        setNoticeTag(n.tag);
                        setNoticeTitle(n.title);
                        setNoticeContent(n.content);
                      }}
                      className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                      title="수정"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm("이 공지사항을 삭제하시겠습니까?")) {
                          onUpdateNotices((prev) =>
                            prev.filter((item) => item.id !== n.id)
                          );
                        }
                      }}
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50"
                      title="삭제"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: EXAM CBT QUESTIONS */}
        {activeTab === "exams" && examCourse && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-black/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex-1">
                <label className="block text-[11px] font-extrabold text-[#0F766E] dark:text-emerald-400 mb-1">
                  시험 문항을 편집할 자격증 과정 선택 (합격 기준:{" "}
                  {siteSettings.passScore}점)
                </label>
                <select
                  value={examCourse.id}
                  onChange={(e) => setExamCourseId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-black/10 text-xs sm:text-sm font-extrabold"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title} ({c.sampleQuestions.length}문항)
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={handleAddExamQuestion}
                className="px-4 py-2.5 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>+ 새 시험 문항 추가</span>
              </button>
            </div>

            {examMsg && (
              <div className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-extrabold">
                {examMsg}
              </div>
            )}

            <div className="space-y-3 text-xs">
              {examCourse.sampleQuestions.map((q, qIdx) => (
                <div
                  key={qIdx}
                  className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-black/10 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-[#0F766E] dark:text-emerald-400">
                      문항 {qIdx + 1} (입력 시 자동 저장)
                    </span>
                    {examCourse.sampleQuestions.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleDeleteExamQuestion(qIdx)}
                        className="text-rose-500 hover:underline font-bold inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>삭제</span>
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={q.question}
                    onChange={(e) =>
                      handleUpdateExamQuestion(qIdx, (prev) => ({
                        ...prev,
                        question: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-black/10 font-bold"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, oIdx) => (
                      <div key={oIdx} className="flex items-center gap-1.5">
                        <input
                          type="radio"
                          name={`dash-correct-${examCourse.id}-${qIdx}`}
                          checked={q.correctIndex === oIdx}
                          onChange={() =>
                            handleUpdateExamQuestion(qIdx, (prev) => ({
                              ...prev,
                              correctIndex: oIdx,
                            }))
                          }
                          className="accent-[#0F766E]"
                          title="정답 선택"
                        />
                        <input
                          type="text"
                          value={opt}
                          onChange={(e) =>
                            handleUpdateExamQuestion(qIdx, (prev) => ({
                              ...prev,
                              options: prev.options.map((o, oi) =>
                                oi === oIdx ? e.target.value : o
                              ),
                            }))
                          }
                          className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-black/10"
                        />
                      </div>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={q.explanation}
                    onChange={(e) =>
                      handleUpdateExamQuestion(qIdx, (prev) => ({
                        ...prev,
                        explanation: e.target.value,
                      }))
                    }
                    placeholder="정답 해설"
                    className="w-full px-3 py-1.5 rounded-lg bg-emerald-50/50 dark:bg-slate-800 border border-emerald-500/20"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: OPERATIONS (INQUIRIES, ISSUANCE, MEMBERS, REVIEWS) */}
        {activeTab === "operations" && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  {
                    id: "inquiries",
                    label: `1:1 문의 답변 (${inquiries.length})`,
                  },
                  {
                    id: "issuance",
                    label: `자격증 발급·배송 (${issuanceHistory.length})`,
                  },
                  {
                    id: "members",
                    label: `가입 회원 (${registeredUsers.length})`,
                  },
                  {
                    id: "reviews",
                    label: `합격후기 (${reviewsList.length})`,
                  },
                ] as const
              ).map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setOpsSubTab(sub.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-extrabold ${
                    opsSubTab === sub.id
                      ? "bg-[#0F766E] text-white"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                  }`}
                >
                  {sub.label}
                </button>
              ))}
            </div>

            {opsSubTab === "inquiries" && (
              <div className="space-y-2.5 text-xs">
                {inquiries.map((inq) => (
                  <div
                    key={inq.id}
                    className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-black/5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-extrabold text-slate-900 dark:text-white">
                        [{inq.category}] {inq.title}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[10px] font-extrabold">
                        {inq.status} · {inq.date}
                      </span>
                    </div>
                    {replyEditingId === inq.id ? (
                      <div className="space-y-2">
                        <textarea
                          rows={2}
                          value={replyDraft}
                          onChange={(e) => setReplyDraft(e.target.value)}
                          className="w-full p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-black/10"
                        />
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setReplyEditingId(null)}
                            className="px-3 py-1 rounded-lg bg-slate-200 dark:bg-slate-700 font-bold"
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
                                        answer: replyDraft.trim() || item.answer,
                                        status: "답변완료",
                                      }
                                    : item
                                )
                              );
                              setReplyEditingId(null);
                            }}
                            className="px-3 py-1 rounded-lg bg-[#0F766E] text-white font-extrabold"
                          >
                            답변 저장
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-slate-600 dark:text-slate-300">
                          {inq.answer}
                        </p>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setReplyEditingId(inq.id);
                              setReplyDraft(inq.answer);
                            }}
                            className="px-2 py-1 rounded bg-white dark:bg-slate-900 border border-black/10 font-bold text-[#0F766E]"
                          >
                            답변수정
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateInquiries((prev) =>
                                prev.filter((item) => item.id !== inq.id)
                              )
                            }
                            className="p-1 text-rose-500"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {opsSubTab === "issuance" && (
              <div className="space-y-2.5 text-xs">
                {issuanceHistory.map((rec) => (
                  <div
                    key={rec.id}
                    className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-black/5 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-extrabold text-slate-900 dark:text-white">
                        {rec.courseTitle} — {rec.applicantName} ({rec.certificateNo})
                      </span>
                      <span className="text-slate-400">{rec.appliedDate}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={rec.status}
                        onChange={(e) =>
                          onUpdateIssuanceHistory((prev) =>
                            prev.map((item) =>
                              item.id === rec.id
                                ? {
                                    ...item,
                                    status: e.target
                                      .value as AdminIssuanceRecord["status"],
                                  }
                                : item
                            )
                          )
                        }
                        className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-black/10 font-bold"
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
                        value={rec.trackingNumber}
                        onChange={(e) =>
                          onUpdateIssuanceHistory((prev) =>
                            prev.map((item) =>
                              item.id === rec.id
                                ? { ...item, trackingNumber: e.target.value }
                                : item
                            )
                          )
                        }
                        className="flex-1 min-w-[200px] px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-black/10 font-mono"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {opsSubTab === "members" && (
              <div className="space-y-2 text-xs">
                {registeredUsers.length === 0 ? (
                  <p className="text-slate-400 py-4 text-center">
                    현재 브라우저에 등록된 일반 회원 계정이 없습니다.
                  </p>
                ) : (
                  registeredUsers.map((u) => (
                    <div
                      key={u.email}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-black/5 flex items-center justify-between"
                    >
                      <div>
                        <span className="font-extrabold text-slate-900 dark:text-white">
                          {u.name}
                        </span>{" "}
                        <span className="text-slate-500 font-mono">
                          ({u.email})
                        </span>
                        <div className="text-[11px] text-slate-400">
                          연락처: {u.phone || "-"} · 가입유형: {u.provider}
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-extrabold text-[10px]">
                        활성회원
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}

            {opsSubTab === "reviews" && (
              <div className="space-y-2 text-xs">
                {reviewsList.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-black/5 flex items-start justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="font-extrabold text-slate-900 dark:text-white">
                        {rev.name} · {rev.certificateTitle} ({rev.date})
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 truncate">
                        {rev.quote}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm("이 합격후기를 삭제하시겠습니까?")) {
                          onUpdateReviews((prev) =>
                            prev.filter((r) => r.id !== rev.id)
                          );
                        }
                      }}
                      className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: BACKUP / RESTORE */}
        {activeTab === "backup" && (
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-black/10 space-y-2 leading-relaxed">
              <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                관리자 데이터 전체 백업 및 복원 (JSON)
              </h4>
              <p className="text-slate-600 dark:text-slate-300">
                현재 수정한 모든 자격증 과정, 강의 목차(차시), 업로드 영상·강의자료, 시험 문항, 공지사항, 1:1 문의, 발급내역, 환경설정을 하나의 JSON 파일로 백업하거나 다른 PC/브라우저에서 즉시 복원할 수 있습니다.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleExportBackupJson}
                className="p-4 rounded-2xl bg-[#0F766E] hover:bg-teal-800 text-white font-extrabold flex flex-col items-center justify-center gap-2 shadow-sm"
              >
                <Download className="w-6 h-6" />
                <span>전체 데이터 백업 파일 다운로드 (.json)</span>
              </button>

              <label className="p-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold flex flex-col items-center justify-center gap-2 cursor-pointer shadow-sm">
                <Upload className="w-6 h-6 text-emerald-400" />
                <span>백업 파일 불러오기 및 복원 (.json)</span>
                <input
                  ref={backupFileRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={(e) => handleImportBackupFile(e.target.files?.[0])}
                  className="hidden"
                />
              </label>
            </div>

            {backupMsg && (
              <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 font-extrabold text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{backupMsg}</span>
              </div>
            )}

            <button
              type="button"
              onClick={() => onSwitchMode("github-connect")}
              className="w-full py-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-extrabold text-slate-800 dark:text-white inline-flex items-center justify-center gap-2"
            >
              <Github className="w-4 h-4" />
              <span>GitHub 저장소 동기화(실서버 반영) 창 열기 →</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
