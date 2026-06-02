# Descomposición Técnica

## SlideDeck Agent - Fase 3: Diseño

---

## 1. Estructura de Directorios

```
.opencode/
├── commands/
│   └── presentacion.md              # Command: /presentacion
├── agents/
│   └── presentation.md              # Agent: presentation
├── skills/
│   ├── presentation-select/
│   │   └── SKILL.md                 # Skill: selección de plantilla
│   ├── presentation-fill/
│   │   └── SKILL.md                 # Skill: recopilación de datos
│   └── presentation-generate/
│       └── SKILL.md                 # Skill: generación final
└── tools/
    └── presentation.ts              # Tool: generate, list, get, diff

templates/                           # Plantillas existentes
├── 01-ejecutivo-comite/
├── 02-roadmap/
├── 03-incidente-post-mortem/
├── 04-propuesta-business-case/
├── 05-arquitectura/
├── 06-riesgos/
├── 07-equipos-squads/
└── 08-rollout-despliegue/

presentations/                       # Salida generada
├── .history/
│   └── index.json                   # Historial global
├── {proyecto}-v1/
│   ├── presentation.html            # HTML generado
│   ├── data.json                    # Datos usados
│   └── .changelog.md                # Cambios
└── {proyecto}-v2/
    ├── presentation.html
    ├── data.json
    └── .changelog.md
```

---

## 2. Descomposición por Componente

### 2.1 Command: /presentacion

**Archivo:** `.opencode/commands/presentacion.md`

```
presentacion.md
├── Frontmatter
│   ├── description: string
│   ├── agent: "presentation"
│   └── subtask: true
└── Template
    └── Prompt con $ARGUMENTS
```

**Responsabilidades:**
- Recibir argumentos del usuario
- Invocar agente presentation
- Pasar contexto inicial

**Dependencias:**
- Agent: presentation

---

### 2.2 Agent: presentation

**Archivo:** `.opencode/agents/presentation.md`

```
presentation.md
├── Frontmatter
│   ├── description: string
│   ├── mode: "subagent"
│   ├── temperature: 0.2
│   └── permission
│       ├── read: allow
│       ├── glob: allow
│       ├── grep: allow
│       ├── edit: allow
│       ├── bash: ask
│       ├── skill: allow
│       └── question: allow
└── Prompt
    ├── Instrucciones generales
    ├── Lista de plantillas
    └── Flujo de trabajo
```

**Responsabilidades:**
- Orquestar flujo completo
- Cargar skills según fase
- Invocar tools según necesidad
- Interactuar con usuario

**Dependencias:**
- Skills: presentation-select, presentation-fill, presentation-generate
- Tools: presentation, question, skill

---

### 2.3 Skill: presentation-select

**Archivo:** `.opencode/skills/presentation-select/SKILL.md`

```
SKILL.md
├── Frontmatter
│   ├── name: "presentation-select"
│   └── description: string
└── Contenido
    ├── Propósito
    ├── Flujo
    │   ├── P1: ¿Qué presentar?
    │   ├── P2: ¿Para quién?
    │   ├── P3: ¿Qué decisión?
    │   └── Mapeo a plantilla
    ├── Mapeo de respuestas
    └── Confirmación
```

**Responsabilidades:**
- Guiar selección de plantilla
- Hacer preguntas de contexto
- Mapear respuestas a plantilla
- Confirmar selección

**Dependencias:**
- Ninguna

**Lógica de Mapeo:**

```
RESPUESTA → PLANTILLA
─────────────────────────────────────────
"informar estado"      → 01-ejecutivo-comite
"avance proyectos"     → 02-roadmap
"incidente"            → 03-incidente-post-mortem
"propuesta/aprobación" → 04-propuesta-business-case
"arquitectura"         → 05-arquitectura
"riesgos"              → 06-riesgos
"equipos/squads"       → 07-equipos-squads
"despliegue/rollout"   → 08-rollout-despliegue
```

---

### 2.4 Skill: presentation-fill

