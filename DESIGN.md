# Terrarium Design System

**Tagline:** *Controlled ecosystems for testing agentic browser workflows*

---

## Visual Identity

### Logo Concept
A geometric terrarium (glass container) containing simplified UI elements (buttons, forms, cards) as "plants" inside. Clean linework, minimal color.

### Color Palette

**Primary (Infrastructure UI):**
- `#2D5016` — Forest Green (primary actions, headers)
- `#7FB069` — Sage Green (secondary elements, success states)
- `#FFFBDB` — Cream (backgrounds, light surfaces)
- `#E6DDC4` — Sand (borders, dividers)
- `#678D58` — Moss (tertiary, muted accents)

**Functional:**
- `#E63946` — Error Red
- `#F4A261` — Warning Amber
- `#2A9D8F` — Success Teal
- `#457B9D` — Info Blue

**Neutral Grays:**
- `#1A1A1A` — Text Primary
- `#4A4A4A` — Text Secondary
- `#9E9E9E` — Text Disabled
- `#F5F5F5` — Surface Light
- `#FFFFFF` — Surface White

### Typography

**Headings:** Inter (700 weight)
- H1: 32px / 40px line-height
- H2: 24px / 32px
- H3: 20px / 28px
- H4: 16px / 24px

**Body:** Inter (400 regular, 500 medium)
- Large: 16px / 24px
- Base: 14px / 20px
- Small: 12px / 16px

**Monospace:** Fira Code (code blocks, logs, JSON)
- Base: 14px / 20px
- Small: 12px / 18px

### Spacing Scale
Based on 4px grid:
```
xs:  4px   (0.25rem)
sm:  8px   (0.5rem)
md:  16px  (1rem)
lg:  24px  (1.5rem)
xl:  32px  (2rem)
2xl: 48px  (3rem)
3xl: 64px  (4rem)
```

### Border Radius
- `sm`: 4px (buttons, small cards)
- `md`: 8px (cards, modals)
- `lg`: 12px (large containers)
- `full`: 9999px (pills, avatars)

### Shadows
```css
--shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
--shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1);
--shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1);
--shadow-xl: 0 20px 25px -5px rgb(0 0 0 / 0.1);
```

---

## Component Library (Terrarium Infrastructure)

### Dashboard Layout
```
┌─────────────────────────────────────┐
│ Header: Terrarium Logo + Nav       │
├─────────┬───────────────────────────┤
│ Sidebar │ Main Content Area         │
│         │                           │
│ - Runs  │ ┌─────────────────────┐  │
│ - Twins │ │ Provider Card       │  │
│ - Logs  │ │ Status | Actions    │  │
│ - Bench │ └─────────────────────┘  │
│         │                           │
└─────────┴───────────────────────────┘
```

### Provider Card (Status Overview)
```
┌────────────────────────────────────┐
│ 🟢 GitHub Twin          [Actions ▼]│
│ ──────────────────────────────────  │
│ Status: Running                     │
│ Port: 3001                          │
│ Active Tests: 3 / 12                │
│ Success Rate: 94.2%                 │
│                                     │
│ [View Logs] [Stop] [Restart]       │
└────────────────────────────────────┘
```

### Test Scenario Card
```
┌────────────────────────────────────┐
│ Scenario: GitHub Signup Flow       │
│ ──────────────────────────────────  │
│ Steps: 7                            │
│ Avg Time: 12.3s                     │
│ Success: 18/20 (90%)                │
│                                     │
│ [Run] [Edit] [View Trace]          │
└────────────────────────────────────┘
```

### Log Viewer
Monospace, dark theme:
- Background: `#1E1E1E`
- Text: `#D4D4D4`
- Timestamps: `#858585`
- Success: `#4EC9B0`
- Error: `#F48771`
- Warning: `#DCDCAA`

### Metrics Chart
Line/bar charts for:
- Success rate over time
- Average completion time
- Token usage
- Error frequency

Use Chart.js or Recharts with Forest Green primary color.

---

## Replicated Provider UIs

**CRITICAL RULE:** When replicating real services (GitHub, Google, Stripe), use **their actual design systems**:

### GitHub Twin
- Use GitHub Primer design system
- Colors: GitHub's `#24292f`, `#0969da`, `#ffffff`
- Fonts: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica
- Components: Primer React or CSS
- Maintain visual similarity for agent familiarity

### Google Twin
- Use Material Design 3
- Colors: Google blue `#1a73e8`, white `#ffffff`
- Fonts: Google Sans, Roboto
- Components: Material UI or Tailwind CSS with Material palette

### Stripe Twin
- Use Stripe's design language
- Colors: Stripe purple `#635BFF`, white `#ffffff`
- Fonts: Camphor, system fallback
- Clean, minimal forms

**Why:** Agents trained on real UIs should encounter similar visual patterns. Design fidelity aids transfer learning.

---

## File Structure

```
terrarium/
├── README.md
├── DESIGN.md              # This file
├── package.json
├── docker-compose.yml
├── docs/
│   ├── architecture.md
│   ├── adding-providers.md
│   └── writing-scenarios.md
├── providers/
│   ├── github/
│   │   ├── frontend/      # React app (Primer)
│   │   ├── backend/       # Express API
│   │   ├── state/         # SQLite schema
│   │   ├── scenarios/     # Test scenarios (JSON)
│   │   └── Dockerfile
│   ├── google/
│   └── stripe/
├── orchestrator/
│   ├── src/
│   │   ├── runner.ts      # Test execution
│   │   ├── validator.ts   # Assertions
│   │   └── recorder.ts    # Action logging
│   └── Dockerfile
├── dashboard/             # Terrarium management UI
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── styles/
│   └── public/
└── shared/
    ├── types/             # TypeScript types
    └── utils/
```

---

## Tech Stack

**Frontend (Terrarium Dashboard):**
- React + TypeScript
- Vite
- TailwindCSS (with custom palette)
- Chart.js or Recharts

**Provider Frontends:**
- React + design system matching real provider
- Vite for fast dev

**Backend:**
- Node.js + Express
- TypeScript
- SQLite (per-provider state)
- Zod (validation)

**Orchestrator:**
- Node.js + TypeScript
- Playwright (browser automation)
- Winston (logging)

**Deployment:**
- Docker + Docker Compose (local)
- Kubernetes (production scale testing)

---

## Brand Voice

- **Precise** — clear metrics, no ambiguity
- **Grounded** — practical, not theoretical
- **Botanical** — growth metaphors (cultivate, seedling, bloom)
- **Transparent** — observable, debuggable, reproducible

---

## Icon Set

Use **Lucide Icons** (clean, minimal):
- Provider status: Circle (filled/outline)
- Actions: Play, Pause, RefreshCw, Trash2
- Navigation: Home, Database, Activity, Settings
- Metrics: TrendingUp, TrendingDown, BarChart3

---

## Accessibility

- WCAG 2.1 AA minimum
- Keyboard navigation for all actions
- ARIA labels on interactive elements
- Color contrast ratios ≥4.5:1 for text

---

*Version: 1.0 — 2026-02-10*
