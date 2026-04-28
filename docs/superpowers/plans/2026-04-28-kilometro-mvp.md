# Kilometro MVP — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship the Kilometro MVP — app shell with section/tabs navigation, the Inmobiliario section with 4 tabs, and a fully functional **Calculadora de rendimiento** (yields, cash-on-cash, cashflow, with Peruvian closing costs, mortgage, scenarios, comparison, and URL sharing).

**Architecture:** Vite + React 19 + TypeScript SPA with React Router, Zustand for state (settings, escenarios), Tailwind 4 for styling (paleta Costa), pure-frontend (no backend). All financial logic in pure functions in `src/lib/finance` and `src/lib/peru`, fully unit-tested. Persistence via localStorage; sharing via URL hash with `lz-string` compression.

**Tech Stack:** Vite 5, React 19, TypeScript 5, Tailwind 4, React Router 7, Zustand, lz-string, nanoid, vitest, @testing-library/react, Playwright, pnpm.

**Reference spec:** `docs/superpowers/specs/2026-04-28-kilometro-design.md`

---

## File Structure

```
kilometro/
├── .github/workflows/ci.yml
├── .gitignore                    (already exists)
├── docs/                         (already exists)
├── public/
│   └── favicon.svg
├── index.html
├── package.json
├── pnpm-lock.yaml
├── tsconfig.json
├── tsconfig.node.json
├── vite.config.ts
├── vitest.config.ts
├── playwright.config.ts
├── eslint.config.js
├── README.md
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── styles/
    │   └── tokens.css            (paleta Costa, fonts, base)
    ├── app/
    │   ├── router.tsx            (route definitions)
    │   ├── layout/
    │   │   ├── AppShell.tsx      (header + outlet)
    │   │   ├── Header.tsx        (logo + theme toggle + currency toggle)
    │   │   └── SectionNav.tsx    (Inmobiliario tabs)
    │   └── stores/
    │       └── settings-store.ts (theme, monedaDisplay, tipoCambio)
    ├── components/ui/
    │   ├── NumberInput.tsx
    │   ├── CurrencyInput.tsx
    │   ├── PercentInput.tsx
    │   ├── ToggleGroup.tsx
    │   ├── Switch.tsx
    │   ├── Slider.tsx
    │   ├── Section.tsx           (collapsible card)
    │   ├── Chip.tsx
    │   └── Button.tsx
    ├── features/
    │   └── inmobiliario/
    │       ├── InmobiliarioLayout.tsx     (tabs + outlet)
    │       ├── PlaceholderPage.tsx        (3 reuse it)
    │       ├── comparador/index.tsx       (placeholder)
    │       ├── tracker/index.tsx          (placeholder)
    │       ├── airbnb/index.tsx           (placeholder)
    │       └── calculadora/
    │           ├── CalculadoraPage.tsx
    │           ├── ComparadorEscenarios.tsx
    │           ├── store.ts                  (inputs activos + escenarios)
    │           ├── types.ts
    │           ├── defaults.ts
    │           ├── components/
    │           │   ├── ChipBar.tsx
    │           │   ├── PropiedadSection.tsx
    │           │   ├── CostosCierreSection.tsx
    │           │   ├── FinanciamientoSection.tsx
    │           │   ├── AlquilerSection.tsx
    │           │   ├── GastosSection.tsx
    │           │   ├── ResultadosPanel.tsx
    │           │   ├── ResultadoHero.tsx
    │           │   ├── ResultadoSecundario.tsx
    │           │   └── CompartirButton.tsx
    │           └── hooks/
    │               └── useUrlInputs.ts       (read hash on mount)
    └── lib/
        ├── peru/
        │   ├── constants.ts        (UIT, IGV_PCT, ITF_PCT)
        │   ├── alcabala.ts
        │   ├── sunarp.ts           (escala registros públicos)
        │   ├── igv.ts
        │   ├── predial.ts          (estimación predial mensual)
        │   ├── arbitrios.ts        (estimación arbitrios mensual)
        │   ├── notaria.ts
        │   └── tipo-cambio.ts      (constante editable)
        ├── finance/
        │   ├── normalize.ts        (currency normalization)
        │   ├── cuota.ts            (French amortization)
        │   ├── yield.ts            (yields, NOI, cap rate)
        │   ├── cashflow.ts
        │   └── calcular.ts         (orchestrator: inputs → outputs)
        ├── url-state/
        │   └── codec.ts            (encode/decode con lz-string)
        └── format/
            └── format.ts           (currency, percent, números via Intl)
```

Each file has one responsibility. Tests live next to the file as `*.test.ts(x)` (vitest discovers them). `.test.tsx` for component tests, `.test.ts` for pure logic.

---

## Phase 0 — Project Setup

### Task 0.1: Scaffold Vite + React + TS

**Files:**
- Create: `package.json`, `index.html`, `vite.config.ts`, `tsconfig.json`, `tsconfig.node.json`, `src/main.tsx`, `src/App.tsx`, `public/favicon.svg`

- [ ] **Step 1: Run Vite scaffolder in current dir, ignoring existing files**

```bash
cd /home/alduere/kilometro
pnpm create vite@latest . --template react-ts
# When prompted "Current directory is not empty", choose "Ignore files and continue"
```

- [ ] **Step 2: Install dependencies**

```bash
pnpm install
```

- [ ] **Step 3: Sanity check**

```bash
pnpm dev
# Open http://localhost:5173 — should show Vite + React default page
# Ctrl+C to stop
```

- [ ] **Step 4: Update `package.json` — set name, add scripts**

Replace `package.json` so it has:
```json
{
  "name": "kilometro",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "lint": "eslint .",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "playwright test"
  }
}
```
Keep the `dependencies` and `devDependencies` blocks Vite added.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "chore: scaffold Vite + React + TS"
```

---

### Task 0.2: Install runtime dependencies

**Files:**
- Modify: `package.json`, `pnpm-lock.yaml`

- [ ] **Step 1: Install React Router, Zustand, lz-string, nanoid**

```bash
pnpm add react-router@7 zustand lz-string nanoid
```

- [ ] **Step 2: Install Tailwind 4**

```bash
pnpm add -D tailwindcss @tailwindcss/vite
```

- [ ] **Step 3: Install IBM Plex Mono and Inter via Fontsource**

```bash
pnpm add @fontsource/inter @fontsource/ibm-plex-mono
```

- [ ] **Step 4: Commit**

```bash
git add package.json pnpm-lock.yaml
git commit -m "chore: install runtime deps (router, zustand, tailwind, fonts)"
```

---

### Task 0.3: Install testing tooling

**Files:**
- Modify: `package.json`, `pnpm-lock.yaml`
- Create: `vitest.config.ts`, `playwright.config.ts`, `src/test/setup.ts`

- [ ] **Step 1: Install vitest + RTL + jsdom + Playwright**

```bash
pnpm add -D vitest @vitest/ui @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom @playwright/test
pnpm exec playwright install chromium
```

- [ ] **Step 2: Create `vitest.config.ts`**

```ts
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.ts"],
    css: true,
  },
});
```

- [ ] **Step 3: Create `src/test/setup.ts`**

```ts
import "@testing-library/jest-dom/vitest";
```

- [ ] **Step 4: Create `playwright.config.ts`**

```ts
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  reporter: "list",
  use: {
    baseURL: "http://localhost:5173",
    trace: "on-first-retry",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
  ],
  webServer: {
    command: "pnpm dev",
    url: "http://localhost:5173",
    reuseExistingServer: !process.env.CI,
  },
});
```

- [ ] **Step 5: Add `vitest.config.ts` types reference to `tsconfig.json`**

In `tsconfig.json` `compilerOptions.types`, add `"vitest/globals"` and `"@testing-library/jest-dom"`.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "chore: configure vitest, RTL, and Playwright"
```

---

### Task 0.4: Configure Tailwind 4

**Files:**
- Modify: `vite.config.ts`
- Create: `src/styles/tokens.css`
- Modify: `src/main.tsx`

- [ ] **Step 1: Add Tailwind plugin to `vite.config.ts`**

```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
});
```

- [ ] **Step 2: Create `src/styles/tokens.css` with paleta Costa + theme**

```css
@import "tailwindcss";
@import "@fontsource/inter/400.css";
@import "@fontsource/inter/600.css";
@import "@fontsource/inter/700.css";
@import "@fontsource/ibm-plex-mono/500.css";
@import "@fontsource/ibm-plex-mono/700.css";

@theme {
  --font-sans: "Inter", system-ui, sans-serif;
  --font-mono: "IBM Plex Mono", ui-monospace, monospace;

  --color-bg: #fff8ee;
  --color-surface: #fffefb;
  --color-text: #20384a;
  --color-text-soft: #5a7080;
  --color-border: #f0e3cb;

  --color-primary: #20a4a4;
  --color-primary-hover: #1a8a8a;
  --color-accent-warm: #ff8866;
  --color-accent-warm-hover: #ff6b47;
  --color-accent-yellow: #ffd97c;

  --color-success: #2d9966;
  --color-danger: #e85a3c;
}

:root[data-theme="dark"] {
  --color-bg: #0e1f27;
  --color-surface: #142a33;
  --color-text: #e6f1f4;
  --color-text-soft: #95b0bb;
  --color-border: #1f3946;

  --color-primary: #2dc7c7;
  --color-primary-hover: #41dada;
  --color-accent-warm: #ff9b7d;
  --color-accent-warm-hover: #ffb09a;
  --color-accent-yellow: #f5c463;

  --color-success: #4dcb8b;
  --color-danger: #ff7a5c;
}

html, body, #root { height: 100%; }
body {
  background: var(--color-bg);
  color: var(--color-text);
  font-family: var(--font-sans);
  -webkit-font-smoothing: antialiased;
}
.font-mono, .num { font-family: var(--font-mono); font-variant-numeric: tabular-nums; }
```

- [ ] **Step 3: Import tokens.css in `src/main.tsx`**

Replace contents of `src/main.tsx`:
```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/tokens.css";
import App from "./App.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

- [ ] **Step 4: Replace `src/App.tsx` with a smoke check**

```tsx
export default function App() {
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold" style={{ color: "var(--color-primary)" }}>
        Kilometro
      </h1>
      <p className="mt-2" style={{ color: "var(--color-text-soft)" }}>
        Caja de herramientas — MVP en construcción
      </p>
    </div>
  );
}
```

- [ ] **Step 5: Verify dev server**

```bash
pnpm dev
# Visit http://localhost:5173 — should show "Kilometro" in turquesa on sand background.
# Ctrl+C
```

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: configure Tailwind 4 with paleta Costa tokens"
```

---

### Task 0.5: ESLint config

**Files:**
- Create: `eslint.config.js`

- [ ] **Step 1: Install ESLint deps**

```bash
pnpm add -D eslint @eslint/js typescript-eslint eslint-plugin-react-hooks eslint-plugin-react-refresh globals
```

- [ ] **Step 2: Create `eslint.config.js`**

```js
import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: ["dist", "coverage", "playwright-report"] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
    },
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
    },
  },
);
```

- [ ] **Step 3: Verify lint passes on scaffold**

```bash
pnpm lint
# Expected: passes (no errors)
```

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "chore: add ESLint config"
```

---

### Task 0.6: GitHub Actions CI

**Files:**
- Create: `.github/workflows/ci.yml`

- [ ] **Step 1: Create CI workflow**

```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:

jobs:
  build-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
        with:
          version: 9
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm typecheck
      - run: pnpm lint
      - run: pnpm test
      - run: pnpm build
```

- [ ] **Step 2: Commit**

```bash
git add -A
git commit -m "ci: add GitHub Actions workflow (typecheck, lint, test, build)"
```

---

## Phase 1 — `lib/peru` constants & helpers (TDD)

> **TDD strict for this phase.** All math here is critical to user trust.

### Task 1.1: UIT and base constants

**Files:**
- Create: `src/lib/peru/constants.ts`
- Create: `src/lib/peru/constants.test.ts`

- [ ] **Step 1: Write failing test**

`src/lib/peru/constants.test.ts`:
```ts
import { describe, it, expect } from "vitest";
import { UIT_2026, IGV_PCT, ITF_PCT } from "./constants";

describe("constants Perú", () => {
  it("UIT 2026 = 5350 soles", () => {
    expect(UIT_2026).toBe(5350);
  });
  it("IGV = 18%", () => {
    expect(IGV_PCT).toBe(0.18);
  });
  it("ITF = 0.005%", () => {
    expect(ITF_PCT).toBe(0.00005);
  });
});
```

- [ ] **Step 2: Run test (expect failure)**

```bash
pnpm test src/lib/peru/constants.test.ts
# Expected: FAIL — module not found
```

- [ ] **Step 3: Implement**

`src/lib/peru/constants.ts`:
```ts
/** UIT 2026 según D.S. del MEF (en soles). Update each year. */
export const UIT_2026 = 5350;

/** UIT vigente. Punto único de cambio. */
export const UIT_VIGENTE = UIT_2026;

/** IGV — 18% (16% IGV + 2% IPM). */
export const IGV_PCT = 0.18;

/** ITF — 0.005% sobre transferencias. Despreciable, mostrado por completitud. */
export const ITF_PCT = 0.00005;
```

- [ ] **Step 4: Run tests (expect pass)**

```bash
pnpm test src/lib/peru/constants.test.ts
# Expected: PASS
```

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(peru): UIT, IGV, ITF constants"
```

---

### Task 1.2: Alcabala (3% sobre exceso de 10 UIT)

**Files:**
- Create: `src/lib/peru/alcabala.ts`
- Create: `src/lib/peru/alcabala.test.ts`

- [ ] **Step 1: Write failing tests**

`src/lib/peru/alcabala.test.ts`:
```ts
import { describe, it, expect } from "vitest";
import { calcularAlcabala } from "./alcabala";

describe("calcularAlcabala", () => {
  it("autoavalúo bajo 10 UIT no paga alcabala", () => {
    expect(calcularAlcabala(50_000)).toBe(0);
  });
  it("autoavalúo igual a 10 UIT no paga alcabala", () => {
    expect(calcularAlcabala(53_500)).toBe(0); // 10 × 5350
  });
  it("autoavalúo de 200,000 paga 3% sobre el exceso", () => {
    // exceso = 200_000 - 53_500 = 146_500
    // alcabala = 146_500 × 0.03 = 4_395
    expect(calcularAlcabala(200_000)).toBeCloseTo(4_395, 0);
  });
  it("autoavalúo de 1,000,000 paga sobre exceso completo", () => {
    expect(calcularAlcabala(1_000_000)).toBeCloseTo((1_000_000 - 53_500) * 0.03, 0);
  });
});
```

- [ ] **Step 2: Run (expect FAIL)**

```bash
pnpm test src/lib/peru/alcabala.test.ts
```

- [ ] **Step 3: Implement**

`src/lib/peru/alcabala.ts`:
```ts
import { UIT_VIGENTE } from "./constants";

const EXONERACION_UITS = 10;
const TASA = 0.03;

/**
 * Alcabala: 3% sobre el exceso de 10 UIT del autoavalúo.
 * @param autoavaluo Valor de autoavalúo en soles.
 * @returns Monto de alcabala en soles (0 si autoavalúo ≤ 10 UIT).
 */
export function calcularAlcabala(autoavaluo: number): number {
  const exoneracion = EXONERACION_UITS * UIT_VIGENTE;
  if (autoavaluo <= exoneracion) return 0;
  return (autoavaluo - exoneracion) * TASA;
}
```

