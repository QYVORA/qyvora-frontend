import { useEffect, useState } from 'react';
import { ChevronDown, Lightbulb, Target, ClipboardList, Search, MessageSquare, TerminalSquare } from 'lucide-react';
import { IconCheck } from '@/shared/components/icons';
import { cn } from '@/shared/utils/cn';
import Button from '@/shared/components/ui/Button';
import InlineQuiz, { QuizQuestion } from '@/shared/components/courses/InlineQuiz';
import { CommandBlock, FlagInput, StepComplete } from './StepParts';
import { StepNumberHeader } from '@/shared/components/learning/StepNumberHeader';
import { EducationalMarkdownRenderer } from '@/shared/components/courses/markdown/CodeBlockRenderer';
import { LearningContentRenderer } from '@/shared/learning';
import type {
  CommandChallengeConfig,
  LearningBlock,
  TerminalExerciseConfig,
} from '@/shared/learning/types/blocks';
import CommandChallengeBlockComponent from '@/shared/learning/blocks/CommandChallengeBlock';
import TerminalExerciseBlockComponent from '@/shared/learning/blocks/TerminalExerciseBlock';
import {
  fetchCpCatalog,
  fetchCpEntitlements,
  getCatalogPrice,
  getCpSpendErrorMessage,
  hasEntitlement,
  hintSku,
  spendCp,
} from '@/core/services/cp';
import type { CpCatalogItem, CpEntitlement } from '@/core/services/responseSchemas';

export interface ProgressiveHintLevel {
  level: 1 | 2 | 3 | 4;
  content: string;
}

export interface WalkthroughStepProps {
  stepIndex: number;
  title: string;
  narrative: string;
  hint?: string;
  progressiveHints?: ProgressiveHintLevel[];
  commandInstruction?: string;
  mission?: string;
  objectives?: string[];
  evidence?: string[];
  reflection?: string;
  quiz?: QuizQuestion[];
  scenarioId?: string;
  commandChallenge?: CommandChallengeConfig;
  terminalExercise?: TerminalExerciseConfig;
  terminalAccess?: {
    label?: string;
    description?: string;
    ctaLabel?: string;
  };
  requiresTerminal?: boolean;
  onOpenTerminal?: (options?: { initialCommands?: string[] }) => void;
  onCommandComplete?: (challengeId: string) => void;
  onQuizComplete?: (passed: boolean, score: number) => void;
  /** Extra semantic blocks (e.g. diagrams) rendered inline in the reading flow. */
  extraBlocks?: LearningBlock[];
  isLocked: boolean;
  isCompleted: boolean;
  isActive: boolean;
  flagId: string;
  labId: string;
  onFlagSubmit: (
    stepId: string,
    flag: string,
  ) => Promise<{ correct: boolean; alreadySolved?: boolean }>;
  onComplete: (stepId: string) => void;
  children?: React.ReactNode;
  skipFlag?: boolean;
  /** Hide the inline step heading when the step is rendered inside a task accordion. */
  hideHeader?: boolean;
}

const HINT_LEVEL_LABELS = ['General Guidance', 'Approach', 'Tool Hint', 'Example Command'];

