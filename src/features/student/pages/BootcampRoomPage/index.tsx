import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft, Lock, BookOpen,
} from 'lucide-react';
import FadeIn from '@/shared/components/ui/FadeIn';
import EmptyState from '@/shared/components/ui/EmptyState';
import Button from '@/shared/components/ui/Button';
import request from '@/core/services/request';
import { useToast } from '@/core/contexts/ToastContext';
import { getLearningStructure } from '@/features/student/constants/learningStructure';
import StepCard from '@/features/student/components/bootcamp-room/StepCard';
import QuizModal from '@/features/student/components/bootcamp-room/QuizModal';
import RoomCompletionCelebration from '@/features/student/components/bootcamp-room/RoomCompletionCelebration';
import LearningWorkspaceShell from '@/shared/components/learning/LearningWorkspaceShell';
import { BOOTCAMP_BRANDING } from '@/shared/constants/bootcampBranding';
import { LearningTaskAccordion } from '@/shared/components/learning/LearningTaskAccordion';
import type { LearningTask } from '@/shared/components/learning/LearningTaskAccordion';
import { useReducedMotion } from '@/shared/hooks/useReducedMotion';
import { scrollToStepId } from '@/shared/utils/scrollToStep';
import { useRoomSession } from '@/features/student/hooks/useRoomSession';
import useStudentOverview from '@/features/student/overview/hooks/useStudentOverview';
import type { ApiCourse, ApiModule, ApiRoom } from '@/features/student/components/bootcamp-room/types';
import { asArray } from '@/shared/utils/safeData';
import SEO from '@/shared/components/SEO';
import { usePageDataReady } from '@/shared/components/PageLoader';
import { readStoredJson, writeStoredJson } from '@/shared/utils/safeStorage';
import { stepIndexesSchema } from '@/shared/utils/storageSchemas';
import PracticalExamPanel from '@/shared/components/exams/PracticalExamPanel';

// ─────────────────────────────────────────────────────────────────────────────
// UTILITY: Format time
// ─────────────────────────────────────────────────────────────────────────────
function formatTime(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  if (hours > 0) return `${hours}h ${minutes % 60}m`;
  if (minutes > 0) return `${minutes}m ${seconds % 60}s`;
  return `${seconds}s`;
}

interface RequestError {
  name?: string;
  message?: string;
  response?: {
    status?: number;
    data?: { code?: string } | null;
  };
}

const asRequestError = (error: unknown): RequestError =>
  error !== null && typeof error === 'object' ? error as RequestError : {};

// ─────────────────────────────────────────────────────────────────────────────
// MAIN PAGE
// ─────────────────────────────────────────────────────────────────────────────

