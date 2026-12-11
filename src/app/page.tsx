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
  CERTIFICATES,
  CategoryType,
  CertificateCourse,
  ServicePageType,
} from "@/data/certificates";

const SESSION_STORAGE_KEY = "cheumedu_active_session_v1";
const COURSES_STORAGE_KEY = "cheumedu_custom_courses_v1";
const VIDEOS_STORAGE_KEY = "cheumedu_uploaded_videos_v1";
const MATERIALS_STORAGE_KEY = "cheumedu_uploaded_materials_v1";

export default function CheumEduPlatformPage() {
  const [darkMode, setDarkMode] = useState(false);
  const [fontScale, setFontScale] = useState(1);

  const [courses, setCourses] = useState<CertificateCourse[]>(CERTIFICATES);
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);

  const [activePage, setActivePage] = useState<ServicePageType>("home");
  const [selectedServiceCourse, setSelectedServiceCourse] =
    useState<CertificateCourse>(CERTIFICATES[0]);

  const [user, setUser] = useState<UserSession | null>(null);
  const [authModalMode, setAuthModalMode] = useState<AuthModalMode>(null);

  const [uploadedVideos, setUploadedVideos] = useState<UploadedLectureVideo[]>(
    []
  );
  const [uploadedMaterials, setUploadedMaterials] = useState<
    UploadedCourseMaterial[]
  >([]);

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem(SESSION_STORAGE_KEY);
      if (savedUser) setUser(JSON.parse(savedUser));

      const savedCourses = localStorage.getItem(COURSES_STORAGE_KEY);
      if (savedCourses) {
        const parsed: CertificateCourse[] = JSON.parse(savedCourses);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const existingIds = new Set(parsed.map((c) => c.id));
          const merged = [
            ...parsed,
            ...CERTIFICATES.filter((c) => !existingIds.has(c.id)),
          ];
          setCourses(merged);
        }
      }

      const savedVids = localStorage.getItem(VIDEOS_STORAGE_KEY);
      if (savedVids) setUploadedVideos(JSON.parse(savedVids));

      const savedMats = localStorage.getItem(MATERIALS_STORAGE_KEY);
      if (savedMats) setUploadedMaterials(JSON.parse(savedMats));
    } catch {
      // ignore storage error
    }

    fetch(`/data/admin-state.json?t=${Date.now()}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((remote) => {
        if (!remote) return;
        if (
          Array.isArray(remote.customCourses) &&
          remote.customCourses.length > 0
        ) {
          const existingIds = new Set(
            remote.customCourses.map((c: CertificateCourse) => c.id)
          );
          const mergedCourses = [
            ...remote.customCourses,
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
    if (selectedServiceCourse.id === course.id) {
      setSelectedServiceCourse(course);
    }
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

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryType>("전체");

  const [modalCourse, setModalCourse] = useState<CertificateCourse | null>(
    null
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
    setSelectedServiceCourse(course);
    setModalCourse(course);
    setModalInitialTab(initialTab);
  };

  const handleSelectCourseAndGoToPage = (
    course: CertificateCourse,
    page: ServicePageType
  ) => {
    setSelectedServiceCourse(course);
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleOpenSampleLecture = (course?: CertificateCourse) => {
    if (course) {
      setSampleCourse(course);
    }
    setModalCourse(null);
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
          setAuthModalMode(mode);
        }}
        onLogout={() => handleSaveUserSession(null)}
        onOpenPqiVerifier={() => setActiveDialog("pqi-verifier")}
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
            onSelectCourse={(course) => setSelectedServiceCourse(course)}
            onNavigatePage={(page) => {
              setActivePage(page);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            user={user}
            uploadedVideos={uploadedVideos}
            onSaveVideo={handleSaveVideo}
            onDeleteVideo={handleDeleteVideo}
            uploadedMaterials={uploadedMaterials}
            onSaveMaterial={handleSaveMaterial}
            onDeleteMaterial={handleDeleteMaterial}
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
        onClose={() => setModalCourse(null)}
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
        onDeleteCourse={handleDeleteCourse}
        onResetCourses={handleResetCourses}
        uploadedVideos={uploadedVideos}
        onSaveVideo={handleSaveVideo}
        onDeleteVideo={handleDeleteVideo}
        uploadedMaterials={uploadedMaterials}
        onSaveMaterial={handleSaveMaterial}
        onDeleteMaterial={handleDeleteMaterial}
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
