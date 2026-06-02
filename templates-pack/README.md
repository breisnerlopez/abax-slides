# Pack de Plantillas Ejecutivas — Jefatura de Aplicaciones

Ocho formatos de presentación en HTML, formato **16:9**, estilo ejecutivo, sobrio y moderno. Todo el contenido viene con placeholders (`[Texto entre corchetes]`). Sin datos reales, sin texto incrustado en imágenes y sin compilación: puedes abrir cualquier archivo y editarlo directamente.

---

## Contenido del pack

```
.
├── index.html                    ← Landing con índice de las 8 plantillas
├── components.html               ← Catálogo de componentes reutilizables
├── README.md                     ← Este archivo
├── shared/
│   ├── tokens.css                ← Variables globales (colores, fuentes, espacios)
│   ├── components.css            ← Estilos de los componentes reutilizables
│   ├── slide-deck.css            ← Layout 16:9, navegación, impresión
│   └── deck.js                   ← Navegación con teclado + modo presentación
├── templates/                    ← Plantillas vacías (con placeholders)
│   ├── 01-ejecutivo-comite/
│   │   ├── index.html            ← Plantilla completa + versión express
│   │   ├── styles.css            ← Importa shared/ y permite overrides locales
│   │   └── assets/               ← Activos propios (logos, imágenes)
│   ├── 02-roadmap/
│   ├── 03-incidente-post-mortem/
│   ├── 04-propuesta-business-case/
│   ├── 05-arquitectura/
│   ├── 06-riesgos/
│   ├── 07-equipos-squads/
│   └── 08-rollout-despliegue/
└── examples/                     ← 24 ejemplos · 3 escenarios por plantilla
    ├── index.html                ← Landing de ejemplos
    ├── 01-ejecutivo-comite/
    │   ├── banca-core-bancario.html
    │   ├── retail-temporada-alta.html
    │   └── salud-historia-clinica.html
    ├── 02-roadmap/               ← plataforma-pagos / cloud-migration / modernizacion-erp
    ├── 03-incidente-post-mortem/ ← caida-pagos / lentitud-cajas / perdida-bd
    ├── 04-propuesta-business-case/← sso / ia-soporte / microservicios
    ├── 05-arquitectura/          ← motor-reco / api-gateway / eventos
    ├── 06-riesgos/               ← transformacion / proveedor-pagos / black-friday
    ├── 07-equipos-squads/        ← banca-digital / marketplace / soporte
    └── 08-rollout-despliegue/    ← pos / app-movil / migracion-bd
```

> **¿Plantilla o ejemplo?** Las plantillas en `templates/` son el esqueleto editable con placeholders `[Entre corchetes]`. Los archivos en `examples/` son las mismas plantillas con datos ficticios completos para ver cómo lucen "armadas". Para crear una presentación nueva, copia la plantilla vacía y reemplaza placeholders.

### Las 8 plantillas

| Nº | Plantilla | Slides completa | Express | Uso principal |
|---:|---|---:|---:|---|
| 01 | Ejecutivo / Comité | 8 | 3 | Estado general, decisiones de comité |
| 02 | Roadmap / Estado de Proyectos | 9 | 3 | Avance, dependencias y entregables |
| 03 | Incidente / Post Mortem | 10 | 3 | Trazabilidad, causa raíz, correctivas |
| 04 | Propuesta / Business Case | 10 | 3 | Aprobación de inversiones / mejoras |
| 05 | Arquitectura / Solución Técnica | 11 | 3 | Diseño, componentes, observabilidad |
| 06 | Riesgos | 10 | 3 | Matriz, priorización, mitigación |
| 07 | Seguimiento de Equipos / Squads | 9 | 3 | Foco, carga y bloqueos por equipo |
| 08 | Rollout / Despliegue | 11 | 3 | Alcance, fases, rollback, monitoreo |

Cada plantilla incluye **versión completa** (todas las slides del brief) y **versión express** (3 slides: portada, resumen, decisiones / próximos pasos), separadas con un tag `Express` en el encabezado.

---

## Cómo abrir las plantillas

Las plantillas son archivos HTML estáticos, **no requieren servidor** ni instalación.

1. Abre `index.html` (en la raíz del pack) en cualquier navegador moderno: Chrome, Edge, Firefox o Safari.
2. Desde ahí, haz clic en cualquiera de las 8 plantillas. También puedes abrir directamente `templates/0X-…/index.html`.
3. Las plantillas usan fuentes de Google Fonts (IBM Plex Sans / Mono). Si trabajas **sin conexión**, la página seguirá funcionando con la fuente de fallback (Helvetica), pero el resultado se ve mejor con conexión.

### Navegación

| Acción | Tecla / botón |
|---|---|
| Slide siguiente | `→` · `PageDown` · botón `›` |
| Slide anterior | `←` · `PageUp` · botón `‹` |
| Ir al inicio / fin | `Home` · `End` |
| Alternar modo presentación / vista total | `P` · botón "Presentar" |
| Salir de presentación | `Esc` |
| Imprimir / PDF | `Ctrl+P` · `Cmd+P` · botón "PDF" |