- [ ] **Step 4: Run tests (PASS)**

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(peru): cálculo de alcabala (3% sobre exceso de 10 UIT)"
```

---

### Task 1.3: SUNARP (registros públicos)

**Files:**
- Create: `src/lib/peru/sunarp.ts`
- Create: `src/lib/peru/sunarp.test.ts`

> Tarifas SUNARP (2026): 0.81% de la primera UIT + 1.5/1000 sobre el exceso, con tope. Simplificación práctica usada por estudios de abogados.

- [ ] **Step 1: Write failing tests**

`src/lib/peru/sunarp.test.ts`:
```ts
import { describe, it, expect } from "vitest";
import { calcularSunarp } from "./sunarp";

describe("calcularSunarp", () => {
  it("propiedad de 1 UIT (5350) paga ~0.81% UIT", () => {
    // 0.0081 × 5350 = 43.335
    expect(calcularSunarp(5_350)).toBeCloseTo(43.34, 1);
  });
  it("propiedad de 200,000 paga UIT base + 1.5/1000 sobre exceso", () => {
    // base = 0.0081 × 5350 = 43.335
    // exceso = 200_000 - 5_350 = 194_650
    // exceso × 0.0015 = 291.975
    // total = 335.31
    expect(calcularSunarp(200_000)).toBeCloseTo(335.31, 0);
  });
  it("propiedades grandes siguen aplicando 1.5/1000", () => {
    expect(calcularSunarp(1_000_000)).toBeCloseTo(43.335 + (1_000_000 - 5_350) * 0.0015, 0);
  });
});
```

- [ ] **Step 2: Run (FAIL)**

- [ ] **Step 3: Implement**

`src/lib/peru/sunarp.ts`:
```ts
import { UIT_VIGENTE } from "./constants";

const TASA_BASE_UIT = 0.0081;       // 0.81% sobre primera UIT
const TASA_EXCESO = 0.0015;         // 1.5/1000 sobre exceso

/**
 * Estimación SUNARP (registros públicos) — derechos registrales por
 * inscripción de compraventa. Aproximación práctica.
 * @param precio Precio de la propiedad en soles.
 */
export function calcularSunarp(precio: number): number {
  const base = TASA_BASE_UIT * UIT_VIGENTE;
  if (precio <= UIT_VIGENTE) {
    return TASA_BASE_UIT * precio;
  }
  const exceso = precio - UIT_VIGENTE;
  return base + exceso * TASA_EXCESO;
}
```

- [ ] **Step 4: Run (PASS)**

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(peru): cálculo SUNARP (derechos registrales)"
```

---

### Task 1.4: IGV en compra de inmueble nuevo

**Files:**
- Create: `src/lib/peru/igv.ts`
- Create: `src/lib/peru/igv.test.ts`

> Regla vigente: IGV se aplica solo sobre la **primera venta** (propiedad nueva), y la base imponible es **50% del valor** (el otro 50% se considera valor del terreno, exonerado).

- [ ] **Step 1: Failing tests**

`src/lib/peru/igv.test.ts`:
```ts
import { describe, it, expect } from "vitest";
import { calcularIgvCompra } from "./igv";

describe("calcularIgvCompra", () => {
  it("usado: IGV = 0", () => {
    expect(calcularIgvCompra(300_000, "usado")).toBe(0);
  });
  it("nuevo: 18% sobre el 50% del precio", () => {
    // base = 300_000 × 0.5 = 150_000
    // igv = 150_000 × 0.18 = 27_000
    expect(calcularIgvCompra(300_000, "nuevo")).toBeCloseTo(27_000, 0);
  });
});
```

- [ ] **Step 2: Run (FAIL)**

- [ ] **Step 3: Implement**

`src/lib/peru/igv.ts`:
```ts
import { IGV_PCT } from "./constants";

const BASE_IMPONIBLE_NUEVO = 0.5;

/**
 * IGV en compra de inmueble.
 * - Usado: 0 (no aplica).
 * - Nuevo: 18% sobre el 50% del precio (50% es valor del terreno, exonerado).
 */
export function calcularIgvCompra(precio: number, tipo: "nuevo" | "usado"): number {
  if (tipo === "usado") return 0;
  return precio * BASE_IMPONIBLE_NUEVO * IGV_PCT;
}
```

- [ ] **Step 4: Run (PASS)**

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(peru): IGV de compra (solo nuevos, 18% sobre 50%)"
```

---

### Task 1.5: Notaría (default 0.4%)

**Files:**
- Create: `src/lib/peru/notaria.ts`
- Create: `src/lib/peru/notaria.test.ts`

- [ ] **Step 1: Failing tests**

```ts
import { describe, it, expect } from "vitest";
import { estimarNotaria } from "./notaria";

describe("estimarNotaria", () => {
  it("default: 0.4% del precio", () => {
    expect(estimarNotaria(300_000)).toBeCloseTo(1_200, 0);
  });
});
```

- [ ] **Step 2: Run (FAIL)**

- [ ] **Step 3: Implement**

`src/lib/peru/notaria.ts`:
```ts
const TASA_NOTARIA_DEFAULT = 0.004;

/** Estimación de notaría — default 0.4% del precio. Editable por el usuario. */
export function estimarNotaria(precio: number): number {
  return precio * TASA_NOTARIA_DEFAULT;
}
```

- [ ] **Step 4: Run (PASS)** — **Step 5: Commit**

```bash
git add -A
git commit -m "feat(peru): estimación notarial (0.4%)"
```

---

### Task 1.6: Predial mensual estimado

**Files:**
- Create: `src/lib/peru/predial.ts`
- Create: `src/lib/peru/predial.test.ts`

> Predial peruano es progresivo (0.2% / 0.6% / 1.0% sobre tramos de UIT). Simplificamos a tasa efectiva ~0.6% del autoavalúo anual para la estimación inicial. El usuario puede editar.

- [ ] **Step 1: Failing tests**

```ts
import { describe, it, expect } from "vitest";
import { estimarPredialMensual } from "./predial";

describe("estimarPredialMensual", () => {
  it("autoavalúo 200_000 → ~100/mes (0.6% anual / 12)", () => {
    // 200_000 × 0.006 / 12 = 100
    expect(estimarPredialMensual(200_000)).toBeCloseTo(100, 0);
  });
});
```

- [ ] **Step 2: Run (FAIL)**

- [ ] **Step 3: Implement**

`src/lib/peru/predial.ts`:
```ts
const TASA_EFECTIVA_ANUAL = 0.006;

/**
 * Estimación de impuesto predial mensual basada en autoavalúo.
 * Usa una tasa efectiva agregada de 0.6% anual (simplificación de la
 * escala progresiva de 0.2% / 0.6% / 1.0%). Editable por el usuario.
 */
export function estimarPredialMensual(autoavaluo: number): number {
  return (autoavaluo * TASA_EFECTIVA_ANUAL) / 12;
}
```

- [ ] **Step 4: Run (PASS)** — **Step 5: Commit**

```bash
git add -A
git commit -m "feat(peru): estimación predial mensual"
```

---

### Task 1.7: Arbitrios mensual estimado

**Files:**
- Create: `src/lib/peru/arbitrios.ts`
- Create: `src/lib/peru/arbitrios.test.ts`

> Arbitrios varían por distrito; usamos rangos por nivel de precio. Editable.

- [ ] **Step 1: Failing tests**

```ts
import { describe, it, expect } from "vitest";
import { estimarArbitriosMensual } from "./arbitrios";

describe("estimarArbitriosMensual", () => {
  it("propiedad económica < 150_000 → 80 soles/mes", () => {
    expect(estimarArbitriosMensual(120_000)).toBe(80);
  });
  it("propiedad media 150-400k → 110 soles/mes", () => {
    expect(estimarArbitriosMensual(250_000)).toBe(110);
  });
  it("propiedad alta > 400k → 150 soles/mes", () => {
    expect(estimarArbitriosMensual(800_000)).toBe(150);
  });
});
```

- [ ] **Step 2: Run (FAIL)**

- [ ] **Step 3: Implement**

`src/lib/peru/arbitrios.ts`:
```ts
/**
 * Estimación de arbitrios municipales mensual basada en precio (proxy
 * para distrito y tamaño). Editable por el usuario.
 */
export function estimarArbitriosMensual(precio: number): number {
  if (precio < 150_000) return 80;
  if (precio < 400_000) return 110;
  return 150;
}
```

- [ ] **Step 4: Run (PASS)** — **Step 5: Commit**

```bash
git add -A
git commit -m "feat(peru): estimación arbitrios mensual"
```

---

### Task 1.8: Tipo de cambio default

**Files:**
- Create: `src/lib/peru/tipo-cambio.ts`

- [ ] **Step 1: Implement (no test needed — pure constant)**

`src/lib/peru/tipo-cambio.ts`:
```ts
/** Tipo de cambio S/ por US$ — hardcodeado al build. Editable en runtime via settingsStore. */
export const TIPO_CAMBIO_DEFAULT = 3.78;
```

- [ ] **Step 2: Commit**

```bash
git add -A
git commit -m "feat(peru): tipo de cambio default constante"
```

---

## Phase 2 — `lib/finance` formulas (TDD)

### Task 2.1: Currency normalization

**Files:**
- Create: `src/lib/finance/normalize.ts`
- Create: `src/lib/finance/normalize.test.ts`

- [ ] **Step 1: Failing tests**

```ts
import { describe, it, expect } from "vitest";
import { aSoles } from "./normalize";

describe("aSoles", () => {
  it("S/ pasa idéntico", () => {
    expect(aSoles(1000, "S/", 3.78)).toBe(1000);
  });
  it("US$ se multiplica por TC", () => {
    expect(aSoles(1000, "US$", 3.78)).toBeCloseTo(3780, 2);
  });
});
```

- [ ] **Step 2: Run (FAIL)**

- [ ] **Step 3: Implement**

`src/lib/finance/normalize.ts`:
```ts
export type Moneda = "S/" | "US$";

/** Normaliza un monto a soles usando el tipo de cambio dado. */
export function aSoles(monto: number, moneda: Moneda, tipoCambio: number): number {
  return moneda === "S/" ? monto : monto * tipoCambio;
}
```

- [ ] **Step 4: Run (PASS)** — **Step 5: Commit**

```bash
git add -A
git commit -m "feat(finance): currency normalization to soles"
```

---

### Task 2.2: French amortization (cuota mensual)

**Files:**
- Create: `src/lib/finance/cuota.ts`
- Create: `src/lib/finance/cuota.test.ts`

- [ ] **Step 1: Failing tests**

```ts
import { describe, it, expect } from "vitest";
import { cuotaMensualFrances, montoCredito, totalIntereses } from "./cuota";

describe("cuotaMensualFrances (TEA)", () => {
  it("crédito 100k a 10% TEA por 20 años ≈ 947.85/mes", () => {
    // r_mensual = (1.10)^(1/12) - 1 ≈ 0.00797414
    // n = 240
    // cuota ≈ 947.85
    expect(cuotaMensualFrances(100_000, 0.10, 20)).toBeCloseTo(947.85, 1);
  });
  it("crédito 0 → cuota 0", () => {
    expect(cuotaMensualFrances(0, 0.10, 20)).toBe(0);
  });
  it("plazo 0 → cuota 0", () => {
    expect(cuotaMensualFrances(100_000, 0.10, 0)).toBe(0);
  });
});

describe("montoCredito", () => {
  it("precio 300k - inicial 20% = 240k", () => {
    expect(montoCredito(300_000, 0.20)).toBe(240_000);
  });
});

describe("totalIntereses", () => {
  it("cuota * meses - principal", () => {
    expect(totalIntereses(947.85, 240, 100_000)).toBeCloseTo(947.85 * 240 - 100_000, 1);
  });
});
```

- [ ] **Step 2: Run (FAIL)**

- [ ] **Step 3: Implement**

`src/lib/finance/cuota.ts`:
```ts
/**
 * Cuota mensual de un crédito hipotecario con sistema francés (cuota fija).
 * @param principal Monto del crédito (después de la inicial), en soles.
 * @param tea Tasa Efectiva Anual (decimal, ej. 0.085 para 8.5%).
 * @param plazoAnios Plazo del crédito en años.
 * @returns Cuota mensual en soles. 0 si principal o plazo son 0.
 */
export function cuotaMensualFrances(
  principal: number,
  tea: number,
  plazoAnios: number,
): number {
  if (principal <= 0 || plazoAnios <= 0) return 0;
  const r = (1 + tea) ** (1 / 12) - 1;
  const n = plazoAnios * 12;
  if (r === 0) return principal / n;
  return (principal * r * (1 + r) ** n) / ((1 + r) ** n - 1);
}

/** Monto del crédito = precio − inicial. */
export function montoCredito(precio: number, inicialPct: number): number {
  return precio * (1 - inicialPct);
}

/** Suma total de intereses pagados. */
export function totalIntereses(cuotaMensual: number, plazoMeses: number, principal: number): number {
  return cuotaMensual * plazoMeses - principal;
}
```

- [ ] **Step 4: Run (PASS)** — **Step 5: Commit**

```bash
git add -A
git commit -m "feat(finance): cuota mensual francés + monto crédito + intereses"
```

---

### Task 2.3: NOI, yields, cap rate, payback, cash-on-cash

**Files:**
- Create: `src/lib/finance/yield.ts`
- Create: `src/lib/finance/yield.test.ts`

- [ ] **Step 1: Failing tests**

```ts
import { describe, it, expect } from "vitest";
import {
  noi,
  yieldBruto,
  yieldNeto,
  capRate,
  cashOnCash,
  paybackSimple,
  multiplicadorAlquiler,
} from "./yield";

