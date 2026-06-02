# Cronograma del Proyecto

## SlideDeck Agent - Fase 1: Inicio

---

## 1. Resumen del Cronograma

| Hito | Fecha | Duración |
|------|-------|----------|
| Inicio del Proyecto | 26 May 2026 | - |
| Fase 0: Descubrimiento | 24-25 May 2026 | 2 días |
| Fase 1: Inicio | 26 May 2026 | 1 día |
| Fase 2: Ejecución | 27 May - 4 Jun 2026 | 7 días |
| Fase 3: Cierre | 5-6 Jun 2026 | 2 días |
| Cierre del Proyecto | 6 Jun 2026 | - |

**Duración Total:** 10 días hábiles (2 semanas)

---

## 2. Diagrama de Gantt

```
SLIDEDECK AGENT - CRONOGRAMA
═══════════════════════════════════════════════════════════════════════════════

Mayo 2026                                    Junio 2026
24  25  26  27  28  29  30  31  01  02  03  04  05  06
S   L   M   X   J   V   S   D   L   M   X   J   V   S

FASE 0: DESCUBRIMIENTO
├───┤
 2d

FASE 1: INICIO
    ├───┤
     1d

FASE 2: EJECUCIÓN
        ├───┴───┴───┤
         Sprint 1 (3d)
                    ├───┴───┴───┤
                     Sprint 2 (4d)

FASE 3: CIERRE
                                ├───┤
                                 2d

═══════════════════════════════════════════════════════════════════════════════
Leyenda: ├───┤ = Duración de fase/sprint
```

---

## 3. Fases Detalladas

### Fase 0: Descubrimiento (24-25 May)

| Día | Fecha | Actividad | Entregable | Responsable |
|-----|-------|-----------|------------|-------------|
| 1 | 24 May | Definir visión de producto | 00-product-vision.md | PO |
| 1 | 24 May | Definir épicas y features | 01-epics-features.md | PO |
| 2 | 25 May | Definir historias de usuario | 02-user-stories.md | PO |
| 2 | 25 May | Definir arquitectura técnica | 03-technical-architecture.md | Desarrollador |

### Fase 1: Inicio (26 May)

| Día | Fecha | Actividad | Entregable | Responsable |
|-----|-------|-----------|------------|-------------|
| 3 | 26 May | Elaborar acta de constitución | 04-project-charter.md | Director |
| 3 | 26 May | Definir cronograma | 05-schedule.md | Director |
| 3 | 26 May | Elaborar matriz de riesgos | 06-risk-matrix.md | Director |

### Fase 2: Ejecución (27 May - 4 Jun)

#### Sprint 1: Fundamentos (27-29 May)

| Día | Fecha | HU | Actividad | Horas | Responsable |
|-----|-------|-----|-----------|-------|-------------|
| 4 | 27 May | HU-001 | Crear command /presentacion | 2h | Desarrollador |
| 4 | 27 May | HU-001 | Crear agent presentation | 4h | Desarrollador |
| 5 | 28 May | HU-002 | Crear skill presentation-select | 6h | Desarrollador |
| 6 | 29 May | HU-003 | Implementar mapeo de plantillas | 4h | Desarrollador |
| 6 | 29 May | HU-005 | Crear skill presentation-fill | 4h | Desarrollador |

**Entregable Sprint 1:** Command + Agent + Skill de selección funcional

#### Sprint 2: Generación (30 May - 4 Jun)

| Día | Fecha | HU | Actividad | Horas | Responsable |
|-----|-------|-----|-----------|-------|-------------|
| 7 | 30 May | HU-009 | Crear tool presentation.ts | 6h | Desarrollador |
| 7 | 30 May | HU-009 | Implementar acción generate | 4h | Desarrollador |
| 8 | 02 Jun | HU-010 | Implementar guardado con versión | 4h | Desarrollador |
| 8 | 02 Jun | HU-012 | Implementar historial | 4h | Desarrollador |
| 9 | 03 Jun | HU-006 | Completar skill presentation-fill | 4h | Desarrollador |
| 9 | 03 Jun | HU-007 | Implementar selección de semáforos | 2h | Desarrollador |
| 10 | 04 Jun | HU-008 | Implementar validación de datos | 4h | Desarrollador |
| 10 | 04 Jun | HU-011 | Implementar vista previa | 2h | Desarrollador |

**Entregable Sprint 2:** Tool de generación + versionado + validación

### Fase 3: Cierre (5-6 Jun)

| Día | Fecha | Actividad | Entregable | Responsable |
|-----|-------|-----------|------------|-------------|
| 11 | 05 Jun | Testing completo | Reporte de pruebas | Tester |
| 11 | 05 Jun | Corrección de defectos | Código corregido | Desarrollador |
| 12 | 06 Jun | Documentación de usuario | Guía de uso | PO |
| 12 | 06 Jun | Cierre y retrospetiva | Lecciones aprendidas | Director |

---

## 4. Dependencias

### Diagrama de Dependencias

