"use client";

import React, { useState, useEffect } from "react";
import {
  Home,
  BookOpen,
  PlayCircle,
  Award,
  UserCheck,
  Smartphone,
  X,
  Download,
} from "lucide-react";
import { ServicePageType } from "@/data/certificates";
import { UserSession } from "./AuthAndAdminModal";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

interface MobileBottomNavProps {
  activePage: ServicePageType;
  onNavigatePage: (page: ServicePageType) => void;
  user: UserSession | null;
  onOpenLogin: () => void;
  onOpenConsult: () => void;
}

export default function MobileBottomNav({
  activePage,
  onNavigatePage,
  user,
  onOpenLogin,
  onOpenConsult,
}: MobileBottomNavProps) {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showInstallGuide, setShowInstallGuide] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstallApp = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      setDeferredPrompt(null);
    } else {
      setShowInstallGuide(true);
    }
  };

  const navTabs = [
    {
      id: "home" as ServicePageType,
      label: "홈·과정",
      icon: Home,
      isActive: activePage === "home",
      onClick: () => onNavigatePage("home"),
    },
    {
      id: "enroll" as ServicePageType,
      label: "장학신청",
      icon: BookOpen,
      isActive: activePage === "enroll",
      onClick: () => onNavigatePage("enroll"),
    },
    {
      id: "classroom" as ServicePageType,
      label: "나의강의실",
      icon: PlayCircle,
      isActive: activePage === "classroom" || activePage === "exam",
      onClick: () => onNavigatePage("classroom"),
    },
    {
      id: "issuance" as ServicePageType,
      label: "자격발급",
      icon: Award,
      isActive: activePage === "issuance" || activePage === "history",
      onClick: () => onNavigatePage("issuance"),
    },
    {
      id: "counseling" as ServicePageType,
      label: user ? "학습상담" : "로그인",
      icon: UserCheck,
      isActive: activePage === "counseling" || activePage === "inquiry",
      onClick: () => {
        if (user) {
          onNavigatePage("counseling");
        } else {
          onOpenLogin();
        }
      },
    },
  ];

  return (
    <>
      {/* Mobile Top App Install Pill Banner (Shown on Smartphones) */}
      {!bannerDismissed && (
        <div className="md:hidden bg-gradient-to-r from-[#0F766E] to-[#10B981] text-white px-3.5 py-2 flex items-center justify-between gap-2 text-xs shadow-sm">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-white text-[#0F766E] flex items-center justify-center font-black shrink-0 shadow-sm">
              <Smartphone className="w-4 h-4" />
            </div>
            <div className="truncate">
              <span className="font-extrabold block leading-tight">
                채움자격개발원 모바일 앱 모드
              </span>
              <span className="text-[10px] text-emerald-100">
                홈 화면에 추가하면 앱처럼 전체화면으로 열립니다
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handleInstallApp}
              className="px-2.5 py-1.5 rounded-lg bg-white text-[#0F766E] font-extrabold text-[11px] inline-flex items-center gap-1 shadow-sm"
            >
              <Download className="w-3 h-3" />
              <span>앱 설치</span>
            </button>
            <button
              type="button"
              onClick={() => setBannerDismissed(true)}
              aria-label="배너 닫기"
              className="p-1 text-white/80 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Mobile iOS / Android "Add to Home Screen" Guide Modal */}
      {showInstallGuide && (
        <div
          className="fixed inset-0 z-50 md:hidden flex items-end justify-center bg-slate-950/60 backdrop-blur-sm p-3"
          onClick={() => setShowInstallGuide(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 p-5 space-y-4 shadow-2xl border border-black/10"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#0F766E] text-white flex items-center justify-center">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                    스마트폰 홈 화면에 앱으로 추가하기
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    별도 스토어 설치 없이 1초 만에 앱 아이콘이 생성됩니다
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowInstallGuide(false)}
                className="p-1.5 rounded-xl text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/5">
                <strong className="text-[#0F766E] dark:text-emerald-400 block mb-1">
                  • 안드로이드 (갤럭시 · 크롬/삼성인터넷/카톡 브라우저)
                </strong>
                우측 상단(또는 하단) 메뉴 <strong>[⋮]</strong> 또는 <strong>[≡]</strong> 클릭 →{" "}
                <strong>[홈 화면에 추가]</strong> (또는 <strong>[앱 설치]</strong>) 선택
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/5">
                <strong className="text-[#0F766E] dark:text-emerald-400 block mb-1">
                  • 아이폰 (iOS Safari / 크롬)
                </strong>
                하단 중앙의 <strong>[공유하기 ⬆️]</strong> 버튼 클릭 →{" "}
                <strong>[홈 화면에 추가 (+)]</strong> 선택
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowInstallGuide(false)}
              className="w-full py-3 rounded-xl bg-[#0F766E] text-white text-xs font-extrabold"
            >
              확인했습니다
            </button>
          </div>
        </div>
      )}

      {/* Fixed Native-Style Bottom App Tab Bar for Smartphones */}
      <nav
        aria-label="모바일 하단 앱 탭바"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-slate-950/95 backdrop-blur-lg border-t border-black/[0.08] dark:border-white/10 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5 h-16">
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.label}
                type="button"
                onClick={tab.onClick}
                className={`flex flex-col items-center justify-center gap-1 transition-colors ${
                  tab.isActive
                    ? "text-[#0F766E] dark:text-[#10B981]"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-900"
                }`}
              >
                <div
                  className={`p-1 rounded-xl transition-all ${
                    tab.isActive
                      ? "bg-[#0F766E]/10 dark:bg-emerald-500/20 scale-105"
                      : ""
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-extrabold tracking-tight">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}

