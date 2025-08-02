import React from 'react';
import { branding } from '@/lib/branding';

interface HeaderProps {
  className?: string;
}

export function Header({ className = '' }: HeaderProps) {
  return (
    <header className={`border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 ${className}`}>
      <div className="flex h-16 items-center px-4">
        <div className="flex items-center space-x-3">
          <img 
            src={branding.logo.src} 
            alt={branding.logo.alt}
            className="h-8 w-8 object-contain"
          />
          <div>
            <h1 className="text-xl font-bold text-foreground">
              {branding.name}
            </h1>
            <p className="text-xs text-muted-foreground">
              {branding.tagline}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}