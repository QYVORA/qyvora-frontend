import React, { useEffect, useRef, useState } from 'react';
import { Loader2, ClipboardList, XCircle } from 'lucide-react';
import { IconX, IconCheck } from '@/shared/components/icons';
import Dobia from '@/shared/components/Dobia';
import request from '../../../../core/services/request';
import { useToast } from '../../../../core/contexts/ToastContext';
import { Dialog, DialogContent, ModalFooter } from '../../../../shared/components/ui/Dialog';
import { Button, Notice } from '@/shared/components/ui';
import type { RoomQuizResponse } from '@/core/services/responseSchemas';
import type { RoomQuiz, QuizQuestion } from './types';

const getApiErrorMessage = (error: unknown): string | undefined => {
  if (typeof error !== 'object' || error === null || !('response' in error)) return undefined;
  const response = error.response;
  if (typeof response !== 'object' || response === null || !('data' in response)) return undefined;
  const data = response.data;
  if (typeof data !== 'object' || data === null || !('error' in data)) return undefined;
  return typeof data.error === 'string' ? data.error : undefined;
};

interface QuizModalProps {
  moduleId: string;
  roomId: string;
  courseId: string;
  onClose: () => void;
  onPassed: () => void;
  inline?: boolean;
}

const QuizModal: React.FC<QuizModalProps> = ({ moduleId, roomId, courseId, onClose, onPassed, inline = false }) => {
  const { addToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [quiz, setQuiz] = useState<RoomQuiz | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<{
    score: number;
    passed: boolean;
    reward?: number;
  } | null>(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    const query = new URLSearchParams({
      type: 'room',
      moduleId,
      roomId,
      courseId,
    }).toString();

    request.get<RoomQuizResponse>(`/student/quiz?${query}`)
      .then((res) => {
        if (!active) return;
        const questions: QuizQuestion[] = Reflect.has(res.data, 'questions') ? res.data.questions : res.data.items;
        if (!questions.length) {
          setQuiz(null);
          setError('Quiz not available for this room yet.');
          return;
        }
        setQuiz({
          scope: { type: 'room', id: `${moduleId}:${roomId}`, courseId, moduleId, roomId },
          questions,
        });
      })
      .catch(() => {
        if (!active) return;
        setError('Could not load quiz.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [moduleId, roomId, courseId]);

  const submit = async () => {
    if (!quiz || submittingRef.current || result) return;
    if (Object.keys(answers).length < quiz.questions.length) {
      addToast('Answer all questions before submitting.', 'error');
      return;
    }
    submittingRef.current = true;
    setSubmitting(true);
    try {
      const res = await request.post<{ score?: number; passed?: boolean; reward?: { points?: number } }>(
        '/student/quiz',
        { type: 'room', moduleId, roomId, courseId, answers },
      );
      const score = Number(res.data.score || 0);
      const passed = Boolean(res.data.passed);
      const reward = Number(res.data.reward?.points || 0);
      setResult({ score, passed, reward });
      if (passed) {
        addToast(
          reward > 0
            ? `Quiz passed! ${score}% · +${reward} CP`
            : `Quiz passed! ${score}% · Complete the room to earn CP.`,
          'success',
        );
      } else {
        addToast(`Score: ${score}% · need 70% to pass`, 'info');
      }
    } catch (err: unknown) {
      addToast(getApiErrorMessage(err) || 'Could not submit quiz.', 'error');
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const resultActions = result?.passed ? (
    <Button variant="primary" onClick={onPassed}>
      {"Continue"}
    </Button>
  ) : (
    <>
      <Button variant="primary" onClick={() => { setResult(null); setAnswers({}); }}>
        {"Retry Quiz"}
      </Button>
      {!inline && (
        <Button variant="secondary" onClick={onClose}>
          {"Close"}
        </Button>
      )}
    </>
  );

  const content = (
    <div className="space-y-6">
          {loading && (
            <div className="flex items-center justify-center gap-2 py-12 text-sm text-text-muted">
              <Loader2 className="h-5 w-5 animate-spin text-accent" />
              {"Loading quiz…"}
            </div>
          )}

          {!loading && !quiz && !result && (
            <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
              <XCircle className="h-12 w-12 text-text-tertiary" />
              <p className={`text-sm ${error ? 'text-danger' : 'text-text-muted'}`}>
                {error || "Quiz not available for this room yet."}
              </p>
            </div>
          )}

          {!loading && result && (
            <div className="space-y-6">
              <div aria-live="polite" aria-atomic="true" className="text-center py-8">
                <div className={`text-7xl font-black mb-4 ${result.passed ? 'text-accent' : 'text-danger'}`}>
                  {result.score}%
                </div>
                <Notice
                  type={result.passed ? 'success' : 'warning'}
                  title={result.passed ? 'Quiz Passed' : 'Try Again'}
                  className="text-left"
                >
                  {result.passed && (result.reward ?? 0) > 0
                    ? `Excellent work! +${result.reward} CP earned`
                    : result.passed
                      ? 'Well done! Complete the room to earn CP.'
                      : 'Review the content and retry when ready.'}
                </Notice>
              </div>

              {inline ? (
                <div className="flex flex-col gap-3 [&>*]:w-full">
                  {resultActions}
                </div>
              ) : (
                <ModalFooter>{resultActions}</ModalFooter>
              )}
            </div>
          )}

          {!loading && quiz && !result && (
            <>
              <div className="mb-6 h-1.5 overflow-hidden rounded-full bg-border">
                <div
                  className="h-full rounded-full bg-accent transition-[width] duration-[var(--dur-base)] ease-[var(--ease-smooth)]"
                  style={{ width: `${(Object.keys(answers).length / quiz.questions.length) * 100}%` }}
                  role="progressbar"
                  aria-valuenow={Object.keys(answers).length}
                  aria-valuemin={0}
                  aria-valuemax={quiz.questions.length}
                  aria-label={`${Object.keys(answers).length} of ${quiz.questions.length} questions answered`}
                />
              </div>

              <div className="space-y-6">
                {quiz.questions.map((q, idx) => (
                  <div key={q.id || idx} className="space-y-3">
                    <p className="text-sm font-bold leading-relaxed text-text-primary">
                      <span className="text-accent font-mono mr-2 text-base">Q{idx + 1}.</span>
                      {q.text}
                    </p>
                    <div className="space-y-2">
                      {(Reflect.has(q, 'options') ? q.options : []).map((opt, optIdx) => {
                        const selected = Number(answers[q.id]) === optIdx;
                        return (
                          <button
                            key={`${q.id}-${optIdx}`}
                            onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                            aria-pressed={selected}
                            className={`min-h-[48px] w-full text-left text-sm rounded-lg border px-4 py-3 transition-all ${
                              selected
                                ? 'border-accent bg-accent/10 text-text-primary shadow-sm'
                                : 'border-border hover:border-accent/50 text-text-secondary hover:text-text-primary hover:bg-bg-card'
                            }`}
                          >
                            <span className="font-mono text-accent font-medium mr-2">
                              {String.fromCharCode(65 + optIdx)}.
                            </span>
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 space-y-3">
                <Button
                  onClick={submit}
                  disabled={submitting || Object.keys(answers).length < quiz.questions.length}
                  loading={submitting}
                  size="lg"
                  className="w-full"
                  icon={submitting ? undefined : <ClipboardList className="h-4 w-4" />}
                >
                  {submitting ? "Scoring…" : "Submit Quiz"}
                </Button>
                {Object.keys(answers).length < quiz.questions.length && (
                  <p className="text-center text-xs text-text-muted">
                    {`${quiz.questions.length - Object.keys(answers).length} question(s) remaining`}
                  </p>
                )}
              </div>
            </>
          )}
        </div>
  );

  if (inline) {
    return (
      <section id="room-final-quiz" className="scroll-mt-20 rounded-2xl border border-border bg-surface p-4 sm:p-5 md:scroll-mt-24 md:p-7">
        <h2 className="mb-6 text-xl font-black tracking-tight text-text-primary">Room Checkpoint</h2>
        {content}
      </section>
    );
  }

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent title={"Room Quiz"} maxWidth="max-w-5xl">
        {content}
      </DialogContent>
    </Dialog>
  );
};

export default QuizModal;
