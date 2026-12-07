import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowRight, Bug, ShieldCheck } from 'lucide-react';
import { UNIFIED_LABS, PRACTICAL_LABS, LAB_FORMAT_SHORT_LABELS, QOSE_BOOTCAMP_ID, type UnifiedLab } from '@/features/student/data/labs';
import { shortDescription } from '@/shared/learning/utils/shortDescription';
import { BOOTCAMP_LIST } from '@/features/marketing/content/bootcampData';
import { LearningCard } from '@/shared/components/learning/LearningCard';
import { SIMULATIONS } from '@/features/marketing/pages/public/SimulationsPage';
import PublicHeroBand from '@/shared/components/marketing/PublicHeroBand';
import UnderlineTabs from '@/shared/components/ui/UnderlineTabs';
import SectionHeader from '@/shared/components/ui/SectionHeader';
import { CtaCard, MediaCard } from '@/shared/components/ui/card';
import Badge from '@/shared/components/ui/Badge';
import { FinalCtaCard } from '@/shared/components/marketing/FinalCtaCard';
import PublicContainer from '@/shared/components/layout/PublicContainer';
import ScrollReveal from '@/shared/components/ScrollReveal';
import SEO from '@/shared/components/SEO';
import Button from '@/shared/components/ui/Button';
import CpLogo from '@/shared/components/CpLogo';
import terminalEmblem from '@/assets/simulations/terminal-emblem.png';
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

const TAB_IDS = TABS.map((tab) => tab.id);

/**
 * LearnPage — the public learning discovery hub. Tabs surface each content
 * type with real items. Bootcamps are presented as the two peer programme cards.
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
    <div className="grid gap-6 md:grid-cols-2">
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
            <section aria-labelledby="learn-qose-labs-heading" className="space-y-6">
              <SectionHeader
                titleId="learn-qose-labs-heading"
                kicker="QOSE and premium labs"
                title="Advanced labs that require QOSE or CP"
                description="These labs sit in the QOSE track or unlock with CyberPoints. QOSE registration is required for the full programme path; premium scenarios show their CP unlock price."
                actions={
                  <Button to={PUBLIC_ROUTES.qose} variant="secondary" className="shrink-0">
                    Explore QOSE
                  </Button>
                }
              />
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
                {QOSE_HIGHLIGHT_LABS.map((lab) => renderLabCard(lab))}
              </div>
            </section>

            <section aria-labelledby="learn-all-labs-heading" className="space-y-6">
              <SectionHeader
                titleId="learn-all-labs-heading"
                kicker="All labs"
                title="Browse the full lab catalogue"
              />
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
            {SIMULATIONS.map((sim) => (
              <MediaCard
                key={sim.id}
                to={sim.slug}
                image={sim.logo}
                imageAlt={`${sim.title} ${sim.titleAccent} logo`}
                mediaKind="logo"
                badge={<Badge variant="accent" size="sm">Live demo</Badge>}
                title={sim.title}
                description={sim.description}
                actions={
                  <span className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-accent">
                    Open simulation
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                }
                className="h-full"
              />
            ))}
          </div>
        )}

        {active === 'cp' && (
          <div
            role="tabpanel"
            id="learn-panel-cp"
            aria-labelledby="learn-tab-cp"
          >
            <ScrollReveal>
              <CtaCard
                to={PUBLIC_ROUTES.cyberPoints}
                eyebrow={
                  <span className="inline-flex items-center gap-2">
                    <CpLogo className="h-6 w-6" alt="CyberPoints logo" />
                    CyberPoints
                  </span>
                }
                title="Earn CyberPoints on-chain."
                description="Every verified achievement across labs and bootcamp rooms earns CP: a verifiable record of your skill."
                action={
                  <span className="flex min-h-[48px] items-center gap-2 text-sm font-bold text-accent">
                    About CyberPoints
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                }
              />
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
