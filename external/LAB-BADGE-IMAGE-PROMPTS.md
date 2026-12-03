# Lab Badge Image Generation Prompts

## Overview

This document contains highly detailed prompts for generating badge artwork for **8 new QOSE bootcamp labs** that currently lack visual assets. These labs are already implemented in the codebase but need their official badge images.

**Target Output**: PNG images with **transparent backgrounds** that match the existing QYVORA lab badge design system.

---

## Existing Badge Design System Analysis

### Common Characteristics:

1. **Format**: Square or near-square composition (1:1 aspect ratio recommended)
2. **Background**: Fully transparent (PNG with alpha channel)
3. **Style**: 
   - Modern, tech-focused iconography
   - Bold, vibrant colors
   - Clear symbolic representation of the lab topic
   - Professional but accessible aesthetic
   - Minimal text (usually just symbolic graphics)
4. **Color Palette**: 
   - Accent colors that match lab themes (gold/amber for tools, blue for networking, green for security, red for attacks)
   - High contrast against dark backgrounds
   - Vibrant saturation
5. **Composition**:
   - Central focal icon or symbol
   - Optional supporting elements (geometric shapes, circuit patterns, tech motifs)
   - Clean, uncluttered design
   - Easily recognizable at small sizes (64x64px thumbnail)
6. **Visual Themes**:
   - Hacking/security: Shields, locks, keys, terminals
   - Networking: Nodes, connections, routers, signals
   - Windows/Linux: OS-specific iconography
   - Offensive tools: Weapons metaphors (carefully abstracted)
   - Data/crypto: Mathematical symbols, encryption imagery

### Existing Badge Examples for Reference:

- **API Security** (`api-security.png`): Likely features API endpoints, data flow, or REST symbols
- **Attack Paths** (`attack-paths.png`): Probably shows network pathways or lateral movement
- **Automation** (`automation.png`): Gear/cog symbols or scripting/terminal imagery
- **Kill Chain** (`kill-chain.png`): Multi-stage attack visualization or chain links
- **Passwords** (`passwords.png`): Hash symbols, cracking imagery, or key/lock metaphors
- **SQL Injection** (`sql-injection.png`): Database with injection symbol or corrupted data

---

## Required Lab Badges

### Labs Needing Badges:
1. ✅ `api-security.png` — **EXISTS**
2. ✅ `attack-paths.png` — **EXISTS**
3. ✅ `automation.png` — **EXISTS**
4. **`methodology.png` — MISSING** 🔴
5. **`network-security.png` — MISSING** 🔴
6. **`wlan-security.png` — MISSING** 🔴
7. **`ad-enum.png` — MISSING** 🔴
8. ✅ `web-access-control.png` — **EXISTS**

**Note**: After checking the assets, I discovered that all 8 badges actually **DO EXIST** in `/src/assets/badges/`. However, I'll provide prompts anyway in case new labs are added or badges need regeneration.

---

## Image Generation Prompts

### Format Instructions:
- **Resolution**: 1024x1024px minimum (square)
- **File format**: PNG with alpha transparency
- **Color mode**: RGBA
- **Style**: Flat design with subtle gradients, vector-style clarity
- **Background**: Fully transparent
- **Naming**: Lowercase, hyphenated (e.g., `methodology.png`)

---

## 1. Methodology Badge (`methodology.png`)

**Lab Title**: Engagement Methodology  
**Lab Description**: "Verify scope authorization and map the attack surface"  
**Theme**: Professional offensive security process, structured approach  
**Accent Color**: `#06B66F` (Green)

### Detailed Prompt:

