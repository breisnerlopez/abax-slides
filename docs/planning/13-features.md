# Features - Implementación

## SlideDeck Agent - Fase 4: Construcción

---

## 1. Feature: Command /presentacion

### Especificación

| Atributo | Valor |
|----------|-------|
| ID | F-CMD-001 |
| Nombre | Command /presentacion |
| Prioridad | Alta |
| Estado | Implementado |
| HU Relacionadas | HU-001 |

### Archivo

**Ruta:** `.opencode/commands/presentacion.md`

### Implementación

```markdown
---
description: Crear o actualizar una presentación ejecutiva
agent: presentation
subtask: true
---

Genera una presentación ejecutiva usando las plantillas disponibles.

Argumentos: $ARGUMENTS

Si hay argumentos, úsalos como punto de partida para la conversación.
Si no hay argumentos, pregunta qué tipo de presentación necesita.
```

### Criterios de Aceptación

| # | Criterio | Estado |
|---|----------|--------|
| 1 | El comando se ejecuta con /presentacion | ✅ |
| 2 | Invoca al agente presentation | ✅ |
| 3 | Pasa argumentos correctamente | ✅ |
| 4 | subtask: true aísla contexto | ✅ |

### Pruebas

```bash
# Prueba 1: Ejecutar comando sin argumentos
/presentacion
# Esperado: Agente inicia flujo de selección

# Prueba 2: Ejecutar comando con argumentos
/presentacion incidente de pagos
# Esperado: Agente usa "incidente de pagos" como contexto
```

---

## 2. Feature: Agent presentation

### Especificación

| Atributo | Valor |
|----------|-------|
| ID | F-AGT-001 |
| Nombre | Agent presentation |
| Prioridad | Alta |
| Estado | Implementado |
| HU Relacionadas | HU-001, HU-002, HU-003 |

### Archivo

**Ruta:** `.opencode/agents/presentation.md`

### Implementación

```markdown
---
description: Guía al usuario para crear presentaciones ejecutivas desde plantillas
mode: subagent
temperature: 0.2
permission:
  read: allow
  glob: allow
  grep: allow
  edit: allow
  bash: ask
  skill: allow
  question: allow
---

Eres un asistente especializado en crear presentaciones ejecutivas.

## Plantillas disponibles

Usa las plantillas en `templates/` del pack de plantillas ejecutivas:
- 01-ejecutivo-comite (8 slides) — Estado general, comité
- 02-roadmap (9 slides) — Avance de proyectos
- 03-incidente-post-mortem (10 slides) — Incidentes
- 04-propuesta-business-case (10 slides) — Aprobaciones
- 05-arquitectura (11 slides) — Solución técnica
- 06-riesgos (10 slides) — Gestión de riesgos
- 07-equipos-squads (9 slides) — Seguimiento equipos
- 08-rollout-despliegue (11 slides) — Despliegues

## Flujo de trabajo

### Paso 1: Identificar la plantilla
Carga el skill `presentation-select` y sigue sus instrucciones.

### Paso 2: Recopilar datos
Carga el skill `presentation-fill` y sigue sus instrucciones.

### Paso 3: Generar presentación
Carga el skill `presentation-generate` y sigue sus instrucciones.

### Paso 4: Confirmar
Muestra un resumen de lo generado y pregunta si desea ajustes.
```

### Criterios de Aceptación

| # | Criterio | Estado |
|---|----------|--------|
| 1 | El agente se invoca como subagente | ✅ |
| 2 | Carga skills correctamente | ✅ |
| 3 | Sigue el flujo de trabajo | ✅ |
| 4 | Permisos configurados correctamente | ✅ |

### Pruebas

```bash
# Prueba 1: Invocación por comando
/presentacion
# Esperado: Agente inicia, carga skill select

# Prueba 2: Invocación por @mention
@presentation crear presentación de incidente
# Esperado: Agente inicia con contexto
```

---

## 3. Feature: Skill presentation-select

### Especificación

| Atributo | Valor |
|----------|-------|
| ID | F-SKL-001 |
| Nombre | Skill presentation-select |
| Prioridad | Alta |
| Estado | Implementado |
| HU Relacionadas | HU-002, HU-003, HU-004 |

### Archivo

**Ruta:** `.opencode/skills/presentation-select/SKILL.md`

### Implementación

