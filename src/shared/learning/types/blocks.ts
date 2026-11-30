/**
 * LEARNING BLOCK TYPES — V2 SEMANTIC CONTENT MODEL
 * ==================================================
 * Core type definitions for the semantic learning block system.
 * 
 * Design principle: Separate WHAT we teach (content) from HOW we teach it 
 * (learning semantics) from HOW we present it (UI).
 */

import type { QuizQuestion } from '@/features/student/data/courses/types';
import type { DiagramDefinition } from '@/shared/components/diagrams';

// ─────────────────────────────────────────────────────────────────────────────
// BASE TYPES
// ─────────────────────────────────────────────────────────────────────────────

export type BlockType =
  | 'text'
  | 'objective'
  | 'mission'
  | 'concept'
  | 'mental-model'
  | 'diagram'
  | 'observe'
  | 'evidence'
  | 'think'
  | 'do'
  | 'command'
  | 'http'
  | 'code'
  | 'breakdown'
  | 'comparison'
  | 'checkpoint'
  | 'hint'
  | 'challenge'
  | 'command-challenge'
  | 'terminal-exercise'
  | 'lab'
  | 'playground'
  | 'lab-task'
  | 'debrief'
  | 'recall';

export interface BaseBlock {
  type: BlockType;
  id: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// NARRATIVE BLOCKS — Explanation and context
// ─────────────────────────────────────────────────────────────────────────────

/** Plain explanatory text — the reading flow */
export interface TextBlock extends BaseBlock {
  type: 'text';
  content: string; // Can be plain text or Markdown for migration compatibility
  /** Optional section heading carried from the source markdown. */
  title?: string;
}

/** Learning outcomes — what the student should be able to do */
export interface ObjectiveBlock extends BaseBlock {
  type: 'objective';
  objectives: string[];
  title?: string; // Default: "Objectives"
}

/** Student's goal/task for this learning unit */
export interface MissionBlock extends BaseBlock {
  type: 'mission';
  mission: string;
  context?: string; // Additional background
}

/** Key idea that deserves emphasis */
export interface ConceptBlock extends BaseBlock {
  type: 'concept';
  title: string;
  content: string;
  importance?: 'core' | 'supporting'; // Visual weight
}

/** Post-activity explanation — what happened and why */
export interface DebriefBlock extends BaseBlock {
  type: 'debrief';
  title?: string; // Default: "Debrief"
  content: string;
  keyTakeaways?: string[];
}

/** Summary for retention — what to remember */
export interface RecallBlock extends BaseBlock {
  type: 'recall';
  title?: string; // Default: "Remember"
  points: string[];
  /** Source list was numbered; render as an ordered list. */
  ordered?: boolean;
  /** Term/definition pairs render as a description list. */
  variant?: 'default' | 'definition';
}

// ─────────────────────────────────────────────────────────────────────────────
// VISUAL BLOCKS — Mental models and diagrams
// ─────────────────────────────────────────────────────────────────────────────

/** Mental model diagram — teach relationships */
export interface MentalModelBlock extends BaseBlock {
  type: 'mental-model';
  title?: string;
  nodes: Array<{
    id: string;
    label: string;
    description?: string;
  }>;
  connections: Array<{
    from: string;
    to: string;
    label?: string;
  }>;
  caption?: string;
}

/** Interactive diagram block using QYVORA diagram system */
export interface DiagramBlock extends BaseBlock {
  type: 'diagram';
  title?: string;
  content: DiagramDefinition;
  caption?: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// EVIDENCE BLOCKS — Show students what to notice
// ─────────────────────────────────────────────────────────────────────────────

/** Direct students to observe something specific */
export interface ObserveBlock extends BaseBlock {
  type: 'observe';
  title?: string; // Default: "Observe"
  content: string;
  artifact: 'terminal' | 'http' | 'code' | 'network' | 'file';
  artifactContent: string;
  callouts?: Array<{
    text: string;
    highlight?: string; // Text to highlight in artifact
  }>;
}

/** Terminal output, logs, evidence */
export interface EvidenceBlock extends BaseBlock {
  type: 'evidence';
  title?: string; // Default: "Evidence"
  entries: string[];
  format?: 'terminal' | 'log' | 'plain';
}

// ─────────────────────────────────────────────────────────────────────────────
// INTERACTIVE BLOCKS — Technical artifacts
// ─────────────────────────────────────────────────────────────────────────────

/** Terminal command with explanation */
export interface CommandBlock extends BaseBlock {
  type: 'command';
  command: string;
  /** Optional title carried from the source heading. */
  title?: string;
  /** Shell family used to render the prompt. Defaults to bash. */
  shell?: 'bash' | 'cmd' | 'powershell';
  /** Output lines produced by the command(s). */
  output?: string;
  /**
   * Ordered terminal session entries. When present, command and output are
   * interleaved in the order they were authored.
   */
  session?: Array<{ command?: string; output?: string }>;
  explanation?: {
    what: string; // What this command does
    why?: string; // Why we're running it
    watch?: string; // What to watch for in output
  };
  expectedOutput?: string;
  flags?: Array<{
    flag: string;
    description: string;
  }>;
}

/** HTTP request/response */
export interface HttpBlock extends BaseBlock {
  type: 'http';
  request?: {
    method: string;
    url: string;
    headers?: Record<string, string>;
    body?: string;
  };
  response?: {
    status: number;
    headers?: Record<string, string>;
    body?: string;
  };
  annotations?: Array<{
    target: string; // What to annotate
    label: string;
    description?: string;
  }>;
}

/** Code snippet with syntax highlighting */
export interface CodeBlock extends BaseBlock {
  type: 'code';
  language: string;
  code: string;
  filename?: string;
  highlights?: number[]; // Line numbers to emphasize
  explanation?: string;
}

/** Annotated code breakdown — whole script plus explained parts */
export interface BreakdownBlock extends BaseBlock {
  type: 'breakdown';
  title?: string;
  language: string;
  filename?: string;
  code: string;
  intro?: string;
  parts: Array<{
    id: string;
    lines: [number, number];
    title: string;
    what: string;
    why?: string;
    watch?: string;
  }>;
}

/** Before/after, vulnerable/safe comparison */
export interface ComparisonBlock extends BaseBlock {
  type: 'comparison';
  title?: string;
  left: {
    label: string; // e.g., "Vulnerable"
    language?: string;
    code: string;
    explanation?: string;
  };
  right: {
    label: string; // e.g., "Safer"
    language?: string;
    code: string;
    explanation?: string;
  };
  keyDifference?: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// PRACTICE BLOCKS — Active learning
// ─────────────────────────────────────────────────────────────────────────────

/** Reasoning question before revealing answer */
export interface ThinkBlock extends BaseBlock {
  type: 'think';
  question: string;
  options?: string[]; // Multiple choice options
  correctIndex?: number; // Index of correct option
  explanation?: string; // Revealed after answer
  openEnded?: boolean; // True = no validation, just prompt thinking
}

/** Action instructions */
export interface DoBlock extends BaseBlock {
  type: 'do';
  title?: string; // Default: "Try It"
  instructions: string[];
  expectedResult?: string;
  verificationHint?: string;
}

/** Learning checkpoint — quiz/flag/validation */
export interface CheckpointBlock extends BaseBlock {
  type: 'checkpoint';
  checkpointType: 'quiz' | 'flag' | 'task';
  title?: string;
  
