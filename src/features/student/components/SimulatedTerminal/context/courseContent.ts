import type { VFSNode, TerminalState } from '../types';
import { upsertChild } from '../engine/filesystem';

export function injectCourseContent(
  state: TerminalState,
  courseId: string,
  lessonId?: string,
): TerminalState {
  const root = state.root;

  const homeRoot = root.children.find(c => c.name === 'home');
  if (!homeRoot) return state;
  const kaliHome = homeRoot.children.find(c => c.name === 'kali');
  if (!kaliHome) return state;
  const projectsNode = kaliHome.children.find(c => c.name === 'Projects');
  if (!projectsNode) return state;

  const courseDir: VFSNode = {
    name: 'course-' + courseId.replace(/[^a-zA-Z0-9_-]/g, ''),
    type: 'dir',
    children: [
      {
        name: 'README.md',
        type: 'file',
        content: `# Course: ${courseId}\nLesson: ${lessonId || 'Overview'}\n\nThis directory contains practice files and exercises\nfor the current lesson.\n`,
        permissions: '-rw-r--r--',
        owner: 'kali',
        group: 'kali',
        size: 120,
        children: [],
      },
      {
        name: 'exercises',
        type: 'dir',
        children: [
          {
            name: 'practice-1.txt',
            type: 'file',
            content: 'Exercise 1: Use ls to explore the file system\nExercise 2: Use cat to read this file\nExercise 3: Try pwd to see your current location\n',
            permissions: '-rw-r--r--',
            owner: 'kali',
            group: 'kali',
            size: 130,
            children: [],
          },
        ],
        permissions: 'drwxr-xr-x',
        owner: 'kali',
        group: 'kali',
        size: 4096,
      },
    ],
    permissions: 'drwxr-xr-x',
    owner: 'kali',
    group: 'kali',
    size: 4096,
  };

  const nextProjects = upsertChild(projectsNode, courseDir);
  const nextKaliHome = {
    ...kaliHome,
    children: kaliHome.children.map(c => c.name === 'Projects' ? nextProjects : c),
  };
  const nextHomeRoot = {
    ...homeRoot,
    children: homeRoot.children.map(c => c.name === 'kali' ? nextKaliHome : c),
  };
  const nextRoot = {
    ...root,
    children: root.children.map(c => c.name === 'home' ? nextHomeRoot : c),
  };

  return {
    ...state,
    root: nextRoot,
  };
}
