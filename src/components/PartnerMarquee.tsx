import React from 'react';
import { PartnerLogo } from '../types/site';
import { Reveal } from './MotionPrimitives';
import { SafeImage } from './SafeImage';

interface PartnerMarqueeProps {
  title: string;
  logos: PartnerLogo[];
}

export const PartnerMarquee: React.FC<PartnerMarqueeProps> = ({ title, logos }) => {
  if (!logos || logos.length === 0) return null;

  // If the admin has registered actual logo images, display ONLY those uploaded logo images cleanly
  const imageOnlyLogos = logos.filter(
    (logo) => typeof logo.logoUrl === 'string' && logo.logoUrl.trim().length > 0
  );
  const activeLogos = imageOnlyLogos.length > 0 ? imageOnlyLogos : logos;

  // Repeat enough times so short logo sets (even 1-4 logos) scroll seamlessly without gaps
  const repeatCount = Math.max(2, Math.ceil(10 / activeLogos.length));
  const singleSet = Array.from({ length: repeatCount }, () => activeLogos).flat();
  const track = [...singleSet, ...singleSet];

  return (
    <section
      aria-label="주요 파트너사 로고"
      className="py-14 lg:py-16 border-t border-slate-200 dark:border-slate-800/80 bg-[#FAFAFA] dark:bg-[#0B0E14] overflow-hidden"
    >
      <div className="max-w-6xl mx-auto px-6 lg:px-8 mb-8">
        <Reveal>
          <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 text-center">
            {title}
          </p>
        </Reveal>
      </div>

      <div className="relative marquee-wrapper">
        {/* Soft left & right edge fade masks */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-32 z-10 bg-gradient-to-r from-[#FAFAFA] dark:from-[#0B0E14] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-32 z-10 bg-gradient-to-l from-[#FAFAFA] dark:from-[#0B0E14] to-transparent"
        />

        <div className="animate-ateam-marquee gap-5 items-center">
          {track.map((partner, index) => (
            <div
              key={`${partner.id}-${index}`}
              className="flex items-center justify-center h-[84px] px-7 rounded-xl bg-white dark:bg-[#131823] border border-slate-200/85 dark:border-slate-800 shrink-0 min-w-[188px]"
            >
              {partner.logoUrl ? (
                <SafeImage
                  src={partner.logoUrl}
                  alt={partner.name || '파트너 로고'}
                  fallbackTitle={partner.name || 'LOGO'}
                  className="max-h-12 max-w-[152px] w-auto h-auto object-contain"
                />
              ) : (
                <span className="text-sm font-bold tracking-wider text-slate-700 dark:text-slate-200 whitespace-nowrap select-none">
                  {partner.name}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
