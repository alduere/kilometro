# Kilometro — Diseño MVP

**Fecha**: 2026-04-28
**Estado**: Spec aprobado, pendiente de plan de implementación
**Owner**: Sebastián

---

## 1. Resumen

Kilometro es una caja de herramientas web personal/compartible (sin cuentas), agrupadas por sección. El MVP entrega:

- La **estructura de la app** (shell, navegación de secciones y tabs, theme, routing)
- La sección **Inmobiliario** con sus 4 tabs visibles
- **Calculadora de rendimiento** completamente funcional (yield bruto y neto, cash-on-cash, cashflow, payback) con costos de cierre peruanos, financiamiento hipotecario, escenarios guardados localmente, comparación lado a lado y compartir vía URL
- Los otros 3 tabs de Inmobiliario (Comparador de zonas, Tracker de propiedades, Airbnb vs alquiler) en estado **placeholder "Próximamente"** — se implementan en specs separados después

**Audiencia**: el autor + amigos/familia. Sin login, sitio público, cualquiera con el link puede usar.

**Región**: Perú únicamente. Costos de cierre, impuestos y constantes hardcodeadas con valores peruanos. Soporta dual S/ y US$.

---

## 2. Arquitectura general

### 2.1 Navegación y rutas

```
Kilometro
└─ Inmobiliario  (única sección activa en MVP)
   ├─ Calculadora de rendimiento  → /inmobiliario/calculadora
   ├─ Comparador de zonas         → /inmobiliario/comparador          [placeholder]
   ├─ Tracker de propiedades      → /inmobiliario/tracker             [placeholder]
   └─ Airbnb vs alquiler          → /inmobiliario/airbnb              [placeholder]
```

- Ruta raíz `/` redirige a `/inmobiliario/calculadora`
- Ruta de comparación: `/inmobiliario/calculadora/comparar?ids=a,b,c`
- React Router 7 con paths semánticos (no hash routing)

### 2.2 Stack

- **Vite 5** + **React 19** + **TypeScript 5**
- **Tailwind 4** con CSS variables para tokens (paleta Costa centralizada)
- **React Router 7**
- **Zustand** para escenarios y settings (theme, moneda preferida)
- **lz-string** para codec URL
- **nanoid** para IDs de escenarios
- **vitest** + **@testing-library/react** + **playwright** para tests
- **pnpm** como gestor de paquetes
- Sin backend en MVP

### 2.3 Estructura de carpetas

```
src/
├── app/                    # shell, router, providers, theme
├── features/
│   └── inmobiliario/
│       ├── calculadora/
│       │   ├── components/
│       │   ├── hooks/
│       │   ├── store.ts
│       │   └── routes/
│       ├── comparador/     # placeholder
│       ├── tracker/        # placeholder
│       └── airbnb/         # placeholder
├── components/ui/          # botones, inputs, cards, chips genéricos
├── lib/
│   ├── peru/               # constantes Perú: UIT, IGV, tasas, escalas SUNARP
│   ├── finance/            # fórmulas reutilizables (cuota, NOI, yield, etc.)
│   └── url-state/          # codec inputs ↔ URL hash con lz-string
├── styles/
│   └── tokens.css          # paleta Costa, tipografía, spacing
└── main.tsx
```

### 2.4 Estado global (Zustand)

Dos slices:
- **`settingsStore`**: `theme: 'light' | 'dark' | 'auto'`, `monedaDisplay: 'S/' | 'US$'`, `tipoCambio: number`
- **`escenariosStore`**: lista de escenarios persistida en localStorage (key `kilometro:inmobiliario:calculadora:escenarios`), CRUD, escenario activo

---

## 3. Calculadora de rendimiento

### 3.1 Layout

**Dos columnas** en desktop (≥1024px), colapsa a vertical en mobile/tablet:

- **Izquierda (1.7fr)**: secciones de inputs apiladas
  1. Propiedad
  2. Costos de cierre (auto-calculados, expandible para editar)
  3. Financiamiento
  4. Alquiler
  5. Gastos operativos
- **Derecha (1fr, sticky)**: resultados
  - Hero cards: Yield neto (turquesa), Cash-on-cash (coral), Cashflow/mes (amarillo)
  - Resultados secundarios debajo
  - Botones: `Guardar` / `Guardar como` / `🔗 Copiar link`

Sobre todo el contenido: barra horizontal con **chips de escenarios guardados** y botón **Comparar** (multi-select).

### 3.2 Inputs

