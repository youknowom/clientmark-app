# Clientmark — Design System (`DESIGN.md`)

> **Reference System:** Extracted directly from live DOM inspection of `https://myjobb.ai/` via Chrome DevTools on `2026-12-20`.
> **Transparency Note:** Every token on public pages (`/`, `/pricing`, `/features`, `/blog`, `/about`, `/changelog`, `/privacy`, `/terms-of-service`, `/login-app`, 404) is **measured directly from the live CSS cascade** (`get_css_styles` & loaded stylesheet inspection). The authenticated app (`app.myjobb.ai/*`) is behind Google OAuth and could not be inspected directly; Clientmark's authenticated workspace extends these exact measured tokens faithfully.
> **Brand Independence:** Layout, typography, color tokens, radii, elevation, spacing rhythm, and motion style follow the reference design system. All brand names, logo marks, copy, and editorial artwork are 100% original to **Clientmark**.

---

## 1. Design Philosophy & Visual Mood

**Editorial Warmth × Surgical SaaS Utility.**
Instead of cold dark-mode neon or sterile pure-white dashboards, the system pairs **warm ivory paper (`#FAF9F6`)**, **deep charcoal ink (`#26251F` / `#0D0D0D`)**, **high-contrast serif display headings (`EB Garamond`)**, **crisp geometric body type (`DM Sans`)**, **monospaced eyebrows (`Geist Mono`)**, **living emerald accents (`#0FA76E` / `#18E299`)**, and **warm brushed amber highlights (`#E3A94F`)**.

- **Density:** Airy editorial spacing on public/marketing pages (`py-20` to `py-28`); calm, structured, high-clarity card density inside workspace tools.
- **Whitespace:** Generous vertical breathing room; warm `#FAF9F6` canvas with pure `#FFFFFF` elevated cards and `#E7E3DA` warm hairline dividers.
- **Tone:** Human, direct, confident, calm — zero hype or buzzword clutter.
- **Motion Style:** Crisp exponential ease-out (`cubic-bezier(0.16, 1, 0.3, 1)`), subtle `translateY(-1px)` hover lifts, smooth rotating amber conic ring (`.mj-ab`) on the navbar pill CTA, gentle auto-cycling interactive mockups, and `0.15s–0.3s` micro-transitions. Always respects `prefers-reduced-motion`.

---

## 2. Typography (100% Free Google Fonts — Zero Paid Fonts)

All fonts used by the reference are **free, open-source Google Fonts** (no licensed substitutions required):

| Role | Font Family | Weights | OpenType / Features | Reference Measured Scale |
| --- | --- | --- | --- | --- |
| **Editorial Serif** (`--font-editorial`) | `EB Garamond` | `400–800` (normal + italic) | Optical elegance, italic emerald accent word | Hero H1 `clamp(2.2rem, 6.6vw, 4.7rem)` / `500` / `1.02` / `-0.01em`; Section H2 `clamp(1.75rem, 5.4vw, 3rem)` / `500` / `1.04` / `-0.01em`; Footer headline `48px` (`34px` mobile) |
| **Body & UI Sans** (`--font-sans`) | `DM Sans` | `400–700` | `font-feature-settings: "ss01", "cv11"` | Body `16px` / `400` / `1.625`; Nav `14px` / `500`; Hero P `16px` (`14px` mobile) / `26px`; Button `15–17px` / `500–600` |
| **Display Sans** (`--font-display`) | `Sora` | `400–700` | Clean geometric accents / numbers | Metrics & KPI numerals, logo wordmark |
| **Mono Eyebrow / Code** (`--font-mono`) | `Geist Mono` | `400–500` | Uppercase tracking `0.1em–0.14em` | Eyebrows `11px` / `500` / `0.14em`; Footer col titles `12px` / `0.1em`; Status tags & IDs |

*(Additional font vars declared on reference for optional editorial routes: `Instrument Serif`, `Fraunces`, `Figtree`, `Newsreader`, `Instrument Sans` — Google Fonts free.)*

---

## 3. Exact Color System & Tokens

