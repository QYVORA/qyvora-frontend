import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Minimize2, Maximize2 } from 'lucide-react';
import { IconX } from '@/shared/components/icons';
import { createInitialState, processInput, getInputPrefix } from './engine/state';
import { streamOutput, hasStreamingOutput } from './engine/streaming';
import { injectBootcampContent } from './context/bootcampContent';
import { injectCourseContent } from './context/courseContent';
import { injectLabContent } from './context/labContent';
import { getHostnameForIp } from '@/features/student/data/fakeNetwork';
import type { TerminalState, TerminalLine, TerminalContext, VFSNode } from './types';
import { z } from 'zod';
import { readStoredJson, writeStoredJson } from '@/shared/utils/safeStorage';
import { terminalStorageKeys, type TerminalStorageKeys } from './storage';
import { findNode, resolvePath } from './engine/filesystem';
import { getCommandNames } from './engine/commands';

const terminalLineSchema = z.object({
  type: z.enum(['input', 'output', 'error', 'system', 'prompt']),
  text: z.string(),
});

function isVfsNode(value: unknown, depth = 0): value is VFSNode {
  if (depth > 64 || !value || typeof value !== 'object' || Array.isArray(value)) return false;
  const node = value as Record<string, unknown>;
  if (node.type !== 'file' && node.type !== 'dir') return false;
  if (typeof node.name !== 'string') return false;
  if (typeof node.permissions !== 'string') return false;
  if (typeof node.owner !== 'string') return false;
  if (typeof node.group !== 'string') return false;
  if (typeof node.size !== 'number' || !Number.isFinite(node.size)) return false;
  if (!Array.isArray(node.children) || !node.children.every((child) => isVfsNode(child, depth + 1))) return false;
  if (node.content !== undefined && typeof node.content !== 'string') return false;
  if (node.executable !== undefined && typeof node.executable !== 'boolean') return false;
  if (node.symlink !== undefined && typeof node.symlink !== 'string') return false;
  return true;
}

const vfsNodeSchema = z.custom<VFSNode>((value) => isVfsNode(value), {
  message: 'Invalid virtual filesystem node',
});

const persistedTerminalStateSchema = z.object({
  cwd: z.string(),
  user: z.string(),
  hostname: z.string(),
  home: z.string(),
  env: z.record(z.string(), z.string()),
  history: z.array(z.string()),
  root: vfsNodeSchema,
  isRoot: z.boolean(),
  aliases: z.record(z.string(), z.string()),
  lastExitCode: z.number().int(),
  inMsfConsole: z.boolean().optional(),
  discoveredIps: z.array(z.string()),
  allowedCommands: z.array(z.string()).optional(),
});

type PersistedTerminalState = z.infer<typeof persistedTerminalStateSchema>;

function saveTerminalData(
  lines: TerminalLine[],
  state: TerminalState,
  keys: TerminalStorageKeys,
) {
  writeStoredJson(keys.lines, lines);
  const serializable: PersistedTerminalState = {
    cwd: state.cwd,
    user: state.user,
    hostname: state.hostname,
    home: state.home,
    env: state.env,
    history: state.history,
    root: state.root,
    isRoot: state.isRoot,
    aliases: state.aliases,
    lastExitCode: state.lastExitCode,
    inMsfConsole: state.inMsfConsole,
    discoveredIps: state.discoveredIps,
    allowedCommands: state.allowedCommands,
  };
  writeStoredJson(keys.state, serializable);
}

function loadTerminalLines(keys: TerminalStorageKeys): TerminalLine[] | null {
  return readStoredJson(keys.lines, z.array(terminalLineSchema).nullable(), null);
}

function loadTerminalState(keys: TerminalStorageKeys): TerminalState | null {
  const persisted = readStoredJson(keys.state, persistedTerminalStateSchema.nullable(), null);
  if (!persisted) return null;
  return {
    ...persisted,
    historyIndex: persisted.history.length,
  };
}

