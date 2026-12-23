import React, { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { PricingType } from '../types/site';
import { Reveal } from './MotionPrimitives';

interface PricingSectionProps {
  title: string;
  subtitle: string;
  pricingTypes: PricingType[];
  onSelectPlan: (inquiryCategory: string, planSummary: string) => void;
}

export const PricingSection: React.FC<PricingSectionProps> = ({
  title,
  subtitle,
  pricingTypes,
  onSelectPlan,
}) => {
  const visibleTypes = pricingTypes.filter((t) => t.enabled !== false);
  const [activeTypeId, setActiveTypeId] = useState<string>(
    visibleTypes[0]?.id || 'type-a'
  );

  if (visibleTypes.length === 0) return null;

  const currentType =
    visibleTypes.find((t) => t.id === activeTypeId) || visibleTypes[0];

  if (!currentType) return null;

  const gridColsCls =
    visibleTypes.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3';

  return (
    <section
      id="pricing"
      className="py-16 lg:py-24 border-t border-slate-200 dark:border-slate-800/80 bg-[#FAFAFA] dark:bg-[#0B0E14] scroll-mt-16"
    >
      <div className="max-w-6xl mx-auto px-6 lg:px-8">
        <Reveal className="max-w-3xl mb-10">
          <p className="text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA] mb-2">
            작업량 기준 투명 견적
          </p>
          <h2 className="text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 dark:text-white [text-wrap:balance] mb-3">
            {title}
          </h2>
          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {subtitle}
          </p>
        </Reveal>

        {/* Interactive Type Selector (only shown when 2+ types are enabled) */}
        {visibleTypes.length > 1 && (
          <Reveal delayMs={80} className="mb-8">
            <div
              role="tablist"
              aria-label="비용 타입 선택"
              className={`grid grid-cols-1 ${gridColsCls} gap-2.5 p-1.5 rounded-xl bg-slate-100 dark:bg-[#131823] border border-slate-200/80 dark:border-slate-800`}
            >
              {visibleTypes.map((type) => {
                const isActive = type.id === currentType.id;
                return (
                  <button
                    key={type.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTypeId(type.id)}
                    className={`px-4 py-3 rounded-lg text-left transition-all ${
                      isActive
                        ? 'bg-white dark:bg-[#1D4ED8] text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <span
                      className={`block text-[11px] font-mono font-semibold mb-0.5 ${
                        isActive
                          ? 'text-[#1D4ED8] dark:text-blue-100'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {type.code}
                    </span>
                    <span className="block text-sm font-bold whitespace-nowrap truncate">
                      {type.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </Reveal>
        )}

        {/* Selected Type Header */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-5 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-1">
              {currentType.title}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {currentType.description}
            </p>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
            VAT 별도 · 실제 작업 범위에 따라 최종 견적 확정
          </p>
        </div>

        {/* 3 Workload-Based Tiers */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {currentType.tiers.map((tier, idx) => (
            <Reveal
              key={tier.id}
              delayMs={idx * 90}
              variant={idx === 0 ? 'left' : idx === 2 ? 'right' : 'scale'}
              className="flex"
            >
              <div
                className={`w-full rounded-xl p-6 sm:p-7 flex flex-col justify-between border transition-transform duration-200 hover:-translate-y-0.5 ${
                  tier.recommended
                    ? 'bg-white dark:bg-[#131823] border-[#1D4ED8] dark:border-[#3B82F6] ring-1 ring-[#1D4ED8]/15 dark:ring-[#3B82F6]/20'
                    : 'bg-white dark:bg-[#131823] border-slate-200 dark:border-slate-800'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <p className="text-xs font-mono font-semibold text-[#1D4ED8] dark:text-[#60A5FA]">
                      {tier.name}
                    </p>
                    {tier.recommended && (
                      <span className="text-xs font-semibold text-[#1D4ED8] dark:text-[#60A5FA]">
                        가장 많이 선택
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-snug min-h-[2.5rem] mb-5">
                    {tier.workload}
                  </p>

                  <div className="pb-5 mb-5 border-b border-slate-100 dark:border-slate-800">
                    <p className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white font-mono tabular-nums">
                      {tier.price}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {tier.unit}
                    </p>
                  </div>

                  <ul className="space-y-3 mb-7">
                    {tier.features.map((feat, fIdx) => (
                      <li
                        key={fIdx}
                        className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed"
                      >
                        <Check className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA] mt-0.5 shrink-0" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onSelectPlan(
                      tier.inquiryCategory,
                      `[${currentType.label} - ${tier.name} (${tier.price})] 작업량 기준 맞춤 견적 상담을 요청합니다.\n현재 상황: `
                    )
                  }
                  className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap ${
                    tier.recommended
                      ? 'bg-[#1D4ED8] hover:bg-[#1E40AF] text-white'
                      : 'bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white'
                  }`}
                >
                  <span>이 단계로 견적 문의</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};
