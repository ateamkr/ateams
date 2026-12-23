import React, { useState, useMemo } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Menu,
  Moon,
  Sun,
  X,
} from 'lucide-react';
import { ServiceTint, SiteConfig } from '../types/site';
import { SafeImage } from './SafeImage';
import { ContactSection } from './ContactSection';
import { PrivacyPolicyModal } from './PrivacyPolicyModal';
import { PartnerMarquee } from './PartnerMarquee';
import { PricingSection } from './PricingSection';
import { SocialChannelLinks } from './SocialChannelLinks';
import {
  AnimatedMetricValue,
  HeroAnimatedHeadline,
  Reveal,
  ScrollParallax,
} from './MotionPrimitives';

interface OnePageSiteProps {
  config: SiteConfig;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenAdmin: () => void;
  isSignedIn: boolean;
  isAdmin: boolean;
}

const TINT_STYLES: Record<
  ServiceTint,
  {
    wrapper: string;
    number: string;
    cardHover: string;
  }
> = {
  cobalt: {
    wrapper:
      'bg-[#F4F7FC] dark:bg-[#101726] border-slate-200/90 dark:border-slate-800',
    number: 'text-[#1D4ED8] dark:text-[#60A5FA]',
    cardHover: 'hover:border-[#1D4ED8]/40 dark:hover:border-[#60A5FA]/40',
  },
  emerald: {
    wrapper:
      'bg-[#F3F8F5] dark:bg-[#0F1B18] border-slate-200/90 dark:border-slate-800',
    number: 'text-emerald-700 dark:text-emerald-400',
    cardHover: 'hover:border-emerald-600/40 dark:hover:border-emerald-400/40',
  },
  amber: {
    wrapper:
      'bg-[#FAF7F2] dark:bg-[#1B1710] border-slate-200/90 dark:border-slate-800',
    number: 'text-amber-700 dark:text-amber-400',
    cardHover: 'hover:border-amber-600/40 dark:hover:border-amber-400/40',
  },
  slate: {
    wrapper:
      'bg-[#F4F5F7] dark:bg-[#14171F] border-slate-200/90 dark:border-slate-800',
    number: 'text-slate-700 dark:text-slate-300',
    cardHover: 'hover:border-slate-400 dark:hover:border-slate-600',
  },
};

