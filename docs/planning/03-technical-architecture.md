# Arquitectura Técnica

## SlideDeck Agent - Fase 0

---

## 1. Visión Técnica

### Principios de Diseño

1. **Integración Nativa**: Usa exclusivamente capacidades de OpenCode
2. **Simplicidad**: Mínima cantidad de componentes
3. **Extensibilidad**: Nuevas plantillas sin modificar código
4. **Mantenibilidad**: Código claro y documentado

### Stack Tecnológico

| Componente | Tecnología | Justificación |
|------------|------------|---------------|
| Agente | OpenCode Agent (markdown) | Integración nativa |
| Skills | OpenCode Skills (SKILL.md) | Instrucciones reutilizables |
| Tools | OpenCode Custom Tools (TypeScript) | Lógica de negocio |
| Commands | OpenCode Commands (markdown) | Punto de entrada |
| Output | HTML estático + CSS | Sin dependencias externas |

---

## 2. Componentes

### Diagrama de Arquitectura

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           OPENCODE                                      │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌─────────────────┐     ┌──────────────────────────────────────────┐  │
│  │   COMMAND        │     │           AGENT                          │  │
│  │   /presentacion  │────▶│   presentation.md                        │  │
│  │                  │     │   (subagent, mode: subagent)              │  │
│  └─────────────────┘     └──────────────┬───────────────────────────┘  │
│                                         │                               │
│                                         │ carga skills                  │
│                                         ▼                               │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │                          SKILLS                                   │  │
│  ├──────────────────────────────────────────────────────────────────┤  │
│  │  presentation-select    presentation-fill    presentation-gen    │  │
│  │  (selección)            (recopilación)       (generación)        │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│                                         │                               │
│                                         │ invoca tool                   │
│                                         ▼                               │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │                           TOOLS                                   │  │
│  ├──────────────────────────────────────────────────────────────────┤  │
│  │                      presentation.ts                              │  │
│  │              (generate | list | get | diff)                       │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│                                         │                               │
│                                         │ escribe                       │
│                                         ▼                               │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │                        FILESYSTEM                                 │  │
│  ├──────────────────────────────────────────────────────────────────┤  │
│  │  presentations/                                                   │  │
│  │  ├── .history/index.json                                          │  │
│  │  ├── {proyecto}-v1/                                               │  │
│  │  │   ├── presentation.html                                        │  │
│  │  │   ├── data.json                                                │  │
│  │  │   └── .changelog.md                                            │  │
│  │  └── {proyecto}-v2/                                               │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Especificación de Componentes

### 3.1 Command: /presentacion

**Archivo:** `.opencode/commands/presentacion.md`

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

**Responsabilidades:**
- Punto de entrada del usuario
- Redirige al agente presentation
- `subtask: true` aísla el contexto

---

### 3.2 Agent: presentation

**Archivo:** `.opencode/agents/presentation.md`

```markdown
---
description: Guía al usuario para crear presentaciones ejecutivas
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
[lista de plantillas]

## Flujo de trabajo
1. Identificar plantilla (carga skill presentation-select)
2. Recopilar datos (carga skill presentation-fill)
3. Generar presentación (invoca tool presentation)

## Instrucciones
- Usa tool question para preguntar al usuario
- Usa tool skill para cargar instrucciones
- Usa tool presentation para generar
```

**Responsabilidades:**
- Orquestar el flujo completo
- Cargar skills según fase
- Invocar tools según necesidad
- Interactuar con usuario via question

**Permisos:**
| Tool | Permiso | Razón |
|------|---------|-------|
| read | allow | Leer plantillas |
| glob | allow | Buscar archivos |
| grep | allow | Buscar en contenido |
| edit | allow | Modificar archivos |
| ask | bash | Ejecutar comandos |
| allow | skill | Cargar skills |
| allow | question | Preguntar al usuario |

---

### 3.3 Skill: presentation-select

