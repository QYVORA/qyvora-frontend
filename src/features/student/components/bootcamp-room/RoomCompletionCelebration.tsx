import React from 'react';
import CelebrationModal from '@/shared/components/CelebrationModal';
import Dobia from '@/shared/components/Dobia';
import ShareSection from '@/features/student/components/bootcamp-room/ShareSection';

interface Props {
  show: boolean;
  roomTitle: string;
  cpEarned: number;
  logoSrc?: string;
  onClose: () => void;
}

const RoomCompletionCelebration: React.FC<Props> = ({ show, roomTitle, cpEarned, logoSrc, onClose }) => {

  return (
    <CelebrationModal
      open={show}
      onClose={onClose}
      badge={"Room Complete!"}
      title={"Mission Complete"}
      description={`You've completed the ${roomTitle} room.`}
      rewardCp={cpEarned}
      ctaLabel={"Continue"}
      mascot={<Dobia expression="success" size="lg" />}
    >
      <ShareSection roomTitle={roomTitle} cpEarned={cpEarned} logoSrc={logoSrc} />
    </CelebrationModal>
  );
};

export default RoomCompletionCelebration;
