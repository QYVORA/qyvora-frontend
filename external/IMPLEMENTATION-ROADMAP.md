# Bootcamp Pages & Lab System Implementation Roadmap

## Overview

This document outlines the step-by-step implementation plan for the bootcamp public page redesign and lab badge system completion. It's organized by priority and dependencies to ensure smooth execution.

---

## Current State Assessment

### ✅ What's Working:

1. **Lab Data Structure**: Complete
   - All QOSE labs defined in `labs.ts`
   - Lab-module matrix properly configured
   - Unified lab catalogue working
   - Learn page displays all labs correctly

2. **Badge System**: Infrastructure complete
   - Badge registry exists (`labBadges.ts`)
   - Badge lookup functions working
   - LearningCard component supports badges
   - All 8 QOSE lab badges **ALREADY EXIST** ✅

3. **Bootcamp Pages**: Functional but suboptimal
   - `BootcampPageTemplate` works
   - Both `/hpb` and `/qose` pages render
   - Basic information architecture present

### ❌ What Needs Work:

1. **Bootcamp Pages**: UI/UX improvements
   - Information overload
   - Weak conversion focus
   - Missing pricing prominence
   - No paid bootcamp indicators on cards
   - Cluttered layout

2. **Bootcamp Cards**: Missing features
   - No "PAID" badge for QOSE
   - Pricing not displayed on cards
   - No differentiation between free/paid

3. **Learn Page**: Minor improvements
   - Could emphasize QOSE paid status more
   - Better filtering/categorization

---

## Implementation Phases

### 🔴 Phase 1: Critical Data Updates (1-2 days)

**Goal**: Add pricing information to bootcamp data model

#### Tasks:

1. **Update `Bootcamp` Interface** (`bootcampData.ts`)
   ```typescript
   interface BootcampPricing {
     isFree: boolean;
     amount?: string; // 'GH₵800'
     currency?: string; // 'GHS'
     installments?: number;
     label: string; // 'Free' | 'Paid'
     installmentBreakdown?: string; // 'GH₵800 · 3 instalments'
   }

   interface Bootcamp {
     // ... existing fields
     pricing: BootcampPricing;
     // ... rest
   }
   ```

2. **Update `BOOTCAMPS` Constants**
   ```typescript
   export const BOOTCAMPS: Record<Bootcamp['id'], Bootcamp> = {
     hpb: {
       // ... existing
       pricing: {
         isFree: true,
         label: 'Free',
       },
     },
     qose: {
       // ... existing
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
   ```

3. **Update TypeScript Everywhere**
   - Fix type errors in components using `Bootcamp` type
   - Ensure backward compatibility with optional chaining

**Testing**:
- [ ] TypeScript compiles without errors
- [ ] No runtime errors on bootcamp pages
- [ ] Data displays correctly in console logs

**Files Changed**:
- `src/features/marketing/content/bootcampData.ts`

---

### 🟡 Phase 2: Bootcamp Cards Enhancement (2-3 days)

**Goal**: Show pricing and paid status on bootcamp cards across the site

#### Tasks:

1. **Update `LearningCard` Component** (`LearningCard.tsx`)
   - Add support for `pricing` prop:
     ```typescript
     interface LearningCardProps {
       // ... existing
       pricing?: {
         isFree: boolean;
         label: string;
         amount?: string;
       };
     }
     ```
   - Render "PAID" badge for `pricing.isFree === false`
   - Display pricing in card footer or dedicated pill
   - Ensure visual prominence

2. **Update Landing Page** (`FeaturedLearningBlock.tsx`)
   - Pass `pricing` prop to `LandingBootcampCard`
   - Ensure pricing displays correctly

3. **Update Learn Page** (`LearnPage.tsx`)
   - Pass `pricing` to bootcamp `LearningCard` instances
   - Add pricing info to bootcamp comparison table

**Visual Design**:
```
┌─────────────────────────────┐
│ [PAID]  [Advanced]   [Logo] │
│                             │
│ Offensive Security Engineer │
│ Bootcamp (QOSE)            │
│                             │
│ ┌─────────────────────────┐│
│ │ GH₵800 · 3 instalments  ││
│ └─────────────────────────┘│
│                             │
│ [View details →]           │
└─────────────────────────────┘
```

