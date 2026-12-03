ARCHIVED. See docs/LEARNING_SYSTEM.md, docs/LEARNING_V2_STATUS.md, docs/LEARNING_V2_IMPLEMENTATION_GUIDE.md.

# Learning Content Architecture Audit — Phase 1

> **Reconciled:** 2026-12-03 against `master`.
> **Status:** Pre-V2 snapshot of the Markdown-driven walkthrough model; the V2 semantic learning-block refactor has landed, so current-state claims below are corrected in place and the three keeper docs named above own the live architecture.
> **Baseline:** `npm run typecheck` pass · `npm run lint` pass · `npm test` 201 files / 1035 passed / 1 skipped · `npm run build` pass.

## Reconciliation summary

| Section / finding | Status | Evidence |
|---|---|---|
| Executive Summary "current" mental model | STALE | Surfaces now render semantic/API blocks: `src/features/student/components/bootcamp-room/StepCard.tsx:76`, `src/features/student/pages/CourseLessonPage/index.tsx:11`, `src/shared/components/walkthrough/WalkthroughStep.tsx:363` |
| Named component `LessonViewer` | STALE | No `LessonViewer` file exists anywhere in `src/`; only `docs/UI-PATTERN-INVENTORY.md:511-513` still references the missing path |
| §1.1 HPB routes | STILL OPEN | `/hpb` at `src/app/router.tsx:284`; both room routes at `src/app/router.tsx:376-377` |
| §1.1 HPB components (FocusedStepList, rendering path) | STALE | `BootcampRoomPage` imports `LearningTaskAccordion` (`src/features/student/pages/BootcampRoomPage/index.tsx:17`) and renders it at `:495`; `StepCard` fetches API blocks (`src/features/student/components/bootcamp-room/StepCard.tsx:44,76`) |
| §1.1 `bootcampConfig.ts` (4028 lines) as content storage | STALE | File is 5999 lines and is now legacy/transitional; HPB step metadata has no `instruction` field (`src/features/student/constants/learningStructure.ts:1-5`), room content renders from `/student/learning/lessons/:lessonId` (`src/core/services/learningContent.ts:62`) |
| §1.1 HPB progress model | STILL OPEN | Viewed step recorded on activation (`src/features/student/pages/BootcampRoomPage/index.tsx:250-257`), server quiz gate (`:170-172`), room complete POST (`:163`) |
| §1.2 lab routes and lab count | STALE | Fixed per-lab routes, 13 labs, no `:labId` param (`src/app/router.tsx:397-410`) |
| §1.2 lab rendering path (FocusedStepList) | STALE | Navigator is `LearningTaskAccordion` (`src/shared/components/walkthrough/WalkthroughLayout.tsx:293`); `FocusedStepList` component is no longer rendered in production, only its item type is used (`WalkthroughLayout.tsx:4`) |
| §1.2 lab flag/progress model | STILL OPEN | Flag verify POST (`src/features/student/services/lab.service.ts:37`); connection progress PUT (`src/features/student/hooks/useLabConnection.ts:124`) |
| §1.3 course routes | STALE | `/dashboard/courses` redirects to labs (`src/app/router.tsx:379`); single lesson route (`:380`); lesson index via `?lesson=` (`src/features/student/pages/CourseLessonPage/index.tsx:112`) |
| §1.3 course rendering path | STALE | `CourseLessonPage` renders `LearningContentRenderer` + `LearningTaskAccordion` (`src/features/student/pages/CourseLessonPage/index.tsx:11,70,292`), not `EducationalMarkdownRenderer` directly |
| §1.3 free "Mark complete" progress model | STILL OPEN | `src/features/student/pages/CourseLessonPage/index.tsx:222-230` |
| §2.1 FocusedStepList keep-as-page-level decision | STALE | Contradicted by V2: `LearningTaskAccordion` is the step navigator on all three surfaces (`BootcampRoomPage/index.tsx:495`, `CourseLessonPage/index.tsx:292`, `WalkthroughLayout.tsx:293`) |
| §2.2 EducationalMarkdownRenderer kept as fallback | FIXED | Alias intact at `src/shared/components/courses/markdown/CodeBlockRenderer.tsx:127`; still renders legacy lab narrative (`src/shared/components/walkthrough/WalkthroughStep.tsx:198`) |
| §2.3 LearningNav kept as-is | FIXED | Still used unchanged (`src/shared/components/walkthrough/WalkthroughLayout.tsx:373`) |
| §2.4 StepRenderer absorbed into block rendering | FIXED | Step chrome retained around blocks: `src/features/student/components/bootcamp-room/StepCard.tsx:59,76` |
| §3.1 "Everything Is Markdown" | STALE | Bootcamp/course content now comes as API semantic blocks (`src/core/services/learningContent.ts:62`); only lab narrative still renders as Markdown (`WalkthroughStep.tsx:198`) |
| §3.2 duplication across surfaces | STILL OPEN | Shared blocks exist (`src/shared/learning/blocks/`), but labs still render bespoke mission/objectives/evidence sections (`WalkthroughStep.tsx:169-210`) alongside block components |
| §3.3 no pedagogical enforcement | STALE | Authoring guidance moved to `docs/LEARNING_SYSTEM.md:227-235`; a non-enforcing `validateLearningUnit` exists (`src/shared/learning/utils/contentAdapter.ts:171`) |
| §4 `WalkthroughStep.test.tsx` "6 tests" | STALE | Now 11 tests in `src/shared/components/walkthrough/WalkthroughStep.test.tsx:75-179`; companion suite at `src/shared/components/courses/__tests__/EducationalMarkdownRenderer.test.tsx` |
| §5.1 inferred endpoints | STALE | Actual: `POST /student/quiz` (`src/features/student/components/bootcamp-room/QuizModal.tsx:91`), `POST /student/labs/verify-flag` (`src/features/student/services/lab.service.ts:37`), `PUT /student/labs/progress` (`useLabConnection.ts:124`), `POST /student/modules/:phase/rooms/:room/complete` (`BootcampRoomPage/index.tsx:163`); no `POST /student/bootcamp/room/progress` or `POST /student/course/lesson/complete` exists |
| §5.2 QuizQuestion kept, integrated as block | FIXED | Quiz/flag integrate as `checkpoint` blocks (`src/shared/learning/utils/contentAdapter.ts:109-136`); field shape differs per surface (`src/shared/components/courses/InlineQuiz.tsx:7-16` uses `correctIndex`, not `correctAnswer`) |
| §6.1 initial block type list | FIXED | All 19 named types exist; union is now 25 types (`src/shared/learning/types/blocks.ts:414-439`) with auto-registration (`src/shared/learning/blocks/index.ts:38`) |
| §6.2 current-vs-V2 mapping | FIXED | Implemented by `adaptLabStep` (`src/shared/learning/utils/contentAdapter.ts:49-148`); hint and reflection conversions still TODO (`contentAdapter.ts:106,140`) |
| §7.1 phase order ("WE ARE HERE") | SUPERSEDED | `docs/LEARNING_V2_STATUS.md:5` (Phases 1-3 complete, 4-9 planned); `docs/LEARNING_SYSTEM.md:3` (Implemented) |
| §7.2 backward compatibility requirements | FIXED | Bootcamp deep-link route kept (`src/app/router.tsx:377`); quiz/flag endpoints kept (see §5.1); catalog route `/dashboard/courses` now redirects (`router.tsx:379`) |
| §7.3 HPB pilot candidate (Phase 3, Room 1) | SUPERSEDED | Pilot plan selects Phase 1, Room 1 (`docs/LEARNING_V2_PHASE4_PILOT_PLAN.md:4,15`) |
| §8 component import graph | STALE | Verified against current imports: `StepCard.tsx:4-8`, `CourseLessonPage/index.tsx:11-17`, `WalkthroughStep.tsx:5-16` differ from the listed graph |
| §9 design system compliance | STALE | Heading rule changed to 700 sentence case, never `font-black` (`AGENTS.md:11,31,78-82`); body-text, width, motion, and a11y rules still current (`AGENTS.md:78`) |
| §10 key files to create | FIXED | Full planned tree exists under `src/shared/learning/` (types, renderer, blocks, `utils/blockRegistry.ts`, `utils/contentAdapter.ts`) plus extra blocks beyond the plan |
| §11.1 do not copy current walkthrough UI | FIXED | New block components built from scratch in `src/shared/learning/blocks/` (25 components) |
| §11.2 width constraints | FIXED | `wc-code` (`src/shared/learning/blocks/CommandBlock.tsx:27`), `wc-terminal` (`EvidenceBlock.tsx:18`), `wc-diagram` (`DiagramBlock.tsx:63`); reading text carries no `wc-prose` |
| §11.3 no card soup | FIXED | Flat reading flow, accordion owns the only card (`src/shared/components/walkthrough/WalkthroughStep.tsx:158`); `docs/LEARNING_V2_STATUS.md:105` |
| §11.4 FocusedStepList role decision | STALE | Contradicted: `LearningTaskAccordion` replaced it as page-level navigator (`WalkthroughLayout.tsx:293`); `FocusedStepList` renders only in tests (`src/features/student/pages/BootcampRoomPage/__tests__/stepNavigation.test.tsx:73`) |
| §12 risk assessment | HISTORICAL | Pre-migration risk narrative with no live claim |
| §13 success criteria | SUPERSEDED | Live checklist with open UX/Content items lives in `docs/LEARNING_V2_STATUS.md:378-413` |
| §14 next steps (Phase 2) | HISTORICAL | Completed; the Phase 2 files exist (see §10) |
| Appendix A file counts | STALE | `bootcampConfig.ts` is 5999 lines (not 4028); `src/features/student/data/simulations/` has 18 `.ts` files (not 5); `ReportIssueModal.tsx` exists but has no importers |
| Appendix B grep commands | HISTORICAL | Commands still runnable; all four search targets still exist in `src/` |