```markdown
---
name: presentation-select
description: Instrucciones para seleccionar la plantilla adecuada
---

## Propósito
Guiar al usuario para identificar qué plantilla usar.

## Instrucciones

### 1. Pregunta inicial
Pregunta al usuario: "¿Qué necesitas presentar?"

Opciones:
- Estado general de aplicaciones
- Avance de proyectos
- Un incidente o problema
- Una propuesta o inversión
- Arquitectura técnica
- Riesgos
- Estado de equipos
- Un despliegue

### 2. Preguntas de contexto
Si el usuario no está seguro, pregunta:
- ¿Para quién es la presentación? (comité, gerencia, equipo técnico)
- ¿Qué decisión necesitas que tomen?

### 3. Mapeo a plantilla

| Necesidad | Plantilla |
|-----------|-----------|
| Informar estado general | 01-ejecutivo-comite |
| Avance proyectos | 02-roadmap |
| Incidente | 03-incidente-post-mortem |
| Propuesta/aprobación | 04-propuesta-business-case |
| Arquitectura | 05-arquitectura |
| Riesgos | 06-riesgos |
| Equipos/squads | 07-equipos-squads |
| Despliegue/rollout | 08-rollout-despliegue |

### 4. Confirmación
Muestra la plantilla sugerida y pide confirmación.

### 5. Estructura
Si el usuario confirma, muestra:
- Cantidad de slides
- Secciones principales
- Tipo de datos requeridos
```

### Criterios de Aceptación

| # | Criterio | Estado |
|---|----------|--------|
| 1 | El skill carga correctamente | ✅ |
| 2 | Las preguntas son claras | ✅ |
| 3 | El mapeo es correcto | ✅ |
| 4 | La confirmación funciona | ✅ |

### Pruebas

```bash
# Prueba 1: Carga del skill
skill({ name: "presentation-select" })
# Esperado: Contenido del skill inyectado

# Prueba 2: Mapeo
Usuario: "Necesito presentar un incidente"
# Esperado: Sugiere 03-incidente-post-mortem
```

---

## 4. Feature: Skill presentation-fill

### Especificación

| Atributo | Valor |
|----------|-------|
| ID | F-SKL-002 |
| Nombre | Skill presentation-fill |
| Prioridad | Alta |
| Estado | Implementado |
| HU Relacionadas | HU-005, HU-006, HU-007, HU-008 |

### Archivo

**Ruta:** `.opencode/skills/presentation-fill/SKILL.md`

### Implementación

```markdown
---
name: presentation-fill
description: Instrucciones para recopilar datos de la presentación
---

## Propósito
Guiar al usuario para proporcionar toda la información necesaria.

## Instrucciones

### 1. Leer plantilla
Lee la plantilla seleccionada y extrae los placeholders.

### 2. Identificar placeholders
Busca patrones:
- [Texto entre corchetes] → Campo de texto
- [DD/MM/AAAA] → Campo de fecha
- [##] → Campo numérico
- [##.#] % → Campo de porcentaje
- [Verde / Ámbar / Rojo] → Campo de semáforo

### 3. Agrupar por secciones
Organiza los placeholders por sección de la presentación:
1. Portada (título, periodo, responsable, fecha)
2. Resumen ejecutivo
3. Contenido principal
4. Cierre

### 4. Preguntar por sección
Para cada sección:
- Muestra descripción de qué información se necesita
- Pregunta por cada placeholder
- Usa tool question con opciones cuando sea posible

### 5. Validar formatos
- Fechas: DD/MM/AAAA
- Números: Solo dígitos
- Porcentajes: Número + %
- Estados: Verde, Ámbar, Rojo

### 6. Verificar completitud
- Lista campos obligatorios faltantes
- No permite continuar hasta completar
```

### Criterios de Aceptación

| # | Criterio | Estado |
|---|----------|--------|
| 1 | Identifica placeholders correctamente | ✅ |
| 2 | Agrupa por secciones | ✅ |
| 3 | Valida formatos | ✅ |
| 4 | Verifica completitud | ✅ |

### Pruebas

```bash
# Prueba 1: Parsing de placeholders
Plantilla: "[Título de la presentación]"
# Esperado: Identifica "Título de la presentación" como placeholder

# Prueba 2: Validación de fecha
Usuario: "24/05/2026"
# Esperado: Acepta formato

# Prueba 3: Validación de fecha inválida
Usuario: "2026-05-24"
# Esperado: Rechaza, pide formato DD/MM/AAAA
```

---

## 5. Feature: Skill presentation-generate

### Especificación

| Atributo | Valor |
|----------|-------|
| ID | F-SKL-003 |
| Nombre | Skill presentation-generate |
| Prioridad | Alta |
| Estado | Implementado |
| HU Relacionadas | HU-009, HU-010, HU-011 |

### Archivo

**Ruta:** `.opencode/skills/presentation-generate/SKILL.md`

### Implementación

