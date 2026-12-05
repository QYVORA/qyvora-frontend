/**
 * QYVORA Bootcamps — public programme data.
 *
 * Source of truth (QYVORA documentation):
 *   07-products/hacker-protocol-bootcamp/plans/HACKER-PROTOCOL-BOOTCAMP.md  HPB programme blueprint
 *   07-products/hacker-protocol-bootcamp/handbook/STUDENT-HANDBOOK.md            HPB handbook
 *   07-products/qose/plans/QOSE-MASTER-PLAN.md  QOSE curriculum
 *   07-products/qose/plans/QOSE-PAID-BOOTCAMP-PLAN.md  QOSE tuition & delivery
 *
 * Logos are the official supplied assets, imported unmodified. The build's
 * webp plugin generates a lossless-alpha webp twin of each PNG.
 *
 * ── WhatsApp configuration ──────────────────────────────────────────────────
 * Every WhatsApp link used by the bootcamp surfaces is configured here. Each
 * value can be overridden at build time with a Vite env var, so a link change
 * never requires a code edit:
 *
 *   VITE_BOOTCAMP_WHATSAPP_URL   generic fallback for any bootcamp CTA
 *   VITE_HPB_WHATSAPP_URL       Hacker Protocol Bootcamp group invite
 *   VITE_QOSE_WHATSAPP_URL      Offensive Security Engineer Bootcamp group invite
 *
 * The values below are the links configured for each programme.
 */

import { BOOTCAMP_BRANDING } from '@/shared/constants/bootcampBranding';
import { BOOTCAMP_CONFIG } from '@/features/student/constants/learningStructure';

const envUrl = (value: unknown): string | undefined => {
  const trimmed = typeof value === 'string' ? value.trim() : '';
  return trimmed.length > 0 ? trimmed : undefined;
};

/** Company-wide community channel, already configured in SITE_CONFIG.contact. */
const COMPANY_WHATSAPP_FALLBACK = 'https://whatsapp.com/channel/0029Vb8Aw6L5EjxzLY6L2m1V';

export const BOOTCAMP_WHATSAPP_URLS = {
  /** Generic fallback used when a programme has no group invite configured. */
  get fallback(): string {
    return envUrl(import.meta.env.VITE_BOOTCAMP_WHATSAPP_URL) ?? COMPANY_WHATSAPP_FALLBACK;
  },
  /** Hacker Protocol Bootcamp community group invite. */
  get hpb(): string {
    return envUrl(import.meta.env.VITE_HPB_WHATSAPP_URL) ?? 'https://chat.whatsapp.com/JpWNj3yy1TKGBoRjm6zksp';
  },
  /** Offensive Security Engineer Bootcamp community group invite. */
  get qose(): string {
    return envUrl(import.meta.env.VITE_QOSE_WHATSAPP_URL) ?? 'https://chat.whatsapp.com/I1latZPWXdlIWk6IJTLUKW';
  },
} as const;

export type BootcampStatus = 'open' | 'pre-registration' | 'closed';

/**
 * Published QOSE registration window, retained for reporting. Registration is
 * currently open through an explicit grace period after the deadline.
 */
export const QOSE_REGISTRATION_OPENS_AT = Date.UTC(2026, 10, 18, 0, 0, 0);
export const QOSE_REGISTRATION_CLOSES_AT = Date.UTC(2026, 11, 14, 23, 59, 0);
export const QOSE_CLASSES_BEGIN_AT = Date.UTC(2026, 11, 1, 0, 0, 0);

export interface QoseRegistrationState {
  status: BootcampStatus;
  statusLabel: string;
  statusNote: string;
  ctaLabel: string;
  gracePeriod: boolean;
}

export const getQoseRegistrationState = (): QoseRegistrationState => ({
  status: 'open',
  statusLabel: 'Registration grace period · deadline passed',
  statusNote:
    'The published registration deadline was 14 December 2026 at 23:59 GMT. A grace period is now open, so you can still register. Classes began 1 December 2026. Choose full payment or three instalments; your seat is confirmed after the first payment is verified.',
  ctaLabel: 'Register & pay',
  gracePeriod: true,
});

export interface BootcampFact {
  label: string;
  value: string;
}

export interface BootcampPhase {
  title: string;
  summary: string;
}

