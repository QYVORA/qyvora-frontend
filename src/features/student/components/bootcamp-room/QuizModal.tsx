import React, { useEffect, useRef, useState } from 'react';
import { Loader2, ClipboardList, XCircle } from 'lucide-react';
import { IconX, IconCheck } from '@/shared/components/icons';
import Dobia from '@/shared/components/Dobia';
import request from '../../../../core/services/request';
import { useToast } from '../../../../core/contexts/ToastContext';
import { Dialog, DialogContent } from '../../../../shared/components/ui/Dialog';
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

  const content = (
    <div>
          {loading && (
            <div className="flex items-center justify-center gap-2 py-10 text-sm text-text-muted">
              <Loader2 className="h-4 w-4 animate-spin text-accent" />
              {"Loading quiz…"}
            </div>
          )}

          {!loading && !quiz && !result && (
            <p className={`py-8 text-center text-sm ${error ? 'text-danger' : 'text-text-muted'}`}>
              {error || "Quiz not available for this room yet."}
            </p>
          )}

          {!loading && result && (
            <div className="space-y-6">
              <div aria-live="polite" aria-atomic="true" className="text-center py-6">
                <div className={`text-6xl font-black mb-3 ${result.passed ? 'text-accent' : 'text-danger'}`}>
                  {result.score}%
                </div>
                <div className={`text-sm font-bold uppercase tracking-widest mb-2 ${result.passed ? 'text-accent' : 'text-danger'}`}>
                  {result.passed ? 'Passed' : 'Try Again'}
                </div>
                {result.passed && (result.reward ?? 0) > 0 && (
                  <div className="text-xs text-text-muted">+{result.reward} CP earned</div>
                )}
                {result.passed && (result.reward ?? 0) <= 0 && (
                  <div className="mt-2 text-xs text-text-muted">Complete the room to earn CP.</div>
                )}
                {!result.passed && (
                  <p className="text-sm text-text-muted mt-3">
                    Review the content and retry when ready.
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-3">
                {result.passed ? (
                  <button
                    onClick={onPassed}
                    className="btn-primary w-full py-3 text-sm font-black uppercase"
                  >
                    {"Continue"}
                  </button>
                ) : (
                  <>
                    <button
                      onClick={() => { setResult(null); setAnswers({}); }}
                      className="btn-primary text-sm py-3"
                    >
                      {"Retry Quiz"}
                    </button>
                    {!inline && (
                      <button onClick={onClose} className="btn-secondary text-sm py-3">
                        {"Close"}
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          )}

          {!loading && quiz && !result && (
            <>
              <div className="mb-6 h-1 overflow-hidden rounded-full bg-border">
                <div
                  className="h-full rounded-full bg-accent transition-[width] duration-[var(--dur-base)] ease-[var(--ease-smooth)]"
                  style={{ width: `${(Object.keys(answers).length / quiz.questions.length) * 100}%` }}
                />
              </div>

              <div className="space-y-6">
                {quiz.questions.map((q, idx) => (
                  <div key={q.id || idx} className="space-y-3">
                    <p className="text-sm font-bold text-text-primary">
                      <span className="text-accent font-mono mr-2">Q{idx + 1}.</span>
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
                            className={`w-full text-left text-sm border-l-2 px-3 py-2.5 transition-colors ${
                              selected
                                ? 'border-accent bg-accent/5 text-text-primary'
                                : 'border-transparent hover:border-accent/30 text-text-secondary hover:text-text-primary'
                            }`}
                          >
                            <span className="font-mono text-accent mr-2">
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

              <div className="mt-8 space-y-2">
                <button
                  onClick={submit}
                  disabled={submitting || Object.keys(answers).length < quiz.questions.length}
                  className="btn-primary inline-flex w-full items-center justify-center gap-2 py-3 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {"Scoring…"}
                    </>
                  ) : (
                    "Submit Quiz"
                  )}
                </button>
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
      <section id="room-final-quiz" className="scroll-mt-20 rounded-2xl border border-border bg-surface p-5 md:scroll-mt-24 md:p-7">
        <h2 className="mb-6 text-xl font-black tracking-tight text-text-primary">Room Checkpoint</h2>
        {content}
      </section>
    );
  }

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent title={"Room Quiz"} maxWidth="max-w-5xl" className="shadow-none">
        {content}
      </DialogContent>
    </Dialog>
  );
};

export default QuizModal;
