"use client";

import React from "react";
import {
  ShieldCheck,
  PhoneCall,
  Mail,
  MapPin,
  ExternalLink,
  Building2,
} from "lucide-react";
import { ServicePageType } from "@/data/certificates";

interface FooterProps {
  onOpenPolicyModal: (policyType: string) => void;
  onNavigatePage?: (page: ServicePageType) => void;
}

export default function Footer({
  onOpenPolicyModal,
  onNavigatePage,
}: FooterProps) {
  return (
    <footer
      aria-label="기관 정보 및 하단 메뉴"
      className="bg-slate-950 text-slate-300 border-t border-white/10 pt-12 pb-28 sm:pb-16"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Top Row: Brand & Policy Links */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-8 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0F766E] to-[#10B981] flex items-center justify-center text-white">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-extrabold text-white tracking-tight">
                  (주)채움자격개발원 평생교육원
                </span>
                <span className="text-xs font-extrabold px-2 py-0.5 rounded bg-white/10 text-emerald-300">
                  CheumEdu
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Cheum Certification Development Institute · 채움인지교육연구소 부설 · 한국직업능력연구원(PQI) 정식등록 기관
              </p>
            </div>
          </div>

          {/* Mandatory Institutional Policy Links */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs sm:text-sm">
            <button
              type="button"
              onClick={() => onOpenPolicyModal("개인정보처리방침")}
              className="touch-target px-3 py-1.5 rounded-lg font-extrabold text-white bg-white/10 hover:bg-white/15 transition-colors"
            >
              개인정보처리방침
            </button>
            <button
              type="button"
              onClick={() => onOpenPolicyModal("이용약관")}
              className="touch-target px-3 py-1.5 rounded-lg font-semibold text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
            >
              이용약관
            </button>
            <button
              type="button"
              onClick={() => onOpenPolicyModal("원격학습규정")}
              className="touch-target px-3 py-1.5 rounded-lg font-semibold text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
            >
              원격학습규정
            </button>
            {onNavigatePage && (
              <button
                type="button"
                onClick={() => onNavigatePage("issuance")}
                className="touch-target px-3 py-1.5 rounded-lg font-bold text-emerald-300 hover:text-white hover:bg-white/5 transition-colors"
              >
                자격증 발급신청
              </button>
            )}
            <a
              href="https://www.pqi.or.kr/inf/qul/infQulList.do"
              target="_blank"
              rel="noopener noreferrer"
              className="touch-target inline-flex items-center gap-1 px-3 py-1.5 rounded-lg font-semibold text-emerald-400 hover:text-emerald-300 hover:bg-white/5 transition-colors"
            >
              <span>자격 진위 확인(PQI)</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Middle Row: Institutional Contact Details */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-xs sm:text-sm">
          <div className="lg:col-span-8 space-y-2.5">
            <div className="flex items-center gap-2 text-slate-200 font-bold">
              <Building2 className="w-4 h-4 text-[#10B981]" aria-hidden="true" />
              <span>운영법인명: (주)채움자격개발원 평생교육원 (CheumEdu)</span>
            </div>
            <p className="text-slate-400 leading-relaxed">
              대표자: <strong className="text-slate-200 font-semibold">홍길동</strong>{" "}
              <span className="mx-2 text-slate-700">|</span>
              사업자등록번호:{" "}
              <strong className="text-slate-200 font-semibold">000-00-00000</strong>{" "}
              <span className="mx-2 text-slate-700">|</span>
              통신판매업신고:{" "}
              <strong className="text-slate-200 font-semibold">
                제2026-서울강남-0000호
              </strong>
            </p>
            <p className="text-slate-400 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
              <span>
                실제 도로명 주소:{" "}
                <strong className="text-slate-200 font-semibold">
                  서울특별시 서초구 서초대로 396 (강남빌딩 8층)
                </strong>
              </span>
            </p>
            <p className="text-slate-400 flex items-center gap-1.5">
              <Mail className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
              <span>
                공식 대표 이메일:{" "}
                <a
                  href="mailto:support@cheumedu.com"
                  className="text-emerald-400 hover:underline font-semibold"
                >
                  support@cheumedu.com
                </a>
              </span>
            </p>
          </div>

          {/* Customer Support Box */}
          <div className="lg:col-span-4 p-5 rounded-2xl bg-slate-900 border border-white/10 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#10B981]">
              <PhoneCall className="w-4 h-4" aria-hidden="true" />
              <span>채움자격개발원 대표 고객센터</span>
            </div>
            <p className="text-2xl font-extrabold text-white tracking-tight">
              1544-0000
            </p>
            <p className="text-xs text-slate-400">
              평일 09:00~18:00 (점심시간 12:30~13:30 / 주말·공휴일 휴무)
            </p>
            <p className="text-[11px] text-slate-500 pt-1">
              * 온라인 수강신청·시험응시 및 증명서 발급은 24시간 상시 운영됩니다.
            </p>
          </div>
        </div>

        {/* Bottom Row: Copyright & PQI Notice */}
        <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            Copyright © 2026 Cheum Certification Development Institute · 채움인지교육연구소 부설 (CheumEdu). All copyrights reserved.
          </p>
          <p className="text-slate-400">
            자격기본법 제33조 표시의무 준수 · 한국직업능력연구원 민간자격정보서비스(www.pqi.or.kr) 정식등록기관
          </p>
        </div>
      </div>
    </footer>
  );
}