## Executive Summary

> **Status:** STALE as a description of the current system. The diagrams below are the pre-V2 model and target; V2 has since landed (`docs/LEARNING_SYSTEM.md:3`).

The QYVORA learning system described here was built around a **Markdown-driven walkthrough model** with surface-specific rendering (labs, courses, bootcamp). At audit time the system worked but treated educational content primarily as styled documentation rather than structured learning experiences. As of 2026-12-03 all three surfaces render semantic learning blocks through `LearningContentRenderer`, with Markdown retained only as a legacy fallback for lab narrative.

### Current Mental Model

```
Markdown document
    ↓
Generic renderer (EducationalMarkdownRenderer)
    ↓
Surface-specific wrapper (WalkthroughStep / StepCard / LessonViewer)
    ↓
Optional interactive elements (quiz, flag, command)
```

### Target Mental Model (V2)

```
Semantic Learning Blocks
    ↓
Learning Block Renderer
    ↓
QYVORA UI Components
    ↓
Surface-agnostic presentation
```

---

## 1. Current Learning Surfaces

> **Status:** STALE as "current". Routes verified against `src/app/router.tsx`; component lists, data storage, and rendering paths corrected in place below to the post-V2 wiring.

### 1.1 Hacker Protocol Bootcamp (HPB)

**Routes:**
- Public: `/hpb` (HpbPage)
- Student: `/dashboard/bootcamps/:bootcampId/phases/:phaseId/rooms/:roomId`

**Components:**
- `StepCard.tsx` — bootcamp step renderer (now fetches lesson blocks from the content API and renders them via `LearningContentRenderer`, `src/features/student/components/bootcamp-room/StepCard.tsx:44,76`)
- `StepRenderer.tsx` — shared step chrome (still used, `StepCard.tsx:59`)
- `FocusedStepList.tsx` — focused step presentation (file exists, but the HPB page no longer renders it; the step navigator is `LearningTaskAccordion`, `src/features/student/pages/BootcampRoomPage/index.tsx:495`)
- `LearningNav.tsx` — Previous/Next navigation
- `LearningWorkspaceShell.tsx` — page shell
- `QuizModal.tsx` — room completion quiz
- `ReportIssueModal.tsx` — content feedback (file exists but has no importers)

