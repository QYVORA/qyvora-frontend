import React from 'react';
import { Link } from 'react-router-dom';
import Badge from '@/shared/components/ui/Badge';
import { Card } from '@/shared/components/ui/Card';
import { cn } from '@/shared/utils/cn';
import {
  COMPLIANCE_FRAMEWORKS,
  COMPLIANCE_POSTURE_COPY,
} from '@/features/marketing/content/complianceData';

interface CompliancePostureProps {
  className?: string;
  headingId?: string;
}

const CompliancePosture: React.FC<CompliancePostureProps> = ({
  className,
  headingId = 'compliance-heading',
}) => (
  <section id="compliance" aria-labelledby={headingId} className={cn('scroll-mt-28', className)}>
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-start">
      <div>
        <p className="mb-2 text-[12px] font-medium uppercase tracking-[0.12em] text-accent">
          {COMPLIANCE_POSTURE_COPY.kicker}
        </p>
        <h2
          id={headingId}
          className="text-3xl font-bold tracking-tight text-text-primary md:text-4xl"
        >
          {COMPLIANCE_POSTURE_COPY.title}
        </h2>
        <p className="mt-4 text-base leading-relaxed text-text-secondary">
          {COMPLIANCE_POSTURE_COPY.description}
        </p>
        <p className="mt-3 text-base leading-relaxed text-text-secondary">
          Our{' '}
          <Link
            to="/privacy"
            className="font-bold text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {COMPLIANCE_POSTURE_COPY.privacyLink}
          </Link>{' '}
          explains how we handle personal data. Our{' '}
          <Link
            to="/security"
            className="font-bold text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {COMPLIANCE_POSTURE_COPY.securityLink}
          </Link>{' '}
          explains how to report a vulnerability.
        </p>
      </div>

      <Card as="div" className="p-5 sm:p-6">
        <h3 className="type-label uppercase tracking-[0.12em] text-accent">{COMPLIANCE_POSTURE_COPY.frameworkHeading}</h3>
        <ul className="mt-3 divide-y divide-border-subtle">
          {COMPLIANCE_FRAMEWORKS.map((framework) => (
            <li
              key={framework.name}
              className="flex flex-col gap-2 py-4 first:pt-2 last:pb-0 sm:flex-row sm:items-start sm:justify-between sm:gap-4"
            >
              <div className="min-w-0">
                <p className="text-sm font-bold text-text-primary">{framework.name}</p>
                <p className="mt-1 text-xs text-text-muted">{framework.scope}</p>
              </div>
              <Badge variant={framework.variant} className="shrink-0 self-start">
                {framework.status}
              </Badge>
            </li>
          ))}
        </ul>
        <p className="mt-5 border-t border-border-subtle pt-4 text-xs leading-relaxed text-text-muted">
          {COMPLIANCE_POSTURE_COPY.statusNote}
        </p>
      </Card>
    </div>
  </section>
);

export default CompliancePosture;
