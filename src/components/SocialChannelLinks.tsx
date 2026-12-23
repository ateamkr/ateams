import React from 'react';

interface SocialChannelLinksProps {
  instagramUrl?: string;
  youtubeUrl?: string;
  blogUrl?: string;
  variant?: 'header' | 'mobile' | 'footer';
}

/**
 * Safely normalizes external social URLs and blocks unsafe protocols (e.g. javascript:, data:).
 */
export function toSafeExternalUrl(raw?: string): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

const InstagramIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
    <circle cx="12" cy="12" r="4.3" />
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
  </svg>
);

const YoutubeIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <rect x="2" y="5" width="20" height="14" rx="4" />
    <polygon points="10,9.2 15.6,12 10,14.8" fill="currentColor" stroke="none" />
  </svg>
);

const NaverBlogIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <rect
      x="2.5"
      y="3.5"
      width="19"
      height="15"
      rx="3.8"
      stroke="currentColor"
      strokeWidth="1.9"
    />
    <path
      d="M9.5 18.5L12 21.3L14.5 18.5"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <text
      x="12"
      y="13.8"
      textAnchor="middle"
      fill="currentColor"
      fontSize="8.8"
      fontWeight="800"
      fontFamily="system-ui, -apple-system, sans-serif"
    >
      B
    </text>
  </svg>
);

export const SocialChannelLinks: React.FC<SocialChannelLinksProps> = ({
  instagramUrl,
  youtubeUrl,
  blogUrl,
  variant = 'header',
}) => {
  const items = [
    {
      key: 'instagram',
      label: '인스타그램',
      href: toSafeExternalUrl(instagramUrl),
      Icon: InstagramIcon,
      hoverCls:
        'hover:text-[#E1306C] hover:border-[#E1306C]/40 hover:bg-[#E1306C]/5 dark:hover:text-[#F472B6]',
    },
    {
      key: 'youtube',
      label: '유튜브',
      href: toSafeExternalUrl(youtubeUrl),
      Icon: YoutubeIcon,
      hoverCls:
        'hover:text-[#DC2626] hover:border-[#DC2626]/40 hover:bg-[#DC2626]/5 dark:hover:text-[#F87171]',
    },
    {
      key: 'blog',
      label: '네이버 블로그',
      href: toSafeExternalUrl(blogUrl),
      Icon: NaverBlogIcon,
      hoverCls:
        'hover:text-[#03C75A] hover:border-[#03C75A]/40 hover:bg-[#03C75A]/5 dark:hover:text-[#34D399]',
    },
  ].filter((item): item is typeof item & { href: string } => Boolean(item.href));

  if (items.length === 0) return null;

  if (variant === 'header') {
    return (
      <div className="hidden lg:flex items-center gap-1" aria-label="공식 SNS 채널">
        {items.map(({ key, label, href, Icon, hoverCls }) => (
          <a
            key={key}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            title={label}
            className={`w-8 h-8 inline-flex items-center justify-center rounded-lg border border-transparent text-slate-500 dark:text-slate-400 transition-colors ${hoverCls}`}
          >
            <Icon className="w-[18px] h-[18px]" />
          </a>
        ))}
      </div>
    );
  }

  if (variant === 'mobile') {
    return (
      <div className="pt-3 mt-2 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2">
        {items.map(({ key, label, href, Icon, hoverCls }) => (
          <a
            key={key}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-600 dark:text-slate-300 transition-colors whitespace-nowrap ${hoverCls}`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{label}</span>
          </a>
        ))}
      </div>
    );
  }

  // Footer variant
  return (
    <div className="flex items-center gap-2" aria-label="공식 SNS 채널">
      {items.map(({ key, label, href, Icon, hoverCls }) => (
        <a
          key={key}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          title={label}
          className={`w-9 h-9 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131823] text-slate-600 dark:text-slate-300 transition-colors ${hoverCls}`}
        >
          <Icon className="w-[18px] h-[18px]" />
        </a>
      ))}
    </div>
  );
};
