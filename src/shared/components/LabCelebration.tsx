import { useEffect, useState } from 'react';
import CelebrationModal from '@/shared/components/CelebrationModal';
import request from '@/core/services/request';
import type { LabCompletionResponse } from '@/core/services/responseSchemas';
import { useToast } from '@/core/contexts/ToastContext';
import { getLabBadgeAsset } from '@/shared/learning/labBadges';

interface LabCelebrationProps {
  trigger: boolean;
  title: string;
  rewardCp: number;
  labId?: string;
}

export function LabCelebration({ trigger, title, rewardCp, labId }: LabCelebrationProps) {
  const { addToast } = useToast();
  const [open, setOpen] = useState(false);
  const [awardedCp, setAwardedCp] = useState(rewardCp);
  const asset = labId ? getLabBadgeAsset(labId) : undefined;

  useEffect(() => {
    if (!trigger || !labId) return;
    let active = true;
    request.post<LabCompletionResponse>(`/student/labs/${encodeURIComponent(labId)}/complete`)
      .then((response) => {
        if (!active) return;
        const data = response.data;
        if (!data.success) {
          addToast('Could not save Lab completion. Please try again.', 'error');
          return;
        }
        const rewardPoints = typeof data.reward?.points === 'number' ? data.reward.points : 0;
        const points = data.cpAwarded > 0 ? data.cpAwarded : rewardPoints;
        if (data.alreadyCompleted || points <= 0) {
          addToast('Lab already completed. No additional CP was awarded.', 'info');
          setOpen(false);
          return;
        }
        setAwardedCp(points);
        setOpen(true);
      })
      .catch(() => {
        if (active) addToast('Could not save Lab completion. Please try again.', 'error');
      });
    return () => { active = false; };
  }, [trigger, labId, addToast]);

  return (
    <CelebrationModal
      open={open}
      onClose={() => setOpen(false)}
      badge={asset ? asset.title : 'Lab Complete'}
      badgeImage={asset?.image}
      badgeImageAlt={asset ? `${asset.title} badge` : undefined}
      title={'Mission Complete'}
      description={`You captured the flag and completed ${title}.`}
      rewardCp={awardedCp}
      ctaLabel={'Continue'}
    />
  );
}
