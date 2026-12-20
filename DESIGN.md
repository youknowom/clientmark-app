# Clientmark — Design Direction & Visual System

## The Concept (3 Lines)
**The Connected Agency Instrument:** A high-precision, dark workspace where CRM lead pipelines, active delivery project boards, and client-facing progress portals are engineered as one continuous, unbroken operational system. Eliminating tool sprawl and the constant client question of *"where are we?"* through real-time architectural continuity.

---

## 1. Typography & Optical Hierarchy
- **Display Headings**: `Plus Jakarta Sans` (wght 700/800, tight tracking `-0.035em`, leading `1.08`). Confident, commanding, modern engineering feel.
- **Body & Interface**: `Inter` (wght 400/500/600, tracking `0`, leading `1.65`). Maximum legibility and neutrality across complex data structures.
- **Data, Code & Telemetry**: `Source Code Pro` (wght 500/600). Precise monospace labels, monetary amounts, token hashes, and status receipts.

## 2. Color Ramp & Deliberate Accents
- **Background Root**: Obsidian Space `#08090D` (Luminance ~4%).
- **Elevated Surfaces**: Deep Slate Slate `#0E1118` & `#121620` with 1px hairline borders (`rgba(255, 255, 255, 0.07)`).
- **Primary Accent**: Precision Tangerine `#FF5734` (Hover `#FF6E4E`, Glow `rgba(255, 87, 52, 0.18)`). Used strictly for focal actions and progression states.
- **Semantic Accents**:
  - Emerald `#10B981`: Active systems, Won deals, live client portal sessions.
  - Sky `#0284C7`: In-flight qualification, active sprints, WhatsApp webhook logs.
  - Violet `#8B5CF6`: Technical proposal reviews and RBAC privileges.

## 3. Depth, Texture & Atmosphere
- **Hero Layer**: Lazy-loaded Three.js node graph representing the continuous pipeline-to-project continuum with pointer parallax.
- **Grid Architecture**: Fine 32px dot-matrix overlay masked with an elliptical gradient, grounding the UI chrome without visual noise.
- **Hairline Lighting**: Top rim lighting (`border-t border-white/10` and `inset 0 1px 0 rgba(255,255,255,0.08)`) simulating physical hardware chassis.
- **Interactive Spotlight**: Cursor-reactive radial gradient on feature cards (React Bits pattern) illuminating borders on hover.

## 4. Product Truth & Authenticity
- Every visual reflects real Clientmark capabilities:
  1. Multi-stage sales pipelines with drag/transfer history audits.
  2. One-click conversion from won deal to client delivery project.
  3. External tokenized client portal preview (`/project-preview/:token`) secured by OTP.
  4. Native WhatsApp Cloud API communication auditing.
  5. Decoupled custom roles and atomic RBAC permissions.
- **Zero fake testimonials, zero fabricated metrics, zero stock illustrations.**
