import React from 'react';
import { Target, FileText } from 'lucide-react';
import finalCtaDobia from '@/assets/backgrounds/final-cta-dobia.webp';
import { IconArrowRight, IconArrowLeft, IconCheck } from '@/shared/components/icons';
import { openServiceRequestModal } from '@/features/marketing/components/services/ServiceRequestModal';
import SEO from '@/shared/components/SEO';
import PublicHeroBand from '@/shared/components/marketing/PublicHeroBand';
import FinalCtaCard from '@/shared/components/marketing/FinalCtaCard';
import RelatedContentSection, { type RelatedItem } from '@/shared/components/marketing/RelatedContentSection';
import PublicContainer from '@/shared/components/layout/PublicContainer';
import Button from '@/shared/components/ui/Button';
import SectionHeader from '@/shared/components/ui/SectionHeader';
import Notice from '@/shared/components/ui/Notice';
import { ContentCard, PlanCard } from '@/shared/components/ui/card';
import { REQUEST_ASSESSMENT_LABEL, SERVICES, type ServiceConfig } from '@/features/marketing/content/servicesConfig';
import { buildService } from '@/shared/seo/schema';
import ScrollReveal from '@/shared/components/ScrollReveal';

const ServiceDetailPage: React.FC<{ svc: ServiceConfig }> = ({ svc }) => {
  const otherServices: RelatedItem[] = SERVICES.filter((s) => s.id !== svc.id).map((s) => ({
    to: s.path,
    title: s.title,
    subtitle: s.overview,
    badge: s.badge,
    image: s.art,
  }));

  return (
    <div className="min-h-dvh w-full bg-canvas">
      <SEO
        title={`${svc.title} | QYVORA`}
        description={svc.overview}
        breadcrumbName={svc.title}
        schemaData={buildService(svc)}
      />

      <PublicHeroBand
        id="hero"
        kicker={svc.badge}
        title={svc.title}
        description={svc.overview}
        heroArtSrc={svc.art}
        actions={
          <>
            <Button
              onClick={() => openServiceRequestModal(svc.title)}
              size="lg"
              trailingIcon={<IconArrowRight className="h-4 w-4" />}
            >
              {REQUEST_ASSESSMENT_LABEL}
            </Button>
            <Button
              to="/services"
              variant="secondary"
              size="lg"
              icon={<IconArrowLeft className="h-4 w-4" />}
            >
              All services
            </Button>
          </>
        }
      />

      <PublicContainer className="space-y-12 pb-20 pt-10 md:space-y-16 md:pb-24 md:pt-12">
        <ScrollReveal>
          <section aria-labelledby={`${svc.id}-scope-title`} className="space-y-6">
            <SectionHeader
              titleId={`${svc.id}-scope-title`}
              kicker="Scope & Pricing"
              title="What this engagement covers"
            />
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <ContentCard
                icon={<Target className="h-5 w-5" aria-hidden="true" />}
                eyebrow={svc.badge}
                title="Engagement scope"
                description={svc.scope}
                descriptionClassName="line-clamp-none"
              />
              {svc.price && (
                <PlanCard
                  eyebrow="Pricing"
                  price={svc.price}
                  selected={svc.featured}
                  description={svc.priceNote}
                  features={[
                    { label: 'Local pricing', value: svc.priceLocal },
                    { label: 'Coverage', value: `${svc.included.length} areas` },
                  ]}
                  action={
                    <Button
                      onClick={() => openServiceRequestModal(svc.title)}
                      size="md"
                      trailingIcon={<IconArrowRight className="h-4 w-4" />}
                    >
                      {REQUEST_ASSESSMENT_LABEL}
                    </Button>
                  }
                />
              )}
            </div>
          </section>
        </ScrollReveal>

        <ScrollReveal>
          <section aria-labelledby={`${svc.id}-included-title`} className="space-y-6">
            <SectionHeader
              titleId={`${svc.id}-included-title`}
              kicker="Coverage"
              title="What's included"
            />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {svc.included.map((item) => (
                <ContentCard
                  key={item}
                  icon={<IconCheck className="h-4 w-4" />}
                  title={item}
                  titleClassName="text-sm font-medium leading-relaxed text-text-secondary"
                />
              ))}
            </div>
            {svc.highlight && (
              <Notice type="info">{svc.highlight}</Notice>
            )}
          </section>
        </ScrollReveal>

        {svc.methodology && (
          <ScrollReveal>
            <section aria-labelledby={`${svc.id}-methodology-title`} className="space-y-6">
              <SectionHeader
                titleId={`${svc.id}-methodology-title`}
                kicker="Methodology"
                title={svc.methodology.title || 'How we do it'}
                description={svc.methodology.description || 'Practical, manual-first approach focused on real impact.'}
              />
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {svc.methodology.steps?.map((step, idx) => (
                  <ContentCard
                    key={step.title}
                    eyebrow={`Step ${String(idx + 1).padStart(2, '0')}`}
                    title={step.title}
                    description={step.desc}
                  />
                ))}
              </div>
            </section>
          </ScrollReveal>
        )}

        <ScrollReveal>
          <section aria-labelledby={`${svc.id}-benefits-title`} className="space-y-6">
            <SectionHeader
              titleId={`${svc.id}-benefits-title`}
              kicker="Benefits"
              title="What you gain"
              description="Every engagement delivers actionable results, not just a report that sits on a shelf."
            />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {svc.benefits.map((benefit) => (
                <ContentCard
                  key={benefit}
                  icon={<Target className="h-4 w-4" />}
                  title={benefit}
                  titleClassName="text-sm font-medium leading-relaxed text-text-secondary"
                />
              ))}
            </div>
          </section>
        </ScrollReveal>

        <ScrollReveal>
          <section aria-labelledby={`${svc.id}-deliverables-title`} className="space-y-6">
            <SectionHeader
              titleId={`${svc.id}-deliverables-title`}
              kicker="Deliverables"
              title="The security report"
              description="You receive a professional security report that covers everything from executive summaries to detailed remediation steps."
            />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {svc.deliverables.map((deliverable) => (
                <ContentCard
                  key={deliverable.label}
                  icon={<FileText className="h-4 w-4" />}
                  title={deliverable.label}
                  description={deliverable.desc}
                />
              ))}
            </div>
          </section>
        </ScrollReveal>

        <RelatedContentSection
          kicker="More services"
          title="Explore other services"
          items={otherServices}
        />

        <ScrollReveal>
          <FinalCtaCard
            title="Ready to get started?"
            description="Request an assessment or explore the full range of services."
            primaryLabel={REQUEST_ASSESSMENT_LABEL}
            onPrimaryClick={() => openServiceRequestModal(svc.title)}
            primaryTrailingIcon={<IconArrowRight className="h-4 w-4" />}
            secondaryLabel="All services"
            secondaryHref="/services"
            secondaryIcon={<IconArrowLeft className="h-4 w-4" />}
            background={finalCtaDobia}
          />
        </ScrollReveal>
      </PublicContainer>
    </div>
  );
};

export default ServiceDetailPage;
