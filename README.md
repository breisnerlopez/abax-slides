# SlideDeck Agent

Agente de OpenCode para crear presentaciones ejecutivas profesionales mediante una interfaz conversacional.

---

## Visión General

SlideDeck Agent automatiza la creación de presentaciones ejecutivas, reduciendo el tiempo de 4-8 horas a 30-60 minutos. Guía al usuario desde la selección de plantilla hasta la generación final del HTML.

### Beneficios

- **Conversacional**: No requiere conocimiento técnico
- **Consistente**: Usa plantillas probadas y estandarizadas
- **Versionado**: Registro completo de cambios
- **Offline**: HTML estático, sin dependencias externas

---

## Estructura del Proyecto

```
abax-slides/
├── .opencode/                    # Configuración del agente
│   ├── commands/
│   │   └── presentacion.md       # Comando /presentacion
│   ├── agents/
│   │   └── presentation.md       # Agente principal
│   ├── skills/
│   │   ├── presentation-select/  # Selección de plantilla
│   │   ├── presentation-fill/    # Recopilación de datos
│   │   └── presentation-generate/# Generación final
│   └── tools/
│       └── presentation.ts       # Tool de generación HTML
│
├── templates-pack/               # Pack de plantillas ejecutivas
│   ├── templates/                # 8 plantillas vacías (con placeholders)
│   │   ├── 01-ejecutivo-comite/
│   │   ├── 02-roadmap/
│   │   ├── 03-incidente-post-mortem/
│   │   ├── 04-propuesta-business-case/
│   │   ├── 05-arquitectura/
│   │   ├── 06-riesgos/
│   │   ├── 07-equipos-squads/
│   │   └── 08-rollout-despliegue/
│   ├── examples/                 # 24 ejemplos con datos ficticios
│   ├── shared/                   # CSS y JS compartidos
│   ├── components.html           # Catálogo de componentes
│   └── README.md                 # Documentación del pack
│
├── presentations/                # Presentaciones generadas
│   └── .history/
│       └── index.json            # Historial global
│
└── docs/
    └── planning/                 # Documentación de producto
```

---

## Uso

### Iniciar el Agente

```bash
/presentacion                              # flujo conversacional clásico (3 fases)
/presentacion --ayuda                      # ver opciones

# Modo express (salta las 4 preguntas iniciales):
/presentacion roadmap navy "migracion-cloud"
/presentacion incidente graphite
/presentacion comite

# Gestionar presentaciones existentes:
/presentacion list                         # listar todas
/presentacion open <nombre> [version]      # devolver el file:// URL
/presentacion edit <nombre> [version]      # editar y crear v+1
```

El agente guiará a través de 3 fases (en el flujo clásico):

### Fase 1: Selección de Plantilla

El agente pregunta:
1. **¿Qué estilo visual prefieres?** → Navy *(default)*, Graphite o Bronze (ver tabla de temas más abajo)
2. ¿Qué necesitas presentar?
3. ¿Para quién es la presentación?
4. ¿Qué decisión necesitan tomar?

Basado en las respuestas, sugiere una de las 8 plantillas disponibles:

| Tipo de Presentación | Plantilla |
|---------------------|-----------|
| Estado general, comité | 01-ejecutivo-comite |
| Avance proyectos, roadmap | 02-roadmap |
| Incidente, post-mortem | 03-incidente-post-mortem |
| Propuesta, business case | 04-propuesta-business-case |
| Arquitectura técnica | 05-arquitectura |
| Riesgos, mitigación | 06-riesgos |
| Equipos, squads | 07-equipos-squads |
| Despliegue, rollout | 08-rollout-despliegue |

### Fase 2: Recopilación de Datos

El agente lee la plantilla seleccionada y pregunta por cada placeholder:

- **Texto libre obligatorio**: `[Nombre del Proyecto]` — se pregunta siempre
- **Texto opcional con default**: `[Título Slide 2 | Resumen ejecutivo]` — NO se pregunta uno a uno; el agente avisa cuántos hay y te deja personalizar selectivamente
- **Fecha**: `[DD/MM/AAAA]`
- **Número**: `[##]`
- **Porcentaje**: `[##.#] %`
- **Semáforo**: `[Verde / Ámbar / Rojo]`

