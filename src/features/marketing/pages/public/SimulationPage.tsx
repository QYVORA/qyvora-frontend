import { useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, Play, Zap } from 'lucide-react';
import { IconArrowRight } from '@/shared/components/icons';
import SEO from '@/shared/components/SEO';
import CodeBlock from '@/shared/components/CodeBlock';
import PublicHeroBand from '@/shared/components/marketing/PublicHeroBand';
import FinalCtaCard from '@/shared/components/marketing/FinalCtaCard';
import RelatedContentSection from '@/shared/components/marketing/RelatedContentSection';
import PublicContainer from '@/shared/components/layout/PublicContainer';
import Button from '@/shared/components/ui/Button';
import SectionHeader from '@/shared/components/ui/SectionHeader';
import Notice from '@/shared/components/ui/Notice';
import { ContentCard } from '@/shared/components/ui/card';
import { SimulationProvider } from '@/features/student/components/simulations';
import ScrollReveal from '@/shared/components/ScrollReveal';
import { TerminalWrapper } from '@/shared/components/learning/TerminalWrapper';
import NetworkBuilder from '@/features/student/components/tools/NetworkBuilder';
import { getSimulationBySlug, SIMULATIONS } from '@/features/marketing/data/simulationsData';

const SimulationPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const [demoOpen, setDemoOpen] = useState(false);
  const [demoError, setDemoError] = useState<string | null>(null);

  const sim = getSimulationBySlug(slug);
  if (!sim) return <Navigate to="/learn/simulations" replace />;

  const otherSimulations = SIMULATIONS.filter((s) => s.id !== sim.id).map((s) => ({
    to: s.slug,
    title: `${s.title} ${s.titleAccent}`,
    subtitle: s.description,
    badge: s.tag,
    image: s.logo,
  }));

  const openDemo = () => {
    setDemoError(null);
    setDemoOpen(true);
  };

  return (
    <div className="min-h-dvh w-full bg-canvas">
      <SEO
        title={`${sim.title} ${sim.titleAccent} | QYVORA`}
        description={sim.description}
        breadcrumbName={`${sim.title} ${sim.titleAccent}`}
      />
      <SimulationProvider>
        <PublicHeroBand
          id="hero"
          kicker={`Simulations · ${sim.tag}`}
          mark={
            <img
              src={sim.logo}
              alt=""
              aria-hidden="true"
              className="h-full w-full object-contain"
            />
          }
          heroArtSrc={sim.logo}
          title={`${sim.title} ${sim.titleAccent}`}
          description={sim.description}
          actions={
            <>
              <Button
                to="/register"
                size="lg"
                icon={<Zap className="h-4 w-4" />}
                trailingIcon={<IconArrowRight size={14} />}
              >
                Start training
              </Button>
              <Button
                to="/learn/simulations"
                variant="secondary"
                size="lg"
                icon={<ArrowLeft className="h-4 w-4" />}
              >
                All simulations
              </Button>
            </>
          }
        />

        <PublicContainer className="space-y-12 pb-20 pt-10 md:space-y-16 md:pb-24 md:pt-12">
          <ScrollReveal>
            <section className="w-full" aria-labelledby="sim-demo-title">
              <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-12">
                <div className="flex flex-col gap-5">
                  <SectionHeader
                    titleId="sim-demo-title"
                    kicker="Interactive demo"
                    title={sim.demoTitle}
                    description={sim.demoDescription}
                  />
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                    <Button
                      onClick={openDemo}
                      icon={<Play className="h-4 w-4" aria-hidden="true" />}
                      trailingIcon={<IconArrowRight size={14} />}
                    >
                      Run the demo
                    </Button>
                    <span className="type-meta text-text-muted">
                      No account required · live in your browser
                    </span>
                  </div>

                  {demoError && <Notice type="error">{demoError}</Notice>}
                </div>

                <CodeBlock
                  code={sim.reference.code}
                  lang="text"
                  filename={sim.reference.filename}
                  maxHeight="max-h-[50vh]"
                />
              </div>
            </section>
          </ScrollReveal>

          <ScrollReveal>
            <section className="space-y-6" aria-labelledby="sim-capabilities-title">
              <SectionHeader
                titleId="sim-capabilities-title"
                kicker="Capabilities"
                title="What you can do"
              />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {sim.features.map((feature) => (
                  <ContentCard
                    key={feature}
                    icon={<Zap className="h-4 w-4" />}
                    title={feature}
                    titleClassName="text-sm font-medium leading-relaxed text-text-secondary"
                  />
                ))}
              </div>
              <Button
                to="/register"
                variant="secondary"
                className="w-fit"
                trailingIcon={<IconArrowRight size={14} />}
              >
                Start training
              </Button>
            </section>
          </ScrollReveal>

          <RelatedContentSection
            kicker="More simulations"
            title="Keep exploring"
            items={otherSimulations}
          />

          <FinalCtaCard
            title="Ready to start training?"
            description="Create a free account and open the simulator in the browser. No install, no setup."
            primaryLabel="Start training"
            primaryHref="/register"
            secondaryLabel="Browse simulations"
            secondaryHref="/learn/simulations"
          />
        </PublicContainer>

        {sim.kind === 'terminal' && (
          <TerminalWrapper
            open={demoOpen}
            onOpenChange={(open) => {
              setDemoOpen(open);
              if (!open) setDemoError(null);
            }}
            context={{ type: 'dashboard' }}
            mode="modal"
          />
        )}
        {sim.kind === 'network' && (
          <NetworkBuilder
            open={demoOpen}
            onOpenChange={(open) => {
              setDemoOpen(open);
              if (!open) setDemoError(null);
            }}
          />
        )}
      </SimulationProvider>
    </div>
  );
};

export default SimulationPage;