  // Quiz checkpoint
  quiz?: {
    questions: QuizQuestion[];
    passThreshold?: number; // Percentage to pass
  };
  
  // Flag checkpoint
  flag?: {
    flagId: string;
    hint?: string;
    progressiveHints?: Array<{
      level: number;
      content: string;
    }>;
  };
  
  // Task checkpoint (manual verification)
  task?: {
    description: string;
    verificationSteps: string[];
  };
}

/** Progressive hints */
export interface HintBlock extends BaseBlock {
  type: 'hint';
  hints: Array<{
    level: number;
    label: string; // e.g., "General Guidance", "Tool Hint"
    content: string;
  }>;
}

/** Reduced-scaffolding challenge */
export interface ChallengeBlock extends BaseBlock {
  type: 'challenge';
  title: string;
  description: string;
  constraints?: string[];
  successCriteria: string[];
  resources?: string[]; // What they have available
}

export interface CommandChallengeConfig {
  id: string;
  challengeId: string;
  prompt: string;
  hint?: string;
  progressiveHints?: Array<{ level: number; content: string }>;
  length?: number;
  successMessage?: string;
}

export interface CommandChallengeBlock extends BaseBlock, CommandChallengeConfig {
  type: 'command-challenge';
  title?: string;
}

export interface TerminalExerciseConfig {
  id: string;
  title?: string;
  instructions: string[];
  ctaLabel?: string;
  initialCommands?: string[];
  completesOnOpen?: boolean;
}

export interface TerminalExerciseBlock extends BaseBlock, TerminalExerciseConfig {
  type: 'terminal-exercise';
}

/** Lab handoff */
export interface LabBlock extends BaseBlock {
  type: 'lab';
  title: string;
  labId: string;
  summary: string; // What they learned leading to this
  objectives: string[]; // What they'll do in the lab
  estimatedMinutes?: number;
}

/** Inline code playground — run snippets in the sandbox */
export interface PlaygroundBlock extends BaseBlock {
  type: 'playground';
  title?: string; // Default: "Code Playground"
  language: string;
  initialCode: string;
  expectedOutput?: string;
}

export type LabTaskType =
  | 'comprehension'
  | 'quiz'
  | 'typed_command'
  | 'fill_blank'
  | 'output_hunt'
  | 'ordering'
  | 'spot_vulnerability'
  | 'flag';

export type LabTaskDifficulty = 'beginner' | 'easy' | 'intermediate' | 'advanced';

export interface LabTaskPublic {
  schemaVersion: 1;
  id: string;
  labId: string;
  stepId: string;
  type: LabTaskType;
  difficulty: LabTaskDifficulty;
  prompt: string;
  payload: Record<string, unknown>;
  rewardPreview: {
    base: number;
    multiplier: number;
    hintPenaltyRate: number;
  };
  hints: Array<2 | 3>;
  maxFreeAttempts: number;
  retrySkus: Array<'retry:lab' | 'retry:exam'>;
}

export interface LabTaskBlock extends BaseBlock {
  type: 'lab-task';
  task: LabTaskPublic;
}

// ─────────────────────────────────────────────────────────────────────────────
// UNION TYPE
// ─────────────────────────────────────────────────────────────────────────────

export type LearningBlock =
  | TextBlock
  | ObjectiveBlock
  | MissionBlock
  | ConceptBlock
  | MentalModelBlock
  | DiagramBlock
  | ObserveBlock
  | EvidenceBlock
  | ThinkBlock
  | DoBlock
  | CommandBlock
  | HttpBlock
  | CodeBlock
  | BreakdownBlock
  | ComparisonBlock
  | CheckpointBlock
  | HintBlock
  | ChallengeBlock
  | CommandChallengeBlock
  | TerminalExerciseBlock
  | LabBlock
  | PlaygroundBlock
  | LabTaskBlock
  | DebriefBlock
  | RecallBlock;

// ─────────────────────────────────────────────────────────────────────────────
// TYPE GUARDS
// ─────────────────────────────────────────────────────────────────────────────

export function isTextBlock(block: LearningBlock): block is TextBlock {
  return block.type === 'text';
}

export function isObjectiveBlock(block: LearningBlock): block is ObjectiveBlock {
  return block.type === 'objective';
}

export function isMissionBlock(block: LearningBlock): block is MissionBlock {
  return block.type === 'mission';
}

export function isConceptBlock(block: LearningBlock): block is ConceptBlock {
  return block.type === 'concept';
}

export function isCommandBlock(block: LearningBlock): block is CommandBlock {
  return block.type === 'command';
}

export function isBreakdownBlock(block: LearningBlock): block is BreakdownBlock {
  return block.type === 'breakdown';
}

export function isCheckpointBlock(block: LearningBlock): block is CheckpointBlock {
  return block.type === 'checkpoint';
}

export function isObserveBlock(block: LearningBlock): block is ObserveBlock {
  return block.type === 'observe';
}

export function isEvidenceBlock(block: LearningBlock): block is EvidenceBlock {
  return block.type === 'evidence';
}

export function isThinkBlock(block: LearningBlock): block is ThinkBlock {
  return block.type === 'think';
}

export function isDoBlock(block: LearningBlock): block is DoBlock {
  return block.type === 'do';
}

export function isHintBlock(block: LearningBlock): block is HintBlock {
  return block.type === 'hint';
}

export function isDebriefBlock(block: LearningBlock): block is DebriefBlock {
  return block.type === 'debrief';
}

export function isRecallBlock(block: LearningBlock): block is RecallBlock {
  return block.type === 'recall';
}

export function isChallengeBlock(block: LearningBlock): block is ChallengeBlock {
  return block.type === 'challenge';
}

export function isCommandChallengeBlock(block: LearningBlock): block is CommandChallengeBlock {
  return block.type === 'command-challenge';
}

export function isTerminalExerciseBlock(block: LearningBlock): block is TerminalExerciseBlock {
  return block.type === 'terminal-exercise';
}

export function isLabBlock(block: LearningBlock): block is LabBlock {
  return block.type === 'lab';
}

export function isPlaygroundBlock(block: LearningBlock): block is PlaygroundBlock {
  return block.type === 'playground';
}

export function isLabTaskBlock(block: LearningBlock): block is LabTaskBlock {
  return block.type === 'lab-task';
}
