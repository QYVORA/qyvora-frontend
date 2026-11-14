import React from 'react';

interface ComplianceSoc2IconProps {
  className?: string;
}

const ComplianceSoc2Icon: React.FC<ComplianceSoc2IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 24 24"
    aria-hidden="true"
    fill="none"
    className={className}
  >
    <circle cx="12" cy="10" r="7" stroke="currentColor" strokeWidth="1.7" />
    <path
      d="m8.75 10.1 2.2 2.2 4.3-4.5"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M7.5 18.5h9" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" opacity="0.65" />
    <path d="M9 21h6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" opacity="0.4" />
  </svg>
);

export default ComplianceSoc2Icon;
