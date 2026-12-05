import { useEffect, useState } from 'react';
import { CheckCircle2, Clock } from 'lucide-react';
import SEO from '@/shared/components/SEO';
import Button from '@/shared/components/ui/Button';
import Badge from '@/shared/components/ui/Badge';
import BootcampPageTemplate from '@/features/marketing/components/bootcamp/BootcampPageTemplate';
import QoseEnrolmentPanel from '@/features/marketing/components/bootcamp/QoseEnrolmentPanel';
import { BOOTCAMPS, getQoseRegistrationState } from '@/features/marketing/content/bootcampData';
import { BOOTCAMP_PAGE_COPY } from '@/features/marketing/content/bootcampPageContent';
import {
  FALLBACK_QOSE_PRICING,
  buildQosePricing,
  type QosePricing,
} from '@/features/marketing/content/qosePricing';
import { QOSE_BOOTCAMP_CONFIG } from '@/features/student/constants/learningStructure';
import { getQoseInfo } from '@/features/qose/services/qose.service';

const QOSE = BOOTCAMPS.qose;

const QosePage = () => {
  const [registration, setRegistration] = useState(() => getQoseRegistrationState());
  const [pricing, setPricing] = useState<QosePricing>(FALLBACK_QOSE_PRICING);
  const isFullyOpen = registration.status === 'open' && !registration.gracePeriod;

  useEffect(() => {
    const timer = window.setInterval(() => setRegistration(getQoseRegistrationState()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let cancelled = false;
    getQoseInfo()
      .then((info) => {
        if (!cancelled) setPricing(buildQosePricing(info));
      })
      .catch(() => {
        setPricing(FALLBACK_QOSE_PRICING);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="w-full bg-canvas">
      <SEO
        title="Offensive Security Engineer Bootcamp (QOSE) | QYVORA"
        description="QOSE is a 3-month, practical-first online bootcamp that turns Hacker Protocol Bootcamp graduates into entry-level offensive-security practitioners."
        breadcrumbName="QOSE"
      />
      <BootcampPageTemplate
        bootcamp={QOSE}
        copy={BOOTCAMP_PAGE_COPY.qose}
        learningPhases={QOSE_BOOTCAMP_CONFIG.phases}
        heroStatus={
          <>
            <Badge
              variant={isFullyOpen ? 'success' : 'warning'}
              size="md"
              icon={isFullyOpen ? <CheckCircle2 /> : <Clock />}
            >
              {registration.statusLabel}
            </Badge>
            <span className="type-meta text-text-muted">{`${QOSE.acronym} · ${QOSE.name}`}</span>
          </>
        }
        heroMeta={<p className="type-body-sm text-text-secondary">{registration.statusNote}</p>}
        heroActions={
          <>
            {registration.status === 'closed' ? (
              <Button
                href={QOSE.whatsappUrl}
                external
                size="lg"
              >
                Ask about the next cohort
              </Button>
            ) : (
              <Button href="#qose-enrol" size="lg">
                {registration.ctaLabel}
              </Button>
            )}
            <Button to="/learn/hpb" variant="secondary" size="lg">
              Prerequisite: HPB
            </Button>
          </>
        }
        finalCtaPrimary={
          registration.status === 'closed'
            ? {
                label: 'Ask about the next cohort',
                href: QOSE.whatsappUrl,
              }
            : {
                label: registration.ctaLabel,
                onClick: () => {
                  document.getElementById('qose-enrol')?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start',
                  });
                },
              }
        }
        enrolmentId="qose-enrol"
        enrolment={<QoseEnrolmentPanel registration={registration} pricing={pricing} />}
      />
    </div>
  );
};

export default QosePage;