Ver la tabla completa de tipos en [Placeholders](#placeholders).

### Fase 3: Preview + Generación

El agente:
1. Confirma los datos ingresados
2. *(opcional)* Llama a `action=preview` para mostrar el resumen de placeholders y un fragmento del HTML antes de escribir
3. Sugiere un nombre para el proyecto (kebab-case)
4. Genera el HTML con los datos reales
5. Guarda en `presentations/{nombre}-v{version}/` y devuelve el `file://` URL

---

## Tool: presentation

La tool `presentation` soporta 7 acciones:

### generate

Genera una nueva presentación (incrementa la versión automáticamente si ya existe).

```
presentation({
  action: "generate",
  projectName: "mi-proyecto",
  templatePath: "templates-pack/templates/01-ejecutivo-comite/index.html",
  data: '{"Título": "Reporte Q2", "Estado": "Verde"}'
})
```

**Validaciones**: `projectName` debe ser kebab-case (1–50 chars `a-z`, `0-9`, `-`); `templatePath` debe estar dentro de `templates-pack/templates/`; `data` debe ser un objeto JSON.

### preview

Igual que `generate` pero **no escribe a disco**. Devuelve los primeros 4000 chars del HTML y la lista de placeholders faltantes. Útil para confirmar con el usuario antes de la versión final.

```
presentation({
  action: "preview",
  templatePath: "...",
  data: "..."
})
```

### list

Lista todas las presentaciones generadas.

```
presentation({ action: "list" })
```

### get

Obtiene detalles completos (incluido el HTML) de una versión específica.

```
presentation({ action: "get", projectName: "mi-proyecto", version: 1 })
```

### open

Devuelve la ruta absoluta y el `file://` URL del HTML de una versión, listo para abrir en el navegador.

```
presentation({ action: "open", projectName: "mi-proyecto" })  // última versión
presentation({ action: "open", projectName: "mi-proyecto", version: 2 })
```

### prefill

Devuelve el `data` de una versión existente para usarlo como punto de partida y crear la siguiente versión (sustento de `/presentacion edit`).

```
presentation({ action: "prefill", projectName: "mi-proyecto" })
```

### diff

Compara datos entre versiones de un proyecto.

```
presentation({ action: "diff", projectName: "mi-proyecto" })
```

### Variables de entorno

| Variable | Default | Uso |
|---|---|---|
| `SLIDEDECK_ROOT_DIR` | `process.cwd()` | Raíz del proyecto (de aquí cuelgan los defaults siguientes) |
| `SLIDEDECK_PRESENTATIONS_DIR` | `<root>/presentations` | Dónde se guardan las presentaciones generadas |
| `SLIDEDECK_TEMPLATES_DIR` | `<root>/templates-pack/templates` | Base canónica para validar `templatePath` |

---

## Plantillas

### Estructura de una Plantilla

Cada plantilla en `templates-pack/templates/` contiene:

- `index.html` - Plantilla HTML con placeholders
- `styles.css` - Estilos específicos (importa shared/)
- `assets/` - Recursos opcionales

### Placeholders

Los placeholders siguen la convención `[texto entre corchetes]`:

| Patrón | Tipo | Ejemplo |
|--------|------|---------|
| `[Texto]` | Texto libre obligatorio | `[Nombre del Proyecto]` |
| `[Clave \| valor por defecto]` | Texto opcional con default | `[Título Slide 2 \| Resumen ejecutivo]` |
| `[DD/MM/AAAA]` | Fecha | `[01/01/2026]` |
| `[DD/MM HH:MM]` | Fecha + hora (timestamps de incidente) | `[14/05 09:23]` |
| `[HH:MM]` | Hora | `[09:23]` |
| `[##]` | Número entero | `[25]` |
| `[##] %` | Porcentaje entero | `[85] %` |
| `[##.#] %` | Porcentaje con decimal | `[85.5] %` |
| `[Verde / Ámbar / Rojo]` | Semáforo | `[Verde]` |
| `[Tema \| theme-navy]` | Tema visual (clase del `<body>`) | `theme-navy`, `theme-graphite`, `theme-bronze` |

**Placeholders con default**: si el JSON no incluye la clave (o la incluye vacía), la tool inyecta el valor por defecto definido en la plantilla. Útil para títulos de slide, eyebrows y otros textos que rara vez se personalizan.

**Versión completa vs express**: cada plantilla incluye su versión completa (8–11 slides) y una versión express (3 slides: portada + resumen + decisiones). Ambas viven en el mismo `index.html`, separadas por un tag `Express` en el encabezado.

### Componentes Reutilizables

Ver `templates-pack/components.html` para el catálogo completo:

- KPI cards (`.kpi`) y grids de KPI (`.kpi-grid--3/--4/--5/--6`)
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

---

## Versionado

Cada presentación generada crea una versión independiente:

```
presentations/
├── mi-proyecto-v1/
│   ├── presentation.html    # HTML generado
│   ├── data.json            # Datos utilizados
│   └── .changelog.md        # Historial de cambios
├── mi-proyecto-v2/
│   ├── presentation.html
│   ├── data.json
│   └── .changelog.md
└── .history/
    └── index.json           # Historial global
```

### Historial Global

El archivo `presentations/.history/index.json` mantiene el registro de todos los proyectos y sus versiones.

---

## Personalización

### Cambiar Colores

Edita `templates-pack/shared/tokens.css` para cambiar la paleta de todas las plantillas:

```css
:root {
  --brand: oklch(0.28 0.05 255);    /* Navy ejecutivo */
  --accent: oklch(0.55 0.13 250);   /* Azul acción */
  --green: oklch(0.60 0.14 150);    /* Semáforo verde */
  --amber: oklch(0.74 0.16 75);     /* Semáforo ámbar */
  --red: oklch(0.56 0.20 25);       /* Semáforo rojo */
}
```

### Temas Predefinidos

El agente pregunta por el tema en la **Fase 1** (selección). El tema elegido se inyecta automáticamente como clase del `<body>` de la plantilla mediante el placeholder `[Tema | theme-navy]`.

| Tema | Clase | Uso típico |
|------|-------|------------|
| Navy *(default)* | `theme-navy` | Comités, reportes corporativos formales |
| Graphite | `theme-graphite` | Presentaciones técnicas y arquitectura |
| Bronze | `theme-bronze` | Presentaciones de mayor impacto narrativo |

Para forzar un tema sin pasar por el agente, edita el HTML generado o ajusta el valor de `Tema` en `data.json` y re-genera.

### Cambiar Fuente

Edita el `@import` en `templates-pack/shared/slide-deck.css` y actualiza `--font-sans` en `tokens.css`.

---

## Exportar a PDF

1. Abre la plantilla en Chrome o Edge
2. Presiona `Ctrl+P` (Windows/Linux) o `Cmd+P` (macOS)
3. Configura:
   - Destino: "Guardar como PDF"
   - Diseño: Horizontal
   - Márgenes: Ninguno
   - Gráficos de fondo: Activado
4. Guardar

---

## Restricciones V1

- Sin exportación directa a PDF/PPTX (se usa "imprimir como PDF" del navegador, ver arriba)
- Sin colaboración multiusuario
- Sin integración con sistemas externos
- Sin plantillas personalizadas por usuario

---

## Tecnologías

- **Runtime**: OpenCode (Node.js)
- **Lenguaje**: TypeScript (tool), Markdown (agent/skills)
- **Plantillas**: HTML + CSS vanilla
- **Navegación**: JavaScript vanilla (deck.js)
- **Sin frameworks**: Todo el código es vanilla

---

## Desarrollo

### Agregar una Nueva Plantilla

1. Crea el directorio en `templates-pack/templates/09-nueva-plantilla/`
2. Crea `index.html` con placeholders `[entre corchetes]`
3. Crea `styles.css` que importe los shared:
   ```css
   @import url("../../shared/slide-deck.css");
   @import url("../../shared/components.css");
   ```
4. Actualiza el mapeo en `presentation-select/SKILL.md`
5. Crea ejemplos en `templates-pack/examples/09-nueva-plantilla/`

### Modificar la Tool

La tool está en `.opencode/tools/presentation.ts`. Para cambios:
1. Edita el archivo TypeScript
2. Prueba con `presentation({ action: "list" })`
3. Verifica que las acciones funcionen correctamente

---

## Documentación

- [Pack de Plantillas](./templates-pack/README.md) — Guía de edición manual de plantillas y componentes
- [Planificación](./docs/planning/README.md) — Índice de documentación de producto (fases 0–5)
- [Resultados de pruebas](./docs/qa/test-results.md) — Estado final de la suite (validación 100%)
- [Reporte de QA](./docs/qa-report.md) — Resumen ejecutivo de QA
- [Guía de validación](./docs/qa-validation-guide.md) — Cómo correr y leer las pruebas de calidad

---

## Licencia

Proyecto interno para Jefatura de Aplicaciones.

---

*SlideDeck Agent v1.0 - Mayo 2026*