**Testing**:
- [ ] Pricing visible on landing page bootcamp cards
- [ ] Pricing visible on learn page bootcamp tab
- [ ] "PAID" badge renders correctly
- [ ] Free bootcamps don't show pricing (or show "Free")
- [ ] Mobile responsive layout works
- [ ] Dark theme compatibility

**Files Changed**:
- `src/shared/components/learning/LearningCard.tsx`
- `src/features/marketing/components/landing/blocks/FeaturedLearningBlock.tsx`
- `src/features/marketing/pages/public/LearnPage.tsx`

---

### 🟢 Phase 3: Bootcamp Page Template Refactor (3-5 days)

**Goal**: Simplify and optimize bootcamp public pages for conversion

#### Tasks:

1. **Create New Section Components**:

   a. **`BootcampValueProp.tsx`**
   ```typescript
   interface ValuePropItem {
     icon: React.ReactNode;
     title: string;
     description: string;
   }

   interface BootcampValuePropProps {
     items: ValuePropItem[]; // 3-4 items
   }
   ```

   b. **`BootcampPricingPanel.tsx`** (QOSE-specific)
   ```typescript
   interface PricingPanelProps {
     total: string;
     installments: number;
     installmentAmount: string;
     whatsIncluded: string[];
     registrationStatus: string;
     ctaLabel: string;
     onCtaClick: () => void;
   }
   ```

   c. **`BootcampSocialProof.tsx`**
   ```typescript
   interface SocialProofProps {
     stats: Array<{ value: string; label: string }>;
     testimonials?: Array<{ quote: string; author: string }>;
     trustBadges?: string[];
   }
   ```

2. **Refactor `BootcampPageTemplate.tsx`**:
   - Add new section slots:
     ```typescript
     interface BootcampPageTemplateProps {
       // ... existing
       valueProps?: React.ReactNode;
       pricingPanel?: React.ReactNode;
       socialProof?: React.ReactNode;
       simplifiedCurriculum?: boolean; // show only phases, not rooms
     }
     ```
   - Reorder sections:
     1. Hero
     2. Value Props
     3. Social Proof
     4. Simplified Curriculum
     5. Pricing (if applicable)
     6. FAQ
     7. Final CTA
     8. Related Content
     9. Ethics (moved lower)
   
   - Make room details collapsible or hidden by default
   - Add multiple CTA placements

3. **Update `/qose` Page** (`QosePage.tsx`)
   - Add value props content
   - Add pricing panel using `QoseEnrolmentPanel` or new component
   - Add social proof (cohort stats, etc.)
   - Enable simplified curriculum mode

