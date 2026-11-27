import { useEffect, useMemo, useState } from 'react';
import { Card } from '@/shared/components/ui/Card';
import Button from '@/shared/components/ui/Button';
import Input from '@/shared/components/ui/Input';
import Textarea from '@/shared/components/ui/Textarea';
import { Notice } from '@/shared/components/ui';
import { fetchExamQuestions, submitExamAnswer } from '@/core/services/exams';
import type { ExamAnswerResponse, ExamQuestion } from '@/core/services/responseSchemas';

interface PracticalExamPanelProps {
  roomId: string;
  title?: string;
}

export function PracticalExamPanel({ roomId, title = 'Practical exam' }: PracticalExamPanelProps) {
  const [questions, setQuestions] = useState<ExamQuestion[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [results, setResults] = useState<Record<string, ExamAnswerResponse | undefined>>({});
  const [submitting, setSubmitting] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setQuestions(null);
    fetchExamQuestions(roomId)
      .then((result) => {
        if (mounted) setQuestions(result.questions);
      })
      .catch(() => {
        if (mounted) setQuestions([]);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => { mounted = false; };
  }, [roomId]);

  const orderedQuestions = useMemo(
    () => [...(questions ?? [])].sort((a, b) => a.order - b.order),
    [questions],
  );
  const correctCount = orderedQuestions.filter((question) => results[question.id]?.correct).length;
  const completed = orderedQuestions.length > 0 && correctCount === orderedQuestions.length;

  const handleSubmit = async (question: ExamQuestion) => {
    const answer = answers[question.id] ?? '';
    if (!answer.trim() || submitting === question.id) return;
    setSubmitting(question.id);
    try {
      const result = await submitExamAnswer(roomId, question.id, answer);
      setResults((prev) => ({ ...prev, [question.id]: result }));
    } catch {
      setResults((prev) => ({
        ...prev,
        [question.id]: { success: false, correct: false, completed: false, message: 'Could not check the answer. Try again.' },
      }));
    } finally {
      setSubmitting(null);
    }
  };

  if (!loading && orderedQuestions.length === 0) return null;

  return (
    <Card as="section" className="mt-8 p-[var(--app-card-pad)]">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="type-h2 text-text-primary">{title}</h2>
        {!loading && (
          <p role="status" className="type-meta text-text-secondary">
            {correctCount} / {orderedQuestions.length} correct
          </p>
        )}
      </div>
      {loading ? (
        <p role="status" className="text-sm text-text-muted">Loading questions…</p>
      ) : (
        <ol className="space-y-5">
          {orderedQuestions.map((question, index) => {
            const result = results[question.id];
            const answer = answers[question.id] ?? '';
            const inputId = `practical-exam-${roomId}-${question.id}`;
            return (
              <li key={question.id} className="rounded-md border border-border-subtle bg-canvas p-4">
                <label htmlFor={inputId} className="mb-3 block text-sm font-medium text-text-primary">
                  {index + 1}. {question.prompt}
                </label>
                {question.type === 'command' ? (
                  <Input
                    id={inputId}
                    value={answer}
                    onChange={(event) => setAnswers((prev) => ({ ...prev, [question.id]: event.target.value }))}
                    className="font-mono"
                    placeholder="Type the command you would run"
                  />
                ) : (
                  <Textarea
                    id={inputId}
                    value={answer}
                    onChange={(event) => setAnswers((prev) => ({ ...prev, [question.id]: event.target.value }))}
                    rows={3}
                    placeholder="Type your answer"
                  />
                )}
                {question.hint && <p className="mt-2 type-meta text-text-muted">Hint: {question.hint}</p>}
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <Button
                    type="button"
                    size="sm"
                    disabled={!answer.trim() || submitting === question.id || result?.correct}
                    loading={submitting === question.id}
                    onClick={() => { void handleSubmit(question); }}
                  >
                    Submit answer
                  </Button>
                  {result && (
                    <Notice
                      type={result.success === false ? 'error' : result.correct ? 'success' : 'warning'}
                      title={result.correct ? 'Correct' : 'Retry'}
                      className="min-w-0 flex-1"
                    >
                      {result.correct ? 'Correct answer accepted.' : 'Not quite'}
                      {result.message ? ` — ${result.message}` : ''}
                    </Notice>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}
      {completed && <p role="status" className="mt-5 text-sm text-accent">Exam complete.</p>}
    </Card>
  );
}

export default PracticalExamPanel;
