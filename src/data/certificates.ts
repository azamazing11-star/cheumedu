export type CategoryType =
  | "전체"
  | "시니어 인지·두뇌"
  | "건강·웃음·놀이"
  | "돌봄·매니저 자격반"
  | "드론·AI·디지털"
  | "숲체험·전자책 특강";

export type ServicePageType =
  | "home"
  | "enroll" // 수강신청
  | "issuance" // 발급신청
  | "classroom" // 나의 강의실
  | "exam" // 시험 응시
  | "history" // 발급내역
  | "reviews" // 합격후기
  | "inquiry" // 1:1문의
  | "counseling"; // 학습상담

export const SERVICE_MENUS: {
  id: ServicePageType;
  label: string;
  shortDesc: string;
  badge?: string;
}[] = [
  { id: "enroll", label: "수강신청", shortDesc: "장학지원 즉시신청", badge: "인기" },
  { id: "issuance", label: "발급신청", shortDesc: "상장형+카드형 발급", badge: "정식등록" },
  { id: "classroom", label: "나의 강의실", shortDesc: "PC·모바일 진도연동" },
  { id: "exam", label: "시험 응시", shortDesc: "온라인 CBT 즉시채점", badge: "상시" },
  { id: "history", label: "발급내역", shortDesc: "등기조회·증명서출력" },
  { id: "reviews", label: "합격후기", shortDesc: "수료생 생생 후기", badge: "HOT" },
  { id: "inquiry", label: "1:1문의", shortDesc: "수강·교구·배송문의" },
  { id: "counseling", label: "학습상담", shortDesc: "맞춤 과정·출강설계" },
];

export interface CurriculumItem {
  week: string;
  title: string;
  topics: string[];
  duration: string;
  hasFreeSample?: boolean;
}

export interface LectureItem {
  lectureNo: number;
  title: string;
  subtitle?: string;
  duration: string;
  durationSeconds?: number;
  weekLabel?: string;
  isFreeSample?: boolean;
}

export interface SiteSettings {
  orgName: string;
  orgEngName: string;
  phone: string;
  operatingHours: string;
  scholarshipActive: boolean;
  topBannerNotice: string;
  passScore: number;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  orgName: "채움자격개발원",
  orgEngName:
    "CheumEdu (Cheum Certification Development Institute · 채움인지교육연구소 부설)",
  phone: "1544-0000",
  operatingHours: "평일 09:00 ~ 18:00",
  scholarshipActive: true,
  topBannerNotice:
    "채움자격개발원(CheumEdu)은 한국직업능력연구원 등록 민간자격 관리 규정을 준수합니다.",
  passScore: 60,
};

export interface AdminInquiryItem {
  id: string;
  category: "수강관련문의" | "자격증배송문의" | "입금/결제문의" | "단체수강문의";
  courseTitle: string;
  authorName?: string;
  title: string;
  content?: string;
  date: string;
  status: string;
  answer: string;
}

export interface AdminIssuanceRecord {
  id: string;
  courseTitle: string;
  pqiNumber: string;
  applicantName: string;
  engName: string;
  appliedDate: string;
  status:
    | "자격심사 중"
    | "금박압인 제작 및 우체국 등기 발송준비"
    | "우체국 등기 발송완료"
    | "자격심사 완료 · 발급 승인";
  trackingNumber: string;
  address: string;
  certificateNo: string;
}

export interface InstructorInfo {
  name: string;
  role: string;
  affiliation: string;
  photoUrl: string;
  credentials: string[];
  message: string;
}

