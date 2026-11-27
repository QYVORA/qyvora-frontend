import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { FadeIn, EmptyState } from '@/shared/components/ui';
import SEO from '@/shared/components/SEO';
import {
  getCourseMetaById,
  getCategoryMetaById,
  type CourseLessonMeta,
} from '@/features/student/data/courses/courseStructure';
import { LearningContentRenderer } from '@/shared/learning';
import type { LearningBlock } from '@/shared/learning';
import LearningWorkspaceShell from '@/shared/components/learning/LearningWorkspaceShell';
import { LearningTaskAccordion } from '@/shared/components/learning/LearningTaskAccordion';
import type { LearningTask } from '@/shared/components/learning/LearningTaskAccordion';
import request from '@/core/services/request';
import learningContentService from '@/core/services/learningContent';
import { useToast } from '@/core/contexts/ToastContext';
import CelebrationModal from '@/shared/components/CelebrationModal';
import { useCelebrationTrigger } from '@/shared/hooks/useCelebrationTrigger';
import Button from '@/shared/components/ui/Button';
import { getLabBadgeAsset } from '@/shared/learning/labBadges';
import { readStoredJson, writeStoredJson } from '@/shared/utils/safeStorage';
import { courseProgressSchema } from '@/shared/utils/storageSchemas';

const STORAGE_KEY = 'qyvora_course_progress';

interface CourseLessonContentProps {
  lesson: CourseLessonMeta;
  index: number;
  hasQuiz: boolean;
  onComplete: () => void;
}

const CourseLessonContent: React.FC<CourseLessonContentProps> = ({ lesson, index, hasQuiz, onComplete }) => {
  const [content, setContent] = useState<Awaited<ReturnType<typeof learningContentService.getLesson>> | null>(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;
    setContent(null);
    setLoadError(false);
    learningContentService.getLesson(lesson.id)
      .then((value) => {
        if (active) setContent(value);
      })
      .catch(() => {
        if (active) setLoadError(true);
      });
    return () => {
      active = false;
    };
  }, [lesson.id]);

  if (!content && !loadError) {
    return <p className="text-sm text-text-muted font-mono" role="status">Loading learning content…</p>;
  }

  if (loadError) {
    return (
      <p className="text-sm text-danger font-mono" role="status">
        Learning content is unavailable. Please refresh and try again.
      </p>
    );
  }

  const blocks: LearningBlock[] = content?.blocks ?? [];

  return (
    <LearningContentRenderer
      unit={{
        id: lesson.id,
        number: index + 1,
        title: content?.title || lesson.title,
        blocks,
        completionType: hasQuiz ? 'checkpoint' : 'view',
      }}
      context={{
        surface: 'course',
        sequenceId: lesson.id,
        unitId: lesson.id,
        onComplete,
      }}
    />
  );
};

