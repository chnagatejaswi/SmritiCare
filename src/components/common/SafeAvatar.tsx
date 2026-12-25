import { useState } from 'react';
import { User } from 'lucide-react';

interface SafeAvatarProps {
  src?: string;
  alt: string;
  name: string;
  className?: string;
}

export function SafeAvatar({ src, alt, name, className = 'w-16 h-16 rounded-2xl' }: SafeAvatarProps) {
  const [hasError, setHasError] = useState(false);

  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  if (!src || hasError) {
    return (
      <div
        className={`${className} bg-[#E8F1F0] text-[#0F5C5C] border border-[#C6DDD9] flex flex-col items-center justify-center font-display font-semibold select-none shrink-0`}
        aria-label={alt}
      >
        {initials ? <span className="text-xl">{initials}</span> : <User className="w-7 h-7" />}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`${className} object-cover shrink-0 bg-[#F2ECE1]`}
    />
  );
}