export function WalkthroughStep({
  stepIndex, title, narrative, hint, progressiveHints, commandInstruction,
  mission, objectives, evidence, reflection, quiz, scenarioId,
  commandChallenge, terminalExercise, terminalAccess, requiresTerminal,
  onOpenTerminal, onCommandComplete, onQuizComplete, extraBlocks,
  isLocked, isCompleted, isActive, flagId, labId,
  onFlagSubmit, onComplete, children, skipFlag, hideHeader = false,
}: WalkthroughStepProps) {
  const [legacyHintShown, setLegacyHintShown] = useState(false);
  const [flagSuccess, setFlagSuccess] = useState(false);
  const [terminalAccessExpanded, setTerminalAccessExpanded] = useState(true);
  const [catalog, setCatalog] = useState<CpCatalogItem[]>([]);
  const [entitlements, setEntitlements] = useState<CpEntitlement[]>([]);
  const [hintBusy, setHintBusy] = useState<string | null>(null);
  const [hintFeedback, setHintFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  useEffect(() => {
    let mounted = true;
    setHintFeedback(null);
    Promise.all([
      fetchCpCatalog().catch(() => []),
      fetchCpEntitlements().catch(() => []),
    ]).then(([items, owned]) => {
      if (!mounted) return;
      setCatalog(items);
      setEntitlements(owned);
    });
    return () => { mounted = false; };
  }, [flagId]);

  const handleCorrect = () => { setFlagSuccess(true); onComplete(flagId); };

  const handleCommandSolved = (challengeId: string) => {
    onCommandComplete?.(challengeId);
  };

  const handleQuizComplete = (passed: boolean, score: number) => {
    onQuizComplete?.(passed, score);
  };

  const isHintRevealed = (index: number) => {
    if (index < 2) return true;
    return hasEntitlement(entitlements, hintSku(index === 2 ? 2 : 3), flagId);
  };

  const revealPaidHint = async (sku: string, price: number) => {
    setHintBusy(sku);
    setHintFeedback(null);
    try {
      const result = await spendCp(sku, flagId);
      if (result.success) {
        const entitlement = result.entitlement ?? { sku, resourceId: flagId, expiresAt: null };
        setEntitlements((prev) => [...prev, entitlement]);
        setHintFeedback({ ok: true, message: 'Hint revealed.' });
      } else {
        setHintFeedback({ ok: false, message: 'Hint unavailable. No CP was spent.' });
      }
    } catch (error) {
      setHintFeedback({ ok: false, message: getCpSpendErrorMessage(error, 'Could not reveal this hint. Try again.') });
    } finally {
      setHintBusy(null);
    }
  };

  return (
    <div
      className={cn(
        'w-full',
      )}
    >
      {/* Step Header */}
      {!hideHeader && (
        <StepNumberHeader
          stepNumber={stepIndex + 1}
          title={title}
          isActive={isActive}
          isCompleted={isCompleted}
        />
      )}

      {/* Step Content — flat reading flow; the task accordion owns the only card. */}
      <div className="space-y-6 pb-6 md:space-y-8 md:pb-10">
        {/* Mission — flat callout; no nested card inside the task accordion. */}
        {mission && (
          <section aria-label="Mission" className="border-l-2 border-accent/40 pl-4">
            <div className="mb-1.5 flex items-center gap-2">
              <Target className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-accent">Mission</p>
            </div>
            <p className="text-sm leading-6 text-text-secondary sm:text-[15px] sm:leading-7">{mission}</p>
          </section>
        )}

        {/* Objectives — numbered vertical stepper */}
        {objectives && objectives.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-5">
              <ClipboardList className="w-4 h-4 text-accent" />
              <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-accent">Objectives</p>
            </div>
            <ol className="space-y-5">
              {objectives.map((obj, i) => (
                <li key={i} className="flex items-start gap-4">
                  <div className="relative flex flex-col items-center self-stretch shrink-0">
                    <span className="relative z-10 w-7 h-7 rounded-lg border border-accent/40 bg-canvas flex items-center justify-center text-xs font-medium tabular-nums text-accent">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    {i < objectives.length - 1 && (
                      <span aria-hidden="true" className="absolute top-7 -bottom-5 left-1/2 -translate-x-1/2 w-px bg-border/40" />
                    )}
                  </div>
                  <p className="min-w-0 pt-0.5 text-sm leading-6 text-text-secondary sm:text-[15px] sm:leading-7">{obj}</p>
                </li>
              ))}
            </ol>
          </div>
        )}

        {/* Narrative — continuous reading flow */}
        <div className="w-full">
          <EducationalMarkdownRenderer text={narrative} />
        </div>

        {/* Evidence — flat terminal-style log; no nested panel surface. */}
        {evidence && evidence.length > 0 && (
          <section aria-label="Evidence" className="border-l-2 border-border/50 pl-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Search className="h-3 w-3 text-accent" aria-hidden="true" />
                <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-accent">Evidence</p>
              </div>
              <span className="text-[12px] text-text-muted">
                {evidence.length} {evidence.length === 1 ? 'entry' : 'entries'}
              </span>
            </div>
            <ul className="space-y-1.5">
              {evidence.map((item, i) => (
                <li key={i} className="flex items-start gap-2 font-mono text-sm leading-[1.9] text-text-secondary md:text-base md:leading-[2]">
                  <span className="shrink-0 select-none text-accent">{'>'}</span>
                  <span className="min-w-0 whitespace-pre-wrap break-words">{item}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Command Block */}
        {commandInstruction && (
          <CommandBlock command={commandInstruction} labId={labId} />
        )}

        {(() => {
          const blockContext = {
            surface: 'lab' as const,
            sequenceId: labId,
            unitId: flagId,
            labId,
            scenarioId,
            onOpenTerminal,
          };
          const showTerminalAccess = Boolean(onOpenTerminal && (terminalAccess || requiresTerminal || terminalExercise));

          if (!showTerminalAccess && !commandChallenge && !terminalExercise) return null;

          return (
            <div className="space-y-3">
              {showTerminalAccess && (
                <section className="rounded-2xl border border-border-subtle bg-surface px-4 py-3">
                  <button
                    type="button"
                    onClick={() => setTerminalAccessExpanded((expanded) => !expanded)}
                    aria-expanded={terminalAccessExpanded}
                    className="flex min-h-[44px] w-full items-center justify-between gap-3 text-left"
                  >
                    <span className="flex items-center gap-2.5">
                      <TerminalSquare className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                      <span className="text-sm font-medium text-text-primary">
                        {terminalAccess?.label ?? 'Simulated terminal access'}
                      </span>
                    </span>
                    <ChevronDown
                      className={cn('h-4 w-4 shrink-0 text-text-muted transition-transform', terminalAccessExpanded && 'rotate-180')}
                      aria-hidden="true"
                    />
                  </button>
                  {terminalAccessExpanded && (
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-3">
                      <p className="text-sm leading-6 text-text-secondary">
                        {terminalAccess?.description ??
                          'Open the integrated terminal to practise the commands in this step without leaving the lab.'}
                      </p>
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={() => onOpenTerminal?.({ initialCommands: terminalExercise?.initialCommands })}
                      >
                        {terminalAccess?.ctaLabel ?? 'Open terminal'}
                      </Button>
                    </div>
                  )}
                </section>
              )}

              {commandChallenge && (
                <CommandChallengeBlockComponent
                  block={{ ...commandChallenge, type: 'command-challenge' }}
                  context={blockContext}
                  onSolved={handleCommandSolved}
                />
              )}

              {terminalExercise && (
                <TerminalExerciseBlockComponent
                  block={{ ...terminalExercise, type: 'terminal-exercise' }}
                  context={blockContext}
                  onOpen={onOpenTerminal}
                />
              )}
            </div>
          );
        })()}

        {/* Progressive Hints */}
        {progressiveHints && progressiveHints.length > 0 && (
          <div className="space-y-2">
            {progressiveHints.map((ph, index) => isHintRevealed(index) ? (
              <section key={ph.level} className="border-l-2 border-warning/40 pl-4">
                <div className="mb-1 flex items-center gap-2">
                  <Lightbulb className="h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
                  <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-warning/70">
                    Hint {ph.level}, {HINT_LEVEL_LABELS[ph.level - 1]}
                  </p>
                </div>
                <p className="text-sm leading-6 text-warning/90 sm:text-[15px] sm:leading-7">{ph.content}</p>
              </section>
            ) : null)}
            {(() => {
              const nextIndex = progressiveHints.findIndex((_, index) => !isHintRevealed(index));
              if (nextIndex < 2) return null;
              const sku = hintSku(nextIndex === 2 ? 2 : 3);
              const price = getCatalogPrice(catalog, sku, nextIndex === 2 ? 5 : 10);
              return (
                <button
                  type="button"
                  disabled={hintBusy === sku}
                  onClick={() => { void revealPaidHint(sku, price); }}
                  className="flex min-h-[44px] items-center gap-1.5 text-[13px] font-medium text-accent transition-colors hover:brightness-110 disabled:opacity-50"
                >
                  <Lightbulb className="w-3 h-3" />
                  {hintBusy === sku ? 'Unlocking…' : `Reveal for ${price} CP`}
                </button>
              );
            })()}
            {hintFeedback && (
              <p role="status" className="text-xs text-text-secondary">{hintFeedback.message}</p>
            )}
          </div>
        )}

        {/* Legacy single hint (fallback) */}
        {!progressiveHints && hint && (
          <div>
            {legacyHintShown ? (
              <section className="border-l-2 border-warning/40 pl-4">
                <div className="mb-2 flex items-center gap-2">
                  <Lightbulb className="h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
                  <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-warning/70">Hint</p>
                </div>
                <p className="text-sm leading-6 text-warning/90 sm:text-[15px] sm:leading-7">{hint}</p>
              </section>
            ) : (
              <button
                type="button"
                onClick={() => setLegacyHintShown(true)}
                className="flex items-center gap-1.5 text-[13px] font-medium text-text-muted transition-colors hover:text-warning"
              >
                <Lightbulb className="w-3 h-3" />
                Need a hint?
              </button>
            )}
          </div>
        )}

        {extraBlocks && extraBlocks.length > 0 && (
          <LearningContentRenderer
            unit={{
              id: `${labId}-${flagId}-extras`,
              number: stepIndex + 1,
              title,
              blocks: extraBlocks,
            }}
            context={{
              surface: 'lab',
              sequenceId: labId,
              unitId: flagId,
              labId,
              scenarioId,
              onOpenTerminal,
            }}
          />
        )}

        {children}

        {/* Mini-quiz — reinforce the step's key concepts */}
        {quiz && quiz.length > 0 && (
          <InlineQuiz
            questions={quiz}
            title="Check your understanding"
            onComplete={handleQuizComplete}
          />
        )}

        {/* Reflection — flat reading section. */}
        {reflection && (
          <section aria-label="Reflection" className="border-l-2 border-border/50 pl-4">
            <div className="mb-2 flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-accent" aria-hidden="true" />
              <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-accent">Reflection</p>
            </div>
            <p className="whitespace-pre-wrap text-sm leading-6 text-text-secondary sm:text-[15px] sm:leading-7">{reflection}</p>
          </section>
        )}

        {/* Flag Input — embedded naturally in the reading flow */}
        {!isCompleted && !skipFlag && (
          <FlagInput flagId={flagId} disabled={isLocked} onFlagSubmit={onFlagSubmit} onCorrect={handleCorrect} />
        )}

        {flagSuccess && <StepComplete />}
      </div>
    </div>
  );
}
