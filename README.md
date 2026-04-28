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
