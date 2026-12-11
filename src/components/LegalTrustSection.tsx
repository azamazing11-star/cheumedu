"use client";

import React from "react";
import {
  ShieldAlert,
  ExternalLink,
  Scale,
  CheckCircle2,
  FileSearch,
  Lock,
} from "lucide-react";

interface LegalTrustSectionProps {
  onOpenPqiVerifier: () => void;
}

export default function LegalTrustSection({
  onOpenPqiVerifier,
}: LegalTrustSectionProps) {
  return (
    <section
      id="legal-trust"
      aria-labelledby="legal-trust-heading"
      className="py-12 sm:py-16 bg-slate-100/80 dark:bg-slate-900/60 border-y border-black/[0.06] dark:border-white/[0.08] scroll-mt-24"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0F766E] dark:text-[#10B981]">
              <Scale className="w-4 h-4" aria-hidden="true" />
              LEGAL TRUST & CONSUMER PROTECTION
            </span>
            <h2
              id="legal-trust-heading"
              className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white"
            >
              자격기본법 표시의무 고지 및 교육부 표준 환불 규정
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenPqiVerifier}
              className="touch-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-white dark:bg-slate-800 text-[#0F766E] dark:text-emerald-300 border border-[#0F766E]/25 hover:border-[#0F766E] shadow-sm transition-colors"
            >
              <FileSearch className="w-4 h-4" aria-hidden="true" />
              <span>본 원 등록번호 즉시 조회기</span>
            </button>

            <a
              href="https://www.pqi.or.kr"
              target="_blank"
              rel="noopener noreferrer"
              className="touch-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-[#0F766E] hover:bg-teal-800 text-white shadow-sm shadow-[#0F766E]/20 transition-colors"
            >
              <span>한국직업능력연구원(pqi.or.kr) 공식 등록 조회 바로가기</span>
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Official KRDS Advisory Box: Legal Disclosure Notice */}
        <div
          role="region"
          aria-label="민간자격 법적 고지사항"
          className="rounded-2xl bg-white dark:bg-slate-900 border-2 border-[#0F766E] dark:border-emerald-400 p-6 sm:p-7 shadow-bento"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-4xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-amber-500/15 text-amber-900 dark:text-amber-300 border border-amber-500/30 text-xs font-extrabold">
                <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                <span>자격기본법 제33조(표시의무) 및 소비자 보호 공식 안내</span>
              </div>

              <p className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white leading-relaxed break-keep">
                ⚠️ 안내: 본 원에서 발급하는 자격증은 「자격기본법」에 따른 &apos;등록민간자격&apos;이며, 국가공인 자격 또는 법정 면허가 아닙니다. 취득 후 특정 업무 독점 권한이나 취업을 보증하지 않으므로 본인의 진로에 맞추어 신중히 선택하시기 바랍니다.
              </p>

              <div className="pt-1 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#0F766E] dark:text-[#10B981]" aria-hidden="true" />
                  등록관리기관: 한국직업능력연구원 (국무총리 산하 국책연구기관)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#0F766E] dark:text-[#10B981]" aria-hidden="true" />
                  자격관리·발급기관: (주)채움자격개발원 평생교육원 (CheumEdu)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                  허위·과장 광고(무시험 발급, 취업 100% 보장 등) 절대 금지 준수
                </span>
              </div>
            </div>

            <div className="shrink-0 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-black/[0.06] dark:border-white/[0.08] text-xs space-y-2 lg:w-72">
              <div className="font-extrabold text-slate-900 dark:text-white flex items-center justify-between">
                <span>표시의무 5대 항목 점검</span>
                <span className="text-emerald-600 dark:text-emerald-400">100% 적합</span>
              </div>
              <ul className="space-y-1 text-slate-600 dark:text-slate-300">
                <li>1. 자격명 및 등록번호 명시 완료</li>
                <li>2. 자격관리기관 정보 명시 완료</li>
                <li>3. 항목별 총 소요비용 명시 완료</li>
                <li>4. 환불 기준 및 절차 명시 완료</li>
                <li>5. 국가공인 여부 구분 명시 완료</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Fair Refund Policy Table (Based on Education Ministry Standard Terms) */}
        <div className="bento-card overflow-hidden">
          <div className="p-6 border-b border-black/[0.06] dark:border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
                공정거래위원회 및 교육부 표준약관 기준 환불 규정표
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                신청 후 변심이나 부득이한 사유 발생 시 온라인 마이페이지에서 전화 연결 강요 없이 즉시 환불 신청이 가능합니다.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 text-xs font-bold shrink-0">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              영업일 기준 3일 이내 환불금 지급 보장
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-black/[0.06] dark:border-white/[0.08] text-xs font-extrabold text-slate-700 dark:text-slate-200">
                  <th scope="col" className="py-3.5 px-5 w-1/4">
                    구분 및 신청 시점
                  </th>
                  <th scope="col" className="py-3.5 px-5 w-1/4">
                    환불 보장 비율
                  </th>
                  <th scope="col" className="py-3.5 px-5">
                    세부 산정 기준 및 소비자 보호 특칙
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.06] dark:divide-white/[0.08] text-xs sm:text-sm">
                <tr className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <th scope="row" className="py-4 px-5 font-extrabold text-slate-900 dark:text-white">
                    접수 마감 전
                    <span className="block text-[11px] font-medium text-slate-500 mt-0.5">
                      (검정 원서접수 마감일 23:59까지)
                    </span>
                  </th>
                  <td className="py-4 px-5">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 font-extrabold">
                      100% 전액 환불
                    </span>
                  </td>
                  <td className="py-4 px-5 text-slate-700 dark:text-slate-300">
                    검정 응시료(30,000원) 및 사전 납부한 자격증 발급비(50,000원) 위약금·수수료 공제 없이 100% 전액 환불
                  </td>
                </tr>

                <tr className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <th scope="row" className="py-4 px-5 font-extrabold text-slate-900 dark:text-white">
                    시험 5일 전까지
                    <span className="block text-[11px] font-medium text-slate-500 mt-0.5">
                      (접수 마감일 익일 ~ 시험일 5일 전)
                    </span>
                  </th>
                  <td className="py-4 px-5">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-[#0F766E]/15 text-[#0F766E] dark:text-emerald-300 font-extrabold">
                      50% 환불 (발급비는 100% 환불)
                    </span>
                  </td>
                  <td className="py-4 px-5 text-slate-700 dark:text-slate-300">
                    검정 응시료의 50% 환불 보장. 단, 아직 제작 전인 자격증 발급비(50,000원)는 시점과 무관하게 합격·발급 제작 전까지 100% 전액 환불
                  </td>
                </tr>

                <tr className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <th scope="row" className="py-4 px-5 font-extrabold text-slate-900 dark:text-white">
                    입원·천재지변 등 사후 환불 사유
                    <span className="block text-[11px] font-medium text-slate-500 mt-0.5">
                      (시험일 당일 및 사후 증빙 제출 시)
                    </span>
                  </th>
                  <td className="py-4 px-5">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-[#10B981]/15 text-[#059669] dark:text-emerald-300 font-extrabold">
                      사후 50~100% 환불 보장
                    </span>
                  </td>
                  <td className="py-4 px-5 text-slate-700 dark:text-slate-300">
                    본인 또는 직계가족의 입원·수술(진단서), 감염병 격리, 천재지변, 국가 비상사태, 병역 소집 등 부득이한 사유로 응시하지 못한 경우 시험일 이후 14일 이내 증빙 제출 시 50~100% 사후 환불 또는 차기 회차 무상 연기 보장
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}

