import { ArrowRight } from 'lucide-react';
import SEO from '@/shared/components/SEO';
import PublicHeroBand from '@/shared/components/marketing/PublicHeroBand';
import PublicContainer from '@/shared/components/layout/PublicContainer';
import Button from '@/shared/components/ui/Button';
import { Card } from '@/shared/components/ui/Card';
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

      <PublicContainer className="pb-20 pt-10 md:pb-24 md:pt-12">
        {SIMULATIONS.length === 0 ? (
          <div
            role="status"
            className="mt-10 flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border-subtle px-6 py-16 text-center"
          >
            <p className="type-h3 font-bold tracking-tight text-text-primary">
              {SIMULATIONS_PAGE_COPY.emptyState.title}
            </p>
            <p className="type-body-sm max-w-md text-text-muted">
              {SIMULATIONS_PAGE_COPY.emptyState.description}
            </p>
            <Button
              to="/tools"
              variant="secondary"
              size="sm"
              trailingIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
            >
              {SIMULATIONS_PAGE_COPY.emptyState.action}
            </Button>
          </div>
        ) : (
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {SIMULATIONS.map((sim) => {
              return (
                <Card
                  key={sim.id}
                  to={sim.slug}
                  interactive
                  className="relative flex h-full min-h-[240px] flex-col gap-3 overflow-hidden p-[var(--app-card-pad)]"
                >
                  <img src={sim.logo} alt="" aria-hidden="true" className="learning-hero-art" />
                  <div className="relative z-content-raised flex h-full flex-col gap-3">
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center">
                      <img
                        src={sim.logo}
                        alt={`${sim.title} ${sim.titleAccent} logo`}
                        loading="lazy"
                        decoding="async"
                        className="h-12 w-12 object-contain"
                      />
                    </span>
                    <h2 className="type-h3 font-bold tracking-tight text-text-primary">
                      {sim.title}
                    </h2>
                    <p className="type-body-sm flex-1">{sim.description}</p>
                    <ul className="flex flex-col gap-1.5">
                      {sim.features.map((feature) => (
                        <li key={feature} className="type-meta flex items-start gap-2 text-text-muted">
                          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-auto flex items-center justify-between gap-3 border-t border-border-subtle pt-4">
                      <span className="type-meta text-accent">{SIMULATIONS_PAGE_COPY.simulationLabels.noAccount}</span>
                      <span className="inline-flex items-center gap-2 text-sm font-bold text-accent">
                        {SIMULATIONS_PAGE_COPY.simulationLabels.open}
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </PublicContainer>
    </div>
  );
};

export default SimulationsPage;
