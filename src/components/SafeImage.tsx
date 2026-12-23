import React, { useState, useEffect } from 'react';
import { Layers } from 'lucide-react';
import { isFirestoreMediaRef, resolveMediaUrl } from '../lib/mediaService';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = '',
  fallbackTitle,
}) => {
  const [resolvedSrc, setResolvedSrc] = useState<string>(() =>
    isFirestoreMediaRef(src) ? '' : src
  );
  const [loading, setLoading] = useState<boolean>(() => isFirestoreMediaRef(src));
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setFailed(false);

    if (!src) {
      setResolvedSrc('');
      setLoading(false);
      return;
    }

    if (isFirestoreMediaRef(src)) {
      setLoading(true);
      resolveMediaUrl(src).then((url) => {
        if (!active) return;
        setResolvedSrc(url);
        setLoading(false);
        if (!url) setFailed(true);
      });
    } else {
      setResolvedSrc(src);
      setLoading(false);
    }

    return () => {
      active = false;
    };
  }, [src]);

  if (loading) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`bg-slate-100 dark:bg-slate-800/70 animate-pulse ${className}`}
      />
    );
  }

  if (!resolvedSrc || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 text-slate-500 dark:text-slate-400 select-none ${className}`}
      >
        <Layers className="w-7 h-7 mb-2 opacity-60" />
        <span className="text-xs font-medium tracking-tight px-3 text-center">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
