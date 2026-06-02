# Arquitectura Técnica Detallada

## SlideDeck Agent - Fase 3: Diseño

---

## 1. Visión General

### Diagrama de Arquitectura de Alto Nivel

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                            OPENCODE RUNTIME                                 │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                         PRESENTATION AGENT                           │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐              │   │
│  │  │ Skill:       │  │ Skill:       │  │ Skill:       │              │   │
│  │  │ select       │  │ fill         │  │ generate     │              │   │
│  │  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘              │   │
│  │         │                 │                 │                        │   │
│  │         └─────────────────┼─────────────────┘                        │   │
│  │                           │                                          │   │
│  │                           ▼                                          │   │
│  │                  ┌─────────────────┐                                │   │
│  │                  │ Tool:           │                                │   │
│  │                  │ presentation    │                                │   │
│  │                  └────────┬────────┘                                │   │
│  │                           │                                          │   │
│  └───────────────────────────┼──────────────────────────────────────────┘   │
│                              │                                              │
│  ┌───────────────────────────┼──────────────────────────────────────────┐   │
│  │                      FILE SYSTEM                                     │   │
│  │                              │                                        │   │
│  │         ┌────────────────────┼────────────────────┐                  │   │
│  │         ▼                    ▼                    ▼                  │   │
│  │  ┌──────────────┐   ┌──────────────┐   ┌──────────────┐            │   │
│  │  │ templates/   │   │ presentations│   │ .history/    │            │   │
│  │  │              │   │              │   │              │            │   │
│  │  │ 01-ejecutivo │   │ {nombre}-v1/ │   │ index.json   │            │   │
│  │  │ 02-roadmap   │   │ {nombre}-v2/ │   │              │            │   │
│  │  │ ...          │   │ ...          │   │              │            │   │
│  │  └──────────────┘   └──────────────┘   └──────────────┘            │   │
│  │                                                                     │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Capas de Arquitectura

### 2.1 Capa de Entrada (Command)

**Responsabilidad:** Recibir input del usuario y delegar al agente.

```
┌─────────────────────────────────────────────────────────────────┐
│                    CAPA DE ENTRADA                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────────┐                                            │
│  │ /presentacion   │                                            │
│  │ (Command)       │                                            │
│  │                 │                                            │
│  │ - Recibe args   │                                            │
│  │ - Invoca agent  │                                            │
│  │ - subtask: true │                                            │
│  └────────┬────────┘                                            │
│           │                                                      │
│           ▼                                                      │
│  ┌─────────────────┐                                            │
│  │ presentation    │                                            │
│  │ (Agent)         │                                            │
│  │                 │                                            │
│  │ - Orquesta      │                                            │
│  │ - Carga skills  │                                            │
│  │ - Invoca tools  │                                            │
│  └────────┬────────┘                                            │
│           │                                                      │
└───────────┼──────────────────────────────────────────────────────┘
            │
            ▼
```

**Componentes:**

| Componente | Archivo | Tipo |
|------------|---------|------|
| Command | .opencode/commands/presentacion.md | Markdown |
| Agent | .opencode/agents/presentation.md | Markdown |

---

### 2.2 Capa de Lógica (Skills)

**Responsabilidad:** Instrucciones reutilizables para cada fase.

