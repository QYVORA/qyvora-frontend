import type { LearningBlock } from '../types/blocks';
import type { QuizQuestion } from '@/features/student/data/courses/types';
import { labTaskPublicSchema } from '@/core/services/responseSchemas';

export interface ApiLearningBlock {
  id: string;
  type: string;
  order?: number;
  [key: string]: unknown;
}

const text = (value: unknown): string => (typeof value === 'string' ? value : '');
const list = (value: unknown): string[] => (Array.isArray(value) ? value.map(text).filter(Boolean) : []);
const record = (value: unknown): Record<string, unknown> => (value && typeof value === 'object' && !Array.isArray(value)
  ? value as Record<string, unknown>
  : {});
const number = (value: unknown, fallback = 0): number => (typeof value === 'number' && Number.isFinite(value) ? value : fallback);

function quizQuestion(value: unknown, index: number): QuizQuestion {
  const item = record(value);
  const choices = Array.isArray(item.choices) ? item.choices.map((choice) => text(record(choice).text)).filter(Boolean) : [];
  const correctId = text(item.correctChoiceId);
  const correctMatch = /^choice-(\d+)$/.exec(correctId);
  const fallbackIndex = choices.findIndex((choice) => choice === text(item.correctAnswer));
  const correctIndex = correctMatch ? number(Number(correctMatch[1]) - 1) : fallbackIndex >= 0 ? fallbackIndex : -1;
  return {
    id: text(item.id) || `question-${index + 1}`,
    question: text(item.prompt) || text(item.question) || `Question ${index + 1}`,
    options: choices,
    correctIndex,
    explanation: text(item.explanation),
    hint: text(item.hint) || undefined,
  };
}

function adaptOne(block: ApiLearningBlock): LearningBlock | null {
  const id = text(block.id) || `api-block-${block.type}`;
  const base = { id };
  switch (block.type) {
    case 'heading':
      return { ...base, type: 'text', title: text(block.text), content: '' };
    case 'paragraph':
      return { ...base, type: 'text', content: text(block.text) };
    case 'list':
      return { ...base, type: 'recall', title: text(block.title) || undefined, points: list(block.items), ordered: block.style === 'ordered' };
    case 'callout':
      return { ...base, type: 'concept', title: text(block.title) || text(block.tone) || 'Note', content: text(block.text), importance: 'supporting' };
    case 'code':
      return {
        ...base,
        type: 'code',
        language: text(block.language) || 'text',
        code: text(block.code),
        filename: text(block.title) || undefined,
        explanation: text(block.caption) || undefined,
      };
    case 'terminal': {
      const environment = text(block.environment);
      const shell = environment.includes('cmd') ? 'cmd' : 'bash';
      return {
        ...base,
        type: 'command',
        command: text(block.command),
        shell,
        explanation: text(block.description) ? { what: text(block.description) } : undefined,
        expectedOutput: text(block.expectedOutput) || undefined,
      };
    }
    case 'diagram':
      return {
        ...base,
        type: 'text',
        title: text(block.caption) || text(block.title) || 'Diagram',
        content: text(block.source) || text(block.diagramId),
      };
    case 'image':
      return { ...base, type: 'text', content: `[Image: ${text(block.alt) || text(block.title) || text(block.src)}]` };
    case 'table': {
      const header = list(block.headers);
      const rows = Array.isArray(block.rows) ? block.rows.map((row) => list(row).join(' | ')) : [];
      return { ...base, type: 'text', content: [header.join(' | '), ...rows].filter(Boolean).join('\n') };
    }
    case 'file':
      return { ...base, type: 'text', content: `File: ${text(block.title) || text(block.filename) || text(block.path)}${text(block.description) ? ` — ${text(block.description)}` : ''}` };
    case 'exercise':
    case 'task': {
      const instructions = [text(block.instructions), ...list(block.requirements)].filter(Boolean);
      const expected = list(block.expectedResults).join('\n') || text(block.expectedOutput);
      return {
        ...base,
        type: 'do',
        title: text(block.title) || (block.type === 'task' ? 'Task' : 'Exercise'),
        instructions: instructions.length ? instructions : [text(block.prompt)],
        expectedResult: expected || undefined,
        verificationHint: list(block.completionCriteria).join('\n') || undefined,
      };
    }
    case 'lab_task':
    case 'lab-task':
    case 'comprehension':
    case 'typed_command':
    case 'fill_blank':
    case 'output_hunt':
    case 'ordering':
    case 'spot_vulnerability':
    case 'flag':
    case 'quiz': {
      const candidate = block.labTask ?? block.task ?? block;
      const hasLabTaskEnvelope = record(candidate).schemaVersion === 1
        || block.type === 'lab_task'
        || block.type === 'lab-task';
      if (hasLabTaskEnvelope) {
        const parsed = labTaskPublicSchema.safeParse(candidate);
        if (!parsed.success) {
          return {
            ...base,
            type: 'text',
            title: 'Task unavailable',
            content: 'This task could not be displayed safely. The server did not provide a valid public task.',
          };
        }
        return { ...base, type: 'lab-task', task: parsed.data };
      }
      const questions = Array.isArray(block.questions) ? block.questions.map(quizQuestion) : [];
      return {
        ...base,
        type: 'checkpoint',
        checkpointType: 'quiz',
        title: text(block.title) || 'Check your understanding',
        quiz: { questions, passThreshold: number(block.passThreshold) || undefined },
      };
    }
    case 'assessment':
      return {
        ...base,
        type: 'do',
        title: text(block.title) || 'Assessment',
        instructions: [text(block.instructions) || text(block.prompt)].filter(Boolean),
      };
    case 'expected_output':
      return { ...base, type: 'evidence', title: text(block.title) || 'Expected output', entries: [text(block.output)], format: 'plain' };
    case 'reference':
      return { ...base, type: 'text', content: `${text(block.title) || 'Reference'}: ${text(block.url) || text(block.text)}` };
    case 'step': {
      const children = Array.isArray(block.blocks) ? block.blocks : [];
      const adapted = children
        .map((child) => adaptApiBlock(record(child) as ApiLearningBlock))
        .filter((child): child is LearningBlock => child !== null);
      return adapted.length === 1 ? adapted[0] : { ...base, type: 'text', title: text(block.title), content: '' };
    }
    default:
      return null;
  }
}

export function adaptApiBlock(block: ApiLearningBlock): LearningBlock | null {
  return adaptOne(block);
}

export function adaptApiBlocks(blocks: ApiLearningBlock[]): LearningBlock[] {
  return blocks.map(adaptOne).filter((block): block is LearningBlock => block !== null);
}
