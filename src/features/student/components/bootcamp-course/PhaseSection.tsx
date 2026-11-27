import React from 'react';
import { IconLock } from '@/shared/components/icons';
import { Card } from '@/shared/components/ui';
import ScrollReveal from '@/shared/components/ScrollReveal';
import RoomCard from '@/features/student/components/bootcamp-course/RoomCard';
import PhaseHeroSection from '@/features/student/components/bootcamp-course/PhaseHeroSection';
import { BOOTCAMP_CONFIG, type BootcampPhase } from '@/features/student/constants/learningStructure';
import type { Module, Room } from '@/features/student/components/bootcamp-course/types';

interface ModuleProgress {
  progress?: number;
  roomsCompleted?: number;
  roomsTotal?: number;
}

interface PhaseSectionProps {
  bootcampId: string;
  mod: Module;
  modIdx: number;
  moduleProgressMap: Map<number, ModuleProgress>;
}

const PhaseSection: React.FC<PhaseSectionProps> = ({
  bootcampId,
  mod,
  modIdx,
  moduleProgressMap,
}) => {
  const prog = moduleProgressMap.get(Number(mod.moduleId));
  const progress = Number(prog?.progress || 0);
  const roomsDone = Number(prog?.roomsCompleted || 0);
  const roomsTotal = Number(prog?.roomsTotal || mod.rooms?.length || 0);
  const isLocked = mod.locked;
  const isComplete = progress === 100;

  const configPhase: BootcampPhase = (BOOTCAMP_CONFIG.phases).find(
    (p) => p.title.toLowerCase() === String(mod.title || '').toLowerCase()
  ) || BOOTCAMP_CONFIG.phases[modIdx];

  return (
    <ScrollReveal delay={modIdx * 0.04}>
      <div className="w-full bg-transparent">
        <PhaseHeroSection
          phaseId={configPhase.id || `phase${modIdx + 1}`}
          phaseNumber={modIdx + 1}
          codename={configPhase.codename || `Phase ${modIdx + 1}`}
          title={mod.title}
          description={mod.description}
          roomsDone={roomsDone}
          roomsTotal={roomsTotal}
          progress={progress}
          isLocked={isLocked}
          isComplete={isComplete}
        />
        <div className="px-0 pb-12">
          {isLocked ? (
            <Card className="flex items-center gap-4 p-8">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center text-text-muted opacity-40">
                <IconLock size={20} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold uppercase tracking-wider text-text-muted">Phase locked</p>
                <p className="text-xs text-text-muted/60">Your instructor will unlock this when it&apos;s time.</p>
              </div>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-3">
              {(mod.rooms || []).map((room: Room, roomIdx: number) => {
                const configRoom = (configPhase.rooms).find(
                  (r) => r.title.toLowerCase() === String(room.title || '').toLowerCase()
                ) || configPhase.rooms[roomIdx];
                return (
                  <RoomCard
                    key={room.roomId}
                    bootcampId={bootcampId}
                    room={room}
                    roomIdx={roomIdx}
                    configPhase={configPhase}
                    configRoom={configRoom}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>
    </ScrollReveal>
  );
};

export default PhaseSection;
