# Changelog

## [1.0.0] - 2026-05-24

### Added - Fase 4: Construcción

#### Command
- `.opencode/commands/presentacion.md` - Comando `/presentacion` para iniciar el agente

#### Agent
- `.opencode/agents/presentation.md` - Agente principal que orquesta el flujo completo

#### Skills
- `.opencode/skills/presentation-select/SKILL.md` - Skill de selección de plantilla con mapeo conversacional a 8 tipos de presentación
- `.opencode/skills/presentation-fill/SKILL.md` - Skill de recopilación de datos con parsing de placeholders por tipo
- `.opencode/skills/presentation-generate/SKILL.md` - Skill de generación con validación de nombre y confirmación

#### Tool
- `.opencode/tools/presentation.ts` - Tool con 4 acciones:
  - `generate`: Genera HTML reemplazando placeholders, versionado automático
  - `list`: Lista proyectos con versiones
  - `get`: Obtiene versión específica con contenido
  - `diff`: Compara datos entre versiones

#### Plantillas (Preexistentes)
- 8 plantillas en `templates-pack/templates/`
- 24 ejemplos en `templates-pack/examples/`
- Componentes compartidos en `templates-pack/shared/`

#### Documentación
- `README.md` - Documentación principal del proyecto
- `CHANGELOG.md` - Este archivo
- Actualización de `docs/planning/README.md` con estado de implementación

### Configuración
- Directorio de plantillas: `templates-pack/templates/`
- Directorio de presentaciones: `presentations/`
- Historial: `presentations/.history/index.json`

---

## [0.1.0] - 2026-05-19 to 2026-05-24

### Added - Fases 0-3: Planificación

#### Fase 0: Descubrimiento
- `00-product-vision.md` - Visión de producto
- `01-epics-features.md` - Épicas y features
- `02-user-stories.md` - Historias de usuario
- `03-technical-architecture.md` - Arquitectura técnica

#### Fase 1: Inicio
- `04-project-charter.md` - Acta de constitución
- `05-schedule.md` - Cronograma
- `06-risk-matrix.md` - Matriz de riesgos

#### Fase 2: Análisis
- `07-functional-specification.md` - Especificación funcional
- `08-acceptance-criteria.md` - Criterios de aceptación
- `09-business-rules.md` - Reglas de negocio

#### Fase 3: Diseño
- `10-adr.md` - Architecture Decision Records
- `11-technical-decomposition.md` - Descomposición técnica
- `12-technical-architecture-detailed.md` - Arquitectura detallada

#### Fase 4: Planificación
- `13-features.md` - Features documentados
- `14-test-plan.md` - Plan de pruebas
- `15-anti-mock-review.md` - Anti-mock review