export const OnePageSite: React.FC<OnePageSiteProps> = ({
  config,
  darkMode,
  onToggleDarkMode,
  onOpenAdmin,
  isSignedIn,
  isAdmin,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [selectedInquiryCategory, setSelectedInquiryCategory] = useState<string>(
    config.inquiryCategories[0] || 'AI 시스템 구축'
  );
  const [prefillMessage, setPrefillMessage] = useState<string>('');
  const [privacyModalOpen, setPrivacyModalOpen] = useState(false);

  const filterCategories = useMemo(
    () => [
      { key: 'ALL', label: '전체 보기' },
      ...config.serviceGroups.map((g) => ({
        key: g.categoryKey,
        label: g.categoryKey,
      })),
    ],
    [config.serviceGroups]
  );

  const filteredGroups = useMemo(() => {
    return config.serviceGroups.filter(
      (group) => activeCategory === 'ALL' || group.categoryKey === activeCategory
    );
  }, [config.serviceGroups, activeCategory]);

  const handleSelectServiceToContact = (
    inquiryCategory: string,
    planNote?: string
  ) => {
    setSelectedInquiryCategory(inquiryCategory);
    if (planNote) {
      setPrefillMessage(planNote);
    }
    const el = document.getElementById('contact');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div
      id="top"
      className="min-h-screen flex flex-col bg-[#FAFAFA] dark:bg-[#0B0E14] text-[#111827] dark:text-[#F3F4F6]"
    >
      {/* Top Bar: Clean 3-Zone Contract with Enlarged Logo & Social Channel Icons */}
      <header className="sticky top-0 z-40 bg-white/92 dark:bg-[#0B0E14]/92 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="max-w-6xl mx-auto px-6 lg:px-8 h-[72px] flex items-center justify-between gap-6">
          <a
            href="#top"
            aria-label={config.brandName}
            className="inline-flex items-center gap-3 text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            {config.logoOnlyMode && config.logoUrl ? (
              <SafeImage
                src={config.logoUrl}
                alt={`${config.brandName} 로고`}
                fallbackTitle={config.brandName}
                className="h-11 sm:h-12 w-auto max-w-[210px] object-contain shrink-0"
              />
            ) : (
              <>
                <SafeImage
                  src={config.logoUrl}
                  alt={`${config.brandName} 로고`}
                  fallbackTitle="A"
                  className="w-9 h-9 rounded-lg object-cover shrink-0"
                />
                <span>{config.brandName}</span>
              </>
            )}
          </a>

          <nav
            aria-label="주요 메뉴"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300"
          >
            {config.navItems.map((item) => (
              <a
                key={item.id}
                href={item.href}
                className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-slate-900 dark:hover:border-white"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <SocialChannelLinks
              instagramUrl={config.socialInstagramUrl}
              youtubeUrl={config.socialYoutubeUrl}
              blogUrl={config.socialBlogUrl}
              variant="header"
            />
            {(config.socialInstagramUrl || config.socialYoutubeUrl || config.socialBlogUrl) && (
              <span
                aria-hidden="true"
                className="hidden lg:block w-px h-4 bg-slate-200 dark:bg-slate-800"
              />
            )}
            <a
              href={config.headerCtaHref || '#contact'}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              {config.headerCtaLabel}
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? '메뉴 닫기' : '메뉴 열기'}
              className="md:hidden p-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F131C] px-6 py-4 space-y-2">
            {config.navItems.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-[#1D4ED8] dark:hover:text-[#60A5FA]"
              >
                {item.label}
              </a>
            ))}
            <SocialChannelLinks
              instagramUrl={config.socialInstagramUrl}
              youtubeUrl={config.socialYoutubeUrl}
              blogUrl={config.socialBlogUrl}
              variant="mobile"
            />
            <a
              href={config.headerCtaHref || '#contact'}
              onClick={() => setMobileMenuOpen(false)}
              className="mt-2 block w-full text-center px-4 py-2.5 rounded-lg bg-[#1D4ED8] text-white text-sm font-semibold"
            >
              {config.headerCtaLabel}
            </a>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* Hero Section with kinetic main headline animation & parallax frame */}
        <section className="pt-12 pb-16 lg:pt-20 lg:pb-20">
          <div className="max-w-6xl mx-auto px-6 lg:px-8">
            <div className="flex items-center justify-between gap-4 mb-8">
              <Reveal variant="left" delayMs={20}>
                <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
                  {config.heroKicker}
                </p>
              </Reveal>
              <button
                type="button"
                onClick={onToggleDarkMode}
                aria-label={darkMode ? '라이트 모드로 전환' : '다크 모드로 전환'}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131823] text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                <span>{darkMode ? '라이트' : '다크'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              <div className="lg:col-span-7 flex flex-col justify-between py-1">
                <div>
                  <HeroAnimatedHeadline
                    text={config.heroHeadline}
                    className="text-[clamp(2.1rem,4vw,3.4rem)] font-bold tracking-tight text-slate-900 dark:text-white leading-[1.2] mb-6"
                  />
                  <Reveal delayMs={320} yOffset={22}>
                    <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mb-8">
                      {config.heroSubheadline}
                    </p>
                  </Reveal>
                </div>

                <Reveal delayMs={420} yOffset={18}>
                  <div className="flex flex-wrap items-center gap-4 mb-8">
                    <a
                      href="#contact"
                      className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                    >
                      <span>{config.heroPrimaryCtaLabel}</span>
                      <ArrowRight className="w-4 h-4" />
                    </a>
                    <a
                      href="#pricing"
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-3.5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] transition-colors whitespace-nowrap"
                    >
                      <span>{config.heroSecondaryCtaLabel}</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </a>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400 pt-5 border-t border-slate-200 dark:border-slate-800">
                    <span>AI 업무 자동화</span>
                    <span aria-hidden="true">·</span>
                    <span>블로그·인스타·유튜브 자동화</span>
                    <span aria-hidden="true">·</span>
                    <span>네이버 공식 광고대행</span>
                    <span aria-hidden="true">·</span>
                    <span>쇼핑몰 제작 및 운영 대행</span>
                  </div>
                </Reveal>
              </div>

              <Reveal delayMs={180} variant="scale" className="lg:col-span-5">
                <ScrollParallax
                  strength={16}
                  className="h-full min-h-[280px] rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900"
                >
                  <SafeImage
                    src={config.heroImageUrl}
                    alt={`${config.brandName} AI 자동화 및 온라인 마케팅 스튜디오`}
                    fallbackTitle={config.brandName}
                    className="w-full h-full object-cover"
                  />
                </ScrollParallax>
              </Reveal>
            </div>

            {/* Full-width 4-Column Proof KPI Bar with Unmistakable 0-to-Target Counting Animation */}
            <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-4">
              {config.metrics.map((metric, idx) => (
                <Reveal key={metric.id} delayMs={100 + idx * 90} variant="scale">
                  <div className="h-full bg-white dark:bg-[#131823] border border-slate-200 dark:border-slate-800 hover:border-[#1D4ED8]/40 dark:hover:border-[#60A5FA]/40 rounded-xl p-5 transition-all duration-200 hover:-translate-y-1">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                      {metric.label}
                    </p>
                    <p className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white font-mono tabular-nums mb-1.5">
                      <AnimatedMetricValue
                        value={metric.value}
                        delayMs={idx * 140}
                        durationMs={1500}
                      />
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug">
                      {metric.context}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Purpose-Driven Navigator & Color-Tinted Service Blocks (Search Bar Removed) */}
        <section
          id="services"
          className="py-16 lg:py-24 border-t border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#0F131C] scroll-mt-16"
        >
          <div className="max-w-6xl mx-auto px-6 lg:px-8">
            <Reveal variant="left" className="max-w-3xl mb-10">
              <p className="text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA] mb-2">
                맞춤 솔루션 가이드
              </p>
              <h2 className="text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 dark:text-white [text-wrap:balance] mb-3">
                {config.guideTitle}
              </h2>
              <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {config.guideSubtitle}
              </p>
            </Reveal>

            <Reveal delayMs={80} className="mb-12">
              <div
                role="tablist"
                aria-label="서비스 카테고리 필터"
                className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-slate-100 dark:bg-[#131823] border border-slate-200/70 dark:border-slate-800"
              >
                {filterCategories.map((cat) => {
                  const isActive = activeCategory === cat.key;
                  return (
                    <button
                      key={cat.key}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveCategory(cat.key)}
                      className={`px-4 py-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'bg-white dark:bg-[#1D4ED8] text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            </Reveal>

            <div className="space-y-8">
              {filteredGroups.map((group, gIdx) => {
                const style = TINT_STYLES[group.tint] || TINT_STYLES.slate;
                return (
                  <Reveal
                    key={group.id}
                    variant={gIdx % 2 === 0 ? 'left' : 'right'}
                    delayMs={50}
                  >
                    <div
                      id={group.id}
                      className={`rounded-xl border p-6 sm:p-8 lg:p-10 scroll-mt-24 ${style.wrapper}`}
                    >
                      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 mb-6 border-b border-slate-200/80 dark:border-slate-800/80">
                        <div className="max-w-2xl">
                          <p className={`text-xs font-mono font-semibold mb-1.5 ${style.number}`}>
                            {group.number}. {group.categoryKey}
                          </p>
                          <h3 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white mb-2">
                            {group.title}
                          </h3>
                          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                            {group.subtitle}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            handleSelectServiceToContact(
                              group.items[0]?.inquiryCategory || group.categoryKey
                            )
                          }
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] transition-colors whitespace-nowrap shrink-0"
                        >
                          <span>이 영역 상담 요청하기</span>
                          <ArrowUpRight className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        {group.items.map((item, iIdx) => (
                          <Reveal key={item.id} delayMs={iIdx * 75} variant="up" className="flex">
                            <button
                              type="button"
                              onClick={() => handleSelectServiceToContact(item.inquiryCategory)}
                              className={`w-full group text-left bg-white dark:bg-[#0B0E14] border border-slate-200/90 dark:border-slate-800 rounded-lg p-6 flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 ${style.cardHover}`}
                            >
                              <div>
                                <h4 className="text-base font-semibold text-slate-900 dark:text-white group-hover:text-[#1D4ED8] dark:group-hover:text-[#60A5FA] transition-colors mb-2.5 leading-snug">
                                  {item.title}
                                </h4>
                                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-5">
                                  {item.summary}
                                </p>
                              </div>
                              <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2">
                                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                                  {item.outcome}
                                </span>
                                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#1D4ED8] dark:group-hover:text-[#60A5FA] group-hover:translate-x-0.5 transition-all shrink-0" />
                              </div>
                            </button>
                          </Reveal>
                        ))}
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* Pricing Section: 함께하기 비용 (A, B, C Types × 3 Workload Stages) */}
        <PricingSection
          title={config.pricingTitle}
          subtitle={config.pricingSubtitle}
          pricingTypes={config.pricingTypes}
          onSelectPlan={(category, note) => handleSelectServiceToContact(category, note)}
        />

        {/* Proof of Impact / Case Studies Section */}
        <section
          id="portfolio"
          className="py-16 lg:py-24 border-t border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#0F131C] scroll-mt-16"
        >
          <div className="max-w-6xl mx-auto px-6 lg:px-8">
            <Reveal variant="up" className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="max-w-2xl">
                <p className="text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA] mb-2">
                  실전 성과 기록
                </p>
                <h2 className="text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 dark:text-white [text-wrap:balance] mb-3">
                  {config.portfolioTitle}
                </h2>
                <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  {config.portfolioSubtitle}
                </p>
              </div>
              <a
                href="#contact"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] dark:text-[#60A5FA] hover:underline whitespace-nowrap shrink-0"
              >
                <span>유사 프로젝트 견적 문의</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </Reveal>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {config.caseStudies.map((study, idx) => {
                const isLead = idx === 0 && config.caseStudies.length >= 3;
                return (
                  <Reveal
                    key={study.id}
                    delayMs={idx * 90}
                    variant={isLead ? 'scale' : idx % 2 === 1 ? 'left' : 'right'}
                    className={isLead ? 'lg:col-span-12' : 'lg:col-span-6 flex'}
                  >
                    <article
                      className={`${
                        isLead
                          ? 'lg:grid lg:grid-cols-12'
                          : 'w-full flex flex-col'
                      } bg-[#FAFAFA] dark:bg-[#131823] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden`}
                    >
                      <ScrollParallax
                        strength={12}
                        className={
                          isLead
                            ? 'lg:col-span-6 aspect-[16/10] lg:aspect-auto lg:h-full bg-slate-100 dark:bg-slate-900'
                            : 'aspect-[4/3] bg-slate-100 dark:bg-slate-900'
                        }
                      >
                        <SafeImage
                          src={study.imageUrl}
                          alt={study.title}
                          fallbackTitle={study.category}
                          className="w-full h-full object-cover"
                        />
                      </ScrollParallax>
                      <div
                        className={`${
                          isLead
                            ? 'lg:col-span-6 p-7 lg:p-10 justify-center'
                            : 'p-6 sm:p-7 flex-1 justify-between'
                        } flex flex-col`}
                      >
                        <div>
                          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                            {study.category}
                          </p>
                          <h3 className="text-xl lg:text-2xl font-bold tracking-tight text-slate-900 dark:text-white leading-snug mb-3">
                            {study.title}
                          </h3>
                          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
                            {study.summary}
                          </p>
                        </div>
                        <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-4">
                          <span className="text-sm font-bold text-[#1D4ED8] dark:text-[#60A5FA] tabular-nums">
                            {study.metric}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleSelectServiceToContact(
                                config.inquiryCategories[0] || 'AI 시스템 구축'
                              )
                            }
                            className="text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white whitespace-nowrap shrink-0"
                          >
                            도입 문의 →
                          </button>
                        </div>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* About & 3-Step Execution Process Section */}
        <section
          id="about"
          className="py-16 lg:py-24 border-t border-slate-200 dark:border-slate-800/80 bg-[#F4F5F7] dark:bg-[#10141E] scroll-mt-16"
        >
          <div className="max-w-6xl mx-auto px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start mb-16">
              <Reveal variant="left" className="lg:col-span-6">
                <p className="text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA] mb-2">
                  에이특공대 운영 철학
                </p>
                <h2 className="text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 dark:text-white [text-wrap:balance] mb-5">
                  {config.aboutTitle}
                </h2>
                <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  {config.aboutDescription}
                </p>
              </Reveal>

              <Reveal
                variant="right"
                delayMs={100}
                className="lg:col-span-6 bg-white dark:bg-[#131823] border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8"
              >
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-5">
                  에이특공대가 약속하는 실행 기준
                </h3>
                <ul className="space-y-4">
                  {config.aboutHighlights.map((highlight, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-300 leading-relaxed"
                    >
                      <Check className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA] mt-1 shrink-0" />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {config.processSteps.map((step, idx) => (
                <Reveal key={step.step} delayMs={idx * 100} variant="up">
                  <div className="h-full bg-white dark:bg-[#131823] border border-slate-200 dark:border-slate-800 rounded-xl p-6 transition-transform duration-200 hover:-translate-y-0.5">
                    <p className="text-xs font-mono font-semibold text-[#1D4ED8] dark:text-[#60A5FA] mb-2">
                      Step {step.step}
                    </p>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                      {step.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Partner Company Logo Horizontal Rolling Section — Positioned Right Above Contact Section */}
        <PartnerMarquee
          title={config.partnerSectionTitle}
          logos={config.partnerLogos}
        />

        {/* Bottom Customer Inquiry Form with Image & Compact PIPA Checkbox */}
        <ContactSection
          config={config}
          selectedCategory={selectedInquiryCategory}
          prefillMessage={prefillMessage}
          onOpenPrivacyModal={() => setPrivacyModalOpen(true)}
        />
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-[#FAFAFA] dark:bg-[#0B0E14] py-12">
        <div className="max-w-6xl mx-auto px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-8 pb-8 border-b border-slate-200 dark:border-slate-800">
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-3 text-lg font-bold text-slate-900 dark:text-white">
                {config.logoOnlyMode && config.logoUrl ? (
                  <SafeImage
                    src={config.logoUrl}
                    alt={`${config.brandName} 로고`}
                    fallbackTitle={config.footerCompanyName}
                    className="h-10 w-auto max-w-[190px] object-contain"
                  />
                ) : (
                  <>
                    <SafeImage
                      src={config.logoUrl}
                      alt={`${config.brandName} 로고`}
                      fallbackTitle="A"
                      className="w-8 h-8 rounded-md object-cover"
                    />
                    <span>{config.footerCompanyName}</span>
                  </>
                )}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 leading-6 space-y-1">
                <p>
                  상호명: {config.footerCompanyName} · 대표자: {config.footerCeo} · 사업자등록번호:{' '}
                  {config.footerBizNumber} · 통신판매업신고: {config.footerEcommerceNumber}
                </p>
                <p>
                  주소: {config.footerAddress} · 대표전화: {config.footerPhone} · 이메일:{' '}
                  {config.footerEmail} · 개인정보관리책임자: {config.footerPrivacyOfficer}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:items-end gap-3 shrink-0">
              <SocialChannelLinks
                instagramUrl={config.socialInstagramUrl}
                youtubeUrl={config.socialYoutubeUrl}
                blogUrl={config.socialBlogUrl}
                variant="footer"
              />
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setPrivacyModalOpen(true)}
                  className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white dark:hover:bg-[#131823] transition-colors whitespace-nowrap"
                >
                  개인정보처리방침
                </button>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-500">
            <p>© {new Date().getFullYear()} {config.footerCompanyName}. All rights reserved.</p>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span>AI 시스템 구축 · 블로그·인스타·유튜브 자동화 · 네이버 광고대행 · 쇼핑몰 운영 대행</span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">|</span>
              <button
                type="button"
                onClick={onOpenAdmin}
                className="text-[11px] font-medium text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:underline transition-colors whitespace-nowrap"
              >
                {isSignedIn && isAdmin ? '관리자' : '관리자 로그인'}
              </button>
            </div>
          </div>
        </div>
      </footer>

      <PrivacyPolicyModal
        isOpen={privacyModalOpen}
        onClose={() => setPrivacyModalOpen(false)}
        title={config.privacyPolicyTitle}
        content={config.privacyPolicyContent}
        version={config.privacyPolicyVersion}
      />
    </div>
  );
};