#### 🏠 Propiedad
| Campo | Tipo | Default | Notas |
|-------|------|---------|-------|
| Precio de compra | número | — | Requerido |
| Moneda | toggle | US$ | S/ o US$ |
| Tipo | toggle | Usado | Nuevo / Usado — afecta IGV/alcabala |
| Tipo de cambio S/ → US$ | número | 3.78 | Editable, hardcodeado al build |

#### 💰 Costos de cierre _(auto-calculados, editables)_
| Campo | Default | Regla |
|-------|---------|-------|
| Alcabala | calculado | 3% sobre exceso de 10 UIT del autoavalúo |
| Notaría | 0.4% del precio | Editable |
| Registros Públicos (SUNARP) | calculado | Escala por rangos de UIT |
| Comisión inmobiliaria | 3% + IGV (opcional) | Toggle sí/no |
| Tasación | S/ 600 | Editable |
| IGV | calculado | Solo si "Nuevo": 18% sobre 50% del valor |
| ITF | 0.005% | Despreciable, mostrado por completitud |

**Autoavalúo**: por defecto se asume 70% del precio comercial. Toggle "usar precio comercial como autoavalúo" disponible.

#### 🏦 Financiamiento
| Campo | Default | Notas |
|-------|---------|-------|
| Compra al contado | toggle off | Si on, deshabilita el resto |
| Cuota inicial % | 20% | Slider + número |
| TEA (Tasa Efectiva Anual) % | 8.5% | |
| Plazo en años | 20 | |

Auto-calcula: cuota mensual, monto del crédito, total de intereses pagados al final del plazo.

#### 🏘️ Alquiler
| Campo | Default | Notas |
|-------|---------|-------|
| Renta mensual | — | En S/ siempre |
| Vacancia anual % | 5% | ~18 días/año vacío |

#### 🔧 Gastos operativos _(mensuales)_
| Campo | Default sugerido | Notas |
|-------|------------------|-------|
| Mantenimiento / HOA | — | Editable |
| Predial mensual | autoavalúo × 0.6% / 12 | Auto-pre-llenado |
| Arbitrios | S/ 80–150 según rango | Auto-pre-llenado |
| Seguro multi-riesgo | precio × 0.05% / 12 | Auto-pre-llenado |
| Otros | 0 | Campo libre |

### 3.3 Outputs

**Hero (3 cards grandes, paleta Costa)**:
1. **Yield neto** % — `NOI / precio`
2. **Cash-on-cash** % — `cashflow_anual / inversión_inicial`
3. **Cashflow mensual** S/ — `renta − cuota − gastos − vacancia_prorrateada`

**Secundarios**:
- Yield bruto %
- Inversión total inicial (precio + costos cierre − crédito)
- Payback simple en años
- Cap rate %
- Multiplicador del alquiler (precio / renta_anual)

### 3.4 Fórmulas

Todas viven en `src/lib/finance/`. Constantes en `src/lib/peru/`. Cobertura ~100% en estos módulos.

**Normalización de monedas**: el precio puede estar en US$ y el alquiler en S/. Antes de aplicar las fórmulas, todos los montos se normalizan internamente a **soles** (la moneda funcional) usando `tipoCambio`. El toggle de visualización S/ ↔ US$ solo afecta el formato mostrado, no los cálculos internos. Esto garantiza que `cuota_mensual` (siempre S/) y `cashflow_anual` (siempre S/) tengan unidades consistentes.

```
inversion_inicial    = inicial_pct × precio + costos_cierre
credito              = precio − (inicial_pct × precio)
cuota_mensual        = credito × [r(1+r)^n] / [(1+r)^n − 1]
                       donde r = TEA mensualizada, n = meses

renta_efectiva_anual = renta_mensual × 12 × (1 − vacancia_pct)
gastos_anuales       = (mantenimiento + predial/12 + arbitrios + seguro + otros) × 12
NOI                  = renta_efectiva_anual − gastos_anuales

yield_bruto          = (renta_mensual × 12) / precio
yield_neto           = NOI / precio
cap_rate             = NOI / (precio + costos_cierre)
cashflow_anual       = NOI − cuota_mensual × 12
cash_on_cash         = cashflow_anual / inversion_inicial
payback_simple       = inversion_inicial / cashflow_anual    (si cashflow > 0)
```

---

## 4. Escenarios, comparación y compartir

### 4.1 Modelo

```ts
type Escenario = {
  id: string;              // nanoid
  nombre: string;          // "Surco 2 dorm 320k"
  creadoEn: number;        // epoch ms
  actualizadoEn: number;
  inputs: CalcInputs;      // todos los inputs
};
```

### 4.2 UI de escenarios

Barra horizontal sobre la calculadora:
```
[+ Nuevo] [Surco 320k ✓] [Miraflores nuevo 180k] [San Isidro 450k] [Comparar (2)]
```

