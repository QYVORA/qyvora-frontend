import type { LabTerminalConfig } from '@/features/student/components/SimulatedTerminal/types';

const SIMULATED_NOTICE =
  'Simulated lab environment — commands run in QYVORA’s local terminal model; no real OS isolation.';

export const LAB_TERMINAL_CONFIGS: Record<string, LabTerminalConfig> = {
  privesc: {
    label: 'Privesc practice terminal',
    notice: SIMULATED_NOTICE,
    startingDirectory: '/home/kali/Projects/privesc',
    allowedCommands: [
      'whoami', 'id', 'uname', 'hostname', 'pwd', 'ls', 'cd', 'cat', 'tree',
      'find', 'grep', 'head', 'tail', 'sudo', 'ps', 'env', 'echo', 'clear',
      'help', 'history', 'reset', 'man', 'which',
    ],
    files: [
      {
        path: '/home/kali/Projects/privesc/mission-brief.txt',
        content:
          'Privilege escalation practice\n\n1. Identify the current user.\n2. Enumerate users, groups and sudo rules.\n3. Look for SUID binaries and cron jobs.\n4. Record findings in notes.txt.',
      },
    ],
  },
};

export function getLabTerminalConfig(labId: string): LabTerminalConfig {
  return {
    label: `${labId} lab terminal`,
    notice: SIMULATED_NOTICE,
    ...LAB_TERMINAL_CONFIGS[labId],
  };
}