describe("yields y métricas", () => {
  const precio = 300_000;
  const renta = 1500;          // mensual
  const vacancia = 0.05;
  const gastosMensuales = 250;
  const inversionInicial = 90_000;
  const cuotaMensual = 1100;

  it("NOI = renta efectiva anual - gastos anuales", () => {
    const rentaEfectivaAnual = 1500 * 12 * 0.95; // 17_100
    const gastosAnuales = 250 * 12;              // 3_000
    expect(noi(renta, vacancia, gastosMensuales)).toBeCloseTo(rentaEfectivaAnual - gastosAnuales, 2);
  });

  it("yield bruto = renta_anual / precio", () => {
    expect(yieldBruto(renta, precio)).toBeCloseTo((1500 * 12) / 300_000, 4);
  });

  it("yield neto = NOI / precio", () => {
    const expected = noi(renta, vacancia, gastosMensuales) / precio;
    expect(yieldNeto(renta, vacancia, gastosMensuales, precio)).toBeCloseTo(expected, 4);
  });

  it("cap rate = NOI / (precio + costos cierre)", () => {
    const expected = noi(renta, vacancia, gastosMensuales) / (precio + 10_000);
    expect(capRate(renta, vacancia, gastosMensuales, precio, 10_000)).toBeCloseTo(expected, 4);
  });

  it("cash-on-cash = (NOI - cuota_anual) / inversion_inicial", () => {
    const cashflowAnual = noi(renta, vacancia, gastosMensuales) - cuotaMensual * 12;
    const expected = cashflowAnual / inversionInicial;
    expect(cashOnCash(renta, vacancia, gastosMensuales, cuotaMensual, inversionInicial)).toBeCloseTo(expected, 4);
  });

  it("payback simple = inversion_inicial / cashflow_anual_neto positivo", () => {
    const cashflowAnual = noi(renta, vacancia, gastosMensuales) - cuotaMensual * 12;
    expect(paybackSimple(inversionInicial, cashflowAnual)).toBeCloseTo(inversionInicial / cashflowAnual, 2);
  });

  it("payback retorna Infinity si cashflow ≤ 0", () => {
    expect(paybackSimple(50_000, 0)).toBe(Infinity);
    expect(paybackSimple(50_000, -100)).toBe(Infinity);
  });

  it("multiplicador alquiler = precio / renta_anual", () => {
    expect(multiplicadorAlquiler(300_000, 1500)).toBeCloseTo(300_000 / (1500 * 12), 2);
  });
});
```

- [ ] **Step 2: Run (FAIL)**

- [ ] **Step 3: Implement**

`src/lib/finance/yield.ts`:
```ts
export function noi(rentaMensual: number, vacanciaPct: number, gastosMensuales: number): number {
  const rentaEfectivaAnual = rentaMensual * 12 * (1 - vacanciaPct);
  const gastosAnuales = gastosMensuales * 12;
  return rentaEfectivaAnual - gastosAnuales;
}

export function yieldBruto(rentaMensual: number, precio: number): number {
  if (precio === 0) return 0;
  return (rentaMensual * 12) / precio;
}

export function yieldNeto(
  rentaMensual: number,
  vacanciaPct: number,
  gastosMensuales: number,
  precio: number,
): number {
  if (precio === 0) return 0;
  return noi(rentaMensual, vacanciaPct, gastosMensuales) / precio;
}

export function capRate(
  rentaMensual: number,
  vacanciaPct: number,
  gastosMensuales: number,
  precio: number,
  costosCierre: number,
): number {
  const total = precio + costosCierre;
  if (total === 0) return 0;
  return noi(rentaMensual, vacanciaPct, gastosMensuales) / total;
}

export function cashOnCash(
  rentaMensual: number,
  vacanciaPct: number,
  gastosMensuales: number,
  cuotaMensual: number,
  inversionInicial: number,
): number {
  if (inversionInicial === 0) return 0;
  const cashflowAnual = noi(rentaMensual, vacanciaPct, gastosMensuales) - cuotaMensual * 12;
  return cashflowAnual / inversionInicial;
}

export function paybackSimple(inversionInicial: number, cashflowAnual: number): number {
  if (cashflowAnual <= 0) return Infinity;
  return inversionInicial / cashflowAnual;
}

export function multiplicadorAlquiler(precio: number, rentaMensual: number): number {
  if (rentaMensual === 0) return Infinity;
  return precio / (rentaMensual * 12);
}
```

- [ ] **Step 4: Run (PASS)** — **Step 5: Commit**

```bash
git add -A
git commit -m "feat(finance): NOI, yields, cap rate, cash-on-cash, payback"
```

---

### Task 2.4: Cashflow mensual

**Files:**
- Create: `src/lib/finance/cashflow.ts`
- Create: `src/lib/finance/cashflow.test.ts`

- [ ] **Step 1: Failing tests**

```ts
import { describe, it, expect } from "vitest";
import { cashflowMensual } from "./cashflow";

describe("cashflowMensual", () => {
  it("renta - cuota - gastos - vacancia_prorrateada", () => {
    // 1500 - 1100 - 250 - (1500*0.05) = 1500 - 1100 - 250 - 75 = 75
    expect(cashflowMensual(1500, 1100, 250, 0.05)).toBeCloseTo(75, 2);
  });
});
```

- [ ] **Step 2: Run (FAIL)**

- [ ] **Step 3: Implement**

`src/lib/finance/cashflow.ts`:
```ts
/**
 * Cashflow mensual: renta - cuota_hipoteca - gastos_mensuales - vacancia_prorrateada
 * vacancia se prorratea como (renta * vacanciaPct) por mes.
 */
export function cashflowMensual(
  rentaMensual: number,
  cuotaMensual: number,
  gastosMensuales: number,
  vacanciaPct: number,
): number {
  const vacanciaProrrateada = rentaMensual * vacanciaPct;
  return rentaMensual - cuotaMensual - gastosMensuales - vacanciaProrrateada;
}
```

- [ ] **Step 4: Run (PASS)** — **Step 5: Commit**

```bash
git add -A
git commit -m "feat(finance): cashflow mensual"
```

---

### Task 2.5: Calculator orchestrator

**Files:**
- Create: `src/features/inmobiliario/calculadora/types.ts`
- Create: `src/lib/finance/calcular.ts`
- Create: `src/lib/finance/calcular.test.ts`

- [ ] **Step 1: Define types**

`src/features/inmobiliario/calculadora/types.ts`:
```ts
import type { Moneda } from "../../../lib/finance/normalize";

export type CalcInputs = {
  // Propiedad
  precio: number;
  monedaPrecio: Moneda;
  tipoInmueble: "nuevo" | "usado";
  autoavaluoPct: number;        // % del precio (default 0.7)
  // Financiamiento
  alContado: boolean;
  inicialPct: number;           // 0..1
  teaPct: number;               // 0..1
  plazoAnios: number;
  // Costos cierre (overrides; null = usar default calculado)
  alcabalaOverride: number | null;
  notariaOverride: number | null;
  sunarpOverride: number | null;
  comisionInmobiliaria: boolean;
  comisionPct: number;          // 0.03 default
  tasacionSoles: number;        // 600 default
  igvOverride: number | null;
  // Alquiler
  rentaMensualSoles: number;
  vacanciaPct: number;
  // Gastos operativos mensuales
  mantenimientoSoles: number;
  predialMensualOverride: number | null;
  arbitriosMensualOverride: number | null;
  seguroMensualOverride: number | null;
  otrosGastosSoles: number;
  // Tipo de cambio (snapshot del escenario)
  tipoCambio: number;
};

export type CalcOutputs = {
  // Insumos derivados (en soles)
  precioSoles: number;
  autoavaluoSoles: number;
  costosCierre: {
    alcabala: number;
    notaria: number;
    sunarp: number;
    comisionInmobiliaria: number;
    tasacion: number;
    igv: number;
    itf: number;
    total: number;
  };
  credito: number;
  cuotaMensual: number;
  totalInteresesPlazo: number;
  inversionInicial: number;
  gastosMensualesTotal: number;
  // Métricas
  yieldBruto: number;
  yieldNeto: number;
  capRate: number;
  cashOnCash: number;
  cashflowMensual: number;
  cashflowAnual: number;
  paybackAnios: number;          // Infinity si cashflow ≤ 0
  multiplicadorAlquiler: number;
};
```

- [ ] **Step 2: Failing tests**

`src/lib/finance/calcular.test.ts`:
```ts
import { describe, it, expect } from "vitest";
import { calcular } from "./calcular";
import type { CalcInputs } from "../../features/inmobiliario/calculadora/types";

const baseInputs: CalcInputs = {
  precio: 80_000,            // ~ US$ 80k
  monedaPrecio: "US$",
  tipoInmueble: "usado",
  autoavaluoPct: 0.7,
  alContado: false,
  inicialPct: 0.20,
  teaPct: 0.085,
  plazoAnios: 20,
  alcabalaOverride: null,
  notariaOverride: null,
  sunarpOverride: null,
  comisionInmobiliaria: false,
  comisionPct: 0.03,
  tasacionSoles: 600,
  igvOverride: null,
  rentaMensualSoles: 1500,
  vacanciaPct: 0.05,
  mantenimientoSoles: 80,
  predialMensualOverride: null,
  arbitriosMensualOverride: null,
  seguroMensualOverride: null,
  otrosGastosSoles: 0,
  tipoCambio: 3.78,
};

describe("calcular", () => {
  it("retorna outputs con campos esperados", () => {
    const out = calcular(baseInputs);
    expect(out.precioSoles).toBeCloseTo(80_000 * 3.78, 0);
    expect(out.cuotaMensual).toBeGreaterThan(0);
    expect(out.yieldBruto).toBeGreaterThan(0);
    expect(out.yieldNeto).toBeLessThan(out.yieldBruto);
    expect(out.costosCierre.alcabala).toBeGreaterThanOrEqual(0);
    expect(out.costosCierre.igv).toBe(0); // usado
  });

  it("nuevo: incluye IGV en costos de cierre", () => {
    const out = calcular({ ...baseInputs, tipoInmueble: "nuevo" });
    expect(out.costosCierre.igv).toBeGreaterThan(0);
  });

  it("alContado: cuota 0, credito 0, inversion = precio + cierre", () => {
    const out = calcular({ ...baseInputs, alContado: true });
    expect(out.cuotaMensual).toBe(0);
    expect(out.credito).toBe(0);
    expect(out.inversionInicial).toBeCloseTo(out.precioSoles + out.costosCierre.total, 0);
  });

  it("override de alcabala se respeta", () => {
    const out = calcular({ ...baseInputs, alcabalaOverride: 5000 });
    expect(out.costosCierre.alcabala).toBe(5000);
  });

  it("payback Infinity si cashflow ≤ 0", () => {
    const out = calcular({ ...baseInputs, rentaMensualSoles: 100 });
    expect(out.paybackAnios).toBe(Infinity);
  });
});
```

- [ ] **Step 3: Run (FAIL)**

- [ ] **Step 4: Implement**

`src/lib/finance/calcular.ts`:
```ts
import { aSoles } from "./normalize";
import { cuotaMensualFrances, montoCredito, totalIntereses } from "./cuota";
import {
  noi,
  yieldBruto,
  yieldNeto,
  capRate,
  cashOnCash,
  paybackSimple,
  multiplicadorAlquiler,
} from "./yield";
import { cashflowMensual } from "./cashflow";
import { calcularAlcabala } from "../peru/alcabala";
import { estimarNotaria } from "../peru/notaria";
import { calcularSunarp } from "../peru/sunarp";
import { calcularIgvCompra } from "../peru/igv";
import { estimarPredialMensual } from "../peru/predial";
import { estimarArbitriosMensual } from "../peru/arbitrios";
import { ITF_PCT, IGV_PCT } from "../peru/constants";
import type {
  CalcInputs,
  CalcOutputs,
} from "../../features/inmobiliario/calculadora/types";

const SEGURO_FACTOR_ANUAL = 0.0005;

function pickOrDefault(override: number | null, computed: number): number {
  return override ?? computed;
}

export function calcular(inputs: CalcInputs): CalcOutputs {
  const precioSoles = aSoles(inputs.precio, inputs.monedaPrecio, inputs.tipoCambio);
  const autoavaluoSoles = precioSoles * inputs.autoavaluoPct;

  // --- costos cierre ---
  const alcabala = pickOrDefault(inputs.alcabalaOverride, calcularAlcabala(autoavaluoSoles));
  const notaria = pickOrDefault(inputs.notariaOverride, estimarNotaria(precioSoles));
  const sunarp = pickOrDefault(inputs.sunarpOverride, calcularSunarp(precioSoles));
  const comisionBase = inputs.comisionInmobiliaria ? precioSoles * inputs.comisionPct : 0;
  const comisionInmobiliaria = comisionBase * (1 + IGV_PCT); // comisión + IGV
  const igv = pickOrDefault(inputs.igvOverride, calcularIgvCompra(precioSoles, inputs.tipoInmueble));
  const itf = precioSoles * ITF_PCT;
  const tasacion = inputs.tasacionSoles;

  const costosCierreTotal = alcabala + notaria + sunarp + comisionInmobiliaria + tasacion + igv + itf;

  // --- financiamiento ---
  const credito = inputs.alContado ? 0 : montoCredito(precioSoles, inputs.inicialPct);
  const cuotaMensual = inputs.alContado
    ? 0
    : cuotaMensualFrances(credito, inputs.teaPct, inputs.plazoAnios);
  const totalInteresesPlazo = inputs.alContado
    ? 0
    : totalIntereses(cuotaMensual, inputs.plazoAnios * 12, credito);

  const inicialMonto = inputs.alContado ? precioSoles : precioSoles * inputs.inicialPct;
  const inversionInicial = inicialMonto + costosCierreTotal;

  // --- gastos operativos ---
  const predial = pickOrDefault(inputs.predialMensualOverride, estimarPredialMensual(autoavaluoSoles));
  const arbitrios = pickOrDefault(inputs.arbitriosMensualOverride, estimarArbitriosMensual(precioSoles));
  const seguro = pickOrDefault(
    inputs.seguroMensualOverride,
    (precioSoles * SEGURO_FACTOR_ANUAL) / 12,
  );
  const gastosMensualesTotal =
    inputs.mantenimientoSoles + predial + arbitrios + seguro + inputs.otrosGastosSoles;

  // --- métricas ---
  const yieldB = yieldBruto(inputs.rentaMensualSoles, precioSoles);
  const yieldN = yieldNeto(inputs.rentaMensualSoles, inputs.vacanciaPct, gastosMensualesTotal, precioSoles);
  const cap = capRate(inputs.rentaMensualSoles, inputs.vacanciaPct, gastosMensualesTotal, precioSoles, costosCierreTotal);
  const coc = cashOnCash(inputs.rentaMensualSoles, inputs.vacanciaPct, gastosMensualesTotal, cuotaMensual, inversionInicial);
  const cfMensual = cashflowMensual(inputs.rentaMensualSoles, cuotaMensual, gastosMensualesTotal, inputs.vacanciaPct);
  const cfAnual =
    noi(inputs.rentaMensualSoles, inputs.vacanciaPct, gastosMensualesTotal) - cuotaMensual * 12;
  const payback = paybackSimple(inversionInicial, cfAnual);
  const mult = multiplicadorAlquiler(precioSoles, inputs.rentaMensualSoles);

  return {
    precioSoles,
    autoavaluoSoles,
    costosCierre: {
      alcabala,
      notaria,
      sunarp,
      comisionInmobiliaria,
      tasacion,
      igv,
      itf,
      total: costosCierreTotal,
    },
    credito,
    cuotaMensual,
    totalInteresesPlazo,
    inversionInicial,
    gastosMensualesTotal,
    yieldBruto: yieldB,
    yieldNeto: yieldN,
    capRate: cap,
    cashOnCash: coc,
    cashflowMensual: cfMensual,
    cashflowAnual: cfAnual,
    paybackAnios: payback,
    multiplicadorAlquiler: mult,
  };
}
```

- [ ] **Step 5: Run (PASS)** — **Step 6: Commit**

```bash
git add -A
git commit -m "feat(finance): orchestrator que ensambla inputs → outputs"
```

---

### Task 2.6: Defaults para inputs

**Files:**
- Create: `src/features/inmobiliario/calculadora/defaults.ts`

- [ ] **Step 1: Implement**

```ts
import type { CalcInputs } from "./types";
import { TIPO_CAMBIO_DEFAULT } from "../../../lib/peru/tipo-cambio";

