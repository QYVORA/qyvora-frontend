import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Lock } from 'lucide-react';
import SEO from '@/shared/components/SEO';
import Button from '@/shared/components/ui/Button';
import Badge from '@/shared/components/ui/Badge';
import { Card } from '@/shared/components/ui/Card';
import EmptyState from '@/shared/components/ui/EmptyState';
import LearningWorkspaceShell from '@/shared/components/learning/LearningWorkspaceShell';
import request from '@/core/services/request';
import useStudentOverview from '@/features/student/hooks/useStudentOverview';
import {
  LAB_MODULE_MATRIX,
  getUnifiedLabById,
} from '@/features/student/data/labs';
import { QOSE_BOOTCAMP_CONFIG } from '@/features/student/constants/qoseBootcampConfig';
import type { Course, Module } from '@/features/student/components/bootcamp-course/types';
import { asArray } from '@/shared/utils/safeData';
import qoseLogo from '@/assets/bootcamp/QOSE-Logo.webp';

const QOSE_BOOTCAMP_ID = 'qose';

type UnifiedLab = NonNullable<ReturnType<typeof getUnifiedLabById>>;

interface RoomView {
  id: string;
  title: string;
  overview: string;
  completed: boolean;
  locked: boolean;
  route: string;
}

interface ModuleView {
  moduleId: number;
  title: string;
  week: string;
  description: string;
  rooms: RoomView[];
  labs: UnifiedLab[];
  completed: boolean;
  locked: boolean;
  progress: number;
}

interface PhaseView {
  id: string;
  title: string;
  codename: string;
  modules: ModuleView[];
  completed: boolean;
  progress: number;
}