const BootcampRoomPage: React.FC = () => {
  const { bootcampId, phaseId: phaseIdParam, moduleId, roomId } = useParams<{
    bootcampId?: string;
    phaseId?: string;
    moduleId?: string;
    roomId?: string;
  }>();

  const phaseId = phaseIdParam || (moduleId ? `phase${moduleId}` : undefined);
  const isQose = String(bootcampId || '').trim().toLowerCase() === 'qose';
  const config = getLearningStructure(bootcampId);
  const backTo = isQose ? `/dashboard/bootcamps/${bootcampId || 'qose'}` : '/dashboard/labs';
  const bootcampLogo = isQose ? BOOTCAMP_BRANDING.qose.logo : BOOTCAMP_BRANDING.hpb.logo;
  const navigate = useNavigate();
  const { addToast } = useToast();

  const mountedRef = useRef(true);
  const redirectCountRef = useRef(0);
  const MAX_REDIRECTS = 3;
  const { data: overview, refetch: refetchOverview } = useStudentOverview();

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  const [apiCourse, setApiCourse] = useState<ApiCourse | null>(null);
  const [apiLoading, setApiLoading] = useState(true);
  const [courseLoadError, setCourseLoadError] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const [currentStepIdx, setCurrentStepIdx] = useState(() => {
    const step = searchParams.get('step');
    return step ? Math.max(0, parseInt(step, 10) || 0) : 0;
  });
  const viewedStepsKey = `hpb_viewedSteps_${phaseId || 'hpb'}_${roomId || ''}`;
  const [viewedSteps, setViewedSteps] = useState<Set<number>>(() =>
    new Set(readStoredJson(viewedStepsKey, stepIndexesSchema, [0])),
  );
  const persistViewedSteps = useCallback((next: Set<number>) => {
    writeStoredJson(viewedStepsKey, [...next]);
  }, [viewedStepsKey]);
  const [quizPassed, setQuizPassed] = useState(false);
  const [showCompleteOverlay, setShowCompleteOverlay] = useState(false);
  const [completionCpEarned, setCompletionCpEarned] = useState(0);
  const [completing, setCompleting] = useState(false);
  const completingRef = useRef(false);

  const { timeSpent, resetSession } = useRoomSession();
  const prefersReducedMotion = useReducedMotion();

  const bootcampStatus = (() => {
    const enrolledViaStatus = overview?.bootcampStatus && overview.bootcampStatus !== 'not_enrolled' && String(overview.bootcampId || '') === String(bootcampId || '');
    const enrolledViaModules = (overview?.modules ?? []).some((m) => String(m.bootcampId || m.id || '') === String(bootcampId || ''));
    return enrolledViaStatus || enrolledViaModules ? 'enrolled' : 'not_enrolled';
  })();

  const loadCourseData = useCallback(async () => {
    setCourseLoadError(false);
    try {
      const query = bootcampId ? `?bootcampId=${encodeURIComponent(bootcampId)}` : '';
      const courseRes = await request.get(`/student/course${query}`);
      if (!mountedRef.current) return;
      const payload = courseRes.data as ApiCourse | null;
      setApiCourse(payload && typeof payload === 'object' ? {
        id: String(payload.id || ''),
        title: String(payload.title || ''),
        modules: asArray<ApiModule>(payload.modules).map((mod) => ({
          ...mod,
          rooms: asArray<ApiRoom>(mod.rooms),
        })),
      } : null);
    } catch {
      if (!mountedRef.current) return;
      setApiCourse(null);
      setCourseLoadError(true);
      addToast("Failed to verify bootcamp access", 'error');
    }
    finally { if (mountedRef.current) setApiLoading(false); }
  }, [bootcampId, addToast]);

  const findRoomContext = useCallback((phId: string | undefined, rmId: string | undefined) => {
    if (!phId || !rmId || !apiCourse) return null;
    const phaseConfig = config.phases.find((item) => item.id === phId);
    const configRoom = phaseConfig?.rooms.find((item) => item.id === rmId);
    if (!configRoom) return null;
    const title = String(configRoom.title || '').toLowerCase();
    for (const apiModule of apiCourse.modules ?? []) {
      const apiRoom = (apiModule.rooms ?? []).find(
        (item) => String(item.title || '').toLowerCase() === title,
      );
      if (apiRoom) return { apiModule, apiRoom, configRoom };
    }
    return null;
  }, [apiCourse, config]);

  const markRoomComplete = async (phId: string, rmId: string) => {
    if (completingRef.current || isRoomComplete) return;
    completingRef.current = true;
    setCompleting(true);
    try {
      const context = findRoomContext(phId, rmId);
      const phaseNum = context?.apiModule.moduleId ?? parseInt(phId.replace('phase', ''), 10);
      const roomNum = context?.apiRoom.roomId
        ?? phaseNum * 100 + (config.phases.find((item) => item.id === phId)?.rooms.findIndex((item) => item.id === rmId) ?? 0) + 1;
      const response = await request.post<{ reward?: { points?: number } }>(`/student/modules/${phaseNum}/rooms/${roomNum}/complete`, {});
      if (response.data.reward?.points) setCompletionCpEarned(response.data.reward.points);
      setShowCompleteOverlay(true);
      loadCourseData();
      refetchOverview();
    } catch (err) {
      const apiError = asRequestError(err);
      // Server enforces the quiz gate (F-04): if completion was rejected
      // because no graded quiz pass exists, route the user back to the quiz.
      if (apiError.response?.status === 403 && apiError.response.data?.code === 'quiz_required') {
        setQuizPassed(false);
        const phaseConfig = (config.phases).find((p) => p.id === phId);
        const roomConfig = (phaseConfig?.rooms ?? []).find((r) => r.id === rmId);
        const checkpointIdx = (roomConfig?.steps ?? []).length ;
        setCurrentStepIdx(checkpointIdx);
        setSearchParams((prev) => {
          prev.set('step', String(checkpointIdx));
          return prev;
        }, { replace: true });
        window.requestAnimationFrame(() => {
          scrollToStepId('room-final-quiz', prefersReducedMotion ? 'auto' : 'smooth');
        });
        return;
      }
      console.error('Failed to complete room:', apiError.response?.data || err);
      addToast("Failed to mark lab as complete", 'error');
    } finally {
      completingRef.current = false;
      setCompleting(false);
    }
  };

  useEffect(() => {
    setApiLoading(true);
    loadCourseData();
  }, [loadCourseData, phaseId, roomId]);

  useEffect(() => {
    if (!phaseId || !roomId || !bootcampId || apiLoading || bootcampStatus !== 'enrolled') return;
    const context = findRoomContext(phaseId, roomId);
    if (!context) return;
    const moduleId = context.apiModule.moduleId;
    const apiRoomId = context.apiRoom.roomId;
    const controller = new AbortController();
    const callSessionOpen = async () => {
      try {
        await request.post(`/student/modules/${moduleId}/rooms/${apiRoomId}/session-open`, {}, { signal: controller.signal });
      } catch (err) {
        const apiError = asRequestError(err);
        if (apiError.name === 'CanceledError' || apiError.name === 'AbortError') return;
        if (apiError.response?.status === 403) return;
        console.error('Failed to open room session:', apiError.response?.data || apiError.message || err);
        addToast("Failed to open lab session", 'error');
      }
    };
    callSessionOpen();
    return () => controller.abort();
  }, [phaseId, roomId, bootcampId, apiLoading, bootcampStatus, addToast, findRoomContext]);

  useEffect(() => {
    if (!apiLoading && bootcampStatus === 'not_enrolled' && redirectCountRef.current < MAX_REDIRECTS) {
      redirectCountRef.current += 1;
      navigate(backTo, { replace: true });
    }
  }, [apiLoading, bootcampStatus, navigate]);

  // The URL is the source of truth for the active step. Only the step is synced
  // here — session, quiz and viewed-step state are per-room, not per-step, and
  // resetting them on every step change wiped the "in session" timer and cleared
  // a passed quiz the moment you moved between steps.
  useEffect(() => {
    const step = searchParams.get('step');
    setCurrentStepIdx(step ? Math.max(0, parseInt(step, 10) || 0) : 0);
  }, [searchParams]);

  useEffect(() => {
    setViewedSteps(new Set(readStoredJson(viewedStepsKey, stepIndexesSchema, [0])));
    setQuizPassed(false);
    resetSession();
  }, [phaseId, roomId, viewedStepsKey, resetSession]);

  useEffect(() => {
    if (apiLoading || !phaseId || !roomId) return;
    const phaseConfig = (config.phases).find((p) => p.id === phaseId);
    const roomConfig = (phaseConfig?.rooms ?? []).find((r) => r.id === roomId);
    if (!roomConfig || currentStepIdx >= (roomConfig.steps).length) return;

    setViewedSteps((prev) => {
      if (prev.has(currentStepIdx)) return prev;
      const next = new Set(prev);
      next.add(currentStepIdx);
      persistViewedSteps(next);
      return next;
    });
  }, [apiLoading, phaseId, roomId, currentStepIdx, persistViewedSteps]);

  useEffect(() => {
    if (apiLoading || !phaseId || !roomId) return;
    const phaseConfig = (config.phases).find((p) => p.id === phaseId);
    const roomConfig = (phaseConfig?.rooms ?? []).find((r) => r.id === roomId);
    const targetId = roomConfig && currentStepIdx >= (roomConfig.steps).length
      ? 'room-final-quiz'
      : `${phaseId}-${roomId}-step-${currentStepIdx + 1}`;
    scrollToStepId(targetId, prefersReducedMotion ? 'auto' : 'smooth');
  }, [apiLoading, phaseId, roomId, currentStepIdx, prefersReducedMotion]);

  const completedRooms = new Set<string>();
  (config.phases).forEach((phaseConfig) => {
    (phaseConfig.rooms).forEach((configRoom) => {
      const context = findRoomContext(phaseConfig.id, configRoom.id);
      if (context?.apiRoom.completed) completedRooms.add(`${phaseConfig.id}:${configRoom.id}`);
    });
  });

  const phase = (config.phases).find((p) => p.id === phaseId);
  const room = (phase?.rooms ?? []).find((r) => r.id === roomId);
  const roomSteps = room?.steps ?? [];
  const context = findRoomContext(phaseId, roomId);
  const apiModule = context?.apiModule;
  const apiRoom = context?.apiRoom;
  const isRoomLocked =
    courseLoadError || !apiModule || !apiRoom || Boolean(apiModule.locked || apiRoom.locked);
  const isRoomComplete = completedRooms.has(`${phaseId}:${roomId}`);
  const quizModuleId = apiModule ? String(apiModule.moduleId) : '';
  const quizCourseId = apiCourse?.id || bootcampId || '';
  const apiRoomIndex = apiModule?.rooms?.findIndex(
    (item) => String(item.title || '').toLowerCase() === String(room?.title || '').toLowerCase(),
  ) ?? -1;
  const quizRoomId = apiRoomIndex >= 0 ? String(apiRoomIndex + 1) : '';

  const goToStep = (idx: number) => {
    const isCheckpoint = Boolean(room && idx >= roomSteps.length);
    setCurrentStepIdx(idx);
    setSearchParams((prev) => {
      prev.set('step', String(idx));
      return prev;
    }, { replace: true });
    if (!isCheckpoint) {
      setViewedSteps((prev) => { const next = new Set(prev); next.add(idx); persistViewedSteps(next); return next; });
    }
    scrollToStepId(
      isCheckpoint ? 'room-final-quiz' : `${phaseId}-${roomId}-step-${idx + 1}`,
      prefersReducedMotion ? 'auto' : 'smooth',
    );
  };
  const handleComplete = async () => {
    if (completing) return; setCompleting(true);
    try {
      const nextUnviewedStep = room?.steps.findIndex((_, index) => !viewedSteps.has(index)) ?? -1;
      if (nextUnviewedStep >= 0) {
        goToStep(nextUnviewedStep);
        return;
      }
      if (!quizPassed && quizModuleId) {
        goToStep((room?.steps ?? []).length);
        return;
      }
      if (phaseId && roomId) await markRoomComplete(phaseId, roomId); else setShowCompleteOverlay(true);
    } finally { setCompleting(false); }
  };

  usePageDataReady(!apiLoading);
  if (apiLoading) return null;

  const roomTitle = room?.title || "Lab";

  if (!phase || !room || isRoomLocked) {
    return (
      <FadeIn>
        <div className="w-full bg-canvas min-h-dvh">
          <SEO
            title={roomTitle}
            description={`Complete the "${roomTitle}" lab in ${config.title} on QYVORA.`}
            noindex
          />
          <div className="w-full px-3 pt-8 pb-16 md:px-4 md:pb-20 lg:px-6 lg:pb-24">
            {!phase || !room ? (
              <EmptyState
                icon={<BookOpen className="h-6 w-6" aria-hidden="true" />}
                title={"Lab not found."}
                description={"This lab doesn't exist in the bootcamp config."}
                action={
                  <Button
                    to={backTo}
                    variant="secondary"
                    icon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
                  >
                    {isQose ? 'Back to QOSE programme' : 'Back to Labs'}
                  </Button>
                }
              />
            ) : (
              <EmptyState
                icon={<Lock className="h-6 w-6" aria-hidden="true" />}
                title={courseLoadError ? "Access could not be verified" : room.title}
                description={
                  courseLoadError
                    ? "Bootcamp access could not be confirmed. Refresh and try again."
                    : "This lab is locked. Your instructor will unlock it when it's time."
                }
                action={
                  <Button
                    to={backTo}
                    variant="secondary"
                    icon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
                  >
                    {isQose ? 'Back to QOSE programme' : 'Back to Labs'}
                  </Button>
                }
              />
            )}
          </div>
        </div>
      </FadeIn>
    );
  }

  const tasks: LearningTask[] = roomSteps.map((step, index) => ({
    id: `${phaseId}-${roomId}-step-${index + 1}`,
    title: step.title,
    description: viewedSteps.has(index) ? 'Viewed' : index === currentStepIdx ? 'Current task' : `${index + 1} of ${roomSteps.length}`,
    completed: viewedSteps.has(index),
    content: (
      <StepCard
        step={step}
        stepNum={index + 1}
        phaseId={phaseId || ''}
        roomId={roomId || ''}
        bootcampId={bootcampId}
        isActive={index === currentStepIdx}
        isViewed={viewedSteps.has(index)}
        hideHeader
        onDeckComplete={() => {
          if (index < roomSteps.length - 1) goToStep(index + 1);
          else if (quizModuleId) goToStep(roomSteps.length);
          else void handleComplete();
        }}
        continueLabel={
          index < roomSteps.length - 1
            ? 'Next step'
            : quizModuleId
              ? 'Take checkpoint'
              : 'Finish lab'
        }
      />
    ),
  }));

  if (quizModuleId) {
    tasks.push({
      id: 'room-final-quiz',
      title: 'Final checkpoint',
      description: quizPassed ? 'Passed' : 'Required before the room can be completed',
      completed: quizPassed,
      content: (
        <QuizModal
          inline
          moduleId={quizModuleId}
          roomId={quizRoomId}
          courseId={quizCourseId}
          onClose={() => {}}
          onPassed={() => {
            setQuizPassed(true);
            const allStepsViewed = roomSteps.every((_, index) => viewedSteps.has(index));
            if (allStepsViewed && phaseId && roomId) markRoomComplete(phaseId, roomId);
          }}
        />
      ),
    });
  }

  const activeTaskId = currentStepIdx < roomSteps.length
    ? tasks[currentStepIdx]?.id
    : tasks.find((task) => task.id === 'room-final-quiz')?.id;
  const nextIncompleteIdx = roomSteps.findIndex((_, index) => !viewedSteps.has(index));
  const continueIndex = nextIncompleteIdx >= 0
    ? nextIncompleteIdx
    : quizModuleId && !quizPassed
      ? roomSteps.length
      : 0;

  return (
    <FadeIn>
    <div className="w-full bg-canvas overflow-x-clip min-h-dvh">
      <SEO
        title={roomTitle}
        description={`Complete the "${roomTitle}" room in the Hacker Protocol Bootcamp on QYVORA.`}
        noindex
      />

      <RoomCompletionCelebration
        show={showCompleteOverlay} roomTitle={room.title} cpEarned={completionCpEarned}
        logoSrc={bootcampLogo}
        onClose={() => {
          setShowCompleteOverlay(false);
          navigate(backTo);
        }}
      />

      <LearningWorkspaceShell
        kicker={`${phase.codename} - ${phase.title}`}
        title={room.title}
        description={room.overview}
        backTo={backTo}
        backLabel={isQose ? 'Back to QOSE programme' : 'Back to Labs'}
        icon={<img src={bootcampLogo} alt="" />}
        heroArtSrc={bootcampLogo}
        stats={[
          { label: "min", value: room.estimatedMinutes },
          { label: "steps", value: roomSteps.length },
          { label: "in session", value: formatTime(timeSpent) },
          ...(isRoomComplete
            ? [{ label: "complete", value: '\u2713', accent: true }]
            : []),
        ]}
        progress={{
          value: roomSteps.length > 0 ? (viewedSteps.size / roomSteps.length) * 100 : 0,
          label: `${viewedSteps.size} / ${roomSteps.length} steps`,
        }}
        actions={
          <Button variant="secondary" onClick={() => goToStep(continueIndex)}>
            {isRoomComplete ? "Review lab" : nextIncompleteIdx >= 0 ? "Continue training" : "Go to checkpoint"}
          </Button>
        }
      >
          {roomSteps.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <BookOpen className="h-12 w-12 text-text-muted opacity-20 mb-4" />
              <p className="text-base font-bold text-text-muted">{"No steps available yet"}</p>
              <p className="text-sm text-text-muted/60 mt-1">{"Check back later for new content"}</p>
            </div>
          ) : (
            <>
              <LearningTaskAccordion
                tasks={tasks}
                activeId={activeTaskId}
                onActiveChange={(id) => {
                  const index = tasks.findIndex((task) => task.id === id);
                  if (index >= 0) goToStep(index);
                }}
              />

              <PracticalExamPanel roomId={roomId || ''} />

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border-subtle bg-surface px-6 py-5">
                <p className="text-sm text-text-secondary">
                  <span className="font-medium tabular-nums text-text-primary">{viewedSteps.size}</span>
                  {` of ${roomSteps.length} tasks viewed`}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {quizModuleId && !quizPassed && (
                    <Button variant="secondary" onClick={() => goToStep(roomSteps.length)}>
                      {"Go to checkpoint"}
                    </Button>
                  )}
                  <Button onClick={handleComplete} disabled={completing || isRoomComplete}>
                    {completing
                      ? "Completing…"
                      : isRoomComplete
                        ? "Room complete"
                        : quizModuleId && !quizPassed
                          ? "Go to Checkpoint"
                          : "Complete Room"}
                  </Button>
                </div>
              </div>
            </>
          )}
      </LearningWorkspaceShell>
    </div>
    </FadeIn>
  );
};

export default BootcampRoomPage;
