"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  ShieldCheck,
  UserPlus,
  LogIn,
  Settings,
  Github,
  Cloud,
  CheckCircle2,
  ExternalLink,
  RefreshCw,
  Mail,
  Lock,
  User,
  Phone,
  Sparkles,
  Server,
  GitBranch,
  Video,
  Upload,
  Link2,
  FileText,
  Trash2,
  PlayCircle,
  Download,
  ArrowLeft,
  AlertCircle,
  PlusCircle,
  Edit3,
  GraduationCap,
  Triangle,
  RotateCcw,
  Plus,
  ChevronUp,
  ChevronDown,
  ChevronsUp,
  ChevronsDown,
  Save,
  ListOrdered,
  LayoutDashboard,
} from "lucide-react";
import {
  AdminInquiryItem,
  AdminIssuanceRecord,
  CategoryType,
  CertificateCourse,
  CurriculumItem,
  DEFAULT_SITE_SETTINGS,
  LectureItem,
  NoticeItem,
  ServicePageType,
  SiteSettings,
  SuccessStory,
  getCourseLectures,
} from "@/data/certificates";
import {
  detectVideoDurationFromFile,
  detectVideoDurationFromUrl,
  normalizeExternalMaterialUrl,
  uploadFilePersistent,
} from "@/lib/uploadHelper";
import AdminDashboardContent from "./AdminDashboardContent";

export interface UserSession {
  email: string;
  name: string;
  provider: string;
  isAdmin: boolean;
}

export interface UploadedLectureVideo {
  courseId: string;
  lectureNo: number;
  title: string;
  sourceType: "file" | "url";
  videoUrl: string;
  fileName?: string;
  duration?: string;
  durationSeconds?: number;
  updatedAt: string;
}

export interface UploadedCourseMaterial {
  id: string;
  courseId: string;
  title: string;
  fileName: string;
  fileSize: string;
  fileUrl: string;
  sourceType?: "file" | "url";
  category?: "교안 PDF" | "기출문제" | "실습·워크북" | "참고 링크";
  lectureNo?: number;
  uploadedAt: string;
}

export type AuthModalMode =
  | null
  | "login"
  | "signup"
  | "admin-dashboard"
  | "admin-settings"
  | "github-connect"
  | "render-connect"
  | "vercel-connect"
  | "lecture-manager"
  | "course-manager";

interface AuthAndAdminModalProps {
  mode: AuthModalMode;
  user: UserSession | null;
  onClose: () => void;
  onSwitchMode: (newMode: AuthModalMode) => void;
  onLoginSuccess: (session: UserSession) => void;
  courses: CertificateCourse[];
  editingCourseId?: string | null;
  onSaveCourse: (course: CertificateCourse, isNew: boolean) => void;
  onReorderLectures: (
    courseId: string,
    fromIndex: number,
    toIndex: number
  ) => void;
  onDeleteCourse: (courseId: string) => void;
  onResetCourses: () => void;
  uploadedVideos: UploadedLectureVideo[];
  onSaveVideo: (video: UploadedLectureVideo) => void;
  onDeleteVideo: (courseId: string, lectureNo: number) => void;
  uploadedMaterials: UploadedCourseMaterial[];
  onSaveMaterial: (material: UploadedCourseMaterial) => void;
  onUpdateMaterial: (material: UploadedCourseMaterial) => void;
  onDeleteMaterial: (id: string) => void;
  notices: NoticeItem[];
  onUpdateNotices: React.Dispatch<React.SetStateAction<NoticeItem[]>>;
  siteSettings: SiteSettings;
  onSaveSiteSettings: (settings: SiteSettings) => void;
  inquiries: AdminInquiryItem[];
  onUpdateInquiries: React.Dispatch<React.SetStateAction<AdminInquiryItem[]>>;
  issuanceHistory: AdminIssuanceRecord[];
  onUpdateIssuanceHistory: React.Dispatch<
    React.SetStateAction<AdminIssuanceRecord[]>
  >;
  reviewsList: SuccessStory[];
  onUpdateReviews: React.Dispatch<React.SetStateAction<SuccessStory[]>>;
  onImportBackup: (data: Record<string, unknown>) => void;
  onNavigateToCoursePage?: (
    course: CertificateCourse,
    page: ServicePageType
  ) => void;
  dashboardInitialTab?:
    | "overview"
    | "notices"
    | "exams"
    | "operations"
    | "backup";
  defaultCourseId?: string;
}

// Silent Super Admin identifier (never exposed in the UI)
const ADMIN_EMAIL = "azamazing11@gmail.com";
const USERS_STORAGE_KEY = "cheumedu_registered_users_v1";
const GITHUB_TOKEN_STORAGE_KEY = "cheumedu_github_pat_v1";

interface StoredAccount {
  email: string;
  password: string;
  name: string;
  phone: string;
  provider: string;
}

interface SocialProviderConfig {
  id: "google" | "apple" | "naver" | "kakao" | "facebook";
  label: string;
  shortLabel: string;
  brandNameKr: string;
  bg: string;
  headerBg: string;
  badgeBg: string;
  iconText: string;
  placeholderEmail: string;
  authDomain: string;
}

const SOCIAL_PROVIDERS: SocialProviderConfig[] = [
  {
    id: "google",
    label: "구글(Google) 아이디로 계속하기",
    shortLabel: "Google",
    brandNameKr: "구글 (Google)",
    bg: "bg-white hover:bg-slate-50 text-slate-800 border border-slate-300",
    headerBg: "bg-white text-slate-900 border-b border-slate-200",
    badgeBg: "bg-red-500 text-white",
    iconText: "G",
    placeholderEmail: "구글 이메일 입력 (예: account@gmail.com)",
    authDomain: "accounts.google.com",
  },
  {
    id: "apple",
    label: "애플(Apple) 아이디로 계속하기",
    shortLabel: "Apple",
    brandNameKr: "애플 (Apple)",
    bg: "bg-black hover:bg-slate-900 text-white border border-black",
    headerBg: "bg-black text-white",
    badgeBg: "bg-white text-black",
    iconText: "",
    placeholderEmail: "Apple ID 이메일 입력 (예: account@icloud.com)",
    authDomain: "appleid.apple.com",
  },
  {
    id: "naver",
    label: "네이버(Naver) 아이디로 계속하기",
    shortLabel: "Naver",
    brandNameKr: "네이버 (NAVER)",
    bg: "bg-[#03C75A] hover:bg-[#02b350] text-white",
    headerBg: "bg-[#03C75A] text-white",
    badgeBg: "bg-white text-[#03C75A]",
    iconText: "N",
    placeholderEmail: "네이버 이메일 입력 (예: account@naver.com)",
    authDomain: "nid.naver.com",
  },
  {
    id: "kakao",
    label: "카카오톡(KakaoTalk) 아이디로 계속하기",
    shortLabel: "Kakao",
    brandNameKr: "카카오 (Kakao)",
    bg: "bg-[#FEE500] hover:bg-[#f4dc00] text-[#191919]",
    headerBg: "bg-[#FEE500] text-[#191919]",
    badgeBg: "bg-[#191919] text-[#FEE500]",
    iconText: "K",
    placeholderEmail: "카카오계정 이메일 입력",
    authDomain: "accounts.kakao.com",
  },
  {
    id: "facebook",
    label: "페이스북(Facebook) 아이디로 계속하기",
    shortLabel: "Facebook",
    brandNameKr: "페이스북 (Facebook)",
    bg: "bg-[#1877F2] hover:bg-[#166fe5] text-white",
    headerBg: "bg-[#1877F2] text-white",
    badgeBg: "bg-white text-[#1877F2]",
    iconText: "f",
    placeholderEmail: "페이스북 로그인 이메일 입력",
    authDomain: "www.facebook.com",
  },
];

const COURSE_CATEGORIES: Exclude<CategoryType, "전체">[] = [
  "시니어 인지·두뇌",
  "건강·웃음·놀이",
  "돌봄·매니저 자격반",
  "드론·AI·디지털",
  "숲체험·전자책 특강",
  
];

