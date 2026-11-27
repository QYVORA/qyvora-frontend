import React from 'react';
import { Coins, Play, Swords } from 'lucide-react';
import { Badge, Button } from '@/shared/components/ui';
import { CardFooter, CardHeader, CardMeta } from '@/shared/components/ui/Card';

interface ScenarioCardProps {
  title: string;
  difficulty: string;
  description: string;
  cpReward: number | string;
  subtitle?: string;
  onStart: () => void;
}

const DIFFICULTY_CLASSES: Record<string, string> = {
  beginner: 'badge-beginner',
  intermediate: 'badge-intermediate',
  advanced: 'badge-advanced',
};

const ScenarioCard: React.FC<ScenarioCardProps> = ({
  title,
  difficulty,
  description,
  cpReward,
  subtitle,
  onStart,
}) => (
  <Button
    wrap
    onClick={onStart}
    ariaLabel={title}
    variant="ghost"
    className="group/card !flex h-full min-h-[220px] w-full flex-col items-stretch justify-start gap-0 rounded-2xl !border !border-border-subtle !bg-bg-card p-4 text-left !text-text-primary hover:!border-accent/50 md:p-5"
  >
    <CardHeader className="mb-2 min-w-0 flex-wrap gap-2">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-accent/10 text-accent">
        <Swords className="h-4 w-4" aria-hidden="true" />
      </span>
      <Badge
        variant="default"
        size="sm"
        icon={<Swords className="h-2.5 w-2.5" />}
        className={`shrink-0 ${DIFFICULTY_CLASSES[difficulty] || 'badge-accent'}`}
      >
        {difficulty}
      </Badge>
    </CardHeader>
    <h3 className="w-full min-w-0 truncate text-sm font-bold text-text-primary transition-colors group-hover/card:text-accent sm:text-base md:text-lg lg:text-xl">
      {title}
    </h3>
    {subtitle && (
      <p className="mt-1 w-full min-w-0 truncate font-mono text-xs text-accent/60">
        {subtitle}
      </p>
    )}
    <p className="mt-2 line-clamp-3 w-full min-w-0 text-xs leading-relaxed text-text-muted">
      {description}
    </p>
    <CardFooter className="min-w-0 pt-3">
      <CardMeta icon={<Coins className="h-3.5 w-3.5" />} className="min-w-0 font-mono text-xs font-bold text-accent">
        {cpReward} CP
      </CardMeta>
      <span className="flex shrink-0 items-center gap-1.5 rounded-md bg-accent px-3 py-1.5 text-xs font-bold text-on-accent">
        Start
        <Play className="h-3 w-3" aria-hidden="true" />
      </span>
    </CardFooter>
  </Button>
);

export default React.memo(ScenarioCard);
