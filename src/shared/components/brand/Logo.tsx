import React from 'react';
import { QyvoraLogotype } from './QyvoraLogotype';
import { QyvoraMark } from './QyvoraMark';

export type LogoSize = 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl';
export type LogoVariant = 'full' | 'mark' | 'tile';

interface LogoProps {
  className?: string;
  size?: LogoSize;
  variant?: LogoVariant;
  color?: string;
}

const sizes: Record<LogoSize, string> = {
  sm: 'w-[175px]',
  md: 'w-[234px]',
  lg: 'w-[292px]',
  xl: 'w-[351px]',
  '2xl': 'w-[468px]',
  '3xl': 'w-[585px]',
};

const markSizes: Record<LogoSize, string> = {
  sm: 'w-[42px]',
  md: 'w-[56px]',
  lg: 'w-[70px]',
  xl: 'w-[84px]',
  '2xl': 'w-[112px]',
  '3xl': 'w-[140px]',
};

const tileSizes: Record<LogoSize, string> = {
  sm: 'h-10 w-10 p-0.5',
  md: 'h-14 w-14 p-1',
  lg: 'h-16 w-16 p-1.5',
  xl: 'h-20 w-20 p-2',
  '2xl': 'h-24 w-24 p-2.5',
  '3xl': 'h-28 w-28 p-3',
};

const Logo: React.FC<LogoProps> = ({ className = '', size = 'md', variant = 'full', color = 'var(--color-accent)' }) => {
  if (variant === 'tile') {
    return (
      <div className={`logo-wrap flex flex-none items-center justify-center rounded-md bg-accent ${tileSizes[size]} max-w-full ${className}`}>
        <QyvoraMark className="h-auto w-full block" color="var(--color-on-accent)" />
      </div>
    );
  }

  if (variant === 'mark') {
    return (
      <div className={`logo-wrap flex-none ${markSizes[size]} max-w-full ${className}`}>
        <QyvoraMark className="w-full h-auto block" color={color} />
      </div>
    );
  }

  return (
    <div className={`logo-wrap flex-none ${sizes[size]} max-w-full ${className}`}>
      <div className="overflow-hidden aspect-[848/116] flex items-center">
        <QyvoraLogotype className="w-full h-auto block -ml-[24%]" color={color} />
      </div>
    </div>
  );
};

export const QyvoraLogo: React.FC<{ className?: string; color?: string }> = ({ className = '', color = 'var(--color-accent)' }) => {
  return (
    <div className={`logo-wrap flex-none w-[292px] max-w-full ${className}`}>
      <div className="overflow-hidden aspect-[848/116] flex items-center">
        <QyvoraLogotype className="w-full h-auto block -ml-[24%]" color={color} />
      </div>
    </div>
  );
};

export default Logo;