function collectTabMatches(
  state: TerminalState,
  token: string,
  isCommand: boolean,
): string[] {
  if (isCommand) {
    return getCommandNames().filter((command) => command.startsWith(token));
  }

  const lastSlash = token.lastIndexOf('/');
  const pathPrefix = lastSlash >= 0 ? token.slice(0, lastSlash + 1) : '';
  const fragment = lastSlash >= 0 ? token.slice(lastSlash + 1) : token;
  const directoryPath = lastSlash >= 0 ? pathPrefix || '/' : state.cwd;
  const directory = findNode(state.root, directoryPath, state.cwd, state.home);

  if (!directory || directory.type !== 'dir') return [];

  return directory.children
    .filter((child) => child.name.startsWith(fragment))
    .map((child) => `${pathPrefix}${child.name}${child.type === 'dir' ? '/' : ''}`)
    .sort();
}

interface TerminalShellProps {
  context?: TerminalContext;
  initialCommands?: string[];
  onClose?: () => void;
  onToggleFullscreen?: () => void;
  isFullscreen?: boolean;
  showChrome?: boolean;
  noWrap?: boolean;
  title?: string;
  username?: string;
}

const TERMINAL_BG = 'var(--color-bg)';
const TERMINAL_ACCENT = 'var(--color-accent)';
const TERMINAL_OUTPUT = 'var(--color-text-primary)';
const TERMINAL_ERROR = 'var(--color-danger)';
const TERMINAL_SYSTEM = 'var(--color-text-muted)';
const TERMINAL_CURSOR = 'var(--color-accent)';
const TERMINAL_TITLE_BG = 'var(--color-bg-alt)';
const TERMINAL_BORDER = 'var(--color-border-subtle)';
const TERMINAL_DIR = 'var(--color-info)';
const TERMINAL_EXEC = 'var(--color-accent)';
const TERMINAL_WARNING = 'var(--color-warning)';

const ANSI_PATTERN = new RegExp(`${String.fromCharCode(27)}\\[[0-9;]*m`, 'g');
const stripAnsi = (text: string): string => text.replace(ANSI_PATTERN, '');
const ANSI_COLORS: Record<string, string> = {
  '0': TERMINAL_OUTPUT, '1': TERMINAL_OUTPUT, '30': 'var(--color-text-muted)',
  '31': 'var(--color-danger)', '32': TERMINAL_ACCENT, '33': TERMINAL_WARNING,
  '34': TERMINAL_DIR, '35': 'var(--color-code-path)', '36': 'var(--color-info)',
  '90': 'var(--color-text-muted)', '91': 'var(--color-danger)', '92': TERMINAL_ACCENT,
  '93': TERMINAL_WARNING, '94': TERMINAL_DIR, '95': 'var(--color-code-path)',
  '96': 'var(--color-info)',
};

function renderAnsi(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const pattern = new RegExp(`${String.fromCharCode(27)}\\[([0-9;]*)m`, 'g');
  let cursor = 0;
  let color = TERMINAL_OUTPUT;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text)) !== null) {
    if (match.index > cursor) parts.push(<span key={`${cursor}-text`} style={{ color }}>{text.slice(cursor, match.index)}</span>);
    const codes = match[1].split(';');
    if (codes.includes('0')) color = TERMINAL_OUTPUT;
    const code = [...codes].reverse().find((value) => ANSI_COLORS[value]);
    if (code) color = ANSI_COLORS[code];
    cursor = pattern.lastIndex;
  }
  if (cursor < text.length) parts.push(<span key={`${cursor}-text`} style={{ color }}>{text.slice(cursor)}</span>);
  return parts;
}