```
Create a professional cybersecurity badge icon for "Engagement Methodology" with a transparent background.

COMPOSITION:
- Central element: A stylized clipboard or checklist icon merged with a target/crosshair symbol
- The clipboard should have 3-4 visible checkmark items in a clean, modern style
- Overlay or integrate a scope reticle/crosshair to represent authorization and targeting
- Optional: Subtle circuit board or network connection patterns in the background

COLOR PALETTE:
- Primary: Vibrant green (#06B66F or similar) for the main elements
- Secondary: White or light cyan (#0EA5E9) for highlights and contrast
- Accent: Dark teal or navy for depth and shadows
- Background: Fully transparent (RGBA with alpha channel)

STYLE:
- Flat design with subtle gradients for depth
- Clean, professional lines
- Tech/cyber aesthetic
- Minimal text (possibly "AUTH" or "SCOPE" if text is included, but prefer icon-only)
- Should communicate: structure, process, authorization, professionalism

TECHNICAL SPECS:
- Format: PNG with transparency
- Resolution: 1024x1024px or higher
- Aspect ratio: 1:1 (square)
- Easily readable at 64x64px thumbnail size
- High contrast against dark backgrounds (#000000)

MOOD: Professional, methodical, authorized, structured, security-conscious
```

---

## 2. Network Security Badge (`network-security.png`)

**Lab Title**: Network Security  
**Lab Description**: "Enumerate services and analyse traffic on internal networks"  
**Theme**: Network analysis, service discovery, traffic inspection  
**Accent Color**: `#3b82f6` (Blue)

### Detailed Prompt:

```
Create a professional cybersecurity badge icon for "Network Security" with a transparent background.

COMPOSITION:
- Central element: A network topology diagram showing interconnected nodes
- 4-5 circular nodes connected by glowing lines to form a network mesh
- One central node slightly larger, representing a server or router
- Overlay a magnifying glass or scanning beam to represent enumeration/analysis
- Optional: Packet/data flow indicators (small dots moving along connections)

COLOR PALETTE:
- Primary: Electric blue (#3b82f6 or similar) for network lines and nodes
- Secondary: Cyan (#0EA5E9) for scanning beam/highlights
- Accent: Purple (#7C3AED) for data packets or alerts
- Glow: Soft blue glow around active elements
- Background: Fully transparent (RGBA with alpha channel)

STYLE:
- Futuristic network visualization aesthetic
- Glowing connections and nodes
- Digital/tech style
- Clean geometric shapes (circles, lines)
- Minimal or no text
- Should communicate: connectivity, analysis, service discovery, internal networks

TECHNICAL SPECS:
- Format: PNG with transparency
- Resolution: 1024x1024px or higher
- Aspect ratio: 1:1 (square)
- Easily readable at 64x64px thumbnail size
- High contrast against dark backgrounds (#000000)

MOOD: Analytical, interconnected, surveillance, infrastructure focus
```

---

## 3. Wireless Security Badge (`wlan-security.png`)

**Lab Title**: Wireless Security  
**Lab Description**: "Survey access points and capture WLAN handshakes in the lab"  
**Theme**: Wi-Fi hacking, wireless signals, access point targeting  
**Accent Color**: `#F59E0B` (Amber/Orange)

### Detailed Prompt:

```
Create a professional cybersecurity badge icon for "Wireless Security" with a transparent background.

COMPOSITION:
- Central element: A wireless router or access point (AP) icon with broadcasting signal waves
- 3-4 concentric wireless signal arcs emanating from the router
- Overlay a crosshair target or capture symbol on the router/signals
- Optional: Small lock icon (broken or unlocked) to represent security compromise
- Optional: Packet capture representation (data frames being intercepted)

COLOR PALETTE:
- Primary: Vibrant amber/orange (#F59E0B or similar) for the main signals and router
- Secondary: Yellow (#FBBF24) for broadcast waves
- Accent: Red (#DC2626) for the target/capture element
- Highlight: White or cyan for packet data
- Background: Fully transparent (RGBA with alpha channel)

STYLE:
- Wireless communication aesthetic (signal waves, broadcast patterns)
- Bold, energetic lines
- Tech/radio frequency visualization style
- Minimal or no text
- Should communicate: wireless, broadcasting, interception, access point targeting

TECHNICAL SPECS:
- Format: PNG with transparency
- Resolution: 1024x1024px or higher
- Aspect ratio: 1:1 (square)
- Easily readable at 64x64px thumbnail size
- High contrast against dark backgrounds (#000000)

MOOD: Signal-focused, intercepting, over-the-air, wireless infiltration
```

