"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  ShieldCheck,
  Search,
  ExternalLink,
  PhoneCall,
  MessageSquareText,
  PlayCircle,
  CheckCircle2,
  QrCode,
  FileText,
  UserCheck,
  Volume2,
} from "lucide-react";
import { CERTIFICATES, CertificateCourse } from "@/data/certificates";

export type ActiveDialogType =
  | null
  | "pqi-verifier"
  | "consultation"
  | "sample-lecture"
  | "badge-verifier"
  | "login"
  | "policy";

interface InteractiveDialogsProps {
  activeDialog: ActiveDialogType;
  sampleCourse: CertificateCourse;
  policyTitle: string;
  onClose: () => void;
}

export default function InteractiveDialogs({
  activeDialog,
  sampleCourse,
  policyTitle,
  onClose,
}: InteractiveDialogsProps) {
  const [pqiQuery, setPqiQuery] = useState("제2026-002101호");
  const [playbackSpeed, setPlaybackSpeed] = useState<"1.0x" | "1.25x" | "1.5x">("1.0x");
  const [isPlayingSample, setIsPlayingSample] = useState(true);
  const [consultSubmitted, setConsultSubmitted] = useState(false);

  if (!activeDialog) return null;

  const matchedCert =
    CERTIFICATES.find(
      (c) =>
        c.pqiNumber.includes(pqiQuery.trim()) ||
        c.title.includes(pqiQuery.trim())
    ) || CERTIFICATES[0];

  return (
    <AnimatePresence>
      <div
        role="dialog"
        aria-modal="true"
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 10 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-xl rounded-2xl bg-white dark:bg-slate-900 border border-black/[0.08] dark:border-white/10 shadow-2xl overflow-hidden"
        >
          {/* 1. PQI Registration Verifier Dialog */}
          {activeDialog === "pqi-verifier" && (
            <div>
              <div className="p-5 bg-slate-50 dark:bg-slate-950 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#0F766E] text-white flex items-center justify-center">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                      한국직업능력연구원(PQI) 등록번호 실시간 검증
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      등록번호 또는 자격증명을 선택하여 공식 등록 정보를 대조하세요
                    </p>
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

              <div className="p-5 sm:p-6 space-y-4">
                <div>
                  <label
                    htmlFor="pqi-select"
                    className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5"
                  >
                    검증할 본 원 자격증 등록번호 선택
                  </label>
                  <div className="relative">
                    <Search className="w-4 h-4 text-[#0F766E] absolute left-3.5 top-3.5" />
                    <select
                      id="pqi-select"
                      value={matchedCert.pqiNumber}
                      onChange={(e) => setPqiQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/[0.08] dark:border-white/10 text-sm font-bold text-slate-900 dark:text-white"
                    >
                      {CERTIFICATES.map((c) => (
                        <option key={c.id} value={c.pqiNumber}>
                          [{c.pqiNumber}] {c.title}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-emerald-500/[0.08] border border-emerald-500/25 space-y-2.5 text-xs sm:text-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      정식 등록민간자격 확인 완료
                    </span>
                    <span className="font-mono font-bold text-emerald-900 dark:text-emerald-200">
                      {matchedCert.pqiNumber}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-emerald-500/20 text-xs">
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 block">자격명</span>
                      <strong className="text-slate-900 dark:text-white">
                        {matchedCert.title}
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 block">자격관리기관</span>
                      <strong className="text-slate-900 dark:text-white">
                        (주)채움자격개발원 평생교육원
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 block">등록일자</span>
                      <strong className="text-slate-900 dark:text-white">
                        {matchedCert.pqiRegisteredDate}
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 block">총 소요비용</span>
                      <strong className="text-[#0F766E] dark:text-emerald-300">
                        80,000원 (수강료 0원)
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 pt-2">
                  <a
                    href="https://www.pqi.or.kr"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="touch-target flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white text-xs sm:text-sm font-bold"
                  >
                    <span>직능연(pqi.or.kr) 공식 사이트에서 대조하기</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* 2. Real-Time Consultation Modal (전화/채널톡) */}
          {activeDialog === "consultation" && (
            <div>
              <div className="p-5 bg-slate-50 dark:bg-slate-950 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0F766E] to-[#10B981] text-white flex items-center justify-center">
                    <MessageSquareText className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                      실시간 학습 설계 및 자격 문의 (클린 상담데스크)
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      무분별한 권유 전화 없이 요청하신 질문에만 정확히 답변드립니다
                    </p>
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

              <div className="p-5 sm:p-6 space-y-4">
                <div className="p-4 rounded-xl bg-[#ECFDF5]/60 dark:bg-slate-800 border border-[#0F766E]/20 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-[#0F766E] dark:text-emerald-300 block">
                      직통 전화 상담 (평일 09:00~18:00)
                    </span>
                    <strong className="text-xl font-extrabold text-slate-900 dark:text-white">
                      1544-0000
                    </strong>
                  </div>
                  <a
                    href="tel:1544-0000"
                    className="touch-target inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F766E] text-white text-xs font-bold"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    <span>전화 연결</span>
                  </a>
                </div>

                {consultSubmitted ? (
                  <div className="p-6 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-center space-y-2">
                    <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                    <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                      실시간 채널톡 상담 메시지가 접수되었습니다
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      평균 3분 이내에 담당 교육과정 전담 연구원이 알림톡으로 답변을 발송해 드립니다.
                    </p>
                    <button
                      type="button"
                      onClick={() => setConsultSubmitted(false)}
                      className="mt-2 px-4 py-2 rounded-lg bg-white dark:bg-slate-800 text-xs font-bold border border-black/10"
                    >
                      추가 문의 작성하기
                    </button>
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setConsultSubmitted(true);
                    }}
                    className="space-y-3"
                  >
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        관심 자격증 과정
                      </label>
                      <select className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/[0.08] dark:border-white/10 text-xs sm:text-sm font-semibold">
                        {CERTIFICATES.map((c) => (
                          <option key={c.id} value={c.title}>
                            {c.title} ({c.pqiNumber})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        문의 내용 (커리큘럼·응시절차·단체수강 등)
                      </label>
                      <textarea
                        required
                        rows={3}
                        placeholder="궁금하신 내용을 남겨주시면 영업 전화 없이 깔끔하게 답변드립니다."
                        className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/[0.08] dark:border-white/10 text-xs sm:text-sm"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full touch-target py-3 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white text-sm font-extrabold transition-colors"
                    >
                      실시간 채널톡 상담 전송하기
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}

          {/* 3. Free Sample Lecture Player Modal */}
          {activeDialog === "sample-lecture" && (
            <div>
              <div className="p-5 bg-slate-900 text-white flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <PlayCircle className="w-6 h-6 text-[#10B981]" />
                  <div>
                    <span className="text-[11px] font-bold text-emerald-300 block">
                      1주차 1강 무료 마이크로러닝 샘플 체험 (회원가입 불필요)
                    </span>
                    <h3 className="text-base font-extrabold">{sampleCourse.title}</h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="닫기"
                  className="touch-target p-2 rounded-xl text-slate-300 hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 sm:p-6 space-y-4">
                {/* Simulated HD Micro-Learning Player */}
                <div className="rounded-2xl bg-slate-950 text-white p-5 border border-white/10 space-y-4">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="px-2 py-0.5 rounded bg-[#0F766E] text-white font-bold">
                      1080p FHD · 자막 ON
                    </span>
                    <span>지도교수: {sampleCourse.instructor.name}</span>
                  </div>

                  <div className="py-6 text-center space-y-2">
                    <p className="text-xs font-bold text-[#10B981]">
                      {sampleCourse.curriculum[0]?.week} 대표 샘플 강의
                    </p>
                    <h4 className="text-lg font-extrabold">
                      {sampleCourse.curriculum[0]?.title}
                    </h4>
                    <p className="text-xs text-slate-400 max-w-md mx-auto">
                      • {sampleCourse.curriculum[0]?.topics[0]}
                    </p>
                  </div>

                  {/* Interactive Progress & Controls */}
                  <div className="space-y-2">
                    <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full bg-gradient-to-r from-[#0F766E] to-[#10B981] ${
                          isPlayingSample ? "w-2/5 animate-pulse" : "w-2/5"
                        }`}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setIsPlayingSample(!isPlayingSample)}
                          className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 font-bold"
                        >
                          {isPlayingSample ? "일시정지" : "재생"}
                        </button>
                        <span className="inline-flex items-center gap-1 text-slate-300">
                          <Volume2 className="w-3.5 h-3.5 text-[#10B981]" />
                          06:12 / 15:00
                        </span>
                      </div>

                      <div className="flex items-center gap-1">
                        {(["1.0x", "1.25x", "1.5x"] as const).map((spd) => (
                          <button
                            key={spd}
                            type="button"
                            onClick={() => setPlaybackSpeed(spd)}
                            className={`px-2 py-1 rounded text-[11px] font-bold ${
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
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-black/[0.06] dark:border-white/10 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-[#0F766E] dark:text-[#10B981]" />
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      1주차 핵심 요약 교안 (PDF) 무료 제공 대상 과정
                    </span>
                  </div>
                  <span className="text-emerald-700 dark:text-emerald-400 font-extrabold">
                    교재 강매 없음
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* 4. Open Badge v3.0 Metadata Verifier Modal */}
          {activeDialog === "badge-verifier" && (
            <div>
              <div className="p-5 bg-slate-900 text-white flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <QrCode className="w-5 h-5 text-[#10B981]" />
                  <div>
                    <h3 className="text-base font-extrabold">
                      Open Badges v3.0 블록체인 메타데이터 검증기
                    </h3>
                    <p className="text-xs text-slate-400">
                      1EdTech & W3C Verifiable Credentials 국제 표준 규격
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="닫기"
                  className="touch-target p-2 rounded-xl text-slate-300 hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 sm:p-6 space-y-4">
                <div className="p-3.5 rounded-xl bg-slate-950 text-emerald-300 font-mono text-xs overflow-x-auto border border-white/10">
                  <pre className="leading-relaxed">{`{
  "@context": [
    "https://www.w3.org/2018/credentials/v1",
    "https://purl.imsglobal.org/spec/ob/v3p0/context.json"
  ],
  "type": ["VerifiableCredential", "OpenBadgeCredential"],
  "issuer": {
    "id": "https://cheumedu.com/issuer/pqi-verified",
    "name": "(주)채움자격개발원 평생교육원 (CheumEdu)"
  },
  "credentialSubject": {
    "achievement": {
      "name": "시니어 두뇌훈련 지도사 1급",
      "pqiRegistrationNumber": "제2026-002101호",
      "legalType": "등록민간자격 (자격기본법 제17조)"
    }
  },
  "proof": {
    "type": "Ed25519Signature2020",
    "verificationStatus": "VALID_AUTHENTICATED"
  }
}`}</pre>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  수료생에게 발급되는 디지털 배지 URL을 링크드인(LinkedIn) 자격증란이나 노션 포트폴리오에 등록하면 위와 같은 국제 표준 검증 데이터가 인사담당자에게 즉시 표시됩니다.
                </p>
              </div>
            </div>
          )}

          {/* 5. Login Modal */}
          {activeDialog === "login" && (
            <div>
              <div className="p-5 bg-slate-50 dark:bg-slate-950 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <UserCheck className="w-5 h-5 text-[#0F766E]" />
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                    에듀베리파이 통합 로그인
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="닫기"
                  className="touch-target p-2 rounded-xl text-slate-500"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onClose();
                }}
                className="p-6 space-y-4"
              >
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    이메일 또는 수강생 아이디
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="student@eduverify.co.kr"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 dark:border-white/10 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    비밀번호
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-black/10 dark:border-white/10 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full touch-target py-3 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white text-sm font-extrabold"
                >
                  나의 강의실 로그인
                </button>
              </form>
            </div>
          )}

          {/* 6. Institutional Policy Modal */}
          {activeDialog === "policy" && (
            <div>
              <div className="p-5 bg-slate-50 dark:bg-slate-950 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  (주)채움자격개발원 평생교육원 {policyTitle}
                </h3>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="닫기"
                  className="touch-target p-2 rounded-xl text-slate-500"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 space-y-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                <p className="font-bold text-slate-900 dark:text-white">
                  시행일자: 2026년 1월 1일 (KRDS 및 교육부 원격평생교육 표준 준수)
                </p>
                <p>
                  본 {policyTitle}은 「자격기본법」, 「전자상거래 등에서의 소비자보호에 관한 법률」, 「개인정보 보호법」을 엄격히 준수하며, 수강생의 학습 이력과 검정 응시 정보 외 불필요한 마케팅 목적의 제3자 정보 제공을 일절 하지 않습니다.
                </p>
                <p>
                  환불 및 자격 검정 이의신청은 마이페이지 또는 대표 고객센터(1544-0000 / support@eduverify.co.kr)를 통해 지체 없이 처리됩니다.
                </p>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