4. **Update `/hpb` Page** (`HpbPage.tsx`)
   - Add value props content
   - Add social proof
   - Keep curriculum detailed (it's free, detail is fine)

**Content to Add**:

**QOSE Value Props**:
- "Conduct real security assessments"
- "Build professional security portfolio"
- "Entry-level practitioner skills in 3 months"
- "Job-ready offensive security training"

**QOSE Social Proof**:
- "250+ students enrolled in QOSE 2026"
- "Prerequisite: HPB completion or equivalent"
- "Online delivery with hands-on labs"

**Testing**:
- [ ] New sections render correctly
- [ ] Section order is conversion-optimized
- [ ] Pricing is prominent on QOSE page
- [ ] Curriculum is not overwhelming
- [ ] Multiple CTAs work correctly
- [ ] Mobile responsive
- [ ] Accessibility (ARIA labels, keyboard nav)

**Files Changed**:
- `src/features/marketing/components/bootcamp/BootcampValueProp.tsx` (new)
- `src/features/marketing/components/bootcamp/BootcampPricingPanel.tsx` (new)
- `src/features/marketing/components/bootcamp/BootcampSocialProof.tsx` (new)
- `src/features/marketing/components/bootcamp/BootcampPageTemplate.tsx`
- `src/features/marketing/pages/public/QosePage.tsx`
- `src/features/marketing/pages/public/HpbPage.tsx`

---

### 🔵 Phase 4: Content Optimization (2-3 days)

**Goal**: Reduce clutter, improve scannability, strengthen conversion messaging

#### Tasks:

1. **Update `bootcampPageContent.ts`**:
   - Shorten descriptions
   - Reduce bullet points
   - Prioritize FAQ items
   - Add conversion-focused copy

2. **Create Curriculum Detail Pages** (Optional):
   - Route: `/hpb/curriculum` and `/qose/curriculum`
   - Full room listings with descriptions
   - Link from simplified curriculum section
   - Documentation-style layout

3. **Enhance FAQ Content**:
   - Add "Is this right for me?" decision tree
   - Prioritize pricing/payment questions for QOSE
   - Add prerequisite questions for QOSE

4. **Add Urgency Elements**:
   - Countdown timer for QOSE registration deadline
   - Cohort size indicators
   - "X spots remaining" (if applicable)

**Testing**:
- [ ] Text is scannable and clear
- [ ] No overwhelming walls of text
- [ ] FAQ addresses common objections
- [ ] Curriculum detail pages work (if implemented)

**Files Changed**:
- `src/features/marketing/content/bootcampPageContent.ts`
- `src/features/marketing/pages/public/HpbCurriculumPage.tsx` (new, optional)
- `src/features/marketing/pages/public/QoseCurriculumPage.tsx` (new, optional)

---

### 🟣 Phase 5: Polish & Optimization (2-3 days)

**Goal**: Final refinements, performance, accessibility, mobile

#### Tasks:

1. **Mobile Optimization**:
   - Sticky CTA button on mobile
   - Collapsible sections for less critical content
   - Pricing always visible on scroll (QOSE)
   - Touch-friendly tap targets

2. **Performance**:
   - Lazy load below-the-fold sections
   - Optimize images
   - Code splitting for new components
   - Lighthouse audit

3. **Accessibility**:
   - ARIA labels for all interactive elements
   - Keyboard navigation testing
   - Screen reader testing
   - Focus management for modals/accordions

4. **Analytics**:
   - Track CTA clicks
   - Track scroll depth
   - Track section visibility
   - Track pricing panel views (QOSE)

5. **A/B Testing Setup** (Optional):
   - Test CTA button text variations
   - Test pricing panel placement
   - Test value prop ordering

**Testing**:
- [ ] Mobile experience is excellent
- [ ] Page loads under 3 seconds
- [ ] Lighthouse score >90
- [ ] WCAG 2.1 AA compliance
- [ ] Analytics events firing
- [ ] Cross-browser testing (Chrome, Firefox, Safari, Edge)

**Files Changed**:
- Various components (mobile styles)
- Analytics integration files
- Performance optimization configs

---

### 🟤 Phase 6: Lab Badge System Verification (1 day)

**Goal**: Ensure all labs display their badges correctly

#### Tasks:

1. **Audit Badge Coverage**:
   ```bash
   # Run existing test
   npm test labBadges.test.ts
   ```
   - Verify all 25 labs have badges
   - Check badge file existence
   - Validate badge imports

2. **Visual QA**:
   - Check Learn page lab grid
   - Check lab detail pages
   - Check student dashboard
   - Check profile achievements

3. **If Badges Need Regeneration**:
   - Use prompts from `LAB-BADGE-IMAGE-PROMPTS.md`
   - Generate with AI image service
   - Replace in `/src/assets/badges/`
   - Re-test

**Testing**:
- [ ] All labs show badges
- [ ] No broken images
- [ ] Badges render at all sizes
- [ ] Dark theme compatibility
- [ ] Alt text is descriptive

**Files Changed**:
- Potentially `/src/assets/badges/*.png` (if regenerating)
- Potentially `/src/shared/learning/labBadges.ts` (if adding new labs)

---

## Deployment Strategy

### Pre-Deployment Checklist:

- [ ] All TypeScript errors resolved
- [ ] All tests passing
- [ ] ESLint warnings addressed
- [ ] Accessibility audit passed
- [ ] Performance benchmarks met
- [ ] Cross-browser testing complete
- [ ] Mobile testing complete
- [ ] Staging environment approval

### Deployment Phases:

**Option A: Big Bang (All at once)**
- Deploy all changes together
- Higher risk, faster delivery
- Recommended if testing is thorough

**Option B: Incremental (Phase by phase)**
- Deploy Phase 1-2 first (data + cards)
- Monitor for issues
- Deploy Phase 3-4 (page refactor)
- Monitor conversion metrics
- Deploy Phase 5-6 (polish + badges)

**Recommended**: Option B (Incremental) for safer rollout

### Rollback Plan:

- Keep feature flags for new sections
- Ability to toggle between old/new templates
- Database/API changes are backward compatible
- Monitor error rates and conversion metrics

---

## Success Metrics & Monitoring

### Primary KPIs:

1. **Enrollment Conversion Rate**
   - Baseline: Current rate
   - Target: +20% improvement
   - Track: Visits → CTA clicks → Enrollments

2. **Time to CTA Click**
   - Baseline: Average seconds to first CTA interaction
   - Target: -30% reduction
   - Track: Scroll depth, CTA engagement time

3. **Bounce Rate**
   - Baseline: Current bounce rate
   - Target: -15% reduction
   - Track: Single-page sessions without engagement

4. **Mobile Engagement**
   - Baseline: Mobile session duration
   - Target: +25% increase
   - Track: Mobile scroll depth, mobile CTA clicks

### Secondary Metrics:

- FAQ expansion rate
- Curriculum detail clicks (if separate page)
- Pricing panel views (QOSE)
- WhatsApp group link clicks
- Related content engagement

### Monitoring Tools:

- Google Analytics 4 (page views, events, conversions)
- Hotjar or similar (heatmaps, session recordings)
- Error tracking (Sentry or similar)
- Performance monitoring (Lighthouse CI)

---

## Risk Assessment

### High Risk:

1. **Breaking Existing Functionality**
   - Mitigation: Comprehensive testing, feature flags
   
2. **Conversion Rate Decrease**
   - Mitigation: A/B testing, gradual rollout, quick rollback

3. **Performance Regression**
   - Mitigation: Performance budgets, lighthouse monitoring

### Medium Risk:

1. **User Confusion with New Layout**
   - Mitigation: Clear navigation, user testing, feedback loops

2. **Mobile Experience Issues**
   - Mitigation: Mobile-first development, real device testing

### Low Risk:

1. **Badge Loading Issues**
   - Mitigation: Fallback icons, lazy loading, CDN

2. **Content Changes**
   - Mitigation: Version control, content review process

---

## Team Roles & Responsibilities

### Developer:
- Implement component changes
- Write tests
- Performance optimization
- Code review

### Designer:
- Create new section mockups
- Badge artwork review
- Mobile layout design
- Accessibility review

### Content Writer:
- Optimize copy for conversion
- FAQ content
- Value proposition messaging
- SEO optimization

### QA:
- Test coverage
- Cross-browser testing
- Accessibility audit
- Performance testing

### Product Manager:
- Prioritization decisions
- Success metrics definition
- User feedback synthesis
- Deployment approval

---

## Timeline Estimate

**Total Time**: 14-18 working days (3-4 weeks)

| Phase | Duration | Dependencies |
|-------|----------|--------------|
| Phase 1: Data Updates | 1-2 days | None |
| Phase 2: Card Enhancement | 2-3 days | Phase 1 |
| Phase 3: Page Refactor | 3-5 days | Phase 1 |
| Phase 4: Content Optimization | 2-3 days | Phase 3 |
| Phase 5: Polish | 2-3 days | Phase 3-4 |
| Phase 6: Badge Verification | 1 day | Parallel with Phase 5 |
| **Testing & QA** | 2-3 days | All phases |
| **Staging Review** | 1-2 days | Testing complete |
| **Deployment** | 1 day | Approval |

**Recommended Sprint Structure**:
- **Sprint 1**: Phase 1-2 (Data + Cards)
- **Sprint 2**: Phase 3-4 (Page Refactor + Content)
- **Sprint 3**: Phase 5-6 + Testing (Polish + QA)

---

## Post-Launch Plan

### Week 1:
- Monitor error rates and performance
- Collect user feedback (surveys, support tickets)
- Track conversion metrics
- Quick bug fixes

### Week 2-4:
- Analyze A/B test results (if applicable)
- Iterate based on data
- Address user feedback
- Content tweaks

### Month 2:
- Comprehensive metrics review
- ROI analysis
- Lessons learned document
- Plan next iteration

---

## Document Maintenance

This roadmap should be updated as:
- Phases complete
- Priorities change
- New requirements emerge
- Blockers are discovered

**Last Updated**: 2026-12-03  
**Version**: 1.0  
**Status**: Ready for execution  
**Next Review**: After Phase 2 completion
