export interface NavItem {
  id: string;
  label: string;
  href: string;
}

export interface MetricItem {
  id: string;
  label: string;
  value: string;
  context: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  summary: string;
  outcome: string;
  inquiryCategory: string;
}

export type ServiceTint = 'cobalt' | 'slate' | 'emerald' | 'amber';

export interface ServiceGroup {
  id: string;
  number: string;
  categoryKey: string;
  title: string;
  subtitle: string;
  tint: ServiceTint;
  items: ServiceItem[];
}

export interface CaseStudy {
  id: string;
  category: string;
  title: string;
  metric: string;
  summary: string;
  imageUrl: string;
}

export interface ProcessStep {
  step: string;
  title: string;
  description: string;
}

export interface PartnerLogo {
  id: string;
  name: string;
  sector: string;
  logoUrl?: string;
}

export interface PricingTier {
  id: string;
  name: string;
  workload: string;
  price: string;
  unit: string;
  recommended?: boolean;
  features: string[];
  inquiryCategory: string;
}

export interface PricingType {
  id: string;
  code: string;
  label: string;
  title: string;
  description: string;
  enabled?: boolean;
  tiers: PricingTier[];
}

export interface SiteConfig {
  brandName: string;
  logoUrl: string;
  logoOnlyMode: boolean;
  headerCtaLabel: string;
  headerCtaHref: string;
  navItems: NavItem[];
  heroKicker: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroPrimaryCtaLabel: string;
  heroSecondaryCtaLabel: string;
  heroImageUrl: string;
  metrics: MetricItem[];
  partnerSectionTitle: string;
  partnerLogos: PartnerLogo[];
  guideTitle: string;
  guideSubtitle: string;
  serviceGroups: ServiceGroup[];
  pricingTitle: string;
  pricingSubtitle: string;
  pricingTypes: PricingType[];
  portfolioTitle: string;
  portfolioSubtitle: string;
  caseStudies: CaseStudy[];
  aboutTitle: string;
  aboutDescription: string;
  aboutHighlights: string[];
  processSteps: ProcessStep[];
  contactTitle: string;
  contactSubtitle: string;
  contactImageUrl: string;
  inquiryCategories: string[];
  privacyPolicyTitle: string;
  privacyPolicyContent: string;
  privacyPolicyVersion: string;
  footerCompanyName: string;
  footerCeo: string;
  footerBizNumber: string;
  footerEcommerceNumber: string;
  footerAddress: string;
  footerPhone: string;
  footerEmail: string;
  footerPrivacyOfficer: string;
  socialInstagramUrl: string;
  socialYoutubeUrl: string;
  socialBlogUrl: string;
}

export type InquiryStatus = 'new' | 'in_progress' | 'completed';

export interface Inquiry {
  id: string;
  email: string;
  category: string;
  message: string;
  privacyAgreed: boolean;
  privacyPolicyVersion: string;
  status: InquiryStatus;
  adminNote: string;
  createdAt: Date | null;
  updatedAt?: Date | null;
}

export interface VisitorStat {
  date: string;
  views: number;
  updatedAt: Date | null;
}

// Validation constants synchronized verbatim with firebase-blueprint.json & firestore.rules
export const EMAIL_REGEX = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;

export const LIMITS = {
  EMAIL_MAX: 160,
  CATEGORY_MAX: 80,
  MESSAGE_MAX: 2000,
  ADMIN_NOTE_MAX: 1000,
  NAV_ITEMS_MAX: 8,
  METRICS_MAX: 6,
  PARTNER_LOGOS_MAX: 20,
  SERVICE_GROUPS_MAX: 8,
  PRICING_TYPES_MAX: 5,
  CASE_STUDIES_MAX: 8,
  ABOUT_HIGHLIGHTS_MAX: 6,
  PROCESS_STEPS_MAX: 6,
  INQUIRY_CATEGORIES_MAX: 10,
  PRIVACY_POLICY_MAX: 8000,
} as const;
