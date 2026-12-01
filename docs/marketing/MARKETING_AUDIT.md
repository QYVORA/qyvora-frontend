# Marketing audit

## Existing implementation

- The home page is `src/features/marketing/pages/LandingPage/index.tsx`: Hero, pathways carousel, featured learning, proof, tools/research discovery, and final CTA. The page is composed of existing blocks; this work keeps that composition and its routes.
- `landingContent.ts`, `bootcampData.ts`, `servicesConfig.ts`, the tool registry, product registry, learning catalogues, and public routes are existing content sources. Product details should be linked from those sources rather than copied into campaign-specific data.
- The visual system is App UI System v2 in `docs/APP-UI-SYSTEM.md` and `src/styles/index.css`. Shared `Card`, `Button`, and `ScrollReveal` are already used on the landing page.
- `usePopupManager` serializes dialogs; messaging policy expressly excludes advertisements and beta notices from popups. Toasts are for action feedback. No new interruptive promotion is justified.
- Consent preferences exist in `storageConsent.ts`; analytics defaults off. No general-purpose campaign analytics collector or campaign backend is present.
- Public routes, auth state, QOSE registration state, product readiness, and service catalogue are available locally. Registration suppression by individual bootcamp enrolment is not available on the public landing page.

## Audit decision

Keep the six-block home page and its existing navigation. Expand the existing tools/research block into a small directory for tools, QYVORA AI, services, CyberPoints, and research. This fills the main discovery gap without duplicating bootcamp and learning content or adding a new permanent section. Do not show a popup, toast, or rotating ad: the current message policy and missing campaign source make those inappropriate.

## Verified and unverified scope

- The tool registry includes 14 named framework tools plus `QYVORA Common`, which is marked internal. Product readiness identifies Anansi as available and 13 as beta; beta is not represented as generally usable.
- QYVORA AI has a public Linux amd64 beta download at `/beta/qyvora-ai`.
- CyberPoints are learning and achievement points used by QYVORA features, with balances/credentials verified on QYVORA Chain. This is not presented as a publicly traded asset.
- Three service offers are in `servicesConfig.ts`: basic web application testing, standard web application testing, and employee cybersecurity bootcamp.
- QOSE and HPB have public programme pages. Registration state is authoritative in `bootcampData.ts`; any promotion must use that state.
- Good Sam and a standalone public QYVORA Chain offering could not be verified in the frontend source. Do not market either as a launched product.

