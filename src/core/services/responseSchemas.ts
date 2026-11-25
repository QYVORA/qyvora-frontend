import { z } from 'zod';
import {
  preferencesResponseSchema,
  skillAchievementsResponseSchema,
} from '@/shared/hooks/schemas';

const record = z.record(z.string(), z.unknown());
const unknownArray = z.array(z.unknown());
const stringList = z.array(z.string()).default([]);

export const apiLearningBlockSchema = z.object({
  id: z.string(),
  type: z.string(),
  order: z.number().int().nonnegative().optional(),
}).passthrough();

export type ApiLearningBlock = z.infer<typeof apiLearningBlockSchema>;

const learningLessonResponseSchema = z.object({
  id: z.string().default(''),
  title: z.string().default(''),
  summary: z.string().optional(),
  moduleId: z.string().default(''),
  bootcampId: z.string().default(''),
  contentVersion: z.string().optional(),
  blocks: z.array(apiLearningBlockSchema).default([]),
}).passthrough();

const learningLabResponseSchema = learningLessonResponseSchema;

const learningLessonListResponseSchema = z.object({
  moduleId: z.string().default(''),
  bootcampId: z.string().default(''),
  contentVersion: z.string().optional(),
  lessons: z.array(learningLessonResponseSchema.passthrough()).default([]),
}).passthrough();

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

const xpSummarySchema = z.object({
  totalXp: z.number().optional(),
  cpPoints: z.number().optional(),
  lifetimeXp: z.number().optional(),
  rank: z.string().optional(),
  rankSource: z.string().optional(),
  progression: z.object({
    points: z.number().optional(),
    tierId: z.string().optional(),
    rank: z.string().optional(),
    next: z.object({
      id: z.string().optional(),
      name: z.string().optional(),
      points: z.number().optional(),
    }).passthrough().nullish(),
    prev: z.object({
      id: z.string().optional(),
      name: z.string().optional(),
      points: z.number().optional(),
    }).passthrough().nullish(),
    pointsToNext: z.number().optional(),
    progress: z.number().optional(),
    capped: z.boolean().optional(),
  }).passthrough().nullish(),
  streakDays: z.number().optional(),
  visits: z.number().optional(),
  visitDates: z.array(z.string()).default([]),
  visitDurations: z.record(z.string(), z.number()).default({}),
  breakdown: record.optional(),
}).passthrough().nullish();

const profileSchema = z.object({
  completedPhaseIds: stringList,
  completedCourseIds: stringList,
  completedLabIds: stringList,
  learn: z.object({
    completedRooms: z.array(record).default([]),
  }).passthrough().nullish(),
  xpSummary: xpSummarySchema,
}).passthrough();

const missionStepSchema = z.object({
  id: z.string(),
  label: z.string(),
  cpReward: z.number(),
  completed: z.boolean(),
}).passthrough();

const missionSchema = z.object({
  id: z.string(),
  title: z.string(),
  brief: z.string(),
  estimatedTime: z.string(),
  difficulty: z.string(),
  cpReward: z.number(),
  actionType: z.string(),
}).passthrough().nullish();

const weeklyOperationSchema = z.object({
  id: z.string(),
  title: z.string(),
  brief: z.string(),
  steps: z.array(missionStepSchema).default([]),
  badge: z.string(),
  cpReward: z.number(),
}).passthrough().nullish();

const engagementStatusSchema = z.enum(['not_started', 'in_progress', 'completed']);

const engagementSchema = z.object({
  mission: missionSchema,
  status: engagementStatusSchema.optional(),
  completedAt: z.string().nullish(),
  cpAwarded: z.number().optional(),
  weeklyOperation: weeklyOperationSchema,
  weeklyStatus: engagementStatusSchema.optional(),
  weeklyCompletedAt: z.string().nullish(),
  weeklyCpAwarded: z.number().optional(),
  weeklyDaysRemaining: z.number().optional(),
  weeklyProgress: z.number().optional(),
  weeklyBonus: record.nullish(),
  streak: z.object({
    days: z.number().default(0),
  }).passthrough().nullish(),
}).passthrough();

const communitySchema = z.object({
  feed: unknownArray.default([]),
  suggestions: unknownArray.default([]),
}).passthrough();

const overviewModuleSchema = z.object({
  id: z.union([z.string(), z.number()]).optional(),
  bootcampId: z.union([z.string(), z.number()]).optional(),
  moduleId: z.union([z.string(), z.number()]).optional(),
  title: z.string().optional(),
  progress: z.number().optional(),
  roomsCompleted: z.number().optional(),
  roomsTotal: z.number().optional(),
  labRef: record.optional(),
}).passthrough();

