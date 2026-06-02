# Índice de Documentación

## SlideDeck Agent

---

## Documentos

### Fase 0: Descubrimiento

| # | Documento | Propósito | Autor |
|---|-----------|-----------|-------|
| 00 | [Visión de Producto](./00-product-vision.md) | Define el qué y por qué del producto | Product Owner |
| 01 | [Épicas y Features](./01-epics-features.md) | Desglose funcional del producto | Product Owner |
| 02 | [Historias de Usuario](./02-user-stories.md) | Requerimientos detallados por historia | Product Owner |
| 03 | [Arquitectura Técnica](./03-technical-architecture.md) | Diseño técnico e implementación | Arquitecto |

### Fase 1: Inicio

| # | Documento | Propósito | Autor |
|---|-----------|-----------|-------|
| 04 | [Acta de Constitución](./04-project-charter.md) | Formalización del proyecto | Director de Proyecto |
| 05 | [Cronograma](./05-schedule.md) | Plan de tiempos y dependencias | Director de Proyecto |
| 06 | [Matriz de Riesgos](./06-risk-matrix.md) | Identificación y mitigación de riesgos | Director de Proyecto |

### Fase 2: Análisis

| # | Documento | Propósito | Autor |
|---|-----------|-----------|-------|
| 07 | [Especificación Funcional](./07-functional-specification.md) | Detalle de componentes y flujos | Analista |
| 08 | [Criterios de Aceptación](./08-acceptance-criteria.md) | Validación de requisitos | Analista |
| 09 | [Reglas de Negocio](./09-business-rules.md) | Lógica de negocio y validaciones | Analista |

### Fase 3: Diseño

| # | Documento | Propósito | Autor |
|---|-----------|-----------|-------|
| 10 | [Architecture Decision Records](./10-adr.md) | Decisiones de arquitectura | Arquitecto |
| 11 | [Descomposición Técnica](./11-technical-decomposition.md) | Desglose de componentes | Arquitecto |
| 12 | [Arquitectura Técnica Detallada](./12-technical-architecture-detailed.md) | Diagramas y especificaciones | Arquitecto |

### Fase 4: Construcción

| # | Documento | Propósito | Autor |
|---|-----------|-----------|-------|
| 13 | [Features](./13-features.md) | Implementación de funcionalidades | Desarrollador |
| 14 | [Plan de Pruebas](./14-test-plan.md) | Estrategia y casos de prueba | Tester |
| 15 | [Anti-Mock Review](./15-anti-mock-review.md) | Política 0 mocks silenciosos | Desarrollador |

### Fase 5: QA

| # | Documento | Propósito | Autor |
|---|-----------|-----------|-------|
| 16 | [Reporte Problemas QA](./16-reporte-problemas-qa.md) | Problemas encontrados en pruebas E2E (cerrado) | QA |

Documentos QA fuera de `planning/`:

| Documento | Propósito |
|-----------|-----------|
| [docs/qa/test-results.md](../qa/test-results.md) | Resultado final de la suite (89/92, validación 100%) |
| [docs/qa-report.md](../qa-report.md) | Reporte ejecutivo de QA |
| [docs/qa-validation-guide.md](../qa-validation-guide.md) | Guía de las pruebas de calidad |
| [docs/qa-interactive-session.md](../qa-interactive-session.md) | Sesión interactiva de validación |

---

## Resumen Ejecutivo

### Problema
La creación de presentaciones ejecutivas consume 4-8 horas por presentación, con inconsistencia en formatos y pérdida de contexto entre versiones.

### Solución
**SlideDeck Agent**: Un agente de OpenCode que guía conversacionalmente al usuario desde la necesidad hasta la presentación final, manteniendo versionado e historial.

### Beneficio Esperado
- Reducción de tiempo: de 4-8 horas a 30-60 minutos
- Consistencia: 100% de presentaciones usando formatos estandarizados
- Trazabilidad: Historial completo de versiones y cambios

### Alcance V1
- 8 plantillas ejecutivas disponibles
- Guía conversacional para selección
- Recopilación estructurada de datos
- Generación de HTML con datos reales
- Versionado automático
- Historial consultable

---

## Estado de la Documentación

### Fase 0: Descubrimiento

| Entregable | Estado | Observación |
|------------|--------|-------------|
| Visión de Producto | ✅ Completo | Documento 00 |
| Épicas y Features | ✅ Completo | Documento 01 |
| Historias de Usuario | ✅ Completo | Documento 02 |
| Arquitectura Técnica | ✅ Completo | Documento 03 |

### Fase 1: Inicio

| Entregable | Estado | Observación |
|------------|--------|-------------|
| Acta de Constitución | ✅ Completo | Documento 04 |
| Cronograma | ✅ Completo | Documento 05 |
| Matriz de Riesgos | ✅ Completo | Documento 06 |

### Fase 2: Análisis

| Entregable | Estado | Observación |
|------------|--------|-------------|
| Especificación Funcional | ✅ Completo | Documento 07 |
| Criterios de Aceptación | ✅ Completo | Documento 08 |
| Reglas de Negocio | ✅ Completo | Documento 09 |