**Archivo:** `.opencode/skills/presentation-fill/SKILL.md`

```
SKILL.md
├── Frontmatter
│   ├── name: "presentation-fill"
│   └── description: string
└── Contenido
    ├── Propósito
    ├── Flujo
    │   ├── Leer plantilla
    │   ├── Identificar placeholders
    │   ├── Agrupar por secciones
    │   ├── Preguntar por sección
    │   └── Validar completitud
    ├── Tipos de placeholders
    ├── Agrupación por secciones
    └── Validación
```

**Responsabilidades:**
- Identificar placeholders en plantilla
- Organizar preguntas por sección
- Validar formatos de datos
- Verificar completitud

**Dependencias:**
- Plantilla seleccionada (de presentation-select)

**Parsing de Placeholders:**

```
PLANTILLA HTML → PLACEHOLDERS
─────────────────────────────────────────
[Texto entre corchetes] → Campo de texto
[DD/MM/AAAA]           → Campo de fecha
[##]                   → Campo numérico
[##.#] %               → Campo de porcentaje
[Verde / Ámbar / Rojo] → Campo de semáforo
```

---

### 2.5 Skill: presentation-generate

**Archivo:** `.opencode/skills/presentation-generate/SKILL.md`

```
SKILL.md
├── Frontmatter
│   ├── name: "presentation-generate"
│   └── description: string
└── Contenido
    ├── Propósito
    ├── Flujo
    │   ├── Confirmar datos
    │   ├── Determinar nombre
    │   ├── Invocar tool
    │   ├── Mostrar resumen
    │   └── Preguntar ajustes
    ├── Nombre del proyecto
    └── Confirmación
```

**Responsabilidades:**
- Confirmar datos con usuario
- Determinar nombre del proyecto
- Invocar tool presentation
- Mostrar resumen de generación

**Dependencias:**
- Datos recopilados (de presentation-fill)

**Validación de Nombre:**

```
REGLA                      → EJEMPLO VÁLIDO
─────────────────────────────────────────
Kebab-case                → caida-pagos
Sin caracteres especiales → sso-corporativo
Máximo 30 caracteres      → migracion-cloud
Descriptivo               → incidente-pagos
```

---

### 2.6 Tool: presentation

**Archivo:** `.opencode/tools/presentation.ts`

```
presentation.ts
├── Imports
│   ├── tool from "@opencode-ai/plugin"
│   ├── fs from "fs"
│   └── path from "path"
├── Constantes
│   ├── PRESENTATIONS_DIR
│   └── HISTORY_FILE
├── Tool Definition
│   ├── description: string
│   ├── args
│   │   ├── action: enum
│   │   ├── projectName: string (optional)
│   │   ├── templatePath: string (optional)
│   │   ├── data: string (optional)
│   │   └── version: number (optional)
│   └── execute(args, context)
│       ├── action: "generate"
│       │   ├── Validar args
│       │   ├── Determinar versión
│       │   ├── Crear directorio
│       │   ├── Leer plantilla
│       │   ├── Reemplazar placeholders
│       │   ├── Guardar HTML
│       │   ├── Guardar data.json
│       │   ├── Guardar .changelog.md
│       │   └── Actualizar historial
│       ├── action: "list"
│       │   ├── Leer historial
│       │   └── Formatear lista
│       ├── action: "get"
│       │   ├── Buscar en historial
│       │   └── Retornar detalles
│       └── action: "diff"
│           ├── Leer versiones
│           └── Comparar datos
└── Export default
```

**Responsabilidades:**
- Generar HTML con datos reales
- Gestionar versiones
- Mantener historial
- Comparar versiones

**Dependencias:**
- @opencode-ai/plugin
- fs (Node.js)
- path (Node.js)

---

## 3. Descomposición por Función

### 3.1 Generación de HTML