- Click chip → carga inputs
- Hover → ✏️ renombrar / 🗑 eliminar
- Indicador `● modificado` si los inputs actuales difieren del activo
- `Guardar` (overwrite) y `Guardar como` (nuevo)
- Multi-select para activar el botón **Comparar**

### 4.3 Vista de comparación

Ruta: `/inmobiliario/calculadora/comparar?ids=a,b,c`

Tabla con escenarios en columnas (máximo 4), filas con inputs clave + resultados. El mejor valor de cada fila se marca con 🥇.

Botón "Volver a editar X" en cada columna lleva a la calculadora con ese escenario cargado.

### 4.4 Compartir vía URL

- Codec: JSON de inputs comprimido con `lz-string` → hash de URL
  - `https://kilometro.pages.dev/inmobiliario/calculadora#k=eJyrViouSE3M...`
- Botón **🔗 Copiar link** en la UI de resultados
- Al abrir un link con hash:
  - Inputs precargados
  - Banner: "Escenario compartido. ¿Guardar localmente?" → `Guardar como escenario`

### 4.5 Fuera de alcance del MVP

- Sync entre dispositivos (requeriría backend)
- Cuentas / login
- Exportar a PDF
- Histórico de cambios por escenario

---

## 5. Diseño visual

### 5.1 Paleta Costa

| Token | Light | Dark |
|-------|-------|------|
| `--color-bg` | `#fff8ee` (arena claro) | `#0e1f27` (verde-noche profundo) |
| `--color-surface` | `#fffefb` | `#142a33` |
| `--color-text` | `#20384a` | `#e6f1f4` |
| `--color-primary` | `#20a4a4` (turquesa) | `#2dc7c7` |
| `--color-accent-warm` | `#ff8866` (coral) | `#ff9b7d` |
| `--color-accent-yellow` | `#ffd97c` (sand-amarillo) | `#f5c463` |
| `--color-border` | `#f0e3cb` | `#1f3946` |

Resultados hero:
1. Yield neto: gradiente turquesa
2. Cash-on-cash: gradiente coral
3. Cashflow/mes: amarillo sólido

### 5.2 Tipografía

- **Headings**: `Inter` (vía Fontsource, self-hosted)
- **Body**: `Inter`
- **Números** (heros, tablas): `IBM Plex Mono` (peso visual + alineación de columnas)

### 5.3 Theme

- Toggle ☀ / 🌙 / ⚙ auto en header
- Default: `prefers-color-scheme`
- Persistido en localStorage via `settingsStore`

### 5.4 Moneda

- Toggle global S/ ↔ US$ en header (cambia visualización de outputs, no de inputs)
- Tasa de cambio editable, por defecto hardcodeada al build (3.78)
- Formateo: `Intl.NumberFormat("es-PE")`

### 5.5 Accesibilidad

- Contraste AA mínimo
- Navegación por teclado en chips, comparador y formulario
- `aria-live="polite"` en cards de resultados
- `prefers-reduced-motion` respetado

---

## 6. Testing

| Capa | Herramienta | Cobertura objetivo |
|------|-------------|---------------------|
| Fórmulas (`lib/finance`, `lib/peru`) | vitest | ~100% |
| Componentes con lógica (chips, comparador, codec URL) | vitest + RTL | ~80% |
| Smoke E2E (flujo completo: inputs → resultado → guardar → recargar) | Playwright | 1 escenario |

**Cobertura global**: ~80% en `src/lib/`, ~50% en componentes, según el común de los proyectos.

---

## 7. Deployment

- **Repo**: `kilometro` (local + GitHub)
- **Branch principal**: `main`
- **Hosting**: Cloudflare Pages (gratis, deploy automático desde GitHub)
- **Dominio inicial**: `kilometro.pages.dev`
- **CI**: GitHub Actions — `pnpm install / lint / typecheck / test / build` en cada PR y push a `main`

---

## 8. Lo que no va en el MVP (YAGNI explícito)

- Backend o base de datos
- Cuentas de usuario, autenticación
- Las 3 herramientas no-calculadora de Inmobiliario (placeholders en MVP, specs propios después)
- Otras secciones de Kilometro (no inmobiliarias) — se agregan en specs futuros
- Proyección a 10–30 años, IRR, escenarios "vender en año N" — segunda fase si se decide
- Exportar a PDF
- Sync multi-dispositivo
- Internacionalización (solo español por ahora)
- Analytics

---

## 9. Próximo paso

Plan de implementación detallado vía la skill `superpowers:writing-plans`, descompuesto en fases con tests-first por componente/módulo.