```
┌─────────────────────────────────────────────────────────────────┐
│                    CAPA DE LÓGICA                                │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                   presentation-select                     │   │
│  │  - Preguntas de contexto                                 │   │
│  │  - Mapeo necesidad → plantilla                           │   │
│  │  - Confirmación de selección                             │   │
│  └──────────────────────────────────────────────────────────┘   │
│                           │                                      │
│                           ▼                                      │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                   presentation-fill                       │   │
│  │  - Parsing de placeholders                               │   │
│  │  - Organización por secciones                            │   │
│  │  - Validación de formatos                                │   │
│  │  - Verificación de completitud                           │   │
│  └──────────────────────────────────────────────────────────┘   │
│                           │                                      │
│                           ▼                                      │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                   presentation-generate                   │   │
│  │  - Confirmación de datos                                 │   │
│  │  - Determinación de nombre                               │   │
│  │  - Invocación del tool                                   │   │
│  │  - Resumen de resultados                                 │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

**Componentes:**

| Skill | Archivo | Propósito |
|-------|---------|-----------|
| select | .opencode/skills/presentation-select/SKILL.md | Selección |
| fill | .opencode/skills/presentation-fill/SKILL.md | Recopilación |
| generate | .opencode/skills/presentation-generate/SKILL.md | Generación |

---

### 2.3 Capa de Datos (Tool)

**Responsabilidad:** Operaciones de datos y generación.

```
┌─────────────────────────────────────────────────────────────────┐
│                    CAPA DE DATOS                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                   presentation (Tool)                     │   │
│  │                                                          │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐     │   │
│  │  │  generate   │  │    list     │  │     get     │     │   │
│  │  │             │  │             │  │             │     │   │
│  │  │ - Lee       │  │ - Lee       │  │ - Busca     │     │   │
│  │  │ - Reemplaza │  │ - Formatea  │  │ - Retorna   │     │   │
│  │  │ - Escribe   │  │ - Retorna   │  │             │     │   │
│  │  └─────────────┘  └─────────────┘  └─────────────┘     │   │
│  │                                                          │   │
│  │  ┌─────────────┐                                        │   │
│  │  │    diff     │                                        │   │
│  │  │             │                                        │   │
│  │  │ - Compara   │                                        │   │
│  │  │ - Retorna   │                                        │   │
│  │  └─────────────┘                                        │   │
│  │                                                          │   │
│  └──────────────────────────────────────────────────────────┘   │
│                           │                                      │
│                           ▼                                      │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                   FILE SYSTEM                             │   │
│  │                                                          │   │
│  │  presentations/                                          │   │
│  │  ├── .history/index.json                                 │   │
│  │  ├── {nombre}-v1/                                        │   │
│  │  │   ├── presentation.html                               │   │
│  │  │   ├── data.json                                       │   │
│  │  │   └── .changelog.md                                   │   │
│  │  └── {nombre}-v2/                                        │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

**Componentes:**

| Componente | Archivo | Propósito |
|------------|---------|-----------|
| Tool | .opencode/tools/presentation.ts | Lógica de negocio |
| Historial | presentations/.history/index.json | Datos de versiones |
| Presentación | presentations/{nombre}-v{n}/ | Archivos generados |

---

## 3. Diagrama de Componentes

### 3.1 Diagrama de Componentes UML

```
┌─────────────────────────────────────────────────────────────────┐
│                        OpenCode                                  │
│                                                                  │
│  ┌─────────────┐     ┌─────────────┐     ┌─────────────┐       │
│  │   Command   │────▶│    Agent    │────▶│   Skills    │       │
│  │             │     │             │     │             │       │
│  │ /presenta-  │     │ presenta-   │     │ select      │       │
│  │ cion        │     │ tion        │     │ fill        │       │
│  │             │     │             │     │ generate    │       │
│  └─────────────┘     └──────┬──────┘     └──────┬──────┘       │
│                             │                    │               │
│                             │                    │               │
│                             ▼                    ▼               │
│                      ┌─────────────────────────────┐            │
│                      │         Tool                │            │
│                      │      presentation           │            │
│                      │                             │            │
│                      │  generate | list | get |    │            │
│                      │  diff                      │            │
│                      └──────────────┬──────────────┘            │
│                                     │                            │
└─────────────────────────────────────┼────────────────────────────┘
                                      │
                                      ▼
                             ┌─────────────────┐
                             │   FileSystem    │
                             │                 │
                             │  presentations/ │
                             │  templates/     │
                             └─────────────────┘
```

### 3.2 Diagrama de Paquetes

