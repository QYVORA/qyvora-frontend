export interface PwaStatusCopy {
  update: {
    title: string;
    body: string;
    action: string;
  };
  offline: {
    label: string;
    body: string;
  };
  install: {
    title: string;
    bodyPrompt: string;
    bodyIos: string;
    shareLabel: string;
    addLabel: string;
    action: string;
    dismissLabel: string;
  };
}

export const PWA_STATUS_COPY: PwaStatusCopy = {
  update: {
    title: 'Update ready',
    body: 'A new build of QYVORA is installed. Reload to switch to it.',
    action: 'Reload',
  },
  offline: {
    label: '// OFFLINE',
    body: 'Cached rooms keep working. Progress syncs when you reconnect.',
  },
  install: {
    title: 'Install QYVORA',
    bodyPrompt: 'Run the labs offline, straight from your home screen.',
    bodyIos: 'Tap share, then add QYVORA to your home screen.',
    shareLabel: 'Share',
    addLabel: 'Add to Home Screen',
    action: 'Install',
    dismissLabel: 'Dismiss install prompt',
  },
};