```
generateHTML(templatePath, data)
├── readTemplate(templatePath)
│   └── fs.readFileSync()
├── parsePlaceholders(template)
│   └── regex: /\[([^\]]+)\]/g
├── replacePlaceholders(template, data)
│   └── template.replace(regex, value)
├── validateHTML(html)
│   └── Verificar estructura
└── return html
```

### 3.2 Gestión de Versiones

```
manageVersion(projectName)
├── loadHistory()
│   └── JSON.parse(fs.readFileSync())
├── getProjectVersions(projectName)
│   └── history.projects[projectName]
├── determineNextVersion(versions)
│   └── versions.length + 1
├── createProjectDir(projectName, version)
│   └── fs.mkdirSync()
└── return version
```

### 3.3 Actualización de Historial

```
updateHistory(projectName, versionData)
├── loadHistory()
├── findOrCreateProject(projectName)
├── addVersion(versionData)
├── saveHistory()
│   └── fs.writeFileSync()
└── return updatedHistory
```

### 3.4 Reemplazo de Placeholders

```
replacePlaceholders(html, data)
├── for each placeholder in data
│   ├── escapeRegex(placeholder)
│   ├── createRegex(escaped)
│   └── html.replace(regex, value)
├── validateNoPlaceholdersLeft(html)
│   └── Verificar que no queden [ ]
└── return html
```

---

## 4. Descomposición por Flujo

### 4.1 Flujo de Selección

```
Flujo Selección
├── Inicio
│   ├── Cargar skill presentation-select
│   └── Mostrar bienvenida
├── Pregunta 1
│   ├── question("¿Qué necesitas presentar?")
│   └── Capturar respuesta
├── Pregunta 2
│   ├── question("¿Para quién es?")
│   └── Capturar respuesta
├── Pregunta 3
│   ├── question("¿Qué decisión necesitan tomar?")
│   └── Capturar respuesta
├── Mapeo
│   ├── Analizar respuestas
│   └── Sugerir plantilla
├── Confirmación
│   ├── question("¿Usar plantilla X?")
│   └── Capturar decisión
└── Fin
    └── Retornar plantilla seleccionada
```

### 4.2 Flujo de Recopilación

```
Flujo Recopilación
├── Inicio
│   ├── Cargar skill presentation-fill
│   └── Leer plantilla seleccionada
├── Parsing
│   ├── Identificar placeholders
│   ├── Agrupar por secciones
│   └── Priorizar obligatorios
├── Recopilación
│   ├── Para cada sección
│   │   ├── Mostrar descripción
│   │   ├── Para cada placeholder
│   │   │   ├── question("placeholder")
│   │   │   └── Capturar valor
│   │   └── Validar sección
│   └── Continuar hasta completar
├── Validación
│   ├── Verificar obligatorios
│   ├── Verificar formatos
│   └── Marcar incompletos
└── Fin
    └── Retornar datos recopilados
```

### 4.3 Flujo de Generación

```
Flujo Generación
├── Inicio
│   ├── Cargar skill presentation-generate
│   └── Recibir datos recopilados
├── Confirmación
│   ├── Mostrar resumen de datos
│   └── question("¿Datos correctos?")
├── Nombre
│   ├── Sugerir nombre
│   └── question("¿Nombre del proyecto?")
├── Generación
│   ├── Invocar tool presentation({action: "generate", ...})
│   └── Capturar resultado
├── Resumen
│   ├── Mostrar ruta generada
│   ├── Mostrar versión
│   └── Mostrar cantidad de slides
└── Fin
    ├── question("¿Desea ajustes?")
    └── Retornar resultado
```

---

## 5. Diagramas de Secuencia

### 5.1 Secuencia Principal