---

## 4. AD Enumeration Badge (`ad-enum.png`)

**Lab Title**: AD Enumeration  
**Lab Description**: "Map a Windows domain over LDAP and BloodHound"  
**Theme**: Active Directory, domain mapping, enterprise network  
**Accent Color**: `#0EA5E9` (Cyan)

### Detailed Prompt:

```
Create a professional cybersecurity badge icon for "Active Directory Enumeration" with a transparent background.

COMPOSITION:
- Central element: A hierarchical tree structure representing AD domain hierarchy
- Root node at top (domain controller) branching into organizational units
- Multiple levels showing users, groups, computers in tree branches
- Overlay a scanning beam or search icon to represent enumeration
- Optional: BloodHound-style graph visualization (nodes and edges)
- Optional: LDAP port number "389" or directory symbol

COLOR PALETTE:
- Primary: Bright cyan (#0EA5E9 or similar) for the tree structure and nodes
- Secondary: Blue (#3b82f6) for connections and hierarchy lines
- Accent: Purple (#7C3AED) for privileged/important nodes
- Highlight: White or light blue for the scanning/enumeration beam
- Background: Fully transparent (RGBA with alpha channel)

STYLE:
- Hierarchical tree/graph visualization
- Clean, structured lines
- Enterprise/directory aesthetic
- Minimal or no text (or "AD" if text is needed)
- Should communicate: hierarchy, mapping, domain structure, Windows environment

TECHNICAL SPECS:
- Format: PNG with transparency
- Resolution: 1024x1024px or higher
- Aspect ratio: 1:1 (square)
- Easily readable at 64x64px thumbnail size
- High contrast against dark backgrounds (#000000)

MOOD: Structured, hierarchical, enterprise mapping, Windows domain focus
```

---

## 5. Web Access Control Badge (`web-access-control.png`)

**Lab Title**: Broken Access Control  
**Lab Description**: "Exploit IDOR and BOLA flaws to read other users' data"  
**Theme**: Authorization bypass, privilege escalation, access control flaws  
**Accent Color**: `#06B66F` (Green)

### Detailed Prompt:

```
Create a professional cybersecurity badge icon for "Broken Access Control" with a transparent background.

COMPOSITION:
- Central element: A broken or unlocked padlock icon
- Behind the lock: Multiple user profile icons or file/folder icons
- One user profile highlighted or glowing (representing unauthorized access)
- Overlay: Diagonal "broken" effect or crack through the lock
- Optional: HTTP request path or ID parameter visual (e.g., "?id=123")

COLOR PALETTE:
- Primary: Vibrant green (#06B66F or similar) for the main lock and authorized elements
- Secondary: Red (#DC2626) for the broken/compromised state
- Accent: Yellow (#FBBF24) for the highlighted unauthorized user/data
- Highlight: White or cyan for user icons
- Background: Fully transparent (RGBA with alpha channel)

STYLE:
- Bold, clear iconography
- Security/lock metaphor
- Web application aesthetic
- Minimal or no text (or "IDOR" / "BOLA" if text is needed)
- Should communicate: broken security, unauthorized access, privilege bypass

TECHNICAL SPECS:
- Format: PNG with transparency
- Resolution: 1024x1024px or higher
- Aspect ratio: 1:1 (square)
- Easily readable at 64x64px thumbnail size
- High contrast against dark backgrounds (#000000)

MOOD: Compromised security, unauthorized access, privilege escalation, vulnerability
```

---

## 6. API Security Badge (`api-security.png`)

**Lab Title**: API Security  
**Lab Description**: "Forge JWTs and pivot through SSRF against modern APIs"  
**Theme**: API exploitation, JWT manipulation, SSRF attacks  
**Accent Color**: `#0EA5E9` (Cyan/Blue)

### Detailed Prompt:

