import { Loader2 } from 'lucide-react';
import React, { Children, cloneElement, isValidElement, useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactElement } from 'react';
import { IconTerminal } from '@/shared/components/icons';
import type { FocusedStepListItem } from '@/shared/components/learning/FocusedStepList';
import LearningWorkspaceShell from '@/shared/components/learning/LearningWorkspaceShell';
import LabBadge from '@/shared/components/LabBadge';
import { getLabBadgeAsset } from '@/shared/learning/labBadges';
import type { WorkspaceStat } from '@/shared/components/learning/LearningWorkspaceShell';
import Button from '@/shared/components/ui/Button';
import LearningNav from '@/shared/components/learning/LearningNav';
import { LearningTaskAccordion } from '@/shared/components/learning/LearningTaskAccordion';
import type { LearningTask } from '@/shared/components/learning/LearningTaskAccordion';
import { WalkthroughStep } from './WalkthroughStep';
import type { WalkthroughStepProps } from './WalkthroughStep';
import TerminalWrapper from '@/shared/components/learning/TerminalWrapper';
import type { LabTerminalConfig, TerminalContext } from '@/features/student/components/SimulatedTerminal/types';
import { getLabTerminalConfig } from '@/features/student/data/simulations/terminal-configs';
import { useReducedMotion } from '@/shared/hooks/useReducedMotion';
import { cn } from '@/shared/utils/cn';
import { scrollToStepId } from '@/shared/utils/scrollToStep';
import { useLabConnection } from '@/features/student/hooks/useLabConnection';
import { SimulationPanel, useSimulation, getNetworkProfileForLab, type SimulationType } from '@/features/student/components/simulations';

export interface WalkthroughLayoutProps {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  difficulty?: string;
  estimatedMinutes?: number;
  labId: string;
  scenarioId?: string;
  children: React.ReactNode;
  onBack?: () => void;
  backLabel?: string;
  completedCount?: number;
  totalSteps?: number;
  showConnectionGuide?: boolean;
  simulations?: { type: SimulationType; content: React.ReactNode; breakout?: boolean }[];
  terminal?: LabTerminalConfig & { enabled?: boolean; initialCommands?: string[] };
  headerMetadata?: React.ReactNode;
  headerActions?: React.ReactNode;
  headerContent?: React.ReactNode;
  footer?: React.ReactNode;
  progressContent?: React.ReactNode;
  /** Step metadata in the same order as `children`. Used for anchors, outline and nav. */
  stepList?: FocusedStepListItem[];
  /** Index used to highlight/scroll the current step in the bottom navigation. */
  activeStepIndex?: number;
  onStepSelect?: (index: number) => void;
  /** stepIdPrefix for anchor ids. */
  stepIdPrefix?: string;
}