**Data Model:**
```typescript
interface BootcampStep {
  title: string;
  instruction: string;  // GitHub Flavored Markdown
  image: string | null;
  quiz?: QuizQuestion[];
}
```
(`BootcampStep` still exists at `src/features/student/constants/bootcampStructure.ts:23-30`, but HPB room pages use `LearningStepMeta` (`title`/`image`/`quiz` only, `src/features/student/constants/learningStructure.ts:1-5`); step body content is fetched as blocks.)

**Content Storage:**
- `src/features/student/constants/bootcampConfig.ts` (5999 lines as of 2026-12-03, was 4028 at audit time; now legacy/transitional, imported only by `qoseBootcampConfig.ts`)
- 5 phases, 19 rooms; 73 steps carry Markdown `instruction` text (legacy, not rendered by the HPB room page)
- Markdown strings mixed with optional quiz data (legacy shape; live content is served by `/student/learning/lessons/:lessonId`, `src/core/services/learningContent.ts:62`)

**Rendering Path:**
```
BootcampRoomPage
  ↓
LearningTaskAccordion (step navigator; BootcampRoomPage/index.tsx:495)
  ↓
StepCard (loads lesson blocks via learningContentService.getLesson)
  ↓
StepRenderer (step chrome: number header, status; StepCard.tsx:59)
  ↓
LearningContentRenderer → blockRegistry (semantic blocks; StepCard.tsx:76)
  ↓
unit.image (optional legacy image, LearningContentRenderer.tsx:45-53)
```

**Progress Model:**
- Steps marked "viewed" when the step becomes active (persisted to localStorage, `BootcampRoomPage/index.tsx:93-99,250-257`)
- Rooms complete when all steps viewed; server enforces the final quiz gate (`BootcampRoomPage/index.tsx:170-172,411-416`)
- Final room quiz gates completion (POST `/student/modules/:phase/rooms/:room/complete`, `BootcampRoomPage/index.tsx:163`)
- Per-step inline quizzes are optional self-checks (not gates)

---

### 1.2 Attack Labs

**Routes:**
- Landing: `/dashboard/labs`
- Lab: fixed per-lab routes (`/dashboard/labs/privesc`, `/dashboard/labs/passwords`, ... 13 routed labs; there is no `:labId` param, `src/app/router.tsx:397-410`)
- Walkthrough: labs render a continuous step flow inline via `WalkthroughLayout`

**Components:**
- `WalkthroughLayout.tsx` — two-panel layout (narrative + simulation); owns the `LearningTaskAccordion` step navigator (`src/shared/components/walkthrough/WalkthroughLayout.tsx:293`)
- `WalkthroughStep.tsx` — lab step with mission/objectives/evidence/flag (extended with `extraBlocks` → `LearningContentRenderer`, `WalkthroughStep.tsx:59,363`)
- `FocusedStepList.tsx` — file exists, but only its `FocusedStepListItem` type is used by labs (`WalkthroughLayout.tsx:4`); the component itself is not rendered
- `LearningNav.tsx` — shared navigation (`WalkthroughLayout.tsx:373`)
- `StepParts.tsx` — CommandBlock, FlagInput, StepComplete (`src/shared/components/walkthrough/StepParts.tsx:11,58,109`)

**Data Model:**
```typescript
interface WalkthroughStepProps {
  stepIndex: number;
  title: string;
  narrative: string;
  hint?: string;
  progressiveHints?: ProgressiveHintLevel[];
  commandInstruction?: string;
  mission?: string;
  objectives?: string[];
  evidence?: string[];
  reflection?: string;
  quiz?: QuizQuestion[];
  flagId: string;
  onFlagSubmit: (stepId: string, flag: string) => Promise<{correct: boolean}>;
}
```
(Still accurate as of 2026-12-03; the live interface at `src/shared/components/walkthrough/WalkthroughStep.tsx:34` adds optional `scenarioId`, terminal/challenge config, `extraBlocks`, and lock/completion props.)

**Content Storage:**
- `src/features/student/data/simulations/` (18 `.ts` files as of 2026-12-03, was 5 at audit time)
- 13 routed labs: privesc, passwords, sql-injection, osint, kill-chain, web-access-control, api-security, automation, methodology, network-security, wlan-security, ad-enum, attack-paths
- More structured than bootcamp but still Markdown-heavy in narrative (narrative still renders through `EducationalMarkdownRenderer`, `WalkthroughStep.tsx:198`)

**Rendering Path:**
```
PrivescLab (or similar)
  ↓
WalkthroughLayout (stepList + children)
  ↓
LearningTaskAccordion (step navigator; WalkthroughLayout.tsx:293)
  ↓
WalkthroughStep
  ↓
Mission section
  ↓
Objectives stepper
  ↓
EducationalMarkdownRenderer (narrative; WalkthroughStep.tsx:198)
  ↓
Evidence section
  ↓
CommandBlock / FlagInput (StepParts)
  ↓
Progressive hints / InlineQuiz
  ↓
FlagInput (completion gate)
  ↓
LearningContentRenderer (extraBlocks only; WalkthroughStep.tsx:363)
```

**Progress Model:**
- Flag submission is the checkpoint (POST `/student/labs/verify-flag`, `src/features/student/services/lab.service.ts:37`)
- No "viewed" tracking — must solve to progress
- Debrief steps exist but aren't consistently locked

---

### 1.3 Courses

**Routes:**
- Catalog: `/dashboard/courses` now redirects to `/dashboard/labs` (`src/app/router.tsx:379`)
- Course/lesson: `/dashboard/courses/:courseId` → `CourseLessonPage` (`src/app/router.tsx:380`); the old `/dashboard/courses/:courseId/lessons/:lessonIndex` route no longer exists, lesson index is the `?lesson=` search param (`src/features/student/pages/CourseLessonPage/index.tsx:112`)