```
┌─────────────────────────────────────────────────────────────────┐
│                     SlideDeck Agent                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │ <<package>> commands                                     │    │
│  │                                                          │    │
│  │  ┌─────────────────┐                                   │    │
│  │  │ presentacion.md │                                   │    │
│  │  └─────────────────┘                                   │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │ <<package>> agents                                       │    │
│  │                                                          │    │
│  │  ┌─────────────────┐                                   │    │
│  │  │ presentation.md │                                   │    │
│  │  └─────────────────┘                                   │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │ <<package>> skills                                       │    │
│  │                                                          │    │
│  │  ┌─────────────────┐  ┌─────────────────┐              │    │
│  │  │ select/SKILL.md │  │ fill/SKILL.md   │              │    │
│  │  └─────────────────┘  └─────────────────┘              │    │
│  │                                                          │    │
│  │  ┌─────────────────┐                                   │    │
│  │  │ generate/       │                                   │    │
│  │  │ SKILL.md        │                                   │    │
│  │  └─────────────────┘                                   │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │ <<package>> tools                                        │    │
│  │                                                          │    │
│  │  ┌─────────────────┐                                   │    │
│  │  │ presentation.ts │                                   │    │
│  │  └─────────────────┘                                   │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 4. Diagrama de Despliegue

```
┌─────────────────────────────────────────────────────────────────┐
│                    ENTORNO DE EJECUCIÓN                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │ <<device>> Terminal del Usuario                          │    │
│  │                                                          │    │
│  │  ┌─────────────────────────────────────────────────┐    │    │
│  │  │ <<runtime>> OpenCode                              │    │    │
│  │  │                                                  │    │    │
│  │  │  ┌─────────────────────────────────────────┐    │    │    │
│  │  │  │ <<container>> .opencode/                 │    │    │    │
│  │  │  │                                          │    │    │    │
│  │  │  │  commands/presentacion.md                │    │    │    │
│  │  │  │  agents/presentation.md                  │    │    │    │
│  │  │  │  skills/presentation-*/SKILL.md          │    │    │    │
│  │  │  │  tools/presentation.ts                   │    │    │    │
│  │  │  │                                          │    │    │    │
│  │  │  └─────────────────────────────────────────┘    │    │    │
│  │  │                                                  │    │    │
│  │  └─────────────────────────────────────────────────┘    │    │
│  │                                                          │    │
│  │  ┌─────────────────────────────────────────────────┐    │    │
│  │  │ <<storage>> File System                          │    │    │
│  │  │                                                  │    │    │
│  │  │  templates/                                      │    │    │
│  │  │  presentations/                                  │    │    │
│  │  │                                                  │    │    │
│  │  └─────────────────────────────────────────────────┘    │    │
│  │                                                          │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 5. Diagrama de Datos

### 5.1 Modelo de Datos

```
┌─────────────────────────────────────────────────────────────────┐
│                    MODELO DE DATOS                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────────────┐       ┌─────────────────────┐         │
│  │ History             │       │ Presentation        │         │
│  │                     │       │                     │         │
│  │ - projects: Map     │──────▶│ - template: string  │         │
│  │                     │       │ - version: number   │         │
│  └─────────────────────┘       │ - created: Date     │         │
│                                │ - project: string   │         │
│                                │ - data: Data        │         │
│                                │ - changes: string   │         │
│                                └──────────┬──────────┘         │
│                                           │                     │
│                                           ▼                     │
│                                ┌─────────────────────┐         │
│                                │ Data                │         │
│                                │                     │         │
│                                │ - title: string     │         │
│                                │ - placeholders: Map │         │
│                                │ - slides: Array     │         │
│                                └─────────────────────┘         │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 5.2 Estructuras de Datos

**History (index.json):**
```typescript
interface History {
  projects: {
    [key: string]: {
      versions: Version[]
    }
  }
}

interface Version {
  version: number
  template: string
  date: string
  summary: string
}
```

**Presentation (data.json):**
```typescript
interface Presentation {
  template: string
  version: number
  created: string
  project: string
  data: Data
  changes: string
}