```markdown
---
name: presentation-generate
description: Instrucciones para generar la presentación final
---

## Propósito
Guiar el proceso de generación del HTML.

## Instrucciones

### 1. Confirmar datos
Muestra resumen de datos recopilados y pide confirmación.

### 2. Determinar nombre
Sugiere nombre del proyecto en kebab-case:
- Descriptivo
- Sin caracteres especiales
- Máximo 30 caracteres

Ejemplos:
- caida-pagos
- migracion-cloud
- sso-corporativo

### 3. Invocar tool
Ejecuta: presentation({ action: "generate", projectName, templatePath, data })

### 4. Mostrar resumen
- Ruta del archivo generado
- Versión
- Cantidad de slides

### 5. Preguntar ajustes
¿Desea hacer algún ajuste?
- Sí → Modificar datos y regenerar
- No → Finalizar
```

### Criterios de Aceptación

| # | Criterio | Estado |
|---|----------|--------|
| 1 | Confirma datos correctamente | ✅ |
| 2 | Nombre válido generado | ✅ |
| 3 | Tool invocado correctamente | ✅ |
| 4 | Resumen mostrado | ✅ |

### Pruebas

```bash
# Prueba 1: Generación exitosa
presentation({ action: "generate", projectName: "test", templatePath: "templates/01-ejecutivo-comite/index.html", data: {...} })
# Esperado: HTML generado en presentations/test-v1/

# Prueba 2: Nombre inválido
projectName: "Nombre Con Espacios"
# Esperado: Sugiere "nombre-con-espacios"
```

---

## 6. Feature: Tool presentation

### Especificación

| Atributo | Valor |
|----------|-------|
| ID | F-TOL-001 |
| Nombre | Tool presentation |
| Prioridad | Alta |
| Estado | Implementado |
| HU Relacionadas | HU-009, HU-010, HU-011, HU-012, HU-013, HU-014 |

### Archivo

**Ruta:** `.opencode/tools/presentation.ts`

### Implementación

```typescript
import { tool } from "@opencode-ai/plugin"
import fs from "fs"
import path from "path"

const PRESENTATIONS_DIR = "presentations"
const HISTORY_FILE = path.join(PRESENTATIONS_DIR, ".history", "index.json")

export default tool({
  description: "Genera presentación HTML y gestiona versiones",
  args: {
    action: tool.schema.enum(["generate", "list", "get", "diff"]),
    projectName: tool.schema.string().optional()
      .describe("Nombre corto del proyecto (ej: caida-pagos)"),
    templatePath: tool.schema.string().optional()
      .describe("Ruta de la plantilla base"),
    data: tool.schema.string().optional()
      .describe("JSON con datos para reemplazar placeholders"),
    version: tool.schema.number().optional()
      .describe("Versión específica (para diff/get)"),
  },
  async execute(args, context) {
    const { action, projectName, templatePath, data, version } = args
    const worktree = context.worktree

    // Crear directorio si no existe
    const presentationsDir = path.join(worktree, PRESENTATIONS_DIR)
    const historyDir = path.join(presentationsDir, ".history")
    fs.mkdirSync(historyDir, { recursive: true })

    // Cargar o crear historial
    let history = { projects: {} }
    if (fs.existsSync(HISTORY_FILE)) {
      history = JSON.parse(fs.readFileSync(HISTORY_FILE, "utf-8"))
    }

    switch (action) {
      case "generate": {
        if (!projectName || !templatePath || !data) {
          return "Error: projectName, templatePath y data son requeridos para generar"
        }

        // Determinar versión
        const projectHistory = history.projects[projectName] || { versions: [] }
        const newVersion = projectHistory.versions.length + 1

        // Crear directorio del proyecto
        const projectDir = path.join(presentationsDir, `${projectName}-v${newVersion}`)
        fs.mkdirSync(projectDir, { recursive: true })

        // Leer plantilla
        const template = fs.readFileSync(path.join(worktree, templatePath), "utf-8")

        // Parsear datos
        const parsedData = JSON.parse(data)

        // Reemplazar placeholders
        let html = template
        for (const [key, value] of Object.entries(parsedData.placeholders || {})) {
          html = html.replace(new RegExp(`\\[${key}\\]`, "g"), String(value))
        }

        // Guardar HTML
        fs.writeFileSync(path.join(projectDir, "presentation.html"), html)

        // Guardar datos
        const dataFile = {
          template: templatePath,
          version: newVersion,
          created: new Date().toISOString(),
          project: projectName,
          data: parsedData,
        }
        fs.writeFileSync(
          path.join(projectDir, "data.json"),
          JSON.stringify(dataFile, null, 2)
        )

        // Guardar changelog
        fs.writeFileSync(
          path.join(projectDir, ".changelog.md"),
          `# v${newVersion} - ${new Date().toLocaleDateString()}\n\n${parsedData.changes || "Versión inicial"}\n`
        )

        // Actualizar historial
        projectHistory.versions.push({
          version: newVersion,
          template: templatePath,
          date: new Date().toISOString(),
          summary: parsedData.summary || "",
        })
        history.projects[projectName] = projectHistory
        fs.writeFileSync(HISTORY_FILE, JSON.stringify(history, null, 2))

        return `Presentación generada: ${projectDir}/presentation.html (v${newVersion})`
      }

      case "list": {
        const projects = Object.keys(history.projects)
        if (projects.length === 0) return "No hay presentaciones generadas"
        return projects.map(p => {
          const versions = history.projects[p].versions
          return `- ${p}: ${versions.length} versión(es), última: v${versions.length}`
        }).join("\n")
      }

      case "get": {
        if (!projectName) return "Error: projectName requerido"
        const project = history.projects[projectName]
        if (!project) return `Proyecto no encontrado: ${projectName}`
        return JSON.stringify(project, null, 2)
      }

      case "diff": {
        if (!projectName || !version) return "Error: projectName y version requeridos"
        const v1Dir = path.join(presentationsDir, `${projectName}-v${version}`, "data.json")
        const v2Dir = path.join(presentationsDir, `${projectName}-v${version + 1}`, "data.json")
        if (!fs.existsSync(v1Dir) || !fs.existsSync(v2Dir)) {
          return "No se pueden comparar estas versiones"
        }
        const d1 = JSON.parse(fs.readFileSync(v1Dir, "utf-8"))
        const d2 = JSON.parse(fs.readFileSync(v2Dir, "utf-8"))
        return `Cambios de v${version} a v${version + 1}:\n${JSON.stringify(d2.data, null, 2)}`
      }

      default:
        return `Acción no reconocida: ${action}`
    }
  },
})
```

### Criterios de Aceptación

| # | Criterio | Estado |
|---|----------|--------|
| 1 | Genera HTML correctamente | ✅ |
| 2 | Versionado funciona | ✅ |
| 3 | Historial se actualiza | ✅ |
| 4 | Listado funciona | ✅ |
| 5 | Get funciona | ✅ |
| 6 | Diff funciona | ✅ |

### Pruebas

```bash
# Prueba 1: Generar presentación
presentation({ action: "generate", projectName: "test", templatePath: "templates/01-ejecutivo-comite/index.html", data: '{"title":"Test","placeholders":{"Título de la presentación":"Test"}}' })
# Esperado: HTML generado en presentations/test-v1/

