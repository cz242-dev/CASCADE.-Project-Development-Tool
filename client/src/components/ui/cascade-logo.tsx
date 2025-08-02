import React from 'react';
import { branding } from '@/lib/branding';

interface CascadeLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function CascadeLogo({ className = '', size = 'md' }: CascadeLogoProps) {
  const sizeClasses = {
    sm: 'h-8 w-8',
    md: 'h-12 w-12',
    lg: 'h-16 w-16',
  };

  return (
    <img 
      src={branding.logo.src} 
      alt={branding.logo.alt}
      className={`${sizeClasses[size]} ${className} object-contain`}
      onError={(e) => {
        console.error('Logo failed to load:', branding.logo.src);
        (e.target as HTMLImageElement).src = '/attached_assets/logo.png';
      }}
    />
  );
}