```
                    ┌─────────────────┐
                    │   FASE 0        │
                    │   Descubrimiento│
                    └────────┬────────┘
                             │
                             ▼
                    ┌─────────────────┐
                    │   FASE 1        │
                    │   Inicio        │
                    └────────┬────────┘
                             │
                             ▼
              ┌──────────────┴──────────────┐
              │                             │
              ▼                             ▼
    ┌─────────────────┐           ┌─────────────────┐
    │   Sprint 1      │           │   (depende de   │
    │   Fundamentos   │           │    Sprint 1)    │
    └────────┬────────┘           └─────────────────┘
             │
             ▼
    ┌─────────────────┐
    │   Sprint 2      │
    │   Generación    │
    └────────┬────────┘
             │
             ▼
    ┌─────────────────┐
    │   FASE 3        │
    │   Cierre        │
    └─────────────────┘
```

### Tabla de Dependencias

| Predecesor | Sucesor | Tipo | Descripción |
|------------|---------|------|-------------|
| Fase 0 | Fase 1 | FS | Documentación completa antes de iniciar |
| Fase 1 | Sprint 1 | FS | Acta aprobada antes de ejecutar |
| HU-001 | HU-002 | FS | Command creado antes que Agent |
| HU-002 | HU-003 | FS | Agent creado antes que Skill |
| HU-003 | HU-005 | FS | Skill select antes que Skill fill |
| HU-005 | HU-009 | FS | Datos definidos antes que generación |
| HU-009 | HU-010 | FS | Generación antes que versionado |
| Sprint 1 | Sprint 2 | FS | Fundamentos antes que generación |
| Sprint 2 | Fase 3 | FS | Implementación antes que testing |

---

## 5. Hitos

| # | Hito | Fecha | Criterio de Aceptación |
|---|------|-------|------------------------|
| H1 | Documentación completa | 25 May | 4 documentos aprobados |
| H2 | Acta de constitución | 26 May | Acta firmada |
| H3 | Sprint 1 completo | 29 May | Command + Agent + Skill funcionales |
| H4 | Sprint 2 completo | 04 Jun | Generación + versionado funcionales |
| H5 | Proyecto cerrado | 06 Jun | Todos los criterios de aceptación cumplidos |

---

## 6. Recursos

### Recursos Humanos por Día

| Día | Fecha | Director | Desarrollador | PO | Tester |
|-----|-------|----------|---------------|-----|--------|
| 1 | 24 May | 2h | 0h | 4h | 0h |
| 2 | 25 May | 0h | 4h | 4h | 0h |
| 3 | 26 May | 4h | 0h | 2h | 0h |
| 4 | 27 May | 1h | 6h | 0h | 0h |
| 5 | 28 May | 1h | 6h | 0h | 0h |
| 6 | 29 May | 1h | 8h | 0h | 0h |
| 7 | 30 May | 1h | 10h | 0h | 0h |
| 8 | 02 Jun | 1h | 8h | 0h | 0h |
| 9 | 03 Jun | 1h | 6h | 0h | 0h |
| 10 | 04 Jun | 1h | 6h | 0h | 0h |
| 11 | 05 Jun | 1h | 4h | 2h | 4h |
| 12 | 06 Jun | 2h | 2h | 4h | 0h |
| **Total** | | **16h** | **60h** | **16h** | **4h** |

---

## 7. Criterios de Entrada y Salida por Fase

### Fase 0 → Fase 1

| Criterio de Entrada | Verificación |
|--------------------|--------------|
| Visión de producto definida | Documento 00 aprobado |
| Épicas y features definidos | Documento 01 aprobado |
| Historias de usuario definidas | Documento 02 aprobado |
| Arquitectura técnica definida | Documento 03 aprobado |

### Fase 1 → Fase 2

| Criterio de Entrada | Verificación |
|--------------------|--------------|
| Acta de constitución aprobada | Firmas completas |
| Cronograma definido | Documento 05 aprobado |
| Riesgos identificados | Documento 06 aprobado |

### Fase 2 → Fase 3

| Criterio de Entrada | Verificación |
|--------------------|--------------|
| Sprint 1 completo | HU-001, HU-002, HU-003, HU-005 implementadas |
| Sprint 2 completo | HU-006 a HU-012 implementadas |
| Código revisado | Sin errores críticos |

### Fase 3 → Cierre

| Criterio de Entrada | Verificación |
|--------------------|--------------|
| Testing completo | Reporte de pruebas |
| Defectos corregidos | 0 defectos críticos |
| Documentación completa | Guía de usuario |

---

## 8. Métricas de Control

| Métrica | Fórmula | Umbral |
|---------|---------|--------|
| Avance real vs planificado | (Completadas / Planificadas) * 100 | > 80% |
| Burndown | Tareas restantes por día | Tendencia descendente |
| Velocidad | HUs completadas por sprint | Sprint 1: 4, Sprint 2: 8 |
| Defectos | Defectos encontrados / corregidos | < 3 críticos |

---

## 9. Proceso de Control de Cambios

1. **Identificación**: Cualquier miembro puede proponer un cambio
2. **Evaluación**: Director evalúa impacto en alcance, tiempo, costo
3. **Aprobación**:
   - Cambios menores: Director aprueba
   - Cambios mayores: Patrocinador aprueba
4. **Comunicación**: Se actualiza cronograma y se comunica al equipo
5. **Implementación**: Se incorpora al sprint correspondiente

---

*Documento generado: Mayo 2026*
*Versión: 1.0*
