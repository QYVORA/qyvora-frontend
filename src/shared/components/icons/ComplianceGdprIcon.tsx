import React from 'react';

interface ComplianceGdprIconProps {
  className?: string;
}

const ComplianceGdprIcon: React.FC<ComplianceGdprIconProps> = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 24 24"
    aria-hidden="true"
    fill="none"
    className={className}
  >
    <circle cx="12" cy="2.6" r="0.9" fill="currentColor" opacity="0.7" />
    <circle cx="18.65" cy="5.35" r="0.9" fill="currentColor" opacity="0.7" />
    <circle cx="21.4" cy="12" r="0.9" fill="currentColor" opacity="0.7" />
    <circle cx="18.65" cy="18.65" r="0.9" fill="currentColor" opacity="0.7" />
    <circle cx="12" cy="21.4" r="0.9" fill="currentColor" opacity="0.7" />
    <circle cx="5.35" cy="18.65" r="0.9" fill="currentColor" opacity="0.7" />
    <circle cx="2.6" cy="12" r="0.9" fill="currentColor" opacity="0.7" />
    <circle cx="5.35" cy="5.35" r="0.9" fill="currentColor" opacity="0.7" />
    <rect x="8.5" y="10.2" width="7" height="5.8" rx="1.2" stroke="currentColor" strokeWidth="1.7" />
    <path d="M10 10.2V8.8a2 2 0 0 1 4 0v1.4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
  </svg>
);

export default ComplianceGdprIcon;
