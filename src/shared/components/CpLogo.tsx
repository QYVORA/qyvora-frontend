import React from 'react';
import cpEmblem from '@/assets/branding/logos/cp-emblem.webp';

interface CpLogoProps {
  className?: string;
  alt?: string;
}

const CpLogo: React.FC<CpLogoProps> = ({ className = 'w-4 h-4', alt = 'Cyber Points' }) => (
  <img
    src={cpEmblem}
    alt={alt}
    width={16}
    height={16}
    className={`${className} object-contain inline-block align-middle`}
  />
);

export default CpLogo;