**Components:**
- `CourseLessonPage.tsx` — lesson viewer (`src/features/student/pages/CourseLessonPage/index.tsx`)
- `EducationalMarkdownRenderer` — no longer imported directly by the lesson page; lesson body renders via `LearningContentRenderer` (`CourseLessonPage/index.tsx:11,70`)
- `InlineQuiz.tsx` — optional self-check (`src/shared/components/courses/InlineQuiz.tsx`)
- `CodePlayground.tsx` — interactive code editor (`src/shared/components/courses/CodePlayground.tsx`, gated by `lesson.hasCodePlayground`, `CourseLessonPage/index.tsx:206`)
- `LearningNav.tsx` — shared navigation (page now also uses `LearningTaskAccordion`, `CourseLessonPage/index.tsx:14,292`)

**Data Model:**
```typescript
interface CourseLesson {
  id: string;
  title: string;
  content: string;  // Large Markdown document
  estimatedMinutes: number;
  quiz?: QuizQuestion[];
}
```
(Legacy shape. Live lesson metadata is `CourseLessonMeta` from `src/features/student/data/courses/courseStructure.ts`; body content arrives as `LearningBlock[]` from `/student/learning/lessons/:lessonId`, `CourseLessonPage/index.tsx:43,67`.)

**Content Storage:**
- `src/features/student/data/courses/` (12 course files under `courses/`, plus structure/meta files)
- 12 courses across 6 categories
- Local Markdown course files are legacy/transitional; production lessons render API-provided blocks (service boundary in `AGENTS.md`, `src/core/services/learningContent.ts:62`)

**Rendering Path:**
```
CourseLessonPage
  ↓
LearningContentRenderer (API lesson blocks; CourseLessonPage/index.tsx:70)
  ↓
LearningTaskAccordion (lesson navigator; CourseLessonPage/index.tsx:292)
  ↓
Optional PlaygroundBlock (lesson.hasCodePlayground)
  ↓
Optional checkpoint blocks (quiz)
  ↓
"Mark complete" button (no requirement to interact; CourseLessonPage/index.tsx:222)
```

**Progress Model:**
- Lessons marked complete by user action (free Complete button, `CourseLessonPage/index.tsx:222-230`)
- No validation that content was read or understood
- Quiz is optional self-check, not a gate

---

## 2. Current Shared Components

> **Status:** MIXED. All four files still exist; the FocusedStepList keep-decision was contradicted by V2, the other three decisions were implemented (evidence under each subsection).

### 2.1 FocusedStepList

**Purpose:** Focused-step presentation — only active step expanded, others collapsed.

**Usage (2026-12-03):** Not rendered on any production page. The HPB room, course lesson, and lab layouts all use `LearningTaskAccordion` as the step navigator instead (`src/features/student/pages/BootcampRoomPage/index.tsx:495`, `src/features/student/pages/CourseLessonPage/index.tsx:292`, `src/shared/components/walkthrough/WalkthroughLayout.tsx:293`). Labs still import the `FocusedStepListItem` type to hold step state (`WalkthroughLayout.tsx:4`), and the component renders only in tests (`src/features/student/pages/BootcampRoomPage/__tests__/stepNavigation.test.tsx:73`).

**Architecture:**
```typescript
interface FocusedStepListItem {
  index: number;
  number: number;
  title: string;
  isActive: boolean;
  isCompleted: boolean;
  isLocked?: boolean;
}
```

**Key Insight:** This is a **presentation pattern**, not a content model. It solves the "how to show steps" problem, not the "what is a learning unit" problem.

**V2 Decision:** Keep FocusedStepList as a **page-level progression mechanism**, but it should render semantic learning blocks, not be the definition of content.

> **Status (V2 outcome):** STALE. V2 replaced the component with `LearningTaskAccordion` as the page-level navigator; the decision above was contradicted.

---

### 2.2 EducationalMarkdownRenderer

**Location:** `src/shared/components/courses/markdown/CodeBlockRenderer.tsx`

> **Status:** FIXED. Kept exactly as planned: it is an alias of `CodeBlockRenderer` (`src/shared/components/courses/markdown/CodeBlockRenderer.tsx:127-130`) and serves as the legacy Markdown fallback for lab narrative (`src/shared/components/walkthrough/WalkthroughStep.tsx:198`). New content uses semantic blocks.

**Purpose:** Render GFM → styled React components

**Features:**
- Syntax highlighting via `FencedCodeBlock`
- Inline code via `InlineCode`
- Typography components (Heading, paragraph, lists)
- Sanitization (rehype-sanitize)
- Tables, blockquotes, horizontal rules
- Safe URL checking

**Insight:** This is a **presentation layer**. It doesn't understand learning semantics — it just makes Markdown pretty.

**V2 Decision:** Keep as a fallback for legacy Markdown text blocks, but new content should use semantic blocks instead of authoring everything as Markdown.

---

### 2.3 LearningNav

**Purpose:** Previous/Next navigation with step counter

**Usage:** All walkthrough surfaces (still rendered by `WalkthroughLayout`, `src/shared/components/walkthrough/WalkthroughLayout.tsx:373`)

**V2 Decision:** Keep as-is. Navigation is orthogonal to content architecture.

> **Status:** FIXED. Kept as-is; still the Previous/Next control on lab walkthroughs and referenced by the HPB step navigation test.

---

### 2.4 StepRenderer / StepNumberHeader

**Purpose:** Step chrome (number badge, title, status label)

**Usage:** Bootcamp rooms (via `StepCard`, `src/features/student/components/bootcamp-room/StepCard.tsx:59`), lab steps (via `StepNumberHeader`, `src/shared/components/walkthrough/WalkthroughStep.tsx:150`)

**V2 Decision:** Absorb into new semantic block rendering. Step numbering is page-level presentation, not block-level.

> **Status:** FIXED. Chrome retained at page level and wraps block content: `StepCard` nests `LearningContentRenderer` inside `StepRenderer` (`StepCard.tsx:59,76`), so numbering stays out of the blocks themselves.

---

## 3. Current Content Model Problems

