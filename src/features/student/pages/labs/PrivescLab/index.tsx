import { useState } from 'react';
import { Shield, User, Folder, Cog, Crown } from 'lucide-react';
import LearningAccordion from '@/shared/components/learning/LearningAccordion';
import LabPage from '@/shared/components/learning/LabPage';
import { WalkthroughLayout } from '@/shared/components/walkthrough/WalkthroughLayout';
import { WalkthroughStep } from '@/shared/components/walkthrough/';
import type { FocusedStepListItem } from '@/shared/components/learning/FocusedStepList';
import { PRIVESC_SCENARIOS } from '@/features/student/data/simulations';
import type { PrivescScenario } from '@/features/student/data/simulations';
import { getRelatedContentForLab } from '@/shared/constants/topicMap';
import RelatedContent from '@/shared/components/RelatedContent';
import { FlowDiagram } from '@/shared/components/diagrams/FlowDiagram';
import { LabListingSkeleton } from '@/features/student/components/StudentSkeletons';
import useLabAccess from '@/features/student/hooks/useLabAccess';
import useLabScenario from '@/features/student/hooks/useLabScenario';
import { getResumeLabScenario, recordCommandChallenge, recordQuizAttempt } from '@/features/student/utils/labProgress';

const PRIVESC_FLOW_NODES = [
  { id: 'you', label: 'You', icon: <User className="w-4 h-4" />, status: 'active' as const },
  { id: 'filesystem', label: 'Filesystem', icon: <Folder className="w-4 h-4" />, status: 'default' as const },
  { id: 'suid', label: 'SUID Binary', icon: <Cog className="w-4 h-4" />, status: 'warning' as const },
  { id: 'root', label: 'Root', icon: <Crown className="w-4 h-4" />, status: 'success' as const },
];

const PRIVESC_FLOW_ARROWS = [
  { from: 'you', to: 'filesystem', label: 'ls', type: 'solid' as const },
  { from: 'filesystem', to: 'suid', label: 'identify', type: 'dashed' as const },
  { from: 'suid', to: 'root', label: 'exploit', type: 'solid' as const },
];

