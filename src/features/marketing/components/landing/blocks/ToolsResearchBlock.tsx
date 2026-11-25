import React from 'react';
import { ArrowRight, Wrench, FlaskConical } from 'lucide-react';
import { Card } from '@/shared/components/ui/Card';
import ScrollReveal from '@/shared/components/ScrollReveal';
import {
  LANDING_TOOLS_RESEARCH_COPY,
  LANDING_TOOLS_RESEARCH_TILES,
} from '@/features/marketing/content/landingContent';

const toolsResearchIcons = {
  tools: <Wrench className="h-6 w-6" aria-hidden="true" />,
  research: <FlaskConical className="h-6 w-6" aria-hidden="true" />,
};

/**
 * ToolsResearchBlock — one compact strip, two destinations: the open-source
 * tool index and the research feed. No eight-tool grid on the landing.
 */
const ToolsResearchBlock: React.FC = () => {
  return (
    <section className="w-full bg-canvas">
      <div className="w-full px-3 py-20 md:px-4 md:py-24 lg:px-6">
        <ScrollReveal>
          <div className="mb-10 max-w-2xl">
            <p className="type-label mb-1.5 uppercase tracking-[0.12em] text-accent">
              {LANDING_TOOLS_RESEARCH_COPY.kicker}
            </p>
            <h2 className="type-h2 text-3xl font-bold text-text-primary md:text-5xl">
              {LANDING_TOOLS_RESEARCH_COPY.title}
            </h2>
            <p className="type-body mt-2">{LANDING_TOOLS_RESEARCH_COPY.description}</p>
          </div>
        </ScrollReveal>

        <div className="grid gap-4 md:grid-cols-2">
          {LANDING_TOOLS_RESEARCH_TILES.map((tile) => (
            <Card key={tile.key} to={tile.to} interactive className="flex min-h-[160px] items-center gap-4 p-8">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center text-accent">
                {toolsResearchIcons[tile.key]}
              </span>
              <span className="flex flex-1 items-center justify-between gap-3">
                <span className="type-meta text-text-secondary">/{tile.to.replace(/^\//, '')}</span>
                <span className="flex min-h-[48px] items-center gap-2 text-sm font-bold text-accent">
                  {tile.cta}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </span>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ToolsResearchBlock;