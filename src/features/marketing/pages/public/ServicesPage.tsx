import React from 'react';
import { ArrowRight } from 'lucide-react';
import finalCtaDobia from '@/assets/backgrounds/final-cta-dobia.webp';
import { openServiceRequestModal } from '@/features/marketing/components/ServiceRequestModal';
import SEO from '@/shared/components/SEO';
import PublicHeroBand from '@/shared/components/marketing/PublicHeroBand';
import FinalCtaCard from '@/shared/components/marketing/FinalCtaCard';
import PublicContainer from '@/shared/components/layout/PublicContainer';
import Button from '@/shared/components/ui/Button';
import { MediaCard } from '@/shared/components/ui/card';
import { PUBLIC_ROUTES } from '@/shared/config/routes';
import { SERVICES, REQUEST_ASSESSMENT_LABEL, type ServiceConfig } from '@/features/marketing/content/servicesConfig';
import { SERVICES_PAGE_COPY } from '@/features/marketing/content/seoContent';

const ServicesPage = () => {
  return (
    <div className="min-h-dvh w-full bg-canvas">
      <SEO {...SERVICES_PAGE_COPY.seo} />
      <PublicHeroBand
        id="hero"
        {...SERVICES_PAGE_COPY.header}
        actions={
          <Button
            onClick={() => openServiceRequestModal(SERVICES_PAGE_COPY.assessmentSource)}
            size="lg"
            trailingIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
          >
            {REQUEST_ASSESSMENT_LABEL}
          </Button>
        }
      />

      <PublicContainer className="pb-20 pt-10 md:pb-24 md:pt-12">
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((svc) => (
            <ServiceCard key={svc.id} svc={svc} />
          ))}
        </div>

        <div className="mt-14">
          <FinalCtaCard
            title="Need a security assessment?"
            description="Reach the operations desk with your requirements."
            primaryLabel="Contact us"
            primaryHref={PUBLIC_ROUTES.contact}
            secondaryLabel="Explore learning"
            secondaryHref={PUBLIC_ROUTES.learn}
            background={finalCtaDobia}
          />
        </div>
      </PublicContainer>
    </div>
  );
};

const ServiceCard: React.FC<{ svc: ServiceConfig }> = ({ svc }) => {
  const Icon = svc.icon;

  return (
    <MediaCard
      to={svc.path}
      image={svc.art}
      imageAlt={`${svc.title} artwork`}
      title={svc.title}
      description={svc.overview}
      titleClassName="type-h3"
      badge={
        svc.featured ? (
          <span className="rounded-md border border-border-subtle bg-surface-raised px-2.5 py-1 text-tiny uppercase text-accent">
            {svc.badge}
          </span>
        ) : undefined
      }
      mediaContent={
        <span className="flex h-11 w-11 items-center justify-center text-accent">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      }
      actions={
        <>
          <div className="flex min-w-0 items-baseline justify-between gap-3">
            <span className="text-base font-bold text-text-primary">{svc.price}</span>
            <span className="truncate font-mono text-xs text-text-muted">{svc.priceLocal}</span>
          </div>
          <span className="flex min-h-[48px] shrink-0 items-center gap-2 text-sm font-bold text-accent">
            {SERVICES_PAGE_COPY.cardAction}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </>
      }
      className="h-full"
    />
  );
};

export default ServicesPage;