export interface BootcampPricing {
  isFree: boolean;
  amount?: string;
  currency?: string;
  installments?: number;
  label: string;
  installmentBreakdown?: string;
}

export interface Bootcamp {
  id: 'hpb' | 'qose';
  /** Official programme name. */
  name: string;
  /** Short expansion used in headings and metadata. */
  acronym: string;
  path: string;
  tagline: string;
  overview: string;
  audience: string;
  status: BootcampStatus;
  statusLabel: string;
  statusNote: string;
  logo: string;
  logoWidth: number;
  logoHeight: number;
  logoAlt: string;
  facts: BootcampFact[];
  covers: string[];
  phases: BootcampPhase[];
  ethics: string[];
  whatsappUrl: string;
  /** Primary CTA label. Pre-registration programmes open the access modal. */
  ctaLabel: string;
  /** Pricing information for the bootcamp. */
  pricing: BootcampPricing;
}

const LOGO_SIZE = { width: 1254, height: 1254 } as const;

/**
 * HPB structure counts are derived from the live curriculum in
 * `bootcampStructure.ts` — the same data the student dashboard renders — so the
 * marketing page can never advertise a room count the curriculum disagrees with.
 * (The HPB blueprint document was reconciled to the curriculum's 19 rooms on
 * 2026-10-20 — EX-PRD-005 — but the curriculum stays the source of truth here.)
 */
const HPB_PHASES = BOOTCAMP_CONFIG.phases ;
const HPB_ROOM_COUNT = HPB_PHASES.reduce(
  (total, phase) => total + (phase.rooms.length),
  0,
);

const ETHICS_COMMON = [
  'Learning, research, practice environments, educational labs and CTF challenges.',
  'No unauthorized testing, no attacks against real systems, no illegal activity.',
];