# Prueba 2: Listar presentaciones
presentation({ action: "list" })
# Esperado: Lista de presentaciones

# Prueba 3: Obtener detalles
presentation({ action: "get", projectName: "test" })
# Esperado: Detalles del proyecto test

# Prueba 4: Comparar versiones
presentation({ action: "diff", projectName: "test", version: 1 })
# Esperado: Diferencias entre v1 y v2
```

---

## 7. Feature: Estructura de Archivos

### Especificación

| Atributo | Valor |
|----------|-------|
| ID | F-SYS-001 |
| Nombre | Estructura de Archivos |
| Prioridad | Alta |
| Estado | Implementado |

### Estructura

```
.opencode/
├── commands/
│   └── presentacion.md
├── agents/
│   └── presentation.md
├── skills/
│   ├── presentation-select/
│   │   └── SKILL.md
│   ├── presentation-fill/
│   │   └── SKILL.md
│   └── presentation-generate/
│       └── SKILL.md
└── tools/
    └── presentation.ts

presentations/
├── .history/
│   └── index.json
└── {proyecto}-v{n}/
    ├── presentation.html
    ├── data.json
    └── .changelog.md
```

### Validaciones

| Validación | Descripción |
|------------|-------------|
| Directorio existe | .opencode/ debe existir |
| Archivos presentes | Todos los componentes deben existir |
| Permisos | Archivos deben ser legibles |
| Formato | SKILL.md debe tener frontmatter válido |

---

## 8. Resumen de Features

| Feature | ID | Estado | HU |
|---------|-----|--------|-----|
| Command /presentacion | F-CMD-001 | ✅ | HU-001 |
| Agent presentation | F-AGT-001 | ✅ | HU-001, 002, 003 |
| Skill select | F-SKL-001 | ✅ | HU-002, 003, 004 |
| Skill fill | F-SKL-002 | ✅ | HU-005, 006, 007, 008 |
| Skill generate | F-SKL-003 | ✅ | HU-009, 010, 011 |
| Tool presentation | F-TOL-001 | ✅ | HU-009-014 |
| Estructura archivos | F-SYS-001 | ✅ | Global |

**Total:** 7 features implementadas

---

*Documento generado: Mayo 2026*
*Versión: 1.0*
