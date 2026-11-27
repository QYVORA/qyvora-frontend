import React from 'react';
import {
  IconArrowRight,
  IconCheck,
  IconLock,
} from '@/shared/components/icons';
import HpbAvatar, { type HpbVariant } from '@/shared/components/HpbAvatar';
import { Badge } from '@/shared/components/ui';
import { Card, CardFooter, CardHeader } from '@/shared/components/ui/Card';
import type { Room } from '@/features/student/components/bootcamp-course/types';
import type { BootcampPhase, LearningRoomMeta } from '@/features/student/constants/learningStructure';

interface RoomCardProps {
  bootcampId: string;
  room: Room;
  roomIdx: number;
  configPhase?: BootcampPhase;
  configRoom?: Partial<LearningRoomMeta>;
  isLocked?: boolean;
}

const RoomCard: React.FC<RoomCardProps> = ({
  bootcampId,
  room,
  roomIdx,
  configPhase,
  configRoom,
  isLocked,
}) => {
  const isRoomLocked = Boolean(isLocked ?? room.locked);
  const roomDone = Boolean(room.completed);
  const roomPath = configPhase && configRoom
    ? `/dashboard/bootcamps/${bootcampId}/phases/${configPhase.id}/rooms/${configRoom.id}`
    : null;
  const to = !isRoomLocked && roomPath ? roomPath : undefined;

  return (
    <Card
      as="article"
      to={to}
      muted={isRoomLocked}
      className="group flex h-full min-w-0 flex-col overflow-hidden"
    >
      <div className="flex min-h-[80px] w-full shrink-0 items-center justify-center border-b border-border/50 bg-accent/[0.03] px-4 py-3">
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center">
            {roomDone ? (
              <IconCheck size={16} className="text-accent" />
            ) : (
              <span className="text-xs font-bold text-accent">{String(roomIdx + 1).padStart(2, '0')}</span>
            )}
          </div>
          {isRoomLocked && (
            <Badge variant="default" size="sm" icon={<IconLock className="h-2.5 w-2.5" />} className="shrink-0">
              Locked
            </Badge>
          )}
        </div>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2 p-4">
        <CardHeader className="min-w-0 items-start">
          <h3 className={`min-w-0 flex-1 text-sm font-bold leading-snug sm:text-base ${
            isRoomLocked
              ? 'text-text-muted'
              : roomDone
                ? 'text-accent'
                : 'text-text-primary group-hover:text-accent'
          }`}
          >
            {configRoom?.title || room.title || `Lab ${roomIdx + 1}`}
          </h3>
        </CardHeader>
        <div className="flex min-h-0 flex-1 flex-col gap-3">
          {(configRoom?.overview || room.overview) && (
            <p className="line-clamp-3 text-xs leading-relaxed text-text-muted sm:text-sm">
              {configRoom?.overview || room.overview}
            </p>
          )}
          <div className="flex min-h-[64px] w-full items-center justify-center">
            <HpbAvatar
              variant={configPhase?.id as HpbVariant}
              className="h-full w-auto max-h-full max-w-full"
            />
          </div>
        </div>
        <CardFooter className="min-w-0 pt-2">
          {roomDone ? (
            <span className="flex min-w-0 items-center gap-1.5 text-xs font-bold text-accent">
              <span className="truncate">Review lab</span>
              <IconArrowRight size={12} className="shrink-0" />
            </span>
          ) : !isRoomLocked ? (
            <span className="flex min-w-0 items-center gap-1.5 text-xs font-bold text-accent">
              <span className="truncate">Enter lab</span>
              <IconArrowRight size={12} className="shrink-0" />
            </span>
          ) : (
            <span />
          )}
          {configRoom && !roomDone && (
            <span className="shrink-0 text-xs font-bold text-text-muted">
              {(configRoom.steps ?? []).length} steps
            </span>
          )}
        </CardFooter>
      </div>
    </Card>
  );
};

export default RoomCard;
