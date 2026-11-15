import { z } from 'zod';
import {
  preferencesResponseSchema,
  skillAchievementsResponseSchema,
} from '@/shared/hooks/schemas';

const record = z.record(z.string(), z.unknown());
const unknownArray = z.array(z.unknown());
const stringList = z.array(z.unknown()).default([]);

const ackSchema = z.object({
  success: z.boolean().optional(),
}).passthrough();

const passthroughObjectSchema = z.object({}).passthrough();

const jsonResponseSchema = z.union([
  record,
  unknownArray,
  z.null(),
]);

const listEnvelopeSchema = z.union([
  unknownArray,
  z.object({
    data: unknownArray.default([]),
    items: unknownArray.default([]),
    results: unknownArray.default([]),
  }).passthrough(),
]);

const profileSchema = z.object({
  completedPhaseIds: stringList,
  completedCourseIds: stringList,
  completedLabIds: stringList,
  learn: z.object({
    completedRooms: unknownArray.default([]),
  }).passthrough().nullish(),
  xpSummary: z.object({
    progression: z.unknown().optional(),
    level: z.number().optional(),
    xp: z.number().optional(),
    xpToNext: z.number().optional(),
    rank: z.string().optional(),
  }).passthrough().nullish(),
}).passthrough();

const missionSchema = z.object({
  steps: unknownArray.default([]),
}).passthrough().nullish();

const weeklyOperationSchema = z.object({
  steps: unknownArray.default([]),
}).passthrough().nullish();

const engagementSchema = z.object({
  mission: missionSchema,
  weeklyOperation: weeklyOperationSchema,
  weeklyBonus: record.nullish(),
  streak: z.object({
    days: z.number().default(0),
  }).passthrough().nullish(),
}).passthrough();

const communitySchema = z.object({
  feed: unknownArray.default([]),
  suggestions: unknownArray.default([]),
}).passthrough();

const overviewSchema = z.object({
  bootcamps: unknownArray.default([]),
  labs: unknownArray.default([]),
  courses: unknownArray.default([]),
  modules: unknownArray.default([]),
  stats: record.optional(),
}).passthrough();

const leaderboardSchema = z.union([
  unknownArray,
  z.object({
    entries: unknownArray.default([]),
    leaderboard: unknownArray.default([]),
    users: unknownArray.default([]),
  }).passthrough(),
]);

const notificationsSchema = listEnvelopeSchema;
const sessionsSchema = listEnvelopeSchema;
const connectionsSchema = listEnvelopeSchema;
const credentialsSchema = listEnvelopeSchema;
const bootcampsSchema = listEnvelopeSchema;
const cpProductsSchema = listEnvelopeSchema;
const contactMessagesSchema = listEnvelopeSchema;
const serviceRequestsSchema = listEnvelopeSchema;
const auditLogSchema = listEnvelopeSchema;
const incidentsSchema = listEnvelopeSchema;
const cpTransactionsSchema = listEnvelopeSchema;
const instructorCohortsSchema = listEnvelopeSchema;
const qoseRegistrationsSchema = listEnvelopeSchema;
const projectsSchema = listEnvelopeSchema;

const landingStatsSchema = z.object({
  stats: record.optional(),
  bootcamps: unknownArray.default([]),
  courses: unknownArray.default([]),
  labs: unknownArray.default([]),
}).passthrough();

const labAccessSchema = z.object({
  hasAccess: z.boolean().optional(),
  access: z.boolean().optional(),
  purchases: unknownArray.default([]),
}).passthrough();

const labConnectionSchema = z.object({
  connections: unknownArray.default([]),
  connection: record.nullish(),
}).passthrough();

const courseSchema = z.object({
  modules: unknownArray.default([]),
  lessons: unknownArray.default([]),
  rooms: unknownArray.default([]),
}).passthrough();

const qoseSchema = z.object({
  plans: unknownArray.default([]),
  stages: unknownArray.default([]),
  payments: unknownArray.default([]),
  registration: record.nullish(),
}).passthrough();

const authResponseSchema = z.object({
  token: z.string().optional(),
  user: record.nullish(),
  mustChangePassword: z.boolean().optional(),
  passwordChangeToken: z.string().optional(),
}).passthrough();

const adminOverviewSchema = z.object({
  users: record.optional(),
  bootcamps: unknownArray.default([]),
  revenue: record.optional(),
  security: record.optional(),
}).passthrough();

type SchemaEntry = {
  method?: string;
  pattern: RegExp;
  schema: z.ZodType<unknown>;
};

