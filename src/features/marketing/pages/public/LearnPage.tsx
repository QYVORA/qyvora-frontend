import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowRight, Bug, ShieldCheck } from 'lucide-react';
import { UNIFIED_LABS, PRACTICAL_LABS, LAB_FORMAT_SHORT_LABELS, QOSE_BOOTCAMP_ID, type UnifiedLab } from '@/features/student/data/labs';
import { shortDescription } from '@/shared/learning/utils/shortDescription';
import { BOOTCAMP_LIST } from '@/features/marketing/content/bootcampData';
import { Card } from '@/shared/components/ui/Card';
import { LearningCard } from '@/shared/components/learning/LearningCard';
import { SIMULATIONS } from '@/features/marketing/pages/public/SimulationsPage';
import PublicHeroBand from '@/shared/components/marketing/PublicHeroBand';
import UnderlineTabs from '@/shared/components/ui/UnderlineTabs';
import { FinalCtaCard } from '@/shared/components/marketing/FinalCtaCard';
import PublicContainer from '@/shared/components/layout/PublicContainer';
import ScrollReveal from '@/shared/components/ScrollReveal';
import SEO from '@/shared/components/SEO';
import Button from '@/shared/components/ui/Button';
import CpLogo from '@/shared/components/CpLogo';
import terminalEmblem from '@/assets/simulations/terminal-emblem.png';
import { cn } from '@/shared/utils/cn';
import { AUTH_ROUTES, PUBLIC_ROUTES } from '@/shared/config/routes';

type TabId = 'labs' | 'bootcamp' | 'simulations' | 'cp';

const TABS: { id: TabId; label: string; icon: React.ReactNode }[] = [
  { id: 'labs', label: 'Labs', icon: <Bug className="h-4 w-4" aria-hidden="true" /> },
  { id: 'bootcamp', label: 'Bootcamp', icon: <ShieldCheck className="h-4 w-4" aria-hidden="true" /> },
  { id: 'simulations', label: 'Simulations', icon: <img src={terminalEmblem} alt="" aria-hidden="true" className="h-4 w-4 object-contain" /> },
  { id: 'cp', label: 'CyberPoints', icon: <CpLogo className="h-4 w-4" alt="CyberPoints logo" /> },
];

const TAB_CTA_LABELS: Record<TabId, string> = {
  labs: 'Browse labs',
  bootcamp: 'Compare bootcamps',
  simulations: 'Open simulations',
  cp: 'About CyberPoints',
};

const SUGGESTED_CTA: Record<TabId, string> = {
  labs: AUTH_ROUTES.register,
  bootcamp: PUBLIC_ROUTES.learnBootcamps,
  simulations: PUBLIC_ROUTES.simulations,
  cp: PUBLIC_ROUTES.cyberPoints,
};

const QOSE_HIGHLIGHT_IDS = new Set(['killchain', 'api-security', 'web-access-control', 'attack-paths']);
const QOSE_HIGHLIGHT_LABS = PRACTICAL_LABS.filter((lab) => QOSE_HIGHLIGHT_IDS.has(lab.id));

const COMPARISON_ROWS = [
  { label: 'Level', hpb: 'Beginner', qose: 'Advanced' },
  { label: 'Timeline', hpb: '6 weeks', qose: '3 months' },
  { label: 'Entry', hpb: 'No prior security background', qose: 'HPB or equivalent grounding' },
  { label: 'Outcome', hpb: 'Security foundations', qose: 'Entry-level practitioner' },
];

const TAB_IDS = TABS.map((tab) => tab.id);

/**
 * LearnPage — the public learning discovery hub. Tabs surface each content
 * type with real items. Bootcamps are presented as two peer programmes with a
 * shared comparison and curriculum preview.
 */
const LearnPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = searchParams.get('tab');
  const active: TabId = TAB_IDS.includes(requestedTab as TabId) ? requestedTab as TabId : 'labs';

  const renderLabCard = (lab: UnifiedLab) => (
    <LearningCard
      key={lab.id}
      id={lab.id}
      type="lab"
      title={lab.title}
      description={shortDescription(lab.description)}
      to={lab.route}
      difficulty={lab.difficulty}
      accentColor={lab.accentColor}
      cpReward={lab.cpReward}
      lessonsCount={lab.lessonsCount}
      duration={lab.estimatedMinutes !== undefined ? `${lab.estimatedMinutes} min` : undefined}
      tags={[
        LAB_FORMAT_SHORT_LABELS[lab.format],
        ...(lab.bootcampId === QOSE_BOOTCAMP_ID ? ['QOSE'] : []),
        ...(lab.isPremium ? ['Premium'] : []),
      ]}
      accessLabel={lab.accessLabel}
      price={lab.unlockPrice !== undefined ? `${lab.unlockPrice} CP` : undefined}
      isFree={lab.access === 'open'}
      isPremium={lab.isPremium}
      actionLabel={lab.isPremium ? 'Unlock lab' : lab.access === 'paid' ? 'QOSE required' : 'View lab'}
    />
  );

  const renderLabItems = () => UNIFIED_LABS.map((lab) => renderLabCard(lab));

  const renderBootcampPanel = () => (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <p className="text-kicker font-bold uppercase tracking-[0.12em] text-accent">Bootcamps</p>
          <h2 className="type-h2 mt-2 text-text-primary">Two programmes, one progression</h2>
          <p className="mt-2 max-w-prose text-sm leading-7 text-text-secondary md:text-base">
            HPB builds the foundations. QOSE turns those foundations into structured offensive security practice. Choose the stage that matches where you are now.
          </p>
        </div>
        <Button to={PUBLIC_ROUTES.qose} variant="secondary">
          Explore QOSE
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {BOOTCAMP_LIST.map((bootcamp) => (
          <LearningCard
            key={bootcamp.id}
            id={bootcamp.id}
            type="bootcamp"
            title={bootcamp.name}
            description={bootcamp.tagline}
            to={bootcamp.path}
            heroArtSrc={bootcamp.logo}
            badgeText={bootcamp.acronym === 'HPB' ? 'Foundation' : 'Advanced'}
            duration={bootcamp.facts.find((fact) => fact.label === 'Duration')?.value}
            modulesCount={bootcamp.phases.length}
            image={bootcamp.logo}
            imageAlt={bootcamp.logoAlt}
            actionLabel={bootcamp.acronym === 'HPB' ? 'View HPB' : 'Explore QOSE'}
            bootcampPricing={bootcamp.pricing}
          />
        ))}
      </div>

      <Card className="overflow-hidden">
        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {COMPARISON_ROWS.map((row, index) => (
            <div
              key={row.label}
              className={cn(
                'min-w-0 px-4 py-4',
                index > 0 && 'border-t border-border-subtle sm:border-t-0',
                index > 0 && 'sm:border-l',
                index === 2 && 'sm:border-t sm:border-l-0 lg:border-t-0',
                index === 3 && 'sm:border-l',
              )}
            >
              <dt className="text-kicker font-bold uppercase tracking-[0.12em] text-text-muted">{row.label}</dt>
              <dd className="mt-2 space-y-1 text-sm leading-6">
                <span className="block text-text-primary">HPB · {row.hpb}</span>
                <span className="block text-text-secondary">QOSE · {row.qose}</span>
              </dd>
            </div>
          ))}
        </dl>
      </Card>

      <div className="space-y-4">
        <div>
          <p className="text-kicker font-bold uppercase tracking-[0.12em] text-accent">Curriculum preview</p>
          <h2 className="type-h2 mt-2 text-text-primary">See how each programme is sequenced</h2>
          <p className="mt-2 max-w-prose text-sm leading-7 text-text-secondary md:text-base">
            Phase titles and focus areas only. Full room detail lives on each programme page.
          </p>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          {BOOTCAMP_LIST.map((bootcamp) => (
            <Card key={bootcamp.id} className="p-4 md:p-5">
              <div className="mb-4 flex items-center gap-3">
                <img src={bootcamp.logo} alt="" aria-hidden="true" className="h-10 w-10 shrink-0 object-contain" />
                <div className="min-w-0">
                  <h3 className="text-base font-medium text-text-primary">{bootcamp.acronym} curriculum</h3>
                  <p className="text-sm text-text-muted">{bootcamp.phases.length} phases</p>
                </div>
              </div>
              <div className="space-y-2">
                {bootcamp.phases.map((phase, index) => (
                  <LearningCard
                    key={`${bootcamp.id}-${phase.title}`}
                    view="expanded"
                    title={phase.title}
                    description={phase.summary}
                    badgeText={`Phase ${index + 1}`}
                    showAction={false}
                  />
                ))}
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="w-full bg-canvas">
      <SEO
        title={"Learn | QYVORA"}
        description={"Labs, bootcamps, simulations and more. Explore HPB and the QOSE offensive security engineer bootcamp."}
      />
      <PublicHeroBand
        id="hero"
        kicker="Learn"
        title="Choose how you learn"
        description="Labs, bootcamps, simulations and CyberPoints. Explore HPB and QOSE as two clear stages of one learning path."
        stats={[
          { value: '5', label: 'Labs' },
          { value: '2', label: 'Bootcamps' },
          { value: '24', label: 'Rooms' },
        ]}
        actions={
          <>
            <Button to={PUBLIC_ROUTES.labs} variant="primary">
              Browse labs
            </Button>
            <Button to={PUBLIC_ROUTES.learnBootcamps} variant="secondary">
              Compare bootcamps
            </Button>
          </>
        }
      />

      <PublicContainer className="pb-20 pt-8 md:pb-24 md:pt-12">
        <UnderlineTabs
          tabs={TABS.map((tab) => ({ value: tab.id, label: tab.label, icon: tab.icon }))}
          value={active}
          onChange={(value) => {
            const next = new URLSearchParams(searchParams);
            next.set('tab', value);
            setSearchParams(next);
          }}
          ariaLabel="Learn sections"
          idPrefix="learn"
          className="mb-8"
        />

        {active === 'labs' && (
          <div
            key="labs"
            role="tabpanel"
            id="learn-panel-labs"
            aria-labelledby="learn-tab-labs"
            className="space-y-10"
          >
            <section aria-labelledby="learn-qose-labs-heading">
              <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                <div className="min-w-0">
                  <p className="text-kicker font-bold uppercase tracking-[0.12em] text-accent">QOSE and premium labs</p>
                  <h2 id="learn-qose-labs-heading" className="type-h2 mt-2 text-text-primary">
                    Advanced labs that require QOSE or CP
                  </h2>
                  <p className="mt-2 max-w-prose text-sm leading-7 text-text-secondary md:text-base">
                    These labs sit in the QOSE track or unlock with CyberPoints. QOSE registration is required for the full programme path; premium scenarios show their CP unlock price.
                  </p>
                </div>
                <Button to={PUBLIC_ROUTES.qose} variant="secondary" className="shrink-0">
                  Explore QOSE
                </Button>
              </div>
              <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
                {QOSE_HIGHLIGHT_LABS.map((lab) => renderLabCard(lab))}
              </div>
            </section>

            <section aria-labelledby="learn-all-labs-heading">
              <div className="mb-6">
                <p className="text-kicker font-bold uppercase tracking-[0.12em] text-accent">All labs</p>
                <h2 id="learn-all-labs-heading" className="type-h2 mt-2 text-text-primary">
                  Browse the full lab catalogue
                </h2>
              </div>
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
                {renderLabItems()}
              </div>
            </section>
          </div>
        )}

        {active === 'bootcamp' && (
          <div
            key="bootcamp"
            role="tabpanel"
            id="learn-panel-bootcamp"
            aria-labelledby="learn-tab-bootcamp"
          >
            {renderBootcampPanel()}
          </div>
        )}

        {active === 'simulations' && (
          <div
            role="tabpanel"
            id="learn-panel-simulations"
            aria-labelledby="learn-tab-simulations"
            className="grid gap-6 md:grid-cols-2 xl:grid-cols-4"
          >
            {SIMULATIONS.map((sim) => {
              return (
                <Card key={sim.id} to={sim.slug} interactive className="relative flex min-h-[190px] flex-col gap-3 overflow-hidden p-[var(--app-card-pad)]">
                  <img src={sim.logo} alt="" aria-hidden="true" className="learning-hero-art" />
                  <div className="relative z-content-raised flex h-full flex-col gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-14 w-14 shrink-0 items-center justify-center">
                        <img
                          src={sim.logo}
                          alt={`${sim.title} ${sim.titleAccent} logo`}
                          loading="lazy"
                          decoding="async"
                          className="h-11 w-11 object-contain"
                        />
                      </span>
                      <span className="type-meta">Live demo</span>
                    </div>
                    <h3 className="text-base font-bold text-text-primary">
                      {sim.title}
                    </h3>
                    <p className="type-body-sm flex-1 line-clamp-3">{sim.description}</p>
                    <div className="flex items-center gap-2 pt-3 text-sm font-bold text-accent">
                      {"Open simulation"}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        {active === 'cp' && (
          <div
            role="tabpanel"
            id="learn-panel-cp"
            aria-labelledby="learn-tab-cp"
          >
            <ScrollReveal>
            <Card to={PUBLIC_ROUTES.cyberPoints} interactive className="flex min-h-[160px] flex-col gap-3 p-[var(--app-card-pad)]">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center">
                  <CpLogo className="h-9 w-9" alt="CyberPoints logo" />
                </span>
                <h3 className="text-base font-bold text-text-primary">
                  {"Earn CyberPoints on-chain."}
                </h3>
                <p className="type-body-sm flex-1">{"Every verified achievement across labs and bootcamp rooms earns CP: a verifiable record of your skill."}</p>
                <span className="flex min-h-[48px] items-center gap-2 text-sm font-bold text-accent">
                  {"About CyberPoints"}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </Card>
            </ScrollReveal>
          </div>
        )}

        <div className="mt-12">
          <FinalCtaCard
            title="Your first module is minutes away."
            description="Pick a lab, a bootcamp or a simulation and start in the browser. No setup, no prerequisites."
            primaryLabel={TAB_CTA_LABELS[active]}
            primaryHref={SUGGESTED_CTA[active]}
            secondaryLabel="Create a free account"
            secondaryHref="/register"
          />
        </div>
      </PublicContainer>
    </div>
  );
};

export default LearnPage;