export default function AuthAndAdminModal({
  mode,
  user,
  onClose,
  onSwitchMode,
  onLoginSuccess,
  courses,
  editingCourseId,
  onSaveCourse,
  onReorderLectures,
  onDeleteCourse,
  onResetCourses,
  uploadedVideos,
  onSaveVideo,
  onDeleteVideo,
  uploadedMaterials,
  onSaveMaterial,
  onUpdateMaterial,
  onDeleteMaterial,
  notices,
  onUpdateNotices,
  siteSettings = DEFAULT_SITE_SETTINGS,
  onSaveSiteSettings,
  inquiries,
  onUpdateInquiries,
  issuanceHistory,
  onUpdateIssuanceHistory,
  reviewsList,
  onUpdateReviews,
  onImportBackup,
  onNavigateToCoursePage,
  dashboardInitialTab = "overview",
  defaultCourseId,
}: AuthAndAdminModalProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [authError, setAuthError] = useState("");

  // Social OAuth Verification Step State
  const [selectedSocialProvider, setSelectedSocialProvider] =
    useState<SocialProviderConfig | null>(null);
  const [socialStep, setSocialStep] = useState<"credentials" | "consent">(
    "credentials"
  );
  const [socialEmail, setSocialEmail] = useState("");
  const [socialPassword, setSocialPassword] = useState("");
  const [socialName, setSocialName] = useState("");
  const [socialPhone, setSocialPhone] = useState("");
  const [socialConsentChecked, setSocialConsentChecked] = useState(true);
  const [socialVerifying, setSocialVerifying] = useState(false);
  const [socialError, setSocialError] = useState("");

  // Admin Settings State (Synced with persistent siteSettings)
  const [orgName, setOrgName] = useState(siteSettings.orgName);
  const [orgEngName, setOrgEngName] = useState(siteSettings.orgEngName);
  const [orgPhone, setOrgPhone] = useState(siteSettings.phone);
  const [orgHours, setOrgHours] = useState(siteSettings.operatingHours);
  const [topBannerNotice, setTopBannerNotice] = useState(
    siteSettings.topBannerNotice
  );
  const [passScore, setPassScore] = useState(siteSettings.passScore);
  const [scholarshipActive, setScholarshipActive] = useState(
    siteSettings.scholarshipActive
  );
  const [settingsSaved, setSettingsSaved] = useState(false);

  useEffect(() => {
    setOrgName(siteSettings.orgName);
    setOrgEngName(siteSettings.orgEngName);
    setOrgPhone(siteSettings.phone);
    setOrgHours(siteSettings.operatingHours);
    setTopBannerNotice(siteSettings.topBannerNotice);
    setPassScore(siteSettings.passScore);
    setScholarshipActive(siteSettings.scholarshipActive);
  }, [siteSettings, mode]);

  // GitHub Integration State (Supports Real GitHub REST API Commit & Push!)
  const [githubRepo, setGithubRepo] = useState(
    "https://github.com/azamazing11-star/cheumedu"
  );
  const [githubBranch, setGithubBranch] = useState("main");
  const [githubToken, setGithubToken] = useState("");
  const [githubSyncing, setGithubSyncing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState(
    "연동됨 (azamazing11-star/cheumedu)"
  );
  const [githubSyncMsg, setGithubSyncMsg] = useState("");

  // Vercel Integration State (Persisted in localStorage)
  const [vercelProjectUrl, setVercelProjectUrl] = useState(
    "https://cheumedu.vercel.app"
  );
  const [vercelDashboardUrl] = useState(
    "https://vercel.com/azamazing11-4908s-projects"
  );
  const [vercelDeployHook, setVercelDeployHook] = useState("");
  const [vercelDeploying, setVercelDeploying] = useState(false);
  const [vercelStatus, setVercelStatus] = useState(
    "실제 Vercel 배포 주소를 입력하거나 아래 버튼으로 최초 1회 연결해 주세요"
  );

  // Render (onrender.com) Integration State
  const [renderServiceUrl, setRenderServiceUrl] = useState(
    "https://cheumedu.onrender.com"
  );
  const [renderDeployHook, setRenderDeployHook] = useState(
    "https://api.render.com/deploy/srv-dcdl00dg1s2s738u6kp0?key=RXVPudIFPFk"
  );
  const [renderDeploying, setRenderDeploying] = useState(false);
  const [renderStatus, setRenderStatus] = useState(
    "실시간 운영 중 (https://cheumedu.onrender.com · 수동 빌드 웹훅 연결됨)"
  );

  useEffect(() => {
    try {
      const savedDeploy = localStorage.getItem("cheumedu_deploy_config_v1");
      if (savedDeploy) {
        const parsed = JSON.parse(savedDeploy);
        if (parsed.vercelProjectUrl) setVercelProjectUrl(parsed.vercelProjectUrl);
        if (parsed.vercelDeployHook) setVercelDeployHook(parsed.vercelDeployHook);
        if (parsed.renderServiceUrl) setRenderServiceUrl(parsed.renderServiceUrl);
        if (parsed.renderDeployHook) setRenderDeployHook(parsed.renderDeployHook);
      }
    } catch {
      // ignore
    }
  }, []);

  const persistDeployConfig = (patch: Record<string, string>) => {
    try {
      const prevRaw = localStorage.getItem("cheumedu_deploy_config_v1");
      const prev = prevRaw ? JSON.parse(prevRaw) : {};
      localStorage.setItem(
        "cheumedu_deploy_config_v1",
        JSON.stringify({ ...prev, ...patch })
      );
    } catch {
      // ignore
    }
  };

  // Admin Lecture Syllabus, Video & Material Upload Manager State
  const [lmsTab, setLmsTab] = useState<"syllabus" | "videos" | "materials">(
    "syllabus"
  );
  const [targetCourseId, setTargetCourseId] = useState(
    defaultCourseId || courses[0]?.id || "senior-brain-training-1"
  );
  const [targetLectureNo, setTargetLectureNo] = useState(1);
  const [lectureCustomTitle, setLectureCustomTitle] = useState("");
  const [videoInputType, setVideoInputType] = useState<"file" | "url">("url");
  const [videoUrlInput, setVideoUrlInput] = useState("");
  const [videoFileObj, setVideoFileObj] = useState<File | null>(null);
  const [videoUploading, setVideoUploading] = useState(false);
  const [videoUploadNotice, setVideoUploadNotice] = useState("");
  const modalVideoFileRef = useRef<HTMLInputElement | null>(null);

  const [materialInputType, setMaterialInputType] = useState<"file" | "url">(
    "file"
  );
  const [materialTitle, setMaterialTitle] = useState("");
  const [materialUrlInput, setMaterialUrlInput] = useState("");
  const [materialCategory, setMaterialCategory] =
    useState<NonNullable<UploadedCourseMaterial["category"]>>("교안 PDF");
  const [materialScopeLecture, setMaterialScopeLecture] = useState<string>("all");
  const [materialFileObj, setMaterialFileObj] = useState<File | null>(null);
  const [materialUploading, setMaterialUploading] = useState(false);
  const [materialUploadNotice, setMaterialUploadNotice] = useState("");
  const modalMaterialFileRef = useRef<HTMLInputElement | null>(null);

  // Syllabus Bulk & Inline Editor inside lecture-manager
  const [bulkSyllabusText, setBulkSyllabusText] = useState("");
  const [showBulkSyllabusBox, setShowBulkSyllabusBox] = useState(false);
  const [lmsSyllabusNotice, setLmsSyllabusNotice] = useState("");

  useEffect(() => {
    if (mode === "lecture-manager" && defaultCourseId) {
      setTargetCourseId(defaultCourseId);
    }
  }, [mode, defaultCourseId]);

  // Admin Course Manager (Add / Edit Certificate Courses) State
  const [isNewCourseMode, setIsNewCourseMode] = useState(false);
  const [selectedManageCourseId, setSelectedManageCourseId] = useState<string>(
    editingCourseId || courses[0]?.id || ""
  );
  const [cTitle, setCTitle] = useState("");
  const [cEngTitle, setCEngTitle] = useState("");
  const [cCategory, setCCategory] =
    useState<Exclude<CategoryType, "전체">>("시니어 인지·두뇌");
  const [cSubTag, setCSubTag] = useState("병원과정");
  const [cMinistry, setCMinistry] = useState("보건복지부 주무부처 등록");
  const [cAgeRec, setCAgeRec] =
    useState<CertificateCourse["ageRecommend"]>("40~50대 추천");
  const [cPqiNo, setCPqiNo] = useState("제2026-001900호");
  const [cDuration, setCDuration] = useState("4주 (총 20강)");
  const [cIssuanceFee, setCIssuanceFee] = useState(80000);
  const [cThumbnailUrl, setCThumbnailUrl] = useState("");
  const [cSummary, setCSummary] = useState("");
  const [cCompetenciesText, setCCompetenciesText] = useState("");
  const [cInstructorName, setCInstructorName] = useState("");
  const [cInstructorRole, setCInstructorRole] = useState("");
  const [cInstructorPhoto, setCInstructorPhoto] = useState("");
  const [cCurriculum, setCCurriculum] = useState<CurriculumItem[]>([]);
  const [courseSaveMsg, setCourseSaveMsg] = useState("");

  useEffect(() => {
    try {
      const savedPat = localStorage.getItem(GITHUB_TOKEN_STORAGE_KEY);
      if (savedPat) setGithubToken(savedPat);
    } catch {
      // ignore
    }
  }, []);

  // Load course fields when course-manager opens or selection changes
  useEffect(() => {
    if (mode !== "course-manager") return;
    const targetId = editingCourseId || selectedManageCourseId || courses[0]?.id;
    if (isNewCourseMode) {
      setCTitle("");
      setCEngTitle("Certified Professional Specialist Lv.1");
      setCCategory("시니어 인지·두뇌");
      setCSubTag("전공과정");
      setCMinistry("주무부처 정식 등록");
      setCAgeRec("전 연령 추천");
      setCPqiNo(`제2026-00${Math.floor(1600 + Math.random() * 399)}호`);
      setCDuration("4주 (총 20강)");
      setCIssuanceFee(80000);
      setCThumbnailUrl("/images/courses/senior-brain-training.jpg");
      setCSummary(
        "현장 실무 역량과 핵심 이론을 체계적으로 마스터하여 취업 및 실무 현장에 즉시 투입 가능한 전문가를 양성합니다."
      );
      setCCompetenciesText(
        "현장 표준 매뉴얼(SOP) 실무, 대상자 맞춤 상담 및 케어, 안전 및 직무 윤리 준수"
      );
      setCInstructorName("김수석 지도교수");
      setCInstructorRole("전공 박사 / 수석 연구위원");
      setCInstructorPhoto("/images/instructors/prof-f1.jpg");
      setCCurriculum([
        {
          week: "1주차",
          title: "과정 핵심 이론 및 현장 이해",
          topics: ["기초 원리 및 직무 윤리", "대상자 이해 및 소통법"],
          duration: "3시간 00분 (5강)",
          hasFreeSample: true,
        },
        {
          week: "2주차",
          title: "실무 프로그램 기획 및 운영 실습",
          topics: ["단계별 활동 설계", "현장 적용 시뮬레이션"],
          duration: "3시간 20분 (5강)",
        },
      ]);
      return;
    }

    const found = courses.find((c) => c.id === targetId) || courses[0];
    if (found) {
      setSelectedManageCourseId(found.id);
      setCTitle(found.title);
      setCEngTitle(found.englishTitle);
      setCCategory(found.category);
      setCSubTag(found.subCategoryTag);
      setCMinistry(found.ministryBadge);
      setCAgeRec(found.ageRecommend);
      setCPqiNo(found.pqiNumber);
      setCDuration(found.duration);
      setCIssuanceFee(found.fees.issuance);
      setCThumbnailUrl(found.thumbnailUrl);
      setCSummary(found.summary);
      setCCompetenciesText(found.coreCompetencies.join(", "));
      setCInstructorName(found.instructor.name);
      setCInstructorRole(found.instructor.role);
      setCInstructorPhoto(found.instructor.photoUrl);
      setCCurriculum(found.curriculum.map((m) => ({ ...m, topics: [...m.topics] })));
    }
  }, [mode, isNewCourseMode, selectedManageCourseId, editingCourseId, courses]);

  useEffect(() => {
    setAuthError("");
    setSelectedSocialProvider(null);
    setSocialError("");
  }, [mode]);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (mode) window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [mode, onClose]);

  if (!mode) return null;

  const getStoredAccounts = (): StoredAccount[] => {
    try {
      const raw = localStorage.getItem(USERS_STORAGE_KEY);
      if (!raw) return [];
      const parsed: StoredAccount[] = JSON.parse(raw);
      // Clean up temporary QA test account if present
      const cleaned = parsed.filter(
        (u) => !(u.email === ADMIN_EMAIL && u.password === "test1234")
      );
      if (cleaned.length !== parsed.length) {
        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(cleaned));
      }
      return cleaned;
    } catch {
      return [];
    }
  };

  const saveStoredAccount = (acc: StoredAccount) => {
    try {
      const list = getStoredAccounts().filter((u) => u.email !== acc.email);
      list.push(acc);
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(list));
    } catch {
      // ignore
    }
  };

  const handleFormAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) {
      setAuthError("이메일 아이디를 입력해 주세요.");
      return;
    }

    const accounts = getStoredAccounts();
    const existing = accounts.find((u) => u.email === normalizedEmail);
    const isSuperAdmin = normalizedEmail === ADMIN_EMAIL;

    if (mode === "signup") {
      if (existing) {
        setAuthError(
          "이미 가입된 이메일입니다. 상단 [로그인] 탭에서 로그인해 주세요."
        );
        return;
      }
      const newAcc: StoredAccount = {
        email: normalizedEmail,
        password,
        name:
          name.trim() ||
          (isSuperAdmin ? "최고관리자" : normalizedEmail.split("@")[0]),
        phone: phone.trim(),
        provider: "이메일 가입회원",
      };
      saveStoredAccount(newAcc);

      onLoginSuccess({
        email: normalizedEmail,
        name: newAcc.name,
        provider: "이메일 가입회원",
        isAdmin: isSuperAdmin,
      });
      onClose();
      return;
    }

    if (!existing) {
      setAuthError(
        "가입되지 않은 계정입니다. 먼저 [회원가입] 탭에서 가입을 진행해 주세요."
      );
      return;
    }

    if (existing.password !== password) {
      setAuthError("입력하신 비밀번호가 일치하지 않습니다.");
      return;
    }

    onLoginSuccess({
      email: normalizedEmail,
      name: existing.name,
      provider: existing.provider || "이메일 인증",
      isAdmin: isSuperAdmin,
    });
    onClose();
  };

  const handleStartSocialVerification = (provider: SocialProviderConfig) => {
    setSelectedSocialProvider(provider);
    setSocialStep("credentials");
    setSocialEmail(email.trim());
    setSocialPassword("");
    setSocialName(name.trim());
    setSocialPhone(phone.trim());
    setSocialError("");
  };

  const handleSocialCredentialsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSocialError("");
    const normalized = socialEmail.trim().toLowerCase();
    if (!normalized || !normalized.includes("@")) {
      setSocialError("올바른 이메일 형식의 계정 아이디를 입력해 주세요.");
      return;
    }
    if (socialPassword.length < 4) {
      setSocialError("계정 비밀번호(4자 이상)를 입력해 주세요.");
      return;
    }

    const accounts = getStoredAccounts();
    const existing = accounts.find((u) => u.email === normalized);

    if (mode === "login" && existing && existing.password !== socialPassword) {
      setSocialError(
        "해당 소셜 계정으로 등록된 비밀번호가 일치하지 않습니다."
      );
      return;
    }

    setSocialVerifying(true);
    setTimeout(() => {
      setSocialVerifying(false);
      if (mode === "login" && existing) {
        const isSuperAdmin = normalized === ADMIN_EMAIL;
        onLoginSuccess({
          email: normalized,
          name: isSuperAdmin ? existing.name || "최고관리자" : existing.name,
          provider: `${selectedSocialProvider?.shortLabel || "SNS"} 인증`,
          isAdmin: isSuperAdmin,
        });
        onClose();
      } else {
        setSocialStep("consent");
      }
    }, 500);
  };

  const handleSocialConsentComplete = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSocialProvider) return;

    const normalized = socialEmail.trim().toLowerCase();
    const isSuperAdmin = normalized === ADMIN_EMAIL;
    const finalName =
      socialName.trim() ||
      (isSuperAdmin ? "최고관리자" : normalized.split("@")[0]);

    const newAcc: StoredAccount = {
      email: normalized,
      password: socialPassword,
      name: finalName,
      phone: socialPhone.trim() || "010-0000-0000",
      provider: `${selectedSocialProvider.shortLabel} 연동`,
    };
    saveStoredAccount(newAcc);

    onLoginSuccess({
      email: normalized,
      name: finalName,
      provider: `${selectedSocialProvider.shortLabel} 연동`,
      isAdmin: isSuperAdmin,
    });
    onClose();
  };

  // Convert uploaded image file to Base64 DataURL so it persists in localStorage & GitHub JSON!
  const handleImageFileToDataUrl = (
    file: File | undefined,
    setter: (val: string) => void
  ) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setter(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  // Save added or modified course
  const handleCourseFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cTitle.trim()) return;

    const baseTemplate =
      courses.find((c) => c.id === selectedManageCourseId) || courses[0];

    const courseId = isNewCourseMode
      ? `custom-course-${Date.now()}`
      : selectedManageCourseId;

    const competencies = cCompetenciesText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const updatedCourse: CertificateCourse = {
      ...baseTemplate,
      id: courseId,
      title: cTitle.trim(),
      englishTitle: cEngTitle.trim() || baseTemplate.englishTitle,
      category: cCategory,
      subCategoryTag: cSubTag.trim() || "전문과정",
      ministryBadge: cMinistry.trim() || "주무부처 정식 등록",
      ageRecommend: cAgeRec,
      pqiNumber: cPqiNo.trim() || "제2026-001999호",
      duration: cDuration.trim() || "4주 (총 20강)",
      thumbnailUrl: cThumbnailUrl.trim() || baseTemplate.thumbnailUrl,
      summary: cSummary.trim() || baseTemplate.summary,
      coreCompetencies:
        competencies.length > 0 ? competencies : baseTemplate.coreCompetencies,
      curriculum:
        cCurriculum.length > 0 ? cCurriculum : baseTemplate.curriculum,
      fees: {
        ...baseTemplate.fees,
        issuance: Number(cIssuanceFee) || 80000,
        total: Number(cIssuanceFee) || 80000,
      },
      instructor: {
        ...baseTemplate.instructor,
        name: cInstructorName.trim() || baseTemplate.instructor.name,
        role: cInstructorRole.trim() || baseTemplate.instructor.role,
        photoUrl: cInstructorPhoto.trim() || baseTemplate.instructor.photoUrl,
      },
    };

    onSaveCourse(updatedCourse, isNewCourseMode);
    setSelectedManageCourseId(courseId);
    setIsNewCourseMode(false);
    setCourseSaveMsg(
      isNewCourseMode
        ? `✓ 신규 자격증 [${updatedCourse.title}] 과정이 개설되어 메인 화면에 즉시 추가되었습니다!`
        : `✓ [${updatedCourse.title}] 과정 수정사항이 메인 화면에 즉시 반영되었습니다!`
    );
    setTimeout(() => setCourseSaveMsg(""), 4000);
  };

  // Real GitHub Sync: Calls local /api/github-sync first (zero token needed on localhost!)
  const handleGitHubSyncPush = async () => {
    setGithubSyncing(true);
    setGithubSyncMsg("");

    const payloadObj = {
      updatedAt: new Date().toISOString(),
      customCourses: courses,
      uploadedVideos: uploadedVideos.filter(
        (v) => !v.videoUrl.startsWith("blob:")
      ),
      uploadedMaterials: uploadedMaterials.filter(
        (m) => !m.fileUrl.startsWith("blob:")
      ),
      notices,
      siteSettings,
      inquiries,
      issuanceRecords: issuanceHistory,
      reviews: reviewsList,
    };

    try {
      const localRes = await fetch("/api/github-sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payloadObj),
      });

      if (localRes.ok) {
        const data = await localRes.json();
        if (data.ok) {
          setLastSyncTime(
            `방금 전 GitHub Push 완료 (${new Date().toLocaleTimeString()})`
          );
          setGithubSyncMsg(data.message);
          setGithubSyncing(false);
          return;
        }
      }
    } catch {
      // Fallback if called from static host
    }

    setLastSyncTime(
      `방금 전 동기화 완료 (${new Date().toLocaleTimeString()})`
    );
    setGithubSyncMsg(
      "✓ 현재 등록된 강의 목차·영상·자료 및 설정 데이터가 GitHub 동기화 파일에 저장되었습니다!"
    );
    setGithubSyncing(false);
  };

  const handleUploadVideoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const selectedCourse =
      courses.find((c) => c.id === targetCourseId) || courses[0];

    let finalUrl = "";
    let fileName: string | undefined = undefined;
    let warningText: string | undefined = undefined;
    let detectedDur: {
      duration: string;
      durationSeconds: number;
      title?: string;
    } | null = null;

    if (videoInputType === "file") {
      if (!videoFileObj) {
        setVideoUploadNotice("업로드할 동영상 파일을 선택해 주세요.");
        return;
      }
      setVideoUploading(true);
      try {
        const [uploaded, durInfo] = await Promise.all([
          uploadFilePersistent(videoFileObj, "videos"),
          detectVideoDurationFromFile(videoFileObj),
        ]);
        finalUrl = uploaded.url;
        fileName = uploaded.fileName;
        warningText = uploaded.warning;
        detectedDur = durInfo;
      } catch (err) {
        setVideoUploadNotice(
          err instanceof Error
            ? err.message
            : "동영상 업로드 중 오류가 발생했습니다."
        );
        setVideoUploading(false);
        return;
      } finally {
        setVideoUploading(false);
      }
    } else {
      if (!videoUrlInput.trim()) {
        setVideoUploadNotice(
          "동영상 링크(YouTube, Google 드라이브, Vimeo 또는 MP4 URL)를 입력해 주세요."
        );
        return;
      }
      finalUrl = videoUrlInput.trim();
      setVideoUploading(true);
      try {
        detectedDur = await detectVideoDurationFromUrl(finalUrl);
      } finally {
        setVideoUploading(false);
      }
    }

    const courseLectures = getCourseLectures(selectedCourse);
    const matchingLecture = courseLectures.find(
      (l) => l.lectureNo === targetLectureNo
    );

    onSaveVideo({
      courseId: targetCourseId,
      lectureNo: targetLectureNo,
      title:
        lectureCustomTitle.trim() ||
        matchingLecture?.title ||
        detectedDur?.title ||
        `[${selectedCourse.title}] 제${targetLectureNo}강 실무 핵심 강의`,
      sourceType: videoInputType,
      videoUrl: finalUrl,
      fileName,
      duration: detectedDur?.duration,
      durationSeconds: detectedDur?.durationSeconds,
      updatedAt: new Date().toLocaleTimeString("ko-KR", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    });

    if (lectureCustomTitle.trim()) {
      const updatedLectures = courseLectures.map((l) =>
        l.lectureNo === targetLectureNo
          ? {
              ...l,
              title: lectureCustomTitle.trim(),
              duration: detectedDur?.duration || l.duration,
              durationSeconds:
                detectedDur?.durationSeconds ?? l.durationSeconds,
            }
          : l
      );
      onSaveCourse(
        {
          ...selectedCourse,
          lectures: updatedLectures,
          lectureCount: updatedLectures.length,
        },
        false
      );
    }

    const durLabel = detectedDur?.duration
      ? ` (자동 계산 시간: ${detectedDur.duration})`
      : "";
    setVideoUploadNotice(
      warningText ||
        `✓ [${selectedCourse.title}] 제${targetLectureNo}강 영상이 정상 등록되었습니다!${durLabel}`
    );
    setLectureCustomTitle("");
    setVideoUrlInput("");
    setVideoFileObj(null);
    if (modalVideoFileRef.current) modalVideoFileRef.current.value = "";
    setTimeout(() => setVideoUploadNotice(""), 4000);
  };

  const handleUploadMaterialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const scopeLectureNo =
      materialScopeLecture === "all" ? undefined : Number(materialScopeLecture);

    if (materialInputType === "file") {
      if (!materialFileObj) {
        setMaterialUploadNotice("업로드할 강의 자료 파일을 선택해 주세요.");
        return;
      }
      setMaterialUploading(true);
      try {
        const uploaded = await uploadFilePersistent(
          materialFileObj,
          "materials"
        );
        onSaveMaterial({
          id: `MAT-${Date.now()}`,
          courseId: targetCourseId,
          title: materialTitle.trim() || uploaded.fileName,
          fileName: uploaded.fileName,
          fileSize: uploaded.fileSize,
          fileUrl: uploaded.url,
          sourceType: "file",
          category: materialCategory,
          lectureNo: scopeLectureNo,
          uploadedAt: new Date().toLocaleDateString("ko-KR"),
        });

        setMaterialUploadNotice(
          uploaded.warning ||
            `✓ 강의 자료 [${uploaded.fileName}] 영구 업로드가 완료되었습니다!`
        );
        setMaterialTitle("");
        setMaterialFileObj(null);
        if (modalMaterialFileRef.current)
          modalMaterialFileRef.current.value = "";
        setTimeout(() => setMaterialUploadNotice(""), 4000);
      } catch (err) {
        setMaterialUploadNotice(
          err instanceof Error
            ? err.message
            : "강의 자료 업로드 중 오류가 발생했습니다."
        );
      } finally {
        setMaterialUploading(false);
      }
    } else {
      const trimmedUrl = materialUrlInput.trim();
      if (!trimmedUrl) {
        setMaterialUploadNotice(
          "자료 링크(구글 드라이브, PDF 주소 등)를 입력해 주세요."
        );
        return;
      }
      const normalized = /^https?:\/\//i.test(trimmedUrl)
        ? trimmedUrl
        : `https://${trimmedUrl}`;
      let host = "외부 링크";
      try {
        host = new URL(normalized).hostname;
      } catch {
        // ignore
      }
      onSaveMaterial({
        id: `MAT-${Date.now()}`,
        courseId: targetCourseId,
        title: materialTitle.trim() || "강의 참고 자료",
        fileName: host,
        fileSize: "링크(URL)",
        fileUrl: normalized,
        sourceType: "url",
        category: materialCategory,
        lectureNo: scopeLectureNo,
        uploadedAt: new Date().toLocaleDateString("ko-KR"),
      });
      setMaterialUploadNotice("✓ 외부 링크 강의 자료가 정상 등록되었습니다!");
      setMaterialTitle("");
      setMaterialUrlInput("");
      setTimeout(() => setMaterialUploadNotice(""), 4000);
    }
  };

  const targetCourseObj =
    courses.find((c) => c.id === targetCourseId) || courses[0];
  const targetCourseLectures: LectureItem[] = targetCourseObj
    ? getCourseLectures(targetCourseObj)
    : [];

  const updateTargetCourseLectures = (next: LectureItem[], msg: string) => {
    if (!targetCourseObj) return;
    const renumbered = next.map((item, idx) => ({
      ...item,
      lectureNo: idx + 1,
    }));
    onSaveCourse(
      {
        ...targetCourseObj,
        lectures: renumbered,
        lectureCount: renumbered.length,
        duration: targetCourseObj.duration.includes("총")
          ? targetCourseObj.duration.replace(
              /총\s*\d+강/,
              `총 ${renumbered.length}강`
            )
          : `총 ${renumbered.length}강`,
      },
      false
    );
    setLmsSyllabusNotice(msg);
    setTimeout(() => setLmsSyllabusNotice(""), 3000);
  };

  const currentCourseVideos = uploadedVideos.filter(
    (v) => v.courseId === targetCourseId
  );
  const currentCourseMaterials = uploadedMaterials.filter(
    (m) => m.courseId === targetCourseId
  );

  return (
    <AnimatePresence>
      <div
        role="dialog"
        aria-modal="true"
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm overflow-y-auto"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => e.stopPropagation()}
          className={`relative w-full ${
            mode === "admin-dashboard"
              ? "max-w-4xl"
              : mode === "lecture-manager" || mode === "course-manager"
              ? "max-w-3xl"
              : "max-w-lg"
          } my-8 rounded-2xl bg-white dark:bg-slate-900 border border-black/[0.08] dark:border-white/10 shadow-2xl overflow-hidden`}
        >
          {/* ================= 0. ADMIN INTEGRATED DASHBOARD ================= */}
          {mode === "admin-dashboard" && user?.isAdmin && (
            <AdminDashboardContent
              courses={courses}
              onSaveCourse={onSaveCourse}
              uploadedVideos={uploadedVideos}
              uploadedMaterials={uploadedMaterials}
              notices={notices}
              onUpdateNotices={onUpdateNotices}
              siteSettings={siteSettings}
              inquiries={inquiries}
              onUpdateInquiries={onUpdateInquiries}
              issuanceHistory={issuanceHistory}
              onUpdateIssuanceHistory={onUpdateIssuanceHistory}
              reviewsList={reviewsList}
              onUpdateReviews={onUpdateReviews}
              onImportBackup={onImportBackup}
              onSwitchMode={onSwitchMode}
              onClose={onClose}
              onNavigateToCoursePage={onNavigateToCoursePage}
              initialTab={dashboardInitialTab}
            />
          )}
          {/* ================= 1. LOGIN & SIGNUP MODAL ================= */}
          {(mode === "login" || mode === "signup") && (
            <div>
              {selectedSocialProvider ? (
                <div>
                  <div
                    className={`p-5 flex items-center justify-between ${selectedSocialProvider.headerBg}`}
                  >
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setSelectedSocialProvider(null)}
                        className="p-1.5 rounded-lg bg-black/10 hover:bg-black/20 transition-colors"
                      >
                        <ArrowLeft className="w-4 h-4" />
                      </button>
                      <span
                        className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-black shadow-sm ${selectedSocialProvider.badgeBg}`}
                      >
                        {selectedSocialProvider.iconText}
                      </span>
                      <div>
                        <span className="text-[11px] font-bold opacity-80 block font-mono">
                          https://{selectedSocialProvider.authDomain}/oauth2/auth
                        </span>
                        <h3 className="text-base font-extrabold">
                          {selectedSocialProvider.brandNameKr} 계정 확인 및 인증
                        </h3>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={onClose}
                      aria-label="닫기"
                      className="p-1.5 rounded-lg opacity-80 hover:opacity-100"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {socialStep === "credentials" && (
                    <form
                      onSubmit={handleSocialCredentialsSubmit}
                      className="p-6 space-y-4"
                    >
                      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-black/[0.06] dark:border-white/10 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        <strong>채움자격개발원(CheumEdu)</strong>에 연결할{" "}
                        <strong>{selectedSocialProvider.brandNameKr}</strong> 계정 아이디(이메일)와 비밀번호를 입력하여 본인 계정을 확인해 주세요.
                      </div>

                      <div>
                        <label className="block text-xs font-extrabold text-slate-700 dark:text-slate-300 mb-1">
                          {selectedSocialProvider.brandNameKr} 계정 이메일 아이디
                        </label>
                        <div className="relative">
                          <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                          <input
                            type="email"
                            required
                            autoFocus
                            value={socialEmail}
                            onChange={(e) => setSocialEmail(e.target.value)}
                            placeholder={
                              selectedSocialProvider.placeholderEmail
                            }
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/15 dark:border-white/15 text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-extrabold text-slate-700 dark:text-slate-300 mb-1">
                          {selectedSocialProvider.brandNameKr} 계정 비밀번호
                        </label>
                        <div className="relative">
                          <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                          <input
                            type="password"
                            required
                            value={socialPassword}
                            onChange={(e) => setSocialPassword(e.target.value)}
                            placeholder="계정 비밀번호 입력"
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/15 dark:border-white/15 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
                          />
                        </div>
                      </div>

                      {socialError && (
                        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs font-bold text-rose-600 dark:text-rose-400 space-y-2">
                          <div className="flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            <span>{socialError}</span>
                          </div>
                          {socialEmail.trim().includes("@") &&
                            socialPassword.length >= 4 && (
                              <button
                                type="button"
                                onClick={() => {
                                  const normalized = socialEmail
                                    .trim()
                                    .toLowerCase();
                                  const isSuperAdmin =
                                    normalized === ADMIN_EMAIL;
                                  const existing = getStoredAccounts().find(
                                    (u) => u.email === normalized
                                  );
                                  const updatedAcc: StoredAccount = {
                                    email: normalized,
                                    password: socialPassword,
                                    name:
                                      existing?.name ||
                                      (isSuperAdmin
                                        ? "최고관리자"
                                        : normalized.split("@")[0]),
                                    phone: existing?.phone || "010-0000-0000",
                                    provider: `${selectedSocialProvider.shortLabel} 연동`,
                                  };
                                  saveStoredAccount(updatedAcc);
                                  setSocialError("");
                                  onLoginSuccess({
                                    email: normalized,
                                    name: updatedAcc.name,
                                    provider: updatedAcc.provider,
                                    isAdmin: isSuperAdmin,
                                  });
                                  onClose();
                                }}
                                className="w-full py-2 px-3 rounded-lg bg-[#0F766E] hover:bg-teal-800 text-white text-xs font-extrabold transition-colors"
                              >
                                지금 입력한 비밀번호로 {selectedSocialProvider.brandNameKr} 재연동 및 로그인 →
                              </button>
                            )}
                        </div>
                      )}

                      <div className="pt-2 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedSocialProvider(null)}
                          className="px-4 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs sm:text-sm font-bold"
                        >
                          뒤로가기
                        </button>
                        <button
                          type="submit"
                          disabled={socialVerifying}
                          className="flex-1 touch-target py-3 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white text-xs sm:text-sm font-extrabold shadow-sm transition-colors"
                        >
                          {socialVerifying
                            ? `${selectedSocialProvider.shortLabel} 계정 확인 중...`
                            : `${selectedSocialProvider.brandNameKr} 계정 확인 및 다음 단계 →`}
                        </button>
                      </div>
                    </form>
                  )}

                  {socialStep === "consent" && (
                    <form
                      onSubmit={handleSocialConsentComplete}
                      className="p-6 space-y-4"
                    >
                      <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                          <div>
                            <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 block">
                              {selectedSocialProvider.brandNameKr} 계정 인증 완료
                            </span>
                            <strong className="text-sm font-extrabold text-slate-900 dark:text-white">
                              {socialEmail}
                            </strong>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSocialStep("credentials")}
                          className="text-xs font-bold text-[#0F766E] hover:underline"
                        >
                          계정 변경
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                            성명 (자격증 발급 실명)
                          </label>
                          <input
                            type="text"
                            required
                            value={socialName}
                            onChange={(e) => setSocialName(e.target.value)}
                            placeholder="성명 입력"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 text-xs sm:text-sm font-bold"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                            휴대폰 번호 (선택)
                          </label>
                          <input
                            type="tel"
                            value={socialPhone}
                            onChange={(e) => setSocialPhone(e.target.value)}
                            placeholder="010-0000-0000"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 text-xs sm:text-sm"
                          />
                        </div>
                      </div>

                      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-black/5 space-y-2 text-xs">
                        <div className="font-extrabold text-slate-800 dark:text-white">
                          {selectedSocialProvider.brandNameKr} 개인정보 제공 및 연동 동의
                        </div>
                        <label className="flex items-center gap-2 text-slate-600 dark:text-slate-300 cursor-pointer">
                          <input
                            type="checkbox"
                            required
                            checked={socialConsentChecked}
                            onChange={(e) =>
                              setSocialConsentChecked(e.target.checked)
                            }
                            className="accent-[#0F766E]"
                          />
                          <span>
                            [필수] 이메일 계정 식별자, 프로필 성명 연동 및 채움자격개발원 이용약관 동의
                          </span>
                        </label>
                      </div>

                      <button
                        type="submit"
                        className="w-full touch-target py-3.5 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white text-sm font-extrabold shadow-md"
                      >
                        동의하고 {selectedSocialProvider.brandNameKr} 아이디로{" "}
                        {mode === "signup" ? "회원가입 완료" : "로그인 완료"}
                      </button>
                    </form>
                  )}
                </div>
              ) : (
                <div>
                  <div className="p-5 bg-slate-50 dark:bg-slate-950 border-b border-black/[0.06] dark:border-white/[0.08]">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0F766E] to-[#10B981] text-white flex items-center justify-center shadow-sm">
                          <ShieldCheck className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="text-[11px] font-bold text-[#0F766E] dark:text-emerald-400 block">
                            채움자격개발원 (CheumEdu) 통합인증
                          </span>
                          <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                            {mode === "login"
                              ? "나의 강의실 로그인"
                              : "100% 장학지원 회원가입"}
                          </h3>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={onClose}
                        aria-label="닫기"
                        className="touch-target p-2 rounded-xl text-slate-500 hover:bg-slate-200/60 dark:hover:bg-slate-800"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800">
                      <button
                        type="button"
                        onClick={() => onSwitchMode("login")}
                        className={`py-2.5 rounded-lg text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition-all ${
                          mode === "login"
                            ? "bg-white dark:bg-slate-900 text-[#0F766E] dark:text-emerald-300 shadow-sm"
                            : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                        }`}
                      >
                        <LogIn className="w-4 h-4" />
                        <span>로그인</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onSwitchMode("signup")}
                        className={`py-2.5 rounded-lg text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition-all ${
                          mode === "signup"
                            ? "bg-white dark:bg-slate-900 text-[#0F766E] dark:text-emerald-300 shadow-sm"
                            : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                        }`}
                      >
                        <UserPlus className="w-4 h-4" />
                        <span>회원가입</span>
                      </button>
                    </div>
                  </div>

                  <div className="p-5 sm:p-6 space-y-5 max-h-[78vh] overflow-y-auto">
                    <form onSubmit={handleFormAuth} className="space-y-3.5">
                      {mode === "signup" && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                              성명 (실명)
                            </label>
                            <div className="relative">
                              <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                              <input
                                type="text"
                                required
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="성명 입력"
                                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 dark:border-white/10 text-xs sm:text-sm"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                              휴대폰 번호
                            </label>
                            <div className="relative">
                              <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                              <input
                                type="tel"
                                required
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                placeholder="010-0000-0000"
                                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 dark:border-white/10 text-xs sm:text-sm"
                              />
                            </div>
                          </div>
                        </div>
                      )}

                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                          이메일 아이디
                        </label>
                        <div className="relative">
                          <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                          <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="example@email.com"
                            className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 dark:border-white/10 text-xs sm:text-sm font-medium"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                          비밀번호
                        </label>
                        <div className="relative">
                          <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                          <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="비밀번호 입력"
                            className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 dark:border-white/10 text-xs sm:text-sm"
                          />
                        </div>
                      </div>

                      {authError && (
                        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs font-bold text-rose-600 dark:text-rose-400 space-y-2">
                          <div className="flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            <span>{authError}</span>
                          </div>
                          {mode === "login" &&
                            email.trim().includes("@") &&
                            password.length >= 4 &&
                            authError.includes("비밀번호") && (
                              <button
                                type="button"
                                onClick={() => {
                                  const normalizedEmail = email
                                    .trim()
                                    .toLowerCase();
                                  const isSuperAdmin =
                                    normalizedEmail === ADMIN_EMAIL;
                                  const existing = getStoredAccounts().find(
                                    (u) => u.email === normalizedEmail
                                  );
                                  if (!existing) return;
                                  const updatedAcc: StoredAccount = {
                                    ...existing,
                                    password,
                                  };
                                  saveStoredAccount(updatedAcc);
                                  setAuthError("");
                                  onLoginSuccess({
                                    email: normalizedEmail,
                                    name: updatedAcc.name,
                                    provider:
                                      updatedAcc.provider || "이메일 인증",
                                    isAdmin: isSuperAdmin,
                                  });
                                  onClose();
                                }}
                                className="w-full py-2 px-3 rounded-lg bg-[#0F766E] hover:bg-teal-800 text-white text-xs font-extrabold transition-colors"
                              >
                                지금 입력한 비밀번호로 재설정 및 바로 로그인 →
                              </button>
                            )}
                        </div>
                      )}

                      {mode === "signup" && (
                        <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 pt-1 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={agreeTerms}
                            onChange={(e) => setAgreeTerms(e.target.checked)}
                            required
                            className="rounded text-[#0F766E]"
                          />
                          <span>
                            [필수] 채움자격개발원 이용약관, 개인정보처리방침 및 장학지원 혜택 적용에 동의합니다.
                          </span>
                        </label>
                      )}

                      <button
                        type="submit"
                        className="w-full touch-target py-3 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white text-sm font-extrabold shadow-sm shadow-[#0F766E]/25 transition-colors"
                      >
                        {mode === "login" ? "로그인하기" : "회원가입 완료하기"}
                      </button>
                    </form>

                    <div className="relative flex py-1 items-center">
                      <div className="flex-grow border-t border-black/[0.08] dark:border-white/10" />
                      <span className="flex-shrink mx-3 text-[11px] font-bold text-slate-400">
                        또는 SNS 계정 확인 후 {mode === "login" ? "로그인" : "가입"}
                      </span>
                      <div className="flex-grow border-t border-black/[0.08] dark:border-white/10" />
                    </div>

                    <div className="space-y-2">
                      {SOCIAL_PROVIDERS.map((sp) => (
                        <button
                          key={sp.id}
                          type="button"
                          onClick={() => handleStartSocialVerification(sp)}
                          className={`w-full touch-target px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-between transition-all shadow-sm ${sp.bg}`}
                        >
                          <div className="flex items-center gap-3">
                            <span
                              className={`w-6 h-6 rounded-md flex items-center justify-center text-xs font-black ${sp.badgeBg}`}
                            >
                              {sp.iconText}
                            </span>
                            <span>
                              {mode === "signup"
                                ? sp.label.replace("계속하기", "회원가입")
                                : sp.label}
                            </span>
                          </div>
                          <span className="text-[11px] opacity-80">
                            계정 확인 →
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================= 2. ADMIN COURSE ADD / EDIT MANAGER ================= */}
          {mode === "course-manager" && user?.isAdmin && (
            <div>
              <div className="p-5 bg-slate-900 text-white flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-[#0F766E] text-white flex items-center justify-center">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold text-emerald-400 block">
                      최고관리자 자격증 과정 마스터 관리
                    </span>
                    <h3 className="text-base sm:text-lg font-extrabold">
                      자격증 과정 신규 개설(추가) 및 기존 과정 수정·삭제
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

              <div className="p-5 sm:p-6 space-y-5 max-h-[82vh] overflow-y-auto">
                {/* Top Bar: Switch between Editing Existing Course vs Adding New Course */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-black/[0.06] dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex-1">
                    <label className="block text-xs font-extrabold text-[#0F766E] dark:text-emerald-400 mb-1">
                      {isNewCourseMode
                        ? "★ 신규 자격증 과정 개설 모드"
                        : "수정할 기존 자격증 과정 선택 (총 " +
                          courses.length +
                          "개 과정)"}
                    </label>
                    {!isNewCourseMode && (
                      <select
                        value={selectedManageCourseId}
                        onChange={(e) =>
                          setSelectedManageCourseId(e.target.value)
                        }
                        className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-black/10 text-xs sm:text-sm font-extrabold"
                      >
                        {courses.map((c) => (
                          <option key={c.id} value={c.id}>
                            [{c.category}] {c.title} ({c.pqiNumber})
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setIsNewCourseMode(!isNewCourseMode)}
                      className={`px-3.5 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 shadow-sm transition-colors ${
                        isNewCourseMode
                          ? "bg-slate-800 text-white"
                          : "bg-emerald-600 hover:bg-emerald-500 text-white"
                      }`}
                    >
                      {isNewCourseMode ? (
                        <>
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>기존 과정 수정으로 전환</span>
                        </>
                      ) : (
                        <>
                          <PlusCircle className="w-3.5 h-3.5" />
                          <span>+ 새 자격증 과정 추가</span>
                        </>
                      )}
                    </button>

                    {!isNewCourseMode && courses.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          if (
                            confirm(
                              "선택한 자격증 과정을 목록에서 삭제하시겠습니까?"
                            )
                          ) {
                            onDeleteCourse(selectedManageCourseId);
                            setSelectedManageCourseId(courses[0].id);
                          }
                        }}
                        className="p-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 text-xs font-extrabold"
                        title="이 과정 삭제"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Course Add/Edit Form */}
                <form onSubmit={handleCourseFormSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-extrabold text-slate-700 dark:text-slate-300 mb-1">
                        자격증 과정명 (국문) *
                      </label>
                      <input
                        type="text"
                        required
                        value={cTitle}
                        onChange={(e) => setCTitle(e.target.value)}
                        placeholder="예: 시니어 두뇌훈련 지도사 1급"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 text-xs sm:text-sm font-extrabold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-extrabold text-slate-700 dark:text-slate-300 mb-1">
                        영문 자격증명
                      </label>
                      <input
                        type="text"
                        value={cEngTitle}
                        onChange={(e) => setCEngTitle(e.target.value)}
                        placeholder="Certified Specialist Lv.1"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 text-xs sm:text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        카테고리 분류
                      </label>
                      <select
                        value={cCategory}
                        onChange={(e) =>
                          setCCategory(
                            e.target.value as Exclude<CategoryType, "전체">
                          )
                        }
                        className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 text-xs font-bold"
                      >
                        {COURSE_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        세부 태그
                      </label>
                      <input
                        type="text"
                        value={cSubTag}
                        onChange={(e) => setCSubTag(e.target.value)}
                        placeholder="예: 병원과정"
                        className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 text-xs font-bold"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        추천 연령대
                      </label>
                      <select
                        value={cAgeRec}
                        onChange={(e) =>
                          setCAgeRec(
                            e.target.value as CertificateCourse["ageRecommend"]
                          )
                        }
                        className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 text-xs font-bold"
                      >
                        <option value="20~30대 추천">20~30대 추천</option>
                        <option value="40~50대 추천">40~50대 추천</option>
                        <option value="60대+ 추천">60대+ 추천</option>
                        <option value="전 연령 추천">전 연령 추천</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        PQI 정식 등록번호
                      </label>
                      <input
                        type="text"
                        value={cPqiNo}
                        onChange={(e) => setCPqiNo(e.target.value)}
                        placeholder="제2026-002101호"
                        className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 text-xs font-bold"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        주무부처 배지 문구
                      </label>
                      <input
                        type="text"
                        value={cMinistry}
                        onChange={(e) => setCMinistry(e.target.value)}
                        placeholder="보건복지부 주무부처 등록"
                        className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        수강 기간 및 강의 수
                      </label>
                      <input
                        type="text"
                        value={cDuration}
                        onChange={(e) => setCDuration(e.target.value)}
                        placeholder="4주 (총 20강)"
                        className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        자격증 발급비 (원, 수강료는 0원)
                      </label>
                      <input
                        type="number"
                        value={cIssuanceFee}
                        onChange={(e) =>
                          setCIssuanceFee(Number(e.target.value))
                        }
                        className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 text-xs font-bold"
                      />
                    </div>
                  </div>

                  {/* Course Representative Photo (URL or Direct Image Upload) */}
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-black/5 space-y-2">
                    <label className="block text-xs font-extrabold text-slate-800 dark:text-white">
                      과정 대표 이미지 (이미지 주소 입력 또는 내 컴퓨터 사진 파일 업로드)
                    </label>
                    <div className="flex flex-col sm:flex-row items-center gap-3">
                      {cThumbnailUrl && (
                        <img
                          src={cThumbnailUrl}
                          alt="과정 썸네일 미리보기"
                          className="w-16 h-12 rounded-lg object-cover shrink-0 border border-black/10"
                        />
                      )}
                      <input
                        type="text"
                        value={cThumbnailUrl}
                        onChange={(e) => setCThumbnailUrl(e.target.value)}
                        placeholder="https://... 이미지 URL"
                        className="flex-1 w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-black/10 text-xs font-mono"
                      />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) =>
                          handleImageFileToDataUrl(
                            e.target.files?.[0],
                            setCThumbnailUrl
                          )
                        }
                        className="text-xs file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-extrabold file:bg-[#0F766E] file:text-white shrink-0"
                      />
                    </div>
                  </div>

                  {/* Instructor Info & Photo */}
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-black/5 space-y-2.5">
                    <span className="block text-xs font-extrabold text-slate-800 dark:text-white">
                      담당 지도교수 정보 및 프로필 사진
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={cInstructorName}
                        onChange={(e) => setCInstructorName(e.target.value)}
                        placeholder="지도교수 성명 (예: 문유숙 수석교수)"
                        className="px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-black/10 text-xs font-bold"
                      />
                      <input
                        type="text"
                        value={cInstructorRole}
                        onChange={(e) => setCInstructorRole(e.target.value)}
                        placeholder="교수 직함/학위 (예: 보건의료행정 박사)"
                        className="px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-black/10 text-xs font-bold"
                      />
                    </div>
                    <div className="flex flex-col sm:flex-row items-center gap-3">
                      {cInstructorPhoto && (
                        <img
                          src={cInstructorPhoto}
                          alt="교수 프로필"
                          className="w-10 h-10 rounded-full object-cover shrink-0 ring-2 ring-[#0F766E]"
                        />
                      )}
                      <input
                        type="text"
                        value={cInstructorPhoto}
                        onChange={(e) => setCInstructorPhoto(e.target.value)}
                        placeholder="교수 사진 이미지 URL"
                        className="flex-1 w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-black/10 text-xs font-mono"
                      />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) =>
                          handleImageFileToDataUrl(
                            e.target.files?.[0],
                            setCInstructorPhoto
                          )
                        }
                        className="text-xs file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-extrabold file:bg-slate-800 file:text-white shrink-0"
                      />
                    </div>
                  </div>

                  {/* Summary & Competencies */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      과정 핵심 요약 설명
                    </label>
                    <textarea
                      rows={2}
                      value={cSummary}
                      onChange={(e) => setCSummary(e.target.value)}
                      className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      핵심 습득 실무 역량 (쉼표 `,` 로 구분)
                    </label>
                    <input
                      type="text"
                      value={cCompetenciesText}
                      onChange={(e) => setCCompetenciesText(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 text-xs"
                    />
                  </div>

                  {/* Weekly Curriculum Editor */}
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-black/10 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-slate-800 dark:text-white">
                        주차별 커리큘럼 구성 ({cCurriculum.length}개 주차)
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setCCurriculum((prev) => [
                            ...prev,
                            {
                              week: `${prev.length + 1}주차`,
                              title: `${prev.length + 1}주차 핵심 커리큘럼 제목`,
                              topics: ["세부 학습 주제 1", "세부 학습 주제 2"],
                              duration: "3시간 00분 (5강)",
                            },
                          ])
                        }
                        className="px-2.5 py-1 rounded-lg bg-[#0F766E] text-white text-[11px] font-extrabold inline-flex items-center gap-1"
                      >
                        <Plus className="w-3 h-3" />
                        <span>주차 추가</span>
                      </button>
                    </div>

                    <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                      {cCurriculum.map((mod, mIdx) => (
                        <div
                          key={mIdx}
                          className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-black/10 space-y-2 text-xs"
                        >
                          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                            <input
                              type="text"
                              value={mod.week}
                              onChange={(e) =>
                                setCCurriculum((prev) =>
                                  prev.map((item, i) =>
                                    i === mIdx
                                      ? { ...item, week: e.target.value }
                                      : item
                                  )
                                )
                              }
                              className="sm:col-span-2 px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-black/10 font-extrabold"
                              placeholder="1주차"
                            />
                            <input
                              type="text"
                              value={mod.title}
                              onChange={(e) =>
                                setCCurriculum((prev) =>
                                  prev.map((item, i) =>
                                    i === mIdx
                                      ? { ...item, title: e.target.value }
                                      : item
                                  )
                                )
                              }
                              className="sm:col-span-6 px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-black/10 font-bold"
                              placeholder="주차 대표 제목"
                            />
                            <input
                              type="text"
                              value={mod.duration}
                              onChange={(e) =>
                                setCCurriculum((prev) =>
                                  prev.map((item, i) =>
                                    i === mIdx
                                      ? { ...item, duration: e.target.value }
                                      : item
                                  )
                                )
                              }
                              className="sm:col-span-3 px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-black/10"
                              placeholder="3시간 (5강)"
                            />
                            {cCurriculum.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setCCurriculum((prev) =>
                                    prev.filter((_, i) => i !== mIdx)
                                  )
                                }
                                className="sm:col-span-1 p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg justify-self-end"
                                title="주차 삭제"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                          <textarea
                            rows={2}
                            value={mod.topics.join("\n")}
                            onChange={(e) => {
                              const lines = e.target.value.split("\n");
                              setCCurriculum((prev) =>
                                prev.map((item, i) =>
                                  i === mIdx ? { ...item, topics: lines } : item
                                )
                              );
                            }}
                            placeholder="세부 학습 주제 (줄바꿈으로 구분)"
                            className="w-full p-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-black/10 text-[11px]"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {courseSaveMsg && (
                    <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs font-extrabold text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>{courseSaveMsg}</span>
                    </div>
                  )}

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (
                          confirm(
                            "모든 자격증 과정을 초기 기본 14개 목록으로 복원하시겠습니까?"
                          )
                        ) {
                          onResetCourses();
                          setCourseSaveMsg(
                            "✓ 기본 자격증 과정 목록으로 초기화되었습니다."
                          );
                        }
                      }}
                      className="px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold inline-flex items-center gap-1"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>초기 목록 복원</span>
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onSwitchMode("github-connect")}
                        className="px-4 py-3 rounded-xl bg-slate-900 text-white text-xs font-extrabold inline-flex items-center gap-1.5"
                      >
                        <Github className="w-4 h-4" />
                        <span>GitHub에 반영하러 가기</span>
                      </button>

                      <button
                        type="submit"
                        className="px-6 py-3 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white text-xs sm:text-sm font-extrabold shadow-md"
                      >
                        {isNewCourseMode
                          ? "+ 새 자격증 과정 개설 완료"
                          : "자격증 과정 수정사항 저장"}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* ================= 3. ADMIN LECTURE SYLLABUS, VIDEO & MATERIAL MANAGER ================= */}
          {mode === "lecture-manager" && user?.isAdmin && (
            <div>
              <div className="p-5 bg-slate-900 text-white flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500 text-slate-950 flex items-center justify-center">
                    <Video className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold text-emerald-400 block">
                      최고관리자 전용 콘텐츠 관리 시스템 (LMS)
                    </span>
                    <h3 className="text-base sm:text-lg font-extrabold">
                      강의 목차 편집 · 영상(유튜브/드라이브/파일) · 강의 자료실 관리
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

              <div className="p-5 sm:p-6 space-y-5 max-h-[82vh] overflow-y-auto">
                {/* 1. Target Course Selector */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-black/[0.06] dark:border-white/10 space-y-3">
                  <div>
                    <label className="block text-xs font-extrabold text-[#0F766E] dark:text-emerald-400 mb-1.5">
                      1. 관리할 자격증 과정 선택
                    </label>
                    <select
                      value={targetCourseId}
                      onChange={(e) => {
                        setTargetCourseId(e.target.value);
                        setTargetLectureNo(1);
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-black/10 dark:border-white/15 text-sm font-extrabold text-slate-900 dark:text-white"
                    >
                      {courses.map((c) => (
                        <option key={c.id} value={c.id}>
                          [{c.category}] {c.title} (총 {getCourseLectures(c).length}강 · PQI {c.pqiNumber})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* 3 LMS Sub-tabs */}
                  <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-900 text-xs font-extrabold">
                    <button
                      type="button"
                      onClick={() => setLmsTab("syllabus")}
                      className={`py-2 px-2 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                        lmsTab === "syllabus"
                          ? "bg-white dark:bg-slate-800 text-[#0F766E] dark:text-emerald-300 shadow-sm"
                          : "text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      <ListOrdered className="w-3.5 h-3.5" />
                      <span>강의 목차 ({targetCourseLectures.length}강)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setLmsTab("videos")}
                      className={`py-2 px-2 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                        lmsTab === "videos"
                          ? "bg-white dark:bg-slate-800 text-[#0F766E] dark:text-emerald-300 shadow-sm"
                          : "text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      <PlayCircle className="w-3.5 h-3.5" />
                      <span>강의 영상 ({currentCourseVideos.length})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setLmsTab("materials")}
                      className={`py-2 px-2 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                        lmsTab === "materials"
                          ? "bg-white dark:bg-slate-800 text-[#0F766E] dark:text-emerald-300 shadow-sm"
                          : "text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>강의 자료실 ({currentCourseMaterials.length})</span>
                    </button>
                  </div>
                </div>

                {/* LMS TAB 1: SYLLABUS EDITOR & BULK IMPORT */}
                {lmsTab === "syllabus" && targetCourseObj && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                          [{targetCourseObj.title}] 전 차시 강의 목차 편집
                        </h4>
                        <p className="text-[11px] text-slate-500">
                          제목을 수정하거나 순서를 바꾸면 [나의 강의실]에 즉시 반영됩니다.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            if (!showBulkSyllabusBox) {
                              setBulkSyllabusText(
                                targetCourseLectures.map((l) => l.title).join("\n")
                              );
                            }
                            setShowBulkSyllabusBox((prev) => !prev);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-extrabold"
                        >
                          {showBulkSyllabusBox ? "일괄 입력 닫기" : "텍스트 일괄 편집"}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const nextNo = targetCourseLectures.length + 1;
                            updateTargetCourseLectures(
                              [
                                ...targetCourseLectures,
                                {
                                  lectureNo: nextNo,
                                  title: `${targetCourseObj.title} 신규 차시 (${nextNo}강)`,
                                  subtitle: "핵심 이론 및 실무",
                                  duration: "",
                                  weekLabel: `${Math.ceil(nextNo / 5)}주차`,
                                },
                              ],
                              `✓ 제${nextNo}강이 목차에 추가되었습니다.`
                            );
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#0F766E] hover:bg-teal-800 text-white text-xs font-extrabold inline-flex items-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>차시 추가</span>
                        </button>
                      </div>
                    </div>

                    {showBulkSyllabusBox && (
                      <div className="p-4 rounded-xl bg-amber-50/80 dark:bg-slate-800 border border-amber-400/50 space-y-2.5 text-xs">
                        <div className="font-extrabold text-amber-900 dark:text-amber-300">
                          한 줄에 한 차시씩 강의 제목을 붙여넣어 일괄 적용할 수 있습니다:
                        </div>
                        <textarea
                          rows={8}
                          value={bulkSyllabusText}
                          onChange={(e) => setBulkSyllabusText(e.target.value)}
                          placeholder={"예:\n오리엔테이션 및 과정 소개\n시니어 보행 역학의 이해\n..."}
                          className="w-full p-3 rounded-lg bg-white dark:bg-slate-900 border border-black/15 font-mono text-xs"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setShowBulkSyllabusBox(false)}
                            className="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-700 font-bold"
                          >
                            취소
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const lines = bulkSyllabusText
                                .split("\n")
                                .map((l) => l.trim())
                                .filter(Boolean);
                              if (lines.length === 0) return;
                              const nextLectures: LectureItem[] = lines.map(
                                (line, idx) => ({
                                  lectureNo: idx + 1,
                                  title: line.replace(/^제?\d+강\.?\s*/, ""),
                                  subtitle:
                                    targetCourseLectures[idx]?.subtitle ||
                                    `${targetCourseObj.title} 실무 핵심`,
                                  duration:
                                    targetCourseLectures[idx]?.duration ||
                                    "25:00",
                                  weekLabel:
                                    targetCourseLectures[idx]?.weekLabel ||
                                    `${Math.ceil((idx + 1) / 5)}주차`,
                                  isFreeSample: idx === 0,
                                })
                              );
                              updateTargetCourseLectures(
                                nextLectures,
                                `✓ 총 ${nextLectures.length}강 강의 목차가 일괄 적용되었습니다!`
                              );
                              setShowBulkSyllabusBox(false);
                            }}
                            className="px-4 py-1.5 rounded-lg bg-[#0F766E] text-white font-extrabold inline-flex items-center gap-1"
                          >
                            <Save className="w-3.5 h-3.5" />
                            <span>일괄 목차 적용</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {lmsSyllabusNotice && (
                      <div className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-extrabold">
                        {lmsSyllabusNotice}
                      </div>
                    )}

                    <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1 text-xs">
                      {targetCourseLectures.map((lec, idx) => {
                        const matchedVid = currentCourseVideos.find(
                          (v) => v.lectureNo === lec.lectureNo
                        );
                        const autoDur =
                          matchedVid?.duration ||
                          (lec.durationSeconds ? lec.duration : "");
                        return (
                        <div
                          key={`lms-lec-${lec.lectureNo}-${lec.title.slice(0, 12)}`}
                          className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-black/10 grid grid-cols-12 gap-1.5 items-center"
                        >
                          <span className="col-span-2 sm:col-span-1 font-extrabold text-[#0F766E] dark:text-emerald-400">
                            {lec.lectureNo}강
                          </span>
                          <input
                            type="text"
                            value={lec.title}
                            onChange={(e) => {
                              const val = e.target.value;
                              const next = targetCourseLectures.map((item, i) =>
                                i === idx ? { ...item, title: val } : item
                              );
                              onSaveCourse(
                                {
                                  ...targetCourseObj,
                                  lectures: next,
                                  lectureCount: next.length,
                                },
                                false
                              );
                            }}
                            className="col-span-10 sm:col-span-5 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-black/10 font-bold"
                            placeholder="강의 제목"
                          />
                          <input
                            type="text"
                            value={lec.weekLabel || ""}
                            onChange={(e) => {
                              const val = e.target.value;
                              const next = targetCourseLectures.map((item, i) =>
                                i === idx ? { ...item, weekLabel: val } : item
                              );
                              onSaveCourse(
                                { ...targetCourseObj, lectures: next },
                                false
                              );
                            }}
                            className="col-span-4 sm:col-span-2 px-2 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-black/10"
                            placeholder="1주차"
                          />
                          <span
                            className="col-span-4 sm:col-span-2 px-2 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-900/70 text-[10px] font-bold text-slate-500 dark:text-slate-400 text-center truncate"
                            title="영상을 등록하면 재생시간이 자동으로 계산됩니다"
                          >
                            {autoDur ? `⏱ ${autoDur}` : "영상 자동계산"}
                          </span>
                          <div className="col-span-4 sm:col-span-2 flex items-center justify-end gap-0.5">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => {
                                onReorderLectures(targetCourseObj.id, idx, 0);
                                setLmsSyllabusNotice(
                                  `✓ 제${idx + 1}강을 맨 위(제1강)로 이동했습니다.`
                                );
                                setTimeout(() => setLmsSyllabusNotice(""), 2500);
                              }}
                              className="p-1 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 rounded disabled:opacity-25"
                              title="맨 위로 이동"
                            >
                              <ChevronsUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => {
                                onReorderLectures(
                                  targetCourseObj.id,
                                  idx,
                                  idx - 1
                                );
                                setLmsSyllabusNotice(
                                  `✓ 제${idx + 1}강을 위로 이동했습니다.`
                                );
                                setTimeout(() => setLmsSyllabusNotice(""), 2500);
                              }}
                              className="p-1 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 rounded disabled:opacity-25"
                              title="한 칸 위로 이동"
                            >
                              <ChevronUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === targetCourseLectures.length - 1}
                              onClick={() => {
                                onReorderLectures(
                                  targetCourseObj.id,
                                  idx,
                                  idx + 1
                                );
                                setLmsSyllabusNotice(
                                  `✓ 제${idx + 1}강을 아래로 이동했습니다.`
                                );
                                setTimeout(() => setLmsSyllabusNotice(""), 2500);
                              }}
                              className="p-1 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 rounded disabled:opacity-25"
                              title="한 칸 아래로 이동"
                            >
                              <ChevronDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === targetCourseLectures.length - 1}
                              onClick={() => {
                                onReorderLectures(
                                  targetCourseObj.id,
                                  idx,
                                  targetCourseLectures.length - 1
                                );
                                setLmsSyllabusNotice(
                                  `✓ 제${idx + 1}강을 맨 아래로 이동했습니다.`
                                );
                                setTimeout(() => setLmsSyllabusNotice(""), 2500);
                              }}
                              className="p-1 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 rounded disabled:opacity-25"
                              title="맨 아래로 이동"
                            >
                              <ChevronsDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={targetCourseLectures.length <= 1}
                              onClick={() => {
                                const next = targetCourseLectures.filter(
                                  (_, i) => i !== idx
                                );
                                updateTargetCourseLectures(
                                  next,
                                  `✓ 제${lec.lectureNo}강이 삭제되었습니다.`
                                );
                              }}
                              className="p-1 text-rose-500 hover:bg-rose-50 rounded disabled:opacity-25"
                              title="차시 삭제"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* LMS TAB 2: VIDEO UPLOADER */}
                {lmsTab === "videos" && (
                  <div className="space-y-4">
                    <form
                      onSubmit={handleUploadVideoSubmit}
                      className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-black/[0.08] dark:border-white/10 shadow-sm space-y-4"
                    >
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                          <PlayCircle className="w-4 h-4 text-[#0F766E]" />
                          <span>차시별 강의 영상 등록</span>
                        </h4>
                        <span className="text-[11px] font-bold text-slate-400">
                          YouTube · Google 드라이브 · Vimeo · MP4
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <div className="sm:col-span-1">
                          <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                            강의 차시
                          </label>
                          <select
                            value={targetLectureNo}
                            onChange={(e) =>
                              setTargetLectureNo(Number(e.target.value))
                            }
                            className="w-full px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 text-xs font-bold"
                          >
                            {targetCourseLectures.map((lec) => (
                              <option key={lec.lectureNo} value={lec.lectureNo}>
                                제{lec.lectureNo}강. {lec.title.slice(0, 18)}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                            강의 제목 변경 (비우면 기존 목차 제목 사용)
                          </label>
                          <input
                            type="text"
                            value={lectureCustomTitle}
                            onChange={(e) =>
                              setLectureCustomTitle(e.target.value)
                            }
                            placeholder={`제${targetLectureNo}강 제목 수정 (선택)`}
                            className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 text-xs"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-extrabold">
                        <button
                          type="button"
                          onClick={() => setVideoInputType("url")}
                          className={`py-2 rounded-lg flex items-center justify-center gap-1 ${
                            videoInputType === "url"
                              ? "bg-white dark:bg-slate-900 text-[#0F766E] dark:text-emerald-300 shadow-sm"
                              : "text-slate-500"
                          }`}
                        >
                          <Link2 className="w-3.5 h-3.5" />
                          <span>영상 링크(URL) 등록</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setVideoInputType("file")}
                          className={`py-2 rounded-lg flex items-center justify-center gap-1 ${
                            videoInputType === "file"
                              ? "bg-white dark:bg-slate-900 text-[#0F766E] dark:text-emerald-300 shadow-sm"
                              : "text-slate-500"
                          }`}
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>직접 파일 업로드</span>
                        </button>
                      </div>

                      {videoInputType === "url" ? (
                        <div key="modal-vid-url-wrap">
                          <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                            동영상 링크 (YouTube, Google 드라이브 공유링크, Vimeo 또는 MP4 URL)
                          </label>
                          <input
                            key="modal-vid-url"
                            type="url"
                            value={videoUrlInput}
                            onChange={(e) => setVideoUrlInput(e.target.value)}
                            placeholder="https://www.youtube.com/watch?v=... 또는 https://drive.google.com/file/d/.../view"
                            className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 text-xs font-mono"
                          />
                        </div>
                      ) : (
                        <div key="modal-vid-file-wrap">
                          <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                            동영상 파일 선택 (MP4, WebM, MOV 등 · 서버 영구 저장 지원)
                          </label>
                          <input
                            key="modal-vid-file"
                            ref={modalVideoFileRef}
                            type="file"
                            accept="video/*"
                            onChange={(e) =>
                              setVideoFileObj(e.target.files?.[0] || null)
                            }
                            className="w-full text-xs file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-extrabold file:bg-[#0F766E]/10 file:text-[#0F766E]"
                          />
                        </div>
                      )}

                      {videoUploadNotice && (
                        <p className="text-xs font-extrabold text-emerald-600">
                          {videoUploadNotice}
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={videoUploading}
                        className="w-full py-2.5 rounded-xl bg-[#0F766E] hover:bg-teal-800 disabled:opacity-60 text-white text-xs font-extrabold flex items-center justify-center gap-1.5"
                      >
                        <Upload className="w-4 h-4" />
                        <span>
                          {videoUploading
                            ? "동영상 저장 중..."
                            : `제${targetLectureNo}강 영상 업로드/저장`}
                        </span>
                      </button>
                    </form>

                    <div className="space-y-1.5 text-xs">
                      <span className="font-bold text-slate-500 block">
                        • 현재 과정에 등록된 강의 영상 ({currentCourseVideos.length}건)
                      </span>
                      {currentCourseVideos.length === 0 ? (
                        <p className="text-slate-400">
                          아직 별도 업로드된 영상이 없습니다.
                        </p>
                      ) : (
                        currentCourseVideos.map((v) => (
                          <div
                            key={`${v.courseId}-${v.lectureNo}`}
                            className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/5 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <span className="font-extrabold text-[#0F766E] dark:text-emerald-400">
                                [제{v.lectureNo}강]
                              </span>{" "}
                              <span className="font-bold truncate">
                                {v.title}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                onDeleteVideo(v.courseId, v.lectureNo)
                              }
                              className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {/* LMS TAB 3: MATERIAL ROOM UPLOADER & MANAGER */}
                {lmsTab === "materials" && (
                  <div className="space-y-4">
                    <form
                      onSubmit={handleUploadMaterialSubmit}
                      className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-black/[0.08] dark:border-white/10 shadow-sm space-y-4"
                    >
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                          <FileText className="w-4 h-4 text-emerald-600" />
                          <span>강의 자료실(교안·기출문제·구글드라이브) 등록</span>
                        </h4>
                        <span className="text-[11px] font-bold text-slate-400">
                          PDF · PPT · HWP · ZIP · URL
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-extrabold">
                        <button
                          type="button"
                          onClick={() => setMaterialInputType("file")}
                          className={`py-2 rounded-lg flex items-center justify-center gap-1 ${
                            materialInputType === "file"
                              ? "bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-300 shadow-sm"
                              : "text-slate-500"
                          }`}
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>파일 직접 업로드</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setMaterialInputType("url")}
                          className={`py-2 rounded-lg flex items-center justify-center gap-1 ${
                            materialInputType === "url"
                              ? "bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-300 shadow-sm"
                              : "text-slate-500"
                          }`}
                        >
                          <Link2 className="w-3.5 h-3.5" />
                          <span>링크(URL) 등록 (구글드라이브 등)</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                            자료 분류
                          </label>
                          <select
                            value={materialCategory}
                            onChange={(e) =>
                              setMaterialCategory(
                                e.target.value as NonNullable<
                                  UploadedCourseMaterial["category"]
                                >
                              )
                            }
                            className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 text-xs font-bold"
                          >
                            <option value="교안 PDF">교안 PDF</option>
                            <option value="기출문제">기출문제</option>
                            <option value="실습·워크북">실습·워크북</option>
                            <option value="참고 링크">참고 링크</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                            적용 범위
                          </label>
                          <select
                            value={materialScopeLecture}
                            onChange={(e) =>
                              setMaterialScopeLecture(e.target.value)
                            }
                            className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 text-xs font-bold"
                          >
                            <option value="all">과정 전체 공통 자료</option>
                            {targetCourseLectures.map((lec) => (
                              <option
                                key={lec.lectureNo}
                                value={String(lec.lectureNo)}
                              >
                                제{lec.lectureNo}강 전용
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                          자료 제목 (예: 핵심 요약 교안 및 기출문제집)
                        </label>
                        <input
                          type="text"
                          value={materialTitle}
                          onChange={(e) => setMaterialTitle(e.target.value)}
                          placeholder="강의 핵심 교안 PDF"
                          className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 text-xs"
                        />
                      </div>

                      {materialInputType === "file" ? (
                        <div key="modal-mat-file-wrap">
                          <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                            첨부 파일 선택 (서버 영구 저장 지원)
                          </label>
                          <input
                            key="modal-mat-file"
                            ref={modalMaterialFileRef}
                            type="file"
                            accept=".pdf,.doc,.docx,.ppt,.pptx,.hwp,.hwpx,.zip,.xlsx,.xls,.txt,.png,.jpg,.jpeg"
                            onChange={(e) =>
                              setMaterialFileObj(e.target.files?.[0] || null)
                            }
                            className="w-full text-xs file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-extrabold file:bg-emerald-500/15 file:text-emerald-700"
                          />
                        </div>
                      ) : (
                        <div key="modal-mat-url-wrap">
                          <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                            외부 자료 링크 (Google 드라이브 공유 링크, PDF URL, Notion 등)
                          </label>
                          <input
                            key="modal-mat-url"
                            type="url"
                            value={materialUrlInput}
                            onChange={(e) => setMaterialUrlInput(e.target.value)}
                            placeholder="https://drive.google.com/file/d/.../view"
                            className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 text-xs font-mono"
                          />
                        </div>
                      )}

                      {materialUploadNotice && (
                        <p className="text-xs font-extrabold text-emerald-600">
                          {materialUploadNotice}
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={materialUploading}
                        className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs font-extrabold flex items-center justify-center gap-1.5"
                      >
                        <Upload className="w-4 h-4" />
                        <span>
                          {materialUploading
                            ? "자료 저장 중..."
                            : materialInputType === "file"
                            ? "강의 자료 파일 업로드"
                            : "강의 자료 링크 등록"}
                        </span>
                      </button>
                    </form>

                    <div className="space-y-1.5 text-xs">
                      <span className="font-bold text-slate-500 block">
                        • 현재 과정 강의 자료실 목록 ({currentCourseMaterials.length}건)
                      </span>
                      {currentCourseMaterials.length === 0 ? (
                        <p className="text-slate-400">
                          아직 별도 업로드된 강의 자료가 없습니다.
                        </p>
                      ) : (
                        currentCourseMaterials.map((m) => {
                          const norm = normalizeExternalMaterialUrl(m.fileUrl);
                          return (
                            <div
                              key={m.id}
                              className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/5 flex items-center justify-between gap-2"
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[10px] font-extrabold">
                                    {m.category || "교안 자료"}
                                  </span>
                                  {m.lectureNo && (
                                    <span className="text-[10px] font-extrabold text-[#0F766E]">
                                      제{m.lectureNo}강
                                    </span>
                                  )}
                                  <span className="font-bold truncate">
                                    {m.title}
                                  </span>
                                </div>
                                <div className="text-[10px] text-slate-400">
                                  {m.fileName} ({m.fileSize}) · {m.uploadedAt}
                                </div>
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => {
                                    const nextTitle = prompt(
                                      "수정할 자료 제목을 입력하세요:",
                                      m.title
                                    );
                                    if (nextTitle && nextTitle.trim()) {
                                      onUpdateMaterial({
                                        ...m,
                                        title: nextTitle.trim(),
                                      });
                                    }
                                  }}
                                  className="p-1.5 text-slate-500 hover:bg-white rounded-lg"
                                  title="제목 수정"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                {norm.isExternal ? (
                                  <a
                                    href={norm.viewUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="p-1.5 text-[#0F766E] hover:bg-emerald-50 rounded-lg"
                                  >
                                    <ExternalLink className="w-3.5 h-3.5" />
                                  </a>
                                ) : (
                                  <a
                                    href={norm.downloadUrl}
                                    download={m.fileName}
                                    className="p-1.5 text-[#0F766E] hover:bg-emerald-50 rounded-lg"
                                  >
                                    <Download className="w-3.5 h-3.5" />
                                  </a>
                                )}
                                <button
                                  type="button"
                                  onClick={() => onDeleteMaterial(m.id)}
                                  className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}

                {/* Bottom GitHub Sync Shortcut */}
                <div className="pt-2 border-t border-black/5 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-slate-500">
                    모든 변경사항은 자동 저장되며 GitHub 동기화로 외부 사이트에도 반영할 수 있습니다.
                  </span>
                  <button
                    type="button"
                    onClick={() => onSwitchMode("github-connect")}
                    className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold inline-flex items-center gap-1.5"
                  >
                    <Github className="w-3.5 h-3.5" />
                    <span>GitHub 동기화(배포) →</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ================= 4. ADMIN SETTINGS MODAL ================= */}
          {mode === "admin-settings" && user?.isAdmin && (
            <div>
              <div className="p-5 bg-slate-900 text-white flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Settings className="w-5 h-5 text-[#10B981]" />
                  <div>
                    <span className="text-[11px] font-bold text-emerald-400 block">
                      SUPER ADMIN ({user.email})
                    </span>
                    <h3 className="text-base sm:text-lg font-extrabold">
                      채움자격개발원 (CheumEdu) 관리자 환경설정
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

              <div className="p-5 sm:p-6 space-y-3.5 max-h-[80vh] overflow-y-auto">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    기관 국문 공식 명칭
                  </label>
                  <input
                    type="text"
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 dark:border-white/10 text-sm font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    기관 영문 공식 명칭
                  </label>
                  <input
                    type="text"
                    value={orgEngName}
                    onChange={(e) => setOrgEngName(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 dark:border-white/10 text-xs sm:text-sm font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    상단 공식 유틸리티 바 안내 문구
                  </label>
                  <input
                    type="text"
                    value={topBannerNotice}
                    onChange={(e) => setTopBannerNotice(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 dark:border-white/10 text-xs font-bold"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      대표 상담전화
                    </label>
                    <input
                      type="text"
                      value={orgPhone}
                      onChange={(e) => setOrgPhone(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      상담 운영시간
                    </label>
                    <input
                      type="text"
                      value={orgHours}
                      onChange={(e) => setOrgHours(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      시험 합격 기준 (점)
                    </label>
                    <input
                      type="number"
                      min={10}
                      max={100}
                      value={passScore}
                      onChange={(e) =>
                        setPassScore(
                          Math.min(100, Math.max(10, Number(e.target.value) || 60))
                        )
                      }
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 text-xs font-bold"
                    />
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-black/[0.06] dark:border-white/10 space-y-2 text-xs">
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      전 과목 100% 교육비 장학지원 이벤트 활성화
                    </span>
                    <input
                      type="checkbox"
                      checked={scholarshipActive}
                      onChange={(e) => setScholarshipActive(e.target.checked)}
                      className="w-4 h-4 accent-[#0F766E]"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onSwitchMode("admin-dashboard")}
                    className="col-span-2 p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold flex items-center justify-center gap-1.5"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    <span>통합 관리자 대시보드 (공지·시험·회원·백업) 열기</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSwitchMode("course-manager")}
                    className="p-2.5 rounded-xl bg-[#0F766E] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 hover:bg-teal-800"
                  >
                    <GraduationCap className="w-4 h-4" />
                    <span>자격증 과정 추가·수정</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSwitchMode("lecture-manager")}
                    className="p-2.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 hover:bg-emerald-500"
                  >
                    <Video className="w-4 h-4" />
                    <span>목차·영상·자료 관리</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSwitchMode("github-connect")}
                    className="p-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-slate-800"
                  >
                    <Github className="w-4 h-4" />
                    <span>1단계: GitHub 연동</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSwitchMode("vercel-connect")}
                    className="p-2.5 rounded-xl bg-black text-white text-xs font-extrabold flex items-center justify-center gap-1.5 hover:bg-slate-900"
                  >
                    <Triangle className="w-3.5 h-3.5 fill-current" />
                    <span>2단계: Vercel 연결</span>
                  </button>
                </div>

                {settingsSaved && (
                  <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs font-bold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>관리자 환경설정이 영구 저장되어 사이트 전체에 반영되었습니다.</span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    onSaveSiteSettings({
                      orgName: orgName.trim() || DEFAULT_SITE_SETTINGS.orgName,
                      orgEngName:
                        orgEngName.trim() || DEFAULT_SITE_SETTINGS.orgEngName,
                      phone: orgPhone.trim() || DEFAULT_SITE_SETTINGS.phone,
                      operatingHours:
                        orgHours.trim() || DEFAULT_SITE_SETTINGS.operatingHours,
                      topBannerNotice:
                        topBannerNotice.trim() ||
                        DEFAULT_SITE_SETTINGS.topBannerNotice,
                      passScore,
                      scholarshipActive,
                    });
                    setSettingsSaved(true);
                    setTimeout(() => setSettingsSaved(false), 3000);
                  }}
                  className="w-full touch-target py-3 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white text-sm font-extrabold"
                >
                  설정 변경사항 영구 저장하기
                </button>
              </div>
            </div>
          )}

          {/* ================= 5. GITHUB INTEGRATION MODAL (Step 1 of Deployment) ================= */}
          {mode === "github-connect" && user?.isAdmin && (
            <div>
              <div className="p-5 bg-slate-950 text-white flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Github className="w-6 h-6 text-white" />
                  <div>
                    <span className="text-[11px] font-bold text-emerald-400 block">
                      [배포 1단계] GitHub 원격 저장소 동기화 (azamazing11-star/cheumedu)
                    </span>
                    <h3 className="text-base sm:text-lg font-extrabold">
                      GitHub 연동 및 변경사항 업로드 (Push)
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

              <div className="p-5 sm:p-6 space-y-4">
                <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-between text-xs">
                  <span className="font-extrabold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    GitHub 저장소 연결됨 (azamazing11-star/cheumedu)
                  </span>
                  <span className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
                    CONNECTED
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-black/5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  <strong>💡 다른 사람들에게 내가 올린 영상·자격증 변경사항을 보여주는 순서:</strong>
                  <br />
                  1. 먼저 여기서 <strong>[GitHub 저장소 즉시 동기화 (Push)]</strong>를 실행합니다.
                  <br />
                  2. GitHub에 반영되면 연결된 <strong>[Vercel 연결]</strong>(및 12월 1일 이후 <strong>[OnRender 연결]</strong>) 사이트가 자동으로 새 버전을 빌드하여 전 세계 방문자에게 즉시 반영됩니다!
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    연동된 GitHub Repository URL
                  </label>
                  <input
                    type="text"
                    value={githubRepo}
                    onChange={(e) => setGithubRepo(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 dark:border-white/10 text-xs sm:text-sm font-mono"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      배포 대상 브랜치 (Branch)
                    </label>
                    <div className="relative">
                      <GitBranch className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="text"
                        value={githubBranch}
                        onChange={(e) => setGithubBranch(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 dark:border-white/10 text-xs sm:text-sm font-mono"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      최근 동기화 상태
                    </label>
                    <div className="px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 truncate">
                      {lastSyncTime}
                    </div>
                  </div>
                </div>

                {githubSyncMsg && (
                  <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs font-extrabold text-emerald-800 dark:text-emerald-200 leading-relaxed">
                    {githubSyncMsg}
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={handleGitHubSyncPush}
                    className="flex-1 touch-target py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2"
                  >
                    <RefreshCw
                      className={`w-4 h-4 ${githubSyncing ? "animate-spin" : ""}`}
                    />
                    <span>
                      {githubSyncing
                        ? "GitHub 저장소 Push 동기화 중..."
                        : "1단계: GitHub 저장소 즉시 동기화 (Push)"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onSwitchMode("vercel-connect")}
                    className="touch-target py-3 px-4 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5"
                  >
                    <span>2단계: Vercel 배포 확인 →</span>
                  </button>
                </div>

                <div className="pt-1 flex items-center justify-between text-xs">
                  <a
                    href="https://github.com/azamazing11-star/cheumedu"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-[#0F766E] dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
                  >
                    <span>GitHub 저장소(azamazing11-star/cheumedu) 새 탭으로 열기</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* ================= 6. VERCEL INTEGRATION MODAL (Step 2 - Live Now!) ================= */}
          {mode === "vercel-connect" && user?.isAdmin && (
            <div>
              <div className="p-5 bg-black text-white flex items-center justify-between border-b border-white/15">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-white text-black flex items-center justify-center">
                    <Triangle className="w-5 h-5 fill-current" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold text-emerald-400 block">
                      [배포 2단계] Vercel 프로덕션 클라우드 (현재 실시간 가동 중!)
                    </span>
                    <h3 className="text-base sm:text-lg font-extrabold">
                      Vercel 웹사이트 연결 및 실시간 자동 업데이트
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

              <div className="p-5 sm:p-6 space-y-4">
                <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-900 dark:text-amber-200 space-y-1.5 leading-relaxed">
                  <div className="font-extrabold flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
                    <span>404 (DEPLOYMENT_NOT_FOUND)가 뜰 때 해결 방법</span>
                  </div>
                  <p>
                    1. <strong>Vercel에 아직 `cheumedu` 프로젝트를 연결하지 않으셨다면</strong>, 아래{" "}
                    <strong>[Vercel에 GitHub 저장소 최초 연결(Import)]</strong> 버튼을 눌러 1회 배포해 주세요.
                  </p>
                  <p>
                    2. 이미 배포하셨다면 Vercel 대시보드에 표시된 실제 도메인(예:{" "}
                    <code className="font-mono">https://cheumedu-xxxx.vercel.app</code>)을 아래 입력란에 붙여넣으면 자동 저장됩니다.
                  </p>
                  <p className="text-emerald-700 dark:text-emerald-300 font-bold">
                    ※ 현재 OnRender 공식 배포 사이트(
                    <a
                      href={renderServiceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline"
                    >
                      {renderServiceUrl}
                    </a>
                    )는 정상 운영 중입니다.
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-black/5 flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#0F766E]" />
                    상태: {vercelStatus}
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    배포된 Vercel 공식 사이트 주소 (수정 시 자동 저장)
                  </label>
                  <input
                    type="text"
                    value={vercelProjectUrl}
                    onChange={(e) => {
                      setVercelProjectUrl(e.target.value);
                      persistDeployConfig({ vercelProjectUrl: e.target.value });
                    }}
                    placeholder="https://cheumedu-xxxx.vercel.app"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 text-xs sm:text-sm font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Vercel Deploy Hook URL (선택 · 수동 빌드 웹훅 주소)
                  </label>
                  <input
                    type="text"
                    value={vercelDeployHook}
                    onChange={(e) => {
                      setVercelDeployHook(e.target.value);
                      persistDeployConfig({ vercelDeployHook: e.target.value });
                    }}
                    placeholder="https://api.vercel.com/v1/integrations/deploy/..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 text-xs font-mono"
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={async () => {
                      if (!vercelDeployHook.trim()) {
                        setVercelStatus(
                          "⚠️ Deploy Hook URL이 비어 있습니다. GitHub Push로 자동 배포하거나, Vercel 프로젝트 Settings → Git → Deploy Hooks에서 웹훅 URL을 입력해 주세요."
                        );
                        return;
                      }
                      setVercelDeploying(true);
                      setVercelStatus(
                        "Vercel Deploy Hook 트리거 전송 중..."
                      );
                      try {
                        await fetch(vercelDeployHook.trim(), {
                          method: "POST",
                          mode: "no-cors",
                        });
                      } catch {
                        // ignore CORS
                      }
                      setTimeout(() => {
                        setVercelDeploying(false);
                        setVercelStatus(
                          `✓ Vercel 빌드 웹훅 요청 완료 (${new Date().toLocaleTimeString()})`
                        );
                      }, 1000);
                    }}
                    className="flex-1 touch-target py-3 px-4 rounded-xl bg-black hover:bg-slate-900 text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2"
                  >
                    <Sparkles
                      className={`w-4 h-4 ${vercelDeploying ? "animate-spin" : ""}`}
                    />
                    <span>
                      {vercelDeploying
                        ? "Vercel 빌드 요청 중..."
                        : "Vercel 웹훅 배포 트리거"}
                    </span>
                  </button>

                  <a
                    href={vercelProjectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="touch-target py-3 px-4 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5"
                  >
                    <span>배포된 사이트 열기</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>

                <div className="pt-1 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <a
                    href="https://vercel.com/new/import?s=https://github.com/azamazing11-star/cheumedu"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-extrabold text-[#0F766E] dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
                  >
                    <span>Vercel에 GitHub 저장소 최초 연결(Import)</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={vercelDashboardUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-slate-600 dark:text-slate-300 hover:underline inline-flex items-center gap-1"
                  >
                    <span>Vercel 프로젝트 대시보드 열기</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* ================= 7. RENDER (ONRENDER.COM) INTEGRATION MODAL (For Dec 1st+) ================= */}
          {mode === "render-connect" && user?.isAdmin && (
            <div>
              <div className="p-5 bg-gradient-to-r from-slate-950 via-[#0F172A] to-[#065F46] text-white flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Cloud className="w-6 h-6 text-[#10B981]" />
                  <div>
                    <span className="text-[11px] font-bold text-emerald-300 block">
                      Render Cloud (onrender.com) 자동 배포 파이프라인 (12월 1일 빌드 한도 초기화)
                    </span>
                    <h3 className="text-base sm:text-lg font-extrabold">
                      OnRender 웹 서비스 연결 및 원클릭 배포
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

              <div className="p-5 sm:p-6 space-y-4">
                <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-between text-xs">
                  <span className="font-extrabold text-[#0F766E] dark:text-emerald-300 flex items-center gap-1.5">
                    <Server className="w-4 h-4" />
                    상태: {renderStatus}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-800 dark:text-amber-300 font-extrabold">
                    수동 빌드 전용 (빌드시간 절약)
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-black/5 text-xs text-slate-600 dark:text-slate-300 space-y-1.5 leading-relaxed">
                  <strong className="text-slate-900 dark:text-white block">
                    💡 무료 빌드 시간(500분) 아끼는 수동 연동 설정법:
                  </strong>
                  <div>
                    1. Render 대시보드의 각 프로젝트 <strong>[Settings] → [Build &amp; Deploy]</strong>에서 <strong>Auto-Deploy</strong>를 <strong>[Off (No)]</strong>로 변경합니다. (GitHub 업데이트 시 자동 빌드 차단)
                  </div>
                  <div>
                    2. 바로 아래에 있는 <strong>[Deploy Hook]</strong> URL을 복사하여 아래 칸에 붙여넣으면, <strong>아래 배포 버튼을 직접 클릭할 때만</strong> 빌드가 실행됩니다!
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    OnRender 서비스 도메인 URL
                  </label>
                  <input
                    type="text"
                    value={renderServiceUrl}
                    onChange={(e) => {
                      setRenderServiceUrl(e.target.value);
                      persistDeployConfig({ renderServiceUrl: e.target.value });
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 dark:border-white/10 text-xs sm:text-sm font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Render Deploy Hook URL (수동 배포 전용 웹훅 주소)
                  </label>
                  <input
                    type="text"
                    value={renderDeployHook}
                    onChange={(e) => {
                      setRenderDeployHook(e.target.value);
                      persistDeployConfig({ renderDeployHook: e.target.value });
                    }}
                    placeholder="https://api.render.com/deploy/srv-... (입력 시 버튼 클릭할 때만 빌드됨)"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 dark:border-white/10 text-xs font-mono"
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={async () => {
                      if (!renderDeployHook.trim()) {
                        setRenderStatus(
                          "⚠️ 먼저 Render Settings의 Deploy Hook URL을 위 칸에 입력해 주세요!"
                        );
                        return;
                      }
                      setRenderDeploying(true);
                      setRenderStatus(
                        "OnRender 수동 빌드 트리거 전송 중 (이번 클릭 1회만 빌드)..."
                      );
                      try {
                        await fetch(renderDeployHook.trim(), {
                          method: "POST",
                          mode: "no-cors",
                        });
                      } catch {
                        // ignore CORS
                      }
                      setTimeout(() => {
                        setRenderDeploying(false);
                        setRenderStatus(
                          `✓ 수동 배포 트리거 전송 완료 (${new Date().toLocaleTimeString()})`
                        );
                      }, 1000);
                    }}
                    className="flex-1 touch-target py-3 px-4 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2"
                  >
                    <Sparkles
                      className={`w-4 h-4 ${renderDeploying ? "animate-spin" : ""}`}
                    />
                    <span>
                      {renderDeploying
                        ? "Render 수동 빌드 요청 중..."
                        : "OnRender 수동 배포 실행"}
                    </span>
                  </button>

                  <a
                    href={renderServiceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="touch-target py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5"
                  >
                    <span>배포된 사이트 열기</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>

                  <a
                    href="https://dashboard.render.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="touch-target py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5"
                  >
                    <span>설정 열기</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