### Core Surfaces & Ink
| Token | Value | Usage |
| --- | --- | --- |
| `--mj-bg` | `#FAF9F6` (`45 29% 97%`) | Global warm ivory page canvas |
| `--mj-fg` | `#272620` (`48 10% 14%`) | Primary body text |
| `--mj-ink` | `#0D0D0D` | High-contrast display headings |
| `--mj-warm-ink` | `#26251F` | Primary CTA fill, dark editorial labels |
| `--mj-card` | `#FFFFFF` | Elevated cards, floating pill nav, inputs |
| `--mj-muted` | `#F4F1EA` (`44 25% 94%`) | Soft warm recessed surfaces, pill tracks |
| `--mj-muted-fg` | `#67635B` (`40 6% 38%`) | Secondary labels, nav links, helper copy |
| `--mj-border` | `#E7E3DA` (`42 20% 88%`) | Hairline card/section borders |
| `--mj-input` | `#DFD9CD` (`42 18% 85%`) | Form input borders |
| `--mj-cream-deep` | `#F8F1DF` | Text inside `#26251F` and `#0E3B31` dark buttons/cards |

### Warm Parchment Layer (`--pw-*`)
- Ground: `#FBF6EC` · Card: `#FEFAF1` · Selected Card: `#FFFCF4` · Inset: `#FBF5E9`
- Line: `#EDE3D2` · Rule: `#E6DBC7` · Selected Line: `#DCC29B` · Ring: `#E6CFAB`
- Ink: `#2E2A22` · Body: `#635D4E` · Quiet: `#8C8371` · Faint: `#A79C86` · Label: `#AEA48E`
- Chip: `#F3E8D6` / `#8A6337` · Tick: `#E8EFE5` / `#5C7A5F`

### Brand, Semantic & Status Accents
- **Brand Emerald:** `#18E299` (bright action) · `#0FA76E` (deep accent, active ring, focus border, italic hero word) · `#D4FAE8` (soft badge background)
- **Dark Forest Luxury Card (`.pp-card.dk`):** `#0E3B31` with `#E3A94F33` amber radial top-right & `#3E6B4C73` sage radial bottom-left
- **Sage:** `#2F5C42` (focus ring & selection tint `#2F5C4238`) · `#3E6B4C`
- **Amber Gold:** `#E3A94F` (CTA bottom lip, `.mj-ab` animated navbar ring, discount pill)
- **Semantic:** Warn `#C37D0D` · Info `#3772CF` · Error/Destructive `#D45656`

---

## 4. Radii, Elevation, Blurs & Layout Grid

- **Container Max Widths:** Floating navbar pill `1248px` (`78rem`); content sections `1280px`; footer `1408px` (`88rem`); hero subtitle `672px` (`42rem`); dropdown mega card `864px`.
- **Border Radii:**
  - `--radius-xs`: `4px` · `--radius-sm`: `8px` · `--radius-md`: `12px` · `--radius-lg`: `16px`
  - `--radius-xl`: `24px` (reference overrides Tailwind `xl` to `1.5rem`!)
  - Pricing glass card: `26px`
  - Buttons / Pills / Navbar / Badges / Search inputs: `9999px`
- **Shadows:**
  - Nav Pill: `0 16px 48px -16px rgba(15,23,42,0.20), 0 6px 18px -6px rgba(15,23,42,0.10), 0 0 0 1px rgba(15,23,42,0.04)`
  - Hero Primary Ink CTA (`#26251F`): `inset 0 -2px 0 #E3A94F, 0 12px 28px -12px rgba(38,37,31,0.60)` → Hover `0 16px 30px -12px rgba(38,37,31,0.70)` + `translateY(-1px)`
  - Card: `0 2px 4px rgba(0,0,0,0.03)` · Elevated: `0 4px 16px rgba(0,0,0,0.08)`
  - Pricing Light Glass: `0 12px 32px rgba(80,68,40,0.14)` · Pricing Dark Forest: `0 30px 70px -30px rgba(14,59,49,0.75)`
  - Focus Ring: `0 0 0 2px rgba(24,226,153,0.30)` with border `#0FA76E`
  - Emerald Bright CTA (`#18E299`): `0 10px 24px -10px rgba(24,226,153,0.70)`
- **Blurs:** `8px`, `12px`, `24px` (pricing frosted glass), `40px`, `64px`
- **Breakpoints:** Mobile `< 768px` (hamburger pill expands vertically; stacked hero CTA), Tablet `768px–1023px`, Desktop `1024px–1439px`, Wide `1440px–1920px+`
- **Z-Index Scale:** Base `0` · Sticky content `10` · Floating nav pill `50` · Dropdowns `60` · Modals/Drawers `1050` · Toasts `1100`