export const calcInputsDefault: CalcInputs = {
  precio: 80_000,
  monedaPrecio: "US$",
  tipoInmueble: "usado",
  autoavaluoPct: 0.7,
  alContado: false,
  inicialPct: 0.20,
  teaPct: 0.085,
  plazoAnios: 20,
  alcabalaOverride: null,
  notariaOverride: null,
  sunarpOverride: null,
  comisionInmobiliaria: false,
  comisionPct: 0.03,
  tasacionSoles: 600,
  igvOverride: null,
  rentaMensualSoles: 1500,
  vacanciaPct: 0.05,
  mantenimientoSoles: 80,
  predialMensualOverride: null,
  arbitriosMensualOverride: null,
  seguroMensualOverride: null,
  otrosGastosSoles: 0,
  tipoCambio: TIPO_CAMBIO_DEFAULT,
};
```

- [ ] **Step 2: Commit**

```bash
git add -A
git commit -m "feat(calculadora): defaults para inputs"
```

---

## Phase 3 — `lib/url-state` codec (TDD)

### Task 3.1: Encode/decode con lz-string

**Files:**
- Create: `src/lib/url-state/codec.ts`
- Create: `src/lib/url-state/codec.test.ts`

- [ ] **Step 1: Failing tests**

```ts
import { describe, it, expect } from "vitest";
import { encodeInputs, decodeInputs } from "./codec";
import { calcInputsDefault } from "../../features/inmobiliario/calculadora/defaults";

describe("codec URL", () => {
  it("round-trip preserva los inputs", () => {
    const encoded = encodeInputs(calcInputsDefault);
    const decoded = decodeInputs(encoded);
    expect(decoded).toEqual(calcInputsDefault);
  });

  it("decode de string inválido retorna null", () => {
    expect(decodeInputs("garbage")).toBeNull();
  });

  it("encoded contiene solo caracteres URL-safe", () => {
    const encoded = encodeInputs(calcInputsDefault);
    expect(encoded).toMatch(/^[A-Za-z0-9+\-_./*'!$~()]+$/);
  });
});
```

- [ ] **Step 2: Run (FAIL)**

- [ ] **Step 3: Implement**

`src/lib/url-state/codec.ts`:
```ts
import LZString from "lz-string";
import type { CalcInputs } from "../../features/inmobiliario/calculadora/types";

export function encodeInputs(inputs: CalcInputs): string {
  return LZString.compressToEncodedURIComponent(JSON.stringify(inputs));
}

export function decodeInputs(encoded: string): CalcInputs | null {
  try {
    const json = LZString.decompressFromEncodedURIComponent(encoded);
    if (!json) return null;
    return JSON.parse(json) as CalcInputs;
  } catch {
    return null;
  }
}
```

- [ ] **Step 4: Run (PASS)** — **Step 5: Commit**

```bash
git add -A
git commit -m "feat(url-state): codec inputs ↔ URL hash con lz-string"
```

---

## Phase 4 — Format helpers

### Task 4.1: Currency / percent / number formatters

**Files:**
- Create: `src/lib/format/format.ts`
- Create: `src/lib/format/format.test.ts`

- [ ] **Step 1: Failing tests**

```ts
import { describe, it, expect } from "vitest";
import { fmtSoles, fmtDolares, fmtPercent, fmtAnios } from "./format";

describe("formatters", () => {
  it("fmtSoles 1234.5 → 'S/ 1,234.50'", () => {
    expect(fmtSoles(1234.5)).toBe("S/ 1,234.50");
  });
  it("fmtDolares 1234.5 → '$ 1,234.50'", () => {
    expect(fmtDolares(1234.5)).toBe("$ 1,234.50");
  });
  it("fmtPercent 0.0625 → '6.25%'", () => {
    expect(fmtPercent(0.0625)).toBe("6.25%");
  });
  it("fmtAnios 14.3 → '14.3 a'", () => {
    expect(fmtAnios(14.3)).toBe("14.3 a");
  });
  it("fmtAnios Infinity → '— '", () => {
    expect(fmtAnios(Infinity)).toBe("—");
  });
});
```

- [ ] **Step 2: Run (FAIL)**

- [ ] **Step 3: Implement**

`src/lib/format/format.ts`:
```ts
const NF = new Intl.NumberFormat("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function fmtSoles(n: number): string {
  return `S/ ${NF.format(n)}`;
}

export function fmtDolares(n: number): string {
  return `$ ${NF.format(n)}`;
}

export function fmtPercent(decimal: number): string {
  return `${(decimal * 100).toFixed(2)}%`;
}

export function fmtAnios(n: number): string {
  if (!isFinite(n)) return "—";
  return `${n.toFixed(1)} a`;
}
```

- [ ] **Step 4: Run (PASS)** — **Step 5: Commit**

```bash
git add -A
git commit -m "feat(format): currency/percent/años formatters via Intl"
```

---

## Phase 5 — Settings store + theme application

### Task 5.1: Settings store (Zustand) with localStorage persist

**Files:**
- Create: `src/app/stores/settings-store.ts`
- Create: `src/app/stores/settings-store.test.ts`

- [ ] **Step 1: Failing tests**

```ts
import { describe, it, expect, beforeEach } from "vitest";
import { useSettingsStore } from "./settings-store";

describe("settings-store", () => {
  beforeEach(() => {
    localStorage.clear();
    useSettingsStore.setState(useSettingsStore.getInitialState(), true);
  });

  it("default theme = auto", () => {
    expect(useSettingsStore.getState().theme).toBe("auto");
  });

  it("setTheme cambia el theme", () => {
    useSettingsStore.getState().setTheme("dark");
    expect(useSettingsStore.getState().theme).toBe("dark");
  });

  it("default monedaDisplay = 'S/'", () => {
    expect(useSettingsStore.getState().monedaDisplay).toBe("S/");
  });

  it("setTipoCambio actualiza valor", () => {
    useSettingsStore.getState().setTipoCambio(4.0);
    expect(useSettingsStore.getState().tipoCambio).toBe(4.0);
  });
});
```

- [ ] **Step 2: Run (FAIL)**

- [ ] **Step 3: Implement**

`src/app/stores/settings-store.ts`:
```ts
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Moneda } from "../../lib/finance/normalize";
import { TIPO_CAMBIO_DEFAULT } from "../../lib/peru/tipo-cambio";

export type Theme = "light" | "dark" | "auto";

type SettingsState = {
  theme: Theme;
  monedaDisplay: Moneda;
  tipoCambio: number;
  setTheme: (t: Theme) => void;
  setMonedaDisplay: (m: Moneda) => void;
  setTipoCambio: (n: number) => void;
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      theme: "auto",
      monedaDisplay: "S/",
      tipoCambio: TIPO_CAMBIO_DEFAULT,
      setTheme: (theme) => set({ theme }),
      setMonedaDisplay: (monedaDisplay) => set({ monedaDisplay }),
      setTipoCambio: (tipoCambio) => set({ tipoCambio }),
    }),
    { name: "kilometro:settings" },
  ),
);
```

- [ ] **Step 4: Run (PASS)** — **Step 5: Commit**

```bash
git add -A
git commit -m "feat(stores): settings store con persistencia"
```

---

### Task 5.2: Theme effect (apply data-theme to <html>)

**Files:**
- Create: `src/app/layout/useThemeEffect.ts`

- [ ] **Step 1: Implement**

```ts
import { useEffect } from "react";
import { useSettingsStore } from "../stores/settings-store";

/** Aplica `data-theme="light"|"dark"` al <html> según el theme + system pref. */
export function useThemeEffect() {
  const theme = useSettingsStore((s) => s.theme);

  useEffect(() => {
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const resolved =
        theme === "auto" ? (mql.matches ? "dark" : "light") : theme;
      document.documentElement.dataset.theme = resolved;
    };
    apply();
    if (theme === "auto") {
      mql.addEventListener("change", apply);
      return () => mql.removeEventListener("change", apply);
    }
  }, [theme]);
}
```

- [ ] **Step 2: Commit**

```bash
git add -A
git commit -m "feat(app): theme effect (system pref + override)"
```

---

## Phase 6 — App shell + Router

### Task 6.1: Define routes

**Files:**
- Create: `src/app/router.tsx`
- Modify: `src/App.tsx`
- Create: `src/features/inmobiliario/InmobiliarioLayout.tsx`
- Create: `src/features/inmobiliario/PlaceholderPage.tsx`
- Create: `src/features/inmobiliario/comparador/index.tsx`
- Create: `src/features/inmobiliario/tracker/index.tsx`
- Create: `src/features/inmobiliario/airbnb/index.tsx`
- Create: `src/features/inmobiliario/calculadora/CalculadoraPage.tsx`
- Create: `src/features/inmobiliario/calculadora/ComparadorEscenarios.tsx`
- Create: `src/app/layout/AppShell.tsx`
- Create: `src/app/layout/Header.tsx`
- Create: `src/app/layout/SectionNav.tsx`

> This task creates many small skeletons. Each component is minimal so we can wire routes end-to-end before filling them in.

- [ ] **Step 1: Create skeleton AppShell**

`src/app/layout/AppShell.tsx`:
```tsx
import { Outlet } from "react-router";
import { Header } from "./Header";
import { useThemeEffect } from "./useThemeEffect";

export function AppShell() {
  useThemeEffect();
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  );
}
```

- [ ] **Step 2: Skeleton Header**

`src/app/layout/Header.tsx`:
```tsx
export function Header() {
  return (
    <header
      className="border-b px-6 py-4 flex items-center justify-between"
      style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}
    >
      <div className="flex items-center gap-2">
        <span className="text-2xl">📐</span>
        <span className="font-bold text-lg" style={{ color: "var(--color-primary)" }}>
          Kilometro
        </span>
      </div>
      <div className="flex items-center gap-3 text-sm">
        {/* Theme toggle and currency toggle wired in Task 7.x */}
      </div>
    </header>
  );
}
```

- [ ] **Step 3: SectionNav (Inmobiliario tabs)**

`src/app/layout/SectionNav.tsx`:
```tsx
import { NavLink } from "react-router";

const TABS = [
  { to: "/inmobiliario/calculadora", label: "Calculadora de rendimiento" },
  { to: "/inmobiliario/comparador", label: "Comparador de zonas" },
  { to: "/inmobiliario/tracker", label: "Tracker de propiedades" },
  { to: "/inmobiliario/airbnb", label: "Airbnb vs alquiler" },
];

export function SectionNav() {
  return (
    <nav
      className="border-b px-6 flex gap-1 overflow-x-auto"
      style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}
    >
      {TABS.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          className={({ isActive }) =>
            `px-4 py-3 text-sm whitespace-nowrap border-b-2 ${
              isActive
                ? "font-semibold"
                : "opacity-70 hover:opacity-100"
            }`
          }
          style={({ isActive }) =>
            isActive
              ? { borderColor: "var(--color-primary)", color: "var(--color-primary)" }
              : { borderColor: "transparent" }
          }
        >
          {tab.label}
        </NavLink>
      ))}
    </nav>
  );
}
```

- [ ] **Step 4: InmobiliarioLayout**

`src/features/inmobiliario/InmobiliarioLayout.tsx`:
```tsx
import { Outlet } from "react-router";
import { SectionNav } from "../../app/layout/SectionNav";

export function InmobiliarioLayout() {
  return (
    <>
      <SectionNav />
      <Outlet />
    </>
  );
}
```

- [ ] **Step 5: PlaceholderPage**

`src/features/inmobiliario/PlaceholderPage.tsx`:
```tsx
type Props = { titulo: string };

export function PlaceholderPage({ titulo }: Props) {
  return (
    <div className="p-8 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold">{titulo}</h1>
      <div
        className="mt-6 rounded-lg border-2 border-dashed p-12 text-center"
        style={{ borderColor: "var(--color-border)", color: "var(--color-text-soft)" }}
      >
        <div className="text-5xl mb-4">🚧</div>
        <p className="text-lg">Próximamente</p>
        <p className="text-sm mt-2 opacity-80">
          Esta herramienta está en la lista de pendientes y se construirá en una próxima iteración.
        </p>
      </div>
    </div>
  );
}
```

- [ ] **Step 6: Skeleton placeholder routes**

`src/features/inmobiliario/comparador/index.tsx`:
```tsx
import { PlaceholderPage } from "../PlaceholderPage";
export default function Comparador() {
  return <PlaceholderPage titulo="Comparador de zonas" />;
}
```

`src/features/inmobiliario/tracker/index.tsx`:
```tsx
import { PlaceholderPage } from "../PlaceholderPage";
export default function Tracker() {
  return <PlaceholderPage titulo="Tracker de propiedades" />;
}
```

`src/features/inmobiliario/airbnb/index.tsx`:
```tsx
import { PlaceholderPage } from "../PlaceholderPage";
export default function Airbnb() {
  return <PlaceholderPage titulo="Airbnb vs alquiler" />;
}
```

- [ ] **Step 7: Skeleton CalculadoraPage and ComparadorEscenarios**

`src/features/inmobiliario/calculadora/CalculadoraPage.tsx`:
```tsx
export default function CalculadoraPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">Calculadora de rendimiento</h1>
      <p style={{ color: "var(--color-text-soft)" }}>UI en construcción</p>
    </div>
  );
}
```

`src/features/inmobiliario/calculadora/ComparadorEscenarios.tsx`:
```tsx
export default function ComparadorEscenarios() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">Comparar escenarios</h1>
      <p style={{ color: "var(--color-text-soft)" }}>UI en construcción</p>
    </div>
  );
}
```

- [ ] **Step 8: Define router**

`src/app/router.tsx`:
```tsx
import { createBrowserRouter, Navigate } from "react-router";
import { AppShell } from "./layout/AppShell";
import { InmobiliarioLayout } from "../features/inmobiliario/InmobiliarioLayout";
import CalculadoraPage from "../features/inmobiliario/calculadora/CalculadoraPage";
import ComparadorEscenarios from "../features/inmobiliario/calculadora/ComparadorEscenarios";
import Comparador from "../features/inmobiliario/comparador";
import Tracker from "../features/inmobiliario/tracker";
import Airbnb from "../features/inmobiliario/airbnb";

export const router = createBrowserRouter([
  {
    element: <AppShell />,
    children: [
      { path: "/", element: <Navigate to="/inmobiliario/calculadora" replace /> },
      {
        path: "/inmobiliario",
        element: <InmobiliarioLayout />,
        children: [
          { index: true, element: <Navigate to="/inmobiliario/calculadora" replace /> },
          { path: "calculadora", element: <CalculadoraPage /> },
          { path: "calculadora/comparar", element: <ComparadorEscenarios /> },
          { path: "comparador", element: <Comparador /> },
          { path: "tracker", element: <Tracker /> },
          { path: "airbnb", element: <Airbnb /> },
        ],
      },
    ],
  },
]);
```

- [ ] **Step 9: Wire router into App**

`src/App.tsx`:
```tsx
import { RouterProvider } from "react-router";
import { router } from "./app/router";

