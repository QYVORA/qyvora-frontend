# QOSE Lab Badge Image Prompts

**Repository location:** `external/QOSE-LAB-BADGE-IMAGE-PROMPTS.md`  
**Purpose:** Generation briefs for the eight QOSE labs currently marked `new` in the QOSE lab-module matrix.

## Before generating anything

The repository already contains PNG artwork and badge-registry entries for all 13 QOSE labs. The eight `new` entries are not missing image files:

| Lab | Asset | Current matrix status |
|---|---|---|
| Broken Access Control | `src/assets/badges/web-access-control.png` | New |
| API Security | `src/assets/badges/api-security.png` | New |
| Security Automation | `src/assets/badges/automation.png` | New |
| Engagement Methodology | `src/assets/badges/methodology.png` | New |
| Network Security | `src/assets/badges/network-security.png` | New |
| Wireless Security | `src/assets/badges/wlan-security.png` | New |
| AD Enumeration | `src/assets/badges/ad-enum.png` | New |
| Enterprise Attack Paths | `src/assets/badges/attack-paths.png` | New |

The existing files are already imported by `src/shared/learning/labBadges.ts`. The prompts below are for a deliberate visual refresh or replacement after review, not a reason to overwrite approved assets automatically. Keep the current files until replacement artwork has been reviewed and accepted.

## Shared visual specification

Use this specification for every prompt below. Each lab gets its own subject and accent palette, but the collection must read as one family.

### Canvas and delivery

- Create one isolated emblem on a **fully transparent background**.
- Square 1:1 composition, preferably 1024 × 1024 pixels or larger.
- Export as a transparent PNG with a real alpha channel. Do not simulate transparency with a checkerboard or solid colour.
- Keep the full emblem inside the canvas with generous, even breathing room. Do not crop tips, corners, antennae, chains, cables, or other protruding details.
- Centre the visual mass. The emblem must remain legible when reduced to approximately 80–120 pixels inside a learning card.
- No words, letters, numbers, captions, labels, watermarks, logos, signatures, UI panels, or decorative background scenes.
- Do not add a circular badge plate, card frame, medal ribbon, or enclosing border unless the subject itself requires that shape.

### Art direction

Create a premium, polished, three-dimensional illustrated cybersecurity collectible icon. Use the existing QYVORA lab artwork as the visual reference: a single strong central metaphor, sculpted forms, deliberate bevels, controlled highlights, layered depth, clean material definition, and a recognisable silhouette.

The art should feel like a high-quality game inventory emblem, not a stock icon, flat vector symbol, generic clip-art illustration, photorealistic product render, or an entire scene. Use a restrained combination of metal, enamel, glass, ceramic, or technical materials where they support the subject. Keep details large enough to survive small-size display.

Use a distinct accent palette for each lab. Colour variation is intentional: the set should be colourful, but not every badge should be green or use the same colour recipe. Keep dark structural tones balanced with bright subject highlights so the art does not disappear against QYVORA's black interface.

### Composition and quality

- One primary object or tightly integrated emblem. Secondary details must explain the primary subject, not compete with it.
- Strong outer silhouette and clear separation between overlapping forms.
- Clear focal point, readable depth, balanced visual weight, and crisp edges.
- Use controlled rim lighting and specular highlights. Avoid excessive bloom, neon haze, lens flare, or soft glow.
- Keep small details sparse. No tiny unreadable text or pseudo-code.
- The emblem should look complete and intentional from the front, with a slight three-quarter perspective only when it improves depth.
- Maintain visual quality and detail density comparable to the existing live badges for Privilege Escalation, Password Cracking, SQL Injection, OSINT Recon, and Kill Chain.

### Negative prompt

No background, no gradient background, no floor, no environment, no room, no landscape, no scenery, no checkerboard, no white or black backdrop, no text, no typography, no numbers, no watermark, no signature, no brand logo, no UI screenshot, no dashboard, no mockup, no card frame, no circular medal, no ribbon, no duplicated objects, no collage, no multiple unrelated symbols, no cropped subject, no thin fragile lines, no flat monochrome glyph, no low-poly placeholder, no childish cartoon, no photorealistic scene, no excessive neon, no blur, no noise, no compression artefacts.

---

## 1. Broken Access Control

**Asset target:** `web-access-control.png`  
**Concept:** A protected system boundary whose access rules have been bypassed.

**Generation prompt**

Create a premium 3D cybersecurity lab emblem representing **Broken Access Control**. The central subject is a pair of heavy, architectural security doors or access gates, one correctly secured and one visibly left open. A single precise access key or credential token crosses the boundary between them, revealing that the system has accepted access where it should have denied it. Include a small, integrated lock mechanism and a subtle split between permitted and forbidden sides. The metaphor must communicate authorization failure and unauthorized object access, not generic physical burglary.

