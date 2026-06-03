# SlideDeck Agent

Agente de OpenCode para crear presentaciones ejecutivas profesionales en HTML conversando con el agente. De **4–8 horas** a **30–60 minutos**.

---

## Inicio rápido (3 pasos)

### 1. Requisitos

- [OpenCode](https://opencode.ai) instalado y funcionando
- Un navegador moderno (Chrome / Edge / Firefox)

> No necesitas Node, npm ni instalar dependencias para usar el agente. Solo si vas a correr los tests (ver [Para desarrolladores](#para-desarrolladores)).

### 2. Abre OpenCode en este directorio

```bash
cd abax-slides
opencode
```

### 3. Lanza el agente

```
/presentacion
```

El agente se presenta y te lleva por 3 fases: **elegir plantilla → llenar datos → generar HTML**. Al final imprime un `file://` URL que pegas en el navegador.

Tu presentación lista en menos de 1 hora.

---

## Tu primera presentación (paso a paso)

Ejemplo: vas a crear un reporte para el comité ejecutivo de Q2.

**Tú** escribes:
```
/presentacion
```

**El agente** te hace 4 preguntas cortas:

| # | Pregunta | Tu respuesta (ejemplo) |
|---|---|---|
| 1 | ¿Qué estilo visual prefieres? *(Navy / Graphite / Bronze)* | `Navy` |
| 2 | ¿Qué necesitas presentar? | `Estado general del trimestre para el comité` |
| 3 | ¿Para quién es la presentación? | `Comité ejecutivo` |
| 4 | ¿Qué decisión necesitan tomar? | `Aprobar presupuesto Q3` |

Con eso el agente elige una plantilla (en este caso `01-ejecutivo-comite`) y entra a la **Fase 2**, guiada por el **diccionario de placeholders** de la plantilla. En vez de preguntarte por cada uno de ~90 campos, te hace **4–7 preguntas amplias** (¿qué sistema?, ¿qué periodo?, ¿estado general?, ¿principales riesgos?, ¿decisión que pides al comité?) y con tus respuestas infiere los valores. Solo confirma lo que dedujo y pregunta por lo que falta. Los títulos de slide y eyebrows quedan por defecto salvo que pidas personalizar.

En la **Fase 3** te muestra un resumen, te sugiere un nombre (`comite-q2-2026`) y al confirmar genera el HTML:

```
✅ Generada: presentations/comite-q2-2026-v1/presentation.html
   file:///workspace/abax-slides/presentations/comite-q2-2026-v1/presentation.html
```

Pegas el `file://` en el navegador y ya está. Si quieres PDF, `Ctrl + P` → "Guardar como PDF" (ver [Exportar a PDF](#exportar-a-pdf)).

---

## Atajos útiles

Una vez te familiarices, saltas el flujo conversacional:

```bash
# Modo express — saltas las 4 preguntas iniciales y vas directo a llenar datos
/presentacion roadmap navy "migracion-cloud"
/presentacion incidente graphite
/presentacion comite

# Gestionar lo que ya generaste
/presentacion list                          # ver todas las presentaciones
/presentacion open comite-q2-2026           # devuelve el file:// URL
/presentacion open comite-q2-2026 2         # versión específica
/presentacion edit comite-q2-2026           # editar y generar v+1
/presentacion validate comite-q2-2026       # medir overflow real con chromium
```

Sintaxis: `/presentacion <tipo> [tema] [nombre]`
- `<tipo>`: `comite`, `roadmap`, `incidente`, `propuesta`, `arquitectura`, `riesgos`, `equipos`, `rollout`
- `[tema]`: `navy` *(default)*, `graphite`, `bronze`
- `[nombre]`: kebab-case (1–50 caracteres `a-z`, `0-9`, `-`)

---

## Las 8 plantillas

| Tipo | Plantilla | Cuándo usarla |
|---|---|---|
| `comite` | 01-ejecutivo-comite | Estado general, reportes para comité |
| `roadmap` | 02-roadmap | Avance de proyectos, planificación |
| `incidente` | 03-incidente-post-mortem | Incidentes, fallos, post-mortem |
| `propuesta` | 04-propuesta-business-case | Propuestas, business case, aprobaciones |
| `arquitectura` | 05-arquitectura | Diseño técnico, infraestructura |
| `riesgos` | 06-riesgos | Matriz de riesgos, mitigación |
| `equipos` | 07-equipos-squads | Organización, squads, asignaciones |
| `rollout` | 08-rollout-despliegue | Despliegues, migraciones, releases |

Cada plantilla incluye una **versión completa** (8–11 slides) y una **versión express** (3 slides: portada + resumen + decisiones) en el mismo archivo, separadas por un tag `Express`.

Para ver cómo lucen sin generarlas, abre cualquier archivo en `templates-pack/examples/` — hay 3 ejemplos por plantilla con datos ficticios completos.

---

## Personalización rápida

### Reducir densidad cuando un slide se desborda

Si un slide tiene mucho contenido y el validador reporta overflow, tienes 3 modificadores CSS opcionales (los aplica el agente o tú a mano):

```html
<section class="slide slide--compact-1" ...>  <!-- ajuste ligero -->
<section class="slide slide--compact-2" ...>  <!-- más agresivo -->
<section class="slide slide--scroll" ...>     <!-- habilita scroll dentro del slide -->
```

- `slide--compact-1`: reduce `gap` (22→16px), padding vertical (36→24px), font-size de `title` (36→32px), `subtitle` (18→17px) y header/footer (10.5→10px).
- `slide--compact-2`: más agresivo (gap 12px, padding 18px, title 28px, exec-table 12px).
- `slide--scroll`: añade `overflow-y: auto` con scrollbar custom dentro del slide. **Evita en presentación o PDF** — solo útil para vista navegada.

El agente sugiere `compact-1` primero; si no basta, propone `compact-2`. Como último recurso, sugiere editar el contenido con `/presentacion edit`.

### Cambiar el tema visual

Tres temas listos. El agente te pregunta cuál usar en Fase 1, o pásalo como argumento (`navy` / `graphite` / `bronze`).

| Tema | Cuándo |
|---|---|
| Navy *(default)* | Comités, reportes corporativos formales |
| Graphite | Presentaciones técnicas y arquitectura |
| Bronze | Presentaciones de mayor impacto narrativo |

### Cambiar la paleta de colores

Edita `templates-pack/shared/tokens.css` — afecta a todas las plantillas:

```css
:root {
  --brand:  oklch(0.28 0.05 255);   /* Color de marca */
  --accent: oklch(0.55 0.13 250);   /* Acento */
  --green:  oklch(0.60 0.14 150);   /* Semáforo verde */
  --amber:  oklch(0.74 0.16 75);    /* Semáforo ámbar */
  --red:    oklch(0.56 0.20 25);    /* Semáforo rojo */
}
```

### Cambiar la fuente

Edita el `@import` al inicio de `templates-pack/shared/slide-deck.css` (Google Fonts) y actualiza `--font-sans` en `tokens.css`.

---

## Exportar a PDF

1. Abre el HTML generado en **Chrome** o **Edge** (manejan mejor el CSS de impresión).
2. `Ctrl + P` (Windows/Linux) o `Cmd + P` (macOS).
3. En el diálogo:
   - **Destino**: Guardar como PDF
   - **Diseño**: Horizontal
   - **Tamaño de papel**: Predeterminado (el CSS define 13.33×7.5 in, idéntico a PowerPoint widescreen)
   - **Márgenes**: Ninguno
   - **Gráficos de fondo**: Activado
4. Guardar.

---

## Referencia técnica

<details>
<summary><b>Placeholders (sintaxis completa)</b></summary>

Los placeholders en las plantillas siguen `[texto entre corchetes]`:

| Patrón | Tipo | Ejemplo |
|--------|------|---------|
| `[Texto]` | Texto libre obligatorio | `[Nombre del Proyecto]` |
| `[Clave \| valor por defecto]` | Texto opcional con default | `[Título Slide 2 \| Resumen ejecutivo]` |
| `[DD/MM/AAAA]` | Fecha | `[01/01/2026]` |
| `[DD/MM HH:MM]` | Fecha + hora (incidentes) | `[14/05 09:23]` |
| `[HH:MM]` | Hora | `[09:23]` |
| `[##]` | Número entero | `[25]` |
| `[##] %` | Porcentaje entero | `[85] %` |
| `[##.#] %` | Porcentaje con decimal | `[85.5] %` |
| `[Verde / Ámbar / Rojo]` | Semáforo | `[Verde]` |
| `[Tema \| theme-navy]` | Tema visual del `<body>` | `theme-navy` \| `theme-graphite` \| `theme-bronze` |

**Defaults**: si el JSON no incluye la clave (o la incluye vacía), la tool inyecta el valor por defecto definido en la plantilla. Útil para títulos de slide, eyebrows y otros textos que rara vez se personalizan.

</details>

<details>
<summary><b>Tool `presentation` — 9 acciones</b></summary>

```ts
presentation({ action: "generate",   projectName, templatePath, data })
presentation({ action: "preview",    projectName, templatePath, data })
presentation({ action: "list" })
presentation({ action: "get",        projectName, version? })
presentation({ action: "open",       projectName, version? })
presentation({ action: "prefill",    projectName, version? })
presentation({ action: "diff",       projectName, version? })
presentation({ action: "dictionary", templatePath })
presentation({ action: "validate",   projectName, version? })
```

- `generate` — crea presentación (autoincrement de versión). Valida `projectName` (kebab-case 1–50) y que `templatePath` esté dentro de `templates-pack/templates/`. Devuelve `warnings[]` y `overflowRisk` (heurística rápida).
- `preview` — igual que generate pero **no escribe**; devuelve primeros 4 KB del HTML, placeholders faltantes, `warnings` y `overflowRisk`.
- `list` — lista todas las presentaciones.
- `get` — detalles completos (incluye HTML) de una versión.
- `open` — devuelve la ruta absoluta y el `file://` URL.
- `prefill` — devuelve el `data` de una versión para usarlo como punto de partida (sustento de `/presentacion edit`).
- `diff` — compara datos entre versiones.
- `dictionary` — devuelve el `dictionary.json` de una plantilla: concepto, tipo y ejemplos de cada placeholder, más las preguntas amplias (`contextQuestions`) que usa el agente para inferir varios valores de golpe.
- `validate` — abre el HTML con un navegador headless (puppeteer/chromium), mide la altura real de cada `.slide__body` y reporta overflow exacto. Más lento (~2–4 s) pero más preciso que la heurística `overflowRisk` que devuelven generate/preview.

</details>

<details>
<summary><b>Diccionario de placeholders (cómo el agente entiende cada campo)</b></summary>

Cada plantilla tiene un `dictionary.json` junto a su `index.html`. Estructura:

```json
{
  "template": "01-ejecutivo-comite",
  "description": "Reporte ejecutivo para comité (estado, KPIs, decisiones)",
  "contextQuestions": [
    {
      "id": "scope",
      "question": "¿Qué sistema o área reporta?",
      "covers": ["Sistema / Aplicación", "Área / Jefatura", "Ámbito"]
    }
  ],
  "sections": [
    {
      "id": "cover",
      "title": "Portada",
      "placeholders": [
        {
          "key": "Título de la presentación",
          "concept": "Nombre del reporte (aparece grande en la portada)",
          "type": "text",
          "examples": ["Estado del Core Bancario", "Migración Cloud Q2"],
          "guidance": "2–5 palabras describiendo el sistema o iniciativa",
          "optional": false
        }
      ]
    }
  ]
}
```

- `concept` — qué información va aquí, en 1 línea.
- `type` — uno de `text` | `date` | `number` | `percent` | `semaforo` | `enum`.
- `examples` — valores reales extraídos de los 3 ejemplos de la plantilla. El agente los usa para inferir o como sugerencia.
- `maxLength` *(opcional)* — soft limit de caracteres. El agente avisa si el texto del usuario lo excede y ofrece acortarlo (no bloquea).
- `optional` — `true` si el placeholder tenía `|default` en la plantilla (no se pregunta si el usuario no lo personaliza).
- `contextQuestions` — preguntas amplias que el agente hace **una vez** y cuyas respuestas se mapean a varios placeholders (vía `covers`).

Si no existe el diccionario para una plantilla, el agente cae a modo legacy (pregunta por cada placeholder según su tipo primitivo).

</details>

<details>
<summary><b>Variables de entorno</b></summary>

| Variable | Default | Uso |
|---|---|---|
| `SLIDEDECK_ROOT_DIR` | `process.cwd()` | Raíz del proyecto (de aquí cuelgan los siguientes) |
| `SLIDEDECK_PRESENTATIONS_DIR` | `<root>/presentations` | Dónde se guardan las presentaciones generadas |
| `SLIDEDECK_TEMPLATES_DIR` | `<root>/templates-pack/templates` | Base canónica para validar `templatePath` |

</details>

<details>
<summary><b>Versionado y estructura de salida</b></summary>

```
presentations/
├── mi-proyecto-v1/
│   ├── presentation.html    # HTML autocontenido (CSS y JS inline)
│   ├── data.json            # Datos usados para generar
│   └── .changelog.md        # Historial de cambios de esta versión
├── mi-proyecto-v2/
│   └── …
└── .history/
    └── index.json           # Historial global (todos los proyectos)
```

Cada `generate` crea una versión nueva — no sobrescribe. `edit` usa `prefill` para precargar los datos de la versión anterior y luego genera v+1.

</details>

<details>
<summary><b>Componentes reutilizables (catálogo)</b></summary>

Ver `templates-pack/components.html` para verlos renderizados:

- KPI cards (`.kpi`) y grids (`.kpi-grid--3/--4/--5/--6`)
- Tablas ejecutivas (`.exec-table`)
- Semáforos chip (`.chip--green/amber/red`) y dot inline (`.dot--green/amber/red`)
- Timeline horizontal/vertical (`.timeline--h/v`)
- Roadmap (`.roadmap`)
- Matriz de riesgos (`.risk-matrix`)
- Bloque de decisión (`.decision`)
- Plan de acción (`.action-plan`)
- Panel con cabecera (`.panel` + `.panel__head` + `.panel__title`)
- Fact list (`.fact-list` + `.fact` + `.fact__k` + `.fact__v`)
- Callouts (`.callout--brand/accent/green/amber/red`)
- Utilidades tipográficas (`.mono`, `.muted`, `.is-emph`, `.is-meta`, `.is-num`, `.eyebrow`, `.title`)

</details>

---

## Para desarrolladores

<details>
<summary><b>Estructura del proyecto</b></summary>

```
abax-slides/
├── .opencode/                  # Configuración del agente
│   ├── commands/presentacion.md
│   ├── agents/presentation.md
│   ├── skills/
│   │   ├── presentation-select/
│   │   ├── presentation-fill/
│   │   └── presentation-generate/
│   ├── tools/presentation.ts
│   └── lib/presentation-helpers.ts
│
├── templates-pack/             # Pack de plantillas
│   ├── templates/              # 8 plantillas vacías
│   ├── examples/               # 24 ejemplos (3 por plantilla)
│   ├── shared/                 # CSS y JS compartido
│   ├── components.html         # Catálogo de componentes
│   └── README.md
│
├── presentations/              # Salidas generadas
├── tests/                      # Unit / integration / e2e / quality
└── docs/                       # Planificación + reportes QA
```

</details>

<details>
<summary><b>Correr los tests</b></summary>

```bash
npm install        # solo la primera vez (instala jest, ts-jest, etc.)
npm test           # toda la suite (114 tests)
npm run test:unit
npm run test:integration
npm run test:e2e
npm run test:quality
```

> Si ves "jest: command not found", usa `npx jest` o `npm test` — el binario `jest` vive en `node_modules/.bin/`, no en tu PATH global.

</details>

<details>
<summary><b>Agregar una nueva plantilla</b></summary>

1. Crea `templates-pack/templates/09-nueva-plantilla/index.html` con placeholders `[entre corchetes]`.
2. Crea `styles.css` que importe los shared:
   ```css
   @import url("../../shared/slide-deck.css");
   @import url("../../shared/components.css");
   ```
3. Agrega 3 ejemplos en `templates-pack/examples/09-nueva-plantilla/`.
4. Actualiza el mapeo en `.opencode/skills/presentation-select/SKILL.md`.
5. Si quieres soporte para modo express, agrega el tipo al mapeo en `.opencode/agents/presentation.md`.

</details>

<details>
<summary><b>Modificar la tool</b></summary>

La lógica está en `.opencode/tools/presentation.ts` (acciones + validaciones) y `.opencode/lib/presentation-helpers.ts` (helpers de FS, parsing y generación de HTML). Después de editar:

```bash
npm test                                # validar la suite
# y desde el agente:
/presentacion list                      # smoke test
```

</details>

---

## Documentación adicional

- [Pack de plantillas](./templates-pack/README.md) — guía de edición manual de plantillas
- [Planificación del producto](./docs/planning/README.md) — visión, épicas, ADRs, etc.
- [Resultados de pruebas](./docs/qa/test-results.md) — estado de la suite
- [Guía de validación QA](./docs/qa-validation-guide.md) — cómo correr las pruebas de calidad

---

## Restricciones V1

- Sin exportación directa a PDF/PPTX (se usa "imprimir como PDF" del navegador)
- Sin colaboración multiusuario
- Sin integración con sistemas externos
- Sin plantillas personalizadas por usuario

## Tecnologías

OpenCode (Node.js) · TypeScript (tool) · Markdown (agent/skills) · HTML + CSS + JS vanilla, sin frameworks ni bundlers.

---

## Licencia

Proyecto interno para Jefatura de Aplicaciones.

— *SlideDeck Agent v1.0 · Mayo 2026*
