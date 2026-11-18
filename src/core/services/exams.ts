import { z } from 'zod';
import request from './request';
import {
  examAnswerResponseSchema,
  examQuestionsResponseSchema,
  type ExamAnswerResponse,
  type ExamQuestion,
} from './responseSchemas';

export type ExamQuestionsResult = {
  success: boolean;
  questions: ExamQuestion[];
};

export async function fetchExamQuestions(roomId: string): Promise<ExamQuestionsResult> {
  const response = await request.get<z.infer<typeof examQuestionsResponseSchema>>(
    `/student/exams/${encodeURIComponent(roomId)}`,
  );
  return {
    success: response.data.success === true,
    questions: response.data.questions.length > 0 ? response.data.questions : response.data.items,
  };
}

export async function submitExamAnswer(
  roomId: string,
  questionId: string,
  answer: string,
): Promise<ExamAnswerResponse> {
  const response = await request.post<ExamAnswerResponse>(
    `/student/exams/${encodeURIComponent(roomId)}/answer`,
    { questionId, answer },
  );
  return {
    success: response.data.success === true,
    correct: response.data.correct === true,
    completed: response.data.completed === true,
    ...(response.data.message ? { message: response.data.message } : {}),
  };
}