export const BOOTCAMPS: Record<Bootcamp['id'], Bootcamp> = {
  hpb: {
    id: 'hpb',
    name: 'Hacker Protocol Bootcamp',
    acronym: 'HPB',
    path: '/learn/hpb',
    tagline: 'Beginner cybersecurity training that builds thinkers before operators.',
    overview:
      'A beginner-focused cybersecurity training programme that teaches participants to think like security professionals through structured learning, practical exercises and guided problem solving. HPB is built on one principle: understand systems before learning tools.',
    audience:
      'Beginners and early-stage learners with no prior security background. No tool experience is assumed: the programme starts from how systems, networks and web technologies actually work.',
    status: 'open',
    statusLabel: 'Open for enrollment',
    statusNote:
      'HPB is running. Enrollment is available and the curriculum is live.',
    logo: BOOTCAMP_BRANDING.hpb.logo,
    logoWidth: LOGO_SIZE.width,
    logoHeight: LOGO_SIZE.height,
    logoAlt: BOOTCAMP_BRANDING.hpb.logoAlt,
    facts: [
      { label: 'Level', value: 'Beginner' },
      { label: 'Duration', value: '6 weeks' },
      { label: 'Cost', value: 'Free' },
      { label: 'Format', value: 'Live sessions · labs · assignments · CTF' },
      { label: 'Structure', value: `${HPB_PHASES.length} modules · ${HPB_ROOM_COUNT} rooms` },
    ],
    covers: [
      'Cybersecurity fundamentals and security thinking',
      'Observation skills, problem solving and analytical reasoning',
      'Computer networking, DNS, IP addressing and reconnaissance',
      'Linux and terminal mastery',
      'Web and backend systems: HTTP, authentication and APIs',
      'Psychology and social engineering',
    ],
    phases: [
      {
        title: 'The Hacker Mindset & Learning Path',
        summary:
          'Cybersecurity fundamentals, security thinking, observation skills, problem solving, analytical reasoning and learning methodology.',
      },
      {
        title: 'Computer Networking Foundations',
        summary:
          'Internet fundamentals, DNS, IP addressing, network communication, service discovery and basic reconnaissance with the terminal, browser devtools and Nmap.',
      },
      {
        title: 'Linux & Terminal Mastery',
        summary:
          'File systems, user management, permissions, processes and command-line navigation: cd, ls, cat, chmod and ps.',
      },
      {
        title: 'Web & Backend Systems',
        summary:
          'HTTP fundamentals, requests and responses, authentication concepts, APIs, backend architecture and web debugging using browser developer tools.',
      },
      {
        title: 'Psychology & Social Engineering',
        summary:
          'Human behaviour, influence techniques, decision making, security awareness and ethical responsibility.',
      },
    ],
    ethics: ETHICS_COMMON,
    whatsappUrl: BOOTCAMP_WHATSAPP_URLS.hpb,
    ctaLabel: 'Enroll now',
    pricing: {
      isFree: true,
      label: 'Free',
    },
  },
  qose: {
    id: 'qose',
    name: 'Offensive Security Engineer Bootcamp',
    acronym: 'QOSE',
    path: '/learn/qose',
    tagline: 'Three months from Hacker Protocol Bootcamp foundations to structured, authorized assessment work.',
    overview:
      'A practical-first offensive security programme that turns Hacker Protocol Bootcamp graduates into entry-level offensive-security practitioners capable of conducting structured, authorized security assessments. QOSE is not HPB 2.0: it begins where HPB ends, with one premise: you know the tools, now learn how to conduct an engagement.',
    audience:
      'Learners who have completed the Hacker Protocol Bootcamp or hold equivalent grounding in the Linux terminal, networking, scripting, reconnaissance, web security, OSINT and basic privilege escalation. Delivery is online, on Kali Linux with VMs and containerized labs.',
    // The published window remains reporting metadata; registration is open
    // through an explicit grace period after that deadline.
    get status() { return getQoseRegistrationState().status; },
    get statusLabel() { return getQoseRegistrationState().statusLabel; },
    get statusNote() { return getQoseRegistrationState().statusNote; },
    logo: BOOTCAMP_BRANDING.qose.logo,
    logoWidth: LOGO_SIZE.width,
    logoHeight: LOGO_SIZE.height,
    logoAlt: BOOTCAMP_BRANDING.qose.logoAlt,
    facts: [
      { label: 'Registration', value: 'Grace period open · deadline 14 Dec 2026' },
      { label: 'Classes begin', value: '1 December 2026' },
      { label: 'Duration', value: '3 months' },
      { label: 'Delivery', value: 'Online' },
      { label: 'Tuition', value: 'GH₵800 · 3 instalments' },
      { label: 'Prerequisite', value: 'Hacker Protocol Bootcamp' },
    ],
    covers: [
      'Offensive security operations: engagement lifecycle, scope, authorization and rules of engagement',
      'Professional reconnaissance and attack-surface mapping',
      'Web application security',
      'Network and systems security',
      'Enterprise security',
      'Offensive security engineering',
      'Advanced security exposure, ending in a capstone and a professional report',
    ],
    phases: [
      {
        title: 'Entering the Profession',
        summary:
          'Offensive-security methodology, the engagement lifecycle, scope and rules of engagement, professional reconnaissance, evidence and reporting.',
      },
      {
        title: 'Security Foundations',
        summary:
          'Web application security foundations: validation, common vulnerability classes, exploitation and reporting against authorized targets.',
      },
      {
        title: 'Offensive Security Foundations',
        summary:
          'Advanced web and API security, followed by network enumeration, service analysis and host-level assessment within scope.',
      },
      {
        title: 'Core Technical Domains',
        summary:
          'Linux and Windows security, followed by wireless security and the practical constraints of each domain.',
      },
      {
        title: 'Advanced Offensive Operations',
        summary:
          'Active Directory foundations, enterprise attack paths, credential attacks and lateral movement inside a lab environment.',
      },
      {
        title: 'Career Acceleration',
        summary:
          'Offensive security automation and advanced exposure, culminating in the QOSE capstone and a professional security report.',
      },
    ],
    ethics: ETHICS_COMMON,
    whatsappUrl: BOOTCAMP_WHATSAPP_URLS.qose,
    get ctaLabel() { return getQoseRegistrationState().ctaLabel; },
    pricing: {
      isFree: false,
      amount: 'GH₵800',
      currency: 'GHS',
      installments: 3,
      label: 'Paid',
      installmentBreakdown: 'GH₵800 · 3 instalments',
    },
  },
};

export const BOOTCAMP_LIST: Bootcamp[] = [BOOTCAMPS.hpb, BOOTCAMPS.qose];
