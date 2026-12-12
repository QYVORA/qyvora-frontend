import React from 'react';
import cpEmblem from '@/assets/branding/logos/cp-emblem.webp';

interface CpLogoProps {
  className?: string;
  alt?: string;
}

const CpLogo: React.FC<CpLogoProps> = ({ className = 'w-5 h-5', alt = 'Cyber Points' }) => (
  <img
    src={cpEmblem}
    alt={alt}
    aria-hidden={alt === '' ? true : undefined}
    className={`${className} shrink-0 object-contain inline-block align-middle`}
  />
);

export default CpLogo;
