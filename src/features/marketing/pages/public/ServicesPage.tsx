import React from 'react';
import { ArrowRight } from 'lucide-react';
import finalCtaDobia from '@/assets/backgrounds/final-cta-dobia.webp';
import { openServiceRequestModal } from '@/features/marketing/components/ServiceRequestModal';
import SEO from '@/shared/components/SEO';
import PublicHeroBand from '@/shared/components/marketing/PublicHeroBand';
import FinalCtaCard from '@/shared/components/marketing/FinalCtaCard';
import PublicContainer from '@/shared/components/layout/PublicContainer';
import Button from '@/shared/components/ui/Button';
import { CardMedia } from '@/shared/components/ui/Card';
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
    <CardMedia href={svc.path} image={svc.art} className="h-full">
      <div className="flex flex-1 flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <span className="flex h-11 w-11 items-center justify-center text-accent">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
          {svc.featured && (
            <span className="rounded-lg border border-accent/40 bg-accent/15 px-2.5 py-1 text-[9px] font-bold uppercase tracking-widest text-accent">
              {svc.badge}
            </span>
          )}
        </div>

        <h3 className="type-h3 font-bold tracking-tight text-text-primary">
          {svc.title}
        </h3>

        <p className="type-body-sm flex-1">{svc.overview}</p>

        <div className="space-y-2 border-t border-border-subtle pt-3">
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-base font-bold text-text-primary">{svc.price}</span>
            <span className="font-mono text-xs text-text-muted">{svc.priceLocal}</span>
          </div>
          <span className="flex min-h-[48px] items-center gap-2 text-sm font-bold text-accent">
            {SERVICES_PAGE_COPY.cardAction}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
      </div>
    </CardMedia>
  );
};

export default ServicesPage;
