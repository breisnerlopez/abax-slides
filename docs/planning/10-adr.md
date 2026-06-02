# Architecture Decision Records (ADR)

## SlideDeck Agent - Fase 3: Diseño

---

## Índice de ADRs

| # | Título | Estado | Fecha |
|---|--------|--------|-------|
| ADR-001 | Arquitectura de componentes | Aceptado | 26 May 2026 |
| ADR-002 | Agente como subagente | Aceptado | 26 May 2026 |
| ADR-003 | Skills vs prompt monolítico | Aceptado | 26 May 2026 |
| ADR-004 | Tool unificado vs múltiples | Aceptado | 26 May 2026 |
| ADR-005 | Formato de salida HTML | Aceptado | 26 May 2026 |
| ADR-006 | Sistema de versionado | Aceptado | 26 May 2026 |
| ADR-007 | Permisos del agente | Aceptado | 26 May 2026 |
| ADR-008 | Modelo de datos | Aceptado | 26 May 2026 |

---

## ADR-001: Arquitectura de Componentes

### Estado
Aceptado

### Contexto
Necesitamos crear un sistema que permita generar presentaciones ejecutivas mediante una interfaz conversacional en OpenCode. El sistema debe ser extensible, mantenible y aprovechar las capacidades nativas de OpenCode.

### Decisión
Usar una arquitectura basada en 4 capas de componentes OpenCode:

1. **Command**: Punto de entrada del usuario
2. **Agent**: Orquestador del flujo
3. **Skills**: Instrucciones reutilizables
4. **Tools**: Lógica de negocio

### Alternativas Consideradas

| Alternativa | Pros | Cons |
|-------------|------|------|
| Plugin completo | Control total | Complejidad alta, sobredimensionado |
| Solo agent con prompt | Simple | Prompt monolítico, difícil de mantener |
| MCP server | Potente | Requiere servidor externo |
| **Command + Agent + Skills + Tool** | Modular, nativo, mantenible | Múltiples archivos |

### Consecuencias

**Positivas:**
- Separación clara de responsabilidades
- Cada componente es independiente y testeable
- Extensible (nuevas plantillas = nuevos skills)
- Aprovecha capacidades nativas de OpenCode

**Negativas:**
- Múltiples archivos que crear y mantener
- Curva de aprendizaje para entender la arquitectura

### Relacionados
- ADR-002, ADR-003, ADR-004

---

## ADR-002: Agente como Subagente

### Estado
Aceptado

### Contexto
El agente de presentaciones debe poder ejecutarse sin interferir con el agente principal del usuario (build/plan). Debe ser invocable mediante comando y también por @mention.

### Decisión
Configurar el agente como `mode: subagent` en lugar de `mode: primary`.

### Alternativas Consideradas

| Alternativa | Pros | Cons |
|-------------|------|------|
| Agente primario | Acceso directo | Interfiere con build/plan, cambia contexto |
| Command sin agente | Simple | No aísla contexto, contamina sesión principal |
| **Subagente** | Aísla contexto, invocable por comando o @mention | Requiere navegación entre sesiones |

### Consecuencias

**Positivas:**
- Contexto aislado para la tarea específica
- No interfiere con el trabajo principal del usuario
- Invocable por comando `/presentacion` o `@presentation`
- Navegable con Leader+Down

**Negativas:**
- El usuario debe cambiar de sesión para ver el subagente
- Contexto limitado al subagente

### Configuración

```yaml
mode: subagent
```

### Relacionados
- ADR-001

---

## ADR-003: Skills vs Prompt Monolítico

### Estado
Aceptado

### Contexto
El agente necesita instrucciones para 3 fases diferentes: selección, recopilación y generación. Podemos poner todo en el prompt del agente o usar skills separados.

### Decisión
Usar 3 skills separados, uno para cada fase del flujo.

### Alternativas Consideradas

| Alternativa | Pros | Cons |
|-------------|------|------|
| Prompt monolítico | Simple, un solo archivo | Difícil de mantener, contexto excesivo |
| 1 skill para todo | Modular | Skill muy largo, carga innecesaria |
| **3 skills separados** | Cada fase independiente, carga bajo demanda | Múltiples archivos |