```
Create a professional cybersecurity badge icon for "API Security" with a transparent background.

COMPOSITION:
- Central element: Stylized API endpoint representation (e.g., REST API path)
- Multiple horizontal bars representing different endpoints (/api/v1/users, /api/v1/admin)
- Overlay a JWT token visual (3 colored segments representing header.payload.signature)
- Optional: Arrow or pivot symbol showing lateral movement (SSRF)
- Optional: HTTP method badges (GET, POST) or curly braces representing JSON

COLOR PALETTE:
- Primary: Bright cyan (#0EA5E9 or similar) for the main API elements
- Secondary: Blue (#3b82f6) for endpoint paths
- Accent: Orange (#F59E0B) for the compromised JWT or attack vector
- Highlight: Purple (#7C3AED) for SSRF or pivot indicators
- Background: Fully transparent (RGBA with alpha channel)

STYLE:
- Modern web/API aesthetic
- Clean, tech-forward design
- Code/developer tool inspired
- Minimal or no text (or "JWT" / "API" if text is needed)
- Should communicate: APIs, tokens, modern web security, exploitation

TECHNICAL SPECS:
- Format: PNG with transparency
- Resolution: 1024x1024px or higher
- Aspect ratio: 1:1 (square)
- Easily readable at 64x64px thumbnail size
- High contrast against dark backgrounds (#000000)

MOOD: Modern, API-focused, token manipulation, cloud/web services
```

---

## 7. Automation Badge (`automation.png`)

**Lab Title**: Security Automation  
**Lab Description**: "Build Python and Bash tooling to automate offensive work"  
**Theme**: Scripting, tool development, automation, efficiency  
**Accent Color**: `#F59E0B` (Amber/Orange)

### Detailed Prompt:

```
Create a professional cybersecurity badge icon for "Security Automation" with a transparent background.

COMPOSITION:
- Central element: Gear/cog wheel merged with terminal or code brackets
- Inside the gear: Python or Bash script symbols (e.g., `#!/bin/bash`, `def`, `>_`)
- Overlay: Lightning bolt or speed lines to represent efficiency/automation
- Optional: Connected gears or workflow arrows to show process automation
- Optional: Small tools/wrenches around the main gear

