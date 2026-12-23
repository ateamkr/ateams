import {
  collection,
  deleteDoc,
  doc,
  documentId,
  getDoc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { User } from 'firebase/auth';
import {
  ADMIN_BOOTSTRAP_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
} from './firebase';
import { DEFAULT_SITE_CONFIG } from '../data/defaultSiteConfig';
import {
  EMAIL_REGEX,
  Inquiry,
  InquiryStatus,
  LIMITS,
  SiteConfig,
  VisitorStat,
} from '../types/site';

const SITE_CONFIG_COLLECTION = 'siteConfig';
const SITE_CONFIG_DOC_ID = 'main';
const INQUIRIES_COLLECTION = 'inquiries';
const VISITOR_STATS_COLLECTION = 'visitorStats';
const ADMINS_COLLECTION = 'admins';

function clampStr(value: unknown, max: number, fallback = ''): string {
  const s = typeof value === 'string' ? value.trim() : fallback;
  return s.slice(0, max);
}

export function getTodayDateId(): string {
  const now = new Date();
  const kstOffsetMs = 9 * 60 * 60 * 1000;
  const kst = new Date(now.getTime() + kstOffsetMs);
  return kst.toISOString().slice(0, 10);
}

export function sanitizeSiteConfig(config: SiteConfig): SiteConfig {
  return {
    brandName:
      clampStr(config.brandName, 80, DEFAULT_SITE_CONFIG.brandName) ||
      DEFAULT_SITE_CONFIG.brandName,
    logoUrl: clampStr(config.logoUrl, 500, ''),
    logoOnlyMode: Boolean(config.logoOnlyMode),
    headerCtaLabel:
      clampStr(config.headerCtaLabel, 40, DEFAULT_SITE_CONFIG.headerCtaLabel) ||
      DEFAULT_SITE_CONFIG.headerCtaLabel,
    headerCtaHref: clampStr(config.headerCtaHref, 120, '#contact') || '#contact',
    navItems: (config.navItems.length > 0 ? config.navItems : DEFAULT_SITE_CONFIG.navItems)
      .slice(0, LIMITS.NAV_ITEMS_MAX)
      .map((item, idx) => ({
        id: clampStr(item.id, 40, `nav-${idx + 1}`) || `nav-${idx + 1}`,
        label: clampStr(item.label, 30, '메뉴') || '메뉴',
        href: clampStr(item.href, 120, '#services') || '#services',
      })),
    heroKicker: clampStr(config.heroKicker, 120, ''),
    heroHeadline:
      clampStr(config.heroHeadline, 180, DEFAULT_SITE_CONFIG.heroHeadline) ||
      DEFAULT_SITE_CONFIG.heroHeadline,
    heroSubheadline:
      clampStr(config.heroSubheadline, 500, DEFAULT_SITE_CONFIG.heroSubheadline) ||
      DEFAULT_SITE_CONFIG.heroSubheadline,
    heroPrimaryCtaLabel:
      clampStr(config.heroPrimaryCtaLabel, 50, DEFAULT_SITE_CONFIG.heroPrimaryCtaLabel) ||
      DEFAULT_SITE_CONFIG.heroPrimaryCtaLabel,
    heroSecondaryCtaLabel:
      clampStr(config.heroSecondaryCtaLabel, 50, DEFAULT_SITE_CONFIG.heroSecondaryCtaLabel) ||
      DEFAULT_SITE_CONFIG.heroSecondaryCtaLabel,
    heroImageUrl: clampStr(config.heroImageUrl, 500, ''),
    metrics: (config.metrics.length > 0 ? config.metrics : DEFAULT_SITE_CONFIG.metrics)
      .slice(0, LIMITS.METRICS_MAX)
      .map((m, idx) => ({
        id: clampStr(m.id, 40, `m-${idx + 1}`) || `m-${idx + 1}`,
        label: clampStr(m.label, 60, '지표') || '지표',
        value: clampStr(m.value, 30, '-') || '-',
        context: clampStr(m.context, 100, '') || '-',
      })),
    partnerSectionTitle:
      clampStr(config.partnerSectionTitle, 140, DEFAULT_SITE_CONFIG.partnerSectionTitle) ||
      DEFAULT_SITE_CONFIG.partnerSectionTitle,
    partnerLogos: (
      Array.isArray(config.partnerLogos) && config.partnerLogos.length > 0
        ? config.partnerLogos
        : DEFAULT_SITE_CONFIG.partnerLogos
    )
      .slice(0, LIMITS.PARTNER_LOGOS_MAX)
      .map((p, idx) => ({
        id: clampStr(p.id, 40, `p-${idx + 1}`) || `p-${idx + 1}`,
        name: clampStr(p.name, 60, `파트너 로고 ${idx + 1}`) || `파트너 로고 ${idx + 1}`,
        sector: clampStr(p.sector, 60, ''),
        logoUrl: clampStr(p.logoUrl, 500, ''),
      })),
    guideTitle:
      clampStr(config.guideTitle, 140, DEFAULT_SITE_CONFIG.guideTitle) ||
      DEFAULT_SITE_CONFIG.guideTitle,
    guideSubtitle:
      clampStr(config.guideSubtitle, 360, DEFAULT_SITE_CONFIG.guideSubtitle) ||
      DEFAULT_SITE_CONFIG.guideSubtitle,
    serviceGroups: (
      config.serviceGroups.length > 0 ? config.serviceGroups : DEFAULT_SITE_CONFIG.serviceGroups
    )
      .slice(0, LIMITS.SERVICE_GROUPS_MAX)
      .map((g, gIdx) => ({
        id: clampStr(g.id, 40, `group-${gIdx + 1}`) || `group-${gIdx + 1}`,
        number: clampStr(g.number, 8, `0${gIdx + 1}`) || `0${gIdx + 1}`,
        categoryKey: clampStr(g.categoryKey, 50, '서비스') || '서비스',
        title: clampStr(g.title, 100, '서비스 그룹') || '서비스 그룹',
        subtitle: clampStr(g.subtitle, 300, '') || '',
        tint: g.tint || 'slate',
        items: (g.items.length > 0 ? g.items : DEFAULT_SITE_CONFIG.serviceGroups[0].items)
          .slice(0, 8)
          .map((it, iIdx) => ({
            id: clampStr(it.id, 40, `item-${gIdx}-${iIdx}`) || `item-${gIdx}-${iIdx}`,
            title: clampStr(it.title, 100, '세부 항목') || '세부 항목',
            summary: clampStr(it.summary, 300, '') || '',
            outcome: clampStr(it.outcome, 120, '') || '',
            inquiryCategory: clampStr(it.inquiryCategory, 80, g.categoryKey) || g.categoryKey,
          })),
      })),
    pricingTitle:
      clampStr(config.pricingTitle, 140, DEFAULT_SITE_CONFIG.pricingTitle) ||
      DEFAULT_SITE_CONFIG.pricingTitle,
    pricingSubtitle:
      clampStr(config.pricingSubtitle, 360, DEFAULT_SITE_CONFIG.pricingSubtitle) ||
      DEFAULT_SITE_CONFIG.pricingSubtitle,
    pricingTypes: (
      Array.isArray(config.pricingTypes) && config.pricingTypes.length > 0
        ? config.pricingTypes
        : DEFAULT_SITE_CONFIG.pricingTypes
    )
      .slice(0, LIMITS.PRICING_TYPES_MAX)
      .map((pt, ptIdx) => ({
        id: clampStr(pt.id, 40, `type-${ptIdx + 1}`) || `type-${ptIdx + 1}`,
        code: clampStr(pt.code, 20, `Type ${ptIdx + 1}`) || `Type ${ptIdx + 1}`,
        label: clampStr(pt.label, 60, '타입') || '타입',
        title: clampStr(pt.title, 120, '비용 안내') || '비용 안내',
        description: clampStr(pt.description, 320, '') || '',
        enabled: pt.enabled !== false,
        tiers: (
          Array.isArray(pt.tiers) && pt.tiers.length > 0
            ? pt.tiers
            : DEFAULT_SITE_CONFIG.pricingTypes[0].tiers
        )
          .slice(0, 5)
          .map((t, tIdx) => ({
            id: clampStr(t.id, 40, `tier-${ptIdx}-${tIdx}`) || `tier-${ptIdx}-${tIdx}`,
            name: clampStr(t.name, 60, `Stage ${tIdx + 1}`) || `Stage ${tIdx + 1}`,
            workload: clampStr(t.workload, 140, '') || '',
            price: clampStr(t.price, 40, '별도 협의') || '별도 협의',
            unit: clampStr(t.unit, 80, '') || '',
            recommended: Boolean(t.recommended),
            features: (Array.isArray(t.features) && t.features.length > 0 ? t.features : ['맞춤 구성'])
              .slice(0, 8)
              .map((f) => clampStr(f, 160, '맞춤 구성') || '맞춤 구성'),
            inquiryCategory: clampStr(t.inquiryCategory, 80, '기타 문의') || '기타 문의',
          })),
      })),
    portfolioTitle:
      clampStr(config.portfolioTitle, 140, DEFAULT_SITE_CONFIG.portfolioTitle) ||
      DEFAULT_SITE_CONFIG.portfolioTitle,
    portfolioSubtitle:
      clampStr(config.portfolioSubtitle, 360, DEFAULT_SITE_CONFIG.portfolioSubtitle) ||
      DEFAULT_SITE_CONFIG.portfolioSubtitle,
    caseStudies: (
      config.caseStudies.length > 0 ? config.caseStudies : DEFAULT_SITE_CONFIG.caseStudies
    )
      .slice(0, LIMITS.CASE_STUDIES_MAX)
      .map((c, idx) => ({
        id: clampStr(c.id, 40, `case-${idx + 1}`) || `case-${idx + 1}`,
        category: clampStr(c.category, 80, '프로젝트') || '프로젝트',
        title: clampStr(c.title, 140, '구축 사례') || '구축 사례',
        metric: clampStr(c.metric, 100, '') || '',
        summary: clampStr(c.summary, 400, '') || '',
        imageUrl: clampStr(c.imageUrl, 500, ''),
      })),
    aboutTitle:
      clampStr(config.aboutTitle, 140, DEFAULT_SITE_CONFIG.aboutTitle) ||
      DEFAULT_SITE_CONFIG.aboutTitle,
    aboutDescription:
      clampStr(config.aboutDescription, 1200, DEFAULT_SITE_CONFIG.aboutDescription) ||
      DEFAULT_SITE_CONFIG.aboutDescription,
    aboutHighlights: (
      config.aboutHighlights.length > 0 ? config.aboutHighlights : DEFAULT_SITE_CONFIG.aboutHighlights
    )
      .slice(0, LIMITS.ABOUT_HIGHLIGHTS_MAX)
      .map((h) => clampStr(h, 200, '핵심 역량') || '핵심 역량'),
    processSteps: (
      config.processSteps.length > 0 ? config.processSteps : DEFAULT_SITE_CONFIG.processSteps
    )
      .slice(0, LIMITS.PROCESS_STEPS_MAX)
      .map((p, idx) => ({
        step: clampStr(p.step, 8, `0${idx + 1}`) || `0${idx + 1}`,
        title: clampStr(p.title, 80, '진행 단계') || '진행 단계',
        description: clampStr(p.description, 300, '') || '',
      })),
    contactTitle:
      clampStr(config.contactTitle, 140, DEFAULT_SITE_CONFIG.contactTitle) ||
      DEFAULT_SITE_CONFIG.contactTitle,
    contactSubtitle:
      clampStr(config.contactSubtitle, 360, DEFAULT_SITE_CONFIG.contactSubtitle) ||
      DEFAULT_SITE_CONFIG.contactSubtitle,
    contactImageUrl: clampStr(config.contactImageUrl, 500, ''),
    inquiryCategories: (
      config.inquiryCategories.length > 0
        ? config.inquiryCategories
        : DEFAULT_SITE_CONFIG.inquiryCategories
    )
      .slice(0, LIMITS.INQUIRY_CATEGORIES_MAX)
      .map((c) => clampStr(c, LIMITS.CATEGORY_MAX, '기타 문의') || '기타 문의'),
    privacyPolicyTitle:
      clampStr(config.privacyPolicyTitle, 140, DEFAULT_SITE_CONFIG.privacyPolicyTitle) ||
      DEFAULT_SITE_CONFIG.privacyPolicyTitle,
    privacyPolicyContent:
      clampStr(
        config.privacyPolicyContent,
        LIMITS.PRIVACY_POLICY_MAX,
        DEFAULT_SITE_CONFIG.privacyPolicyContent
      ) || DEFAULT_SITE_CONFIG.privacyPolicyContent,
    privacyPolicyVersion:
      clampStr(config.privacyPolicyVersion, 30, DEFAULT_SITE_CONFIG.privacyPolicyVersion) ||
      DEFAULT_SITE_CONFIG.privacyPolicyVersion,
    footerCompanyName:
      clampStr(config.footerCompanyName, 80, DEFAULT_SITE_CONFIG.footerCompanyName) ||
      DEFAULT_SITE_CONFIG.footerCompanyName,
    footerCeo:
      clampStr(config.footerCeo, 40, DEFAULT_SITE_CONFIG.footerCeo) ||
      DEFAULT_SITE_CONFIG.footerCeo,
    footerBizNumber:
      clampStr(config.footerBizNumber, 40, DEFAULT_SITE_CONFIG.footerBizNumber) ||
      DEFAULT_SITE_CONFIG.footerBizNumber,
    footerEcommerceNumber:
      clampStr(config.footerEcommerceNumber, 80, DEFAULT_SITE_CONFIG.footerEcommerceNumber) ||
      DEFAULT_SITE_CONFIG.footerEcommerceNumber,
    footerAddress:
      clampStr(config.footerAddress, 200, DEFAULT_SITE_CONFIG.footerAddress) ||
      DEFAULT_SITE_CONFIG.footerAddress,
    footerPhone:
      clampStr(config.footerPhone, 40, DEFAULT_SITE_CONFIG.footerPhone) ||
      DEFAULT_SITE_CONFIG.footerPhone,
    footerEmail:
      clampStr(config.footerEmail, 120, DEFAULT_SITE_CONFIG.footerEmail) ||
      DEFAULT_SITE_CONFIG.footerEmail,
    footerPrivacyOfficer:
      clampStr(config.footerPrivacyOfficer, 60, DEFAULT_SITE_CONFIG.footerPrivacyOfficer) ||
      DEFAULT_SITE_CONFIG.footerPrivacyOfficer,
    socialInstagramUrl: clampStr(config.socialInstagramUrl, 300, ''),
    socialYoutubeUrl: clampStr(config.socialYoutubeUrl, 300, ''),
    socialBlogUrl: clampStr(config.socialBlogUrl, 300, ''),
  };
}

export async function loadSiteConfig(): Promise<SiteConfig> {
  const path = `${SITE_CONFIG_COLLECTION}/${SITE_CONFIG_DOC_ID}`;
  try {
    const snap = await getDoc(doc(db, SITE_CONFIG_COLLECTION, SITE_CONFIG_DOC_ID));
    if (!snap.exists()) {
      return DEFAULT_SITE_CONFIG;
    }
    const raw = snap.data() as Partial<SiteConfig>;
    return {
      ...DEFAULT_SITE_CONFIG,
      ...raw,
      logoOnlyMode: Boolean(raw.logoOnlyMode),
      navItems:
        Array.isArray(raw.navItems) && raw.navItems.length > 0
          ? raw.navItems
          : DEFAULT_SITE_CONFIG.navItems,
      metrics:
        Array.isArray(raw.metrics) && raw.metrics.length > 0
          ? raw.metrics
          : DEFAULT_SITE_CONFIG.metrics,
      partnerLogos:
        Array.isArray(raw.partnerLogos) && raw.partnerLogos.length > 0
          ? raw.partnerLogos
          : DEFAULT_SITE_CONFIG.partnerLogos,
      serviceGroups:
        Array.isArray(raw.serviceGroups) && raw.serviceGroups.length > 0
          ? raw.serviceGroups
          : DEFAULT_SITE_CONFIG.serviceGroups,
      pricingTypes:
        Array.isArray(raw.pricingTypes) && raw.pricingTypes.length > 0
          ? raw.pricingTypes
          : DEFAULT_SITE_CONFIG.pricingTypes,
      caseStudies:
        Array.isArray(raw.caseStudies) && raw.caseStudies.length > 0
          ? raw.caseStudies
          : DEFAULT_SITE_CONFIG.caseStudies,
      aboutHighlights:
        Array.isArray(raw.aboutHighlights) && raw.aboutHighlights.length > 0
          ? raw.aboutHighlights
          : DEFAULT_SITE_CONFIG.aboutHighlights,
      processSteps:
        Array.isArray(raw.processSteps) && raw.processSteps.length > 0
          ? raw.processSteps
          : DEFAULT_SITE_CONFIG.processSteps,
      inquiryCategories:
        Array.isArray(raw.inquiryCategories) && raw.inquiryCategories.length > 0
          ? raw.inquiryCategories
          : DEFAULT_SITE_CONFIG.inquiryCategories,
      contactImageUrl:
        typeof raw.contactImageUrl === 'string' && raw.contactImageUrl.trim().length > 0
          ? raw.contactImageUrl
          : DEFAULT_SITE_CONFIG.contactImageUrl,
      socialInstagramUrl:
        typeof raw.socialInstagramUrl === 'string'
          ? raw.socialInstagramUrl
          : DEFAULT_SITE_CONFIG.socialInstagramUrl,
      socialYoutubeUrl:
        typeof raw.socialYoutubeUrl === 'string'
          ? raw.socialYoutubeUrl
          : DEFAULT_SITE_CONFIG.socialYoutubeUrl,
      socialBlogUrl:
        typeof raw.socialBlogUrl === 'string'
          ? raw.socialBlogUrl
          : DEFAULT_SITE_CONFIG.socialBlogUrl,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveSiteConfig(config: SiteConfig, userUid: string): Promise<SiteConfig> {
  const path = `${SITE_CONFIG_COLLECTION}/${SITE_CONFIG_DOC_ID}`;
  const sanitized = sanitizeSiteConfig(config);
  try {
    await setDoc(doc(db, SITE_CONFIG_COLLECTION, SITE_CONFIG_DOC_ID), {
      ...sanitized,
      updatedAt: serverTimestamp(),
      updatedBy: userUid,
    });
    return sanitized;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Records a single daily homepage visit per browser session (quota-efficient atomic +1).
 */
export async function recordPageVisit(): Promise<void> {
  const dateId = getTodayDateId();
  const sessionKey = `ateam_visit_logged_${dateId}`;
  try {
    if (sessionStorage.getItem(sessionKey) === '1') {
      return;
    }
    sessionStorage.setItem(sessionKey, '1');
  } catch {
    // Proceed even if sessionStorage is unavailable
  }

  const path = `${VISITOR_STATS_COLLECTION}/${dateId}`;
  try {
    await setDoc(
      doc(db, VISITOR_STATS_COLLECTION, dateId),
      {
        date: dateId,
        views: increment(1),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch {
    // Non-blocking background analytics — never disrupt public visitor rendering
  }
}

export async function fetchVisitorStats(maxDays = 30): Promise<VisitorStat[]> {
  try {
    const q = query(
      collection(db, VISITOR_STATS_COLLECTION),
      orderBy('date', 'desc'),
      orderBy(documentId(), 'desc'),
      limit(maxDays)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const updatedAt = data.updatedAt instanceof Timestamp ? data.updatedAt.toDate() : null;
      return {
        date: String(data.date || d.id),
        views: typeof data.views === 'number' ? data.views : 0,
        updatedAt,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, VISITOR_STATS_COLLECTION);
  }
}

export interface SubmitInquiryPayload {
  email: string;
  category: string;
  message: string;
  privacyAgreed: boolean;
  privacyPolicyVersion: string;
}

export async function submitInquiry(payload: SubmitInquiryPayload): Promise<string> {
  const email = payload.email.trim().slice(0, LIMITS.EMAIL_MAX);
  const category = payload.category.trim().slice(0, LIMITS.CATEGORY_MAX);
  const message = payload.message.trim().slice(0, LIMITS.MESSAGE_MAX);
  const privacyPolicyVersion = payload.privacyPolicyVersion.trim().slice(0, 30) || '2026-01';

  if (!EMAIL_REGEX.test(email)) {
    throw new Error('올바른 이메일 주소 형식을 입력해 주세요.');
  }
  if (!category) {
    throw new Error('문의 분야를 선택해 주세요.');
  }
  if (!message) {
    throw new Error('문의 내용을 입력해 주세요.');
  }
  if (!payload.privacyAgreed) {
    throw new Error('개인정보 수집 및 이용에 동의해 주세요.');
  }

  const inquiryId = `inq_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `${INQUIRIES_COLLECTION}/${inquiryId}`;

  try {
    await setDoc(doc(db, INQUIRIES_COLLECTION, inquiryId), {
      email,
      category,
      message,
      privacyAgreed: true,
      privacyPolicyVersion,
      status: 'new',
      adminNote: '',
      createdAt: serverTimestamp(),
    });
    return inquiryId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function checkIsAdmin(
  user: User | null
): Promise<{ isAdmin: boolean; isSuperAdmin: boolean }> {
  if (!user || !user.emailVerified) {
    return { isAdmin: false, isSuperAdmin: false };
  }
  if (user.email === ADMIN_BOOTSTRAP_EMAIL) {
    return { isAdmin: true, isSuperAdmin: true };
  }
  const path = `${ADMINS_COLLECTION}/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, ADMINS_COLLECTION, user.uid));
    return { isAdmin: snap.exists(), isSuperAdmin: false };
  } catch {
    return { isAdmin: false, isSuperAdmin: false };
  }
}

export async function fetchInquiries(maxItems = 100): Promise<Inquiry[]> {
  try {
    const q = query(
      collection(db, INQUIRIES_COLLECTION),
      orderBy('createdAt', 'desc'),
      orderBy(documentId(), 'desc'),
      limit(maxItems)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const createdAt = data.createdAt instanceof Timestamp ? data.createdAt.toDate() : null;
      const updatedAt = data.updatedAt instanceof Timestamp ? data.updatedAt.toDate() : null;
      return {
        id: d.id,
        email: String(data.email || ''),
        category: String(data.category || ''),
        message: String(data.message || ''),
        privacyAgreed: Boolean(data.privacyAgreed),
        privacyPolicyVersion: String(data.privacyPolicyVersion || ''),
        status: (data.status as InquiryStatus) || 'new',
        adminNote: String(data.adminNote || ''),
        createdAt,
        updatedAt,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, INQUIRIES_COLLECTION);
  }
}

export async function updateInquiryStatusAndNote(
  inquiryId: string,
  status: InquiryStatus,
  adminNote: string
): Promise<void> {
  const path = `${INQUIRIES_COLLECTION}/${inquiryId}`;
  try {
    await updateDoc(doc(db, INQUIRIES_COLLECTION, inquiryId), {
      status,
      adminNote: adminNote.trim().slice(0, LIMITS.ADMIN_NOTE_MAX),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteInquiry(inquiryId: string): Promise<void> {
  const path = `${INQUIRIES_COLLECTION}/${inquiryId}`;
  try {
    await deleteDoc(doc(db, INQUIRIES_COLLECTION, inquiryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