### Fase 3: Diseño

| Entregable | Estado | Observación |
|------------|--------|-------------|
| Architecture Decision Records | ✅ Completo | Documento 10 |
| Descomposición Técnica | ✅ Completo | Documento 11 |
| Arquitectura Técnica Detallada | ✅ Completo | Documento 12 |

### Fase 4: Construcción

| Entregable | Estado | Observación |
|------------|--------|-------------|
| Features | ✅ Completo | Documento 13 |
| Plan de Pruebas | ✅ Completo | Documento 14 |
| Anti-Mock Review | ✅ Completo | Documento 15 |
| Command `/presentacion` | ✅ Implementado | `.opencode/commands/presentacion.md` |
| Agent `presentation` | ✅ Implementado | `.opencode/agents/presentation.md` |
| Skill `presentation-select` | ✅ Implementado | `.opencode/skills/presentation-select/SKILL.md` |
| Skill `presentation-fill` | ✅ Implementado | `.opencode/skills/presentation-fill/SKILL.md` |
| Skill `presentation-generate` | ✅ Implementado | `.opencode/skills/presentation-generate/SKILL.md` |
| Tool `presentation` | ✅ Implementado | `.opencode/tools/presentation.ts` |
| Plantillas (8) | ✅ Preexistentes | `templates-pack/templates/` |
| Ejemplos (24) | ✅ Preexistentes | `templates-pack/examples/` |

### Fase 5: QA

| Entregable | Estado | Observación |
|------------|--------|-------------|
| Pruebas Unitarias | ✅ Completo | 41 pruebas pasando |
| Pruebas Integración | ✅ Completo | 8 pruebas pasando |
| Pruebas E2E | ✅ Completo | 22 pruebas pasando |
| Pruebas Validación Calidad | ✅ Completo | 494/494 placeholders, CSS y JS inline |
| Reporte Problemas | ✅ Cerrado | Documento 16 (ver nota de cierre) |

**Conclusión:** Fase 0–5 completas. Los problemas detectados en la fase 5 (CSS, placeholders, deck.js) fueron corregidos; quedan 3 pruebas E2E que fallan por ejecución paralela del historial, no por calidad de salida — ver [docs/qa/test-results.md](../qa/test-results.md).

---

## Estado de Implementación

### Componentes del Agente

| Componente | Archivo | Función |
|------------|---------|---------|
| Command | `.opencode/commands/presentacion.md` | Punto de entrada `/presentacion` |
| Agent | `.opencode/agents/presentation.md` | Orquesta flujo completo |
| Skill Select | `.opencode/skills/presentation-select/SKILL.md` | Mapeo conversacional a plantilla |
| Skill Fill | `.opencode/skills/presentation-fill/SKILL.md` | Parsing y recopilación de placeholders |
| Skill Generate | `.opencode/skills/presentation-generate/SKILL.md` | Confirmación y generación final |
| Tool | `.opencode/tools/presentation.ts` | Genera HTML, versionado, historial |

### Tool - Acciones Disponibles

| Acción | Descripción |
|--------|-------------|
| `generate` | Genera nueva presentación con datos reales |
| `list` | Lista todas las presentaciones generadas |
| `get` | Obtiene detalles de una versión específica |
| `diff` | Compara datos entre versiones |

### Flujo de Usuario

```
/presentacion
    ↓
[Skill Select] → Preguntas contextuales → Seleccionar plantilla
    ↓
[Skill Fill] → Leer placeholders → Recopilar datos por sección
    ↓
[Skill Generate] → Confirmar datos → Nombrar proyecto → Invocar tool
    ↓
[Tool presentation] → Reemplazar placeholders → Guardar HTML → Actualizar historial
    ↓
Presentación generada en presentations/{nombre}-v{version}/
```

---

## Próximos Pasos

### Fase 6: Cierre
1. Testing de aceptación con usuario real
2. Documentación de usuario final
3. Retrospectiva y cierre del proyecto

### Mejoras Identificadas (post-V1)
1. Sanitización adicional de inputs en la tool (paths, JSON)
2. Modo express con argumentos al comando
3. Edición de versión existente (precarga `data.json`)
4. Subcomandos `list` / `open` para gestionar presentaciones generadas

---

## Glosario

| Término | Definición |
|---------|------------|
| Agente | Asistente de IA configurado en OpenCode |
| Skill | Instrucciones reutilizables cargadas bajo demanda |
| Tool | Función personalizada que el agente puede invocar |
| Command | Comando ejecutable con /nombre |
| Placeholder | Texto entre [corchetes] a reemplazar |
| Versión | Instancia de una presentación con datos reales |

---

## Contacto

| Rol | Responsable |
|-----|-------------|
| Product Owner | Por definir |
| Desarrollador | Por definir |
| Stakeholder | Jefatura de Aplicaciones |

---

*Documentación generada: Mayo 2026*
*Versión: 1.0*