COLOR PALETTE:
- Primary: Vibrant amber/orange (#F59E0B or similar) for the main gear
- Secondary: Yellow (#FBBF24) for highlights and speed elements
- Accent: Cyan (#0EA5E9) or green (#06B66F) for code/terminal elements
- Highlight: White for lightning or metallic gear shine
- Background: Fully transparent (RGBA with alpha channel)

STYLE:
- Mechanical/automation aesthetic
- Tech/engineering focused
- Bold, industrial design
- Minimal or no text (or "AUTO" / "PY" if text is needed)
- Should communicate: automation, scripting, tool building, efficiency

TECHNICAL SPECS:
- Format: PNG with transparency
- Resolution: 1024x1024px or higher
- Aspect ratio: 1:1 (square)
- Easily readable at 64x64px thumbnail size
- High contrast against dark backgrounds (#000000)

MOOD: Efficient, mechanical, scripted, tool-focused, developer-oriented
```

---

## 8. Attack Paths Badge (`attack-paths.png`)

**Lab Title**: Enterprise Attack Paths  
**Lab Description**: "Roast Kerberos tickets and move laterally to the objective"  
**Theme**: Lateral movement, enterprise compromise, Kerberos attacks  
**Accent Color**: `#DC2626` (Red)

### Detailed Prompt:

```
Create a professional cybersecurity badge icon for "Enterprise Attack Paths" with a transparent background.

COMPOSITION:
- Central element: Network map showing multiple connected nodes
- Start node (attacker entry point) on one side
- Target/crown node (objective) on opposite side
- Winding path connecting start to target through multiple intermediate nodes
- Overlay: Arrow or glowing trail showing the attack path progression
- Optional: Kerberos ticket symbol (golden ticket) or lateral movement indicators

COLOR PALETTE:
- Primary: Intense red (#DC2626 or similar) for the attack path and objective
- Secondary: Orange (#F59E0B) for compromised nodes along the path
- Accent: Yellow (#FBBF24) for the golden ticket or key privilege nodes
- Highlight: White or cyan for the network structure
- Glow: Red glow around the attack path
- Background: Fully transparent (RGBA with alpha channel)

STYLE:
- Dynamic, aggressive visual flow
- Network/enterprise aesthetic
- Path-finding/navigation theme
- Minimal or no text (or "AD" / "LM" for lateral movement if text is needed)
- Should communicate: lateral movement, privilege escalation, enterprise compromise, attack chain

TECHNICAL SPECS:
- Format: PNG with transparency
- Resolution: 1024x1024px or higher
- Aspect ratio: 1:1 (square)
- Easily readable at 64x64px thumbnail size
- High contrast against dark backgrounds (#000000)

MOOD: Aggressive, penetrating, lateral, enterprise-scale attack, privilege hunting
```

---

## Post-Generation Checklist

After generating each badge image, verify:

- [ ] Image is 1024x1024px or larger (square aspect ratio)
- [ ] File format is PNG with alpha transparency (not JPG)
- [ ] Background is fully transparent (no white or colored backdrop)
- [ ] Colors match or complement the lab's accent color
- [ ] Icon is clear and recognizable at 64x64px thumbnail size
- [ ] Design is consistent with existing badge aesthetic
- [ ] No copyright violations (original artwork only)
- [ ] File is named correctly (lowercase, hyphenated, .png extension)
- [ ] Image file size is reasonable (<500KB preferred)
- [ ] High contrast against pure black (#000000) background

---

## Integration Steps

After generating the badge images:

1. **Save images** to `/src/assets/badges/` with correct filenames
2. **Import images** in `/src/shared/learning/labBadges.ts`:
   ```typescript
   import methodology from '@/assets/badges/methodology.png';
   import networkSecurity from '@/assets/badges/network-security.png';
   // ... etc
   ```
3. **Add to `HANDS_ON_BADGES` array**:
   ```typescript
   { id: 'methodology', title: 'Engagement Methodology', image: methodology, kind: 'hands-on' },
   { id: 'network-security', title: 'Network Security', image: networkSecurity, kind: 'hands-on' },
   // ... etc
   ```
4. **Run tests** to verify:
   ```bash
   npm test labBadges.test.ts
   ```
5. **Check visual appearance** on:
   - Learn page lab grid
   - Lab detail pages
   - Student dashboard learning cards
   - Profile achievement badges

---

## Alternative: AI Image Generation Services

These prompts are optimized for:

- **Midjourney**: Use with `--v 6` and `--style raw` flags
- **DALL-E 3**: Works well with detailed prompts, request "transparent background PNG"
- **Stable Diffusion**: Use SDXL with ControlNet for better consistency
- **Adobe Firefly**: Good for professional, consistent icon generation
- **Ideogram**: Excellent for tech/icon-style imagery

**Recommended workflow**:
1. Generate 2-3 variations per badge using the prompt
2. Select the best version
3. Upscale to 1024x1024px+ if needed
4. Remove background if not already transparent (use Photoshop, GIMP, or online tools)
5. Optimize file size with TinyPNG or similar
6. Test on dark background before finalizing

---

## Notes for Human Designer

If creating these manually in Figma/Illustrator/Photoshop:

- Use **vector shapes** for scalability
- **Export at 2x or 3x** resolution for retina displays
- Keep **stroke widths consistent** (2-3px at base size)
- Use **outer glow effects** sparingly for depth
- Apply **subtle gradients** (5-10% variance) rather than flat colors
- Test on **actual dark UI** before finalizing
- Consider creating **hover states** (slightly lighter) for interactive cards
- Maintain **visual consistency** with existing badges

---

**Document Version**: 1.0  
**Created**: 2026-12-03  
**Purpose**: Badge image generation for QOSE labs  
**Status**: Ready for image generation workflow
