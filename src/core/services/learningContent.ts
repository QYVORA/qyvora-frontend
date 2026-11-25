import request from './request';
import { adaptApiBlocks, type ApiLearningBlock } from '@/shared/learning/utils/apiBlockAdapter';
import type { LearningBlock } from '@/shared/learning/types/blocks';

interface ApiLessonResponse {
  id?: string;
  title?: string;
  summary?: string;
  moduleId?: string;
  bootcampId?: string;
  contentVersion?: string;
  order?: number;
  blocks?: ApiLearningBlock[];
}

interface ApiLessonListResponse {
  moduleId?: string;
  bootcampId?: string;
  contentVersion?: string;
  lessons?: ApiLessonResponse[];
}

export interface LearningContentLesson {
  id: string;
  title: string;
  summary: string;
  moduleId: string;
  bootcampId: string;
  contentVersion: string;
  blocks: LearningBlock[];
}

export interface LearningContentLessonSummary {
  id: string;
  title: string;
  summary: string;
  moduleId: string;
  order: number;
}

export interface LearningContentLessonList {
  moduleId: string;
  bootcampId: string;
  contentVersion: string;
  lessons: LearningContentLessonSummary[];
}

function adaptLesson(value: ApiLessonResponse): LearningContentLesson {
  return {
    id: typeof value.id === 'string' ? value.id : '',
    title: typeof value.title === 'string' ? value.title : '',
    summary: typeof value.summary === 'string' ? value.summary : '',
    moduleId: typeof value.moduleId === 'string' ? value.moduleId : '',
    bootcampId: typeof value.bootcampId === 'string' ? value.bootcampId : '',
    contentVersion: typeof value.contentVersion === 'string' ? value.contentVersion : '',
    blocks: adaptApiBlocks(Array.isArray(value.blocks) ? value.blocks : []),
  };
}

const learningContentService = {
  async getLesson(lessonId: string): Promise<LearningContentLesson> {
    const response = await request.get<ApiLessonResponse>(`/student/learning/lessons/${encodeURIComponent(lessonId)}`);
    return adaptLesson(response.data);
  },

  async getLab(labId: string): Promise<LearningContentLesson> {
    const response = await request.get<ApiLessonResponse>(`/student/learning/labs/${encodeURIComponent(labId)}`);
    return adaptLesson(response.data);
  },

  async listModuleLessons(moduleId: string): Promise<LearningContentLessonList> {
    const response = await request.get<ApiLessonListResponse>(`/student/learning/modules/${encodeURIComponent(moduleId)}/lessons`);
    const data = response.data;
    return {
      moduleId: typeof data.moduleId === 'string' ? data.moduleId : '',
      bootcampId: typeof data.bootcampId === 'string' ? data.bootcampId : '',
      contentVersion: typeof data.contentVersion === 'string' ? data.contentVersion : '',
      lessons: (Array.isArray(data.lessons) ? data.lessons : []).map((value) => ({
        id: typeof value.id === 'string' ? value.id : '',
        title: typeof value.title === 'string' ? value.title : '',
        summary: typeof value.summary === 'string' ? value.summary : '',
        moduleId: typeof value.moduleId === 'string' ? value.moduleId : '',
        order: typeof value.order === 'number' && Number.isFinite(value.order) ? value.order : 0,
      })),
    };
  },
};

export default learningContentService;
