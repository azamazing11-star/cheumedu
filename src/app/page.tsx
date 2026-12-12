"use client";

import React, { useState, useEffect, useMemo } from "react";
import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import SuccessStoriesSection from "@/components/SuccessStoriesSection";
import BentoShowcase from "@/components/BentoShowcase";
import CourseCatalogSection from "@/components/CourseCatalogSection";
import CourseDetailModal from "@/components/CourseDetailModal";
import LegalTrustSection from "@/components/LegalTrustSection";
import FaqAndJourneySection from "@/components/FaqAndJourneySection";
import Footer from "@/components/Footer";
import FloatingQuickBar from "@/components/FloatingQuickBar";
import MobileBottomNav from "@/components/MobileBottomNav";
import InteractiveDialogs, {
  ActiveDialogType,
} from "@/components/InteractiveDialogs";
import AuthAndAdminModal, {
  AuthModalMode,
  UserSession,
  UploadedLectureVideo,
  UploadedCourseMaterial,
} from "@/components/AuthAndAdminModal";
import ServicePagesView from "@/components/ServicePagesView";
import {
  AdminInquiryItem,
  AdminIssuanceRecord,
  CERTIFICATES,
  CategoryType,
  CertificateCourse,
  DEFAULT_SITE_SETTINGS,
  NOTICE_ITEMS,
  NoticeItem,
  SUCCESS_STORIES,
  ServicePageType,
  SiteSettings,
  SuccessStory,
  getCourseLectures,
} from "@/data/certificates";
import {
  formatTotalCourseDuration,
  parseDurationToSeconds,
} from "@/lib/uploadHelper";

const SESSION_STORAGE_KEY = "cheumedu_active_session_v1";
const COURSES_STORAGE_KEY = "cheumedu_custom_courses_v1";
const VIDEOS_STORAGE_KEY = "cheumedu_uploaded_videos_v1";
const MATERIALS_STORAGE_KEY = "cheumedu_uploaded_materials_v1";
const NOTICES_STORAGE_KEY = "cheumedu_notices_v1";
const SETTINGS_STORAGE_KEY = "cheumedu_site_settings_v1";
const INQUIRIES_STORAGE_KEY = "cheumedu_inquiries_v1";
const ISSUANCE_STORAGE_KEY = "cheumedu_issuance_history_v1";
const REVIEWS_STORAGE_KEY = "cheumedu_reviews_v1";

