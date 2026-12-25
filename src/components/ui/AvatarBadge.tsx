import { useState } from 'react';
import { getAvatarTone, getInitials } from '@/src/lib/assets';

interface AvatarBadgeProps {
  name: string;
  src?: string;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_MAP = {
  sm: 'w-9 h-9 text-xs',
  md: 'w-12 h-12 text-sm',
  lg: 'w-16 h-16 text-lg',
};

export function AvatarBadge({ name, src, size = 'md' }: AvatarBadgeProps) {
  const [imgError, setImgError] = useState(false);
  const sizeClasses = SIZE_MAP[size];

  if (src && !imgError) {
    return (
      <img
        src={src}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${sizeClasses} rounded-full object-cover object-top shrink-0 border border-slate-200 dark:border-slate-700`}
      />
    );
  }

  return (
    <div
      role="img"
      aria-label={name}
      className={`${sizeClasses} ${getAvatarTone(name)} rounded-full flex items-center justify-center font-display font-semibold shrink-0 select-none`}
    >
      <span aria-hidden="true">{getInitials(name)}</span>
    </div>
  );
}