Build the doors from deep emerald enamel and dark brushed metal, with controlled mint-green edge highlights and a small contrasting red warning detail at the point where the boundary fails. Use a strong, symmetrical, shield-like silhouette with enough dimensional depth to read as a collectible emblem. Keep the key and lock large and unmistakable. The open door must be the focal point. The final object should feel engineered, secure, and slightly imposing.

Apply the shared visual specification and negative prompt. Transparent background, square canvas, no text, no extra scene.

## 2. API Security

**Asset target:** `api-security.png`  
**Concept:** A protected interface connecting services, with a request path being inspected and validated.

**Generation prompt**

Create a premium 3D cybersecurity lab emblem representing **API Security**. The main object is a robust gateway or API connector: a sculpted, arch-shaped technical gateway with two large interlocking endpoint connectors passing through it. One connector is protected and clean; the other shows a controlled inspection point with a small validation node or shield integrated into the structure. Add a few large, simple data-flow elements such as connected nodes or a short illuminated cable to communicate service-to-service communication. The composition should suggest authentication, authorization, request validation, and secure API boundaries.

Use a rich cobalt and deep navy material palette with cyan and cool-blue highlights. Add one small amber signal light to draw attention to the validation point. Use layered metallic and translucent glass materials, crisp bevels, and a compact silhouette. Do not use literal JSON text, code snippets, brackets, or tiny interface elements. It must read as one cohesive gateway emblem rather than a collection of unrelated network icons.

Apply the shared visual specification and negative prompt. Transparent background, square canvas, no text, no extra scene.

## 3. Security Automation

**Asset target:** `automation.png`  
**Concept:** Repeatable security operations orchestrated by an automated toolchain.

**Generation prompt**

Create a premium 3D cybersecurity lab emblem representing **Security Automation**. The central subject is a compact mechanical automation core built from three interlocking precision gears around a single terminal-inspired command module. The central module may use a simple abstract prompt-chevron shape, but must not contain letters or readable command text. A clean circular cable or routing path should connect the gears, suggesting repeatable workflows and orchestration. Add one or two small connected nodes to imply that tasks are triggered and coordinated automatically.

Use a warm amber, brass, and burnt-orange palette, balanced by a teal or turquoise central module. Materials should feel like machined metal and enamel with strong bevels, realistic contact shadows within the object, and controlled highlights. The central command module must remain the focal point. Avoid making the badge look like a generic factory machine or a pile of gears. Keep the overall silhouette compact, balanced, and recognisable at small sizes.

Apply the shared visual specification and negative prompt. Transparent background, square canvas, no text, no extra scene.

## 4. Engagement Methodology

**Asset target:** `methodology.png`  
**Concept:** A disciplined assessment process guided by scope, navigation, and evidence.

**Generation prompt**

Create a premium 3D cybersecurity lab emblem representing **Engagement Methodology**. The central subject is a substantial navigator's compass mounted on a folded technical field map. The compass should have a precise, sculpted star or directional needle and a clearly visible central pivot. The map should contain only a few abstract route lines, boundary markers, and connected points, with no words, letters, numbers, or map labels. A small sealed document or evidence marker may be integrated into one corner to represent scope and professional documentation.

Use deep forest-green enamel, antique gold, and muted graphite materials. The compass is the focal point, with a crisp gold directional needle and restrained green edge lighting. The map should form a strong shield-like base without becoming a flat background plate. The overall impression is deliberate, disciplined, and professional, not fantasy treasure hunting. Keep the silhouette bold and avoid excessive cartographic detail.

Apply the shared visual specification and negative prompt. Transparent background, square canvas, no text, no extra scene.

## 5. Network Security

**Asset target:** `network-security.png`  
**Concept:** Protecting network links, traffic, and infrastructure boundaries.

**Generation prompt**

Create a premium 3D cybersecurity lab emblem representing **Network Security**. The central subject is a thick, braided network cable passing through a reinforced, three-part security clamp or protective gateway. At the centre, show a clearly visible inspection or protection point, such as a small shield-shaped lock embedded in the clamp. A few large cable strands and one or two connector details should make the network theme obvious. The visual metaphor should communicate secure network infrastructure, traffic control, and protection of connected systems.

Use a rich sapphire-blue and steel palette with cool cyan highlights and a small warm amber status light. The cable should have convincing braided texture, while the clamp should use strong, sculpted metal forms. Keep the cable path controlled and integrated into the emblem; do not let it become a loose tangle. Use a wide but balanced silhouette with enough negative space around the central protection point.