const PrivescLab = () => {
  const { isLocked, purchaseLab, loading, loadError, getLabPrice, balance, isPurchasingLab } = useLabAccess();
  const { activeScenario, completedSteps, handleComplete, handleFlagSubmit, getStepState, allDone, startScenario, exitScenario } =
    useLabScenario<PrivescScenario>({
      labId: 'privesc',
      getScenarioId: (s) => s.id,
      getStepIds: (s) => (s.story?.chapters ?? []).map((ch) => ch.id),
      initialScenario: loading
        ? null
        : getResumeLabScenario(
            PRIVESC_SCENARIOS.filter((scenario) => !isLocked(scenario.id)),
            (scenario) => scenario.id,
          ),
    });
  const [viewStepIdx, setViewStepIdx] = useState<number | null>(null);

  const chapters = activeScenario?.story?.chapters ?? [];

  const firstIncomplete = chapters.findIndex((_, i) => !getStepState(i).isCompleted);
  const defaultActiveIndex = firstIncomplete === -1 ? chapters.length + 1 : firstIncomplete + 1;
  const activeIndex = viewStepIdx ?? defaultActiveIndex;

  const stepItems: FocusedStepListItem[] = activeScenario
    ? [
        {
          index: 0,
          number: 1,
          title: 'Mission Briefing',
          isActive: activeIndex === 0,
          isCompleted: true,
        },
        ...chapters.map((ch, i) => {
          const state = getStepState(i);
          return {
            index: i + 1,
            number: i + 2,
            title: ch.title,
            isActive: activeIndex === i + 1,
            isCompleted: state.isCompleted,
            isLocked: state.isLocked,
          };
        }),
        {
          index: chapters.length + 1,
          number: chapters.length + 2,
          title: 'Mission Debrief',
          isActive: activeIndex === chapters.length + 1,
          isCompleted: allDone,
          isLocked: !allDone,
        },
      ]
    : [];

  if (loading) return <LabListingSkeleton />;

  return (
    <LabPage
      labId="privesc"
      title="Privilege"
      accentWord="Escalation"
      description="Escalate from low-privilege user to root using Linux misconfigurations."
      activeScenario={activeScenario}
      celebrationShow={allDone}
      celebrationTitle={activeScenario?.title || ''}
      celebrationCp={50}
      listingContent={
        <>
          <p className="mb-3 type-meta text-text-secondary">CP balance: <span className="text-accent">{balance} CP</span></p>
          <LearningAccordion
          items={PRIVESC_SCENARIOS.map((scenario) => {
            const cpCost = getLabPrice(scenario.id);
            const locked = isLocked(scenario.id);
            return {
              id: scenario.id,
              title: scenario.title,
              subtitle: scenario.technique,
              description: scenario.description,
              difficulty: scenario.difficulty,
              meta: (
                <span className="text-xs font-black uppercase tracking-widest text-accent">
                  {locked
                    ? loadError || !cpCost
                      ? 'Unlock unavailable'
                      : `${cpCost} CP unlock`
                    : 'Free lab'}
                </span>
              ),
              onStart: () => {
                startScenario(scenario);
              },
              startLabel: "Start",
              locked,
              cpCost: locked ? cpCost || undefined : undefined,
              onUnlock: cpCost ? async () => {
                const success = await purchaseLab(scenario.id, 'privesc');
                if (success) {
                  startScenario(scenario);
                }
              } : undefined,
              unlockLoading: isPurchasingLab(scenario.id, 'privesc'),
              unlockUnavailable: loadError || !cpCost,
              unlockHint: cpCost > 0 && balance < cpCost ? `Need ${cpCost - balance} more CP` : undefined,
            };
          })}
          />
        </>
      }
      relatedContent={<RelatedContent {...getRelatedContentForLab('privesc')} title="Continue This Topic" />}
      walkthroughContent={
        activeScenario ? (
          <WalkthroughLayout
            title={activeScenario.title}
            subtitle={activeScenario.technique}
            icon={<Shield className="w-6 h-6" />}
            difficulty={activeScenario.difficulty}
            labId="privesc"
            scenarioId={activeScenario.id}
            onBack={exitScenario}
            completedCount={completedSteps.size + 1 + (allDone ? 1 : 0)}
            totalSteps={chapters.length + 2}
            stepList={stepItems}
            activeStepIndex={activeIndex}
            onStepSelect={setViewStepIdx}
            stepIdPrefix="ws-step"
          >
            <WalkthroughStep
              stepIndex={0}
              title="Mission Briefing"
              narrative={`## ${activeScenario.title}\n\n${activeScenario.description}\n\n**Technique:** ${activeScenario.technique}\n\n**Difficulty:** ${activeScenario.difficulty.charAt(0).toUpperCase() + activeScenario.difficulty.slice(1)}`}
              mission={activeScenario.description}
              objectives={[
                `Understand the ${activeScenario.technique} technique`,
                'Identify the vulnerable configuration',
                'Escalate privileges to root',
                'Capture the flag',
              ]}
              isLocked={false}
              isCompleted={true}
              isActive={false}
              flagId="briefing"
              labId="privesc"
              scenarioId={activeScenario.id}
              requiresTerminal
              commandChallenge={{
                id: 'privesc-current-user',
                challengeId: 'linux-current-user',
                prompt: 'Run the command that prints the current username.',
                hint: 'It is a single Linux command.',
                length: 6,
                successMessage: 'Correct — you identified the current user.',
              }}
              terminalExercise={{
                id: 'privesc-terminal-practice',
                title: 'Practise in the terminal',
                instructions: [
                  'Open the integrated terminal for this lab.',
                  'Run the command you entered above.',
                  'Compare the output with your enumeration notes.',
                ],
                ctaLabel: 'Open practice terminal',
              }}
              onCommandComplete={(challengeId) => recordCommandChallenge(activeScenario.id, challengeId)}
              onFlagSubmit={async () => ({ correct: false })}
              onComplete={() => {}}
              skipFlag
            />

            {chapters.map((chapter, i) => {
              const { isLocked, isCompleted, isActive } = getStepState(i);
              return (
                <WalkthroughStep
                  key={chapter.id}
                  stepIndex={i + 1}
                  title={chapter.title}
                  narrative={chapter.narrative}
                  hint={chapter.hint}
                  commandInstruction={chapter.hint}
                  quiz={chapter.quiz}
                  isLocked={isLocked}
                  isCompleted={isCompleted}
                  isActive={isActive}
                  flagId={chapter.id}
                  labId="privesc"
                  onFlagSubmit={handleFlagSubmit}
                  onQuizComplete={(passed, score) =>
                    recordQuizAttempt(activeScenario.id, `${chapter.id}-quiz`, passed, score)
                  }
                  onComplete={(stepId) => {
                    setViewStepIdx(null);
                    handleComplete(stepId);
                  }}
                >
                  {i === 0 && (
                    <FlowDiagram
                      nodes={PRIVESC_FLOW_NODES}
                      arrows={PRIVESC_FLOW_ARROWS}
                      direction="horizontal"
                    />
                  )}
                </WalkthroughStep>
              );
            })}

            <WalkthroughStep
              stepIndex={chapters.length + 1}
              title="Mission Debrief"
              narrative={`## Mission Complete\n\nYou successfully exploited the **${activeScenario.technique}** vulnerability to escalate from a low-privilege user to root.\n\n### Key Takeaways\n\n- **${activeScenario.technique}** is a common privilege escalation vector\n- Always audit SUID binaries and their configurations\n- Understanding the underlying technique is critical for both attack and defense\n\n### What to Remember\n\nThis technique applies to real-world Linux environments. Always follow responsible disclosure when discovering vulnerabilities.`}
              reflection={`What did you learn about the ${activeScenario.technique} technique? How would you defend against this in a production environment?`}
              isLocked={!allDone}
              isCompleted={allDone}
              isActive={false}
              flagId="debrief"
              labId="privesc"
              onFlagSubmit={async () => ({ correct: false })}
              onComplete={() => {}}
              skipFlag
            />
          </WalkthroughLayout>
        ) : null
      }
    />
  );
};

export default PrivescLab;