> **Status:** Largely superseded by V2. The problems below described the pre-V2 Markdown model; the keepers own the current model (`docs/LEARNING_SYSTEM.md`). Residual items corrected under each subsection.

### 3.1 Everything Is Markdown

> **Status:** STALE. Bootcamp and course bodies are now semantic blocks served by the content API (`src/core/services/learningContent.ts:62`, rendered at `src/features/student/components/bootcamp-room/StepCard.tsx:76` and `src/features/student/pages/CourseLessonPage/index.tsx:70`). Only lab narrative still renders as Markdown (`src/shared/components/walkthrough/WalkthroughStep.tsx:198`).

**Problem:**
```markdown
# SQL Injection Basics

SQL injection happens when...

Run this command:
```bash
sqlmap -u "http://target.com"
```

**Think:** What does the `-u` flag do?

Now try it yourself!
```

**Issues:**
- Author must manually structure learning flow in prose
- No semantic distinction between explanation vs instruction vs question
- Renderer can't adapt presentation based on content type
- Hard to enforce pedagogical patterns
- Can't easily add new interaction types without Markdown extensions

---

### 3.2 Duplication Across Surfaces

> **Status:** STILL OPEN (partial). Bootcamp and courses now share `LearningContentRenderer` and the block library, but labs still render bespoke mission/objectives/evidence sections inside `WalkthroughStep` (`src/shared/components/walkthrough/WalkthroughStep.tsx:169-210`) next to the equivalent `MissionBlock`/`ObjectiveBlock`/`EvidenceBlock` components.

**Bootcamp StepCard (2026-12-03):**
- Renders API lesson blocks via `LearningContentRenderer` (`StepCard.tsx:76`)
- Optional image (legacy `unit.image`)
- Optional quiz (as checkpoint content)

**Lab WalkthroughStep (2026-12-03):**
- Mission section
- Objectives stepper
- Narrative Markdown (legacy fallback)
- Evidence section
- Command block
- Progressive hints
- Quiz
- Flag input

**Course Lesson (2026-12-03):**
- API lesson blocks
- Optional playground
- Optional quiz

**Problem:** Each surface reinvents the wheel. A "command to run" in bootcamp is plain Markdown. In labs it's a `CommandBlock`. Courses have neither. (At audit time. Post-V2, bootcamp and courses render shared `command`/`code`/`checkpoint` blocks; the lab step chrome duplication remains.)

**V2 Goal:** All surfaces should use the same learning primitives.

---

### 3.3 No Pedagogical Enforcement

> **Status:** STALE as stated. Content is no longer free-form Markdown walls for bootcamp/courses; authoring guidance now lives in `docs/LEARNING_SYSTEM.md:227-235`, and `validateLearningUnit` (`src/shared/learning/utils/contentAdapter.ts:171`) can warn on units (empty blocks, multiple checkpoints) but is not enforced at runtime.

**Current (at audit time):** Author can write a 500-line Markdown wall with no structure.

**Result:** Some lessons are well-structured, others are documentation dumps.

**V2 Goal:** Content model encourages/enforces pedagogical best practices:
- Start with context/mission
- Build mental models
- Show evidence
- Provide practice
- Check understanding
- Debrief

---

## 4. Existing Tests

### 4.1 WalkthroughStep.test.tsx

**File:** `src/shared/components/walkthrough/WalkthroughStep.test.tsx`

**Tests:**
- Step rendering
- Flag submission flow
- Progressive hints
- Mission/objectives display
- Evidence panel
- Reflection display

**Status:** 11 tests as of 2026-12-03 (was 6 at audit time), all passing in the current baseline (suites at `WalkthroughStep.test.tsx:75-179`; companion `src/shared/components/courses/__tests__/EducationalMarkdownRenderer.test.tsx` also exists).

**V2 Impact:** These tests prove behavioral requirements. Must maintain equivalent functionality in new architecture. (Met: the suite still passes against the V2-wired `WalkthroughStep`.)

---

## 5. API Integration Points

> **Status:** STALE for the endpoint list below (it was inferred, not verified); V2 kept the contracts but the names differ from what was guessed. Actual endpoints verified 2026-12-03.

### 5.1 Progress Tracking

**Endpoints (inferred from context):**
- `POST /student/bootcamp/room/progress` — mark step viewed (does not exist; viewed steps are stored client-side in localStorage, `src/features/student/pages/BootcampRoomPage/index.tsx:93-99`)
- `POST /student/lab/flag` — submit flag (actual: `POST /student/labs/verify-flag`, `src/features/student/services/lab.service.ts:37`)
- `POST /student/course/lesson/complete` — mark lesson complete (actual: completion posts to `/student/labs/:id/complete` at `CourseLessonPage/index.tsx:151`, with lesson state also saved client-side at `:146-148`)
- `POST /student/quiz` — submit quiz answers (verified: `src/features/student/components/bootcamp-room/QuizModal.tsx:91`)

**Additional endpoints in use today:**
- `POST /student/modules/:phase/rooms/:room/complete` — room completion with server-side quiz gate (`BootcampRoomPage/index.tsx:163`)
- `PUT /student/labs/progress` — lab connection progress (`src/features/student/hooks/useLabConnection.ts:124`)
- `GET /student/learning/lessons/:lessonId`, `GET /student/learning/labs/:labId`, `GET /student/learning/modules/:moduleId/lessons` — V2 content delivery (`src/core/services/learningContent.ts:62-72`)

**V2 Requirement:** New content model must not break existing API contracts. (Met: quiz, flag, room-complete, and lab-progress contracts are unchanged; content now also arrives through `/student/learning/*`.)

---

### 5.2 Quiz System

**Current:** `QuizQuestion` interface used across surfaces

```typescript
interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
}
```

> **Status:** STALE as a single shared interface. Several shapes coexist: `correctIndex` + required `explanation` in `src/shared/components/courses/InlineQuiz.tsx:7-16` and `src/features/student/data/simulations/types.ts:3-10`; a server-facing room quiz shape in `src/features/student/components/bootcamp-room/types.ts:25-29`; and `correctAnswer` inside the V2 `completionQuiz` content type (`src/shared/learning/types/content.ts:62-72`).