interface Data {
  title: string
  placeholders: {
    [key: string]: string
  }
}
```

---

## 6. Diagrama de Flujo de Datos

```
┌─────────────────────────────────────────────────────────────────┐
│                    FLUJO DE DATOS                                │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐  │
│  │ Usuario  │───▶│ Command  │───▶│  Agent   │───▶│  Skill   │  │
│  │          │    │          │    │          │    │  select  │  │
│  └──────────┘    └──────────┘    └──────────┘    └────┬─────┘  │
│                                                       │         │
│                                                       ▼         │
│  ┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐  │
│  │ HTML     │◀───│   Tool   │◀───│  Skill   │◀───│ Respuesta│  │
│  │ Generado │    │generate  │    │ generate │    │ Usuario  │  │
│  └──────────┘    └──────────┘    └──────────┘    └──────────┘  │
│       │                                                        │
│       ▼                                                        │
│  ┌──────────┐                                                  │
│  │   Disk   │                                                  │
│  │          │                                                  │
│  │ HTML     │                                                  │
│  │ JSON     │                                                  │
│  │ MD       │                                                  │
│  └──────────┘                                                  │
│                                                                │
└────────────────────────────────────────────────────────────────┘
```

---

## 7. Interfaces

### 7.1 Interface: Command → Agent

```typescript
// Command invoca Agent
interface CommandToAgent {
  arguments?: string  // Argumentos del usuario
}
```

### 7.2 Interface: Agent → Skill

```typescript
// Agent carga Skill
interface AgentToSkill {
  skillName: string  // Nombre del skill a cargar
}
```

### 7.3 Interface: Agent → Tool

```typescript
// Agent invoca Tool
interface AgentToTool {
  action: "generate" | "list" | "get" | "diff"
  projectName?: string
  templatePath?: string
  data?: string
  version?: number
}
```

### 7.4 Interface: Tool → FileSystem

```typescript
// Tool opera en FileSystem
interface ToolToFileSystem {
  operation: "read" | "write" | "mkdir"
  path: string
  content?: string
}
```

---

## 8. Seguridad

### 8.1 Permisos por Capa

| Capa | read | write | bash | skill | question |
|------|------|-------|------|-------|----------|
| Command | - | - | - | - | - |
| Agent | allow | allow | ask | allow | allow |
| Skill | allow | - | - | - | - |
| Tool | allow | allow | - | - | - |

### 8.2 Validaciones de Seguridad

| Validación | Descripción |
|------------|-------------|
| Path traversal | No permitir ../.. en rutas |
| File permissions | Verificar permisos antes de escribir |
| Data validation | Validar JSON antes de procesar |
| Name validation | Validar nombre del proyecto |

---

## 9. Escalabilidad

### 9.1 Agregar Nueva Plantilla

1. Crear carpeta en templates/
2. Crear index.html con placeholders
3. Crear styles.css
4. Actualizar mapeo en skill select
5. Agregar validaciones en skill fill

### 9.2 Agregar Nueva Acción al Tool

1. Agregar case en switch de execute
2. Implementar lógica
3. Actualizar descripción del tool
4. Documentar en especificación

### 9.3 Agregar Nuevo Skill

1. Crear carpeta en skills/
2. Crear SKILL.md con frontmatter
3. Actualizar prompt del agente
4. Documentar en especificación

---

## 10. Monitoreo y Logging

### 10.1 Logs del Sistema

| Evento | Nivel | Descripción |
|--------|-------|-------------|
| Skill loaded | INFO | Skill cargado correctamente |
| Tool executed | INFO | Tool ejecutado |
| File written | INFO | Archivo generado |
| Error | ERROR | Error en operación |
| Warning | WARN | Advertencia |

### 10.2 Métricas

| Métrica | Descripción |
|---------|-------------|
| Tiempo de generación | Segundos para generar HTML |
| Placeholders reemplazados | Cantidad de placeholders procesados |
| Versiones creadas | Cantidad de versiones por proyecto |

---

## 11. Decisiones de Diseño

| Decisión | Razón |
|----------|-------|
| HTML estático | Sin dependencias, compatible con plantillas |
| JSON para datos | Nativo en TypeScript, legible |
| Directorios para versiones | Simple, navegable, no destructivo |
| Skills separados | Modular, mantenible, carga bajo demanda |
| Tool unificado | Centralizado, fácil de extender |

---

*Documento generado: Mayo 2026*
*Versión: 1.0*