function getPromptParts(state: TerminalState) {
  if (state.inMsfConsole) {
    return { msf: 'msf6 > ', userHost: '', cwd: '', indicator: '' };
  }
  const cwdDisplay = state.cwd === state.home ? '~' : state.cwd.replace(state.home, '~');
  return {
    msf: '',
    userHost: `${state.user}@${state.hostname}`,
    cwd: cwdDisplay,
    indicator: state.isRoot ? '#' : '$',
  };
}

export const TerminalShell: React.FC<TerminalShellProps> = ({
  context,
  initialCommands = [],
  onClose,
  onToggleFullscreen,
  isFullscreen,
  showChrome = true,
  noWrap = false,
  title,
  username = 'kali',
}) => {
  const storageKeys = terminalStorageKeys(context);
  const savedLines = useRef<TerminalLine[] | null>(loadTerminalLines(storageKeys));
  const savedState = useRef<TerminalState | null>(
    savedLines.current ? loadTerminalState(storageKeys) : null,
  );

  const stateRef = useRef<TerminalState>(
    savedState.current ? { ...savedState.current, user: username, env: { ...savedState.current.env, USER: username } } : createInitialState(context, username),
  );
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const streamingRef = useRef<boolean>(false);
  const streamingAbortRef = useRef<{ aborted: boolean } | null>(null);
  const tabTimingRef = useRef<{ time: number; prefix: string }>({ time: 0, prefix: '' });

  const [lines, setLines] = useState<TerminalLine[]>(() => {
    if (savedLines.current) {
      return savedLines.current;
    }

    let state = stateRef.current;

    if (context?.type === 'bootcamp' && context.bootcampId) {
      state = injectBootcampContent(state, context.bootcampId, context.phaseId, context.roomId);
    }
    if (context?.type === 'course' && context.courseId) {
      state = injectCourseContent(state, context.courseId, context.lessonId);
    }
    if (context?.type === 'lab' && context.labId) {
      state = injectLabContent(state, context.labId, context.scenarioId, context.config);
    }

    stateRef.current = state;

    const initial: TerminalLine[] = [];
    if (context?.type === 'lab') {
      initial.push({
        type: 'system',
        text: context.config?.notice ?? 'Simulated lab environment: commands run locally; no real OS isolation.',
      });
    }

    for (const cmd of initialCommands) {
      const result = processInput(cmd, state);
      initial.push(...result.lines);
      state = result.newState;
      stateRef.current = state;
    }

    return initial;
  });

  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => {
      saveTerminalData(lines, stateRef.current, storageKeys);
    }, 300);
    return () => { if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current); };
  }, [lines]);

  const prevRoomKeyRef = useRef<string>('');

  useEffect(() => {
    if (context?.type === 'bootcamp' && context.bootcampId) {
      const roomKey = `${context.bootcampId}/${context.phaseId || ''}/${context.roomId || ''}`;
      if (prevRoomKeyRef.current !== roomKey) {
        prevRoomKeyRef.current = roomKey;
        const state = stateRef.current;
        let newState = injectBootcampContent(state, context.bootcampId, context.phaseId, context.roomId);
        if (context.courseId) {
          newState = injectCourseContent(newState, context.courseId, context.lessonId);
        }
        stateRef.current = newState;
      }
    } else if (context?.type === 'course' && context.courseId) {
      const state = stateRef.current;
      const newState = injectCourseContent(state, context.courseId, context.lessonId);
      stateRef.current = newState;
    } else if (context?.type === 'lab' && context.labId) {
      const labKey = `${context.labId}/${context.scenarioId || ''}`;
      if (prevRoomKeyRef.current !== labKey) {
        prevRoomKeyRef.current = labKey;
        const state = stateRef.current;
        const newState = injectLabContent(state, context.labId, context.scenarioId, context.config);
        stateRef.current = newState;
      }
    }
  }, [context?.bootcampId, context?.phaseId, context?.roomId, context?.courseId, context?.lessonId, context?.labId, context?.scenarioId]);

  const [input, setInput] = useState('');
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [streamingActive, setStreamingActive] = useState(false);

  const stickToBottomRef = useRef(true);

  const focusInput = useCallback(() => {
    inputRef.current?.focus({ preventScroll: true });
  }, []);

  const handleOutputScroll = useCallback((event: React.UIEvent<HTMLDivElement>) => {
    const el = event.currentTarget;
    stickToBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 32;
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (el && stickToBottomRef.current) {
      requestAnimationFrame(() => {
        el.scrollTop = el.scrollHeight;
      });
    }
  }, [lines]);

  useEffect(() => {
    const el = containerRef.current;
    if (el) {
      requestAnimationFrame(() => {
        el.scrollTop = el.scrollHeight;
      });
    }
  }, []);

  const [reverseSearchActive, setReverseSearchActive] = useState(false);
  const [reverseSearchQuery, setReverseSearchQuery] = useState('');
  const [reverseSearchResults, setReverseSearchResults] = useState<number[]>([]);
  const [reverseSearchIdx, setReverseSearchIdx] = useState(-1);

  const isInitialRender = useRef(true);

  const process = useCallback(async (cmd: string) => {
    const trimmed = cmd.trim();
    if (!trimmed) return;
    stickToBottomRef.current = true;

    const prevDiscoveredIps = stateRef.current.discoveredIps;
    const result = processInput(cmd, stateRef.current);

    if (result._clearLine) {
      stateRef.current = result.newState;
      setLines([]);
      return;
    }

    if (result._exit) {
      stateRef.current = result.newState;
      setLines(prev => [...prev, ...result.lines]);
      saveTerminalData([...lines, ...result.lines], result.newState, storageKeys);
      onClose?.();
      return;
    }

    stateRef.current = result.newState;

    if ((result.newState.discoveredIps).length > (prevDiscoveredIps).length) {
      const newIps = (result.newState.discoveredIps).filter(ip => !(prevDiscoveredIps).includes(ip));
      if (newIps.length > 0) {
        const hostnames: Record<string, string> = {};
        newIps.forEach(ip => {
          const h = getHostnameForIp(ip);
          if (h && h !== ip) hostnames[ip] = h;
        });
        window.dispatchEvent(new CustomEvent('qyvora:ip-discovered', { detail: { ips: newIps, hostnames } }));
      }
    }

    if (result.streaming && hasStreamingOutput(result.streaming) && !isInitialRender.current) {
      streamingRef.current = true;
      setStreamingActive(true);
      const inputLine = result.lines[0];
      const streamingDescriptor = result.streaming;
      const finalState = result.newState;

      setLines(prev => [...prev, inputLine]);
      setHistoryIndex(-1);

      const signal = { aborted: false };
      streamingAbortRef.current = signal;

      let lastRevealed: string[] = [];
      let isFirstBatch = true;
      for await (const batch of streamOutput(streamingDescriptor, signal)) {
        if (signal.aborted) break;
        lastRevealed = batch;
        const joined = batch.join('\n');
        if (isFirstBatch) {
          setLines(prev => [...prev, { type: 'output', text: joined }]);
          isFirstBatch = false;
        } else {
          setLines(prev => {
            const updated = [...prev];
            updated[updated.length - 1] = { type: 'output', text: joined };
            return updated;
          });
        }
      }

      if (signal.aborted) {
        const partialOutput = lastRevealed.join('\n');
        setLines(prev => {
          const updated = [...prev];
          updated[updated.length - 1] = { type: 'output', text: partialOutput };
          updated.push({ type: 'system', text: '^C' });
          return updated;
        });
        stateRef.current = { ...finalState, lastExitCode: 130 };
      }

      streamingRef.current = false;
      streamingAbortRef.current = null;
      setStreamingActive(false);
      setTimeout(() => focusInput(), 50);
    } else {
      setLines(prev => [...prev, ...result.lines]);
      setHistoryIndex(-1);
    }
  }, [onClose, lines]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.ctrlKey && e.key === 'c') {
      const inputSelection = inputRef.current;
      const hasInputSelection = Boolean(
        inputSelection && inputSelection.selectionStart !== inputSelection.selectionEnd,
      );
      const hasPageSelection = Boolean(window.getSelection()?.toString());
      if (!streamingRef.current && (hasInputSelection || hasPageSelection)) {
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      if (streamingRef.current && streamingAbortRef.current) {
        streamingAbortRef.current.aborted = true;
        return;
      }
      if (input) {
        setLines(prev => [...prev, { type: 'input', text: `${getInputPrefix(stateRef.current)}${input}^C` }]);
        setInput('');
      }
      return;
    }

    if (e.ctrlKey && e.key === 'a') {
      e.preventDefault();
      e.stopPropagation();
      inputRef.current?.setSelectionRange(0, 0);
      return;
    }

    if (e.ctrlKey && e.key === 'e') {
      e.preventDefault();
      e.stopPropagation();
      const len = input.length;
      inputRef.current?.setSelectionRange(len, len);
      return;
    }

    if (e.ctrlKey && e.key === 'u') {
      e.preventDefault();
      e.stopPropagation();
      setInput('');
      return;
    }

    if (e.ctrlKey && e.key === 'k') {
      e.preventDefault();
      e.stopPropagation();
      const selStart = inputRef.current?.selectionStart || 0;
      setInput(input.slice(0, selStart));
      return;
    }

    if (e.ctrlKey && e.key === 'w') {
      e.preventDefault();
      e.stopPropagation();
      const selStart = inputRef.current?.selectionStart || input.length;
      const before = input.slice(0, selStart);
      const after = input.slice(selStart);
      const trimmed = before.replace(/\s*\S+$/, '');
      setInput(trimmed + after);
      return;
    }

    if (e.ctrlKey && e.key === 'r') {
      e.preventDefault();
      e.stopPropagation();
      if (!reverseSearchActive) {
        setReverseSearchActive(true);
        setReverseSearchQuery('');
        setReverseSearchResults([]);
        setReverseSearchIdx(-1);
      } else {
        const idx = reverseSearchIdx;
        const results = reverseSearchResults;
        if ((results).length > 0) {
          const nextIdx = (idx - 1 + (results).length) % (results).length;
          setReverseSearchIdx(nextIdx);
          setInput(stateRef.current.history[results[nextIdx]]);
        }
      }
      return;
    }

    if (reverseSearchActive) {
      if (e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        setReverseSearchActive(false);
        setReverseSearchQuery('');
        setReverseSearchResults([]);
        setReverseSearchIdx(-1);
        return;
      }
      if (e.key === 'Escape' || (e.ctrlKey && e.key === 'g')) {
        e.preventDefault();
        e.stopPropagation();
        setReverseSearchActive(false);
        setReverseSearchQuery('');
        setReverseSearchResults([]);
        setReverseSearchIdx(-1);
        setInput('');
        return;
      }
      if (e.key === 'Backspace') {
        e.preventDefault();
        e.stopPropagation();
        const newQuery = reverseSearchQuery.slice(0, -1);
        setReverseSearchQuery(newQuery);
        if (newQuery) {
          const results = stateRef.current.history
            .map((cmd, i) => ({ cmd, i }))
            .filter(({ cmd }) => cmd.includes(newQuery))
            .map(({ i }) => i);
          setReverseSearchResults(results);
          if ((results).length > 0) {
            setReverseSearchIdx((results).length - 1);
            setInput(stateRef.current.history[results[(results).length - 1]]);
          } else {
            setReverseSearchIdx(-1);
          }
        } else {
          setReverseSearchResults([]);
          setReverseSearchIdx(-1);
        }
        return;
      }
      if (e.key.length === 1) {
        e.preventDefault();
        e.stopPropagation();
        const newQuery = reverseSearchQuery + e.key;
        setReverseSearchQuery(newQuery);
        const results = stateRef.current.history
          .map((cmd, i) => ({ cmd, i }))
          .filter(({ cmd }) => cmd.includes(newQuery))
          .map(({ i }) => i);
        setReverseSearchResults(results);
        if ((results).length > 0) {
          setReverseSearchIdx((results).length - 1);
          setInput(stateRef.current.history[results[(results).length - 1]]);
        } else {
          setReverseSearchIdx(-1);
        }
        return;
      }
      return;
    }

    if (e.key === 'Enter') {
      if (streamingRef.current) return;
      process(input);
      setInput('');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const hist = stateRef.current.history;
      if (hist.length > 0) {
        const newIdx = historyIndex === -1 ? hist.length - 1 : Math.max(0, historyIndex - 1);
        setHistoryIndex(newIdx);
        setInput(hist[newIdx]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex >= 0) {
        const newIdx = historyIndex + 1;
        if (newIdx >= stateRef.current.history.length) {
          setHistoryIndex(-1);
          setInput('');
        } else {
          setHistoryIndex(newIdx);
          setInput(stateRef.current.history[newIdx]);
        }
      }
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      if (!streamingRef.current) {
        setLines([]);
      }
    } else if (e.key === 'd' && e.ctrlKey) {
      e.preventDefault();
      if (input === '') {
        process('exit');
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      e.stopPropagation();
      const trimmed = input.trim();
      if (!trimmed) return;

      const parts = trimmed.split(/\s+/);
      const lastPart = parts[parts.length - 1];
      const isCommand = parts.length === 1 && !/\s/.test(input);

      const now = Date.now();
      const isDoubleTab = (now - tabTimingRef.current.time < 500) && tabTimingRef.current.prefix === lastPart;
      tabTimingRef.current = { time: now, prefix: lastPart };

      const matches = collectTabMatches(stateRef.current, lastPart, isCommand);

      if (matches.length === 1) {
        parts[parts.length - 1] = matches[0];
        setInput(parts.join(' ') + ' ');
      } else if (matches.length > 1) {
        const commonPrefix = matches.reduce((prefix, match) => {
          let i = 0;
          while (i < prefix.length && i < match.length && prefix[i] === match[i]) i++;
          return prefix.slice(0, i);
        }, matches[0]);
        if (commonPrefix && commonPrefix !== lastPart && !isDoubleTab) {
          parts[parts.length - 1] = commonPrefix;
          setInput(parts.join(' '));
        } else {
          setLines(prev => [...prev, { type: 'system', text: matches.join('  ') }]);
        }
      }
    }
  }, [input, process, historyIndex, reverseSearchActive, reverseSearchQuery, reverseSearchResults, reverseSearchIdx]);

  useEffect(() => {
    const timer = setTimeout(() => focusInput(), 50);
    return () => clearTimeout(timer);
  }, [focusInput]);

  useEffect(() => {
    isInitialRender.current = false;
  }, []);

  const promptParts = getPromptParts(stateRef.current);

  return (
    <div data-theme-persist="dark" className="flex flex-col h-full" style={{ background: TERMINAL_BG }}>
      {showChrome && (
        <div
          className="flex items-center justify-between gap-3 px-3 py-2 shrink-0 border-b"
          style={{ background: TERMINAL_TITLE_BG, borderColor: TERMINAL_BORDER }}
        >
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-danger/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-warning/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-accent/80" />
            </span>
            <span className="truncate font-mono text-[11px] text-text-muted select-none">
              {title ?? 'qyvora@terminal'}
              <span className="text-text-muted/60"> · simulated shell · type "help"</span>
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            {onToggleFullscreen && (
              <button
                onClick={onToggleFullscreen}
                className="flex h-9 w-9 items-center justify-center rounded-md text-text-muted transition-[background-color,color] duration-[var(--dur-fast)] ease-[var(--ease-smooth)] hover:bg-surface-raised hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                aria-label={isFullscreen ? 'Minimize terminal' : 'Maximize terminal'}
              >
                {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
              </button>
            )}
            {onClose && (
              <button
                onClick={() => { saveTerminalData(lines, stateRef.current, storageKeys); onClose(); }}
                className="flex h-9 w-9 items-center justify-center rounded-md text-text-muted transition-[background-color,color] duration-[var(--dur-fast)] ease-[var(--ease-smooth)] hover:bg-surface-raised hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                aria-label="Close terminal"
              >
                <IconX size={15} />
              </button>
            )}
          </div>
        </div>
      )}

      <div
        ref={containerRef}
        role="log"
        aria-live="polite"
        aria-label="Terminal output"
        className={`flex-1 overflow-y-auto ${noWrap ? 'overflow-x-auto' : 'overflow-x-hidden'} px-3 md:px-4 pb-4 pt-2 font-mono text-xs md:text-sm leading-relaxed overscroll-contain`}
        style={{
          background: TERMINAL_BG,
          scrollbarWidth: 'thin',
          scrollbarColor: `${TERMINAL_BORDER} transparent`,
        }}
        onClick={focusInput}
        onScroll={handleOutputScroll}
      >
        {lines.map((line, i) => {
          if (line.type === 'output') {
            const subLines = line.text.split('\n');
            return (
              <div key={i}>
                {subLines.map((sub, j) => {
                  return (
                    <div key={j} className={`${noWrap ? 'whitespace-pre' : 'whitespace-pre-wrap'}`}>
                      {renderAnsi(sub)}
                    </div>
                  );
                })}
              </div>
            );
          }
          let color = TERMINAL_OUTPUT;
          if (line.type === 'error') color = TERMINAL_ERROR;
          else if (line.type === 'prompt') color = TERMINAL_ACCENT;
          else if (line.type === 'system') color = TERMINAL_SYSTEM;
          return (
            <div
              key={i}
              style={{ color }}
              className={`${noWrap ? 'whitespace-pre' : 'whitespace-pre-wrap'}`}
            >
              {stripAnsi(line.text)}
            </div>
          );
        })}
        {streamingActive && (
          <div style={{ color: TERMINAL_ACCENT }} className={`${noWrap ? 'whitespace-pre' : 'whitespace-pre-wrap'}`}>
            <span className="inline-block h-[1.15em] w-[0.6em] bg-current motion-safe:animate-pulse" />
          </div>
        )}
        {!streamingActive && (
          <div className="flex items-center">
            {reverseSearchActive ? (
              <span className="mr-1 shrink-0 whitespace-nowrap leading-relaxed" style={{ color: TERMINAL_WARNING }}>
                (reverse-i-search)`{reverseSearchQuery}':
              </span>
            ) : promptParts.msf ? (
              <span className="shrink-0 whitespace-nowrap leading-relaxed" style={{ color: TERMINAL_ACCENT }}>
                {promptParts.msf}
              </span>
            ) : (
              <span className="flex shrink-0 items-center whitespace-nowrap leading-relaxed">
                <span style={{ color: TERMINAL_ACCENT }}>{promptParts.userHost}</span>
                <span className="text-text-muted">:</span>
                <span style={{ color: TERMINAL_DIR }}>{promptParts.cwd}</span>
                <span style={{ color: TERMINAL_OUTPUT }}>{promptParts.indicator}</span>
                <span>&nbsp;</span>
              </span>
            )}
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              className="ml-1 flex-1 bg-transparent border-none outline-none font-mono text-xs md:text-sm p-0 m-0 min-h-0 h-auto leading-relaxed"
              style={{ color: TERMINAL_OUTPUT, caretColor: TERMINAL_CURSOR }}
              spellCheck={false}
              autoComplete="off"
              aria-label="Terminal input"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default TerminalShell;