const DEFAULT_INQUIRIES: AdminInquiryItem[] = [
  {
    id: "INQ-102",
    category: "자격증배송문의",
    courseTitle: CERTIFICATES[0].title,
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
];

const DEFAULT_ISSUANCE_HISTORY: AdminIssuanceRecord[] = [
  {
    id: "ISS-2026-88412",
    courseTitle: CERTIFICATES[0].title,
    pqiNumber: CERTIFICATES[0].pqiNumber,
    applicantName: "홍길동",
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
    applicantName: "홍길동",
    engName: "HONG GIL DONG",
    appliedDate: "2026.11.18",
    status: "자격심사 완료 · 발급 승인",
    trackingNumber: "우체국 등기 6894-2026-31098 (배송완료)",
    address: "서울특별시 서초구 서초대로 396 (강남빌딩)",
    certificateNo: "제CheumEdu-2026-08112호",
  },
];

const DEFAULT_COURSE_MAP = new Map(CERTIFICATES.map((c) => [c.id, c]));
const DEFAULT_STORY_MAP = new Map(SUCCESS_STORIES.map((s) => [s.id, s]));

function migrateCourseImages(course: CertificateCourse): CertificateCourse {
  const def = DEFAULT_COURSE_MAP.get(course.id);
  const nextThumb = course.thumbnailUrl?.includes("images.unsplash.com")
    ? def?.thumbnailUrl || "/images/courses/senior-brain-training.jpg"
    : course.thumbnailUrl;
  const nextProfPhoto = course.instructor?.photoUrl?.includes(
    "images.unsplash.com"
  )
    ? def?.instructor.photoUrl || "/images/instructors/prof-f1.jpg"
    : course.instructor?.photoUrl;
  if (
    nextThumb === course.thumbnailUrl &&
    nextProfPhoto === course.instructor?.photoUrl
  ) {
    return course;
  }
  return {
    ...course,
    thumbnailUrl: nextThumb,
    instructor: {
      ...course.instructor,
      photoUrl: nextProfPhoto,
    },
  };
}

function migrateStoryImage(story: SuccessStory): SuccessStory {
  if (!story.photoUrl?.includes("images.unsplash.com")) return story;
  const def = DEFAULT_STORY_MAP.get(story.id);
  return {
    ...story,
    photoUrl: def?.photoUrl || "/images/stories/story-1.jpg",
  };
}

export default function CheumEduPlatformPage() {
  const [darkMode, setDarkMode] = useState(false);
  const [fontScale, setFontScale] = useState(1);

  const [courses, setCourses] = useState<CertificateCourse[]>(CERTIFICATES);
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);

  const [activePage, setActivePage] = useState<ServicePageType>("home");
  const [selectedServiceCourseId, setSelectedServiceCourseId] =
    useState<string>(CERTIFICATES[0].id);

  const selectedServiceCourse = useMemo(
    () => courses.find((c) => c.id === selectedServiceCourseId) || courses[0],
    [courses, selectedServiceCourseId]
  );

  const [user, setUser] = useState<UserSession | null>(null);
  const [authModalMode, setAuthModalMode] = useState<AuthModalMode>(null);
  const [dashboardTab, setDashboardTab] = useState<
    "overview" | "notices" | "exams" | "operations" | "backup"
  >("overview");

  const [uploadedVideos, setUploadedVideos] = useState<UploadedLectureVideo[]>(
    []
  );
  const [uploadedMaterials, setUploadedMaterials] = useState<
    UploadedCourseMaterial[]
  >([]);
  const [notices, setNotices] = useState<NoticeItem[]>(NOTICE_ITEMS);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(
    DEFAULT_SITE_SETTINGS
  );
  const [inquiries, setInquiries] =
    useState<AdminInquiryItem[]>(DEFAULT_INQUIRIES);
  const [issuanceHistory, setIssuanceHistory] = useState<AdminIssuanceRecord[]>(
    DEFAULT_ISSUANCE_HISTORY
  );
  const [reviewsList, setReviewsList] = useState<SuccessStory[]>(SUCCESS_STORIES);

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem(SESSION_STORAGE_KEY);
      if (savedUser) setUser(JSON.parse(savedUser));

      const savedCourses = localStorage.getItem(COURSES_STORAGE_KEY);
      if (savedCourses) {
        const parsed: CertificateCourse[] = JSON.parse(savedCourses);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const migrated = parsed.map(migrateCourseImages);
          const existingIds = new Set(migrated.map((c) => c.id));
          const merged = [
            ...migrated,
            ...CERTIFICATES.filter((c) => !existingIds.has(c.id)),
          ];
          setCourses(merged);
          localStorage.setItem(COURSES_STORAGE_KEY, JSON.stringify(merged));
        }
      }

      const savedVids = localStorage.getItem(VIDEOS_STORAGE_KEY);
      if (savedVids) setUploadedVideos(JSON.parse(savedVids));

      const savedMats = localStorage.getItem(MATERIALS_STORAGE_KEY);
      if (savedMats) setUploadedMaterials(JSON.parse(savedMats));

      const savedNotices = localStorage.getItem(NOTICES_STORAGE_KEY);
      if (savedNotices) {
        const parsedNotices = JSON.parse(savedNotices);
        if (Array.isArray(parsedNotices) && parsedNotices.length > 0) {
          setNotices(parsedNotices);
        }
      }

      const savedSettings = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (savedSettings) {
        setSiteSettings({
          ...DEFAULT_SITE_SETTINGS,
          ...JSON.parse(savedSettings),
        });
      }

      const savedInq = localStorage.getItem(INQUIRIES_STORAGE_KEY);
      if (savedInq) setInquiries(JSON.parse(savedInq));

      const savedIss = localStorage.getItem(ISSUANCE_STORAGE_KEY);
      if (savedIss) setIssuanceHistory(JSON.parse(savedIss));

      const savedRev = localStorage.getItem(REVIEWS_STORAGE_KEY);
      if (savedRev) {
        const parsedRev: SuccessStory[] = JSON.parse(savedRev);
        if (Array.isArray(parsedRev)) {
          const migratedRev = parsedRev.map(migrateStoryImage);
          setReviewsList(migratedRev);
          localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(migratedRev));
        }
      }
    } catch {
      // ignore storage error
    }

    fetch(`/data/admin-state.json?t=${Date.now()}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((remote) => {
        if (!remote) return;
        const hasLocalCourses = !!localStorage.getItem(COURSES_STORAGE_KEY);
        if (
          !hasLocalCourses &&
          Array.isArray(remote.customCourses) &&
          remote.customCourses.length > 0
        ) {
          const migratedRemote = (
            remote.customCourses as CertificateCourse[]
          ).map(migrateCourseImages);
          const existingIds = new Set(migratedRemote.map((c) => c.id));
          const mergedCourses = [
            ...migratedRemote,
            ...CERTIFICATES.filter((c) => !existingIds.has(c.id)),
          ];
          setCourses(mergedCourses);
        }
        if (
          Array.isArray(remote.uploadedVideos) &&
          remote.uploadedVideos.length > 0
        ) {
          setUploadedVideos((prev) => {
            const localKeys = new Set(
              prev.map((v) => `${v.courseId}-${v.lectureNo}`)
            );
            return [
              ...prev,
              ...remote.uploadedVideos.filter(
                (rv: UploadedLectureVideo) =>
                  !localKeys.has(`${rv.courseId}-${rv.lectureNo}`)
              ),
            ];
          });
        }
        if (
          Array.isArray(remote.uploadedMaterials) &&
          remote.uploadedMaterials.length > 0
        ) {
          setUploadedMaterials((prev) => {
            const localIds = new Set(prev.map((m) => m.id));
            return [
              ...prev,
              ...remote.uploadedMaterials.filter(
                (rm: UploadedCourseMaterial) => !localIds.has(rm.id)
              ),
            ];
          });
        }
        if (
          !localStorage.getItem(NOTICES_STORAGE_KEY) &&
          Array.isArray(remote.notices) &&
          remote.notices.length > 0
        ) {
          setNotices(remote.notices);
        }
        if (
          !localStorage.getItem(SETTINGS_STORAGE_KEY) &&
          remote.siteSettings
        ) {
          setSiteSettings({
            ...DEFAULT_SITE_SETTINGS,
            ...remote.siteSettings,
          });
        }
      })
      .catch(() => {
        // ignore network error
      });
  }, []);

  const handleSaveUserSession = (session: UserSession | null) => {
    setUser(session);
    try {
      if (session) {
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
      } else {
        localStorage.removeItem(SESSION_STORAGE_KEY);
      }
    } catch {
      // ignore
    }
  };

  const buildCourseDurationLabel = (
    course: CertificateCourse,
    lecturesList: { duration?: string; durationSeconds?: number }[]
  ) => {
    const totalSec = lecturesList.reduce(
      (sum, l) => sum + (l.durationSeconds || parseDurationToSeconds(l.duration)),
      0
    );
    const timeText = formatTotalCourseDuration(totalSec);
    if (timeText) {
      return `총 ${lecturesList.length}강 · ${timeText}`;
    }
    const baseWithoutTime = course.duration.replace(/\s*·\s*[\d시간분초\s]+$/, "");
    return baseWithoutTime.includes("총")
      ? baseWithoutTime.replace(/총\s*\d+강/, `총 ${lecturesList.length}강`)
      : `총 ${lecturesList.length}강`;
  };

  const handleSaveCourse = (course: CertificateCourse, isNew: boolean) => {
    setCourses((prev) => {
      const updated = isNew
        ? [course, ...prev]
        : prev.map((c) => (c.id === course.id ? course : c));
      try {
        localStorage.setItem(COURSES_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  };

  const handleReorderLectures = (
    courseId: string,
    fromIndex: number,
    toIndex: number
  ) => {
    if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) return;

    const remapLectureNo = (oldNo: number, length: number): number => {
      const oldIdx = oldNo - 1;
      if (oldIdx < 0 || oldIdx >= length) return oldNo;
      if (oldIdx === fromIndex) return toIndex + 1;
      if (fromIndex < toIndex && oldIdx > fromIndex && oldIdx <= toIndex) {
        return oldIdx; // shifted left by 1 -> (oldIdx - 1) + 1
      }
      if (fromIndex > toIndex && oldIdx >= toIndex && oldIdx < fromIndex) {
        return oldIdx + 2; // shifted right by 1 -> (oldIdx + 1) + 1
      }
      return oldNo;
    };

    let totalLen = 0;

    setCourses((prev) => {
      const updated = prev.map((c) => {
        if (c.id !== courseId) return c;
        const current = getCourseLectures(c);
        totalLen = current.length;
        if (fromIndex >= current.length || toIndex >= current.length) return c;
        const copy = [...current];
        const [moved] = copy.splice(fromIndex, 1);
        copy.splice(toIndex, 0, moved);
        const renumbered = copy.map((item, idx) => ({
          ...item,
          lectureNo: idx + 1,
        }));
        return {
          ...c,
          lectures: renumbered,
          lectureCount: renumbered.length,
          duration: buildCourseDurationLabel(c, renumbered),
        };
      });
      try {
        localStorage.setItem(COURSES_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });

    // Keep uploaded videos synced with the moved lecture positions
    setUploadedVideos((prev) => {
      const updated = prev.map((v) => {
        if (v.courseId !== courseId) return v;
        const len = totalLen || 100;
        return { ...v, lectureNo: remapLectureNo(v.lectureNo, len) };
      });
      try {
        localStorage.setItem(VIDEOS_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });

    // Keep per-lecture materials synced with moved lecture positions
    setUploadedMaterials((prev) => {
      const updated = prev.map((m) => {
        if (m.courseId !== courseId || !m.lectureNo) return m;
        const len = totalLen || 100;
        return { ...m, lectureNo: remapLectureNo(m.lectureNo, len) };
      });
      try {
        localStorage.setItem(MATERIALS_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  };

  const handleDeleteCourse = (courseId: string) => {
    setCourses((prev) => {
      const updated = prev.filter((c) => c.id !== courseId);
      try {
        localStorage.setItem(COURSES_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  };

  const handleResetCourses = () => {
    setCourses(CERTIFICATES);
    try {
      localStorage.removeItem(COURSES_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const handleSaveVideo = (video: UploadedLectureVideo) => {
    setUploadedVideos((prev) => {
      const next = prev.filter(
        (v) =>
          !(v.courseId === video.courseId && v.lectureNo === video.lectureNo)
      );
      const updated = [video, ...next];
      try {
        localStorage.setItem(VIDEOS_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });

    // Automatically sync detected video duration into the course's syllabus
    if (video.duration || video.durationSeconds) {
      setCourses((prev) => {
        const updated = prev.map((c) => {
          if (c.id !== video.courseId) return c;
          const current = getCourseLectures(c);
          const nextLectures = current.map((lec) =>
            lec.lectureNo === video.lectureNo
              ? {
                  ...lec,
                  duration: video.duration || lec.duration,
                  durationSeconds:
                    video.durationSeconds ?? lec.durationSeconds,
                }
              : lec
          );
          return {
            ...c,
            lectures: nextLectures,
            lectureCount: nextLectures.length,
            duration: buildCourseDurationLabel(c, nextLectures),
          };
        });
        try {
          localStorage.setItem(COURSES_STORAGE_KEY, JSON.stringify(updated));
        } catch {
          // ignore
        }
        return updated;
      });
    }
  };

  const handleDeleteVideo = (courseId: string, lectureNo: number) => {
    setUploadedVideos((prev) => {
      const updated = prev.filter(
        (v) => !(v.courseId === courseId && v.lectureNo === lectureNo)
      );
      try {
        localStorage.setItem(VIDEOS_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });

    setCourses((prev) => {
      const updated = prev.map((c) => {
        if (c.id !== courseId) return c;
        const current = getCourseLectures(c);
        const nextLectures = current.map((lec) =>
          lec.lectureNo === lectureNo
            ? { ...lec, duration: "", durationSeconds: undefined }
            : lec
        );
        return {
          ...c,
          lectures: nextLectures,
          lectureCount: nextLectures.length,
          duration: buildCourseDurationLabel(c, nextLectures),
        };
      });
      try {
        localStorage.setItem(COURSES_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  };

  const handleSaveMaterial = (material: UploadedCourseMaterial) => {
    setUploadedMaterials((prev) => {
      const updated = [material, ...prev];
      try {
        localStorage.setItem(MATERIALS_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  };

  const handleUpdateMaterial = (material: UploadedCourseMaterial) => {
    setUploadedMaterials((prev) => {
      const updated = prev.map((m) => (m.id === material.id ? material : m));
      try {
        localStorage.setItem(MATERIALS_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  };

  const handleDeleteMaterial = (id: string) => {
    setUploadedMaterials((prev) => {
      const updated = prev.filter((m) => m.id !== id);
      try {
        localStorage.setItem(MATERIALS_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  };

  const handleUpdateNotices: React.Dispatch<
    React.SetStateAction<NoticeItem[]>
  > = (action) => {
    setNotices((prev) => {
      const updated = typeof action === "function" ? action(prev) : action;
      try {
        localStorage.setItem(NOTICES_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  };

  const handleSaveSiteSettings = (next: SiteSettings) => {
    setSiteSettings(next);
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleUpdateInquiries: React.Dispatch<
    React.SetStateAction<AdminInquiryItem[]>
  > = (action) => {
    setInquiries((prev) => {
      const updated = typeof action === "function" ? action(prev) : action;
      try {
        localStorage.setItem(INQUIRIES_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  };

  const handleUpdateIssuanceHistory: React.Dispatch<
    React.SetStateAction<AdminIssuanceRecord[]>
  > = (action) => {
    setIssuanceHistory((prev) => {
      const updated = typeof action === "function" ? action(prev) : action;
      try {
        localStorage.setItem(ISSUANCE_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  };

  const handleUpdateReviews: React.Dispatch<
    React.SetStateAction<SuccessStory[]>
  > = (action) => {
    setReviewsList((prev) => {
      const updated = typeof action === "function" ? action(prev) : action;
      try {
        localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  };

  const handleImportBackup = (data: Record<string, unknown>) => {
    if (Array.isArray(data.customCourses) && data.customCourses.length > 0) {
      const importedCourses = data.customCourses as CertificateCourse[];
      setCourses(importedCourses);
      setSelectedServiceCourseId(importedCourses[0].id);
      try {
        localStorage.setItem(
          COURSES_STORAGE_KEY,
          JSON.stringify(importedCourses)
        );
      } catch {
        // ignore
      }
    }
    if (Array.isArray(data.uploadedVideos)) {
      const vids = data.uploadedVideos as UploadedLectureVideo[];
      setUploadedVideos(vids);
      try {
        localStorage.setItem(VIDEOS_STORAGE_KEY, JSON.stringify(vids));
      } catch {
        // ignore
      }
    }
    if (Array.isArray(data.uploadedMaterials)) {
      const mats = data.uploadedMaterials as UploadedCourseMaterial[];
      setUploadedMaterials(mats);
      try {
        localStorage.setItem(MATERIALS_STORAGE_KEY, JSON.stringify(mats));
      } catch {
        // ignore
      }
    }
    if (Array.isArray(data.notices)) {
      handleUpdateNotices(data.notices as NoticeItem[]);
    }
    if (data.siteSettings && typeof data.siteSettings === "object") {
      handleSaveSiteSettings({
        ...DEFAULT_SITE_SETTINGS,
        ...(data.siteSettings as Partial<SiteSettings>),
      });
    }
    if (Array.isArray(data.inquiries)) {
      handleUpdateInquiries(data.inquiries as AdminInquiryItem[]);
    }
    if (Array.isArray(data.issuanceRecords)) {
      handleUpdateIssuanceHistory(data.issuanceRecords as AdminIssuanceRecord[]);
    }
    if (Array.isArray(data.reviews)) {
      handleUpdateReviews(data.reviews as SuccessStory[]);
    }
  };

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryType>("전체");

  const [modalCourseId, setModalCourseId] = useState<string | null>(null);
  const modalCourse = useMemo(
    () => (modalCourseId ? courses.find((c) => c.id === modalCourseId) || null : null),
    [courses, modalCourseId]
  );
  const [modalInitialTab, setModalInitialTab] = useState<
    "overview" | "curriculum" | "instructor" | "qualification"
  >("overview");

  const [activeDialog, setActiveDialog] = useState<ActiveDialogType>(null);
  const [sampleCourse, setSampleCourse] = useState<CertificateCourse>(
    CERTIFICATES[0]
  );
  const [policyTitle, setPolicyTitle] = useState("개인정보처리방침");

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [darkMode]);

  useEffect(() => {
    document.documentElement.style.setProperty(
      "--font-scale",
      String(fontScale)
    );
  }, [fontScale]);

  const handleCycleFontScale = () => {
    setFontScale((prev) => {
      if (prev === 1) return 1.08;
      if (prev === 1.08) return 1.15;
      return 1;
    });
  };

  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      const matchesCat =
        selectedCategory === "전체" || course.category === selectedCategory;

      const q = searchQuery.trim().toLowerCase();
      if (!q) return matchesCat;

      const matchesSearch =
        course.title.toLowerCase().includes(q) ||
        course.englishTitle.toLowerCase().includes(q) ||
        course.category.toLowerCase().includes(q) ||
        course.subCategoryTag.toLowerCase().includes(q) ||
        course.pqiNumber.toLowerCase().includes(q) ||
        course.summary.toLowerCase().includes(q) ||
        course.coreCompetencies.some((c) => c.toLowerCase().includes(q));

      return matchesCat && matchesSearch;
    });
  }, [courses, selectedCategory, searchQuery]);

  const handleScrollToCatalog = () => {
    if (activePage !== "home") {
      setActivePage("home");
    }
    setTimeout(() => {
      const el = document.getElementById("courses");
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
    }, 50);
  };

  const handleOpenCourseModal = (
    course: CertificateCourse,
    initialTab:
      | "overview"
      | "curriculum"
      | "instructor"
      | "qualification" = "overview"
  ) => {
    setSelectedServiceCourseId(course.id);
    setModalCourseId(course.id);
    setModalInitialTab(initialTab);
  };

  const handleSelectCourseAndGoToPage = (
    course: CertificateCourse,
    page: ServicePageType
  ) => {
    setSelectedServiceCourseId(course.id);
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleOpenSampleLecture = (course?: CertificateCourse) => {
    if (course) {
      setSampleCourse(course);
    }
    setModalCourseId(null);
    setActiveDialog("sample-lecture");
  };

  return (
    <div className="min-h-screen flex flex-col pb-16 md:pb-0 bg-[#F9FBF9] dark:bg-[#071210] text-[#111827] dark:text-slate-100 transition-colors">
      <Header
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        fontScale={fontScale}
        onCycleFontScale={handleCycleFontScale}
        activePage={activePage}
        onNavigatePage={(page) => {
          setActivePage(page);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        user={user}
        onOpenAuthModal={(mode) => {
          setEditingCourseId(null);
          if (mode === "admin-dashboard") setDashboardTab("overview");
          setAuthModalMode(mode);
        }}
        onLogout={() => handleSaveUserSession(null)}
        onOpenPqiVerifier={() => setActiveDialog("pqi-verifier")}
        siteSettings={siteSettings}
      />

      {activePage === "home" ? (
        <main className="flex-1">
          <HeroSection
            courses={courses}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            totalMatchingCount={filteredCourses.length}
            onScrollToCatalog={handleScrollToCatalog}
            onSelectCourseAndGoToPage={handleSelectCourseAndGoToPage}
            onOpenCourseModal={(course) =>
              handleOpenCourseModal(course, "overview")
            }
          />

          <SuccessStoriesSection />

          <BentoShowcase
            onSelectCourseForModal={handleOpenCourseModal}
            onOpenBadgeVerifierModal={() => setActiveDialog("badge-verifier")}
          />

          <CourseCatalogSection
            courses={filteredCourses}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            searchQuery={searchQuery}
            onResetFilters={() => {
              setSelectedCategory("전체");
              setSearchQuery("");
            }}
            onOpenCourseModal={handleOpenCourseModal}
            onOpenSampleLecture={handleOpenSampleLecture}
            onSelectCourseAndGoToPage={handleSelectCourseAndGoToPage}
            isAdmin={!!user?.isAdmin}
            onAdminEditCourse={(course) => {
              setEditingCourseId(course.id);
              setAuthModalMode("course-manager");
            }}
            onAdminAddCourse={() => {
              setEditingCourseId(null);
              setAuthModalMode("course-manager");
            }}
            notices={notices}
            onAdminManageNotices={() => {
              setDashboardTab("notices");
              setAuthModalMode("admin-dashboard");
            }}
          />

          <LegalTrustSection
            onOpenPqiVerifier={() => setActiveDialog("pqi-verifier")}
          />

          <FaqAndJourneySection />
        </main>
      ) : (
        <main className="flex-1">
          <ServicePagesView
            courses={courses}
            activePage={activePage}
            selectedCourse={selectedServiceCourse}
            onSelectCourse={(course) => setSelectedServiceCourseId(course.id)}
            onNavigatePage={(page) => {
              setActivePage(page);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            user={user}
            onSaveCourse={handleSaveCourse}
            onReorderLectures={handleReorderLectures}
            uploadedVideos={uploadedVideos}
            onSaveVideo={handleSaveVideo}
            onDeleteVideo={handleDeleteVideo}
            uploadedMaterials={uploadedMaterials}
            onSaveMaterial={handleSaveMaterial}
            onUpdateMaterial={handleUpdateMaterial}
            onDeleteMaterial={handleDeleteMaterial}
            onOpenAdminModal={(m) => {
              if (m === "admin-dashboard") setDashboardTab("overview");
              setAuthModalMode(m);
            }}
            siteSettings={siteSettings}
            inquiries={inquiries}
            onUpdateInquiries={handleUpdateInquiries}
            issuanceHistory={issuanceHistory}
            onUpdateIssuanceHistory={handleUpdateIssuanceHistory}
            reviewsList={reviewsList}
            onUpdateReviews={handleUpdateReviews}
          />
        </main>
      )}

      <Footer
        onOpenPolicyModal={(title) => {
          setPolicyTitle(title);
          setActiveDialog("policy");
        }}
        onNavigatePage={(page) => {
          setActivePage(page);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />

      <FloatingQuickBar
        onOpenConsultModal={() => setActiveDialog("consultation")}
        onOpenPqiVerifier={() => setActiveDialog("pqi-verifier")}
      />

      <MobileBottomNav
        activePage={activePage}
        onNavigatePage={(page) => {
          setActivePage(page);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        user={user}
        onOpenLogin={() => setAuthModalMode("login")}
        onOpenConsult={() => setActiveDialog("consultation")}
      />

      <CourseDetailModal
        course={modalCourse}
        initialTab={modalInitialTab}
        onClose={() => setModalCourseId(null)}
        onStartSampleLecture={(course) => handleOpenSampleLecture(course)}
        onNavigateToServicePage={handleSelectCourseAndGoToPage}
      />

      <AuthAndAdminModal
        mode={authModalMode}
        user={user}
        onClose={() => setAuthModalMode(null)}
        onSwitchMode={(newMode) => setAuthModalMode(newMode)}
        onLoginSuccess={(session) => handleSaveUserSession(session)}
        courses={courses}
        editingCourseId={editingCourseId}
        onSaveCourse={handleSaveCourse}
        onReorderLectures={handleReorderLectures}
        onDeleteCourse={handleDeleteCourse}
        onResetCourses={handleResetCourses}
        uploadedVideos={uploadedVideos}
        onSaveVideo={handleSaveVideo}
        onDeleteVideo={handleDeleteVideo}
        uploadedMaterials={uploadedMaterials}
        onSaveMaterial={handleSaveMaterial}
        onUpdateMaterial={handleUpdateMaterial}
        onDeleteMaterial={handleDeleteMaterial}
        notices={notices}
        onUpdateNotices={handleUpdateNotices}
        siteSettings={siteSettings}
        onSaveSiteSettings={handleSaveSiteSettings}
        inquiries={inquiries}
        onUpdateInquiries={handleUpdateInquiries}
        issuanceHistory={issuanceHistory}
        onUpdateIssuanceHistory={handleUpdateIssuanceHistory}
        reviewsList={reviewsList}
        onUpdateReviews={handleUpdateReviews}
        onImportBackup={handleImportBackup}
        onNavigateToCoursePage={handleSelectCourseAndGoToPage}
        dashboardInitialTab={dashboardTab}
        defaultCourseId={selectedServiceCourse.id}
      />

      <InteractiveDialogs
        activeDialog={activeDialog}
        sampleCourse={sampleCourse}
        policyTitle={policyTitle}
        onClose={() => setActiveDialog(null)}
      />
    </div>
  );
}