const CourseLessonPage: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { addToast } = useToast();
  const course = getCourseMetaById(courseId || '');
  const badge = getLabBadgeAsset(courseId || '');

  const [completedLessons, setCompletedLessons] = useState<Set<string>>(new Set());
  const [resumeIdx, setResumeIdx] = useState<number | null>(null);
  const [completionAwarded, setCompletionAwarded] = useState(false);

  const totalLessons = (course?.lessons ?? []).length;

  useEffect(() => {
    if (!courseId) return;
    const saved = readStoredJson(
      `${STORAGE_KEY}_${courseId}`,
      courseProgressSchema,
      { completedLessons: [], lastLesson: 0 },
    );
    setCompletedLessons(new Set(saved.completedLessons));
    setResumeIdx(saved.lastLesson);
  }, [courseId]);

  const lessonParam = Number(searchParams.get('lesson'));
  const lessonParamValid = Number.isInteger(lessonParam) && lessonParam >= 0 && lessonParam < totalLessons;
  const currentLessonIdx = lessonParamValid
    ? lessonParam
    : resumeIdx !== null
      ? Math.min(resumeIdx, Math.max(totalLessons - 1, 0))
      : 0;

  const currentLesson = course?.lessons[currentLessonIdx];

  const completedCount = completedLessons.size;
  const progress = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;
  const allComplete = totalLessons > 0 && completedLessons.size === totalLessons;
  const nextIncompleteIdx = course?.lessons.findIndex((lesson) => !completedLessons.has(lesson.id)) ?? -1;
  const [celebrationOpen, setCelebrationOpen] = useCelebrationTrigger(completionAwarded);

  const selectLesson = useCallback((idx: number) => {
    if (totalLessons === 0) return;
    const clamped = Math.max(0, Math.min(idx, totalLessons - 1));
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('lesson', String(clamped));
      return next;
    }, { replace: true });
  }, [totalLessons, setSearchParams]);

  const saveProgress = useCallback((lessons: Set<string>, idx: number) => {
    if (!courseId) return;
    writeStoredJson(`${STORAGE_KEY}_${courseId}`, {
      completedLessons: [...lessons],
      lastLesson: idx,
    });
  }, [courseId]);

  const markLessonComplete = useCallback((lesson: CourseLessonMeta, idx: number) => {
    const next = new Set([...completedLessons, lesson.id]);
    setCompletedLessons(next);
    saveProgress(next, idx);
    if (courseId && next.size === totalLessons) {
      request.post(`/student/labs/${encodeURIComponent(courseId)}/complete`)
        .then(() => setCompletionAwarded(true))
        .catch(() => addToast('Could not save Lab completion. Please try again.', 'error'));
    }
  }, [completedLessons, saveProgress, courseId, totalLessons, addToast]);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent('course:updateMeta', {
      detail: {
        currentLessonIdx,
        totalLessons,
        progress,
      },
    }));
  }, [currentLessonIdx, totalLessons, progress]);

  if (!course) {
    return (
      <div className="min-h-dvh w-full bg-canvas px-3 py-16 md:px-4 lg:px-6">
        <EmptyState
          title={"Lab not found."}
          description={"This Lab does not exist or was removed."}
          action={
            <Button
              to="/dashboard/labs"
              variant="secondary"
              icon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
            >
              {"Back to Labs"}
            </Button>
          }
        />
      </div>
    );
  }

  const category = getCategoryMetaById(course.categoryId);

  const tasks: LearningTask[] = course.lessons.map((lesson, index) => {
    const isCompleted = completedLessons.has(lesson.id);

    return {
      id: `lesson-${lesson.id}`,
      title: lesson.title,
      description: isCompleted
        ? 'Completed'
        : index === currentLessonIdx
          ? `Lesson ${index + 1} of ${totalLessons} · current`
          : `Lesson ${index + 1} of ${totalLessons}`,
      completed: isCompleted,
      meta: (
        <span className="flex items-center gap-1.5">
          {lesson.hasQuiz && (
            <span className="rounded-md bg-accent/10 px-1.5 py-0.5 text-[12px] font-medium text-accent">Quiz</span>
          )}
          {lesson.hasCodePlayground && (
            <span className="rounded-md bg-accent/10 px-1.5 py-0.5 text-[12px] font-medium text-accent">Code</span>
          )}
        </span>
      ),
      content: (
        <div className="space-y-8">
          <CourseLessonContent
            lesson={lesson}
            index={index}
            hasQuiz={Boolean(lesson.hasQuiz)}
            onComplete={() => markLessonComplete(lesson, index)}
          />

          <div className="flex flex-wrap items-center gap-3 border-t border-border-subtle pt-6">
            <Button
              onClick={() => markLessonComplete(lesson, index)}
              variant={isCompleted ? 'secondary' : 'primary'}
              icon={
                isCompleted
                  ? <Check className="h-4 w-4" aria-hidden="true" />
                  : undefined
              }
            >
              {isCompleted ? "Completed" : "Mark complete"}
            </Button>
            {index < totalLessons - 1 && (
              <Button
                variant="secondary"
                onClick={() => selectLesson(index + 1)}
                trailingIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
              >
                {"Next lesson"}
              </Button>
            )}
          </div>
        </div>
      ),
    };
  });

  const activeTaskId = currentLesson ? `lesson-${currentLesson.id}` : undefined;

  return (
    <FadeIn>
      <div className="w-full bg-canvas">
        <SEO title={course.title} description={course.description} noindex />

        <CelebrationModal
          open={celebrationOpen}
          onClose={() => setCelebrationOpen(false)}
          badge={"Lab Complete"}
          badgeImage={badge?.image}
          badgeImageAlt={badge ? `${badge.title} badge` : undefined}
          title={"Lab Complete"}
          description={`You completed every lesson in ${course.title}. Outstanding work.`}
          ctaLabel={"Continue"}
        />

        <LearningWorkspaceShell
          kicker={category?.name}
          title={course.title}
          description={course.description}
          backTo="/dashboard/labs"
          backLabel={"Back to Labs"}
          icon={badge?.image ? <img src={badge.image} alt="" /> : undefined}
          heroArtSrc={badge?.image}
          stats={[
            { label: "Progress", value: `${progress}%`, accent: true },
            { label: "Lessons", value: `${completedCount}/${totalLessons}` },
            { label: "Time", value: `${course.estimatedMinutes} min` },
            { label: "Level", value: course.skillLevel },
          ]}
          progress={{
            value: progress,
            label: `${completedCount}/${totalLessons}`,
          }}
          actions={
            <Button
              onClick={() => selectLesson(nextIncompleteIdx >= 0 ? nextIncompleteIdx : 0)}
              trailingIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
            >
              {allComplete ? "Review Lab" : completedCount > 0 ? "Continue learning" : "Start learning"}
            </Button>
          }
        >
          <LearningTaskAccordion
            tasks={tasks}
            activeId={activeTaskId}
            onActiveChange={(id) => {
              const index = tasks.findIndex((task) => task.id === id);
              if (index >= 0) selectLesson(index);
            }}
          />
        </LearningWorkspaceShell>
      </div>
    </FadeIn>
  );
};

export default CourseLessonPage;