**Archivo:** `.opencode/skills/presentation-select/SKILL.md`

```markdown
---
name: presentation-select
description: Instrucciones para seleccionar la plantilla adecuada
---

## Propósito
Guía al usuario para identificar qué plantilla usar.

## Instrucciones
1. Pregunta qué necesita presentar
2. Pregunta para quién es
3. Pregunta qué decisión necesita
4. Mapea respuesta a plantilla
5. Confirma selección

## Mapeo de Respuestas
- Informar estado → 01-ejecutivo-comite
- Avance proyectos → 02-roadmap
- Explicar incidente → 03-incidente-post-mortem
- Pedir aprobación → 04-propuesta-business-case
- Explicar arquitectura → 05-arquitectura
- Gestionar riesgos → 06-riesgos
- Estado equipos → 07-equipos-squads
- Planificar despliegue → 08-rollout-despliegue
```

**Responsabilidades:**
- Instrucciones de selección
- Mapeo de respuestas a plantillas
- Lógica de preguntas dirigidas

---

### 3.4 Skill: presentation-fill

**Archivo:** `.opencode/skills/presentation-fill/SKILL.md`

```markdown
---
name: presentation-fill
description: Instrucciones para recopilar datos de la presentación
---

## Propósito
Guía al usuario para proporcionar toda la información necesaria.

## Instrucciones
1. Lee la plantilla seleccionada
2. Identifica todos los placeholders
3. Agrupa por secciones
4. Pregunta por cada sección
5. Valida completitud

## Formato de Preguntas
- Usa tool question con opciones cuando sea posible
- Proporciona ejemplos de respuestas
- Indica si el campo es obligatorio
```

**Responsabilidades:**
- Parsing de placeholders
- Organización de preguntas
- Validación de datos
- Interacción con usuario

---

### 3.5 Skill: presentation-generate

**Archivo:** `.opencode/skills/presentation-generate/SKILL.md`

```markdown
---
name: presentation-generate
description: Instrucciones para generar la presentación final
---

## Propósito
Guía al proceso de generación del HTML.

## Instrucciones
1. Confirma datos con usuario
2. Determina nombre del proyecto
3. Invoca tool presentation con action: generate
4. Muestra resumen
5. Pregunta si desea ajustes

## Nombre del Proyecto
- Kebab-case
- Descriptivo
- Ejemplo: caida-pagos, migracion-cloud
```

**Responsabilidades:**
- Confirmación de datos
- Determinación de nombre
- Invocación del tool
- Resumen de resultados

---

### 3.6 Tool: presentation

**Archivo:** `.opencode/tools/presentation.ts`

```typescript
import { tool } from "@opencode-ai/plugin"
import fs from "fs"
import path from "path"

export default tool({
  description: "Genera presentación HTML y gestiona versiones",
  args: {
    action: tool.schema.enum(["generate", "list", "get", "diff"]),
    projectName: tool.schema.string().optional(),
    templatePath: tool.schema.string().optional(),
    data: tool.schema.string().optional(),
    version: tool.schema.number().optional(),
  },
  async execute(args, context) {
    // Implementación según HU-009, HU-010, HU-012, HU-013
  },
})
```

**Responsabilidades:**
- Generar HTML
- Gestionar versiones
- Mantener historial
- Comparar versiones

**Acciones:**

| Acción | Descripción | Args Requeridos |
|--------|-------------|-----------------|
| generate | Genera HTML | projectName, templatePath, data |
| list | Lista presentaciones | Ninguno |
| get | Obtiene detalles | projectName |
| diff | Compara versiones | projectName, version |

---

## 4. Estructura de Archivos

