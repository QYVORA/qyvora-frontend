import { ArrowRight } from 'lucide-react';
import SEO from '@/shared/components/SEO';
import { PublicHeroBand, FinalCtaCard } from '@/shared/components/marketing';
import PublicContainer from '@/shared/components/layout/PublicContainer';
import Badge from '@/shared/components/ui/Badge';
import Button from '@/shared/components/ui/Button';
import Carousel from '@/shared/components/ui/Carousel';
import EmptyState from '@/shared/components/ui/EmptyState';
import SectionHeader from '@/shared/components/ui/SectionHeader';
import { MediaCard } from '@/shared/components/ui/card';
import { SIMULATIONS } from '@/features/marketing/data/simulationsData';
import { SIMULATIONS_PAGE_COPY } from '@/features/marketing/content/seoContent';

/**
 * Re-exported for backwards compatibility: LearnPage imports the catalogue
 * from this module. The data itself now lives in `simulationsData.ts` so the
 * listing and `/learn/simulations/:slug` cannot drift apart.
 */
export { SIMULATIONS };

const SimulationsPage = () => {
  return (
    <div className="w-full bg-canvas">
      <SEO
        title={SIMULATIONS_PAGE_COPY.seo.title}
        description={SIMULATIONS_PAGE_COPY.seo.description(SIMULATIONS.map((sim) => sim.title.toLowerCase()))}
      />
      <PublicHeroBand
        id="hero"
        {...SIMULATIONS_PAGE_COPY.header}
        heroArt={
          <div className="flex items-center justify-center gap-5 sm:gap-8">
            {SIMULATIONS.map((sim) => (
              <img
                key={sim.id}
                src={sim.logo}
                alt=""
                decoding="async"
                className="h-20 w-20 object-contain sm:h-28 sm:w-28"
              />
            ))}
          </div>
        }
        actions={
          <Button
            to="/register"
            trailingIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
          >
            {SIMULATIONS_PAGE_COPY.trainingAction}
          </Button>
        }
      />

      <PublicContainer className="space-y-12 pb-20 pt-10 md:space-y-16 md:pb-24 md:pt-12">
        {SIMULATIONS.length === 0 ? (
          <EmptyState
            title={SIMULATIONS_PAGE_COPY.emptyState.title}
            description={SIMULATIONS_PAGE_COPY.emptyState.description}
            action={
              <Button
                to="/tools"
                variant="secondary"
                size="sm"
                trailingIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
              >
                {SIMULATIONS_PAGE_COPY.emptyState.action}
              </Button>
            }
          />
        ) : (
          <section aria-labelledby="simulations-catalogue-heading" className="space-y-6">
            <SectionHeader
              titleId="simulations-catalogue-heading"
              kicker="Interactive environments"
              title="Available simulations"
              description="Open a live terminal or network simulator directly in your browser without setup."
            />
            <Carousel
              items={SIMULATIONS}
              keyOf={(sim) => sim.id}
              ariaLabel="Interactive simulations"
              columns={{ base: 1, sm: 2, lg: 2 }}
              showCounter
              previousLabel="Previous simulation"
              nextLabel="Next simulation"
              renderItem={(sim) => (
                <MediaCard
                  to={sim.slug}
                  image={sim.logo}
                  imageAlt={`${sim.title} ${sim.titleAccent} logo`}
                  mediaKind="logo"
                  eyebrow={sim.tag}
                  badge={
                    <Badge variant="accent" size="sm">
                      {SIMULATIONS_PAGE_COPY.simulationLabels.noAccount}
                    </Badge>
                  }
                  title={sim.title}
                  description={sim.description}
                  actions={
                    <span className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-accent">
                      {SIMULATIONS_PAGE_COPY.simulationLabels.open}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  }
                  className="h-full"
                >
                  <ul className="flex flex-col gap-1.5">
                    {sim.features.map((feature) => (
                      <li key={feature} className="type-meta flex items-start gap-2 text-text-muted">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </MediaCard>
              )}
            />
          </section>
        )}

        <FinalCtaCard
          title="Ready to practise in the browser?"
          description="Create a free account to save lab progress and earn CyberPoints across simulations."
          primaryLabel={SIMULATIONS_PAGE_COPY.trainingAction}
          primaryHref="/register"
          secondaryLabel="Browse labs"
          secondaryHref="/learn?tab=labs"
        />
      </PublicContainer>
    </div>
  );
};

export default SimulationsPage;