### Consecuencias

**Positivas:**
- Cada skill es independiente y testeable
- Carga bajo demanda (solo se inyecta lo necesario)
- Fácil de modificar una fase sin afectar otras
- Reutilizable si se agregan más flujos

**Negativas:**
- Múltiples archivos SKILL.md
- El agente debe decidir cuándo cargar cada skill

### Skills Definidos

| Skill | Propósito | Fase |
|-------|-----------|------|
| presentation-select | Selección de plantilla | Inicio |
| presentation-fill | Recopilación de datos | Medio |
| presentation-generate | Generación final | Final |

### Relacionados
- ADR-001, ADR-002

---

## ADR-004: Tool Unificado vs Múltiples

### Estado
Aceptado

### Contexto
El sistema necesita realizar varias operaciones: generar HTML, listar presentaciones, obtener detalles, comparar versiones. Podemos crear un tool por operación o un tool con múltiples acciones.

### Decisión
Crear un solo tool `presentation` con múltiples acciones.

### Alternativas Consideradas

| Alternativa | Pros | Cons |
|-------------|------|------|
| Un tool por operación | Separación clara | Múltiples archivos, nombres a gestionar |
| **1 tool con acciones** | Centralizado, fácil de invocar | Código más complejo |
| Tools en plugin | Integración completa | Sobredimensionado |

### Consecuencias

**Positivas:**
- Un solo archivo para toda la lógica de negocio
- El agente invoca `presentation({ action: "generate", ... })`
- Fácil de extender con nuevas acciones
- Centraliza manejo de errores

**Negativas:**
- Archivo más grande
- Lógica de negocio concentrada

### Acciones del Tool

| Acción | Descripción |
|--------|-------------|
| generate | Genera HTML con datos reales |
| list | Lista presentaciones existentes |
| get | Obtiene detalles de una presentación |
| diff | Compara versiones |

### Relacionados
- ADR-001

---

## ADR-005: Formato de Salida HTML

### Estado
Aceptado

### Contexto
Las presentaciones deben ser visualizables por el usuario. Podemos generar HTML, PDF, PPTX, o markdown.

### Decisión
Generar HTML estático con CSS embebido, compatible con las plantillas existentes.

### Alternativas Consideradas

| Alternativa | Pros | Cons |
|-------------|------|------|
| PDF | Universal | Requiere dependencias, no editable |
| PPTX | Formato estándar | Requiere librerías externas |
| Markdown | Simple | Limitado visualmente |
| **HTML estático** | Sin dependencias, editable, navegable | Requiere navegador |

### Consecuencias

**Positivas:**
- Sin dependencias externas
- Compatible con plantillas existentes
- Editable post-generación
- Navegable en cualquier navegador
- Exportable a PDF desde el navegador

**Negativas:**
- Requiere navegador para visualizar
- No es formato nativo de presentaciones

### Especificación

- Formato: HTML5
- CSS: Embebido via `<style>` o link a shared/
- JavaScript: Solo para navegación (deck.js)
- Tamaño: 16:9 (13.33 x 7.5 in)

### Relacionados
- ADR-001

---

## ADR-006: Sistema de Versionado

### Estado
Aceptado

### Contexto
Los usuarios necesitan mantener múltiples versiones de una presentación para documentar cambios y decisiones. El versionado debe ser automático y no destructivo.

### Decisión
Sistema de versionado basado en directorios con numeración incremental.

### Alternativas Consideradas

| Alternativa | Pros | Cons |
|-------------|------|------|
| Git | Control completo | Complejidad, no nativo |
| Timestamps | Simple | Nombres largos, difícil de navegar |
| **Versionado incremental** | Simple, navegable, claro | Requiere gestión de directorios |
| SQLite | Potente | Dependencia externa |

### Consecuencias

**Positivas:**
- Estructura clara: `{nombre}-v{n}/`
- Versiones preservadas (no destructivo)
- Fácil de navegar y comparar
- Historial en JSON simple

**Negativas:**
- Requiere gestión de directorios
- Sin control de conflicto (un usuario a la vez)