```
Usuario    Command    Agent    Skill-Select    Skill-Fill    Skill-Gen    Tool
   │          │         │          │               │             │          │
   │─/present──▶│         │          │               │             │          │
   │          │─invoke──▶│          │               │             │          │
   │          │         │─load────▶│               │             │          │
   │          │         │◀─instruc─│               │             │          │
   │◀─pregunta─│◀────────│          │               │             │          │
   │─respuesta─▶│────────▶│          │               │             │          │
   │          │         │─load───────────────────▶│             │          │
   │          │         │◀─instruc────────────────│             │          │
   │◀─pregunta─│◀────────│          │               │             │          │
   │─respuesta─▶│────────▶│          │               │             │          │
   │          │         │─load──────────────────────────────▶│          │
   │          │         │◀─instruc───────────────────────────│          │
   │◀─confirma─│◀────────│          │               │             │          │
   │─ok────────▶│────────▶│          │               │             │─invoke──▶│
   │          │         │          │               │             │◀─result──│
   │◀─resumen──│◀────────│          │               │             │          │
   │          │         │          │               │             │          │
```

### 5.2 Secuencia de Excepción

```
Usuario    Command    Agent    Skill-Fill    Tool
   │          │         │          │           │
   │◀─pregunta─│◀────────│          │           │
   │─vacío─────▶│────────▶│          │           │
   │          │         │─validar─▶│           │
   │          │         │◀─error───│           │
   │◀─faltante─│◀────────│          │           │
   │─completo──▶│────────▶│          │           │
   │          │         │─ok──────▶│           │
   │          │         │          │           │
```

---

## 6. Dependencias entre Componentes

```
                    ┌─────────────────┐
                    │   /presentacion │
                    │   (Command)     │
                    └────────┬────────┘
                             │
                             ▼
                    ┌─────────────────┐
                    │   presentation  │
                    │   (Agent)       │
                    └────────┬────────┘
                             │
        ┌────────────────────┼────────────────────┐
        │                    │                    │
        ▼                    ▼                    ▼
┌───────────────┐   ┌───────────────┐   ┌───────────────┐
│ select        │   │ fill          │   │ generate      │
│ (Skill)       │   │ (Skill)       │   │ (Skill)       │
└───────┬───────┘   └───────┬───────┘   └───────┬───────┘
        │                   │                   │
        └───────────────────┼───────────────────┘
                            │
                            ▼
                   ┌───────────────┐
                   │ presentation  │
                   │ (Tool)        │
                   └───────┬───────┘
                           │
              ┌────────────┼────────────┐
              ▼            ▼            ▼
     ┌──────────────┐ ┌──────────┐ ┌──────────┐
     │ presentation │ │ data.json│ │ history  │
     │ .html        │ │          │ │ .json    │
     └──────────────┘ └──────────┘ └──────────┘
```

---

## 7. Complejidad por Componente

| Componente | Complejidad | Líneas Estimadas | Tiempo |
|------------|-------------|------------------|--------|
| Command | Baja | 10 | 30 min |
| Agent | Media | 50 | 1 hora |
| Skill select | Media | 80 | 2 horas |
| Skill fill | Alta | 120 | 3 horas |
| Skill generate | Media | 60 | 1.5 horas |
| Tool | Alta | 200 | 4 horas |
| **Total** | | **520** | **12 horas** |

---

## 8. Riesgos Técnicos por Componente

| Componente | Riesgo | Mitigación |
|------------|--------|------------|
| Command | No invoca agente | Verificar nombre de agente |
| Agent | No carga skills | Verificar frontmatter de skills |
| Skill select | Mapeo incorrecto | Testing con casos reales |
| Skill fill | Parsing falla | Expresiones regulares robustas |
| Skill generate | Nombre inválido | Validación estricta |
| Tool | Error de escritura | Manejo de errores, permisos |

---

## 9. Criterios de Aceptación Técnicos

| Componente | Criterio |
|------------|----------|
| Command | Se ejecuta con /presentacion |
| Agent | Se invoca como subagente |
| Skill select | Carga correctamente |
| Skill fill | Identifica placeholders |
| Skill generate | Invoca tool correctamente |
| Tool | Genera HTML válido |
| Tool | Versionado funciona |
| Tool | Historial se actualiza |

---

*Documento generado: Mayo 2026*
*Versión: 1.0*
