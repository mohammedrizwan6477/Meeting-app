'use client';

import Image from 'next/image';
import React from 'react';

interface AvatarProps {
  src?: string | null;
  name?: string;
  size?: number;
  className?: string;
}

export default function Avatar({ src, name, size = 96, className = '' }: AvatarProps) {
  const initials = name ? name.split(' ').map(n => n[0]).slice(0,2).join('').toUpperCase() : 'U';

  if (src) {
    return (
      <div className={`rounded-full overflow-hidden bg-gray-100 ${className}`} style={{ width: size, height: size }}>
        <Image src={src} alt={name || 'User avatar'} width={size} height={size} />
      </div>
    );
  }

  return (
    <div className={`rounded-full bg-indigo-500 text-white flex items-center justify-center text-2xl font-semibold ${className}`} style={{ width: size, height: size }}>
      {initials}
    </div>
  );
}