**V2 Decision:** Keep quiz format, integrate as a semantic block type.

> **Status (V2 outcome):** FIXED. Quizzes integrate as `checkpoint` blocks with `checkpointType: 'quiz'` (`src/shared/learning/utils/contentAdapter.ts:109-118`); `InlineQuiz` is reused inside `CheckpointBlock` (`src/shared/learning/blocks/CheckpointBlock.tsx`).

---

## 6. Identified Patterns for V2

> **Status:** FIXED. These proposals were implemented in `src/shared/learning/` (see notes on 6.1 and 6.2).

### 6.1 Semantic Block Types (Initial List)

> **Status:** FIXED. All 19 types named here exist as components in `src/shared/learning/blocks/` (registered from `src/shared/learning/blocks/index.ts:38` onward). The `LearningBlock` union now has 25 members (`src/shared/learning/types/blocks.ts:414-439`), adding `mental-model`, `breakdown`, `command-challenge`, `terminal-exercise`, `playground`, and `lab-task` beyond this list. `CodeBlock` ships as `CodeSnippetBlock.tsx` for type `'code'`.

Based on current content and pedagogical requirements:

**Narrative Blocks:**
- `TextBlock` — plain explanation
- `ObjectiveBlock` — learning outcomes
- `MissionBlock` — student goal/task
- `ConceptBlock` — key idea highlight
- `DebriefBlock` — post-activity explanation
- `RecallBlock` — summary for retention

**Interactive Blocks:**
- `CommandBlock` — terminal command with explanation
- `HttpBlock` — HTTP request/response
- `CodeBlock` — code snippet with syntax highlighting
- `ComparisonBlock` — before/after, vulnerable/safe
- `DiagramBlock` — mental model visualization

**Evidence Blocks:**
- `ObserveBlock` — show students what to notice
- `EvidenceBlock` — terminal/log output
- `ThinkBlock` — reasoning question

**Practice Blocks:**
- `DoBlock` — action instructions
- `CheckpointBlock` — quiz/flag/validation
- `ChallengeBlock` — reduced-scaffolding task
- `LabBlock` — lab handoff
- `HintBlock` — progressive hints

---

### 6.2 Current vs V2 Mapping

> **Status:** FIXED with two open TODOs. Implemented by `adaptLabStep` (`src/shared/learning/utils/contentAdapter.ts:49-148`): mission/objectives/narrative/evidence/command/quiz/flag map as planned; progressive hints are still passed inside the flag checkpoint and reflection-to-debrief conversion is marked TODO (`contentAdapter.ts:106,140`). Markdown prose converts through `markdownChunker` (`src/shared/learning/utils/markdownChunker.ts`).

| Current | V2 Block Type |
|---------|---------------|
| Markdown prose | `TextBlock` or appropriate semantic type |
| Mission card (labs) | `MissionBlock` |
| Objectives stepper | `ObjectiveBlock` |
| Evidence panel | `ObserveBlock` + `EvidenceBlock` |
| Command instruction | `CommandBlock` |
| Reflection | `DebriefBlock` |
| Progressive hints | `HintBlock` |
| Quiz | `CheckpointBlock` (type: quiz) |
| Flag input | `CheckpointBlock` (type: flag) |
| Markdown headings | Could be `ConceptBlock` |

---

## 7. Migration Strategy

> **Status:** SUPERSEDED. The live phase plan and status live in `docs/LEARNING_V2_STATUS.md` (Phases 1-3 complete, 4-9 planned) and `docs/LEARNING_SYSTEM.md:139-155` (phases 4-9 listed as historical plan).

### 7.1 Phase Order (from prompt)

1. **Audit** ← WE ARE HERE (at audit time; since completed, `docs/LEARNING_V2_STATUS.md:29`)
2. **Architecture** — types, renderer, block registry (complete, `docs/LEARNING_V2_STATUS.md:47`)
3. **UI** — new learning visual language (complete, `docs/LEARNING_V2_STATUS.md:87`)
4. **HPB Pilot** — migrate one room (planned: `docs/LEARNING_V2_PHASE4_PILOT_PLAN.md`)
5. **Iterate** — add missing primitives
6. **HPB Migration** — all rooms
7. **Courses** — adapt course content
8. **Labs** — integrate lab-specific features
9. **Cleanup** — remove obsolete code

> **Status:** SUPERSEDED by `docs/LEARNING_V2_STATUS.md` for current phase state. Note the code already renders API blocks on bootcamp and course pages (`StepCard.tsx:76`, `CourseLessonPage/index.tsx:70`), so phase numbering in the keeper docs trails the wiring in `master`.

---

### 7.2 Backward Compatibility Requirements

**Must Not Break:**
- Existing routes (`/dashboard/bootcamps/:bootcampId/...`) (kept: `src/app/router.tsx:376-377`; note `/dashboard/courses` catalog now redirects to `/dashboard/labs`, `router.tsx:379`)
- Progress tracking APIs (kept: quiz/flag/room-complete/lab-progress endpoints, see §5.1)
- Quiz submission (kept: `QuizModal.tsx:91`)
- Flag verification (kept: `lab.service.ts:37`)
- Lab connections (kept: `useLabConnection.ts:124`)
- Deep links (kept: `?step=` on bootcamp rooms, `BootcampRoomPage/index.tsx:60`; `?lesson=` on courses, `CourseLessonPage/index.tsx:112`)
- SEO metadata (kept: `SEO` used on `BootcampRoomPage/index.tsx:25`, `CourseLessonPage/index.tsx:5`)
- Images (kept: `unit.image` handling in `LearningContentRenderer.tsx:45-53`)
- Existing tests (must pass or be updated with equivalent behavior) (met: current baseline passes, see header)

**Migration Path:**
- Old renderer can remain behind adapter during transition (done: `contentAdapter.ts`, `markdownChunker.ts`, `apiBlockAdapter.ts`)
- New content uses new semantic renderer (done: `LearningContentRenderer`)
- Gradual migration per surface (in progress per `docs/LEARNING_V2_STATUS.md`)