La posición del slide se persiste en `localStorage` por archivo (al recargar vuelves donde estabas).

---

## Cómo editar las plantillas

El código está sin minificar, sin frameworks y sin bundlers. Cualquier IA (Claude, GPT, Copilot, **OpenCode**, etc.) o editor de texto (VS Code, Sublime, etc.) puede modificarlo directamente.

### Editar texto

Abre `templates/0X-…/index.html` y reemplaza los placeholders por contenido real:

```html
<dd>[Periodo evaluado]</dd>     ←  cambia a:  <dd>Q2 — 2026</dd>
<span class="ph">[Estado]</span> ←  cambia a:  <span class="ph">Verde</span>
```

Convención de placeholders (ejemplos típicos para edición manual):

| Tipo | Placeholder |
|---|---|
| Sistema | `[Sistema / Aplicación]` |
| Iniciativa | `[Nombre de iniciativa]` |
| Responsable | `[Responsable / Equipo]` |
| Fecha | `[DD/MM/AAAA]` |
| Cantidad | `[##]` |
| Porcentaje | `[##.#] %` |
| Semáforo | `[Verde / Ámbar / Rojo]` |
| Tema | `[Tema | theme-navy]` *(opciones: `theme-navy`, `theme-graphite`, `theme-bronze`)* |
| Texto con default | `[Clave \| valor por defecto]` *(usado por el agente; si no se personaliza, queda el default)* |