Apply the shared visual specification and negative prompt. Transparent background, square canvas, no text, no extra scene.

## 6. Wireless Security

**Asset target:** `wlan-security.png`  
**Concept:** Wireless radio communication protected by authentication and encryption.

**Generation prompt**

Create a premium 3D cybersecurity lab emblem representing **Wireless Security**. The central subject is a compact, rugged wireless access point or antenna assembly emitting three clear radio-wave arcs. At the centre of the signal field, integrate a strong metallic keyhole or secured connection symbol to communicate authenticated wireless access. Add a small device silhouette as a secondary element only if it remains visually integrated with the antenna and does not create a scene. The emblem should communicate wireless networks, signal coverage, and protection against unauthorized access.

Use a warm bronze and dark graphite body with luminous cyan and amber radio-wave accents. The antenna and wave shapes must be thick enough to remain clear at small display sizes. Give the central lock or key symbol the strongest contrast. Use polished metal, enamel, and subtle translucent signal elements. Avoid a generic Wi-Fi glyph floating by itself; this must feel like a crafted, dimensional lab badge.

Apply the shared visual specification and negative prompt. Transparent background, square canvas, no text, no extra scene.

## 7. Active Directory Enumeration

**Asset target:** `ad-enum.png`  
**Concept:** Discovering and mapping identities, computers, groups, and relationships inside a Windows domain.

**Generation prompt**

Create a premium 3D cybersecurity lab emblem representing **Active Directory Enumeration**. The central subject is a secure domain-controller core or server node, surrounded by a small number of clearly connected identity and workstation nodes. Use a strong central hexagonal server emblem with three or four large relationship paths leading to simplified person, workstation, and directory-node symbols. One magnifying-glass or inspection element should overlap the central structure to communicate enumeration and discovery. Keep all secondary symbols physically integrated into one coherent network emblem.

Use a deep navy and steel-blue palette with bright cyan connection paths and a small amber highlight for a discovered relationship. The central server or domain core must dominate. The surrounding nodes should be large, clean, and limited in number. Use dimensional metal and glass materials, clear bevels, and a crisp silhouette. Avoid tiny diagrams, complex graph layouts, readable directory text, or a flat network chart.

Apply the shared visual specification and negative prompt. Transparent background, square canvas, no text, no extra scene.

## 8. Enterprise Attack Paths

**Asset target:** `attack-paths.png`  
**Concept:** A route through connected enterprise systems toward a protected objective.

**Generation prompt**

Create a premium 3D cybersecurity lab emblem representing **Enterprise Attack Paths**. The central subject is a fortified enterprise gateway or castle-like server structure with a clearly branching route passing through it. Show one primary route splitting into two paths and converging on a single highlighted objective node beyond the boundary. Integrate a few heavy chain links or access-control barriers across the route to communicate trust boundaries and lateral movement. The path must be visually obvious without using arrows with text labels or a full map scene.

Use a deep crimson and dark iron palette with controlled orange-gold highlights along the active route. Include a small amount of cool steel for the barriers so the route remains the focal point. Build the gateway with sculpted architectural depth and strong bevels. The branching path should look like a physical illuminated channel or raised metal track, not a flat diagram. Keep the silhouette bold, compact, and balanced.

Apply the shared visual specification and negative prompt. Transparent background, square canvas, no text, no extra scene.

---

## Acceptance checklist

Before accepting a generated badge:

- [ ] The background is genuinely transparent (alpha channel), not a checkerboard or solid fill.
- [ ] The image is square and the full subject has safe margins.
- [ ] The image contains one clear subject and no text or watermark.
- [ ] The concept is recognisable at 80–120 px.
- [ ] The silhouette, depth, bevels, highlights, and detail density fit the existing QYVORA badge family.
- [ ] The palette is distinct but remains compatible with the other lab badges.
- [ ] No unrelated icons, scenery, interface mockups, or decorative frame were added.
- [ ] The final file is exported as PNG and visually checked on a pure-black background.
- [ ] The existing badge registry still points to the intended canonical lab ID.
- [ ] The replacement is not merged until the visual review is approved.

## Implementation references

- Badge registry: `src/shared/learning/labBadges.ts`
- Lab definitions: `src/features/student/constants/labs.ts`
- QOSE module mapping: `src/features/student/data/labs/lab-module-matrix.ts`
- Unified lab catalogue: `src/features/student/data/labs/unified.ts`
- Public discovery page: `src/features/marketing/pages/public/LearnPage.tsx`

**Important data rule:** Keep lab identity in the existing canonical lab IDs. Do not create a second badge registry, rename IDs to match generated filenames, or duplicate the same lab as a new catalogue item.
