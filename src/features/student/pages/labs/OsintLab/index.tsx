import { useState } from 'react';
import { Globe } from 'lucide-react';
import { WalkthroughLayout, WalkthroughStep } from '@/shared/components/walkthrough/';
import type { FocusedStepListItem } from '@/shared/components/learning/FocusedStepList';
import { OSINT_CHALLENGES } from '@/features/student/data/simulations';
import LearningAccordion from '@/shared/components/learning/LearningAccordion';
import LabPage from '@/shared/components/learning/LabPage';
import { getRelatedContentForLab } from '@/shared/constants/topicMap';
import RelatedContent from '@/shared/components/RelatedContent';
import { LabListingSkeleton } from '@/features/student/components/StudentSkeletons';
import useLabAccess from '@/features/student/hooks/useLabAccess';
import useLabScenario from '@/features/student/hooks/useLabScenario';
import { getResumeLabScenario } from '@/features/student/utils/labProgress';
import { Diagram } from '@/shared/components/diagrams';
import type { DiagramDefinition } from '@/shared/components/diagrams';

type OsintChallenge = typeof OSINT_CHALLENGES[number];

const osintDiagram: DiagramDefinition = {
  id: 'osint-data-sources',
  type: 'process-flow',
  renderer: 'react-flow',
  title: 'OSINT Intelligence Gathering',
  description: 'Open-source data sources converging into an analyst-built target profile',
  nodes: [
    { id: 'social', type: 'external-service', label: 'Social Media', position: { x: 0, y: 0 }, state: 'normal' },
    { id: 'dns', type: 'external-service', label: 'DNS Records', position: { x: 0, y: 90 }, state: 'normal' },
    { id: 'whois', type: 'external-service', label: 'WHOIS', position: { x: 0, y: 180 }, state: 'normal' },
    { id: 'archive', type: 'external-service', label: 'Web Archives', position: { x: 0, y: 270 }, state: 'normal' },
    { id: 'shodan', type: 'external-service', label: 'Shodan', position: { x: 0, y: 360 }, state: 'normal' },
    { id: 'analyst', type: 'admin', label: 'OSINT Analyst', position: { x: 300, y: 180 }, state: 'active' },
    { id: 'profile', type: 'data-store', label: 'Target Profile', position: { x: 580, y: 180 }, state: 'highlighted' },
  ],
  edges: [
    { id: 'e1', source: 'social', target: 'analyst', type: 'data-flow', label: '' },
    { id: 'e2', source: 'dns', target: 'analyst', type: 'data-flow', label: '' },
    { id: 'e3', source: 'whois', target: 'analyst', type: 'data-flow', label: '' },
    { id: 'e4', source: 'archive', target: 'analyst', type: 'data-flow', label: '' },
    { id: 'e5', source: 'shodan', target: 'analyst', type: 'data-flow', label: '' },
    { id: 'e6', source: 'analyst', target: 'profile', type: 'data-flow', label: 'Correlate' },
  ],
  interaction: { zoomable: true, pannable: true },
};

