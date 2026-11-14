import React from 'react';

interface ComplianceGhanaIconProps {
  className?: string;
}

const ComplianceGhanaIcon: React.FC<ComplianceGhanaIconProps> = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 24 24"
    aria-hidden="true"
    fill="none"
    className={className}
  >
    <path
      d="M12 3 5.25 5.7v5.1c0 4 2.6 7.5 6.75 9.2 4.15-1.7 6.75-5.2 6.75-9.2V5.7L12 3Z"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="round"
    />
    <path
      d="m12 7.6 1.05 2.15 2.35.35-1.7 1.65.4 2.35L12 13l-2.1 1.1.4-2.35-1.7-1.65 2.35-.35L12 7.6Z"
      fill="currentColor"
      opacity="0.85"
    />
  </svg>
);

export default ComplianceGhanaIcon;
