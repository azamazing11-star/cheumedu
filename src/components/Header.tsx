"use client";

import React, { useState } from "react";
import {
  ShieldCheck,
  Sun,
  Moon,
  Type,
  UserCheck,
  UserPlus,
  Menu,
  X,
  CheckCircle2,
  ExternalLink,
  Settings,
  Github,
  Cloud,
  LogOut,
  Video,
  ArrowLeft,
  GraduationCap,
  Triangle,
  LayoutDashboard,
} from "lucide-react";
import {
  DEFAULT_SITE_SETTINGS,
  ServicePageType,
  SiteSettings,
} from "@/data/certificates";
import { AuthModalMode, UserSession } from "./AuthAndAdminModal";

interface HeaderProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  fontScale: number;
  onCycleFontScale: () => void;
  activePage: ServicePageType;
  onNavigatePage: (page: ServicePageType) => void;
  user: UserSession | null;
  onOpenAuthModal: (mode: AuthModalMode) => void;
  onLogout: () => void;
  onOpenPqiVerifier: () => void;
  siteSettings?: SiteSettings;
}

export default function Header({
  darkMode,
  onToggleDarkMode,
  fontScale,
  onCycleFontScale,
  activePage,
  onNavigatePage,
  user,
  onOpenAuthModal,
  onLogout,
  onOpenPqiVerifier,
  siteSettings = DEFAULT_SITE_SETTINGS,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const fontScalePercent = Math.round(fontScale * 100);

  const mainNavItems = [
    { label: "전체 자격증 과정", href: "#courses" },
    { label: "취업·합격 사례", href: "#visual-stories-heading" },
    { label: "공식 등록 조회", href: "#legal-trust", onClick: onOpenPqiVerifier },
    { label: "취득 절차 안내", href: "#learning-journey" },
    { label: "비용·환불 규정", href: "#legal-trust" },
    { label: "고객지원·FAQ", href: "#faq-section" },
  ];

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    item: (typeof mainNavItems)[number]
  ) => {
    if (item.onClick) {
      e.preventDefault();
      item.onClick();
      return;
    }
    if (activePage !== "home") {
      e.preventDefault();
      onNavigatePage("home");
      setTimeout(() => {
        const targetId = item.href.replace("#", "");
        const el = document.getElementById(targetId);
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }, 80);
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* 0. Super Admin Dedicated Bar (Shown ONLY when azamazing11@gmail.com is logged in) */}
      {user?.isAdmin && (
        <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-sky-950 text-white border-b border-emerald-400/30 text-xs">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-[#10B981] text-slate-950 font-extrabold text-[11px]">
                최고관리자 모드
              </span>
              <span className="font-bold text-emerald-200">
                {user.name} ({user.email})님으로 로그인됨
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => onOpenAuthModal("admin-dashboard")}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-indigo-500 hover:bg-indigo-400 text-white font-extrabold transition-colors shadow-sm"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>통합 관리자 센터</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenAuthModal("course-manager")}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#0F766E] hover:bg-teal-700 text-white font-extrabold transition-colors shadow-sm"
              >
                <GraduationCap className="w-3.5 h-3.5" />
                <span>자격증 과정 추가·수정</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenAuthModal("lecture-manager")}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold transition-colors shadow-sm"
              >
                <Video className="w-3.5 h-3.5" />
                <span>목차·영상·자료 관리</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenAuthModal("admin-settings")}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold border border-white/15 transition-colors"
              >
                <Settings className="w-3.5 h-3.5 text-emerald-300" />
                <span>설정창</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenAuthModal("github-connect")}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold border border-white/15 transition-colors"
              >
                <Github className="w-3.5 h-3.5 text-emerald-400" />
                <span>GitHub 연동</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenAuthModal("vercel-connect")}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-black hover:bg-slate-900 text-white font-extrabold border border-white/25 transition-colors shadow-sm"
              >
                <Triangle className="w-3 h-3 fill-current text-white" />
                <span>Vercel 연결</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenAuthModal("render-connect")}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#10B981] hover:bg-emerald-400 text-slate-950 font-extrabold transition-colors shadow-sm"
              >
                <Cloud className="w-3.5 h-3.5" />
                <span>OnRender 연결</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 1. KRDS Standard Utility Bar (Top) */}
      <div className="bg-slate-900 dark:bg-slate-950 text-white border-b border-white/10 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[38px] py-1.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#0F766E] text-white font-semibold text-[11px] tracking-tight">
              <ShieldCheck className="w-3.5 h-3.5 text-[#10B981]" aria-hidden="true" />
              채움인지교육연구소 부설 · PQI 정식등록 기관
            </span>
            <p className="text-slate-200 font-medium tracking-tight hidden sm:block">
              {siteSettings.topBannerNotice}
            </p>
          </div>

          {/* Accessibility Controls & Official PQI Lookup */}
          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onOpenPqiVerifier}
              className="hidden md:inline-flex items-center gap-1 text-emerald-300 hover:text-white font-bold px-2 py-0.5 transition-colors"
            >
              <span>등록자격 진위확인</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </button>
            <span className="hidden md:inline text-slate-700" aria-hidden="true">
              |
            </span>
            <button
              type="button"
              onClick={onCycleFontScale}
              aria-label={`글자 크기 조절 (현재 ${fontScalePercent}%)`}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 transition-colors"
            >
              <Type className="w-3.5 h-3.5 text-[#10B981]" aria-hidden="true" />
              <span>글자 {fontScalePercent}%</span>
            </button>

            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label={darkMode ? "라이트 모드로 전환" : "다크 고대비 모드로 전환"}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 transition-colors"
            >
              {darkMode ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                  <span>라이트</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                  <span>다크모드</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* 2. Main Navigation with Brand Logo + Clean Main Nav + Login & Signup Buttons */}
      <div className="liquid-glass">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          {/* Brand Logo: 채움자격개발원 (CheumEdu) */}
          <button
            type="button"
            onClick={() => onNavigatePage("home")}
            className="flex items-center gap-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] rounded-xl p-1 text-left shrink-0"
          >
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#0F766E] to-[#10B981] flex items-center justify-center text-white shadow-md shadow-[#0F766E]/25 group-hover:scale-105 transition-transform">
              <img src="/app-icon.svg" alt="채움자격개발원 로고" className="w-11 h-11 rounded-full" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
                  {siteSettings.orgName}
                </span>
                <span className="text-[11px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#0F766E]/10 dark:bg-[#10B981]/20 text-[#0F766E] dark:text-[#10B981]">
                  CheumEdu
                </span>
              </div>
              <span className="text-[10px] sm:text-[11px] font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
                Cheum Certification Development Institute · 채움인지교육연구소 부설
              </span>
            </div>
          </button>

          {/* Clean Main Homepage Navigation Links (No cramped 8-menus here!) */}
          <nav
            aria-label="주요 메뉴"
            className="hidden lg:flex items-center gap-1"
          >
            {activePage !== "home" && (
              <button
                type="button"
                onClick={() => onNavigatePage("home")}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-extrabold text-[#0F766E] dark:text-emerald-300 bg-[#0F766E]/10 mr-1 whitespace-nowrap"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>메인 홈으로</span>
              </button>
            )}
            {mainNavItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={(e) => handleNavClick(e, item)}
                className="touch-target inline-flex items-center px-3.5 py-2 rounded-xl text-sm font-bold text-slate-700 dark:text-slate-200 hover:text-[#0F766E] dark:hover:text-[#10B981] hover:bg-slate-100/80 dark:hover:bg-slate-800/70 transition-colors whitespace-nowrap"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Right Auth Area: Login + Signup side-by-side */}
          <div className="hidden sm:flex items-center gap-2 shrink-0">
            {user ? (
              <div className="flex items-center gap-2">
                <div className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-black/[0.06] dark:border-white/10 text-right">
                  <span className="block text-[10px] font-bold text-[#0F766E] dark:text-emerald-400">
                    {user.isAdmin ? "최고관리자 (ADMIN)" : `${user.provider} 회원`}
                  </span>
                  <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                    {user.name}님
                  </span>
                </div>

                {user.isAdmin && (
                  <button
                    type="button"
                    onClick={() => onOpenAuthModal("lecture-manager")}
                    className="touch-target inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-extrabold text-white bg-emerald-600 hover:bg-emerald-500 shadow-sm whitespace-nowrap"
                  >
                    <Video className="w-4 h-4" />
                    <span>강의·자료 업로드</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onLogout}
                  className="touch-target inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  <LogOut className="w-4 h-4" />
                  <span>로그아웃</span>
                </button>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onOpenAuthModal("login")}
                  className="touch-target inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold text-white bg-[#0F766E] hover:bg-teal-800 shadow-sm shadow-[#0F766E]/25 transition-all whitespace-nowrap"
                >
                  <UserCheck className="w-4 h-4" aria-hidden="true" />
                  <span>로그인</span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenAuthModal("signup")}
                  className="touch-target inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold text-[#0F766E] dark:text-emerald-300 bg-[#0F766E]/[0.08] dark:bg-emerald-500/15 hover:bg-[#0F766E]/[0.15] border border-[#0F766E]/25 dark:border-emerald-400/30 transition-all whitespace-nowrap"
                >
                  <UserPlus className="w-4 h-4" aria-hidden="true" />
                  <span>회원가입</span>
                </button>
              </>
            )}
          </div>

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-expanded={mobileMenuOpen}
            aria-label="전체 메뉴 열기"
            className="lg:hidden touch-target inline-flex items-center justify-center p-2.5 rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-black/[0.06] dark:border-white/[0.08] bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-4 pt-3 pb-5 space-y-3">
            <div className="grid grid-cols-1 gap-1">
              {mainNavItems.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={(e) => {
                    setMobileMenuOpen(false);
                    handleNavClick(e, item);
                  }}
                  className="touch-target flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-bold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <span>{item.label}</span>
                  <CheckCircle2 className="w-4 h-4 text-[#0F766E] dark:text-[#10B981]" />
                </a>
              ))}
            </div>

            {!user ? (
              <div className="pt-2 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAuthModal("login");
                  }}
                  className="touch-target w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-bold text-white bg-[#0F766E]"
                >
                  <UserCheck className="w-4 h-4" />
                  <span>로그인</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAuthModal("signup");
                  }}
                  className="touch-target w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-bold text-[#0F766E] dark:text-emerald-300 bg-[#0F766E]/10 border border-[#0F766E]/25"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>회원가입</span>
                </button>
              </div>
            ) : (
              <div className="pt-2 flex flex-wrap gap-2">
                {user.isAdmin && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onOpenAuthModal("admin-dashboard");
                      }}
                      className="w-full py-2.5 px-3 rounded-xl bg-indigo-600 text-white text-xs font-extrabold"
                    >
                      📊 통합 관리자 센터 (공지·시험·회원·백업)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onOpenAuthModal("lecture-manager");
                      }}
                      className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 text-white text-xs font-extrabold"
                    >
                      🎬 목차·영상·강의자료 관리
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onOpenAuthModal("admin-settings");
                      }}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-slate-900 text-white text-xs font-bold"
                    >
                      ⚙️ 설정창
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onOpenAuthModal("github-connect");
                      }}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-slate-800 text-white text-xs font-bold"
                    >
                      GitHub 연동
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onOpenAuthModal("render-connect");
                      }}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-[#10B981] text-slate-950 text-xs font-extrabold"
                    >
                      OnRender 연결
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onLogout();
                  }}
                  className="w-full py-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-bold"
                >
                  로그아웃
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}

