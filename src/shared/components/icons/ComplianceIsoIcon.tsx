import React from 'react';

interface ComplianceIsoIconProps {
  className?: string;
}

const ComplianceIsoIcon: React.FC<ComplianceIsoIconProps> = ({ className = 'w-6 h-6' }) => (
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
      d="m8.5 11.8 2.35 2.35 4.65-4.9"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default ComplianceIsoIcon;