const entries: SchemaEntry[] = [
  { method: 'GET', pattern: /^\/student\/skill-achievements$/, schema: skillAchievementsResponseSchema },
  { method: 'GET', pattern: /^\/profile\/preferences$/, schema: preferencesResponseSchema },
  { method: 'PUT', pattern: /^\/profile\/preferences$/, schema: preferencesResponseSchema },
  { method: 'GET', pattern: /^\/profile$/, schema: profileSchema },
  { method: 'PUT', pattern: /^\/profile$/, schema: ackSchema },
  { method: 'GET', pattern: /^\/public\/users\/[^/]+$/, schema: profileSchema },
  { method: 'GET', pattern: /^\/profile\/activity-calendar$/, schema: z.object({ activityDates: record.default({}) }).passthrough() },
  { method: 'GET', pattern: /^\/public\/users\/[^/]+\/activity-calendar$/, schema: z.object({ activityDates: record.default({}) }).passthrough() },
  { method: 'GET', pattern: /^\/profile\/sessions$/, schema: sessionsSchema },
  { method: 'GET', pattern: /^\/profile\/recovery-token$/, schema: z.object({ token: z.string().nullish(), recoveryToken: z.string().nullish() }).passthrough() },
  { method: 'GET', pattern: /^\/student\/engagement$/, schema: engagementSchema },
  { method: 'GET', pattern: /^\/student\/overview$/, schema: overviewSchema },
  { method: 'GET', pattern: /^\/student\/community$/, schema: communitySchema },
  { method: 'GET', pattern: /^\/public\/leaderboard$/, schema: leaderboardSchema },
  { method: 'GET', pattern: /^\/student\/cohorts$/, schema: listEnvelopeSchema },
  { method: 'GET', pattern: /^\/public\/landing-stats$/, schema: landingStatsSchema },
  { method: 'GET', pattern: /^\/public\/bootcamps$/, schema: bootcampsSchema },
  { method: 'GET', pattern: /^\/public\/cp-products$/, schema: cpProductsSchema },
  { method: 'GET', pattern: /^\/notifications$/, schema: notificationsSchema },
  { method: 'POST', pattern: /^\/notifications\/read-all$/, schema: ackSchema },
  { method: 'GET', pattern: /^\/student\/labs\/connections$/, schema: labConnectionSchema },
  { method: 'POST', pattern: /^\/student\/labs\/connect$/, schema: labConnectionSchema },
  { method: 'PUT', pattern: /^\/student\/labs\/progress$/, schema: labConnectionSchema },
  { method: 'GET', pattern: /^\/student\/labs\/access$/, schema: labAccessSchema },
  { method: 'GET', pattern: /^\/cp\/transactions$/, schema: cpTransactionsSchema },
  { method: 'POST', pattern: /^\/cp\/purchase-lab$/, schema: ackSchema },
  { method: 'GET', pattern: /^\/student\/course$/, schema: courseSchema },
  { method: 'POST', pattern: /^\/student\/quiz$/, schema: ackSchema },
  { method: 'POST', pattern: /^\/student\/report-issue$/, schema: ackSchema },
  { method: 'GET', pattern: /^\/credentials\/user\/[^/]+$/, schema: credentialsSchema },
  { method: 'GET', pattern: /^\/credentials\/verify\/[^/]+$/, schema: z.object({ valid: z.boolean().optional(), credential: record.nullish() }).passthrough() },
  { method: 'POST', pattern: /^\/credentials\/claim$/, schema: credentialsSchema },
  { method: 'POST', pattern: /^\/qose\/register$/, schema: qoseSchema },
  { method: 'POST', pattern: /^\/qose\/claim$/, schema: qoseSchema },
  { method: 'POST', pattern: /^\/qose\/continue$/, schema: qoseSchema },
  { method: 'GET', pattern: /^\/qose\/info$/, schema: passthroughObjectSchema },
  { method: 'GET', pattern: /^\/qose\/plans$/, schema: z.object({ plans: unknownArray.default([]) }).passthrough() },
  { method: 'GET', pattern: /^\/qose\/status$/, schema: passthroughObjectSchema },
  { method: 'POST', pattern: /^\/auth\/(login|register|change-password|update-handle)$/, schema: authResponseSchema },
  { method: 'GET', pattern: /^\/auth\/me$/, schema: authResponseSchema },
  { method: 'POST', pattern: /^\/auth\/suggest-handles$/, schema: z.object({ suggestions: unknownArray.default([]) }).passthrough() },
  { method: 'POST', pattern: /^\/auth\/github\/disconnect$/, schema: ackSchema },
  { method: 'GET', pattern: /^\/admin\/overview$/, schema: adminOverviewSchema },
  { method: 'GET', pattern: /^\/admin\/users$/, schema: listEnvelopeSchema },
  { method: 'GET', pattern: /^\/admin\/cp-products$/, schema: listEnvelopeSchema },
  { method: 'GET', pattern: /^\/admin\/security\/summary$/, schema: record },
  { method: 'GET', pattern: /^\/admin\/incidents$/, schema: incidentsSchema },
  { method: 'GET', pattern: /^\/admin\/audit-log$/, schema: auditLogSchema },
  { method: 'GET', pattern: /^\/admin\/contact-messages$/, schema: contactMessagesSchema },
  { method: 'GET', pattern: /^\/admin\/service-requests$/, schema: serviceRequestsSchema },
  { method: 'GET', pattern: /^\/admin\/qose\/registrations$/, schema: qoseRegistrationsSchema },
  { method: 'GET', pattern: /^\/admin\/instructor\/cohorts$/, schema: instructorCohortsSchema },
  { method: 'GET', pattern: /^\/admin\/instructor\/cohorts\/[^/]+$/, schema: instructorCohortsSchema },
  { method: 'GET', pattern: /^\/admin\/cp\/transactions$/, schema: cpTransactionsSchema },
  { method: 'GET', pattern: /^\/admin\/bootcamp\/control-panel$/, schema: record },
  { method: 'GET', pattern: /^\/admin\/projects$/, schema: projectsSchema },
];

export function getResponseSchema(method: string, url: string): z.ZodType<unknown> {
  const path = url.split('?')[0];
  const normalizedMethod = method.toUpperCase();
  const entry = entries.find(
    (item) => (!item.method || item.method === normalizedMethod) && item.pattern.test(path),
  );
  return entry?.schema ?? jsonResponseSchema;
}
