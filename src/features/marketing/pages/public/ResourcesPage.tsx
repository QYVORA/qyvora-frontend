import React from 'react';
import { ArrowRight, BookOpen, Github } from 'lucide-react';
import { Link } from 'react-router-dom';
import SEO from '@/shared/components/SEO';
import { PublicHeroBand, FinalCtaCard } from '@/shared/components/marketing';
import PublicContainer from '@/shared/components/layout/PublicContainer';
import Button from '@/shared/components/ui/Button';
import Carousel from '@/shared/components/ui/Carousel';
import SectionHeader from '@/shared/components/ui/SectionHeader';
import { ContentCard, CtaCard, ResourceCard } from '@/shared/components/ui/card';
import {
  CHEATSHEET_REPO,
  POPULAR_CHEATSHEET_GROUPS,
  QYVORA_CHEATSHEETS,
  type CheatSheet,
} from '@/features/marketing/content/resourcesData';
import { QYVORA_AI_BETA_COPY } from '@/features/marketing/content/qyvoraAiBetaData';
import { PUBLIC_ROUTES } from '@/shared/config/routes';

const SheetCard: React.FC<{ sheet: CheatSheet; showDocs?: boolean }> = ({
  sheet,
  showDocs = false,
}) => (
  <ResourceCard
    logoSrc={sheet.logo}
    logoAlt={`${sheet.title} logo`}
    title={sheet.title}
    description={sheet.description}
    className="h-full"
    actions={
      <>
        <a
          href={sheet.href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-accent transition-colors hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          Open cheat sheet
        </a>
        {showDocs && sheet.docsPath && (
          <Link
            to={sheet.docsPath}
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-text-secondary transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Tool docs
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        )}
      </>
    }
  />
);

const ResourcesPage: React.FC = () => (
  <div className="w-full bg-canvas">
    <SEO
      title="Cheat Sheets & Resources | QYVORA"
      description="Practical cheat sheets for the QYVORA frameworks and popular offensive-security tools, maintained in the public qyvora-cheatsheets repository."
    />
    <PublicHeroBand
      id="hero"
      kicker="Resources"
      title="Cheat sheets for operators"
      description="Concise, practical sheets for the QYVORA frameworks and the tools that surround them. Every link opens the maintained Markdown source on GitHub."
      actions={
        <Button
          href={CHEATSHEET_REPO}
          external
          variant="secondary"
          size="lg"
          icon={<Github className="h-4 w-4" aria-hidden="true" />}
        >
          Open the repository
        </Button>
      }
    />

    <PublicContainer className="space-y-12 pb-20 pt-10 md:space-y-14 md:pb-24 md:pt-12">
      <CtaCard
        eyebrow="One source of truth"
        title={`${QYVORA_CHEATSHEETS.length} framework sheets · ${POPULAR_CHEATSHEET_GROUPS.reduce(
          (total, group) => total + group.sheets.length,
          0,
        )} tool sheets`}
        description="The repository is the source of truth. Sheets are written for authorized testing only: use them against systems you own or have written permission to test."
      />

      <section aria-labelledby="qyvora-sheets-title" className="space-y-6">
        <SectionHeader
          titleId="qyvora-sheets-title"
          kicker="Frameworks"
          title="QYVORA frameworks"
          description="The framework sheets, each paired with its full documentation page."
        />
        <Carousel
          items={QYVORA_CHEATSHEETS}
          keyOf={(sheet) => sheet.slug}
          ariaLabel="QYVORA framework cheat sheets"
          columns={{ base: 1, sm: 2, lg: 3 }}
          renderItem={(sheet) => <SheetCard sheet={sheet} showDocs />}
        />
      </section>

      <div className="flex flex-col gap-12">
        {POPULAR_CHEATSHEET_GROUPS.map((group) => (
          <section key={group.id} id={group.id} aria-labelledby={`${group.id}-title`} className="scroll-mt-24 space-y-6">
            <SectionHeader
              titleId={`${group.id}-title`}
              title={group.title}
              description={group.description}
            />
            <Carousel
              items={group.sheets}
              keyOf={(sheet) => sheet.slug}
              ariaLabel={`${group.title} cheat sheets`}
              columns={{ base: 1, sm: 2, lg: 3 }}
              renderItem={(sheet) => <SheetCard sheet={sheet} />}
            />
          </section>
        ))}
      </div>

      <section aria-labelledby="resource-taxonomy-title" className="space-y-6">
        <SectionHeader
          titleId="resource-taxonomy-title"
          kicker="Taxonomy"
          title="How we classify content"
          description="Use these types to understand where each item belongs."
        />
        <div className="grid gap-4 sm:grid-cols-3">
          <ContentCard
            title="Cheat sheet"
            description="A short reference for one command, framework, workflow, or tool."
            titleClassName="text-sm"
          />
          <ContentCard
            title="Tool documentation"
            description="Setup, commands, examples, and limits for one QYVORA tool."
            titleClassName="text-sm"
          />
          <ContentCard
            title="Blog article"
            description="An explanation of an idea, release, event, or field practice."
            titleClassName="text-sm"
          />
        </div>
      </section>

      <CtaCard
        title={QYVORA_AI_BETA_COPY.resourceLabel}
        description={QYVORA_AI_BETA_COPY.resourceDescription}
        action={
          <Button
            to={PUBLIC_ROUTES.qyvoraAi}
            size="lg"
            trailingIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
          >
            {QYVORA_AI_BETA_COPY.linkLabel}
          </Button>
        }
      />

      <FinalCtaCard
        title="Looking for release notes?"
        description="The tool changelog tracks current release versions and links every framework to its maintained changelog."
        primaryLabel="Read the changelog"
        primaryHref="/changelog"
      />
    </PublicContainer>
  </div>
);

export default ResourcesPage;