> **Status:** FIXED (requirements held; one route deliberately changed, `/dashboard/courses` redirect at `router.tsx:379`).

---

### 7.3 HPB Pilot Selection Criteria

Choose a room with:
- ✅ Narrative text
- ✅ Images
- ✅ Commands (currently plain Markdown)
- ✅ Practical instructions
- ✅ Optional inline quiz
- ✅ Moderate length (not too simple, not too complex)

**Candidate:** Phase 3, Room 1: Linux Fundamentals (diverse content types)

> **Status:** SUPERSEDED. The pilot plan selected Phase 1, Room 1 "Introduction to Offensive Security" instead (`docs/LEARNING_V2_PHASE4_PILOT_PLAN.md:4,15`).

---

## 8. Component Dependencies

> **Status:** STALE. The import graph below was rewritten by V2; verified replacements listed under each surface.

### 8.1 Current Imports

**Bootcamp:**
- `BootcampRoomPage` → `FocusedStepList`, `StepCard`, `LearningNav` (now: `StepCard` + `LearningTaskAccordion` + `LearningWorkspaceShell`, `src/features/student/pages/BootcampRoomPage/index.tsx:12,15,17`; no `FocusedStepList`/`LearningNav` import)
- `StepCard` → `StepRenderer`, `EducationalMarkdownRenderer`, `StepImage` (now: `StepRenderer` + `LearningContentRenderer` + `learningContentService`, `src/features/student/components/bootcamp-room/StepCard.tsx:4-8`)

**Labs:**
- `PrivescLab` → `WalkthroughLayout`, `WalkthroughStep`, `FocusedStepList` (now: `WalkthroughLayout` + `WalkthroughStep` + `FocusedStepListItem` type, `src/features/student/pages/labs/PrivescLab/index.tsx:5-7,142`)
- `WalkthroughStep` → `CommandBlock`, `FlagInput`, `InlineQuiz`, `EducationalMarkdownRenderer` (still true for `StepParts` `CommandBlock`/`FlagInput`/`StepComplete`, `InlineQuiz`, `EducationalMarkdownRenderer`, plus `LearningContentRenderer`, `src/shared/components/walkthrough/WalkthroughStep.tsx:5-16`)

**Courses:**
- `CourseLessonPage` → `EducationalMarkdownRenderer`, `InlineQuiz`, `CodePlayground` (now: `LearningContentRenderer` + `LearningTaskAccordion` + `learningContentService`, `src/features/student/pages/CourseLessonPage/index.tsx:11-17`; `InlineQuiz`/`CodePlayground` render indirectly through blocks)

**V2 Impact:** Need to trace all imports to ensure no breaking changes. (Done for this reconciliation; baseline typecheck/lint/test/build all pass.)

---

## 9. Design System Compliance

### 9.1 Current Patterns (from AGENTS.md)

> **Status:** STALE for the heading rule, current for everything else. `AGENTS.md` now requires headings at 700 weight in sentence case and explicitly bans `font-black`/`font-display`/`tracking-widest` (`AGENTS.md:11,31,78-82,149`); the body-text, width, motion, and accessibility rules below still match `AGENTS.md:78` and the App UI System v2 rules.

**Typography:**
- Walkthrough text: `text-sm md:text-base text-text-secondary font-mono leading-[2] md:leading-[2.2]` (still current, `AGENTS.md:78`)
- Headings: ~~`font-black uppercase tracking-tight`~~ (replaced: headings are 700 weight, sentence case; no `font-black`, `AGENTS.md:11,82`)
- No `leading-relaxed` on narrative (still current, `AGENTS.md:78`)

**Layout:**
- Full viewport width (no `wc-prose` constraint on main text) (still current)
- Command blocks use `wc-code` / `wc-terminal` (still current, e.g. `src/shared/learning/blocks/CommandBlock.tsx:27`, `EvidenceBlock.tsx:18`)
- Cards: `rounded-2xl` (still current)
- Compact padding: `px-3 py-1.5` header, `px-3 py-2` body (still current, `src/shared/learning/blocks/CommandBlock.tsx:28`)

**Motion:**
- `ScrollReveal` for reveals
- `prefers-reduced-motion` respect (three layers)

**Accessibility:**
- `min-h-[48px]` interactive elements
- `role="button"` needs `aria-label` + Enter/Space
- Focus-visible: accent outline
- No scroll hijacking on interactions

**V2 Requirement:** All new blocks must follow these patterns.

---

## 10. Key Files to Create

> **Status:** FIXED. Every file in the planned tree exists under `src/shared/learning/` (types, renderer, blocks, `utils/blockRegistry.ts`, `utils/contentAdapter.ts`), plus additions beyond the plan: `utils/apiBlockAdapter.ts`, `utils/markdownChunker.ts`, extra block components (Evidence, Http, Comparison, Diagram, MentalModel, CodeSnippet, CodeBreakdown, CommandChallenge, TerminalExercise, Playground, LabTask, GameProse), tests, and `diagrams/`.

### Phase 2 (Architecture):

```
src/shared/learning/
├── types/
│   ├── index.ts
│   ├── blocks.ts
│   ├── content.ts
│   └── progress.ts
├── renderer/
│   ├── LearningContentRenderer.tsx
│   ├── LearningBlockRenderer.tsx
│   └── index.ts
├── blocks/
│   ├── index.ts
│   ├── TextBlock.tsx
│   ├── ObjectiveBlock.tsx
│   ├── MissionBlock.tsx
│   ├── ConceptBlock.tsx
│   ├── CommandBlock.tsx
│   ├── ObserveBlock.tsx
│   ├── ThinkBlock.tsx
│   ├── DoBlock.tsx
│   ├── CheckpointBlock.tsx
│   ├── HintBlock.tsx
│   ├── ChallengeBlock.tsx
│   ├── LabBlock.tsx
│   ├── DebriefBlock.tsx
│   └── RecallBlock.tsx
└── utils/
    ├── blockRegistry.ts
    └── contentAdapter.ts
```

