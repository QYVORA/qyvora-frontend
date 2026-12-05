import type { TerminalState, TerminalContext, TerminalLine, PipelineStage, ProcessInputResult, StreamingDescriptor } from '../types';
import { getTimingProfile } from './streaming';
import { buildDefaultFilesystem } from '../data/defaultFilesystem';
import { executeCommandInternal } from './commands';
import { parse, expandHistory, expandVars, applyGlobbing, executeSequence } from './parser';
import { resolvePath, findNode, addChild, updateNodeAtPath } from './filesystem';
import { pathBasename, pathDirname } from './filesystem';
import { applyLabTerminalConfig } from '../context/labTerminalConfig';

export function createInitialState(context?: TerminalContext, username = 'kali'): TerminalState {
  const root = buildDefaultFilesystem();

  return applyLabTerminalConfig({
    cwd: '/home/kali',
    user: username,
    hostname: 'kali',
    home: '/home/kali',
    env: {
      PATH: '/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin',
      HOME: '/home/kali',
      USER: username,
      SHELL: '/bin/bash',
      TERM: 'xterm-256color',
      EDITOR: 'nano',
      LANG: 'en_US.UTF-8',
      PS1: '\\[\\033[01;32m\\]\\u@\\h\\[\\033[00m\\]:\\[\\033[01;34m\\]\\w\\[\\033[00m\\]\\$ ',
    },
    history: [],
    historyIndex: -1,
    root,
    isRoot: false,
    aliases: {
      ll: 'ls -la',
      la: 'ls -A',
      grep: 'grep --color=auto',
    },
    lastExitCode: 0,
    discoveredIps: [],
  }, context?.config);
}

function executeStage(
  stage: PipelineStage,
  state: TerminalState,
): { result: ReturnType<typeof executeCommandInternal>; newState: TerminalState } {
  let currentState = state;

  if (stage.stdinRedirect) {
    const node = findNode(currentState.root, stage.stdinRedirect.path, currentState.cwd, currentState.home);
    if (node && node.content !== undefined) {
      stage = { ...stage, stdin: node.content };
    } else {
      return {
        result: { output: '', error: `bash: ${stage.stdinRedirect.path}: No such file or directory`, exitCode: 1 },
        newState: currentState,
      };
    }
  }

  const globbedArgs = applyGlobbing(stage.args, currentState, currentState.cwd, currentState.home);
  stage = { ...stage, args: globbedArgs };

  const result = executeCommandInternal(stage, currentState);

  let newState = currentState;
  if (result._stateOverride) {
    newState = { ...currentState, ...result._stateOverride };
  }

  if (stage.stdoutRedirect) {
    const outputContent = result.output || '';
    const resolvedPath = resolvePath(stage.stdoutRedirect.path, currentState.cwd, currentState.home);
    const parentPath = pathDirname(resolvedPath);
    const name = pathBasename(resolvedPath);
    const parentNode = findNode(newState.root, parentPath, '/', newState.home);

    if (parentNode && parentNode.type === 'dir') {
      const existing = parentNode.children.find(c => c.name === name);
      if (existing) {
        const updatedContent = stage.stdoutRedirect.append
          ? (existing.content || '') + outputContent
          : outputContent;
        const newRoot = updateNodeAtPath(newState.root, resolvedPath, currentState.cwd, currentState.home, (n) => ({
          ...n,
          content: updatedContent,
          size: updatedContent.length,
        }));
        newState = { ...newState, root: newRoot };
      } else {
        const newFile = {
          name,
          type: 'file' as const,
          content: outputContent,
          permissions: '-rw-r--r--',
          owner: newState.user,
          group: newState.user,
          size: outputContent.length,
          children: [],
        };
        const newRoot = updateNodeAtPath(newState.root, parentPath, currentState.cwd, currentState.home, (p) => ({
          ...p,
          children: [...p.children, newFile],
        }));
        newState = { ...newState, root: newRoot };
      }
    }

    return {
      result: { output: '', exitCode: result.exitCode },
      newState,
    };
  }

  return { result, newState };
}

export function processInput(
  input: string,
  state: TerminalState,
): ProcessInputResult {
  const trimmed = input.trim();
  if (!trimmed) return { lines: [], newState: state };

  const lines: TerminalLine[] = [];

  const historyExpanded = expandHistory(trimmed, state);

  const aliasExpanded = state.aliases[historyExpanded.split(' ')[0]]
    ? historyExpanded.replace(/^\S+/, state.aliases[historyExpanded.split(' ')[0]])
    : historyExpanded;

  const parsed = parse(aliasExpanded);

  if (!parsed) {
    return { lines: [], newState: state };
  }

  let currentState = state;
  let finalOutput = '';
  let finalError = '';
  let finalExitCode = 0;
  let lastStageResult: ReturnType<typeof executeCommandInternal> | null = null;
  let allStreamLines: string[] | undefined;

  let seqPtr: typeof parsed | undefined = parsed;
  let pipeInput: string | undefined;
  while (seqPtr) {
    const stage = pipeInput === undefined ? seqPtr.stage : { ...seqPtr.stage, stdin: pipeInput };
    const { result, newState } = executeStage(stage, currentState);
    currentState = newState;
    lastStageResult = result;

    if (result.output) {
      finalOutput = pipeInput === undefined
        ? (finalOutput ? finalOutput + '\n' : '') + result.output
        : result.output;
    }
    if (result.error) finalError = (finalError ? finalError + '\n' : '') + result.error;
    finalExitCode = result.exitCode;
    pipeInput = seqPtr.operator === '|' ? result.output : undefined;

    if (result.streamLines) {
      allStreamLines = result.streamLines;
      finalOutput = (result.streamLines ?? []).join('\n');
    }

    if (seqPtr.operator === '&&' && finalExitCode !== 0) break;
    if (seqPtr.operator === '||' && finalExitCode === 0) break;

    seqPtr = seqPtr.next || undefined;
  }

  lines.push({ type: 'input', text: `${getInputPrefix(state)}${trimmed}` });
  if (finalOutput) lines.push({ type: 'output', text: finalOutput });
  if (finalError) lines.push({ type: 'error', text: finalError });

  const newState: TerminalState = {
    ...currentState,
    history: [...currentState.history, trimmed],
    historyIndex: -1,
    lastExitCode: finalExitCode,
  };

  let streaming: StreamingDescriptor | undefined;
  if (allStreamLines && allStreamLines.length > 0) {
    const cmdName = parsed.stage.command;
    streaming = {
      streamLines: allStreamLines,
      timing: getTimingProfile(cmdName),
    };
  }

  return {
    lines,
    newState,
    _clearLine: lastStageResult?.clearLine,
    _exit: lastStageResult?.exit,
    streaming,
  };
}

export function getPrompt(state: TerminalState): string {
  const cwdDisplay = state.cwd === state.home ? '~' : state.cwd.replace(state.home, '~');
  const indicator = state.isRoot ? '#' : '$';
  return `${state.user}@${state.hostname}:${cwdDisplay}${indicator} `;
}

export function getInputPrefix(state: TerminalState): string {
  const cwdDisplay = state.cwd === state.home ? '~' : state.cwd.replace(state.home, '~');
  const indicator = state.isRoot ? '#' : '$';
  if (state.inMsfConsole) return 'msf6 > ';
  return `${state.user}@${state.hostname}:${cwdDisplay}${indicator} `;
}