const QoseCoursePage = () => {
  const { data: overview, loading: overviewLoading } = useStudentOverview();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    request.get(`/student/course?bootcampId=${encodeURIComponent(QOSE_BOOTCAMP_ID)}`)
      .then((response) => {
        if (cancelled) return;
        const payload = response.data as Course | null;
        setCourse(payload && typeof payload === 'object' ? {
          id: String(payload.id || ''),
          title: String(payload.title || ''),
          modules: asArray<Module>(payload.modules),
        } : null);
      })
      .catch(() => {
        if (!cancelled) setCourse(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const phaseViews = useMemo<PhaseView[]>(() => {
    const apiModules = course?.modules ?? [];
    return QOSE_BOOTCAMP_CONFIG.phases.map((phase) => {
      const moduleIds = [...new Set(phase.rooms.map((room) => room.moduleId ?? 0))].filter(Boolean);
      const modules = moduleIds.map((moduleId): ModuleView => {
        const configRooms = phase.rooms.filter((room) => room.moduleId === moduleId);
        const apiModule = apiModules.find((item) => item.moduleId === moduleId);
        const codename = `QOSE-M${String(moduleId).padStart(2, '0')}`;
        const matrixEntry = LAB_MODULE_MATRIX.find((entry) => entry.module === codename);
        const labs = (matrixEntry?.labs ?? [])
          .map((labId) => getUnifiedLabById(labId))
          .filter((lab): lab is UnifiedLab => Boolean(lab));
        const rooms = configRooms.map((room): RoomView => {
          const title = String(room.title || '').toLowerCase();
          const apiRoom = apiModule?.rooms?.find(
            (item) => String(item.title || '').toLowerCase() === title,
          );
          return {
            id: room.id,
            title: room.title,
            overview: room.overview,
            completed: Boolean(apiRoom?.completed),
            locked: Boolean(apiModule?.locked || apiRoom?.locked),
            route: `/dashboard/bootcamps/qose/phases/${phase.id}/rooms/${room.id}`,
          };
        });
        const completedRooms = rooms.filter((room) => room.completed).length;
        return {
          moduleId,
          title: matrixEntry?.title || apiModule?.title || configRooms[0]?.moduleTitle || codename,
          week: matrixEntry?.week || `Week ${moduleId}`,
          description: apiModule?.description || '',
          rooms,
          labs,
          completed: rooms.length > 0 && completedRooms === rooms.length,
          locked: Boolean(apiModule?.locked),
          progress: rooms.length ? Math.round((completedRooms / rooms.length) * 100) : 0,
        };
      });
      const allRooms = modules.flatMap((module) => module.rooms);
      const completedRooms = allRooms.filter((room) => room.completed).length;
      return {
        id: phase.id,
        title: phase.title,
        codename: phase.codename,
        modules,
        completed: allRooms.length > 0 && completedRooms === allRooms.length,
        progress: allRooms.length ? Math.round((completedRooms / allRooms.length) * 100) : 0,
      };
    });
  }, [course]);

  const allRooms = phaseViews.flatMap((phase) => phase.modules.flatMap((module) => module.rooms));
  const completedRooms = allRooms.filter((room) => room.completed).length;
  const progress = allRooms.length ? Math.round((completedRooms / allRooms.length) * 100) : 0;
  const nextRoom = allRooms.find((room) => !room.completed && !room.locked);

  if (overviewLoading || loading) {
    return (
      <div className="min-h-dvh bg-canvas px-[var(--app-gutter,12px)] py-16">
        <p className="type-body-sm text-text-secondary" role="status">Loading QOSE programme…</p>
      </div>
    );
  }

  const isEnrolled = Boolean(
    overview?.bootcampStatus &&
      overview.bootcampStatus !== 'not_enrolled' &&
      (!overview.bootcampId || String(overview.bootcampId) === QOSE_BOOTCAMP_ID),
  );

  if (!isEnrolled) {
    return (
      <div className="min-h-full bg-canvas">
        <SEO title="QOSE programme" description="QOSE bootcamp enrolment required." noindex />
        <LearningWorkspaceShell
          kicker="QYVORA · QOSE"
          title="Offensive Security Engineer Bootcamp"
          description="Registration is required before the QOSE programme and lab map open."
          backTo="/dashboard"
          backLabel="Back to Dashboard"
          icon={<img src={qoseLogo} alt="" />}
          heroArtSrc={qoseLogo}
        >
          <EmptyState
            icon={<Lock className="h-6 w-6" aria-hidden="true" />}
            title="QOSE access required"
            description="Your account does not have an active QOSE seat. Complete enrolment or check your payment status to unlock the programme."
            action={
              <div className="flex flex-wrap items-center justify-center gap-3">
                <Button to="/dashboard/qose">View QOSE registration</Button>
                <Button to="/qose" variant="secondary">QOSE programme page</Button>
              </div>
            }
          />
        </LearningWorkspaceShell>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-canvas">
      <SEO
        title="QOSE programme"
        description={`QOSE 12-week programme — ${progress}% complete.`}
        noindex
      />
      <LearningWorkspaceShell
        kicker="QYVORA · QOSE"
        title={course?.title || QOSE_BOOTCAMP_CONFIG.title}
        description="Twelve weeks, six phases, one engagement cycle. Complete each room checkpoint to unlock the next step."
        backTo="/dashboard"
        backLabel="Back to Dashboard"
        icon={<img src={qoseLogo} alt="" />}
        heroArtSrc={qoseLogo}
        stats={[
          { label: 'progress', value: `${progress}%`, accent: true },
          { label: 'phases', value: `${phaseViews.filter((phase) => phase.completed).length}/${phaseViews.length}` },
          { label: 'rooms', value: `${completedRooms}/${allRooms.length}` },
        ]}
        progress={{ value: progress, label: `${completedRooms}/${allRooms.length} rooms` }}
        actions={
          nextRoom ? (
            <Button to={nextRoom.route}>
              Continue QOSE
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          ) : (
            <Button to="/dashboard/labs">Open all labs</Button>
          )
        }
      >
        <div className="space-y-6">
          {phaseViews.map((phase) => (
            <Card key={phase.id} className="flex flex-col gap-5 p-5 md:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="type-label uppercase tracking-[0.12em] text-text-tertiary">
                    {phase.codename}
                  </p>
                  <h2 className="mt-1 text-lg font-bold text-text-primary">{phase.title}</h2>
                </div>
                {phase.completed ? (
                  <Badge variant="success" size="sm">
                    <CheckCircle2 className="mr-1 h-3 w-3" aria-hidden="true" />
                    Complete
                  </Badge>
                ) : (
                  <Badge variant="accent" size="sm">{phase.progress}%</Badge>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {phase.modules.map((module) => (
                  <div key={module.moduleId} className="rounded-2xl border border-border p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="type-label uppercase tracking-[0.12em] text-text-tertiary">
                          {module.week}
                        </p>
                        <h3 className="mt-1 text-base font-bold text-text-primary">{module.title}</h3>
                      </div>
                      <Badge variant={module.locked ? 'warning' : 'accent'} size="sm">
                        {module.locked ? 'Locked' : `${module.progress}%`}
                      </Badge>
                    </div>

                    {module.description && (
                      <p className="type-body-sm mt-3 text-text-secondary">{module.description}</p>
                    )}

                    <div className="mt-4 flex flex-wrap gap-2">
                      {module.rooms.map((room) => (
                        <Button
                          key={room.id}
                          to={room.locked ? undefined : room.route}
                          variant={room.completed ? 'secondary' : 'primary'}
                          size="sm"
                          disabled={room.locked}
                          aria-disabled={room.locked}
                          title={room.overview}
                        >
                          {room.completed ? (
                            <CheckCircle2 className="mr-1 h-3 w-3" aria-hidden="true" />
                          ) : room.locked ? (
                            <Lock className="mr-1 h-3 w-3" aria-hidden="true" />
                          ) : null}
                          {room.title}
                        </Button>
                      ))}
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-4">
                      {module.labs.map((lab) => (
                        <Button
                          key={lab.id}
                          to={module.locked ? undefined : lab.route}
                          variant="ghost"
                          size="sm"
                          disabled={module.locked}
                          aria-disabled={module.locked}
                        >
                          {lab.title}
                        </Button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </LearningWorkspaceShell>
    </div>
  );
};

export default QoseCoursePage;
