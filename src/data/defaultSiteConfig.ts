import { SiteConfig } from '../types/site';

export const ASSET_PATHS = {
  logo: '/src/assets/images/ateam_brand_logo_1797995005761.jpg',
  heroStudio: '/src/assets/images/hero_ai_studio_1797995006770.jpg',
  aiAutomation: '/src/assets/images/service_ai_automation_1797995007323.jpg',
  mediaSns: '/src/assets/images/service_media_sns_1797995007845.jpg',
  commerceAd: '/src/assets/images/service_commerce_ad_1797995009787.jpg',
  contactDesk: '/src/assets/images/contact_consultation_desk_1797997488730.jpg',
} as const;

export const DEFAULT_PRIVACY_POLICY = `에이특공대(이하 "회사")는 「개인정보 보호법」 제15조, 제17조, 제22조 및 제30조에 따라 고객님의 개인정보를 보호하고 이와 관련한 고충을 신속하고 원활하게 처리할 수 있도록 다음과 같이 개인정보 수집·이용 및 처리방침을 수립·공개합니다.

1. 개인정보의 수집 및 이용 목적
회사는 다음의 목적을 위하여 최소한의 개인정보를 처리합니다. 처리하고 있는 개인정보는 다음의 목적 이외의 용도로는 이용되지 않으며, 이용 목적이 변경되는 경우에는 「개인정보 보호법」 제18조에 따라 별도의 동의를 받는 등 필요한 조치를 이행합니다.
- 고객 문의 접수, 상담 내용 확인 및 이메일 회신
- AI 시스템 구축, 콘텐츠 자동화, 네이버 광고대행, 쇼핑몰 운영 대행 관련 맞춤 제안서 발송

2. 수집하는 개인정보 항목 (최소 수집 원칙 준수)
회사는 「개인정보 보호법」 제16조(개인정보의 수집 제한)에 따라 서비스 문의 회신에 반드시 필요한 최소한의 정보만 수집합니다.
- [필수 항목] 이메일 주소
- [문의 내용] 선택한 문의 분야 및 자유 입력 메시지 (주민등록번호, 계좌번호 등 민감·고유식별정보는 입력하지 마시기 바랍니다.)

3. 개인정보의 보유 및 이용 기간
- 원칙적으로 고객 문의 접수 및 상담 완료 후 1년간 보관하며, 보유 기간 경과 또는 고객님의 삭제 요청 시 지체 없이 복구 불가능한 방법으로 파기합니다.
- 단, 「전자상거래 등에서의 소비자보호에 관한 법률」 등 관계 법령의 규정에 따라 보존할 필요가 있는 경우 해당 법령에서 정한 기간(소비자 불만 또는 분쟁처리에 관한 기록 3년 등) 동안 보관합니다.

4. 개인정보의 제3자 제공 및 위탁
- 회사는 정보주체의 사전 동의 없이 수집한 이메일 주소를 외부에 제공하거나 마케팅 목적으로 제3자에게 판매·공유하지 않습니다.

5. 정보주체의 권리·의무 및 행사 방법
- 고객님은 언제든지 본인의 이메일 정보에 대한 열람, 정정, 삭제, 처리정지를 요청할 수 있으며, 아래 개인정보 보호책임자에게 이메일로 연락하시면 지체 없이 조치하겠습니다.

6. 동의 거부 권리 및 거부 시 불이익
- 귀하는 개인정보 수집 및 이용에 대한 동의를 거부할 권리가 있습니다. 다만, 필수 항목(이메일 주소) 수집에 동의하지 않으실 경우 문의 접수 및 이메일 회신이 제한될 수 있습니다.

7. 개인정보 보호책임자
- 성명: 김종재 (대표)
- 상호명: 에이특공대
- 연락처: 010-7497-8182
- 이메일: a-teams@naver.com
- 주소: 서울특별시 광진구 동일로46길 23-11 (군자동) 2층`;

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  brandName: '에이특공대',
  logoUrl: ASSET_PATHS.logo,
  logoOnlyMode: false,
  headerCtaLabel: '무료 진단 신청',
  headerCtaHref: '#contact',
  navItems: [
    { id: 'nav-services', label: '서비스 안내', href: '#services' },
    { id: 'nav-pricing', label: '함께하기 비용', href: '#pricing' },
    { id: 'nav-portfolio', label: '구축 사례', href: '#portfolio' },
    { id: 'nav-about', label: '에이특공대 소개', href: '#about' },
    { id: 'nav-contact', label: '무료 진단', href: '#contact' },
  ],
  heroKicker: '에이특공대 · 온라인 비즈니스 & AI 자동화 실행 파트너',
  heroHeadline: '반복은 AI 시스템이, 매출 성장은 에이특공대가 만듭니다.',
  heroSubheadline:
    '쇼핑몰 제작·운영 대행부터 사내 AI 업무 자동화, 블로그·인스타그램·유튜브 자동 발행, 네이버 광고대행까지. 고정 인건비와 불필요한 광고비 부담을 줄이고 실전 매출 구조를 설계합니다.',
  heroPrimaryCtaLabel: '우리 사업 무료 진단받기',
  heroSecondaryCtaLabel: '서비스 구성 먼저 보기',
  heroImageUrl: ASSET_PATHS.heroStudio,
  metrics: [
    {
      id: 'm1',
      label: '구축·운영 파트너사',
      value: '180+',
      context: '제조·직수입·유통·브랜드 누적',
    },
    {
      id: 'm2',
      label: '반복 업무 시간 절감',
      value: '-72%',
      context: 'AI 자동화 파이프라인 도입 평균',
    },
    {
      id: 'm3',
      label: '네이버 광고 평균 ROAS',
      value: '420%',
      context: '쇼핑검색·파워링크 최근 6개월 기준',
    },
    {
      id: 'm4',
      label: 'SNS·블로그 자동 발행',
      value: '24/7',
      context: '블로그·인스타·유튜브 멀티채널 가동',
    },
  ],
  partnerSectionTitle: '제조 · 직수입 · 리빙 · 커머스 분야의 파트너사와 함께하고 있습니다',
  partnerLogos: [
    { id: 'p-1', name: 'NORDIC HAUS', sector: '가구 제조 · B2B' },
    { id: 'p-2', name: 'SEONGSOO LIVING', sector: '인테리어 유통' },
    { id: 'p-3', name: 'MODA FURNITURE', sector: '원목 가구 브랜드' },
    { id: 'p-4', name: 'K-CRAFT FACTORY', sector: '자체 생산 공장' },
    { id: 'p-5', name: 'VERDE HOME', sector: '리빙 커머스' },
    { id: 'p-6', name: 'ATELIER OBJECT', sector: '직수입 소품' },
    { id: 'p-7', name: 'HANUL LOGISTICS', sector: '도매 유통 플랫폼' },
    { id: 'p-8', name: 'STUDIO ARCHIVE', sector: '라이프스타일 브랜드' },
  ],
  guideTitle: '어디서부터 볼까요?',
  guideSubtitle:
    '지금 우리 회사에서 가장 시급한 고민을 선택하거나 키워드로 검색해 보세요. 실무에 바로 적용되는 시스템과 대행 범위를 한눈에 정리했습니다.',
  serviceGroups: [
    {
      id: 'group-ai',
      number: '01',
      categoryKey: 'AI 시스템 구축',
      title: 'AI 관련 시스템 구축',
      subtitle:
        '단순 툴 소개가 아닙니다. 견적·발주·정산·CS 등 매일 반복되는 팀의 실무를 맞춤형 AI 워크플로우와 사내 시스템으로 완전히 전환합니다.',
      tint: 'cobalt',
      items: [
        {
          id: 'ai-1',
          title: '사내 반복 업무 AI 자동화 파이프라인',
          summary:
            '견적서 작성, 발주서 취합, 일일 매출 리포트, 거래처 메일 회신까지 매일 사람이 하던 반복 작업을 자동화합니다.',
          outcome: '주간 단순 행정 업무 20시간 이상 절감',
          inquiryCategory: 'AI 시스템 구축',
        },
        {
          id: 'ai-2',
          title: '맞춤형 AI 에이전트 & 사내 지식 검색(RAG)',
          summary:
            '제품 매뉴얼, 단가표, CS 응대 이력을 학습한 전용 AI 비서를 구축해 신입 직원도 즉시 정확한 답변을 찾게 합니다.',
          outcome: 'CS 응답 속도 3배 단축 · 오안내 최소화',
          inquiryCategory: 'AI 시스템 구축',
        },
        {
          id: 'ai-3',
          title: '쇼핑몰 주문·재고·정산 연동 웹 시스템',
          summary:
            '오픈마켓·스마트스토어·자사몰 주문 데이터를 한 화면에 통합하고, 이상 징후와 발주 시점을 자동으로 알립니다.',
          outcome: '엑셀 수작업 제거 · 오배송 및 누락 방지',
          inquiryCategory: 'AI 시스템 구축',
        },
      ],
    },
    {
      id: 'group-sns',
      number: '02',
      categoryKey: 'SNS·콘텐츠 자동화',
      title: '블로그 · 인스타그램 · 유튜브 자동화',
      subtitle:
        '콘텐츠 전담 팀을 채용하지 않아도 매일 꾸준히 브랜드가 노출되도록 기획·원고·비주얼·예약 발행 파이프라인을 구축합니다.',
      tint: 'emerald',
      items: [
        {
          id: 'sns-1',
          title: '네이버 블로그 SEO 원고·이미지 자동화',
          summary:
            '핵심 구매 키워드 분석부터 브랜드 톤에 맞춘 정보성 포스팅 작성, 썸네일 생성 및 발행 스케줄링까지 연결합니다.',
          outcome: '브랜드 검색 점유율 확대 · 자연 유입 확보',
          inquiryCategory: '블로그·인스타·유튜브 자동화',
        },
        {
          id: 'sns-2',
          title: '인스타그램 카드뉴스 · 릴스 자동 파이프라인',
          summary:
            '상품 데이터나 블로그 원고 한 편을 인스타그램 카드뉴스와 숏폼 릴스 대본·캡션·해시태그로 자동 변환합니다.',
          outcome: '원소스 멀티유즈 · 주 5회 이상 꾸준한 피드 운영',
          inquiryCategory: '블로그·인스타·유튜브 자동화',
        },
        {
          id: 'sns-3',
          title: '유튜브 쇼츠(Shorts) 스크립트·자막·업로드 자동화',
          summary:
            '제품 특장점과 고객 FAQ를 기반으로 쇼츠 대본, AI 내레이션, 자막, 업로드 메타데이터 생성을 자동화합니다.',
          outcome: '영상 제작 비용 80% 절감 · 상시 유입 채널 확보',
          inquiryCategory: '블로그·인스타·유튜브 자동화',
        },
      ],
    },
    {
      id: 'group-naver',
      number: '03',
      categoryKey: '네이버 광고대행',
      title: '네이버 광고대행 & 쇼핑 상위노출',
      subtitle:
        '과도한 광고비 지출을 지양합니다. 업체 상황에 맞춘 탄력적인 예산 운용과 전환 데이터 중심의 네이버 공식 매체 운영을 제공합니다.',
      tint: 'amber',
      items: [
        {
          id: 'naver-1',
          title: '네이버 쇼핑검색광고 · 파워링크 정밀 운영',
          summary:
            '불필요한 비전환 키워드를 실시간으로 제외하고, 구매 의도가 높은 핵심 키워드에 입찰가를 집중 최적화합니다.',
          outcome: '광고비 누수 차단 · 실질 전환 ROAS 극대화',
          inquiryCategory: '네이버 광고대행',
        },
        {
          id: 'naver-2',
          title: '스마트스토어 · 쇼핑 SEO 및 상품명 최적화',
          summary:
            '네이버 쇼핑 로직에 맞춰 카테고리, 상품명, 속성 태그, 리뷰 관리 구조를 재설계해 자연 상위노출 기반을 다집니다.',
          outcome: '광고 의존도 완화 · 자연 검색 유입 성장',
          inquiryCategory: '네이버 광고대행',
        },
        {
          id: 'naver-3',
          title: '브랜드검색 · 플레이스 · 성과 데이터 리포팅',
          summary:
            '매주 클릭·전환·객단가·이탈률을 투명한 리포트로 공유하며, 예산 대비 가장 효율적인 캠페인 비중을 조율합니다.',
          outcome: '투명한 광고비 집행 · 데이터 기반 의사결정',
          inquiryCategory: '네이버 광고대행',
        },
      ],
    },
    {
      id: 'group-commerce',
      number: '04',
      categoryKey: '쇼핑몰·운영 대행',
      title: '쇼핑몰·홈페이지 제작 및 온라인 운영 대행',
      subtitle:
        '제조 공장, 직수입 유통, 오프라인 매장의 온라인 진출을 위한 에이특공대의 핵심 오퍼레이션. 최소 인력으로 효율적인 판매 시스템을 완성합니다.',
      tint: 'slate',
      items: [
        {
          id: 'com-1',
          title: '반응형 홈페이지 · 자사몰 · B2B 도매몰 구축',
          summary:
            '브랜드 신뢰도를 높이는 반응형 웹사이트와 자사몰, 거래처 전용 B2B 도매몰 디자인 및 결제·정산 세팅을 제공합니다.',
          outcome: '브랜드 리뉴얼 · 모바일 구매 전환율 개선',
          inquiryCategory: '쇼핑몰·홈페이지 제작 및 운영 대행',
        },
        {
          id: 'com-2',
          title: '상품 촬영 · 상세페이지 기획 및 디자인',
          summary:
            '가구·리빙·제조 상품 등 카테고리 특성에 맞춘 스튜디오 촬영과 구매 전환을 부르는 설득형 상세페이지를 제작합니다.',
          outcome: '상세페이지 체류시간 및 구매 전환율 상승',
          inquiryCategory: '쇼핑몰·홈페이지 제작 및 운영 대행',
        },
        {
          id: 'com-3',
          title: '오픈마켓 입점 · 상품 등록 · 발송 운영 아웃소싱',
          summary:
            '고정 직원 채용에 따른 인건비·관리 부담 없이 상품 등록, 프로모션 세팅, 주문·발송 관리까지 원스톱으로 대행합니다.',
          outcome: '고정 인건비 절감 · 온라인 판로 즉시 확장',
          inquiryCategory: '쇼핑몰·홈페이지 제작 및 운영 대행',
        },
      ],
    },
  ],
  pricingTitle: '함께하기 비용',
  pricingSubtitle:
    '쇼핑몰·홈페이지 제작(A), AI·자동화 시스템 구축(B), 운영관리 및 광고대행(C) 타입별로 필요한 작업량에 맞춰 3단계로 합리적인 비용을 산정합니다.',
  pricingTypes: [
    {
      id: 'type-a',
      code: 'Type A',
      label: 'A. 쇼핑몰 · 홈페이지 제작',
      title: '반응형 홈페이지 · 자사몰 · B2B 도매몰 제작',
      description:
        '페이지 분량, 커스텀 디자인 범위, 결제·B2B 등급별 단가 기능 등 실제 개발·디자인 작업량에 따라 3단계로 산정됩니다.',
      tiers: [
        {
          id: 'a-1',
          name: 'Stage 1 · 베이직',
          workload: '원페이지 랜딩 · 기본 브랜드 소개 (1~5섹션 기준)',
          price: '150만원~',
          unit: '1회 구축 · 작업량별 최종 산정',
          features: [
            'PC · 모바일 반응형 원페이지 설계 및 퍼블리싱',
            '브랜드 톤앤매너 디자인 및 핵심 이미지 구성',
            '고객 문의 폼 및 기본 검색엔진(SEO) 세팅',
            '관리자 콘텐츠 수정 기능 기본 제공',
          ],
          inquiryCategory: '쇼핑몰·홈페이지 제작 및 운영 대행',
        },
        {
          id: 'a-2',
          name: 'Stage 2 · 스탠다드',
          workload: '자사몰 · 스마트스토어 세팅 · 상세페이지 포함',
          price: '350만원~',
          unit: '1회 구축 · 작업량별 최종 산정',
          recommended: true,
          features: [
            '카페24 · 아임웹 또는 맞춤형 반응형 자사몰 구축',
            'PG 결제 · 네이버페이 · 카카오싱크 연동 세팅',
            '메인 배너 + 대표 상품 상세페이지 5종 기획·디자인',
            '구글·네이버 애널리틱스 전환 추적 코드 설치',
          ],
          inquiryCategory: '쇼핑몰·홈페이지 제작 및 운영 대행',
        },
        {
          id: 'a-3',
          name: 'Stage 3 · 프로 / B2B 도매몰',
          workload: '맞춤형 B2B 도매몰 · 거래처별 단가 · ERP 연동',
          price: '650만원~',
          unit: '1회 구축 · 작업량별 최종 산정',
          features: [
            '거래처 등급별 도매가 노출 및 사업자 승인 시스템',
            '대량 상품 DB 일괄 등록 및 견적서·거래명세서 자동화',
            '상품 스튜디오 촬영 및 브랜드 리뉴얼 UX 설계',
            '오픈마켓·자사몰 통합 주문 관리 환경 구축',
          ],
          inquiryCategory: '쇼핑몰·홈페이지 제작 및 운영 대행',
        },
      ],
    },
    {
      id: 'type-b',
      code: 'Type B',
      label: 'B. AI · 자동화 시스템 구축',
      title: '사내 AI 업무 자동화 · 블로그·인스타·유튜브 자동화',
      description:
        '연동할 채널 수(블로그·인스타·유튜브), 자동화 워크플로우 개수, 사내 데이터 학습(RAG) 작업량에 따라 3단계로 산정됩니다.',
      tiers: [
        {
          id: 'b-1',
          name: 'Stage 1 · 스타터',
          workload: '단일 핵심 업무 또는 1개 채널 자동화 (워크플로우 1~2종)',
          price: '180만원~',
          unit: '1회 구축 · 작업량별 최종 산정',
          features: [
            '네이버 블로그 SEO 원고·이미지 자동 생성 파이프라인',
            '또는 견적서·일일 리포트 등 핵심 반복 업무 1종 자동화',
            '사내 실무자 1:1 운영 매뉴얼 및 인수인계 교육',
            '구축 후 1개월 안정화 모니터링 지원',
          ],
          inquiryCategory: 'AI 시스템 구축',
        },
        {
          id: 'b-2',
          name: 'Stage 2 · 그로스',
          workload: '블로그·인스타·유튜브 멀티채널 자동화 (워크플로우 3~5종)',
          price: '390만원~',
          unit: '1회 구축 · 작업량별 최종 산정',
          recommended: true,
          features: [
            '블로그 + 인스타그램 카드뉴스 + 유튜브 쇼츠 원소스 자동화',
            '상품 등록 시 채널별 콘텐츠 자동 생성·예약 스케줄링',
            '사내 주문·CS 자동 분류 및 알림(슬랙/메일) 연동',
            '맞춤형 관리자 대시보드 및 프롬프트 고도화',
          ],
          inquiryCategory: '블로그·인스타·유튜브 자동화',
        },
        {
          id: 'b-3',
          name: 'Stage 3 · 엔터프라이즈',
          workload: '전사 맞춤형 AI 에이전트 · 사내 시스템 통합 구축',
          price: '750만원~',
          unit: '1회 구축 · 작업량별 최종 산정',
          features: [
            '사내 매뉴얼·단가표·CS 이력 기반 전용 RAG AI 비서 구축',
            '발주·재고·정산·세금계산서 연동 맞춤형 웹 ERP 개발',
            '전 채널 마케팅 콘텐츠 자동화 + 성과 분석 자동 리포트',
            '전담 기술 유지보수 및 분기별 AI 모델 업그레이드',
          ],
          inquiryCategory: 'AI 시스템 구축',
        },
      ],
    },
    {
      id: 'type-c',
      code: 'Type C',
      label: 'C. 운영관리 · 네이버 광고대행',
      title: '쇼핑몰 운영 아웃소싱 · 네이버 공식 광고대행',
      description:
        '월간 관리 상품 수, 오픈마켓 입점 채널 수, 광고 캠페인 운영 규모 및 콘텐츠 발행 작업량에 따라 월 단위로 산정됩니다.',
      tiers: [
        {
          id: 'c-1',
          name: 'Stage 1 · 라이트',
          workload: '네이버 광고 집중 최적화 · 스마트스토어 SEO 관리',
          price: '월 80만원~',
          unit: '월 정액 · 광고비 별도 / 작업량별 산정',
          features: [
            '네이버 쇼핑검색광고 · 파워링크 키워드 정밀 세팅',
            '비전환 키워드 주간 필터링 및 입찰가 최적화',
            '스마트스토어 상품명·카테고리·속성 SEO 개선',
            '주간 ROAS · 클릭·전환 성과 데이터 리포트 제공',
          ],
          inquiryCategory: '네이버 광고대행',
        },
        {
          id: 'c-2',
          name: 'Stage 2 · 코어 운영',
          workload: '쇼핑몰 상품 관리 + 네이버 광고 + 월간 콘텐츠 운영',
          price: '월 180만원~',
          unit: '월 정액 · 작업량별 최종 산정',
          recommended: true,
          features: [
            '신상품 등록·옵션 관리·프로모션 배너 교체 (월 15건 기준)',
            '네이버 검색·쇼핑·브랜드검색 통합 광고 운영 대행',
            '블로그·인스타그램 브랜드 콘텐츠 정기 발행 관리',
            '월 2회 매출·유입 데이터 미팅 및 예산 탄력 조율',
          ],
          inquiryCategory: '네이버 광고대행',
        },
        {
          id: 'c-3',
          name: 'Stage 3 · 올인원 전담팀',
          workload: '온라인 사업부 전체 아웃소싱 (촬영·등록·발송·광고·AI)',
          price: '월 320만원~',
          unit: '월 정액 · 작업량별 최종 산정',
          features: [
            '직원 1명 인건비 이하로 기획·디자인·광고·운영 전담팀 확보',
            '오픈마켓·종합몰 다채널 입점, 상품 등록 및 발송 오퍼레이션',
            '네이버 광고 + 블로그·인스타·유튜브 자동화 상시 운영',
            '신제품 촬영·상세페이지 제작 및 매출 성장 KPI 공동 관리',
          ],
          inquiryCategory: '쇼핑몰·홈페이지 제작 및 운영 대행',
        },
      ],
    },
  ],
  portfolioTitle: '현장에서 검증된 구축 사례',
  portfolioSubtitle:
    '제조·유통·커머스 현장의 실제 문제를 AI 시스템과 퍼포먼스 마케팅으로 해결한 대표 프로젝트입니다.',
  caseStudies: [
    {
      id: 'case-1',
      category: 'AI 시스템 구축 · B2B 도매',
      title: '가구 제조사 B2B 도매몰 & AI 자동 견적·발주 시스템',
      metric: '주간 반복 행정 업무 28시간 단축',
      summary:
        '전화·카톡으로 접수되던 대리점 주문을 전용 B2B 도매몰과 AI 견적 자동화 파이프라인으로 통합해 1인 운영 체계를 완성했습니다.',
      imageUrl: ASSET_PATHS.aiAutomation,
    },
    {
      id: 'case-2',
      category: '블로그 · 인스타 · 유튜브 자동화',
      title: '리빙 유통 브랜드 3채널 콘텐츠 자동 발행 파이프라인',
      metric: '월 콘텐츠 발행량 4배 확대 · 추가 채용 0명',
      summary:
        '신상품 등록 시 네이버 블로그 SEO 포스팅, 인스타그램 카드뉴스, 유튜브 쇼츠 대본까지 자동 생성·예약되는 구조를 구축했습니다.',
      imageUrl: ASSET_PATHS.mediaSns,
    },
    {
      id: 'case-3',
      category: '쇼핑몰 운영 대행 · 네이버 광고',
      title: '직수입 인테리어 브랜드 자사몰 리뉴얼 & 네이버 쇼핑광고',
      metric: '네이버 쇼핑광고 ROAS 460% (6개월 평균)',
      summary:
        '상품 촬영, 상세페이지 전면 개편, 스마트스토어 SEO 및 네이버 쇼핑검색광고 정밀 세팅을 결합해 광고비 대비 매출 효율을 끌어올렸습니다.',
      imageUrl: ASSET_PATHS.commerceAd,
    },
  ],
  aboutTitle: '왜 많은 사업자가 에이특공대를 선택할까요?',
  aboutDescription:
    '에이특공대는 제조 공장을 운영 중이거나 직수입 유통, 오프라인 매장을 운영하며 온라인 시장 확장을 고민하는 사업자분들의 실전 파트너입니다. 고정 인력 채용에 따른 인건비와 과도한 광고비 지출을 줄이고, AI 자동화 시스템과 검증된 온라인 운영 대행으로 가장 탄탄한 매출 구조를 함께 만듭니다.',
  aboutHighlights: [
    '고정 직원 채용 부담을 줄이는 최소 인력·고효율 시스템 구축',
    '과도한 광고비 집행 지양 — 사업자 예산에 맞춘 탄력적 광고 운용',
    '기획·디자인·AI 개발·네이버 광고·운영 대행을 한 팀에서 일괄 실행',
    '구축 후 끝이 아닌, 데이터 기반 성과 점검 및 지속적인 자동화 고도화',
  ],
  processSteps: [
    {
      step: '01',
      title: '현황 및 반복 업무 진단',
      description:
        '현재 운영 중인 쇼핑몰, 광고비 지출 구조, 팀 내 반복 업무와 콘텐츠 제작 병목을 객관적으로 진단합니다.',
    },
    {
      step: '02',
      title: 'AI 시스템 · 마케팅 맞춤 설계',
      description:
        '불필요한 기능은 빼고 매출과 시간 절감 효과가 가장 큰 AI 자동화·네이버 광고·운영 대행 범위를 제안합니다.',
    },
    {
      step: '03',
      title: '구축 실행 및 자동 운영 정착',
      description:
        '실제 업무 환경에 시스템을 세팅하고, 주간 성과 리포트와 함께 안정적으로 매출이 쌓이도록 운영합니다.',
    },
  ],
  contactTitle: '프로젝트 및 무료 진단 문의',
  contactSubtitle:
    '전화번호나 불필요한 개인정보는 받지 않습니다. 회신받으실 이메일 주소와 고민 중인 내용을 남겨주시면 영업일 기준 24시간 내에 검토 후 이메일로 답변드립니다.',
  contactImageUrl: ASSET_PATHS.contactDesk,
  inquiryCategories: [
    'AI 시스템 구축',
    '블로그·인스타·유튜브 자동화',
    '네이버 광고대행',
    '쇼핑몰·홈페이지 제작 및 운영 대행',
    '종합 패키지 상담 · 기타 문의',
  ],
  privacyPolicyTitle: '개인정보 수집·이용 동의 및 개인정보처리방침',
  privacyPolicyContent: DEFAULT_PRIVACY_POLICY,
  privacyPolicyVersion: '2026-01',
  footerCompanyName: '에이특공대',
  footerCeo: '김종재',
  footerBizNumber: '160-05-02358',
  footerEcommerceNumber: '제2023-서울광진-0776호',
  footerAddress: '서울특별시 광진구 동일로46길 23-11 (군자동) 2층',
  footerPhone: '010-7497-8182',
  footerEmail: 'a-teams@naver.com',
  footerPrivacyOfficer: '김종재',
  socialInstagramUrl: 'https://www.instagram.com',
  socialYoutubeUrl: 'https://www.youtube.com',
  socialBlogUrl: 'https://blog.naver.com',
};