```
.opencode/
├── commands/
│   └── presentacion.md           # Comando de entrada
├── agents/
│   └── presentation.md           # Subagente especializado
├── skills/
│   ├── presentation-select/
│   │   └── SKILL.md              # Selección de plantilla
│   ├── presentation-fill/
│   │   └── SKILL.md              # Recopilación de datos
│   └── presentation-generate/
│       └── SKILL.md              # Generación final
└── tools/
    └── presentation.ts           # Tool unificado

templates/                        # Plantillas existentes
├── 01-ejecutivo-comite/
├── 02-roadmap/
├── 03-incidente-post-mortem/
├── 04-propuesta-business-case/
├── 05-arquitectura/
├── 06-riesgos/
├── 07-equipos-squads/
└── 08-rollout-despliegue/

presentations/                    # Salida generada
├── .history/
│   └── index.json                # Historial global
├── {proyecto}-v1/
│   ├── presentation.html         # HTML generado
│   ├── data.json                 # Datos usados
│   └── .changelog.md             # Cambios
└── {proyecto}-v2/
    ├── presentation.html
    ├── data.json
    └── .changelog.md
```

---

## 5. Flujo de Datos

### Generación de Presentación

```
┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐
│ Usuario  │───▶│ Command │───▶│  Agent  │───▶│  Skill  │
│ /present │    │         │    │         │    │ select  │
└─────────┘    └─────────┘    └─────────┘    └─────────┘
                                                  │
                                                  ▼
┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐
│   HTML  │◀───│   Tool  │◀───│  Skill  │◀───│ Usuario │
│ generado│    │ present.│    │  fill   │    │ respuestas│
└─────────┘    └─────────┘    └─────────┘    └─────────┘
     │
     ▼
┌─────────┐
│  Disco  │
│ archivos│
└─────────┘
```

### Formato de data.json

```json
{
  "template": "03-incidente-post-mortem",
  "version": 1,
  "created": "2026-05-24T10:30:00Z",
  "project": "caida-pagos",
  "data": {
    "title": "Informe de Incidente",
    "system": "Sistema de Pagos",
    "date": "24/05/2026",
    "severity": "Alta",
    "placeholders": {
      "Título de la presentación": "Informe de Incidente - Sistema de Pagos",
      "Periodo evaluado": "Mayo 2026",
      "Área / Jefatura": "Jefatura de Aplicaciones"
    }
  },
  "changes": "Versión inicial"
}
```

---

## 6. Consideraciones Técnicas

### Permisos de OpenCode

| Permiso | Valor | Razón |
|---------|-------|-------|
| read | allow | Leer plantillas |
| glob | allow | Buscar archivos |
| grep | allow | Buscar contenido |
| edit | allow | Escribir archivos |
| bash | ask | Comandos externos |
| skill | allow | Cargar skills |
| question | allow | Preguntar usuario |

### Modelo de IA

| Componente | Modelo | Temperatura |
|------------|--------|-------------|
| Agent presentation | Por defecto | 0.2 |

### Extensiones Futuras

1. **Nuevas plantillas**: Agregar carpeta en templates/
2. **Nuevas acciones**: Agregar case en tool
3. **Nuevos skills**: Agregar carpeta en skills/
4. **Plugins**: Hooks para validaciones adicionales

---

## 7. Riesgos Técnicos

| Riesgo | Probabilidad | Impacto | Mitigación |
|--------|--------------|---------|------------|
| Skills no se cargan | Baja | Alto | Verificar frontmatter |
| Tool falla al escribir | Baja | Medio | Validar permisos |
| HTML no se renderiza | Media | Bajo | Testing en múltiples navegadores |
| Versiones se sobreescriben | Baja | Alto | Validar existencia antes de escribir |

---

## 8. Dependencias

| Dependencia | Tipo | Propósito |
|-------------|------|-----------|
| OpenCode | Runtime | Ejecución del agente |
| @opencode-ai/plugin | Paquete | Definición de tools |
| Plantillas HTML | Datos | Formatos de presentación |
| Node.js fs | Built-in | Operaciones de archivo |

---

*Documento generado: Mayo 2026*
*Versión: 1.0*
