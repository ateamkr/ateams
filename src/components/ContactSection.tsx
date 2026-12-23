import React, { useState, useEffect } from 'react';
import { CheckCircle2, Mail, Send, AlertCircle } from 'lucide-react';
import { EMAIL_REGEX, LIMITS, SiteConfig } from '../types/site';
import { submitInquiry } from '../lib/siteService';
import { SafeImage } from './SafeImage';
import { Reveal, ScrollParallax } from './MotionPrimitives';

interface ContactSectionProps {
  config: SiteConfig;
  selectedCategory: string;
  prefillMessage?: string;
  onOpenPrivacyModal: () => void;
}

export const ContactSection: React.FC<ContactSectionProps> = ({
  config,
  selectedCategory,
  prefillMessage = '',
  onOpenPrivacyModal,
}) => {
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState(
    selectedCategory || config.inquiryCategories[0] || 'AI 시스템 구축'
  );
  const [message, setMessage] = useState('');
  const [privacyAgreed, setPrivacyAgreed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (selectedCategory) {
      setCategory(selectedCategory);
    }
  }, [selectedCategory]);

  useEffect(() => {
    if (prefillMessage) {
      setMessage(prefillMessage);
      setSubmittedEmail(null);
    }
  }, [prefillMessage]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setErrorMsg('회신받으실 올바른 이메일 주소를 입력해 주세요.');
      return;
    }
    if (!trimmedMessage) {
      setErrorMsg('현재 고민 중인 업무나 프로젝트 내용을 간략히 적어 주세요.');
      return;
    }
    if (!privacyAgreed) {
      setErrorMsg('개인정보 수집 및 이용 동의 체크박스를 선택해 주세요.');
      return;
    }

    setSubmitting(true);
    try {
      await submitInquiry({
        email: trimmedEmail,
        category,
        message: trimmedMessage,
        privacyAgreed,
        privacyPolicyVersion: config.privacyPolicyVersion,
      });
      setSubmittedEmail(trimmedEmail);
      setEmail('');
      setMessage('');
      setPrivacyAgreed(false);
    } catch (err) {
      const text = err instanceof Error ? err.message : '문의 접수 중 오류가 발생했습니다.';
      if (text.includes('Quota exceeded')) {
        setErrorMsg('일일 요청 한도에 도달했습니다. 이메일(a-teams@naver.com)로 직접 문의해 주세요.');
      } else if (text.includes('Missing or insufficient permissions')) {
        setErrorMsg('입력 형식을 다시 확인해 주세요. 이메일과 필수 동의 항목이 필요합니다.');
      } else {
        setErrorMsg(text);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="py-20 lg:py-24 border-t border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#0F131C] scroll-mt-16"
    >
      <div className="max-w-6xl mx-auto px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          {/* Left column: editorial copy + visual image */}
          <Reveal variant="left" className="lg:col-span-5 flex flex-col justify-between gap-6">
            <div>
              <p className="text-xs font-medium tracking-wide text-[#1D4ED8] dark:text-[#60A5FA] mb-3">
                고객 문의 · 이메일 전용 접수
              </p>
              <h2 className="text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight [text-wrap:balance] mb-4">
                {config.contactTitle}
              </h2>
              <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
                {config.contactSubtitle}
              </p>

              <div className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 tabular-nums">
                <Mail className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA] shrink-0" />
                <span>
                  {config.footerEmail} · {config.footerPhone}
                </span>
              </div>
            </div>

            <ScrollParallax
              strength={12}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 aspect-[4/3]"
            >
              <SafeImage
                src={config.contactImageUrl}
                alt="에이특공대 프로젝트 상담 및 무료 진단 데스크"
                fallbackTitle={config.contactTitle}
                className="w-full h-full object-cover"
              />
            </ScrollParallax>
          </Reveal>

          {/* Right column: minimalist validated inquiry form with compact PIPA consent */}
          <Reveal delayMs={90} className="lg:col-span-7 flex">
            <div className="w-full bg-[#FAFAFA] dark:bg-[#131823] border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 flex flex-col justify-center">
              {submittedEmail ? (
                <div className="py-10 text-center">
                  <div className="w-12 h-12 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
                    문의가 정상적으로 접수되었습니다
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-md mx-auto mb-6">
                    입력해 주신 <span className="font-semibold text-slate-900 dark:text-white">{submittedEmail}</span> 이메일 주소로 내용 검토 후 영업일 24시간 내에 회신드리겠습니다.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmittedEmail(null)}
                    className="px-5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                  >
                    추가 문의 작성하기
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  {/* Email only personal identifier */}
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2"
                    >
                      회신받을 이메일 주소 <span className="text-red-600 dark:text-red-400">*</span>
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      maxLength={LIMITS.EMAIL_MAX}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@company.co.kr"
                      autoComplete="email"
                      className="w-full px-4 py-3 rounded-lg bg-white dark:bg-[#0B0E14] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/30 focus:border-[#1D4ED8] transition-colors"
                    />
                  </div>

                  {/* Category selector */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2">
                      문의 분야 선택 <span className="text-red-600 dark:text-red-400">*</span>
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {config.inquiryCategories.map((cat) => {
                        const active = category === cat;
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setCategory(cat)}
                            className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                              active
                                ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                                : 'bg-white dark:bg-[#0B0E14] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-500'
                            }`}
                          >
                            {cat}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Inquiry message */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label
                        htmlFor="contact-message"
                        className="block text-sm font-semibold text-slate-900 dark:text-slate-100"
                      >
                        문의 및 진단 요청 내용 <span className="text-red-600 dark:text-red-400">*</span>
                      </label>
                      <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {message.length} / {LIMITS.MESSAGE_MAX}
                      </span>
                    </div>
                    <textarea
                      id="contact-message"
                      required
                      rows={5}
                      maxLength={LIMITS.MESSAGE_MAX}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="예: 현재 스마트스토어와 자사몰을 운영 중입니다. 네이버 광고 효율 개선과 블로그·인스타 자동 발행 시스템 구축 비용 및 일정이 궁금합니다."
                      className="w-full px-4 py-3 rounded-lg bg-white dark:bg-[#0B0E14] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/30 focus:border-[#1D4ED8] transition-colors resize-y"
                    />
                  </div>

                  {/* Streamlined Korean PIPA Consent: ONLY required checkbox + full policy modal button */}
                  <div className="flex items-center justify-between gap-3 px-4 py-3.5 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#0B0E14]">
                    <label className="flex items-center gap-2.5 cursor-pointer select-none min-w-0">
                      <input
                        type="checkbox"
                        checked={privacyAgreed}
                        onChange={(e) => setPrivacyAgreed(e.target.checked)}
                        className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 text-[#1D4ED8] focus:ring-[#1D4ED8] shrink-0"
                      />
                      <span className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200">
                        <span className="text-[#1D4ED8] dark:text-[#60A5FA] font-semibold">[필수]</span>{' '}
                        개인정보 수집 및 이용 동의
                      </span>
                    </label>
                    <button
                      type="button"
                      onClick={onOpenPrivacyModal}
                      className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] underline underline-offset-2 whitespace-nowrap shrink-0"
                    >
                      전문 보기
                    </button>
                  </div>

                  {errorMsg && (
                    <div
                      role="alert"
                      className="flex items-center gap-2.5 px-4 py-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-xs sm:text-sm text-red-700 dark:text-red-300"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 text-white text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    <Send className="w-4 h-4" />
                    {submitting ? '문의 접수 중...' : '이메일로 무료 진단 문의 보내기'}
                  </button>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
};
