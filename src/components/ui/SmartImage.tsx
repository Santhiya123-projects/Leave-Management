import { useEffect, useState } from 'react';
import { Building2 } from 'lucide-react';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  /** Set true for above-the-fold hero images so they load eagerly for faster LCP. */
  eager?: boolean;
}

export function SmartImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  eager = false,
}: SmartImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = failedSrc === src;

  // Clear the fallback state whenever the image source changes (e.g. gallery lightbox).
  useEffect(() => {
    if (failedSrc && failedSrc !== src) setFailedSrc(null);
  }, [src, failedSrc]);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-200 to-slate-100 dark:from-slate-800 dark:to-slate-900 text-slate-500 dark:text-slate-400 p-6 text-center ${className}`}
      >
        <Building2 className="w-8 h-8 mb-2 opacity-60" />
        <span className="text-xs font-medium">{fallbackLabel || alt}</span>
      </div>
    );
  }

  return (
    <img
      key={src}
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(src)}
      className={className}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
    />
  );
}