### Especificación

```
presentations/
├── .history/
│   └── index.json
├── {nombre}-v1/
│   ├── presentation.html
│   ├── data.json
│   └── .changelog.md
└── {nombre}-v2/
    ├── presentation.html
    ├── data.json
    └── .changelog.md
```

### Relacionados
- ADR-001, ADR-004

---

## ADR-007: Permisos del Agente

### Estado
Aceptado

### Contexto
El agente necesita acceso a herramientas de OpenCode para funcionar. Debemos definir qué permisos tiene y cuáles requieren aprobación.

### Decisión
Permisos granulares basados en la necesidad de cada herramienta.

### Permisos Definidos

| Tool | Permiso | Justificación |
|------|---------|---------------|
| read | allow | Leer plantillas y datos |
| glob | allow | Buscar archivos de plantillas |
| grep | allow | Buscar contenido en archivos |
| edit | allow | Escribir HTML y datos generados |
| bash | ask | Ejecutar comandos (limitado) |
| skill | allow | Cargar skills de instrucciones |
| question | allow | Interactuar con usuario |
| webfetch | deny | No requiere acceso web |
| websearch | deny | No requiere búsqueda web |
| todowrite | deny | No requiere gestión de tareas |

### Alternativas Consideradas

| Alternativa | Pros | Cons |
|-------------|------|------|
| Todos allow | Simple | Riesgo de seguridad |
| Todos ask | Seguro | Interrumpe flujo |
| **Granular** | Balance seguridad/flujo | Más configuración |

### Consecuencias

**Positivas:**
- Balance entre seguridad y usabilidad
- Operaciones de escritura requieren aprobación (bash)
- Operaciones de lectura son automáticas
- El flujo no se interrumpe innecesariamente

**Negativas:**
- Configuración más detallada
- El usuario debe aprobar bash cuando sea necesario

### Relacionados
- ADR-001, ADR-002

---

## ADR-008: Modelo de Datos

### Estado
Aceptado

### Contexto
Necesitamos almacenar metadatos de las presentaciones para versionado e historial. Podemos usar JSON, YAML, SQLite, o archivos de texto.

### Decisión
Usar JSON para historial y metadatos de cada versión.

### Alternativas Consideradas

| Alternativa | Pros | Cons |
|-------------|------|------|
| YAML | Legible | Requiere parser |
| SQLite | Potente | Dependencia externa |
| Markdown | Simple | No estructurado |
| **JSON** | Nativo en JS/TS, legible, estándar | Más verboso que YAML |

### Consecuencias

**Positivas:**
- Nativo en TypeScript (JSON.parse/stringify)
- Legible por humanos
- Estándar y ampliamente soportado
- Fácil de extender

**Negativas:**
- Más verboso que alternativas
- Sin esquema formal (validación manual)

### Estructuras

**index.json (historial):**
```json
{
  "projects": {
    "nombre-proyecto": {
      "versions": [
        {
          "version": 1,
          "template": "03-incidente-post-mortem",
          "date": "2026-05-24T10:30:00Z",
          "summary": "Versión inicial"
        }
      ]
    }
  }
}
```

**data.json (versión):**
```json
{
  "template": "03-incidente-post-mortem",
  "version": 1,
  "created": "2026-05-24T10:30:00Z",
  "project": "caida-pagos",
  "data": {
    "title": "Informe de Incidente",
    "placeholders": {}
  },
  "changes": "Versión inicial"
}
```

### Relacionados
- ADR-006, ADR-004

---

## Plantilla de ADR

```markdown
## ADR-XXX: [Título]

### Estado
[Aceptado | Rechazado | Deprecated | Superseded]

### Contexto
[Descripción del problema y contexto]

### Decisión
[Decisión tomada]

### Alternativas Consideradas
| Alternativa | Pros | Cons |
|-------------|------|------|
| Opción 1 | ... | ... |
| Opción 2 | ... | ... |

### Consecuencias
**Positivas:**
- ...

**Negativas:**
- ...

### Relacionados
- ADR-XXX
```

---

*Documento generado: Mayo 2026*
*Versión: 1.0*