const overviewSchema = z.object({
  bootcampId: z.string().optional(),
  bootcampStatus: z.string().optional(),
  learningPath: z.unknown().optional(),
  modules: z.array(overviewModuleSchema).default([]),
  snapshot: z.union([record, z.array(record)]).optional(),
  stats: record.optional(),
  xpSummary: xpSummarySchema,
  progressMeta: record.optional(),
  terminology: record.optional(),
  onboarding: record.optional(),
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

const landingStatsSchema = z.object({
  stats: z.object({
    studentsCount: z.number().optional(),
    learnersTrained: z.number().optional(),
    bootcampsCount: z.number().optional(),
    zeroDayProductsCount: z.number().optional(),
    vulnerabilitiesIdentified: z.number().optional(),
    hackingTools: z.number().optional(),
    openSourceProjects: z.number().optional(),
    productsCount: z.number().optional(),
    cpPoolSize: z.number().optional(),
  }).passthrough().optional(),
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
  terminology: record.optional(),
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

const safeCountSchema = z.number().finite().nonnegative().default(0);

const adminOverviewSignupSchema = z.object({
  id: z.string().default(''),
  name: z.string().default(''),
  email: z.string().default(''),
  createdAt: z.string().default(''),
}).passthrough();

const adminOverviewBootcampSchema = z.object({
  enrolled: safeCountSchema,
  active: safeCountSchema,
  engagementCurrentModule: safeCountSchema,
  currentModuleId: z.union([z.string(), z.number()]).nullable().default(null),
}).passthrough();

export const adminOverviewSchema = z.object({
  users: z.object({
    total: safeCountSchema,
    active24h: safeCountSchema,
    byRole: z.record(z.string(), safeCountSchema).default({}),
  }).passthrough().default({ total: 0, active24h: 0, byRole: {} }),
  recentSignups: z.array(adminOverviewSignupSchema).default([]),
  newSignupsWeek: safeCountSchema,
  totalCpMinted: safeCountSchema,
  bootcampEnrollmentRate: z.number().finite().min(0).max(1).default(0),
  chainReachable: z.enum(['not_configured', 'reachable', 'unreachable']).default('not_configured'),
  systemHealth: z.object({
    mongodb: z.boolean().default(false),
    incidentsOpen: safeCountSchema,
    incidentsCriticalOpen: safeCountSchema,
    blockedAccounts: safeCountSchema,
    authFailures24h: safeCountSchema,
    serverErrors24h: safeCountSchema,
    bootcamp: adminOverviewBootcampSchema.nullable().default(null),
  }).passthrough().default({
    mongodb: false,
    incidentsOpen: 0,
    incidentsCriticalOpen: 0,
    blockedAccounts: 0,
    authFailures24h: 0,
    serverErrors24h: 0,
    bootcamp: null,
  }),
}).passthrough();

export const adminSecuritySummarySchema = z.object({
  events24h: safeCountSchema,
  uniqueIps24h: safeCountSchema,
  authFailures24h: safeCountSchema,
  topActions: z.array(z.object({
    action: z.string().default(''),
    count: safeCountSchema,
  }).passthrough()).default([]),
  topPaths: z.array(z.object({
    path: z.string().default(''),
    count: safeCountSchema,
  }).passthrough()).default([]),
  macAddressNote: z.string().default(''),
}).passthrough();

export const adminSecurityEventsSchema = z.object({
  items: z.array(z.object({
    id: z.string().default(''),
    createdAt: z.string().default(''),
    eventType: z.string().default(''),
    action: z.string().default(''),
    path: z.string().default(''),
    statusCode: z.number().finite().default(0),
    ipAddress: z.string().default(''),
    requestId: z.string().optional(),
  }).passthrough()).default([]),
  total: safeCountSchema,
}).passthrough();

export type AdminOverviewResponse = z.infer<typeof adminOverviewSchema>;
export type AdminSecuritySummary = z.infer<typeof adminSecuritySummarySchema>;
export type AdminSecurityEventsResponse = z.infer<typeof adminSecurityEventsSchema>;

export const cpCatalogItemSchema = z.object({
  sku: z.string().min(1),
  title: z.string().min(1),
  description: z.string().default(''),
  price: z.number().finite().default(0),
  kind: z.string().default(''),
  resourceType: z.string().default(''),
  requiresResourceId: z.boolean().default(false),
}).passthrough();

export const cpCatalogResponseSchema = z.object({
  success: z.boolean().default(false),
  items: z.array(cpCatalogItemSchema).default([]),
}).passthrough();

export const cpEntitlementSchema = z.object({
  sku: z.string().min(1),
  resourceId: z.string().nullable().default(null),
  expiresAt: z.string().nullable().default(null),
}).passthrough();

export const cpEntitlementsResponseSchema = z.object({
  success: z.boolean().default(false),
  entitlements: z.array(cpEntitlementSchema).default([]),
  items: z.array(cpEntitlementSchema).default([]),
}).passthrough();

export const cpReceiptSchema = z.object({
  type: z.string().default(''),
  points: z.number().finite().default(0),
  eventId: z.string().default(''),
  transactionId: z.string().nullish(),
  sku: z.string().nullish(),
  resourceId: z.string().nullish(),
}).passthrough();

export const cpSpendResponseSchema = z.object({
  success: z.boolean().default(false),
  alreadyOwned: z.boolean().default(false),
  balance: z.number().finite().default(0),
  entitlement: cpEntitlementSchema.nullish(),
  receipt: cpReceiptSchema.nullish(),
}).passthrough();

export const cpBalanceResponseSchema = z.object({
  success: z.boolean().default(false),
  balance: z.number().finite().default(0),
}).passthrough();

export const roomQuizQuestionSchema = z.object({
  id: z.string().min(1),
  text: z.string().min(1),
  options: z.array(z.string()).min(2).default([]),
});

export const roomQuizResponseSchema = z.object({
  success: z.boolean().default(false),
  questions: z.array(roomQuizQuestionSchema).default([]),
  items: z.array(roomQuizQuestionSchema).default([]),
  scope: record.nullish(),
});

export const roomQuizSubmitResponseSchema = z.object({
  success: z.boolean().default(true),
  score: z.number().finite().default(0),
  total: z.number().finite().default(0),
  correct: z.number().finite().default(0),
  passed: z.boolean().default(false),
  alreadyPassed: z.boolean().default(false),
  reward: record.nullish(),
}).passthrough();

export const labCommandChallengeResponseSchema = z.object({
  correct: z.boolean().default(false),
  message: z.string().default(''),
}).passthrough();

export const labCompletionResponseSchema = z.object({
  success: z.boolean().default(false),
  labId: z.string().default(''),
  alreadyCompleted: z.boolean().default(false),
  badgeAwarded: z.boolean().default(false),
  cpAwarded: z.number().finite().default(0),
  reward: record.nullish(),
}).passthrough();

export const examQuestionSchema = z.object({
  id: z.string().min(1),
  prompt: z.string().min(1),
  type: z.enum(['command', 'text']).default('text'),
  hint: z.string().default(''),
  order: z.number().finite().default(0),
}).passthrough();

export const examQuestionsResponseSchema = z.object({
  success: z.boolean().default(false),
  questions: z.array(examQuestionSchema).default([]),
  items: z.array(examQuestionSchema).default([]),
}).passthrough();

export const examAnswerResponseSchema = z.object({
  success: z.boolean().default(false),
  correct: z.boolean().default(false),
  message: z.string().optional(),
  completed: z.boolean().default(false),
}).passthrough();

export type CpCatalogItem = z.infer<typeof cpCatalogItemSchema>;
export type CpEntitlement = z.infer<typeof cpEntitlementSchema>;
export type CpReceipt = z.infer<typeof cpReceiptSchema>;
export type CpSpendResponse = z.infer<typeof cpSpendResponseSchema>;
export type RoomQuizQuestion = z.infer<typeof roomQuizQuestionSchema>;
export type RoomQuizResponse = z.infer<typeof roomQuizResponseSchema>;
export type RoomQuizSubmitResponse = z.infer<typeof roomQuizSubmitResponseSchema>;
export type LabCommandChallengeResponse = z.infer<typeof labCommandChallengeResponseSchema>;
export type LabCompletionResponse = z.infer<typeof labCompletionResponseSchema>;
export type ExamQuestion = z.infer<typeof examQuestionSchema>;
export type ExamAnswerResponse = z.infer<typeof examAnswerResponseSchema>;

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
  { method: 'POST', pattern: /^\/student\/labs\/command-challenges\/verify$/, schema: labCommandChallengeResponseSchema },
  { method: 'POST', pattern: /^\/student\/labs\/[^/]+\/complete$/, schema: labCompletionResponseSchema },
  { method: 'GET', pattern: /^\/cp\/transactions$/, schema: cpTransactionsSchema },
  { method: 'POST', pattern: /^\/cp\/purchase-lab$/, schema: ackSchema },
  { method: 'GET', pattern: /^\/cp\/catalog$/, schema: cpCatalogResponseSchema },
  { method: 'GET', pattern: /^\/cp\/entitlements$/, schema: cpEntitlementsResponseSchema },
  { method: 'POST', pattern: /^\/cp\/spend$/, schema: cpSpendResponseSchema },
  { method: 'GET', pattern: /^\/cp\/balance$/, schema: cpBalanceResponseSchema },
  { method: 'GET', pattern: /^\/student\/quiz$/, schema: roomQuizResponseSchema },
  { method: 'GET', pattern: /^\/student\/exams\/[^/]+$/, schema: examQuestionsResponseSchema },
  { method: 'POST', pattern: /^\/student\/exams\/[^/]+\/answer$/, schema: examAnswerResponseSchema },
  { method: 'GET', pattern: /^\/student\/learning\/lessons\/[^/]+$/, schema: learningLessonResponseSchema },
  { method: 'GET', pattern: /^\/student\/learning\/labs\/[^/]+$/, schema: learningLabResponseSchema },
  { method: 'GET', pattern: /^\/student\/learning\/modules\/[^/]+\/lessons$/, schema: learningLessonListResponseSchema },
  { method: 'GET', pattern: /^\/student\/course$/, schema: courseSchema },
  { method: 'POST', pattern: /^\/student\/quiz$/, schema: roomQuizSubmitResponseSchema },
  { method: 'POST', pattern: /^\/student\/report-issue$/, schema: ackSchema },
  { method: 'GET', pattern: /^\/credentials\/user\/[^/]+$/, schema: credentialsSchema },
  { method: 'GET', pattern: /^\/credentials\/verify\/[^/]+$/, schema: z.object({ valid: z.boolean().optional(), credential: record.nullish() }).passthrough() },
  { method: 'POST', pattern: /^\/credentials\/claim$/, schema: credentialsSchema },
  { method: 'POST', pattern: /^\/qose\/register$/, schema: qoseSchema },
  { method: 'POST', pattern: /^\/qose\/claim$/, schema: qoseSchema },
  { method: 'POST', pattern: /^\/qose\/continue$/, schema: qoseSchema },
  { method: 'GET', pattern: /^\/qose\/(info|me)$/, schema: passthroughObjectSchema },
  { method: 'GET', pattern: /^\/qose\/registration$/, schema: passthroughObjectSchema },
  { method: 'GET', pattern: /^\/qose\/payments$/, schema: z.object({ payments: unknownArray.default([]) }).passthrough() },
  { method: 'GET', pattern: /^\/qose\/plans$/, schema: z.object({ plans: unknownArray.default([]) }).passthrough() },
  { method: 'GET', pattern: /^\/qose\/status$/, schema: passthroughObjectSchema },
  { method: 'POST', pattern: /^\/auth\/(login|register|change-password|update-handle)$/, schema: authResponseSchema },
  { method: 'GET', pattern: /^\/auth\/me$/, schema: authResponseSchema },
  { method: 'POST', pattern: /^\/auth\/suggest-handles$/, schema: z.object({ suggestions: unknownArray.default([]) }).passthrough() },
  { method: 'POST', pattern: /^\/auth\/github\/disconnect$/, schema: ackSchema },
  { method: 'GET', pattern: /^\/admin\/overview$/, schema: adminOverviewSchema },
  { method: 'GET', pattern: /^\/admin\/users$/, schema: listEnvelopeSchema },
  { method: 'GET', pattern: /^\/admin\/cp-products$/, schema: listEnvelopeSchema },
  { method: 'GET', pattern: /^\/admin\/security\/summary$/, schema: adminSecuritySummarySchema },
  { method: 'GET', pattern: /^\/admin\/security\/events$/, schema: adminSecurityEventsSchema },
  { method: 'GET', pattern: /^\/admin\/incidents$/, schema: incidentsSchema },
  { method: 'GET', pattern: /^\/admin\/audit-log$/, schema: auditLogSchema },
  { method: 'GET', pattern: /^\/admin\/contact-messages$/, schema: contactMessagesSchema },
  { method: 'GET', pattern: /^\/admin\/service-requests$/, schema: serviceRequestsSchema },
  { method: 'GET', pattern: /^\/admin\/qose\/registrations$/, schema: qoseRegistrationsSchema },
  { method: 'GET', pattern: /^\/admin\/instructor\/cohorts$/, schema: instructorCohortsSchema },
  { method: 'GET', pattern: /^\/admin\/instructor\/cohorts\/[^/]+$/, schema: instructorCohortsSchema },
  { method: 'GET', pattern: /^\/admin\/cp\/transactions$/, schema: cpTransactionsSchema },
  { method: 'GET', pattern: /^\/admin\/bootcamp\/control-panel$/, schema: record },
];

export type StudentOverview = z.infer<typeof overviewSchema>;

export function getResponseSchema(method: string, url: string): z.ZodType<unknown> {
  const path = url.split('?')[0];
  const normalizedMethod = method.toUpperCase();
  const entry = entries.find(
    (item) => (!item.method || item.method === normalizedMethod) && item.pattern.test(path),
  );
  return entry?.schema ?? jsonResponseSchema;
}