export function WalkthroughLayout({
  title,
  subtitle,
  icon,
  difficulty,
  estimatedMinutes,
  labId,
  scenarioId,
  children,
  onBack,
  backLabel,
  completedCount = 0,
  totalSteps = 0,
  showConnectionGuide = true,
  simulations,
  terminal,
  headerMetadata,
  headerActions,
  headerContent,
  footer,
  progressContent,
  stepList,
  activeStepIndex,
  onStepSelect,
  stepIdPrefix,
}: WalkthroughLayoutProps) {
  const allDone = totalSteps > 0 && completedCount === totalSteps;
  const badgeAsset = getLabBadgeAsset(labId);
  const heroBadge = <LabBadge labId={labId} className="h-full w-full" glow={false} />;
  const { connection, isConnected, isLoading, error, connect, disconnect } = useLabConnection();
  const { network, browser } = useSimulation();
  const prefersReducedMotion = useReducedMotion();
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [terminalExpanded, setTerminalExpanded] = useState(false);
  const [terminalInitialCommands, setTerminalInitialCommands] = useState<string[] | undefined>(undefined);
  const [mobileView, setMobileView] = useState<'tasks' | 'terminal'>('tasks');

  /**
   * Every step stays mounted on this page, so selecting a step scrolls to that
   * step's anchor instead of swapping the visible content.
   */
  const handleStepSelect = useCallback((index: number) => {
    onStepSelect?.(index);
    const target = stepList?.[index];
    if (!target) return;
    window.requestAnimationFrame(() => {
      scrollToStepId(
        `${stepIdPrefix ?? 'step'}-${target.number}`,
        prefersReducedMotion ? 'auto' : 'smooth',
      );
    });
  }, [onStepSelect, stepList, stepIdPrefix, prefersReducedMotion]);

  useEffect(() => {
    const profile = getNetworkProfileForLab(labId);
    if (profile) {
      network.setActiveProfile(profile);
    }
    browser.resetBrowser();
    return () => { network.setActiveProfile(null); };
  }, [labId]);

  const handleConnect = async () => {
    if (!scenarioId) return;
    await connect(labId, scenarioId);
  };

  const terminalEnabled = terminal?.enabled ?? true;
  const terminalConfig = useMemo<LabTerminalConfig>(
    () => ({ ...getLabTerminalConfig(labId), ...terminal }),
    [labId, terminal],
  );
  const terminalContext = useMemo<TerminalContext>(
    () => ({ type: 'lab', labId, scenarioId, config: terminalConfig }),
    [labId, scenarioId, terminalConfig],
  );
  const handleOpenTerminal = useCallback((options?: { initialCommands?: string[] }) => {
    setTerminalInitialCommands(options?.initialCommands ?? terminal?.initialCommands);
    setTerminalOpen(true);
    setMobileView('terminal');
  }, [terminal?.initialCommands]);

  const headerStats: WorkspaceStat[] = [];
  if (difficulty) {
    headerStats.push({ label: "Difficulty", value: difficulty });
  }
  if (estimatedMinutes) {
    headerStats.push({ label: "Est. time", value: `${estimatedMinutes} min` });
  }
  headerStats.push({ label: "Lab", value: labId });
  if (totalSteps > 0) {
    headerStats.push({ label: "steps", value: `${completedCount}/${totalSteps}` });
  }

  const childArray = Children.toArray(children);
  const tasks: LearningTask[] = childArray.map((child, index) => {
    const item = stepList?.[index];
    const id = item
      ? `${stepIdPrefix ?? 'step'}-${item.number}`
      : `${stepIdPrefix ?? 'step'}-${index + 1}`;
    const stepProps = isValidElement(child)
      ? child.props as Partial<WalkthroughStepProps>
      : undefined;
    const isWalkthroughStep = isValidElement(child) && child.type === WalkthroughStep;
    const content = isWalkthroughStep
      ? cloneElement(child as ReactElement<Partial<WalkthroughStepProps> & { hideHeader?: boolean }>, {
          hideHeader: true,
          scenarioId: stepProps?.scenarioId ?? scenarioId,
          onOpenTerminal: terminalEnabled ? handleOpenTerminal : stepProps?.onOpenTerminal,
          terminalAccess:
            terminalEnabled && index === 0 && !stepProps?.terminalExercise
              ? {
                  label: terminalConfig.label,
                  description: 'Run the command challenges in this lab without leaving the walkthrough.',
                  ctaLabel: 'Open practice terminal',
                }
              : stepProps?.terminalAccess,
        })
      : child;

    return {
      id,
      title: item?.title ?? `Task ${index + 1}`,
      description: item?.isCompleted ? 'Completed' : item?.isActive ? 'Current task' : undefined,
      completed: item?.isCompleted,
      locked: item?.isLocked,
      content,
    };
  });
  const activeTaskId =
    activeStepIndex !== undefined ? tasks[activeStepIndex]?.id : undefined;
  const nextTaskIndex = stepList?.findIndex((item) => !item.isCompleted && !item.isLocked) ?? -1;
  const continueIndex = nextTaskIndex >= 0 ? nextTaskIndex : 0;
  const continueAction =
    stepList && stepList.length > 0 && onStepSelect ? (
      <Button variant="secondary" onClick={() => handleStepSelect(continueIndex)}>
        {completedCount > 0 ? (allDone ? 'Review lab' : 'Continue lab') : 'Start lab'}
      </Button>
    ) : null;

  return (
    <div className="w-full bg-canvas min-h-dvh">
      <LearningWorkspaceShell
        icon={badgeAsset ? heroBadge : icon}
        title={title}
        description={subtitle}
        onBack={onBack}
        backLabel={backLabel}
        stats={headerStats}
        heroArt={badgeAsset ? heroBadge : undefined}
        heroArtSrc={badgeAsset?.image}
        progress={
          totalSteps > 0
            ? {
                value: Math.round((completedCount / totalSteps) * 100),
                label: `${completedCount}/${totalSteps} tasks`,
              }
            : undefined
        }
        actions={
          (headerMetadata || headerActions || continueAction) ? (
            <div className="flex flex-wrap items-center gap-2">
              {headerMetadata}
              {headerActions}
              {continueAction}
            </div>
          ) : undefined
        }
      >
        {headerContent}

        {/* Connection Banner */}
        {scenarioId && showConnectionGuide && (
          !isConnected ? (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border-subtle bg-surface px-4 py-3">
              <span className="text-sm text-text-secondary">
                Connect to lab environment to begin
              </span>
              <Button onClick={handleConnect} disabled={isLoading} size="sm">
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <IconTerminal size={16} />}
                {isLoading ? "Connecting..." : "Connect"}
              </Button>
            </div>
          ) : (
            <div className="mb-6 flex flex-wrap items-center gap-3 rounded-lg border border-success/20 bg-success/10 px-4 py-2.5">
              <span className="h-2 w-2 rounded-full bg-success" />
              <span className="flex-1 text-[13px] tabular-nums text-success">
                Connected: {connection?.targetIp}
              </span>
              <button
                onClick={disconnect}
                disabled={isLoading}
                className="text-xs text-danger hover:text-danger/80 transition-colors min-h-[44px] px-2"
              >
                Disconnect
              </button>
            </div>
          )
        )}

        {/* Simulation Panel */}
        {simulations && simulations.length > 0 && (
          <div>
            <SimulationPanel simulations={simulations} />
          </div>
        )}

        {terminalEnabled && (
          <div className="mb-3 flex gap-1 rounded-md border border-border-subtle bg-surface p-1 lg:hidden" role="tablist" aria-label="Lab workspace view">
            <button
              type="button"
              role="tab"
              aria-selected={mobileView === 'tasks'}
              onClick={() => setMobileView('tasks')}
              className={cn(
                'min-h-[44px] flex-1 rounded-md px-3 text-sm font-medium transition-colors',
                mobileView === 'tasks' ? 'bg-accent/10 text-accent' : 'text-text-secondary',
              )}
            >
              Tasks
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mobileView === 'terminal'}
              onClick={() => setMobileView('terminal')}
              className={cn(
                'min-h-[44px] flex-1 rounded-md px-3 text-sm font-medium transition-colors',
                mobileView === 'terminal' ? 'bg-accent/10 text-accent' : 'text-text-secondary',
              )}
            >
              Terminal
            </button>
          </div>
        )}

        <div className={cn('grid gap-4', terminalOpen && 'lg:grid-cols-[minmax(0,1fr)_minmax(22rem,38%)]')}>
          <div className={cn('min-w-0', terminalEnabled && mobileView === 'terminal' && 'hidden lg:block')}>
            <LearningTaskAccordion
              tasks={tasks}
              activeId={activeTaskId}
              onActiveChange={(id) => {
                const index = tasks.findIndex((task) => task.id === id);
                if (index >= 0) handleStepSelect(index);
              }}
            />
          </div>

          {terminalEnabled && (
            <aside
              aria-label={`${terminalConfig.label ?? 'Lab'} workspace`}
              className={cn(
                'min-w-0',
                mobileView !== 'terminal' && 'hidden',
                'lg:block',
                !terminalOpen && 'lg:hidden',
              )}
            >
              <div className="rounded-2xl border border-border-subtle bg-surface">
                <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
                  <span className="flex min-w-0 items-center gap-2 text-sm font-medium text-text-primary">
                    <IconTerminal size={16} />
                    <span className="truncate">{terminalConfig.label ?? 'Lab terminal'}</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    {terminalOpen && (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => setTerminalExpanded((expanded) => !expanded)}
                      >
                        {terminalExpanded ? 'Dock' : 'Expand'}
                      </Button>
                    )}
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() => setTerminalOpen((open) => !open)}
                    >
                      {terminalOpen ? 'Hide terminal' : 'Open terminal'}
                    </Button>
                  </span>
                </div>

                {terminalOpen ? (
                  <div
                    className={cn(
                      'overflow-hidden rounded-b-2xl border-t border-border-subtle bg-bg-card',
                      terminalExpanded ? 'h-[min(70vh,680px)]' : 'h-[360px]',
                    )}
                  >
                    <TerminalWrapper
                      mode="raw"
                      open
                      onOpenChange={setTerminalOpen}
                      context={terminalContext}
                      initialCommands={terminalInitialCommands}
                      title={terminalConfig.label}
                      isFullscreen={terminalExpanded}
                      onFullscreenChange={setTerminalExpanded}
                      className="h-full"
                    />
                  </div>
                ) : (
                  <p className="border-t border-border-subtle px-4 py-3 text-sm leading-6 text-text-secondary">
                    Open the terminal to run lab commands alongside the current step.
                  </p>
                )}
              </div>
            </aside>
          )}
        </div>

        {/* Navigation */}
        {stepList && stepList.length > 0 && activeStepIndex !== undefined && onStepSelect && (
          <LearningNav
            currentStep={activeStepIndex}
            totalSteps={stepList.length}
            isLastStep={activeStepIndex === stepList.length - 1}
            isComplete={allDone}
            onPrev={activeStepIndex > 0 ? () => handleStepSelect(activeStepIndex - 1) : undefined}
            onNext={
              activeStepIndex < stepList.length - 1 && !stepList[activeStepIndex + 1].isLocked
                ? () => handleStepSelect(activeStepIndex + 1)
                : undefined
            }
            finishContent={
              allDone && onBack ? (
                <button
                  type="button"
                  onClick={onBack}
                  className="btn-secondary inline-flex min-h-[44px] flex-1 md:flex-none items-center justify-center gap-1.5 px-5 py-2.5"
                >
                  {backLabel ?? 'Back'}
                </button>
              ) : undefined
            }
          />
        )}

        {/* Optional page-specific progress detail; the hero owns the main bar. */}
        {progressContent}

        {allDone && (
          <div className="rounded-lg border border-accent/20 bg-accent/5 px-6 py-5 text-center">
            <span className="text-[13px] font-medium text-accent">
              {"Operation complete. Mission debrief available above."}
            </span>
          </div>
        )}

        {footer}
      </LearningWorkspaceShell>
    </div>
  );
}