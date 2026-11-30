import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Volume2, VolumeX, X } from 'lucide-react';
import { playCpSound, isCpSoundMuted, setCpSoundMuted } from '@/core/services/cpSound';
import { CpAmount } from '@/shared/components/domain';
import { Notice } from '@/shared/components/ui';
import type { MissionKind } from '@/shared/components/missions/MissionBox';

interface MissionProgressToastProps {
  kind: MissionKind;
  title: string;
  reward: number;
  onDismiss: () => void;
}

const AUTO_DISMISS_MS = 6000;

const MissionProgressToast = ({ kind, title, reward, onDismiss }: MissionProgressToastProps) => {
  const [muted, setMuted] = useState(() => isCpSoundMuted());
  const onDismissRef = useRef(onDismiss);
  onDismissRef.current = onDismiss;

  useEffect(() => {
    playCpSound(kind);
  }, [kind]);

  useEffect(() => {
    const timer = window.setTimeout(() => onDismissRef.current(), AUTO_DISMISS_MS);
    return () => window.clearTimeout(timer);
  }, []);

  const toggleMuted = () => {
    const next = !muted;
    setMuted(next);
    setCpSoundMuted(next);
  };

  if (typeof document === 'undefined') return null;

  const controlClass =
    'flex min-h-[48px] min-w-[48px] items-center justify-center rounded-md border border-border-subtle bg-bg-card text-text-muted transition-colors hover:border-accent/40 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

  return createPortal(
    <div className="pointer-events-none fixed bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] left-3 right-3 z-toast max-w-[calc(100vw-1.5rem)] sm:left-auto sm:right-6 sm:w-[22rem]">
      <Notice
        type="success"
        title={`Mission complete · ${title}`}
        className="pointer-events-auto border-accent/40"
      >
        <div className="flex flex-wrap items-center gap-x-1 gap-y-2">
          <span aria-hidden="true">+</span>
          <CpAmount value={reward} variant="full" ariaLabel={`+${reward} CP earned`} className="shrink-0" />
          <span className="type-meta text-text-muted">earned</span>
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={toggleMuted}
              aria-label={muted ? 'Unmute mission sounds' : 'Mute mission sounds'}
              aria-pressed={muted}
              className={controlClass}
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss mission completion"
              className={controlClass}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      </Notice>
    </div>,
    document.body,
  );
};

export default MissionProgressToast;