export default function App() {
  return <RouterProvider router={router} />;
}
```

- [ ] **Step 10: Verify**

```bash
pnpm dev
# Visit http://localhost:5173
# - Should redirect to /inmobiliario/calculadora
# - Click each tab — all 4 navigate
# - Placeholders show "Próximamente"
```

- [ ] **Step 11: Commit**

```bash
git add -A
git commit -m "feat(app): router con AppShell, SectionNav, calculadora y placeholders"
```

---

### Task 6.2: Theme toggle component

**Files:**
- Create: `src/app/layout/ThemeToggle.tsx`
- Modify: `src/app/layout/Header.tsx`

- [ ] **Step 1: Implement ThemeToggle**

`src/app/layout/ThemeToggle.tsx`:
```tsx
import { useSettingsStore, type Theme } from "../stores/settings-store";

const OPTIONS: { value: Theme; label: string }[] = [
  { value: "light", label: "☀" },
  { value: "auto", label: "⚙" },
  { value: "dark", label: "🌙" },
];

export function ThemeToggle() {
  const theme = useSettingsStore((s) => s.theme);
  const setTheme = useSettingsStore((s) => s.setTheme);

  return (
    <div
      role="radiogroup"
      aria-label="Tema"
      className="inline-flex rounded-md border overflow-hidden"
      style={{ borderColor: "var(--color-border)" }}
    >
      {OPTIONS.map((opt) => (
        <button
          key={opt.value}
          role="radio"
          aria-checked={theme === opt.value}
          aria-label={opt.value}
          onClick={() => setTheme(opt.value)}
          className="px-2 py-1 text-sm"
          style={{
            background: theme === opt.value ? "var(--color-primary)" : "transparent",
            color: theme === opt.value ? "white" : "var(--color-text-soft)",
          }}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
```

- [ ] **Step 2: Add to Header**

In `src/app/layout/Header.tsx`, replace the empty controls div:
```tsx
import { ThemeToggle } from "./ThemeToggle";
// ...
<div className="flex items-center gap-3 text-sm">
  <ThemeToggle />
</div>
```

- [ ] **Step 3: Verify**

```bash
pnpm dev
# Click ☀ / ⚙ / 🌙 — colors should change immediately
```

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat(app): theme toggle (light/auto/dark)"
```

---

### Task 6.3: Currency toggle in header

**Files:**
- Create: `src/app/layout/CurrencyToggle.tsx`
- Modify: `src/app/layout/Header.tsx`

- [ ] **Step 1: Implement**

`src/app/layout/CurrencyToggle.tsx`:
```tsx
import { useSettingsStore } from "../stores/settings-store";
import type { Moneda } from "../../lib/finance/normalize";

const OPTIONS: Moneda[] = ["S/", "US$"];

export function CurrencyToggle() {
  const moneda = useSettingsStore((s) => s.monedaDisplay);
  const setMoneda = useSettingsStore((s) => s.setMonedaDisplay);
  return (
    <div
      role="radiogroup"
      aria-label="Moneda de visualización"
      className="inline-flex rounded-md border overflow-hidden text-sm"
      style={{ borderColor: "var(--color-border)" }}
    >
      {OPTIONS.map((m) => (
        <button
          key={m}
          role="radio"
          aria-checked={moneda === m}
          onClick={() => setMoneda(m)}
          className="px-2 py-1 num"
          style={{
            background: moneda === m ? "var(--color-primary)" : "transparent",
            color: moneda === m ? "white" : "var(--color-text-soft)",
          }}
        >
          {m}
        </button>
      ))}
    </div>
  );
}
```

- [ ] **Step 2: Add to Header**

`src/app/layout/Header.tsx`:
```tsx
import { ThemeToggle } from "./ThemeToggle";
import { CurrencyToggle } from "./CurrencyToggle";
// ...
<div className="flex items-center gap-3 text-sm">
  <CurrencyToggle />
  <ThemeToggle />
</div>
```

- [ ] **Step 3: Verify in browser** — **Step 4: Commit**

```bash
git add -A
git commit -m "feat(app): currency toggle (S/ ↔ US$) en header"
```

---

## Phase 7 — UI primitives

### Task 7.1: NumberInput, CurrencyInput, PercentInput

**Files:**
- Create: `src/components/ui/NumberInput.tsx`
- Create: `src/components/ui/CurrencyInput.tsx`
- Create: `src/components/ui/PercentInput.tsx`
- Create: `src/components/ui/NumberInput.test.tsx`

- [ ] **Step 1: Failing test for NumberInput**

`src/components/ui/NumberInput.test.tsx`:
```tsx
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NumberInput } from "./NumberInput";

describe("NumberInput", () => {
  it("llama onChange con número parseado", async () => {
    const onChange = vi.fn();
    render(<NumberInput label="Precio" value={0} onChange={onChange} />);
    const input = screen.getByLabelText("Precio");
    await userEvent.type(input, "1500");
    // Last call should be with 1500
    expect(onChange).toHaveBeenLastCalledWith(1500);
  });

  it("acepta decimales", async () => {
    const onChange = vi.fn();
    render(<NumberInput label="X" value={0} onChange={onChange} />);
    await userEvent.type(screen.getByLabelText("X"), "12.5");
    expect(onChange).toHaveBeenLastCalledWith(12.5);
  });
});
```

- [ ] **Step 2: Run (FAIL)**

- [ ] **Step 3: Implement NumberInput**

`src/components/ui/NumberInput.tsx`:
```tsx
import { useId } from "react";

type Props = {
  label: string;
  value: number;
  onChange: (n: number) => void;
  step?: number;
  min?: number;
  max?: number;
  suffix?: string;
  disabled?: boolean;
};

export function NumberInput({ label, value, onChange, step, min, max, suffix, disabled }: Props) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-xs uppercase tracking-wide opacity-70">
        {label}
      </label>
      <div className="flex items-center gap-1">
        <input
          id={id}
          type="number"
          inputMode="decimal"
          value={Number.isFinite(value) ? value : ""}
          step={step ?? "any"}
          min={min}
          max={max}
          disabled={disabled}
          onChange={(e) => {
            const v = e.target.value;
            onChange(v === "" ? 0 : Number(v));
          }}
          className="w-full px-3 py-2 rounded-md border bg-transparent num"
          style={{ borderColor: "var(--color-border)", color: "var(--color-text)" }}
        />
        {suffix && <span className="text-sm opacity-70">{suffix}</span>}
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Implement CurrencyInput**

`src/components/ui/CurrencyInput.tsx`:
```tsx
import { NumberInput } from "./NumberInput";
import type { Moneda } from "../../lib/finance/normalize";

type Props = {
  label: string;
  value: number;
  onChange: (n: number) => void;
  moneda: Moneda;
  disabled?: boolean;
};

export function CurrencyInput({ label, value, onChange, moneda, disabled }: Props) {
  return <NumberInput label={label} value={value} onChange={onChange} suffix={moneda} disabled={disabled} />;
}
```

- [ ] **Step 5: Implement PercentInput**

`src/components/ui/PercentInput.tsx`:
```tsx
import { NumberInput } from "./NumberInput";

type Props = {
  label: string;
  /** Valor decimal: 0.20 = 20%. */
  value: number;
  onChange: (decimal: number) => void;
  disabled?: boolean;
};

/** Internamente trabaja en escala 0–100, pero devuelve 0–1. */
export function PercentInput({ label, value, onChange, disabled }: Props) {
  return (
    <NumberInput
      label={label}
      value={Math.round(value * 10000) / 100}
      onChange={(pct) => onChange(pct / 100)}
      step={0.1}
      suffix="%"
      disabled={disabled}
    />
  );
}
```

- [ ] **Step 6: Run tests (PASS)** — **Step 7: Commit**

```bash
git add -A
git commit -m "feat(ui): NumberInput, CurrencyInput, PercentInput"
```

---

### Task 7.2: ToggleGroup, Switch, Slider

**Files:**
- Create: `src/components/ui/ToggleGroup.tsx`
- Create: `src/components/ui/Switch.tsx`
- Create: `src/components/ui/Slider.tsx`

- [ ] **Step 1: Implement ToggleGroup**

`src/components/ui/ToggleGroup.tsx`:
```tsx
type Option<T extends string> = { value: T; label: string };

type Props<T extends string> = {
  label: string;
  value: T;
  options: Option<T>[];
  onChange: (v: T) => void;
};

export function ToggleGroup<T extends string>({ label, value, options, onChange }: Props<T>) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs uppercase tracking-wide opacity-70">{label}</span>
      <div
        role="radiogroup"
        aria-label={label}
        className="inline-flex rounded-md border overflow-hidden"
        style={{ borderColor: "var(--color-border)" }}
      >
        {options.map((opt) => (
          <button
            key={opt.value}
            role="radio"
            aria-checked={value === opt.value}
            onClick={() => onChange(opt.value)}
            className="px-3 py-2 text-sm flex-1"
            style={{
              background: value === opt.value ? "var(--color-primary)" : "transparent",
              color: value === opt.value ? "white" : "var(--color-text-soft)",
            }}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Implement Switch**

`src/components/ui/Switch.tsx`:
```tsx
import { useId } from "react";

type Props = { label: string; value: boolean; onChange: (b: boolean) => void };

export function Switch({ label, value, onChange }: Props) {
  const id = useId();
  return (
    <label htmlFor={id} className="flex items-center gap-2 cursor-pointer text-sm">
      <input
        id={id}
        type="checkbox"
        checked={value}
        onChange={(e) => onChange(e.target.checked)}
        className="w-4 h-4"
      />
      <span>{label}</span>
    </label>
  );
}
```

- [ ] **Step 3: Implement Slider** _(uses native range input — sufficient for MVP)_

`src/components/ui/Slider.tsx`:
```tsx
import { useId } from "react";

type Props = {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (n: number) => void;
  format?: (n: number) => string;
};

export function Slider({ label, value, min, max, step, onChange, format }: Props) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between items-baseline">
        <label htmlFor={id} className="text-xs uppercase tracking-wide opacity-70">
          {label}
        </label>
        <span className="text-sm num">{format ? format(value) : value}</span>
      </div>
      <input
        id={id}
        type="range"
        value={value}
        min={min}
        max={max}
        step={step ?? 1}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full"
        style={{ accentColor: "var(--color-primary)" }}
      />
    </div>
  );
}
```

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat(ui): ToggleGroup, Switch, Slider"
```

---

### Task 7.3: Section (collapsible card) and Chip

**Files:**
- Create: `src/components/ui/Section.tsx`
- Create: `src/components/ui/Chip.tsx`
- Create: `src/components/ui/Button.tsx`

- [ ] **Step 1: Implement Section**

`src/components/ui/Section.tsx`:
```tsx
import { useState, type ReactNode } from "react";

type Props = {
  title: string;
  icon?: string;
  defaultOpen?: boolean;
  children: ReactNode;
};

export function Section({ title, icon, defaultOpen = true, children }: Props) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section
      className="rounded-lg border"
      style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full px-4 py-3 flex items-center justify-between text-left"
      >
        <span className="font-semibold">
          {icon && <span className="mr-2">{icon}</span>}
          {title}
        </span>
        <span aria-hidden className="opacity-60">{open ? "▾" : "▸"}</span>
      </button>
      {open && <div className="px-4 pb-4 space-y-3">{children}</div>}
    </section>
  );
}
```

- [ ] **Step 2: Implement Chip**

`src/components/ui/Chip.tsx`:
```tsx
import type { ReactNode } from "react";

type Props = {
  active?: boolean;
  selected?: boolean;
  modified?: boolean;
  onClick?: () => void;
  children: ReactNode;
};

export function Chip({ active, selected, modified, onClick, children }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="px-3 py-1.5 rounded-full text-sm border whitespace-nowrap"
      style={{
        borderColor: active ? "var(--color-primary)" : "var(--color-border)",
        background: selected ? "var(--color-primary)" : "var(--color-surface)",
        color: selected ? "white" : "var(--color-text)",
      }}
    >
      {children}
      {active && !selected && " ✓"}
      {modified && <span className="ml-1" aria-label="modificado">●</span>}
    </button>
  );
}
```

- [ ] **Step 3: Implement Button**

`src/components/ui/Button.tsx`:
```tsx
import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "ghost";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant };

export function Button({ variant = "primary", className = "", style, ...rest }: Props) {
  const base =
    "px-4 py-2 rounded-md text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed";
  const styleByVariant: Record<Variant, React.CSSProperties> = {
    primary: { background: "var(--color-primary)", color: "white" },
    secondary: { background: "var(--color-accent-warm)", color: "white" },
    ghost: { background: "transparent", color: "var(--color-text)", border: "1px solid var(--color-border)" },
  };
  return <button className={`${base} ${className}`} style={{ ...styleByVariant[variant], ...style }} {...rest} />;
}
```

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat(ui): Section, Chip, Button primitives"
```

---

## Phase 8 — Calculadora store + sections

### Task 8.1: Calculadora store with active inputs and reactive outputs

**Files:**
- Create: `src/features/inmobiliario/calculadora/store.ts`
- Create: `src/features/inmobiliario/calculadora/store.test.ts`

- [ ] **Step 1: Failing tests**

```ts
import { describe, it, expect, beforeEach } from "vitest";
import { useCalcStore } from "./store";
import { calcInputsDefault } from "./defaults";

describe("calc store", () => {
  beforeEach(() => {
    useCalcStore.setState(useCalcStore.getInitialState(), true);
  });

  it("default inputs match defaults", () => {
    expect(useCalcStore.getState().inputs).toEqual(calcInputsDefault);
  });

  it("setInput actualiza un campo", () => {
    useCalcStore.getState().setInput("precio", 100_000);
    expect(useCalcStore.getState().inputs.precio).toBe(100_000);
  });

  it("setInputs reemplaza todos los inputs", () => {
    useCalcStore.getState().setInputs({ ...calcInputsDefault, precio: 200_000 });
    expect(useCalcStore.getState().inputs.precio).toBe(200_000);
  });

  it("reset restaura defaults", () => {
    useCalcStore.getState().setInput("precio", 999);
    useCalcStore.getState().reset();
    expect(useCalcStore.getState().inputs).toEqual(calcInputsDefault);
  });
});
```

- [ ] **Step 2: Run (FAIL)**

- [ ] **Step 3: Implement**

`src/features/inmobiliario/calculadora/store.ts`:
```ts
import { create } from "zustand";
import type { CalcInputs } from "./types";
import { calcInputsDefault } from "./defaults";

type State = {
  inputs: CalcInputs;
  setInput: <K extends keyof CalcInputs>(key: K, value: CalcInputs[K]) => void;
  setInputs: (inputs: CalcInputs) => void;
  reset: () => void;
};

export const useCalcStore = create<State>((set) => ({
  inputs: calcInputsDefault,
  setInput: (key, value) => set((s) => ({ inputs: { ...s.inputs, [key]: value } })),
  setInputs: (inputs) => set({ inputs }),
  reset: () => set({ inputs: calcInputsDefault }),
}));
```

- [ ] **Step 4: Run (PASS)** — **Step 5: Commit**

```bash
git add -A
git commit -m "feat(calculadora): store de inputs activos"
```

---

### Task 8.2: PropiedadSection

**Files:**
- Create: `src/features/inmobiliario/calculadora/components/PropiedadSection.tsx`

- [ ] **Step 1: Implement**

```tsx
import { Section } from "../../../../components/ui/Section";
import { CurrencyInput } from "../../../../components/ui/CurrencyInput";
import { ToggleGroup } from "../../../../components/ui/ToggleGroup";
import { PercentInput } from "../../../../components/ui/PercentInput";
import { NumberInput } from "../../../../components/ui/NumberInput";
import { useCalcStore } from "../store";
import { useSettingsStore } from "../../../../app/stores/settings-store";

export function PropiedadSection() {
  const inputs = useCalcStore((s) => s.inputs);
  const setInput = useCalcStore((s) => s.setInput);
  const setInputs = useCalcStore((s) => s.setInputs);
  const tipoCambioGlobal = useSettingsStore((s) => s.tipoCambio);

  return (
    <Section title="Propiedad" icon="🏠">
      <div className="grid grid-cols-2 gap-3">
        <CurrencyInput
          label="Precio de compra"
          value={inputs.precio}
          onChange={(v) => setInput("precio", v)}
          moneda={inputs.monedaPrecio}
        />
        <ToggleGroup
          label="Moneda"
          value={inputs.monedaPrecio}
          options={[
            { value: "S/", label: "S/" },
            { value: "US$", label: "US$" },
          ]}
          onChange={(v) => setInput("monedaPrecio", v)}
        />
        <ToggleGroup
          label="Tipo"
          value={inputs.tipoInmueble}
          options={[
            { value: "usado", label: "Usado" },
            { value: "nuevo", label: "Nuevo" },
          ]}
          onChange={(v) => setInput("tipoInmueble", v)}
        />
        <PercentInput
          label="Autoavalúo (% del precio)"
          value={inputs.autoavaluoPct}
          onChange={(v) => setInput("autoavaluoPct", v)}
        />
      </div>
      <div className="pt-2 border-t" style={{ borderColor: "var(--color-border)" }}>
        <NumberInput
          label="Tipo de cambio S/ por US$"
          value={inputs.tipoCambio}
          onChange={(v) => {
            // mantenemos en sync con el global por conveniencia; el escenario guarda su snapshot
            setInputs({ ...inputs, tipoCambio: v });
          }}
        />
        <p className="text-xs opacity-70 mt-1">
          Default global: {tipoCambioGlobal.toFixed(2)}
        </p>
      </div>
    </Section>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add -A
git commit -m "feat(calculadora): PropiedadSection"
```

---

### Task 8.3: CostosCierreSection (auto-calc + override)

**Files:**
- Create: `src/features/inmobiliario/calculadora/components/CostosCierreSection.tsx`

> Para mantener UX limpio: la sección está cerrada por default. Cuando se abre, muestra cada costo con el valor calculado (read-only) y un toggle "Editar manualmente" que reemplaza el valor con un NumberInput editable.

- [ ] **Step 1: Implement**

```tsx
import { Section } from "../../../../components/ui/Section";
import { Switch } from "../../../../components/ui/Switch";
import { NumberInput } from "../../../../components/ui/NumberInput";
import { useCalcStore } from "../store";
import { calcular } from "../../../../lib/finance/calcular";
import { fmtSoles } from "../../../../lib/format/format";

type CostoOverrideKey =
  | "alcabalaOverride"
  | "notariaOverride"
  | "sunarpOverride"
  | "igvOverride";

type CostoRowProps = {
  label: string;
  computed: number;
  overrideKey: CostoOverrideKey;
  override: number | null;
  onSetOverride: (v: number | null) => void;
};

function CostoRow({ label, computed, override, onSetOverride }: CostoRowProps) {
  const editing = override !== null;
  return (
    <div className="flex items-center justify-between gap-3 py-1">
      <span className="text-sm">{label}</span>
      <div className="flex items-center gap-3">
        {editing ? (
          <NumberInput
            label=""
            value={override ?? 0}
            onChange={(v) => onSetOverride(v)}
          />
        ) : (
          <span className="text-sm num opacity-80">{fmtSoles(computed)}</span>
        )}
        <Switch
          label={editing ? "Editar" : "Auto"}
          value={editing}
          onChange={(b) => onSetOverride(b ? computed : null)}
        />
      </div>
    </div>
  );
}

export function CostosCierreSection() {
  const inputs = useCalcStore((s) => s.inputs);
  const setInput = useCalcStore((s) => s.setInput);
  const out = calcular(inputs);
  const c = out.costosCierre;

  return (
    <Section title="Costos de cierre" icon="💰" defaultOpen={false}>
      <CostoRow
        label="Alcabala"
        computed={c.alcabala}
        overrideKey="alcabalaOverride"
        override={inputs.alcabalaOverride}
        onSetOverride={(v) => setInput("alcabalaOverride", v)}
      />
      <CostoRow
        label="Notaría"
        computed={c.notaria}
        overrideKey="notariaOverride"
        override={inputs.notariaOverride}
        onSetOverride={(v) => setInput("notariaOverride", v)}
      />
      <CostoRow
        label="SUNARP (registros)"
        computed={c.sunarp}
        overrideKey="sunarpOverride"
        override={inputs.sunarpOverride}
        onSetOverride={(v) => setInput("sunarpOverride", v)}
      />
      <CostoRow
        label={inputs.tipoInmueble === "nuevo" ? "IGV (50% del valor × 18%)" : "IGV"}
        computed={c.igv}
        overrideKey="igvOverride"
        override={inputs.igvOverride}
        onSetOverride={(v) => setInput("igvOverride", v)}
      />
      <div className="flex items-center justify-between py-1">
        <Switch
          label="Comisión inmobiliaria 3% + IGV"
          value={inputs.comisionInmobiliaria}
          onChange={(b) => setInput("comisionInmobiliaria", b)}
        />
        <span className="text-sm num opacity-80">{fmtSoles(c.comisionInmobiliaria)}</span>
      </div>
      <div className="flex items-center justify-between py-1">
        <span className="text-sm">Tasación</span>
        <NumberInput
          label=""
          value={inputs.tasacionSoles}
          onChange={(v) => setInput("tasacionSoles", v)}
        />
      </div>
      <div className="flex items-center justify-between py-1 opacity-70">
        <span className="text-sm">ITF (0.005%)</span>
        <span className="text-sm num">{fmtSoles(c.itf)}</span>
      </div>
      <div
        className="flex items-center justify-between font-semibold pt-2 border-t mt-2"
        style={{ borderColor: "var(--color-border)" }}
      >
        <span>Total</span>
        <span className="num">{fmtSoles(c.total)}</span>
      </div>
    </Section>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add -A
git commit -m "feat(calculadora): CostosCierreSection con overrides editables"
```

---

### Task 8.4: FinanciamientoSection

**Files:**
- Create: `src/features/inmobiliario/calculadora/components/FinanciamientoSection.tsx`

- [ ] **Step 1: Implement**

```tsx
import { Section } from "../../../../components/ui/Section";
import { Switch } from "../../../../components/ui/Switch";
import { Slider } from "../../../../components/ui/Slider";
import { PercentInput } from "../../../../components/ui/PercentInput";
import { NumberInput } from "../../../../components/ui/NumberInput";
import { useCalcStore } from "../store";
import { calcular } from "../../../../lib/finance/calcular";
import { fmtSoles, fmtPercent } from "../../../../lib/format/format";

export function FinanciamientoSection() {
  const inputs = useCalcStore((s) => s.inputs);
  const setInput = useCalcStore((s) => s.setInput);
  const out = calcular(inputs);

  return (
    <Section title="Financiamiento" icon="🏦">
      <Switch
        label="Compra al contado (sin hipoteca)"
        value={inputs.alContado}
        onChange={(b) => setInput("alContado", b)}
      />
      <div
        className="grid grid-cols-2 gap-3"
        style={{ opacity: inputs.alContado ? 0.4 : 1, pointerEvents: inputs.alContado ? "none" : "auto" }}
      >
        <Slider
          label="Cuota inicial"
          value={Math.round(inputs.inicialPct * 100)}
          min={0}
          max={100}
          step={1}
          onChange={(v) => setInput("inicialPct", v / 100)}
          format={(v) => `${v}%`}
        />
        <PercentInput
          label="TEA"
          value={inputs.teaPct}
          onChange={(v) => setInput("teaPct", v)}
        />
        <NumberInput
          label="Plazo (años)"
          value={inputs.plazoAnios}
          onChange={(v) => setInput("plazoAnios", Math.max(1, Math.floor(v)))}
          step={1}
          min={1}
          max={40}
        />
      </div>
      <div
        className="text-sm grid grid-cols-3 gap-3 pt-2 border-t"
        style={{ borderColor: "var(--color-border)" }}
      >
        <div>
          <div className="text-xs uppercase opacity-70">Crédito</div>
          <div className="num">{fmtSoles(out.credito)}</div>
        </div>
        <div>
          <div className="text-xs uppercase opacity-70">Cuota mensual</div>
          <div className="num font-semibold">{fmtSoles(out.cuotaMensual)}</div>
        </div>
        <div>
          <div className="text-xs uppercase opacity-70">Total intereses</div>
          <div className="num">{fmtSoles(out.totalInteresesPlazo)}</div>
        </div>
      </div>
      <p className="text-xs opacity-60">TEA actual: {fmtPercent(inputs.teaPct)}</p>
    </Section>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add -A
git commit -m "feat(calculadora): FinanciamientoSection con cuota en vivo"
```

---

### Task 8.5: AlquilerSection

**Files:**
- Create: `src/features/inmobiliario/calculadora/components/AlquilerSection.tsx`

- [ ] **Step 1: Implement**

```tsx
import { Section } from "../../../../components/ui/Section";
import { CurrencyInput } from "../../../../components/ui/CurrencyInput";
import { PercentInput } from "../../../../components/ui/PercentInput";
import { useCalcStore } from "../store";

export function AlquilerSection() {
  const inputs = useCalcStore((s) => s.inputs);
  const setInput = useCalcStore((s) => s.setInput);
  return (
    <Section title="Alquiler" icon="🏘️">
      <div className="grid grid-cols-2 gap-3">
        <CurrencyInput
          label="Renta mensual"
          value={inputs.rentaMensualSoles}
          onChange={(v) => setInput("rentaMensualSoles", v)}
          moneda="S/"
        />
        <PercentInput
          label="Vacancia anual"
          value={inputs.vacanciaPct}
          onChange={(v) => setInput("vacanciaPct", v)}
        />
      </div>
    </Section>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add -A
git commit -m "feat(calculadora): AlquilerSection"
```

---

### Task 8.6: GastosSection

**Files:**
- Create: `src/features/inmobiliario/calculadora/components/GastosSection.tsx`

- [ ] **Step 1: Implement**

```tsx
import { Section } from "../../../../components/ui/Section";
import { CurrencyInput } from "../../../../components/ui/CurrencyInput";
import { Switch } from "../../../../components/ui/Switch";
import { NumberInput } from "../../../../components/ui/NumberInput";
import { useCalcStore } from "../store";
import { calcular } from "../../../../lib/finance/calcular";
import { fmtSoles } from "../../../../lib/format/format";
import { aSoles } from "../../../../lib/finance/normalize";
import { estimarPredialMensual } from "../../../../lib/peru/predial";
import { estimarArbitriosMensual } from "../../../../lib/peru/arbitrios";
import type { CalcInputs } from "../types";

const SEGURO_FACTOR_ANUAL = 0.0005;

function precioSolesOf(i: CalcInputs): number {
  return aSoles(i.precio, i.monedaPrecio, i.tipoCambio);
}
function estimarPredialDe(i: CalcInputs): number {
  return estimarPredialMensual(precioSolesOf(i) * i.autoavaluoPct);
}
function estimarArbitriosDe(i: CalcInputs): number {
  return estimarArbitriosMensual(precioSolesOf(i));
}
function estimarSeguroDe(i: CalcInputs): number {
  return (precioSolesOf(i) * SEGURO_FACTOR_ANUAL) / 12;
}

type RowProps = {
  label: string;
  computed: number;
  override: number | null;
  onChange: (v: number | null) => void;
};

function GastoRow({ label, computed, override, onChange }: RowProps) {
  const editing = override !== null;
  return (
    <div className="flex items-center justify-between gap-3 py-1">
      <span className="text-sm">{label}</span>
      <div className="flex items-center gap-3">
        {editing ? (
          <NumberInput label="" value={override ?? 0} onChange={(v) => onChange(v)} />
        ) : (
          <span className="text-sm num opacity-80">{fmtSoles(computed)}</span>
        )}
        <Switch
          label={editing ? "Editar" : "Auto"}
          value={editing}
          onChange={(b) => onChange(b ? computed : null)}
        />
      </div>
    </div>
  );
}

export function GastosSection() {
  const inputs = useCalcStore((s) => s.inputs);
  const setInput = useCalcStore((s) => s.setInput);
  const out = calcular(inputs);

  return (
    <Section title="Gastos operativos mensuales" icon="🔧" defaultOpen={false}>
      <div className="grid grid-cols-2 gap-3">
        <CurrencyInput
          label="Mantenimiento / HOA"
          value={inputs.mantenimientoSoles}
          onChange={(v) => setInput("mantenimientoSoles", v)}
          moneda="S/"
        />
        <CurrencyInput
          label="Otros"
          value={inputs.otrosGastosSoles}
          onChange={(v) => setInput("otrosGastosSoles", v)}
          moneda="S/"
        />
      </div>
      <GastoRow
        label="Predial mensual"
        computed={estimarPredialDe(inputs)}
        override={inputs.predialMensualOverride}
        onChange={(v) => setInput("predialMensualOverride", v)}
      />
      <GastoRow
        label="Arbitrios mensual"
        computed={estimarArbitriosDe(inputs)}
        override={inputs.arbitriosMensualOverride}
        onChange={(v) => setInput("arbitriosMensualOverride", v)}
      />
      <GastoRow
        label="Seguro multi-riesgo mensual"
        computed={estimarSeguroDe(inputs)}
        override={inputs.seguroMensualOverride}
        onChange={(v) => setInput("seguroMensualOverride", v)}
      />
      <div
        className="flex justify-between font-semibold pt-2 border-t mt-2"
        style={{ borderColor: "var(--color-border)" }}
      >
        <span>Total mensual</span>
        <span className="num">{fmtSoles(out.gastosMensualesTotal)}</span>
      </div>
    </Section>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add -A
git commit -m "feat(calculadora): GastosSection con auto-estimación + overrides"
```

---

## Phase 9 — Resultados panel + page wiring

### Task 9.1: ResultadoHero and ResultadoSecundario

**Files:**
- Create: `src/features/inmobiliario/calculadora/components/ResultadoHero.tsx`
- Create: `src/features/inmobiliario/calculadora/components/ResultadoSecundario.tsx`

- [ ] **Step 1: Implement ResultadoHero**

`src/features/inmobiliario/calculadora/components/ResultadoHero.tsx`:
```tsx
type Tone = "primary" | "warm" | "yellow";

type Props = {
  label: string;
  value: string;
  tone: Tone;
};

const toneStyle: Record<Tone, React.CSSProperties> = {
  primary: { background: "linear-gradient(135deg, var(--color-primary), var(--color-primary-hover))", color: "white" },
  warm: { background: "linear-gradient(135deg, var(--color-accent-warm), var(--color-accent-warm-hover))", color: "white" },
  yellow: { background: "var(--color-accent-yellow)", color: "#5a3d00" },
};

export function ResultadoHero({ label, value, tone }: Props) {
  return (
    <div
      className="rounded-xl p-4 shadow-sm"
      style={toneStyle[tone]}
      aria-live="polite"
    >
      <div className="text-xs uppercase tracking-wide opacity-85 font-semibold">{label}</div>
      <div className="text-2xl font-bold num mt-1">{value}</div>
    </div>
  );
}
```

- [ ] **Step 2: Implement ResultadoSecundario**

`src/features/inmobiliario/calculadora/components/ResultadoSecundario.tsx`:
```tsx
type Props = { label: string; value: string };

export function ResultadoSecundario({ label, value }: Props) {
  return (
    <div className="flex justify-between py-2 border-b" style={{ borderColor: "var(--color-border)" }}>
      <span className="text-sm opacity-80">{label}</span>
      <span className="text-sm num font-semibold">{value}</span>
    </div>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat(calculadora): ResultadoHero y ResultadoSecundario"
```

---

### Task 9.2: ResultadosPanel

**Files:**
- Create: `src/features/inmobiliario/calculadora/components/ResultadosPanel.tsx`

- [ ] **Step 1: Implement**

```tsx
import { useCalcStore } from "../store";
import { calcular } from "../../../../lib/finance/calcular";
import { fmtSoles, fmtDolares, fmtPercent, fmtAnios } from "../../../../lib/format/format";
import { useSettingsStore } from "../../../../app/stores/settings-store";
import { ResultadoHero } from "./ResultadoHero";
import { ResultadoSecundario } from "./ResultadoSecundario";

function fmtMoney(soles: number, moneda: "S/" | "US$", tc: number): string {
  return moneda === "S/" ? fmtSoles(soles) : fmtDolares(soles / tc);
}

export function ResultadosPanel() {
  const inputs = useCalcStore((s) => s.inputs);
  const moneda = useSettingsStore((s) => s.monedaDisplay);
  const out = calcular(inputs);
  const tc = inputs.tipoCambio;

  return (
    <aside
      className="lg:sticky lg:top-4 self-start space-y-3"
      aria-label="Resultados de la calculadora"
    >
      <ResultadoHero label="Yield neto" value={fmtPercent(out.yieldNeto)} tone="primary" />
      <ResultadoHero label="Cash-on-cash" value={fmtPercent(out.cashOnCash)} tone="warm" />
      <ResultadoHero label="Cashflow / mes" value={fmtMoney(out.cashflowMensual, moneda, tc)} tone="yellow" />

      <div
        className="rounded-lg border p-4"
        style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}
      >
        <ResultadoSecundario label="Yield bruto" value={fmtPercent(out.yieldBruto)} />
        <ResultadoSecundario label="Cap rate" value={fmtPercent(out.capRate)} />
        <ResultadoSecundario label="Inversión inicial" value={fmtMoney(out.inversionInicial, moneda, tc)} />
        <ResultadoSecundario label="Costos de cierre" value={fmtMoney(out.costosCierre.total, moneda, tc)} />
        <ResultadoSecundario label="Cuota hipoteca" value={fmtMoney(out.cuotaMensual, moneda, tc)} />
        <ResultadoSecundario label="Cashflow anual" value={fmtMoney(out.cashflowAnual, moneda, tc)} />
        <ResultadoSecundario label="Payback simple" value={fmtAnios(out.paybackAnios)} />
        <ResultadoSecundario label="Multiplicador alquiler" value={out.multiplicadorAlquiler.toFixed(1)} />
      </div>
    </aside>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add -A
git commit -m "feat(calculadora): ResultadosPanel (hero + secundarios)"
```

---

### Task 9.3: Wire CalculadoraPage with two-column layout

**Files:**
- Modify: `src/features/inmobiliario/calculadora/CalculadoraPage.tsx`

- [ ] **Step 1: Replace**

```tsx
import { PropiedadSection } from "./components/PropiedadSection";
import { CostosCierreSection } from "./components/CostosCierreSection";
import { FinanciamientoSection } from "./components/FinanciamientoSection";
import { AlquilerSection } from "./components/AlquilerSection";
import { GastosSection } from "./components/GastosSection";
import { ResultadosPanel } from "./components/ResultadosPanel";

export default function CalculadoraPage() {
  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Calculadora de rendimiento</h1>
      {/* ChipBar lo agregamos en Phase 10 */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.7fr_1fr] gap-6">
        <div className="space-y-3">
          <PropiedadSection />
          <CostosCierreSection />
          <FinanciamientoSection />
          <AlquilerSection />
          <GastosSection />
        </div>
        <ResultadosPanel />
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verify in browser**

```bash
pnpm dev
# Visit /inmobiliario/calculadora
# - Layout 2 columnas en desktop, una columna en mobile
# - Cambiar inputs actualiza resultados en vivo
# - Toggle nuevo/usado cambia IGV en costos
# - Toggle "al contado" pone cuota en 0
```

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat(calculadora): wire CalculadoraPage con layout 2 columnas y live calc"
```

---

## Phase 10 — Escenarios store, ChipBar, save/load

### Task 10.1: Escenarios store with localStorage persist

**Files:**
- Create: `src/features/inmobiliario/calculadora/escenarios-store.ts`
- Create: `src/features/inmobiliario/calculadora/escenarios-store.test.ts`

- [ ] **Step 1: Failing tests**

```ts
import { describe, it, expect, beforeEach } from "vitest";
import { useEscenariosStore } from "./escenarios-store";
import { calcInputsDefault } from "./defaults";

describe("escenarios-store", () => {
  beforeEach(() => {
    localStorage.clear();
    useEscenariosStore.setState(useEscenariosStore.getInitialState(), true);
  });

  it("agregar escenario", () => {
    const id = useEscenariosStore.getState().crear("Surco 320k", calcInputsDefault);
    const e = useEscenariosStore.getState().escenarios.find((x) => x.id === id);
    expect(e?.nombre).toBe("Surco 320k");
  });

  it("renombrar", () => {
    const id = useEscenariosStore.getState().crear("Surco", calcInputsDefault);
    useEscenariosStore.getState().renombrar(id, "Surco 320k");
    expect(useEscenariosStore.getState().escenarios[0].nombre).toBe("Surco 320k");
  });

  it("actualizar inputs", () => {
    const id = useEscenariosStore.getState().crear("Surco", calcInputsDefault);
    useEscenariosStore.getState().actualizar(id, { ...calcInputsDefault, precio: 999 });
    expect(useEscenariosStore.getState().escenarios[0].inputs.precio).toBe(999);
  });

  it("eliminar", () => {
    const id = useEscenariosStore.getState().crear("Surco", calcInputsDefault);
    useEscenariosStore.getState().eliminar(id);
    expect(useEscenariosStore.getState().escenarios).toHaveLength(0);
  });

  it("toggleSeleccion + multi-select para comparar", () => {
    const a = useEscenariosStore.getState().crear("A", calcInputsDefault);
    const b = useEscenariosStore.getState().crear("B", calcInputsDefault);
    useEscenariosStore.getState().toggleSeleccion(a);
    useEscenariosStore.getState().toggleSeleccion(b);
    expect(useEscenariosStore.getState().seleccionIds).toEqual([a, b]);
  });
});
```

- [ ] **Step 2: Run (FAIL)**

- [ ] **Step 3: Implement**

`src/features/inmobiliario/calculadora/escenarios-store.ts`:
```ts
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { nanoid } from "nanoid";
import type { CalcInputs } from "./types";

export type Escenario = {
  id: string;
  nombre: string;
  creadoEn: number;
  actualizadoEn: number;
  inputs: CalcInputs;
};

type State = {
  escenarios: Escenario[];
  activoId: string | null;       // escenario cargado actualmente
  seleccionIds: string[];        // multi-select para comparar
  crear: (nombre: string, inputs: CalcInputs) => string;
  actualizar: (id: string, inputs: CalcInputs) => void;
  renombrar: (id: string, nombre: string) => void;
  eliminar: (id: string) => void;
  setActivo: (id: string | null) => void;
  toggleSeleccion: (id: string) => void;
  limpiarSeleccion: () => void;
};

export const useEscenariosStore = create<State>()(
  persist(
    (set) => ({
      escenarios: [],
      activoId: null,
      seleccionIds: [],
      crear: (nombre, inputs) => {
        const id = nanoid(8);
        const now = Date.now();
        set((s) => ({
          escenarios: [
            ...s.escenarios,
            { id, nombre, creadoEn: now, actualizadoEn: now, inputs },
          ],
          activoId: id,
        }));
        return id;
      },
      actualizar: (id, inputs) =>
        set((s) => ({
          escenarios: s.escenarios.map((e) =>
            e.id === id ? { ...e, inputs, actualizadoEn: Date.now() } : e,
          ),
        })),
      renombrar: (id, nombre) =>
        set((s) => ({
          escenarios: s.escenarios.map((e) => (e.id === id ? { ...e, nombre } : e)),
        })),
      eliminar: (id) =>
        set((s) => ({
          escenarios: s.escenarios.filter((e) => e.id !== id),
          activoId: s.activoId === id ? null : s.activoId,
          seleccionIds: s.seleccionIds.filter((sid) => sid !== id),
        })),
      setActivo: (id) => set({ activoId: id }),
      toggleSeleccion: (id) =>
        set((s) => ({
          seleccionIds: s.seleccionIds.includes(id)
            ? s.seleccionIds.filter((x) => x !== id)
            : [...s.seleccionIds, id],
        })),
      limpiarSeleccion: () => set({ seleccionIds: [] }),
    }),
    { name: "kilometro:inmobiliario:calculadora:escenarios" },
  ),
);
```

- [ ] **Step 4: Run (PASS)** — **Step 5: Commit**

```bash
git add -A
git commit -m "feat(calculadora): escenarios store con persistencia"
```

---

### Task 10.2: ChipBar with chips + save/save-as + comparar

**Files:**
- Create: `src/features/inmobiliario/calculadora/components/ChipBar.tsx`
- Modify: `src/features/inmobiliario/calculadora/CalculadoraPage.tsx`

- [ ] **Step 1: Implement**

```tsx
import { useNavigate } from "react-router";
import { useCalcStore } from "../store";
import { useEscenariosStore } from "../escenarios-store";
import { Chip } from "../../../../components/ui/Chip";
import { Button } from "../../../../components/ui/Button";

function isModified(activo: { inputs: unknown } | undefined, current: unknown): boolean {
  if (!activo) return false;
  return JSON.stringify(activo.inputs) !== JSON.stringify(current);
}

export function ChipBar() {
  const inputs = useCalcStore((s) => s.inputs);
  const setInputs = useCalcStore((s) => s.setInputs);
  const reset = useCalcStore((s) => s.reset);

  const escenarios = useEscenariosStore((s) => s.escenarios);
  const activoId = useEscenariosStore((s) => s.activoId);
  const seleccionIds = useEscenariosStore((s) => s.seleccionIds);
  const crear = useEscenariosStore((s) => s.crear);
  const actualizar = useEscenariosStore((s) => s.actualizar);
  const renombrar = useEscenariosStore((s) => s.renombrar);
  const eliminar = useEscenariosStore((s) => s.eliminar);
  const setActivo = useEscenariosStore((s) => s.setActivo);
  const toggle = useEscenariosStore((s) => s.toggleSeleccion);

  const activo = escenarios.find((e) => e.id === activoId);
  const modificado = isModified(activo, inputs);
  const navigate = useNavigate();

  const onNuevo = () => {
    setActivo(null);
    reset();
  };

  const onCargar = (id: string) => {
    const e = escenarios.find((x) => x.id === id);
    if (!e) return;
    setActivo(id);
    setInputs(e.inputs);
  };

  const onGuardar = () => {
    if (activoId) {
      actualizar(activoId, inputs);
    } else {
      const nombre = prompt("Nombre del escenario:");
      if (nombre) crear(nombre, inputs);
    }
  };

  const onGuardarComo = () => {
    const nombre = prompt("Nombre del nuevo escenario:");
    if (nombre) crear(nombre, inputs);
  };

  const onRenombrar = (id: string) => {
    const actual = escenarios.find((e) => e.id === id);
    if (!actual) return;
    const nombre = prompt("Nuevo nombre:", actual.nombre);
    if (nombre) renombrar(id, nombre);
  };

  const onEliminar = (id: string) => {
    if (confirm("¿Eliminar este escenario?")) eliminar(id);
  };

  const onComparar = () => {
    if (seleccionIds.length < 2) return;
    navigate(`/inmobiliario/calculadora/comparar?ids=${seleccionIds.join(",")}`);
  };

  return (
    <div className="flex items-center gap-2 flex-wrap mb-4">
      <Button variant="ghost" onClick={onNuevo}>+ Nuevo</Button>
      {escenarios.map((e) => (
        <span key={e.id} className="inline-flex items-center gap-1">
          <Chip
            active={e.id === activoId}
            selected={seleccionIds.includes(e.id)}
            modified={e.id === activoId && modificado}
            onClick={() => onCargar(e.id)}
          >
            {e.nombre}
          </Chip>
          <button
            type="button"
            aria-label={`Comparar ${e.nombre}`}
            title="Comparar"
            className="text-xs px-1 opacity-60 hover:opacity-100"
            onClick={() => toggle(e.id)}
          >
            {seleccionIds.includes(e.id) ? "☑" : "☐"}
          </button>
          <button
            type="button"
            aria-label={`Renombrar ${e.nombre}`}
            title="Renombrar"
            className="text-xs px-1 opacity-60 hover:opacity-100"
            onClick={() => onRenombrar(e.id)}
          >
            ✏️
          </button>
          <button
            type="button"
            aria-label={`Eliminar ${e.nombre}`}
            title="Eliminar"
            className="text-xs px-1 opacity-60 hover:opacity-100"
            onClick={() => onEliminar(e.id)}
          >
            🗑
          </button>
        </span>
      ))}
      <div className="ml-auto flex gap-2">
        <Button variant="ghost" onClick={onGuardar} disabled={!modificado && !!activoId}>
          {activoId ? "Guardar" : "Guardar..."}
        </Button>
        <Button variant="ghost" onClick={onGuardarComo}>Guardar como</Button>
        <Button onClick={onComparar} disabled={seleccionIds.length < 2}>
          Comparar ({seleccionIds.length})
        </Button>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Add ChipBar to CalculadoraPage**

In `src/features/inmobiliario/calculadora/CalculadoraPage.tsx`, add `<ChipBar />` above the grid:
```tsx
import { ChipBar } from "./components/ChipBar";
// ...
<h1 className="text-2xl font-bold mb-4">Calculadora de rendimiento</h1>
<ChipBar />
<div className="grid ...">
```

- [ ] **Step 3: Verify in browser**

```bash
pnpm dev
# - Click + Nuevo → defaults se cargan
# - Cambia un input → indicador "●" aparece si hay activo
# - Guardar como → pide nombre → aparece chip
# - Click en chip → carga sus inputs
# - Marcar 2 chips para comparar y click "Comparar" → navega (página vacía aún)
```

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat(calculadora): ChipBar con CRUD de escenarios y selección para comparar"
```

---

## Phase 11 — Compartir vía URL

### Task 11.1: useUrlInputs hook (read hash on mount)

**Files:**
- Create: `src/features/inmobiliario/calculadora/hooks/useUrlInputs.ts`

- [ ] **Step 1: Implement**

```ts
import { useEffect, useState } from "react";
import { decodeInputs } from "../../../../lib/url-state/codec";
import { useCalcStore } from "../store";

/**
 * Si la URL trae #k=<encoded>, carga los inputs decodificados al montar.
 * Devuelve true si se cargó algo desde URL (para mostrar el banner).
 */
export function useUrlInputs(): boolean {
  const setInputs = useCalcStore((s) => s.setInputs);
  const [cargadoDesdeUrl, setCargado] = useState(false);

  useEffect(() => {
    const hash = window.location.hash;
    const match = /^#k=(.+)$/.exec(hash);
    if (!match) return;
    const decoded = decodeInputs(match[1]);
    if (decoded) {
      setInputs(decoded);
      setCargado(true);
      // Limpia el hash para que recargas no re-disparen
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }, [setInputs]);

  return cargadoDesdeUrl;
}
```

- [ ] **Step 2: Commit**

```bash
git add -A
git commit -m "feat(calculadora): useUrlInputs lee inputs desde hash al montar"
```

---

### Task 11.2: CompartirButton + banner cuando viene de URL

**Files:**
- Create: `src/features/inmobiliario/calculadora/components/CompartirButton.tsx`
- Modify: `src/features/inmobiliario/calculadora/components/ResultadosPanel.tsx`
- Modify: `src/features/inmobiliario/calculadora/CalculadoraPage.tsx`

- [ ] **Step 1: Implement CompartirButton**

```tsx
import { useState } from "react";
import { useCalcStore } from "../store";
import { encodeInputs } from "../../../../lib/url-state/codec";
import { Button } from "../../../../components/ui/Button";

export function CompartirButton() {
  const inputs = useCalcStore((s) => s.inputs);
  const [copiado, setCopiado] = useState(false);

  const onCopiar = async () => {
    const url = `${window.location.origin}${window.location.pathname}#k=${encodeInputs(inputs)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      prompt("Copia el link:", url);
    }
  };

  return (
    <Button variant="ghost" onClick={onCopiar} className="w-full">
      {copiado ? "✓ Copiado" : "🔗 Copiar link"}
    </Button>
  );
}
```

- [ ] **Step 2: Add CompartirButton to ResultadosPanel**

In ResultadosPanel, after the secundarios card, append:
```tsx
import { CompartirButton } from "./CompartirButton";
// ...
<CompartirButton />
```

- [ ] **Step 3: Replace `CalculadoraPage.tsx` completely**

```tsx
import { ChipBar } from "./components/ChipBar";
import { PropiedadSection } from "./components/PropiedadSection";
import { CostosCierreSection } from "./components/CostosCierreSection";
import { FinanciamientoSection } from "./components/FinanciamientoSection";
import { AlquilerSection } from "./components/AlquilerSection";
import { GastosSection } from "./components/GastosSection";
import { ResultadosPanel } from "./components/ResultadosPanel";
import { useUrlInputs } from "./hooks/useUrlInputs";
import { useEscenariosStore } from "./escenarios-store";
import { useCalcStore } from "./store";
import { Button } from "../../../components/ui/Button";

export default function CalculadoraPage() {
  const cargadoUrl = useUrlInputs();
  const inputs = useCalcStore((s) => s.inputs);
  const crear = useEscenariosStore((s) => s.crear);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Calculadora de rendimiento</h1>
      {cargadoUrl && (
        <div
          className="mb-4 px-4 py-3 rounded-md border flex items-center justify-between"
          style={{
            background: "var(--color-accent-yellow)",
            borderColor: "var(--color-accent-yellow)",
            color: "#5a3d00",
          }}
        >
          <span className="text-sm">
            Escenario compartido cargado. ¿Quieres guardarlo localmente?
          </span>
          <Button
            variant="ghost"
            onClick={() => {
              const nombre = prompt("Nombre del escenario:");
              if (nombre) crear(nombre, inputs);
            }}
          >
            Guardar como escenario
          </Button>
        </div>
      )}
      <ChipBar />
      <div className="grid grid-cols-1 lg:grid-cols-[1.7fr_1fr] gap-6">
        <div className="space-y-3">
          <PropiedadSection />
          <CostosCierreSection />
          <FinanciamientoSection />
          <AlquilerSection />
          <GastosSection />
        </div>
        <ResultadosPanel />
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Verify**

```bash
pnpm dev
# - Click "🔗 Copiar link" en panel → abre el link en ventana incógnito
# - Banner aparece, botón "Guardar como escenario" funciona
```

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(calculadora): compartir vía URL hash + banner de carga"
```

---

## Phase 12 — Comparador de escenarios (vista lado a lado)

### Task 12.1: Implement ComparadorEscenarios page

**Files:**
- Modify: `src/features/inmobiliario/calculadora/ComparadorEscenarios.tsx`

- [ ] **Step 1: Replace contents**

```tsx
import { useSearchParams, useNavigate } from "react-router";
import { useEscenariosStore } from "./escenarios-store";
import { useCalcStore } from "./store";
import { useSettingsStore } from "../../../app/stores/settings-store";
import { calcular } from "../../../lib/finance/calcular";
import { fmtSoles, fmtDolares, fmtPercent, fmtAnios } from "../../../lib/format/format";
import { Button } from "../../../components/ui/Button";

const MAX = 4;

type Row = {
  label: string;
  values: number[];          // por escenario, en soles para money rows o decimal para percent
  format: (n: number) => string;
  betterIsHigher: boolean;
};

function fmtMoney(soles: number, moneda: "S/" | "US$", tc: number): string {
  return moneda === "S/" ? fmtSoles(soles) : fmtDolares(soles / tc);
}

export default function ComparadorEscenarios() {
  const [params] = useSearchParams();
  const ids = (params.get("ids") ?? "").split(",").filter(Boolean).slice(0, MAX);
  const escenarios = useEscenariosStore((s) => s.escenarios).filter((e) => ids.includes(e.id));
  const moneda = useSettingsStore((s) => s.monedaDisplay);
  const setActivo = useEscenariosStore((s) => s.setActivo);
  const setInputs = useCalcStore((s) => s.setInputs);
  const navigate = useNavigate();

  if (escenarios.length === 0) {
    return (
      <div className="p-6 max-w-3xl mx-auto">
        <p>Selecciona al menos 2 escenarios desde la calculadora para comparar.</p>
      </div>
    );
  }

  const outs = escenarios.map((e) => calcular(e.inputs));

  const rows: Row[] = [
    { label: "Yield bruto", values: outs.map((o) => o.yieldBruto), format: fmtPercent, betterIsHigher: true },
    { label: "Yield neto", values: outs.map((o) => o.yieldNeto), format: fmtPercent, betterIsHigher: true },
    { label: "Cap rate", values: outs.map((o) => o.capRate), format: fmtPercent, betterIsHigher: true },
    { label: "Cash-on-cash", values: outs.map((o) => o.cashOnCash), format: fmtPercent, betterIsHigher: true },
    {
      label: "Cashflow / mes",
      values: outs.map((o) => o.cashflowMensual),
      format: (n) => fmtMoney(n, moneda, escenarios[0].inputs.tipoCambio),
      betterIsHigher: true,
    },
    {
      label: "Inversión inicial",
      values: outs.map((o) => o.inversionInicial),
      format: (n) => fmtMoney(n, moneda, escenarios[0].inputs.tipoCambio),
      betterIsHigher: false,
    },
    {
      label: "Cuota mensual",
      values: outs.map((o) => o.cuotaMensual),
      format: (n) => fmtMoney(n, moneda, escenarios[0].inputs.tipoCambio),
      betterIsHigher: false,
    },
    {
      label: "Payback simple",
      values: outs.map((o) => o.paybackAnios),
      format: fmtAnios,
      betterIsHigher: false, // menos es mejor
    },
  ];

  function bestIndex(values: number[], higherIsBetter: boolean): number {
    if (values.every((v) => !isFinite(v))) return -1;
    let best = 0;
    for (let i = 1; i < values.length; i++) {
      const a = values[i];
      const b = values[best];
      if (!isFinite(a)) continue;
      if (!isFinite(b) || (higherIsBetter ? a > b : a < b)) best = i;
    }
    return best;
  }

  const onVolverEditar = (id: string) => {
    const e = escenarios.find((x) => x.id === id);
    if (!e) return;
    setActivo(id);
    setInputs(e.inputs);
    navigate("/inmobiliario/calculadora");
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Comparar escenarios</h1>
      <div className="overflow-x-auto">
        <table
          className="w-full border-collapse"
          style={{ background: "var(--color-surface)" }}
        >
          <thead>
            <tr>
              <th className="text-left p-3 text-sm uppercase opacity-70">&nbsp;</th>
              {escenarios.map((e) => (
                <th key={e.id} className="text-left p-3">
                  <div className="font-semibold">{e.nombre}</div>
                  <Button variant="ghost" className="mt-1 text-xs" onClick={() => onVolverEditar(e.id)}>
                    Editar
                  </Button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const winner = bestIndex(row.values, row.betterIsHigher);
              return (
                <tr key={row.label} className="border-t" style={{ borderColor: "var(--color-border)" }}>
                  <td className="p-3 text-sm">{row.label}</td>
                  {row.values.map((v, i) => (
                    <td key={i} className="p-3 num">
                      <span style={{ color: i === winner ? "var(--color-success)" : undefined, fontWeight: i === winner ? 700 : 500 }}>
                        {row.format(v)}{i === winner && " 🥇"}
                      </span>
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verify**

```bash
pnpm dev
# - Crear 2-3 escenarios distintos en la calculadora
# - Marcar checkboxes y click "Comparar"
# - Tabla muestra cada escenario, mejor valor con 🥇 y verde
# - Click "Editar" lleva a la calculadora con ese escenario cargado
```

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat(calculadora): comparador de escenarios lado a lado con winners 🥇"
```

---

## Phase 13 — Smoke E2E + README + deployment

### Task 13.1: Smoke E2E test

**Files:**
- Create: `e2e/smoke.spec.ts`

- [ ] **Step 1: Implement**

```ts
import { test, expect } from "@playwright/test";

test("flujo: editar inputs → ver resultados → guardar escenario → recargar → seguir ahí", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/inmobiliario\/calculadora$/);
  await expect(page.getByRole("heading", { name: "Calculadora de rendimiento" })).toBeVisible();

  // Cambiar precio (input dentro de Propiedad)
  const precioInput = page.getByLabel("Precio de compra");
  await precioInput.fill("100000");

  // Resultado debe ser distinto de 0
  await expect(page.getByText("Yield neto")).toBeVisible();

  // Guardar como
  page.once("dialog", async (d) => { await d.accept("Smoke test"); });
  await page.getByRole("button", { name: "Guardar como" }).click();

  // Reload
  await page.reload();
  await expect(page.getByText("Smoke test")).toBeVisible();
});
```

- [ ] **Step 2: Run**

```bash
pnpm test:e2e
# Expected: 1 passing
```

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "test(e2e): smoke test del flujo principal"
```

---

### Task 13.2: README

**Files:**
- Create: `README.md`

- [ ] **Step 1: Write**

```markdown
# Kilometro

Caja de herramientas web personal. La sección **Inmobiliario** incluye una **Calculadora de rendimiento** para evaluar rápidamente la compra de departamentos para alquilar (yields, cash-on-cash, cashflow, costos de cierre peruanos, hipoteca, escenarios guardados, comparación lado a lado y compartir vía URL).

## Stack

- Vite + React 19 + TypeScript
- Tailwind 4 (paleta Costa)
- React Router 7
- Zustand (settings + escenarios) con localStorage
- lz-string (compartir vía URL)
- vitest + @testing-library/react + Playwright

## Desarrollo

```bash
pnpm install
pnpm dev          # http://localhost:5173
pnpm test         # vitest
pnpm test:e2e     # Playwright
pnpm typecheck
pnpm lint
pnpm build
```

## Estructura

- `src/lib/peru/` — constantes y helpers fiscales (UIT, alcabala, IGV, predial, etc.)
- `src/lib/finance/` — fórmulas (cuota francés, NOI, yields, cash-on-cash, payback)
- `src/lib/url-state/` — codec inputs ↔ URL hash
- `src/lib/format/` — formato de moneda/porcentaje vía `Intl`
- `src/features/inmobiliario/` — página de la calculadora y placeholders de las otras 3 herramientas
- `src/app/` — shell, router, stores globales

## Documentación

- Spec de diseño: `docs/superpowers/specs/2026-04-28-kilometro-design.md`
- Plan de implementación: `docs/superpowers/plans/2026-04-28-kilometro-mvp.md`

## Deploy

Configurado para Cloudflare Pages — push a `main` despliega automáticamente.
```

- [ ] **Step 2: Commit**

```bash
git add -A
git commit -m "docs: README con stack, comandos y estructura"
```

---

### Task 13.3: Cloudflare Pages config

**Files:**
- Create: `public/_redirects`

> SPAs en Cloudflare Pages necesitan un fallback a `index.html` para que el routing client-side funcione en deep links.

- [ ] **Step 1: Create `public/_redirects`**

```
/* /index.html 200
```

- [ ] **Step 2: Commit**

```bash
git add -A
git commit -m "chore: SPA fallback redirect para Cloudflare Pages"
```

---

### Task 13.4: Final verification

- [ ] **Step 1: Full local check**

```bash
pnpm typecheck && pnpm lint && pnpm test && pnpm build
# All four must pass
```

- [ ] **Step 2: Smoke por UI**

```bash
pnpm dev
```

Manual checklist en el browser:
- [ ] `/` redirige a `/inmobiliario/calculadora`
- [ ] 4 tabs visibles, 3 muestran "Próximamente"
- [ ] Cambiar precio actualiza yield/cash-on-cash/cashflow en vivo
- [ ] Toggle nuevo/usado mueve el IGV en costos de cierre
- [ ] Toggle "al contado" pone cuota en 0 y resetea cash-on-cash
- [ ] Crear escenario, modificar, indicador `●` aparece, Guardar lo elimina
- [ ] Crear 2 escenarios, seleccionar ambos, "Comparar" navega a la tabla
- [ ] "🔗 Copiar link" copia URL con hash, pegar en ventana nueva carga inputs y muestra banner
- [ ] Theme toggle (☀/⚙/🌙) cambia colores
- [ ] Currency toggle (S/ ↔ US$) cambia visualización en panel y tabla comparador
- [ ] Mobile (DevTools 375px): layout se apila vertical, todo legible

- [ ] **Step 3: Final commit (si quedó algo)**

```bash
git status
# Si hay cambios: git add -A && git commit -m "chore: ajustes finales del MVP"
```

---

## Notes for the implementer

- **TDD strict** in Phases 1–5 (lib + stores). UI components (Phases 6–12) get visual verification + a smoke E2E; deeper component tests are valuable but optional.
- **Commit after every task.** A failing build mid-task → rollback the last commit and try again, never amend.
- **No `--no-verify` on commits.** If Husky/hooks fail, fix the cause.
- **GitHub remote**: not part of this plan. The user will create the GitHub repo manually and `git remote add origin ...` when ready to deploy.