> Para el detalle formal del parser usado por el agente (`/presentacion`) ver la
> sección **Placeholders** en el [README raíz](../README.md#placeholders).

### Cambiar el estado de un semáforo

Reemplaza la clase del `chip` o del `dot`:

```html
<span class="chip chip--green">Verde</span>
<span class="chip chip--amber">Ámbar</span>
<span class="chip chip--red">Rojo</span>
<span class="chip">Neutro</span>
```

### Agregar o eliminar slides

Cada slide es un `<section class="slide">`. Para agregar uno, copia un bloque completo y modifica el contenido. La navegación se actualiza sola (los contadores se calculan desde el JS).

```html
<section class="slide" data-screen-label="07 Próximos hitos">
  <header class="slide__header">…</header>
  <div class="slide__body">…</div>
  <footer class="slide__footer">…</footer>
</section>
```

> El atributo `data-screen-label` es opcional pero ayuda a herramientas de revisión.

### Usar componentes reutilizables

Abre **`components.html`** para ver todos los componentes listos para copiar (KPI cards, semáforos, timeline, roadmap, matriz de riesgos, checklist, decisión, plan de acción, arquitectura, mensaje ejecutivo).

---

## Cambiar colores y tipografía

Toda la paleta vive en **`shared/tokens.css`**. Edita ese archivo y cambian **todas las plantillas** a la vez.

```css
/* shared/tokens.css */
:root {
  /* Tipografía */
  --font-sans: "IBM Plex Sans", "Helvetica Neue", Helvetica, sans-serif;
  --font-mono: "IBM Plex Mono", "Menlo", "Courier New", monospace;

  /* Marca */
  --brand:  oklch(0.28 0.05 255);   /* Navy ejecutivo — cambia aquí */
  --accent: oklch(0.55 0.13 250);   /* Azul de acción */

  /* Semáforos */
  --green:  oklch(0.60 0.14 150);
  --amber:  oklch(0.74 0.16 75);
  --red:    oklch(0.56 0.20 25);
}
```

### Cambiar solo la fuente

Reemplaza el `@import` al inicio de `shared/slide-deck.css` (línea 1) por otro de Google Fonts:

```css
@import url("https://fonts.googleapis.com/css2?family=TU+FUENTE&display=swap");
```

Y actualiza `--font-sans` en `shared/tokens.css`.

### Cambiar solo el color de una plantilla

Cada plantilla tiene su propio `styles.css` que importa los compartidos. Añade overrides ahí sin tocar las demás:

```css
/* templates/01-ejecutivo-comite/styles.css */
@import url("../../shared/slide-deck.css");
@import url("../../shared/components.css");

:root {
  --brand: oklch(0.30 0.08 30);   /* override solo en esta plantilla */
}
```

### Alternar entre los 3 temas predefinidos

El pack incluye **tres temas listos para usar**, definidos en `shared/tokens.css`. Para aplicar uno, añade la clase al `<body>` del archivo HTML:

| Tema | Clase | Brand | Acento |
|---|---|---|---|
| Navy *(default)* | `theme-navy` *(o ninguno)* | Navy ejecutivo | Azul acción |
| Graphite | `theme-graphite` | Carbón neutro | Teal apagado |
| Bronze | `theme-bronze` | Marrón cálido | Ámbar tostado |

```html
<body class="theme-graphite">      ← cambia toda la presentación a Graphite
  …
</body>
```

> Los 24 ejemplos del pack rotan estos tres temas (uno distinto por escenario) — así cada plantilla tiene tres variantes visibles en `examples/`. El landing de ejemplos muestra el tema asignado a cada uno.

---

## Exportar a PDF

Las plantillas tienen reglas CSS de impresión que producen **una página 16:9 por slide** (13.33 × 7.5 in, idéntico al formato PowerPoint widescreen).

### Pasos

1. Abre la plantilla en **Google Chrome** o **Microsoft Edge** (recomendado — manejan mejor el CSS de impresión).
2. Pulsa `Ctrl + P` (Windows / Linux) o `Cmd + P` (macOS), o haz clic en el botón **"PDF"** de la barra inferior.
3. En el diálogo de impresión:
   - **Destino**: "Guardar como PDF"
   - **Páginas**: Todas
   - **Diseño**: Horizontal
   - **Tamaño de papel**: deja "Predeterminado" — el CSS ya define 13.33×7.5 in
   - **Márgenes**: Ninguno
   - **Escala**: Predeterminada (100%) — **no marcar "ajustar a página"**
   - **Gráficos de fondo / Background graphics**: **activado**
4. Guardar.

### Para PowerPoint

El PDF resultante tiene el mismo tamaño de página que un PowerPoint widescreen, así que puedes:

- Insertarlo como imágenes en un PowerPoint nuevo (Insertar → Objeto → Crear desde archivo).
- O usar una herramienta de conversión PDF → PPTX si necesitas editar los textos directamente en PowerPoint.

> Recomendación: si tu flujo es PowerPoint, edita los textos en el HTML primero y exporta a PDF al final.

---

## Componentes reutilizables

Listado completo en **`components.html`**. Resumen rápido:

| Componente | Clase principal | Para qué sirve |
|---|---|---|
| Portada | `.cover` | Slide 1 de cualquier plantilla |
| KPI card | `.kpi` | Indicadores numéricos o cualitativos |
| Tabla ejecutiva | `.exec-table` | Tablas legibles para comité |
| Semáforo (chip) | `.chip--green/amber/red` | Estados en celdas y cards |
| Semáforo (dot) | `.dot--green/amber/red` | Punto de estado inline |
| Timeline | `.timeline--h` · `.timeline--v` | Hitos y secuencias |
| Roadmap | `.roadmap` | Gantt ejecutivo |
| Matriz de riesgos | `.risk-matrix` | 3×3 probabilidad × impacto |
| Checklist | `.checklist` · `.check-box` | Criterios de entrada / preparación |
| Bloque de decisión | `.decision` | Pedido formal de decisión |
| Plan de acción | `.action-plan` | Acciones numeradas con responsable |
| Diagrama arquitectura | `.arch` · `.arch-node` | Capas y nodos técnicos |
| Mensaje ejecutivo | `.exec-message` | Cita de cierre |
| Callout | `.callout--brand/accent/green/amber/red` | Bloques destacados |
| Barra de progreso | `.progress--green/amber/red` | Avance en tablas |
| Fact list | `.fact-list` · `.fact` | Pares clave-valor |

---

## Convenciones del código

- **HTML semántico**: `<section>` para slides, `<header>` / `<footer>` para metadatos.
- **Sin frameworks**: HTML + CSS + un único archivo JS (`shared/deck.js`) de ~150 líneas para la navegación.
- **Variables CSS**: toda la teoría visual vive en `shared/tokens.css`.
- **Nombres en kebab-case**: `.exec-table`, `.kpi-grid`, `.risk-matrix`.
- **Modificadores BEM**: `.kpi--primary`, `.chip--green`, `.timeline--h`.
- **Sin emojis ni iconos pintados a mano** — uso de tipografía y color para diferenciar estados.
- **Placeholders explícitos**: `[Entre corchetes]` para todo dato variable.

---

## Solución de problemas

| Problema | Causa probable | Solución |
|---|---|---|
| Las fuentes se ven distintas | Sin conexión a Google Fonts | Conéctate o sustituye `--font-sans` por una fuente local en `shared/tokens.css` |
| El PDF imprime borde blanco | Márgenes activados | En el diálogo de impresión, márgenes = "Ninguno" |
| Los colores no salen al imprimir | "Background graphics" desactivado | Activarlo en el diálogo de impresión |
| La barra de navegación aparece en el PDF | El JS aún no se ejecutó | Espera 1 segundo antes de imprimir; el CSS la oculta con `@media print` |
| El layout se desborda al editar texto | Texto demasiado largo en un componente | Acortar el texto o reducir el `font-size` puntualmente con estilo inline |

---

## Licencia y uso

Pack interno para la Jefatura de Aplicaciones. Editable libremente para uso interno.

— *v1.0 · Mayo 2026*
