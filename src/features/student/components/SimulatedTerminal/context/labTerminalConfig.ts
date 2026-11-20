import type { LabTerminalConfig, TerminalState, VFSNode } from '../types';
import { createNode, findNode, resolvePath, updateNodeAtPath } from '../engine/filesystem';

function setFile(root: VFSNode, file: NonNullable<LabTerminalConfig['files']>[number]): VFSNode {
  const resolved = resolvePath(file.path, '/', '/');
  const segments = resolved.split('/').filter(Boolean);
  if (segments.length === 0) return root;

  const leaf = createNode(segments[segments.length - 1], 'file', {
    content: file.content,
    permissions: file.permissions ?? '-rw-r--r--',
    owner: file.owner ?? 'kali',
    group: file.group ?? 'kali',
    size: file.content.length,
    executable: file.executable,
  });

  const insertAt = (parent: VFSNode, index: number): VFSNode => {
    const name = segments[index];
    const existing = parent.children.find((child) => child.name === name);

    if (index === segments.length - 1) {
      if (existing) {
        return updateNodeAtPath(parent, `/${name}`, '/', '/', () => leaf);
      }
      return { ...parent, children: [...parent.children, leaf] };
    }

    if (!existing) {
      const directory = createNode(name, 'dir');
      const populated = insertAt(directory, index + 1);
      return { ...parent, children: [...parent.children, populated] };
    }
    if (existing.type !== 'dir') return parent;

    return updateNodeAtPath(parent, `/${name}`, '/', '/', (node) => insertAt(node, index + 1));
  };

  return insertAt(root, 0);
}

export function applyLabTerminalConfig(state: TerminalState, config?: LabTerminalConfig): TerminalState {
  if (!config) return { ...state, allowedCommands: undefined };

  let root = state.root;
  for (const file of config.files ?? []) {
    root = setFile(root, file);
  }

  const requestedCwd = config.startingDirectory
    ? resolvePath(config.startingDirectory, state.cwd, state.home)
    : state.cwd;
  const cwdNode = findNode(root, requestedCwd, '/', '/');
  const cwd = cwdNode?.type === 'dir' ? requestedCwd : state.cwd;

  return {
    ...state,
    root,
    cwd,
    env: { ...state.env, ...config.env },
    allowedCommands: config.allowedCommands ? [...config.allowedCommands] : undefined,
  };
}