const OsintLab = () => {
  const { isLocked, purchaseLab, loading, loadError, getLabPrice, balance, isPurchasingLab } = useLabAccess();
  const { activeScenario: activeChallenge, completedSteps, handleFlagSubmit, getStepState, allDone, startScenario, exitScenario } =
    useLabScenario<OsintChallenge>({
      labId: 'osint',
      getScenarioId: (c) => c.id,
      getStepIds: (c) => (c.steps ?? []).map((_, i) => `${c.id}-step-${i}`),
      initialScenario: loading
        ? null
        : getResumeLabScenario(
            OSINT_CHALLENGES.filter((challenge) => !isLocked(challenge.id)),
            (challenge) => challenge.id,
          ),
    });

  const [viewStepIdx, setViewStepIdx] = useState<number | null>(null);

  const stepCount = (activeChallenge?.steps ?? []).length ?? 0;
  const firstIncomplete = activeChallenge?.steps.findIndex((_, i) => !getStepState(i).isCompleted) ?? -1;
  const defaultActiveIndex = firstIncomplete === -1 ? stepCount + 2 : firstIncomplete + 2;
  const activeIndex = viewStepIdx ?? defaultActiveIndex;

  const stepItems: FocusedStepListItem[] = activeChallenge
    ? [
        {
          index: 0,
          number: 1,
          title: 'Mission Briefing',
          isActive: activeIndex === 0,
          isCompleted: true,
        },
        {
          index: 1,
          number: 2,
          title: `Target — ${activeChallenge.targetName}`,
          isActive: activeIndex === 1,
          isCompleted: true,
        },
        ...(activeChallenge.steps ?? []).map((step, i) => {
          const state = getStepState(i);
          return {
            index: i + 2,
            number: i + 3,
            title: `Step ${i + 1} | ${step.tool}`,
            isActive: activeIndex === i + 2,
            isCompleted: state.isCompleted,
            isLocked: state.isLocked,
          };
        }),
        {
          index: stepCount + 2,
          number: stepCount + 3,
          title: 'Mission Debrief',
          isActive: activeIndex === stepCount + 2,
          isCompleted: allDone,
          isLocked: !allDone,
        },
      ]
    : [];

  if (loading) return <LabListingSkeleton />;

  return (
    <LabPage
      labId="osint"
      title="OSINT Recon"
      accentWord="Challenge"
      description="Master open-source intelligence gathering with guided reconnaissance exercises."
      activeScenario={activeChallenge}
      celebrationShow={allDone}
      celebrationTitle={activeChallenge?.title || ''}
      celebrationCp={activeChallenge?.cpReward || 0}
      listingContent={
        <>
          <Diagram definition={osintDiagram} showControls={false} showLegend={false} className="mb-6" />
          <p className="mb-3 type-meta text-text-secondary">CP balance: <span className="text-accent">{balance} CP</span></p>
          <LearningAccordion
          items={OSINT_CHALLENGES.map((challenge) => {
            const cpCost = getLabPrice(challenge.id);
            const locked = isLocked(challenge.id);
            return {
              id: challenge.id,
              title: challenge.title,
              subtitle: `${challenge.targetName} | ${challenge.skills.slice(0, 2).join(' · ')}`,
              description: challenge.description,
              difficulty: challenge.difficulty,
              meta: (
                <span className="text-xs font-black uppercase tracking-widest text-accent">
                  {locked
                    ? loadError || !cpCost
                      ? 'Unlock unavailable'
                      : `${cpCost} CP unlock`
                    : `${challenge.cpReward} CP reward`}
                </span>
              ),
              onStart: () => startScenario(challenge),
              startLabel: "Start",
              locked,
              cpCost: locked ? cpCost || undefined : undefined,
              onUnlock: cpCost ? async () => {
                const success = await purchaseLab(challenge.id, 'osint');
                if (success) startScenario(challenge);
              } : undefined,
              unlockLoading: isPurchasingLab(challenge.id, 'osint'),
              unlockUnavailable: loadError || !cpCost,
              unlockHint: cpCost > 0 && balance < cpCost ? `Need ${cpCost - balance} more CP` : undefined,
            };
          })}
        />
        </>
      }
      relatedContent={<RelatedContent {...getRelatedContentForLab('osint')} title="Continue This Topic" />}
      walkthroughContent={
        activeChallenge ? (
          <WalkthroughLayout
            title={activeChallenge.title}
            subtitle={activeChallenge.description}
            icon={<Globe className="w-6 h-6" />}
            difficulty={activeChallenge.difficulty}
            labId="osint"
            scenarioId={activeChallenge.id}
            onBack={exitScenario}
            completedCount={completedSteps.size + 1 + (allDone ? 1 : 0)}
            totalSteps={(activeChallenge.steps ?? []).length + 2}
            stepList={stepItems}
            activeStepIndex={activeIndex}
            onStepSelect={setViewStepIdx}
            stepIdPrefix="ws-step"
          >
            <WalkthroughStep
              stepIndex={0}
              title="Mission Briefing"
              narrative={`## ${activeChallenge.title}\n\n${activeChallenge.description}\n\n**Target:** ${activeChallenge.targetName}\n\n**Skills:** ${activeChallenge.skills.join(', ')}`}
              mission={activeChallenge.description}
              objectives={[
                `Research ${activeChallenge.targetName}`,
                'Gather open-source intelligence',
                'Analyze collected data',
                'Capture the flag',
              ]}
              isLocked={false}
              isCompleted={true}
              isActive={false}
              flagId="briefing"
              labId="osint"
              onFlagSubmit={async () => ({ correct: false })}
              onComplete={() => {}}
              skipFlag
            />

            <div className="rounded-2xl border border-border/50 bg-bg-card p-4 mb-2">
              <p className="text-sm font-black text-text-primary mb-1">Target: {activeChallenge.targetName}</p>
              <p className="text-sm text-text-muted font-mono">{activeChallenge.targetDescription}</p>
            </div>

            {(activeChallenge.steps ?? []).map((step, index) => {
              const { isLocked, isCompleted, isActive } = getStepState(index);

              const narrative = index === 0 && activeChallenge.narrative
                ? `${activeChallenge.narrative}\n\n## OSINT Reconnaissance. Step ${index + 1}\n\nTool: ${step.tool}\n\n${step.explanation}\n\nExecute the command below to gather intelligence.`
                : `## OSINT Reconnaissance - Step ${index + 1}\n\nTool: ${step.tool}\n\n${step.explanation}\n\nExecute the command below to gather intelligence.`;

              return (
                <WalkthroughStep
                  key={index}
                  stepIndex={index + 1}
                  title={`Step ${index + 1} | ${step.tool}`}
                  narrative={narrative}
                  commandInstruction={step.command}
                  quiz={step.quiz}
                  isLocked={isLocked}
                  isCompleted={isCompleted}
                  isActive={isActive}
                  flagId={`${activeChallenge.id}-step-${index}`}
                  labId="osint"
                  onFlagSubmit={async (id, flag) => {
                    const res = await handleFlagSubmit(id, flag);
                    if (res.correct) setViewStepIdx(null);
                    return res;
                  }}
                  onComplete={() => setViewStepIdx(null)}
                />
              );
            })}

            <WalkthroughStep
              stepIndex={(activeChallenge.steps ?? []).length + 1}
              title="Mission Debrief"
              narrative={`## Mission Complete\n\nYou successfully gathered open-source intelligence on **${activeChallenge.targetName}**.\n\n### Key Takeaways\n\n- OSINT tools provide powerful reconnaissance capabilities\n- Public data can reveal sensitive information\n- Understanding OSINT is essential for both offense and defense\n- Always consider what your digital footprint reveals\n\n### What to Remember\n\nOSINT is a critical skill for security professionals. The same techniques used for reconnaissance can be used for defensive intelligence gathering.`}
              reflection={`What did you learn about OSINT reconnaissance? How could you use these techniques to improve an organization's security posture?`}
              isLocked={!allDone}
              isCompleted={allDone}
              isActive={false}
              flagId="debrief"
              labId="osint"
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

export default OsintLab;