---

## 11. Critical Design Decisions

### 11.1 DO NOT Copy Current Walkthrough UI

**Rule:** Existing components are **behavioral** reference, not **visual** reference.

**Bad:** Rename `WalkthroughStep` → `LearningUnit`, add more props, ship it.

**Good:** Design new semantic block components from scratch following QYVORA design system.

> **Status:** FIXED. New block components were built from scratch in `src/shared/learning/blocks/` (25 components); `WalkthroughStep` was extended with an `extraBlocks` escape hatch rather than becoming the content model (`src/shared/components/walkthrough/WalkthroughStep.tsx:59,363`).

---

### 11.2 Width Constraints

**Rule:** Learning text uses full viewport width (like blog), not `wc-prose`.

**Code blocks:** Use `wc-code` / `wc-terminal`  
**Diagrams:** Use `wc-diagram`  
**Reading text:** Use `max-w-none` (full width)

> **Status:** FIXED. Blocks apply the documented width classes (`src/shared/learning/blocks/CommandBlock.tsx:27`, `EvidenceBlock.tsx:18`, `DiagramBlock.tsx:63`); reading text carries no `wc-prose`, and full-width prose is explicit where needed (`src/shared/learning/blocks/GameProse.tsx:28`). Rule restated in `AGENTS.md` (walkthrough full-width text, `wc-*` width constraints).

---

### 11.3 No Card Soup

**Bad:**
```
<Card><Concept /></Card>
<Card><Observation /></Card>
<Card><Command /></Card>
<Card><Practice /></Card>
```

**Good:** Use typography, spacing, rules, semantic interruptions. Cards only where semantically appropriate (missions, checkpoints, hints).

> **Status:** FIXED. Implemented: blocks use flat bordered sections, and the task accordion owns the only card in the step flow (`src/shared/components/walkthrough/WalkthroughStep.tsx:158`); compliance recorded at `docs/LEARNING_V2_STATUS.md:105`.

---

### 11.4 FocusedStepList Role

**Decision:** Keep as a **page-level navigation component**, not the content definition.

```
LearningWorkspace
    ↓
FocusedStepList (progression UI)
    ↓
LearningUnit (contains semantic blocks)
        ↓
    LearningContentRenderer
        ↓
    [MissionBlock, ConceptBlock, CommandBlock, ...]
```

> **Status:** STALE (contradicted by V2). `LearningTaskAccordion` took the page-level navigator slot (`src/shared/components/walkthrough/WalkthroughLayout.tsx:293`, `src/features/student/pages/BootcampRoomPage/index.tsx:495`, `src/features/student/pages/CourseLessonPage/index.tsx:292`); `FocusedStepList` is no longer rendered in production. Current flow:
>
> ```
> LearningWorkspaceShell
>     ↓
> LearningTaskAccordion (progression UI)
>     ↓
> StepCard / lesson content (contains semantic blocks)
>         ↓
>     LearningContentRenderer → blockRegistry
>         ↓
>     [MissionBlock, ConceptBlock, CommandBlock, ...]
> ```

---

## 12. Risk Assessment

### High Risk:
- Breaking existing progress tracking
- Breaking quiz/flag submission
- Breaking deep links
- Breaking SEO

### Medium Risk:
- TypeScript type breakage across surfaces
- Test failures
- Performance regression (re-rendering)

### Low Risk:
- Visual differences (expected, intentional)
- Animation changes
- Mobile layout shifts

---

## 13. Success Criteria

### Architecture:
✅ Learning content is semantic, not presentation-driven  
✅ HPB, courses, labs share the learning renderer  
✅ New block types can be added without modifying every page

### UX:
✅ Experience no longer feels like documentation  
✅ Students understand what they're learning and why  
✅ Visual distinction between explanation, observation, action, assessment  
✅ Interface encourages reasoning, not passive scrolling

### UI:
✅ Fits QYVORA design system  
✅ NOT a reproduction of current WalkthroughStep  
✅ No card soup  
✅ No decorative nonsense

### Content:
✅ Lessons can express Mission, Objective, Concept, Mental Model, Observe, Think, Do, Checkpoint, Challenge, Lab, Debrief, Recall

### Engineering:
✅ TypeScript strict  
✅ Routes work  
✅ Progress works  
✅ Quizzes work  
✅ Flags work  
✅ Labs work  
✅ Tests updated and passing  
✅ `npm run typecheck` passes  
✅ `npm run lint` passes  
✅ `npm run build` passes

---

## 14. Next Steps (Phase 2)

1. Create type definitions in `src/shared/learning/types/`
2. Implement LearningBlockRenderer dispatch logic
3. Create base semantic block components
4. Wire up block registry
5. Test with sample content (not yet migrating real data)

---

## Appendix A: Existing File Count

**Components to understand:**
- `StepCard.tsx` (bootcamp)
- `WalkthroughStep.tsx` (labs)
- `FocusedStepList.tsx` (shared)
- `EducationalMarkdownRenderer` (shared)
- `StepRenderer.tsx` (shared)
- `LearningNav.tsx` (shared)
- `CommandBlock` (labs)
- `FlagInput` (labs)
- `InlineQuiz` (courses/bootcamp)

**Data files:**
- `bootcampConfig.ts` — 4028 lines
- `src/features/student/data/courses/*` — 12 files
- `src/features/student/data/simulations/*` — 5 files

**Total scope:** ~20K+ lines of content + rendering

---

## Appendix B: Grep Search Commands for Migration

```bash
# Find all WalkthroughStep usages
grep -r "WalkthroughStep" --include="*.tsx" --include="*.ts"

# Find all EducationalMarkdownRenderer usages
grep -r "EducationalMarkdownRenderer" --include="*.tsx" --include="*.ts"

# Find all StepCard usages
grep -r "StepCard" --include="*.tsx" --include="*.ts"

# Find bootcamp data
grep -r "BootcampStep" --include="*.ts"
```

---

**End of Audit — Phase 1 Complete ✅**