export interface ExamQuestion {
  no: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface CertificateCourse {
  id: string;
  title: string;
  englishTitle: string;
  category: Exclude<CategoryType, "전체">;
  subCategoryTag: string;
  ministryBadge: string;
  ageRecommend: "20~30대 추천" | "40~50대 추천" | "60대+ 추천" | "전 연령 추천";
  difficulty: "입문·실무" | "중급·실무" | "심화·전문";
  duration: string;
  lectureCount: number;
  pqiNumber: string;
  pqiRegisteredDate: string;
  completionRate: number;
  passingRate: number;
  studentCount: number;
  rating: number;
  topRank?: number;
  popularRank?: number;
  badgeCode: string;
  thumbnailUrl: string;
  summary: string;
  coreCompetencies: string[];
  recommendedFor: string[];
  fees: {
    originalTuition: number;
    tuition: number;
    exam: number;
    issuance: number;
    total: number;
  };
  curriculum: CurriculumItem[];
  lectures?: LectureItem[];
  hideDefaultMaterial?: boolean;
  instructor: InstructorInfo;
  examInfo: {
    method: string;
    criteria: string;
    retakePolicy: string;
    validity: string;
  };
  sampleQuestions: ExamQuestion[];
}

export function getCourseLectures(course: CertificateCourse): LectureItem[] {
  if (Array.isArray(course.lectures) && course.lectures.length > 0) {
    return course.lectures.map((lec, idx) => ({
      ...lec,
      lectureNo: idx + 1,
    }));
  }

  const total = Math.max(1, course.lectureCount || 20);
  const currCount = course.curriculum.length || 1;
  const perWeek = Math.max(1, Math.ceil(total / currCount));

  return Array.from({ length: total }, (_, idx) => {
    const lecNo = idx + 1;
    const weekIdx = Math.min(Math.floor(idx / perWeek), currCount - 1);
    const weekMod = course.curriculum[weekIdx];
    const topicIdx = idx % Math.max(1, weekMod?.topics?.length || 1);
    const topicTitle = weekMod?.topics?.[topicIdx];

    return {
      lectureNo: lecNo,
      title: topicTitle
        ? `${topicTitle}`
        : `${course.title} 실무 핵심 (${lecNo}차시)`,
      subtitle: weekMod?.title || `${course.title} 핵심 이론 및 현장 실무`,
      duration: "",
      weekLabel: weekMod?.week || `${weekIdx + 1}주차`,
      isFreeSample: lecNo === 1,
    };
  });
}

export interface SuccessStory {
  id: string;
  name: string;
  ageGroup: string;
  beforeRole: string;
  afterRole: string;
  companyTag: string;
  certificateId: string;
  certificateTitle: string;
  pqiNumber: string;
  photoUrl: string;
  highlightBadge: string;
  quote: string;
  studyPeriod: string;
  rating: number;
  date: string;
}

export const POPULAR_SEARCH_KEYWORDS: {
  rank: number;
  keyword: string;
  courseId: string;
  tag: string;
}[] = [
  { rank: 1, keyword: "시니어 두뇌훈련 지도사 1급", courseId: "senior-brain-training-1", tag: "대표과정" },
  { rank: 2, keyword: "시니어 건강걷기 지도사 1급", courseId: "senior-healthy-walking-1", tag: "인기1위" },
  { rank: 3, keyword: "병원동행매니저 1급", courseId: "hospital-escort-manager-1", tag: "취업연계" },
  { rank: 4, keyword: "일상돌봄매니저 1급", courseId: "daily-care-manager-1", tag: "지자체추천" },
  { rank: 5, keyword: "웰빙웃음코칭 지도사 1급", courseId: "wellbeing-laughter-coach-1", tag: "복지관인기" },
  { rank: 6, keyword: "시니어 드론교육 지도사 1급", courseId: "senior-drone-edu-1", tag: "신규유망" },
  { rank: 7, keyword: "스마트폰·AI활용지도사 1급", courseId: "smartphone-ai-class", tag: "디지털자격" },
  { rank: 8, keyword: "AI영상·이미지제작사 1급", courseId: "ai-image-video-class", tag: "크리에이터" },
  { rank: 9, keyword: "전자책출판지도사 1급", courseId: "ebook-writing-class", tag: "출판자격" },
  { rank: 10, keyword: "숲체험생태지도사 1급", courseId: "forest-healing-class", tag: "산림치유" },
];

export const CATEGORIES: {
  id: CategoryType;
  label: string;
  count: number;
  description: string;
  subTags: string[];
}[] = [
  {
    id: "전체",
    label: "전체 자격과정",
    count: 14,
    description: "채움인지교육연구소 부설 채움자격개발원 전 과정",
    subTags: ["시니어인지", "건강걷기", "돌봄매니저", "드론·AI", "생태·출판"],
  },
  {
    id: "시니어 인지·두뇌",
    label: "시니어 인지·두뇌",
    count: 3,
    description: "두뇌훈련·인지통합놀이·노인인지활동 지도사",
    subTags: ["두뇌훈련", "인지통합", "치매예방"],
  },
  {
    id: "건강·웃음·놀이",
    label: "건강·웃음·놀이",
    count: 4,
    description: "건강걷기·웰빙웃음코칭·레크리에이션·전래놀이",
    subTags: ["건강걷기", "웃음코칭", "레크리에이션", "전래놀이"],
  },
  {
    id: "돌봄·매니저 자격반",
    label: "돌봄·매니저 자격",
    count: 2,
    description: "병원동행매니저 1급·일상돌봄매니저 1급",
    subTags: ["병원동행", "일상돌봄"],
  },
  {
    id: "드론·AI·디지털",
    label: "드론·AI·디지털",
    count: 3,
    description: "시니어드론·스마트폰AI활용·AI영상이미지제작",
    subTags: ["시니어드론", "스마트폰AI", "AI영상제작"],
  },
  {
    id: "숲체험·전자책 특강",
    label: "숲체험·전자책 자격",
    count: 2,
    description: "숲체험생태지도사 1급·전자책출판지도사 1급",
    subTags: ["숲체험생태", "전자책출판"],
  },
];

const DEFAULT_QUESTIONS: ExamQuestion[] = [
  {
    no: 1,
    question: "시니어 인지·치매예방 교육 프로그램을 설계할 때 가장 핵심적으로 고려해야 할 원칙은?",
    options: [
      "어르신의 잔존 인지기능을 존중하고 성취감과 정서적 안정을 동시에 주는 단계별 활동 구성",
      "참여자의 신체·인지 수준과 무관하게 난이도가 매우 높은 암기 과제만 반복 제공",
      "일방적인 이론 강의 위주로 구성하여 상호작용을 최소화",
      "속도 경쟁만을 강조하여 탈락자를 구분하는 방식",
    ],
    correctIndex: 0,
    explanation: "채움인지교육연구소의 핵심 철학은 어르신의 잔존 능력을 살리고 자존감과 즐거움을 채워주는 참여형 인지통합 교육입니다.",
  },
  {
    no: 2,
    question: "「자격기본법」상 한국직업능력연구원(PQI) 등록민간자격 운영 및 표시의무로 올바른 것은?",
    options: [
      "등록번호, 자격관리기관, 총 소요비용 및 환불 규정을 투명하게 사전 고지한다.",
      "수강 신청 후 고가의 교재를 강매하고 환불을 일체 거부한다.",
      "시험이나 출석 과정 없이 등록비만으로 자격을 부여한다.",
      "자격 취득 후 매년 갱신료를 강제 부과한다.",
    ],
    correctIndex: 0,
    explanation: "채움자격개발원은 자격기본법 제33조에 따라 정식 등록번호와 투명한 비용·환불 규정을 100% 공개합니다.",
  },
  {
    no: 3,
    question: "노인복지관·주간보호센터·치매안심센터 현장에서 시니어 대상자와 라포(Rapport)를 형성하는 올바른 태도는?",
    options: [
      "어르신을 어린아이처럼 대하며 반말로 친근감을 표현한다.",
      "눈높이를 맞추고 또렷하고 따뜻한 어조로 적극적 경청과 긍정적 피드백을 제공한다.",
      "수업 진행 속도를 맞추기 위해 어르신의 질문은 모두 생략한다.",
      "참여자의 개인 건강정보를 타인 앞에서 공개적으로 언급한다.",
    ],
    correctIndex: 1,
    explanation: "존중하는 태도, 적절한 음성 크기, 눈맞춤과 긍정적 격려가 시니어 교육 현장의 기본 윤리입니다.",
  },
  {
    no: 4,
    question: "신체활동·걷기·놀이·돌봄 현장에서 안전사고를 예방하기 위한 최우선 절차는?",
    options: [
      "활동 전 참여자 컨디션 체크, 공간 장애물 제거 및 준비운동(워밍업) 실시",
      "준비운동을 생략하고 바로 고강도 동작부터 시작",
      "어지럼증을 호소하는 어르신도 끝까지 활동에 참여하도록 독려",
      "응급 연락망 확인 없이 야외 활동 단독 진행",
    ],
    correctIndex: 0,
    explanation: "모든 시니어 교육 및 돌봄 현장에서는 사전 건강 체크, 안전한 환경 조성, 준비·정리 운동이 필수입니다.",
  },
  {
    no: 5,
    question: "채움자격개발원(CheumEdu)의 온라인 자격검정 수료 및 합격 기준으로 올바른 것은?",
    options: [
      "강의 진도율 80% 이상 수료 후, 온라인 검정 시험 100점 만점 중 60점 이상 득점",
      "강의 수강 없이 시험 30점 이상 득점",
      "불합격 시 매회 별도의 고액 재시험 응시료 납부 필수",
      "유효기간이 1년으로 매년 갱신 교육비 지출 필수",
    ],
    correctIndex: 0,
    explanation: "진도율 80% 이상 및 60점 이상 합격 기준을 적용하며, 불합격 시 무료 재시험 및 영구 유효(갱신비 0원) 혜택을 보장합니다.",
  },
];

export const CERTIFICATES: CertificateCourse[] = [
  {
    id: "senior-brain-training-1",
    title: "시니어 두뇌훈련 지도사 1급",
    englishTitle: "Certified Senior Brain Training & Cognitive Instructor Lv.1",
    category: "시니어 인지·두뇌",
    subCategoryTag: "인지·두뇌",
    ministryBadge: "채움인지교육연구소 대표 등록자격",
    ageRecommend: "40~50대 추천",
    difficulty: "입문·실무",
    duration: "4주 (총 20강)",
    lectureCount: 20,
    pqiNumber: "제2021-002184호",
    pqiRegisteredDate: "2021.05.11",
    completionRate: 97.6,
    passingRate: 96.8,
    studentCount: 18420,
    rating: 4.98,
    topRank: 1,
    popularRank: 1,
    badgeCode: "OB-CHEUM-2026-SBT1",
    thumbnailUrl: "/images/courses/senior-brain-training.jpg",
    summary:
      "노인에 대한 전문 지식을 바탕으로 인지교육 이론과 두뇌훈련 활동 기법을 연구·기획하여, 어르신의 기억력·집중력·지남력 향상과 치매 예방을 돕는 채움자격개발원 대표 핵심 지도사 과정입니다.",
    coreCompetencies: [
      "인지 UP 건강 UP 워크북·기억일기장·컬러링 교구 활용 실무",
      "경도인지장애·치매 예방 단계별 두뇌 자극 회기 설계",
      "노인복지관·치매안심센터·주간보호센터 출강 지도법",
    ],
    recommendedFor: [
      "노인복지관, 치매안심센터, 주간보호센터, 요양원 시니어 인지강사 활동 희망자",
      "채움인지교육연구소 표준 교보재를 활용해 체계적인 두뇌훈련 수업을 운영하려는 분",
    ],
    fees: {
      originalTuition: 350000,
      tuition: 0,
      exam: 0,
      issuance: 80000,
      total: 80000,
    },
    curriculum: [
      {
        week: "1주차",
        title: "초고령사회 시니어 두뇌 노화의 이해와 인지훈련 원리",
        topics: [
          "정상 노화와 경도인지장애·치매의 구분 및 비약물적 인지중재",
          "뇌 가소성(Neuroplasticity)을 깨우는 오감 통합 자극 이론",
          "시니어 학습자의 정서적 안정과 자존감 회복 교수법",
        ],
        duration: "3시간 20분 (5강)",
        hasFreeSample: true,
      },
      {
        week: "2주차",
        title: "영역별 두뇌훈련 프로그램 설계 (기억력·주의력·언어·시공간)",
        topics: [
          "기억일기장·회상요법(Reminiscence)을 활용한 자서전 두뇌훈련",
          "힐링 컬러링북·화투·보드 교구를 접목한 재미있는 두뇌 게임",
          "양손 협응 손유희와 리듬 두뇌 활성화 실습",
        ],
        duration: "3시간 40분 (5강)",
      },
      {
        week: "3주차",
        title: "대상자 수준별(건강시니어~경증치매) 현장 수업 운영",
        topics: [
          "복지관 대그룹 vs 주간보호센터 소그룹 맞춤 진행 프로토콜",
          "수업 참여를 주저하는 어르신의 마음을 여는 공감 대화법",
        ],
        duration: "3시간 30분 (5강)",
      },
      {
        week: "4주차",
        title: "12회기 기관 출강 제안서 작성 및 자격 검정 총정리",
        topics: [
          "지자체·복지관 강사 지원 포트폴리오 및 시범강의(시강) 노하우",
          "자격 검정 대비 핵심 기출 해설",
        ],
        duration: "3시간 10분 (5강)",
      },
    ],
    instructor: {
      name: "김채움 수석연구위원",
      role: "노인인지교육학 박사 / 채움인지교육연구소 소장",
      affiliation: "현) 채움인지교육연구소 · 채움자격개발원 대표교수",
      photoUrl: "/images/instructors/prof-f1.jpg",
      credentials: [
        "시니어 인지통합교육 교보재(인지UP·기억일기장) 개발 총괄",
        "전국 노인복지관·치매안심센터 전문 강사 3,500명 이상 양성",
      ],
      message:
        "어르신의 하루에 활력과 기억의 기쁨을 채워드리는 현업 최강의 인지교육 전문가를 양성합니다.",
    },
    examInfo: {
      method: "100% 온라인 시험 (객관식 25문항, 60분)",
      criteria: "강의 진도율 80% 이상 수료 후, 검정 시험 100점 만점 중 60점 이상 득점",
      retakePolicy: "불합격 시 추가 비용 없이 무료 재시험 지원",
      validity: "영구 유효 (별도 갱신비 없음)",
    },
    sampleQuestions: DEFAULT_QUESTIONS,
  },
  {
    id: "senior-healthy-walking-1",
    title: "시니어 건강걷기 지도사 1급",
    englishTitle: "Certified Senior Healthy Walking & Cognitive Gait Instructor Lv.1",
    category: "건강·웃음·놀이",
    subCategoryTag: "건강걷기",
    ministryBadge: "보건·체육 융합 정식등록자격",
    ageRecommend: "60대+ 추천",
    difficulty: "입문·실무",
    duration: "4주 (총 20강)",
    lectureCount: 20,
    pqiNumber: "제2026-002115호",
    pqiRegisteredDate: "2026.01.07",
    completionRate: 97.2,
    passingRate: 96.5,
    studentCount: 15280,
    rating: 4.97,
    topRank: 2,
    popularRank: 2,
    badgeCode: "OB-CHEUM-2026-SHW1",
    thumbnailUrl: "/images/courses/senior-healthy-walking.jpg",
    summary:
      "노년기 신체 발달 수준에 맞춘 바른 보행 훈련법과 음악·인지 과제를 접목한 '인지걷기(Dual-Task Walking)' 프로그램을 통해 치매 예방, 심폐 기능 강화 및 낙상 예방을 지도하는 전문가 과정입니다.",
    coreCompetencies: [
      "3박자 바른 보행 교정 및 관절 보호 노르딕·인터벌 걷기 지도",
      "걷기와 뇌 자극을 결합한 듀얼태스크(인지걷기) 프로그램 운영",
      "보건소·복지관·둘레길 시니어 걷기 동아리 안전 리더십",
    ],
    recommendedFor: [
      "보건소, 노인복지관, 치매안심센터 시니어 건강걷기 교실 강사 희망자",
      "건강한 노후와 함께 지역사회 걷기 리더로 활동하려는 5070 시니어",
    ],
    fees: {
      originalTuition: 350000,
      tuition: 0,
      exam: 0,
      issuance: 80000,
      total: 80000,
    },
    curriculum: [
      {
        week: "1주차",
        title: "노년기 근감소증 예방과 뇌 자극 인지걷기의 원리",
        topics: [
          "걷기 운동이 해마(기억 중추) 활성화와 치매 예방에 미치는 의학적 효과",
          "시니어 잘못된 보행 습관 진단 및 안전한 보행 신발 선택법",
        ],
        duration: "3시간 00분 (5강)",
        hasFreeSample: true,
      },
      {
        week: "2주차",
        title: "바른 보행 자세(Heel-to-Toe)와 음악·리듬 인지걷기 실습",
        topics: [
          "시선·어깨·코어 정렬 및 무릎 충격 최소화 보행 메커니즘",
          "노래·박수·숫자 세기를 결합한 이중과제(Dual-Task) 인지걷기",
        ],
        duration: "3시간 20분 (5강)",
      },
      {
        week: "3주차",
        title: "낙상 예방 하체 균형 운동 및 노르딕 워킹 지도",
        topics: [
          "스틱을 활용한 노르딕 워킹으로 관절 하중 분산하기",
          "고혈압·당뇨·관절염 어르신 맞춤형 걷기 강도 조절",
        ],
        duration: "3시간 20분 (5강)",
      },
      {
        week: "4주차",
        title: "야외 둘레길·실내 걷기 교실 운영 및 자격 검정 정리",
        topics: [
          "8주 걷기 챌린지 운영안 작성 및 응급 안전 수칙",
          "기출 핵심 총정리",
        ],
        duration: "3시간 00분 (5강)",
      },
    ],
    instructor: {
      name: "조수아 수석교수",
      role: "운동생리학 박사 / 시니어 보행재활 전문가",
      affiliation: "현) 채움인지교육연구소 건강보행 연구위원",
      photoUrl: "/images/instructors/prof-f2.jpg",
      credentials: [
        "국민대학교 스포츠건강재활학 박사",
        "전국 지자체 보건소·노인복지관 건강걷기 지도자 연수 출강",
      ],
      message:
        "바르게 걷는 한 걸음이 어르신의 두뇌와 관절을 살립니다. 현장에서 바로 사랑받는 건강걷기 지도사를 양성합니다.",
    },
    examInfo: {
      method: "100% 온라인 시험 (객관식 25문항, 60분)",
      criteria: "강의 진도율 80% 이상 수료 후, 검정 시험 100점 만점 중 60점 이상 득점",
      retakePolicy: "불합격 시 무료 재시험 지원",
      validity: "영구 유효 (별도 갱신비 없음)",
    },
    sampleQuestions: DEFAULT_QUESTIONS,
  },
  {
    id: "hospital-escort-manager-1",
    title: "병원동행매니저 1급",
    englishTitle: "Certified Hospital Escort & Patient Companion Manager Lv.1",
    category: "돌봄·매니저 자격반",
    subCategoryTag: "병원동행",
    ministryBadge: "지자체·민간 취업특화 등록자격",
    ageRecommend: "40~50대 추천",
    difficulty: "입문·실무",
    duration: "4주 (총 20강)",
    lectureCount: 20,
    pqiNumber: "제2026-002130호",
    pqiRegisteredDate: "2026.01.08",
    completionRate: 97.4,
    passingRate: 96.4,
    studentCount: 16890,
    rating: 4.97,
    topRank: 3,
    popularRank: 3,
    badgeCode: "OB-CHEUM-2026-HEM1",
    thumbnailUrl: "/images/courses/hospital-escort-manager.jpg",
    summary:
      "어르신 및 1인 가구 환자의 자택 출발부터 병원 접수·진료 동행·검사 안내·수납·약국 처방전 수령 및 안전한 귀가 리포팅까지 원스톱으로 지원하는 고령사회 핵심 일자리 자격증반입니다.",
    coreCompetencies: [
      "상급종합병원 접수·키오스크·검사·수납 동행 표준 매뉴얼",
      "진료 결과 및 복약 안내 보호자 실시간 리포팅 실무",
      "휠체어 이동 보조, 낙상 예방 및 응급 대처 프로토콜",
    ],
    recommendedFor: [
      "지자체 병원안심동행서비스 및 민간 병원동행 플랫폼 매니저 취업 희망자",
      "요양보호사·간호조무사·사회복지사 및 탄력근무 재취업을 원하는 4060 세대",
    ],
    fees: {
      originalTuition: 350000,
      tuition: 0,
      exam: 0,
      issuance: 80000,
      total: 80000,
    },
    curriculum: [
      {
        week: "1주차",
        title: "병원동행매니저의 역할과 환자 존중 커뮤니케이션",
        topics: ["초고령사회 병원안심동행 사업 구조와 전망", "출발 전 체크리스트 및 보호자 사전 소통"],
        duration: "3시간 20분 (5강)",
        hasFreeSample: true,
      },
      {
        week: "2주차",
        title: "병원 원무·진료·검사 동행 실전 프로세스",
        topics: ["외래 접수·무인 수납기·제증명 서류 발급 대행", "내시경·CT·MRI·채혈 검사 동행 주의사항"],
        duration: "3시간 40분 (5강)",
      },
      {
        week: "3주차",
        title: "질환별 안전 이동 보조 및 돌발 응급 대처",
        topics: ["휠체어·보행기 안전 조작 및 승하차 낙상 예방", "치매·어지럼증 환자 돌발 상황 대응 매뉴얼"],
        duration: "3시간 30분 (5강)",
      },
      {
        week: "4주차",
        title: "약국 수령·보호자 리포트 작성 및 취업 면접 가이드",
        topics: ["동행 완료 리포트 양식 실습", "지자체·플랫폼 취업 면접 핵심 전략"],
        duration: "3시간 10분 (5강)",
      },
    ],
    instructor: {
      name: "문유숙 지도교수",
      role: "보건의료행정 박사 / 병원동행 표준 매뉴얼 총괄",
      affiliation: "현) 채움자격개발원 돌봄·메디컬 학부장",
      photoUrl: "/images/instructors/prof-f3.jpg",
      credentials: ["연세대학교 보건대학원 석·박사", "지자체 병원안심동행 매니저 직무교육 자문위원"],
      message: "보호자가 안심하고 어르신을 맡길 수 있는 신뢰의 병원동행 전문가를 양성합니다.",
    },
    examInfo: {
      method: "100% 온라인 시험 (객관식 25문항, 60분)",
      criteria: "강의 진도율 80% 이상 수료 후, 검정 시험 100점 만점 중 60점 이상 득점",
      retakePolicy: "불합격 시 무료 재시험 지원",
      validity: "영구 유효 (별도 갱신비 없음)",
    },
    sampleQuestions: DEFAULT_QUESTIONS,
  },
  {
    id: "daily-care-manager-1",
    title: "일상돌봄매니저 1급",
    englishTitle: "Certified Daily Living Care & Support Manager Lv.1",
    category: "돌봄·매니저 자격반",
    subCategoryTag: "일상돌봄",
    ministryBadge: "통합돌봄 정책 특화 등록자격",
    ageRecommend: "40~50대 추천",
    difficulty: "입문·실무",
    duration: "4주 (총 20강)",
    lectureCount: 20,
    pqiNumber: "제2026-002142호",
    pqiRegisteredDate: "2026.01.09",
    completionRate: 96.6,
    passingRate: 95.9,
    studentCount: 12450,
    rating: 4.95,
    popularRank: 4,
    badgeCode: "OB-CHEUM-2026-DCM1",
    thumbnailUrl: "/images/courses/daily-care-manager.jpg",
    summary:
      "돌봄이 필요한 중장년, 독거 어르신, 장애인 및 취약계층을 대상으로 재가 일상생활 지원(식사·위생·가사·외출 동행), 정서적 말벗 지지 및 지역 복지 자원 연계를 수행하는 실무 중심 돌봄 자격증반입니다.",
    coreCompetencies: [
      "보건복지부 일상돌봄 서비스(재가돌봄·가사·식사·병원동행) 이해",
      "대상자 맞춤형 일상생활 지원 계획 수립 및 안전 위생 관리",
      "고립·우울 예방 정서 지지 대화법 및 사례 기록 실무",
    ],
    recommendedFor: [
      "지자체 일상돌봄 서비스 제공기관, 노인맞춤돌봄 수행기관, 재가복지센터 취업 희망자",
    ],
    fees: {
      originalTuition: 350000,
      tuition: 0,
      exam: 0,
      issuance: 80000,
      total: 80000,
    },
    curriculum: [
      {
        week: "1주차",
        title: "일상돌봄 서비스 제도와 돌봄매니저의 전문 윤리",
        topics: ["지역사회 통합돌봄 및 일상돌봄 바우처 이해", "대상자 인권 보호 및 비밀보장 윤리"],
        duration: "3시간 00분 (5강)",
        hasFreeSample: true,
      },
      {
        week: "2주차",
        title: "재가 일상생활 지원 실무 (식사·청결·주거 안전)",
        topics: ["건강식단·영양 보조 및 안전한 주거환경 정비", "거동 불편 대상자 일상 활동 보조 매뉴얼"],
        duration: "3시간 20분 (5강)",
      },
      {
        week: "3주차",
        title: "정서적 지지 커뮤니케이션 및 위기 징후 조기 발견",
        topics: ["우울·고독감 완화 공감 말벗 기법", "응급상황 발생 시 119 및 복지기관 연계 절차"],
        duration: "3시간 20분 (5강)",
      },
      {
        week: "4주차",
        title: "돌봄 일지 작성 실무 및 제공기관 취업 전략",
        topics: ["표준 돌봄 서비스 기록지 작성", "자격 검정 총정리"],
        duration: "3시간 00분 (5강)",
      },
    ],
    instructor: {
      name: "손민영 전임교수",
      role: "사회복지학 박사 / 통합돌봄 실무 자문위원",
      affiliation: "현) 채움인지교육연구소 복지돌봄 수석교수",
      photoUrl: "/images/instructors/prof-f4.jpg",
      credentials: ["숭실대학교 사회복지학 박사", "지자체 일상돌봄 및 노인맞춤돌봄 직무교육 총괄"],
      message: "따뜻한 돌봄에 체계적인 실무 전문성을 더해 지역사회에서 꼭 필요한 일상돌봄매니저로 키워드립니다.",
    },
    examInfo: {
      method: "100% 온라인 시험 (객관식 25문항, 60분)",
      criteria: "강의 진도율 80% 이상 수료 후, 검정 시험 100점 만점 중 60점 이상 득점",
      retakePolicy: "불합격 시 무료 재시험 지원",
      validity: "영구 유효 (별도 갱신비 없음)",
    },
    sampleQuestions: DEFAULT_QUESTIONS,
  },
  {
    id: "wellbeing-laughter-coach-1",
    title: "웰빙웃음코칭 지도사 1급",
    englishTitle: "Certified Wellbeing Laughter & Health Coaching Instructor Lv.1",
    category: "건강·웃음·놀이",
    subCategoryTag: "웃음코칭",
    ministryBadge: "정서힐링·소통 전문 등록자격",
    ageRecommend: "40~50대 추천",
    difficulty: "입문·실무",
    duration: "4주 (총 20강)",
    lectureCount: 20,
    pqiNumber: "제2026-002158호",
    pqiRegisteredDate: "2026.01.10",
    completionRate: 97.0,
    passingRate: 96.3,
    studentCount: 11240,
    rating: 4.96,
    popularRank: 5,
    badgeCode: "OB-CHEUM-2026-WLC1",
    thumbnailUrl: "/images/courses/wellbeing-laughter-coach.jpg",
    summary:
      "웃음치료와 건강체조를 접목한 참여형 웰빙 프로그램을 기획·운영하여 어르신과 직장인의 우울감 감소, 스트레스 해소, 기억력·집중력 향상 및 유쾌한 소통 리더십을 발휘하는 지도사 과정입니다.",
    coreCompetencies: [
      "복식호흡·박수건강법·표정근육 활성화 웃음코칭 기법",
      "노년기 우울감 완화 및 긍정 정서 회복 건강체조 루틴",
      "청중을 사로잡는 아이스브레이킹 및 스피치 리더십",
    ],
    recommendedFor: [
      "노인복지관, 경로당, 보건소, 기업·관공서 힐링 특강 전문 강사 활동 희망자",
    ],
    fees: {
      originalTuition: 350000,
      tuition: 0,
      exam: 0,
      issuance: 80000,
      total: 80000,
    },
    curriculum: [
      {
        week: "1주차",
        title: "웃음의 의학적 치유 효과와 웰빙코칭의 원리",
        topics: ["엔도르핀·세로토닌 분비와 면역력 증진 원리", "웃음코칭 지도사의 태도와 무대 매너"],
        duration: "3시간 00분 (5강)",
        hasFreeSample: true,
      },
      {
        week: "2주차",
        title: "건강박수·안면체조·리듬웃음 실전 레퍼토리",
        topics: ["손끝 혈자리 자극 건강박수 10종", "음악에 맞춘 시니어 활력 건강웃음 체조"],
        duration: "3시간 20분 (5강)",
      },
      {
        week: "3주차",
        title: "대상별(시니어·환우·직장인) 맞춤 힐링 소통 기법",
        topics: ["어색한 분위기를 3분 만에 녹이는 아이스브레이킹", "우울·무기력 대상자 공감 코칭"],
        duration: "3시간 10분 (5강)",
      },
      {
        week: "4주차",
        title: "60분 웰빙웃음 특강 시나리오 완성 및 검정 정리",
        topics: ["도입-전개-절정-마무리 특강 교안 설계", "자격 검정 핵심 정리"],
        duration: "3시간 00분 (5강)",
      },
    ],
    instructor: {
      name: "안하윤 수석교수",
      role: "행복소통학 박사 / 대한민국 웰빙웃음 마스터",
      affiliation: "현) 채움인지교육연구소 힐링소통 주임교수",
      photoUrl: "/images/instructors/prof-f2.jpg",
      credentials: ["전국 지자체·복지관·병원 힐링 웃음특강 1,200회 이상 출강"],
      message: "한 번의 유쾌한 웃음이 마음을 열고 건강을 깨웁니다. 현장에서 박수받는 매력적인 강사로 데뷔시켜 드립니다.",
    },
    examInfo: {
      method: "100% 온라인 시험 (객관식 25문항, 60분)",
      criteria: "강의 진도율 80% 이상 수료 후, 검정 시험 100점 만점 중 60점 이상 득점",
      retakePolicy: "불합격 시 무료 재시험 지원",
      validity: "영구 유효 (별도 갱신비 없음)",
    },
    sampleQuestions: DEFAULT_QUESTIONS,
  },
  {
    id: "cognitive-integrated-play-1",
    title: "인지통합놀이 지도사 1급",
    englishTitle: "Certified Cognitive Integrated Play Instructor Lv.1",
    category: "시니어 인지·두뇌",
    subCategoryTag: "인지놀이",
    ministryBadge: "채움인지교육연구소 특화 등록자격",
    ageRecommend: "40~50대 추천",
    difficulty: "입문·실무",
    duration: "4주 (총 20강)",
    lectureCount: 20,
    pqiNumber: "제2026-002165호",
    pqiRegisteredDate: "2026.01.12",
    completionRate: 96.4,
    passingRate: 95.8,
    studentCount: 9840,
    rating: 4.95,
    badgeCode: "OB-CHEUM-2026-CIP1",
    thumbnailUrl: "/images/courses/cognitive-integrated-play.jpg",
    summary:
      "미술·음악·보드게임·손유희·언어 놀이를 하나의 인지통합 회기로 결합하여, 어르신이 놀이처럼 즐기면서 자연스럽게 전두엽과 소근육을 자극하도록 이끄는 전문 지도사 과정입니다.",
    coreCompetencies: [
      "미술·음악·신체·언어 융합 인지통합 놀이 커리큘럼 설계",
      "소근육 발달 조형 활동 및 힐링 색채 인지 프로그램 운영",
      "집단 상호작용을 통한 사회성 회복 및 정서 지지",
    ],
    recommendedFor: [
      "주간보호센터, 요양원, 복지관, 평생학습관 인지놀이 전담 강사 및 사회복지사",
    ],
    fees: {
      originalTuition: 350000,
      tuition: 0,
      exam: 0,
      issuance: 80000,
      total: 80000,
    },
    curriculum: [
      {
        week: "1주차",
        title: "인지통합놀이의 이론적 토대와 치매예방 효과",
        topics: ["다감각 통합 자극이 뇌 기능 유지에 미치는 영향", "놀이기반 인지평가 및 관찰법"],
        duration: "3시간 00분 (5강)",
        hasFreeSample: true,
      },
      {
        week: "2주차",
        title: "교구·카드·보드게임을 활용한 두뇌 놀이 실습",
        topics: ["색깔·숫자·단어 매칭 인지 보드게임 진행", "협동 미션 놀이를 통한 사회성 증진"],
        duration: "3시간 20분 (5강)",
      },
      {
        week: "3주차",
        title: "미술·음악·회상 통합 창의 놀이 프로그램",
        topics: ["사계절 테마 조형 미술과 옛 노래 회상 결합 활동", "인지 수준별 난이도 조절 기법"],
        duration: "3시간 20분 (5강)",
      },
      {
        week: "4주차",
        title: "월간·연간 인지통합놀이 계획안 작성 및 검정 정리",
        topics: ["기관 제출용 표준 수업 계획안 예시", "기출 유형 총정리"],
        duration: "3시간 00분 (5강)",
      },
    ],
    instructor: {
      name: "이유리 지도교수",
      role: "교육심리학 박사 / 인지놀이 교구 연구위원",
      affiliation: "현) 채움인지교육연구소 수석연구원",
      photoUrl: "/images/instructors/prof-f4.jpg",
      credentials: ["인지통합놀이 매뉴얼 및 시니어 교구 30여 종 공동 개발"],
      message: "어르신들이 다음 수업 날을 손꼽아 기다리게 만드는 즐거운 인지통합놀이 노하우를 전수합니다.",
    },
    examInfo: {
      method: "100% 온라인 시험 (객관식 25문항, 60분)",
      criteria: "강의 진도율 80% 이상 수료 후, 검정 시험 100점 만점 중 60점 이상 득점",
      retakePolicy: "불합격 시 무료 재시험 지원",
      validity: "영구 유효 (별도 갱신비 없음)",
    },
    sampleQuestions: DEFAULT_QUESTIONS,
  },
  {
    id: "silver-recreation-instructor-1",
    title: "실버 레크리에이션 강사 1급",
    englishTitle: "Certified Silver Recreation & Group Activity Instructor Lv.1",
    category: "건강·웃음·놀이",
    subCategoryTag: "레크리에이션",
    ministryBadge: "여가·문화 전문 등록자격",
    ageRecommend: "전 연령 추천",
    difficulty: "입문·실무",
    duration: "4주 (총 20강)",
    lectureCount: 20,
    pqiNumber: "제2026-002174호",
    pqiRegisteredDate: "2026.01.14",
    completionRate: 96.8,
    passingRate: 96.1,
    studentCount: 10320,
    rating: 4.94,
    badgeCode: "OB-CHEUM-2026-SRI1",
    thumbnailUrl: "/images/courses/silver-recreation.jpg",
    summary:
      "경로당, 노인복지관, 요양시설, 지역축제 등에서 어르신들의 신체 활력과 공동체 화합을 이끌어내는 실버 레크리에이션, 율동 체조, 팀 게임 및 행사 진행 기술을 마스터하는 과정입니다.",
    coreCompetencies: [
      "좌식·입식 안전 실버 레크리에이션 게임 50선 진행 기법",
      "트로트·민요·가요를 활용한 리듬 율동 및 건강박수 지도",
      "마이크 사용법, 음향 조절 및 현장 돌발 상황 대처 리더십",
    ],
    recommendedFor: [
      "복지관·경로당·주야간보호센터 프로그램 강사, 사회복지사, 행사 진행자 희망자",
    ],
    fees: {
      originalTuition: 350000,
      tuition: 0,
      exam: 0,
      issuance: 80000,
      total: 80000,
    },
    curriculum: [
      {
        week: "1주차",
        title: "실버 레크리에이션의 이해와 강사 기본 스피치",
        topics: ["고령자 여가 활동의 중요성과 안전 원칙", "호흡·발성 및 시선을 끄는 오프닝 멘트"],
        duration: "3시간 00분 (5강)",
        hasFreeSample: true,
      },
      {
        week: "2주차",
        title: "소도구(스카프·풍선·공·컵) 활용 실버 게임 실무",
        topics: ["앉아서 즐기는 협동 릴레이 및 균형 게임", "소근육·순발력 향상 컵타·스카프 활동"],
        duration: "3시간 20분 (5강)",
      },
      {
        week: "3주차",
        title: "음악·노래와 함께하는 신나는 실버 율동 체조",
        topics: ["어르신 애창곡 맞춤 손유희·상체 체조 안무", "노래교실과 레크리에이션 융합 진행"],
        duration: "3시간 20분 (5강)",
      },
      {
        week: "4주차",
        title: "명절·어버이날 등 절기별 행사 기획 및 검정 정리",
        topics: ["복지관 특별행사 MC 진행 대본 구성", "자격 검정 총정리"],
        duration: "3시간 00분 (5강)",
      },
    ],
    instructor: {
      name: "한동진 전임교수",
      role: "여가레크리에이션학 석사 / 베테랑 이벤트 디렉터",
      affiliation: "현) 한국실버레크리에이션협회 수석강사",
      photoUrl: "/images/instructors/prof-m1.jpg",
      credentials: ["지자체 경로당 순회 프로그램 및 복지관 행사 2,000회 이상 진행"],
      message: "초보자도 단숨에 무대를 장악하고 어르신들의 박수를 끌어내는 검증된 실전 레퍼토리를 드립니다.",
    },
    examInfo: {
      method: "100% 온라인 시험 (객관식 25문항, 60분)",
      criteria: "강의 진도율 80% 이상 수료 후, 검정 시험 100점 만점 중 60점 이상 득점",
      retakePolicy: "불합격 시 무료 재시험 지원",
      validity: "영구 유효 (별도 갱신비 없음)",
    },
    sampleQuestions: DEFAULT_QUESTIONS,
  },
  {
    id: "elderly-cognitive-activity-1",
    title: "노인인지활동(놀이인지활동) 지도사 1급",
    englishTitle: "Certified Elderly Cognitive Activity Specialist Lv.1",
    category: "시니어 인지·두뇌",
    subCategoryTag: "노인인지활동",
    ministryBadge: "장기요양·치매예방 실무 등록자격",
    ageRecommend: "40~50대 추천",
    difficulty: "입문·실무",
    duration: "4주 (총 20강)",
    lectureCount: 20,
    pqiNumber: "제2026-002182호",
    pqiRegisteredDate: "2026.01.15",
    completionRate: 96.5,
    passingRate: 95.7,
    studentCount: 9120,
    rating: 4.95,
    badgeCode: "OB-CHEUM-2026-ECA1",
    thumbnailUrl: "/images/courses/elderly-cognitive-activity.jpg",
    summary:
      "장기요양기관(주간보호센터·요양원) 및 치매안심센터의 평가 기준에 맞춘 체계적인 노인 인지활동 프로그램 기획, 개인별 인지 활동 기록지 작성 및 맞춤형 인지 자극 활동을 지도하는 과정입니다.",
    coreCompetencies: [
      "장기요양기관 인지지원등급·치매전담실 표준 프로그램 운영",
      "지남력(시간·장소·사람) 강화 및 일상생활동작(ADL) 연계 활동",
      "개인별 인지활동 관찰일지 및 효과성 평가서 작성",
    ],
    recommendedFor: [
      "요양원, 주간보호센터 프로그램 관리자, 사회복지사, 요양보호사 및 인지활동 강사",
    ],
    fees: {
      originalTuition: 350000,
      tuition: 0,
      exam: 0,
      issuance: 80000,
      total: 80000,
    },
    curriculum: [
      {
        week: "1주차",
        title: "장기요양 제도와 노인인지활동 프로그램 기준",
        topics: ["인지지원등급 어르신의 특성 이해", "시설 평가 기준에 부합하는 인지 프로그램 구성"],
        duration: "3시간 00분 (5강)",
        hasFreeSample: true,
      },
      {
        week: "2주차",
        title: "지남력·계산력·언어유창성 강화 실무 활동",
        topics: ["달력·계절·장소 지남력 훈련 활동", "장보기 계산·속담 잇기·낱말 퍼즐 지도"],
        duration: "3시간 20분 (5강)",
      },
      {
        week: "3주차",
        title: "감각 자극(원예·공예·음악) 연계 노인인지활동",
        topics: ["계절 꽃꽂이·압화·종이접기 소근육 인지 자극", "치매 행동심리증상(BPSD) 완화 활동"],
        duration: "3시간 20분 (5강)",
      },
      {
        week: "4주차",
        title: "인지활동 일지·평가서 작성 및 검정 총정리",
        topics: ["기관 실무 표준 서식 작성법", "기출 핵심 요약"],
        duration: "3시간 00분 (5강)",
      },
    ],
    instructor: {
      name: "이서연 전임교수",
      role: "노인복지학 박사 / 장기요양 프로그램 자문위원",
      affiliation: "현) 채움인지교육연구소 전임교수",
      photoUrl: "/images/instructors/prof-f1.jpg",
      credentials: ["장기요양기관 인지프로그램 컨설팅 200여 곳 수행"],
      message: "요양시설과 주간보호센터에서 가장 필요로 하는 실무 중심 노인인지활동 운영법을 완벽히 정리해 드립니다.",
    },
    examInfo: {
      method: "100% 온라인 시험 (객관식 25문항, 60분)",
      criteria: "강의 진도율 80% 이상 수료 후, 검정 시험 100점 만점 중 60점 이상 득점",
      retakePolicy: "불합격 시 무료 재시험 지원",
      validity: "영구 유효 (별도 갱신비 없음)",
    },
    sampleQuestions: DEFAULT_QUESTIONS,
  },
  {
    id: "korean-traditional-play-1",
    title: "한국전래놀이(치매예방) 지도사 1급",
    englishTitle: "Certified Korean Traditional Play & Dementia Prevention Instructor Lv.1",
    category: "건강·웃음·놀이",
    subCategoryTag: "전래놀이",
    ministryBadge: "전통문화·인지융합 등록자격",
    ageRecommend: "60대+ 추천",
    difficulty: "입문·실무",
    duration: "4주 (총 20강)",
    lectureCount: 20,
    pqiNumber: "제2026-002190호",
    pqiRegisteredDate: "2026.01.16",
    completionRate: 97.1,
    passingRate: 96.4,
    studentCount: 7850,
    rating: 4.96,
    badgeCode: "OB-CHEUM-2026-KTP1",
    thumbnailUrl: "/images/courses/korean-traditional-play.jpg",
    summary:
      "어르신들이 어린 시절부터 친숙하게 즐겼던 윷놀이, 비석치기, 투호, 고누놀이, 실뜨기, 딱지치기 등 한국 전래놀이를 치매예방 인지자극과 1·3세대 통합 교육 프로그램으로 재탄생시켜 지도하는 과정입니다.",
    coreCompetencies: [
      "윷놀이·고누·투호·실뜨기 등 전래놀이 기반 장기기억 회상 자극",
      "어르신 신체 안전을 고려한 실내 개량형 전래놀이 운영",
      "조부모-손자녀·초등학교 1·3세대 공감 전래놀이 출강 지도",
    ],
    recommendedFor: [
      "노인복지관, 경로당, 초등학교 늘봄학교, 문화원 전래놀이 강사 활동 희망자",
    ],
    fees: {
      originalTuition: 350000,
      tuition: 0,
      exam: 0,
      issuance: 80000,
      total: 80000,
    },
    curriculum: [
      {
        week: "1주차",
        title: "한국 전래놀이의 문화적 가치와 뇌 회상 자극 효과",
        topics: ["전래놀이가 시니어 장기기억과 정서에 미치는 긍정적 영향", "절기별 전통놀이 분류"],
        duration: "3시간 00분 (5강)",
        hasFreeSample: true,
      },
      {
        week: "2주차",
        title: "두뇌 전략 전래놀이 (고누·윷놀이·승경도) 치매예방 적용",
        topics: ["호박고누·우물고누를 활용한 전두엽 전략 사고 훈련", "인지 미션 결합형 대형 윷놀이"],
        duration: "3시간 20분 (5강)",
      },
      {
        week: "3주차",
        title: "소근육·신체 협응 전래놀이 (실뜨기·투호·공기·비석치기)",
        topics: ["안전한 실내 매트 투호·비석치기 변형 규칙", "양손 협응 실뜨기와 손가락 체조"],
        duration: "3시간 20분 (5강)",
      },
      {
        week: "4주차",
        title: "1·3세대 통합 축제 기획 및 자격 검정 총정리",
        topics: ["초등학교·복지관 연계 전래놀이 수업안 작성", "기출 총정리"],
        duration: "3시간 00분 (5강)",
      },
    ],
    instructor: {
      name: "정양형 전임교수",
      role: "전통문화교육학 석사 / 전래놀이 명인",
      affiliation: "현) 한국전래놀이인지교육연구소 소장",
      photoUrl: "/images/instructors/prof-m2.jpg",
      credentials: ["전국 교육청·복지관 전래놀이 지도자 양성 15년 경력"],
      message: "어르신의 추억 속에 살아있는 정겨운 전래놀이로 세대를 잇고 치매를 예방하는 보람된 강사가 되어보세요.",
    },
    examInfo: {
      method: "100% 온라인 시험 (객관식 25문항, 60분)",
      criteria: "강의 진도율 80% 이상 수료 후, 검정 시험 100점 만점 중 60점 이상 득점",
      retakePolicy: "불합격 시 무료 재시험 지원",
      validity: "영구 유효 (별도 갱신비 없음)",
    },
    sampleQuestions: DEFAULT_QUESTIONS,
  },
  {
    id: "senior-drone-edu-1",
    title: "시니어 드론교육(융합드론 인지) 지도사 1급",
    englishTitle: "Certified Senior Drone Cognitive Convergence Instructor Lv.1",
    category: "드론·AI·디지털",
    subCategoryTag: "시니어드론",
    ministryBadge: "4차산업·시니어 융합 등록자격",
    ageRecommend: "40~50대 추천",
    difficulty: "중급·실무",
    duration: "4주 (총 20강)",
    lectureCount: 20,
    pqiNumber: "제2026-002205호",
    pqiRegisteredDate: "2026.01.18",
    completionRate: 95.8,
    passingRate: 95.1,
    studentCount: 8640,
    rating: 4.96,
    popularRank: 6,
    badgeCode: "OB-CHEUM-2026-SDE1",
    thumbnailUrl: "/images/courses/senior-drone-edu.jpg",
    summary:
      "실내 안전 교육용 미니 드론 조작과 숫자·색상·단어 인지 카드를 결합하여, 어르신들의 시공간 인지능력·손눈 협응력·집중력을 폭발적으로 높여주는 채움인지교육연구소 특화 4차 산업 시니어 융합 교육 과정입니다.",
    coreCompetencies: [
      "실내 안전 가드 미니 드론 이착륙·호버링·방향 제어 지도",
      "숫자·색상·속담 인지 착륙패드 미션(드론 인지게임) 설계",
      "시니어 드론 축구·장애물 통과 대회 운영 및 항공 안전 수칙",
    ],
    recommendedFor: [
      "차별화된 고단가 미래형 시니어 프로그램으로 복지관·실버타운에 출강하려는 강사",
      "드론과 치매예방 인지교육을 결합한 신직업에 도전하려는 분",
    ],
    fees: {
      originalTuition: 350000,
      tuition: 0,
      exam: 0,
      issuance: 80000,
      total: 80000,
    },
    curriculum: [
      {
        week: "1주차",
        title: "시니어 융합드론 인지교육의 비전과 안전 수칙",
        topics: ["왜 시니어에게 드론 인지교육이 혁신적인가?", "실내 교육용 미니 드론 구조와 배터리·안전 관리"],
        duration: "3시간 00분 (5강)",
        hasFreeSample: true,
      },
      {
        week: "2주차",
        title: "초보자도 10분 만에 익히는 시니어 눈높이 드론 조종법",
        topics: ["이륙·호버링·전후좌우 이동·안전 착륙 단계별 교수법", "조종기 양손 협응이 뇌 전두엽에 미치는 자극"],
        duration: "3시간 30분 (5강)",
      },
      {
        week: "3주차",
        title: "인지 카드·착륙 미션 결합형 시니어 드론 게임 실무",
        topics: ["색상·숫자·단어 착륙 패드 기억력 미션 설계", "팀별 드론 릴레이 및 실내 미니 드론 장애물 경기"],
        duration: "3시간 30분 (5강)",
      },
      {
        week: "4주차",
        title: "복지관·치매안심센터 시니어 드론 특강 제안서 및 검정 정리",
        topics: ["지자체 혁신 교육사업 제안서 작성법", "기출 유형 총정리"],
        duration: "3시간 00분 (5강)",
      },
    ],
    instructor: {
      name: "김종환 수석교수",
      role: "공학박사 / 시니어 융합드론 교육개발 총괄",
      affiliation: "현) 채움인지교육연구소 에듀테크 센터장",
      photoUrl: "/images/instructors/prof-m3.jpg",
      credentials: ["국가자격 초경량비행장치 지도조종자", "지자체 시니어 드론 인지교육 시범사업 총괄"],
      message: "어르신들이 가장 신기해하고 열광하는 미래형 시니어 드론 인지교육의 선구자가 되어보세요!",
    },
    examInfo: {
      method: "100% 온라인 시험 (객관식 25문항, 60분)",
      criteria: "강의 진도율 80% 이상 수료 후, 검정 시험 100점 만점 중 60점 이상 득점",
      retakePolicy: "불합격 시 무료 재시험 지원",
      validity: "영구 유효 (별도 갱신비 없음)",
    },
    sampleQuestions: DEFAULT_QUESTIONS,
  },
  {
    id: "smartphone-ai-class",
    title: "스마트폰·AI활용지도사 1급",
    englishTitle: "Certified Smartphone & Generative AI Utilization Instructor Lv.1",
    category: "드론·AI·디지털",
    subCategoryTag: "스마트폰·AI",
    ministryBadge: "디지털 리터러시 정식 등록자격",
    ageRecommend: "60대+ 추천",
    difficulty: "입문·실무",
    duration: "4주 (총 16강)",
    lectureCount: 16,
    pqiNumber: "제2026-002218호",
    pqiRegisteredDate: "2026.01.20",
    completionRate: 97.5,
    passingRate: 96.9,
    studentCount: 13450,
    rating: 4.98,
    popularRank: 7,
    badgeCode: "OB-CHEUM-2026-SAI1",
    thumbnailUrl: "/images/courses/smartphone-ai-class.jpg",
    summary:
      "스마트폰 기본 활용과 키오스크·모바일 뱅킹을 넘어, 스마트폰으로 챗GPT·제미나이 등 생성형 AI를 말로 물어보고 일상·강의안·건강관리·여행계획에 손쉽게 활용하는 시니어·강사 필수 디지털 과정입니다.",
    coreCompetencies: [
      "스마트폰 음성 인식으로 AI 비서(ChatGPT·Gemini) 자유자재 활용",
      "사진 정리, 문자·카톡 활용, 보이스피싱·스미싱 예방 보안 수칙",
      "강사 활동용 수업 교안·인사말·안내문 AI로 3분 만에 작성하기",
    ],
    recommendedFor: [
      "스마트폰과 AI를 쉽고 재미있게 배워 일상을 업그레이드하고 싶은 5070 시니어",
      "복지관·평생학습관 디지털 배움터 스마트폰·AI 강사로 활동하려는 분",
    ],
    fees: {
      originalTuition: 300000,
      tuition: 0,
      exam: 0,
      issuance: 80000,
      total: 80000,
    },
    curriculum: [
      {
        week: "1주차",
        title: "내 손안의 AI 비서 시작하기 (설치부터 음성 대화까지)",
        topics: ["스마트폰 화면 글자 키우기 및 필수 편의 설정", "타이핑 없이 목소리로 AI에게 질문하고 답변 듣기"],
        duration: "2시간 40분 (4강)",
        hasFreeSample: true,
      },
      {
        week: "2주차",
        title: "일상을 편하게 만드는 스마트폰 + AI 실전 활용 10선",
        topics: ["건강 식단·약 봉투 사진 찍어 AI에게 설명 듣기", "해외·국내 여행 일정표 및 길찾기·번역 자동화"],
        duration: "3시간 00분 (4강)",
      },
      {
        week: "3주차",
        title: "업무·강의·모임 총무를 위한 AI 문서·안내문 작성",
        topics: ["동호회 공지사항, 감사 인사말, 수업 계획안 자동 작성", "스마트폰 보안 및 보이스피싱·AI 사기 예방법"],
        duration: "3시간 00분 (4강)",
      },
      {
        week: "4주차",
        title: "나만의 스마트폰 AI 활용 포트폴리오 및 수료 정리",
        topics: ["디지털 강사 출강 팁 및 핵심 정리"],
        duration: "2시간 40분 (4강)",
      },
    ],
    instructor: {
      name: "전승윤 수석교수",
      role: "디지털 리터러시 수석강사 / AI 교육 전문가",
      affiliation: "현) 채움인지교육연구소 AI디지털 교육팀장",
      photoUrl: "/images/instructors/prof-m1.jpg",
      credentials: ["지자체 디지털 배움터 및 시니어 스마트폰·AI 특강 500회 이상 진행"],
      message: "어려운 IT 용어 없이 누구나 스마트폰 하나로 똑똑한 AI 비서를 부릴 수 있게 천천히, 쉽게 알려드립니다.",
    },
    examInfo: {
      method: "100% 온라인 시험 (객관식 20문항, 50분)",
      criteria: "강의 진도율 80% 이상 수료 후, 검정 시험 100점 만점 중 60점 이상 득점",
      retakePolicy: "불합격 시 무료 재시험 지원",
      validity: "영구 유효 (별도 갱신비 없음)",
    },
    sampleQuestions: DEFAULT_QUESTIONS,
  },
  {
    id: "ai-image-video-class",
    title: "AI영상·이미지제작사 1급",
    englishTitle: "Certified AI Image & Video Media Production Specialist Lv.1",
    category: "드론·AI·디지털",
    subCategoryTag: "AI영상·이미지",
    ministryBadge: "생성형 AI 미디어 정식 등록자격",
    ageRecommend: "20~30대 추천",
    difficulty: "입문·실무",
    duration: "4주 (총 16강)",
    lectureCount: 16,
    pqiNumber: "제2026-002229호",
    pqiRegisteredDate: "2026.01.22",
    completionRate: 96.2,
    passingRate: 95.5,
    studentCount: 10940,
    rating: 4.97,
    popularRank: 8,
    badgeCode: "OB-CHEUM-2026-AIV1",
    thumbnailUrl: "/images/courses/ai-image-video-class.jpg",
    summary:
      "그림을 못 그려도, 영상 편집을 몰라도 생성형 AI 도구를 활용해 고품격 일러스트·포스터·수업 교구 이미지부터 내레이션과 배경음악이 들어간 유튜브·쇼츠 홍보 영상까지 직접 제작하는 실전 과정입니다.",
    coreCompetencies: [
      "프롬프트로 고화질 포스터·카드뉴스·교육용 일러스트 생성",
      "정지 사진을 살아 움직이는 AI 동영상·쇼츠(Shorts)로 변환",
      "AI 성우 내레이션·배경음악(BGM)·자동 자막 결합 영상 완성",
    ],
    recommendedFor: [
      "유튜브·인스타 릴스·블로그 콘텐츠와 강의 홍보 영상을 직접 제작하려는 강사·창업자·시니어",
    ],
    fees: {
      originalTuition: 300000,
      tuition: 0,
      exam: 0,
      issuance: 80000,
      total: 80000,
    },
    curriculum: [
      {
        week: "1주차",
        title: "생성형 AI 이미지 제작 기초와 마법의 프롬프트 공식",
        topics: ["주제·화풍·조명·구도 4단계 이미지 프롬프트 공식", "강의안·컬러링북·포스터용 고화질 이미지 생성"],
        duration: "3시간 00분 (4강)",
        hasFreeSample: true,
      },
      {
        week: "2주차",
        title: "일관된 캐릭터 제작과 상업적 활용·저작권 가이드",
        topics: ["동화책·카드뉴스용 캐릭터 일관성 유지 기법", "AI 생성물 저작권 및 안전한 상업 활용 원칙"],
        duration: "3시간 00분 (4강)",
      },
      {
        week: "3주차",
        title: "이미지를 영상으로! AI 동영상 생성 및 음성·음악 입히기",
        topics: ["텍스트·이미지 기반 AI 영상 클립 생성 실습", "AI 내레이션 음성 합성 및 저작권 프리 AI 작곡"],
        duration: "3시간 20분 (4강)",
      },
      {
        week: "4주차",
        title: "나만의 1분 유튜브 쇼츠·홍보영상 완성 및 업로드",
        topics: ["자동 자막·편집 마무리 및 채널 게시 실습"],
        duration: "2시간 50분 (4강)",
      },
    ],
    instructor: {
      name: "김종환 수석교수",
      role: "공학박사 / 생성형 AI 미디어 크리에이터",
      affiliation: "현) 채움인지교육연구소 에듀테크 센터장",
      photoUrl: "/images/instructors/prof-m3.jpg",
      credentials: ["AI 영상·이미지 실무 워크숍 200회 이상 진행"],
      message: "상상하던 그림과 영상을 클릭 몇 번으로 현실로 만드는 마법 같은 AI 창작 기술을 손에 쥐어 드립니다.",
    },
    examInfo: {
      method: "100% 온라인 시험 및 실습 점검",
      criteria: "강의 진도율 80% 이상 수료 후, 검정 시험 60점 이상 득점",
      retakePolicy: "불합격 시 무료 재시험 지원",
      validity: "영구 유효 (별도 갱신비 없음)",
    },
    sampleQuestions: DEFAULT_QUESTIONS,
  },
  {
    id: "ebook-writing-class",
    title: "전자책출판지도사 1급",
    englishTitle: "Certified E-Book Authoring & Digital Publishing Instructor Lv.1",
    category: "숲체험·전자책 특강",
    subCategoryTag: "전자책출판",
    ministryBadge: "1인출판·지식창업 정식 등록자격",
    ageRecommend: "전 연령 추천",
    difficulty: "입문·실무",
    duration: "4주 (총 16강)",
    lectureCount: 16,
    pqiNumber: "제2026-002240호",
    pqiRegisteredDate: "2026.01.24",
    completionRate: 95.9,
    passingRate: 95.4,
    studentCount: 8420,
    rating: 4.96,
    popularRank: 9,
    badgeCode: "OB-CHEUM-2026-EBW1",
    thumbnailUrl: "/images/courses/ebook-writing-class.jpg",
    summary:
      "내 인생 이야기(시니어 자서전)나 내가 가진 전문 노하우·강의 교안을 기획부터 목차 구성, AI 보조 집필, 표지 디자인, ISBN 발급 및 교보문고·예스24·크몽 전자책 정식 출간까지 4주 만에 완성하는 특강입니다.",
    coreCompetencies: [
      "팔리는 전자책 주제 선정 및 독자 몰입 목차 기획법",
      "글쓰기 막힘을 해결하는 AI 인터뷰·초고 작성 워크플로우",
      "무료 디자인 툴로 표지·내지 편집 및 대형 서점 전자책 정식 등록",
    ],
    recommendedFor: [
      "강사 브랜딩을 위해 내 이름의 저서를 출간하고 싶은 전문 강사",
      "평생의 지혜와 추억을 자서전·전자책으로 남기고 싶은 분",
    ],
    fees: {
      originalTuition: 300000,
      tuition: 0,
      exam: 0,
      issuance: 80000,
      total: 80000,
    },
    curriculum: [
      {
        week: "1주차",
        title: "누구나 작가가 되는 전자책 기획과 목차 설계",
        topics: ["나만의 경험과 전문 지식을 책 주제로 뽑아내는 법", "독자가 끝까지 읽는 4단계 목차 구조화"],
        duration: "2시간 40분 (4강)",
        hasFreeSample: true,
      },
      {
        week: "2주차",
        title: "술술 써지는 원고 집필법과 AI 글쓰기 코칭 활용",
        topics: ["말로 녹음해서 원고로 바꾸는 시니어 맞춤 집필법", "AI와 함께 문장 다듬기 및 퇴고 체크리스트"],
        duration: "3시간 00분 (4강)",
      },
      {
        week: "3주차",
        title: "프로급 전자책 표지 디자인과 PDF·EPUB 내지 편집",
        topics: ["미리캔버스·캔바로 30분 만에 서점용 표지 만들기", "가독성 높은 내지 레이아웃 및 전자책 파일 변환"],
        duration: "3시간 00분 (4강)",
      },
      {
        week: "4주차",
        title: "교보문고·예스24·리디·크몽 정식 유통 및 저자 홍보",
        topics: ["유페이퍼·부크크를 통한 무료 ISBN 발급 및 서점 등록", "출간 후 강의·브랜딩 수익화 전략"],
        duration: "2시간 40분 (4강)",
      },
    ],
    instructor: {
      name: "오지은 지도교수",
      role: "베스트셀러 저자 / 1인 출판·전자책 코치",
      affiliation: "현) 채움북스 출판교육 디렉터",
      photoUrl: "/images/instructors/prof-f3.jpg",
      credentials: ["전자책·종이책 저서 12권 출간", "예비 저자 600명 이상 실제 서점 출간 배출"],
      message: "누구의 인생에도 한 권의 책이 담겨 있습니다. 4주 뒤 서점에 걸린 당신의 첫 책을 만나보세요.",
    },
    examInfo: {
      method: "100% 온라인 수료 평가",
      criteria: "강의 진도율 80% 이상 수료 후, 검정 평가 60점 이상 득점",
      retakePolicy: "불합격 시 무료 재시험 지원",
      validity: "영구 유효 (별도 갱신비 없음)",
    },
    sampleQuestions: DEFAULT_QUESTIONS,
  },
  {
    id: "forest-healing-class",
    title: "숲체험생태지도사 1급",
    englishTitle: "Certified Forest Experience & Ecological Healing Instructor Lv.1",
    category: "숲체험·전자책 특강",
    subCategoryTag: "숲체험·생태",
    ministryBadge: "산림치유·자연인지 정식 등록자격",
    ageRecommend: "60대+ 추천",
    difficulty: "입문·실무",
    duration: "3주 (총 12강)",
    lectureCount: 12,
    pqiNumber: "제2026-002255호",
    pqiRegisteredDate: "2026.01.25",
    completionRate: 98.1,
    passingRate: 97.5,
    studentCount: 7290,
    rating: 4.98,
    popularRank: 10,
    badgeCode: "OB-CHEUM-2026-FHC1",
    thumbnailUrl: "/images/courses/forest-healing-class.jpg",
    summary:
      "피톤치드와 숲의 오감 자극(시각·청각·후각·촉각)을 활용해 스트레스 호르몬을 낮추고, 나뭇잎·솔방울·열매 등 자연물을 활용한 생태 인지놀이·숲길 명상 프로그램을 기획·진행하는 힐링 특강 과정입니다.",
    coreCompetencies: [
      "계절별 숲의 치유 인자(피톤치드·음이온·햇빛) 이해와 오감 숲 명상",
      "자연물(솔방울·도토리·나뭇잎)을 활용한 치매예방 생태 공예·놀이",
      "시니어·가족 대상 안전 숲길 산책 및 숲 체험 프로그램 기획",
    ],
    recommendedFor: [
      "자연 속에서 치유와 힐링을 경험하고 숲 체험·생태 인지 강사로 활동하고 싶은 분",
      "시니어 건강걷기·전래놀이와 숲 체험을 결합해 차별화된 야외 수업을 만들려는 강사",
    ],
    fees: {
      originalTuition: 280000,
      tuition: 0,
      exam: 0,
      issuance: 80000,
      total: 80000,
    },
    curriculum: [
      {
        week: "1주차",
        title: "숲이 주는 치유의 과학 (피톤치드·면역·정서 안정)",
        topics: ["산림치유가 우울감·불면증·인지기능에 미치는 의학적 효과", "도심 공원과 숲길에서 만나는 주요 수목 이야기"],
        duration: "2시간 40분 (4강)",
        hasFreeSample: true,
      },
      {
        week: "2주차",
        title: "오감으로 만나는 숲 체험과 자연물 인지 놀이 실습",
        topics: ["나무 안아보기·숲 소리 명상·맨발 걷기 힐링 루틴", "나뭇잎 탁본·솔방울 던지기 등 자연물 치매예방 놀이"],
        duration: "3시간 00분 (4강)",
      },
      {
        week: "3주차",
        title: "계절별 숲 체험 프로그램 기획 및 안전 관리 매뉴얼",
        topics: ["봄·여름·가을·겨울 4계절 숲 체험 시나리오", "야외 숲 활동 안전 수칙 및 수료 평가"],
        duration: "2시간 40분 (4강)",
      },
    ],
    instructor: {
      name: "권기진 수석교수",
      role: "산림치유학 박사 / 숲해설·생태치유 전문가",
      affiliation: "현) 채움인지교육연구소 산림치유 자문교수",
      photoUrl: "/images/instructors/prof-m2.jpg",
      credentials: ["서울대학교 산림과학부 박사", "국립산림치유원 및 지자체 숲체험 프로그램 자문"],
      message: "숲은 가장 크고 따뜻한 교실입니다. 자연의 생명력으로 몸과 마음을 채우는 숲 체험 프로그램을 함께 만들어 갑니다.",
    },
    examInfo: {
      method: "100% 온라인 수료 평가",
      criteria: "강의 진도율 80% 이상 수료 후, 검정 평가 60점 이상 득점",
      retakePolicy: "불합격 시 무료 재시험 지원",
      validity: "영구 유효 (별도 갱신비 없음)",
    },
    sampleQuestions: DEFAULT_QUESTIONS,
  },
];

export const SUCCESS_STORIES: SuccessStory[] = [
  {
    id: "story-1",
    name: "박은정 수료생",
    ageGroup: "50대 초반 · 노인복지관 전임강사",
    beforeRole: "경력단절 주부",
    afterRole: "노인복지관·치매안심센터 시니어 두뇌훈련 전임강사",
    companyTag: "지자체 복지관 4곳 출강 계약",
    certificateId: "senior-brain-training-1",
    certificateTitle: "시니어 두뇌훈련 지도사 1급",
    pqiNumber: "제2026-002101호",
    photoUrl: "/images/stories/story-1.jpg",
    highlightBadge: "채움 교보재 커리큘럼 그대로 복지관 강사 채용 합격",
    quote:
      "채움자격개발원에서 시니어 두뇌훈련 지도사 1급과 인지통합놀이 지도사를 함께 취득했습니다. 현장에서 바로 쓰는 워크북과 12회기 수업안 덕분에 수료 2주 만에 복지관 출강을 시작했어요!",
    studyPeriod: "4주 완강 · 96점 합격",
    rating: 5.0,
    date: "2026.12.05",
  },
  {
    id: "story-2",
    name: "김철수 수료생",
    ageGroup: "60대 초반 · 퇴직 후 제2커리어",
    beforeRole: "공기업 정년퇴직",
    afterRole: "보건소 건강걷기 리더 & 시니어 드론인지 강사",
    companyTag: "지자체 시니어 혁신강사 위촉",
    certificateId: "senior-healthy-walking-1",
    certificateTitle: "시니어 건강걷기 지도사 1급",
    pqiNumber: "제2026-002115호",
    photoUrl: "/images/stories/story-2.jpg",
    highlightBadge: "건강걷기 + 시니어 드론교육 복수 취득으로 차별화",
    quote:
      "퇴직 후 건강도 지키고 보람 있는 일을 찾다 시니어 건강걷기와 드론인지 지도사를 취득했습니다. 특히 드론 인지교육은 복지관 담당자분들이 먼저 연락이 올 정도로 반응이 뜨겁습니다.",
    studyPeriod: "3주 수료 · 즉시 출강",
    rating: 5.0,
    date: "2026.12.01",
  },
  {
    id: "story-3",
    name: "이미경 수료생",
    ageGroup: "40대 후반 · 돌봄 전문가 전환",
    beforeRole: "일반 서비스직 근무",
    afterRole: "서울시 병원안심동행·일상돌봄 전담 매니저",
    companyTag: "지자체 통합돌봄 사업단 합격",
    certificateId: "hospital-escort-manager-1",
    certificateTitle: "병원동행매니저 1급",
    pqiNumber: "제2026-002130호",
    photoUrl: "/images/stories/story-3.jpg",
    highlightBadge: "병원동행매니저 1급 + 일상돌봄매니저 1급 동시 취득",
    quote:
      "병원동행매니저 1급과 일상돌봄매니저 1급을 모바일 웹앱으로 출퇴근길에 수강했습니다. 정식 등록번호가 적힌 상장형 자격증과 카드를 면접 때 보여드렸더니 바로 합격 연락을 받았어요.",
    studyPeriod: "4주 취득 · 94점 합격",
    rating: 5.0,
    date: "2026.11.28",
  },
  {
    id: "story-4",
    name: "정수빈 수료생",
    ageGroup: "50대 중반 · 시니어 디지털 강사",
    beforeRole: "방과후 지도강사",
    afterRole: "평생학습관 스마트폰·AI 활용 & 전자책 출간 강사",
    companyTag: "내 이름의 첫 전자책 서점 출간",
    certificateId: "ebook-writing-class",
    certificateTitle: "전자책출판지도사 1급",
    pqiNumber: "제2026-002240호",
    photoUrl: "/images/stories/story-4.jpg",
    highlightBadge: "4주 만에 교보문고 전자책 정식 출간 + AI 특강 강사 데뷔",
    quote:
      "스마트폰·AI활용지도사 1급, AI영상·이미지제작사 1급, 전자책출판지도사 1급을 연달아 취득하면서 제 이름으로 된 전자책을 서점에 정식 출간했습니다!",
    studyPeriod: "4주 완강 · 전자책 출간",
    rating: 5.0,
    date: "2026.11.20",
  },
  {
    id: "story-5",
    name: "최영희 수료생",
    ageGroup: "50대 후반 · 웃음·전래놀이 강사",
    beforeRole: "사회복지 자원봉사자",
    afterRole: "주간보호센터·경로당 웰빙웃음 & 전래놀이 전문강사",
    companyTag: "월 16회 이상 정기 출강 달성",
    certificateId: "wellbeing-laughter-coach-1",
    certificateTitle: "웰빙웃음코칭 지도사 1급",
    pqiNumber: "제2026-002158호",
    photoUrl: "/images/stories/story-5.jpg",
    highlightBadge: "웃음코칭 + 한국전래놀이 결합 인기 강사 등극",
    quote:
      "어르신들 앞에서 떨리던 마음이 채움자격개발원의 웰빙웃음코칭과 전래놀이 레퍼토리 덕분에 완전히 사라졌습니다. 수업 끝날 때마다 어르신들이 손을 잡아주실 때 가장 행복합니다.",
    studyPeriod: "3주 완강 · 98점 합격",
    rating: 5.0,
    date: "2026.11.15",
  },
  {
    id: "story-6",
    name: "강민호 수료생",
    ageGroup: "30대 후반 · 숲체험·AI 크리에이터",
    beforeRole: "직장인 (마케팅 기획)",
    afterRole: "산림치유 숲체험 강사 & AI 영상 콘텐츠 크리에이터",
    companyTag: "주말 숲체험·유튜브 수익화 성공",
    certificateId: "forest-healing-class",
    certificateTitle: "숲체험생태지도사 1급",
    pqiNumber: "제2026-002255호",
    photoUrl: "/images/stories/story-6.jpg",
    highlightBadge: "숲체험생태지도사 1급 + AI영상·이미지제작사 1급 융합",
    quote:
      "주말마다 숲체험생태지도사로 힐링 프로그램을 운영하고, AI영상·이미지제작사 과정에서 배운 기술로 홍보 쇼츠 영상을 직접 만들어 올렸더니 참가 신청이 매주 조기 마감됩니다!",
    studyPeriod: "3주 수료 · 주말 강사",
    rating: 4.9,
    date: "2026.11.10",
  },
];

export interface NoticeItem {
  id: string;
  tag: "필독" | "장학공지" | "수상" | "제도안내";
  title: string;
  date: string;
  content: string;
}

export const NOTICE_ITEMS: NoticeItem[] = [
  {
    id: "notice-1",
    tag: "필독",
    title: "[필독] 채움자격개발원(채움인지교육연구소 부설) 등록민간자격 표시의무 안내",
    date: "2026.12.01",
    content:
      "채움자격개발원에서 운영하는 모든 자격 과정은 자격기본법에 따라 한국직업능력연구원(PQI)에 정식 등록된 민간자격이며, 투명한 비용과 환불 규정을 준수합니다.",
  },
  {
    id: "notice-2",
    tag: "장학공지",
    title: "2026 겨울학기 시니어 인지·돌봄·AI·숲체험 전 과정 100% 수강료 장학지원",
    date: "2026.12.05",
    content:
      "시니어 전문강사 양성 및 디지털 역량 강화를 위해 1인 최대 3과목까지 강의 수강료와 온라인 응시료를 전액 장학 지원합니다.",
  },
  {
    id: "notice-3",
    tag: "제도안내",
    title: "채움인지교육연구소 전용 교보재(인지UP·기억일기장) 및 PDF 교안 무료 제공 안내",
    date: "2026.11.25",
    content:
      "수강생 전원에게 [나의 강의실]에서 과정별 핵심 요약 교안(PDF)과 현장 수업 계획안 서식을 무료로 다운로드하실 수 있도록 지원합니다.",
  },
  {
    id: "notice-4",
    tag: "수상",
    title: "채움자격개발원 모바일 웹앱(PWA) 오픈 — 스마트폰 홈 화면 앱 설치 안내",
    date: "2026.11.18",
    content:
      "이제 스마트폰에서도 앱 설치 버튼 한 번으로 언제 어디서나 강의를 듣고 온라인 시험과 자격증 발급 신청까지 간편하게 이용하실 수 있습니다.",
  },
];

export interface FAQItem {
  id: string;
  question: string;
  category: string;
  shortHighlight: string;
  answer: string;
  legalRef?: string;
}

export const FAQ_ITEMS: FAQItem[] = [
  {
    id: "faq-1",
    question: "채움자격개발원의 자격증은 한국직업능력연구원(PQI)에 정식 등록된 자격인가요?",
    category: "자격 제도 안내",
    shortHighlight:
      "네, 본 원의 모든 자격증은 「자격기본법」에 따라 한국직업능력연구원(PQI)에 정식 등록된 '등록민간자격'입니다. (국가공인 자격·법정 면허와는 구분됩니다.)",
    answer:
      "채움자격개발원(채움인지교육연구소 부설)에서 발급하는 모든 자격증은 한국직업능력연구원 민간자격정보서비스(www.pqi.or.kr)에 등록번호가 등재된 정식 등록민간자격입니다. 노인복지관, 치매안심센터, 주간보호센터, 지자체 돌봄·평생학습 강사 지원 및 이력서 기재에 투명하게 활용하실 수 있습니다.",
    legalRef: "근거 법령: 자격기본법 제17조(민간자격의 등록) 및 제33조(표시의무)",
  },
  {
    id: "faq-2",
    question: "수강료 외에 교재 강매나 추후 자격증 갱신 비용이 있나요?",
    category: "투명 비용 고지",
    shortHighlight:
      "교재 강매나 자격 갱신료는 단 1원도 없습니다. 수강료·응시료 0원 장학지원이며, 합격 후 자격증 발급 희망자에 한해 발급비(80,000원)만 발생합니다.",
    answer:
      "채움자격개발원은 불투명한 추가 비용 없이 모든 핵심 교안(PDF)을 나의 강의실에서 무료로 제공합니다. 합격 후 상장형 자격증(고급 케이스)과 PVC 스마트 자격카드, 디지털 오픈배지를 발급받으실 때만 80,000원이 소요되며 한 번 취득한 자격은 평생 유효합니다.",
    legalRef: "채움자격개발원 클린 비용 고지 헌장 제1조",
  },
  {
    id: "faq-3",
    question: "스마트폰이 익숙하지 않은 5070 시니어도 모바일로 쉽게 수강하고 시험 볼 수 있나요?",
    category: "모바일 웹앱 이용",
    shortHighlight:
      "네! 큰 글씨 조절(최대 115%)과 스마트폰 하단 전용 앱 탭바를 제공해 5070 시니어분들도 손쉽게 수강하고 시험에 응시하실 수 있습니다.",
    answer:
      "상단 유틸리티 바의 [글자 크기 조절] 버튼으로 글자를 크게 보실 수 있으며, 스마트폰으로 접속 시 하단에 [홈·과정 / 장학신청 / 나의강의실 / 자격발급 / 학습상담] 5개 큰 버튼이 고정되어 있어 누구나 쉽게 학습하실 수 있습니다. 시험 불합격 시에도 무료 재시험을 지원합니다.",
    legalRef: "KRDS 접근성(WCAG 2.1 AA) 및 시니어 친화 UI 표준 준수",
  },
  {
    id: "faq-4",
    question: "자격증 취득 후 복지관·센터 출강이나 교구 활용 상담도 받을 수 있나요?",
    category: "출강·진로 지원",
    shortHighlight:
      "네! 채움인지교육연구소와 연계된 현장 수업안, 교보재 활용 팁 및 [학습상담] 1:1 진로 설계를 무료로 지원해 드립니다.",
    answer:
      "자격증 발급 후 [학습상담] 메뉴를 통해 희망하시는 활동 분야(노인복지관, 주간보호센터, 병원동행, 일상돌봄, 디지털·AI 특강 등)를 남겨주시면 채움인지교육연구소 전담 플래너가 커리큘럼 조합과 출강 준비를 친절히 안내해 드립니다.",
    legalRef: "채움인지교육연구소 강사 양성 및 사후 지원 프로그램",
  },
];

export const PROCESS_STEPS = [
  {
    step: "01",
    title: "무료 장학 수강신청",
    description:
      "시니어 인지·돌봄·AI·숲체험 중 원하는 과정을 선택해 수강료 0원 장학지원으로 즉시 등록합니다.",
    timeRequired: "1분 즉시 등록",
  },
  {
    step: "02",
    title: "웹앱 나의 강의실 수강",
    description:
      "PC와 스마트폰 웹앱에서 편한 시간에 수강하며 채움 표준 PDF 교안을 무료로 다운로드합니다.",
    timeRequired: "진도율 80% 이상",
  },
  {
    step: "03",
    title: "온라인 CBT 시험 응시",
    description:
      "시험장 방문 없이 집에서 온라인 시험에 응시하고 제출 즉시 자동 채점으로 합격을 확인합니다.",
    timeRequired: "60점 이상 합격",
  },
  {
    step: "04",
    title: "자격증 & 오픈배지 발급",
    description:
      "합격 즉시 온라인 자격확인서·디지털 배지가 발행되며 상장형·카드형 실물 자격증이 배송됩니다.",
    timeRequired: "즉시~3영업일",
  },
];
