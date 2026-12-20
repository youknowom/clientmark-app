# Clientmark × myjobb.ai Design-System Sitemap (`SITEMAP.md`)

> Master checklist tracking every reference page crawled from `https://myjobb.ai/`, every Clientmark route aligned to the exact design system, and what remains for pixel-by-pixel visual QA.

---

## 1. Reference Site (`https://myjobb.ai/`) — Crawled Inventory

| Reference Route / State | Status | Access | Mapped Clientmark Route |
| --- | --- | --- | --- |
| `/` (Marketing Homepage) | ✅ Crawled | Public | `/` (`EditorialLanding.jsx`) |
| `/pricing` (Monthly/Quarterly toggle, `.pp-card` & `.pp-card.dk`) | ✅ Crawled | Public | `/pricing` (`EditorialPricing.jsx`) |
| `/features` (Module hub + feature cards) | ✅ Crawled | Public | `/features` (`EditorialFeatures.jsx`) |
| `/blog` (Search focus `#0fa76e`, category pills, cards) | ✅ Crawled | Public | Pattern documented; optional future route |
| `/about` | ✅ Crawled | Public | `/about` (`EditorialAbout`) |
| `/privacy` | ✅ Crawled | Public | `/privacy` (`EditorialPrivacy`) |
| `/terms-of-service` | ✅ Crawled | Public | `/terms` (`EditorialTerms`) |
| `/login-app` (50/50 split screen) | ✅ Crawled | Public | `/login`, `/register`, `/forgot-password`, `/accept-invitation` |
| `/nonexistent-check-404` (`Lost in transit.`) | ✅ Crawled | Public | `/pagenotfound` & authenticated `*` (`EditorialNotFound`) |
| Floating Pill Navbar + 864px Mega Dropdown + Mobile Expanded Card | ✅ Crawled | Public | `MarketingNavbar.jsx` |
| Single-open Emerald FAQ Accordion | ✅ Crawled | Public | `FaqAccordion.jsx` |
| Grain Footer (`footer.bf`, struck-through serif, 4-col sitemap) | ✅ Crawled | Public | `MarketingFooter.jsx` |
| `app.myjobb.ai/jobs`, `inbox-tracker`, checkout modal | 🔒 Auth-Gated | Login Required | Could not inspect directly — workspace extends exact measured tokens |

---

## 2. Clientmark Migration Status

### Public & Auth Pages (Built with Exact Shared Tokens)
- [x] `/` — `EditorialLanding.jsx` (original `hero-meadow.jpg` & `cta-meadow.jpg` paintings, floating pill nav, 4-tab showcase, animated WA preview, FAQ, grain footer)
- [x] `/pricing` — `EditorialPricing.jsx` (`.pp-card` light glass + `.pp-card.dk` dark forest emerald/gold card, INR plans matching `DEFAULT_PLANS`, Monthly/Annual toggle)
- [x] `/features` — `EditorialFeatures.jsx`
- [x] `/about` — `EditorialAbout`
- [x] `/privacy` & `/terms` — `EditorialPrivacy`, `EditorialTerms`
- [x] `/login`, `/register`, `/forgot-password`, `/accept-invitation` — reskinned via `login.css` (50/50 sunlit meadow left + white card on `#FAF9F6` right)
- [x] `/pagenotfound` & authenticated `*` fallback — `EditorialNotFound` (`"Lost in transit."`)

### Authenticated Workspace (Global Token Layer Applied)
- [x] `ThemeContext.js` — switched default mode to `'light'` with `#0E3B31` / `#0FA76E` / `#FAF9F6` / `#272620`
- [x] `editorial-workspace.css` — unified `#FAF9F6` canvas, `#FFFFFF` cards, `#E7E3DA` borders, `EB Garamond` headings, `DM Sans` UI, `Geist Mono` table headers, `#0FA76E` emerald focus rings, `#26251F`/`#E3A94F` amber-lip primary buttons, warm `NotificationsPanel` & `ChatbotWidget`
- [ ] Per-screen bespoke polish & side-by-side `375px / 768px / 1280px / 1920px` screenshot pass on `BillingPage.jsx`, `AdminDashboard.jsx`, `AllLead.jsx`, `LeadPipelineBoard.jsx`, `ProjectDetails.jsx`, `ProjectPreview.jsx`
- [ ] Extra roadmap features (per `product-analysis/FEATURE_ROADMAP.md` P0/P1 list — awaiting user priority confirmation)

### Legacy Preview Routes Preserved
- `/revamp-winter` — Winter '26 3D Christmas revamp page
- `/original-landing` — Light-mode landing page restored from `fbf2174`
- `/dark-landing` — Previous dark obsidian landing page
*(Switch `ACTIVE_LANDING` at top of `frontend/src/App.js` anytime.)*
