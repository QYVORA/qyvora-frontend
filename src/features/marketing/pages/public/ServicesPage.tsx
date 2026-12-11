import React from 'react';
import { ArrowRight } from 'lucide-react';
import finalCtaDobia from '@/assets/backgrounds/final-cta-dobia.webp';
import { openServiceRequestModal } from '@/features/marketing/components/services/ServiceRequestModal';
import SEO from '@/shared/components/SEO';
import PublicHeroBand from '@/shared/components/marketing/PublicHeroBand';
import FinalCtaCard from '@/shared/components/marketing/FinalCtaCard';
import PublicContainer from '@/shared/components/layout/PublicContainer';
import Badge from '@/shared/components/ui/Badge';
import Button from '@/shared/components/ui/Button';
import Carousel from '@/shared/components/ui/Carousel';
import SectionHeader from '@/shared/components/ui/SectionHeader';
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

      <PublicContainer className="space-y-12 pb-20 pt-10 md:space-y-16 md:pb-24 md:pt-12">
        <section aria-labelledby="services-packages-heading" className="space-y-6">
          <SectionHeader
            titleId="services-packages-heading"
            kicker="Services"
            title="Engagement packages"
            description="Practical penetration testing and team training with upfront scope and transparent pricing."
          />
          <Carousel
            items={SERVICES}
            keyOf={(svc) => svc.id}
            ariaLabel="Security service packages"
            columns={{ base: 1, sm: 2, lg: 3 }}
            showCounter
            previousLabel="Previous service package"
            nextLabel="Next service package"
            renderItem={(svc) => <ServiceCard svc={svc} />}
          />
        </section>

        <FinalCtaCard
          title="Need a security assessment?"
          description="Reach the operations desk with your requirements."
          primaryLabel="Contact us"
          primaryHref={PUBLIC_ROUTES.contact}
          secondaryLabel="Explore learning"
          secondaryHref={PUBLIC_ROUTES.learn}
          background={finalCtaDobia}
        />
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
          <Badge variant="accent" size="sm" className="uppercase">
            {svc.badge}
          </Badge>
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
