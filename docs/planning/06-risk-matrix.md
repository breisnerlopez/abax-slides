# Matriz de Riesgos

## SlideDeck Agent - Fase 1: Inicio

---

## 1. Metodología

### Escala de Probabilidad

| Nivel | Valor | Descripción |
|-------|-------|-------------|
| Muy Baja | 1 | < 10% de probabilidad |
| Baja | 2 | 10-30% de probabilidad |
| Media | 3 | 30-50% de probabilidad |
| Alta | 4 | 50-70% de probabilidad |
| Muy Alta | 5 | > 70% de probabilidad |

### Escala de Impacto

| Nivel | Valor | Descripción |
|-------|-------|-------------|
| Muy Bajo | 1 | Impacto insignificante |
| Bajo | 2 | Impacto menor, recuperable |
| Medio | 3 | Impacto moderado, requiere acción |
| Alto | 4 | Impacto significativo, afecta objetivos |
| Muy Alto | 5 | Impacto crítico, amenaza el proyecto |

### Matriz de Criticidad

```
IMPACTO
    │   1     2     3     4     5
────┼─────────────────────────────────
  5 │   5    10    15    20    25
  4 │   4     8    12    16    20
P 3 │   3     6     9    12    15
R 2 │   2     4     6     8    10
O 1 │   1     2     3     4     5
B

Leyenda:
  1-4  : Bajo (Verde)
  5-9  : Medio (Amarillo)
 10-15 : Alto (Naranja)
 16-25 : Crítico (Rojo)
```

---

## 2. Registro de Riesgos

### Riesgos Técnicos

| ID | Riesgo | Prob. | Impacto | Crit. | Mitigación | Responsable | Estado |
|----|--------|-------|---------|-------|------------|-------------|--------|
| RT-01 | Skills no se cargan correctamente | 2 | 4 | 8 | Verificar frontmatter, testing temprano | Desarrollador | Abierto |
| RT-02 | Tool presentation falla al escribir | 2 | 4 | 8 | Validar permisos, manejo de errores | Desarrollador | Abierto |
| RT-03 | HTML no se renderiza en navegadores | 2 | 2 | 4 | Testing cross-browser | Tester | Abierto |
| RT-04 | Versiones se sobreescriben | 1 | 5 | 5 | Validar existencia antes de escribir | Desarrollador | Abierto |
| RT-05 | Rendimiento lento en generación | 2 | 2 | 4 | Optimizar operaciones de archivo | Desarrollador | Abierto |

### Riesgos de Proyecto

| ID | Riesgo | Prob. | Impacto | Crit. | Mitigación | Responsable | Estado |
|----|--------|-------|---------|-------|------------|-------------|--------|
| RP-01 | Alcance no se completa en 2 semanas | 3 | 4 | 12 | Priorizar HU críticas, iteraciones cortas | Director | Abierto |
| RP-02 | Dependencias bloqueantes | 2 | 4 | 8 | Identificar dependencias temprano | Director | Abierto |
| RP-03 | Recursos insuficientes | 2 | 3 | 6 | Planificar dedicación, escalar si necesario | Director | Abierto |
| RP-04 | Cambios de requerimientos | 3 | 3 | 9 | Control de cambios, PO involucrado | PO | Abierto |

### Riesgos de Negocio

| ID | Riesgo | Prob. | Impacto | Crit. | Mitigación | Responsable | Estado |
|----|--------|-------|---------|-------|------------|-------------|--------|
| RN-01 | Baja adopción por usuarios | 3 | 4 | 12 | Onboarding guiado, ejemplos incluidos | PO | Abierto |
| RN-02 | Plantillas no cubren necesidades | 2 | 3 | 6 | Feedback loop, mejoras iterativas | PO | Abierto |
| RN-03 | Expectativas no alineadas | 2 | 3 | 6 | Comunicación constante, demos frecuentes | Director | Abierto |

---

## 3. Análisis de Riesgos por Criticidad

### Riesgos Críticos (16-25)

| ID | Riesgo | Crit. | Plan de Contingencia |
|----|--------|-------|----------------------|
| - | Ninguno | - | - |

### Riesgos Altos (10-15)

| ID | Riesgo | Crit. | Plan de Contingencia |
|----|--------|-------|----------------------|
| RP-01 | Alcance no se completa | 12 | Reducir alcance a 4 plantillas críticas |
| RN-01 | Baja adopción | 12 | Sesiones de capacitación individuales |

### Riesgos Medios (5-9)

| ID | Riesgo | Crit. | Plan de Contingencia |
|----|--------|-------|----------------------|
| RT-01 | Skills no cargan | 8 | Simplificar skills, integrar en agent |
| RT-02 | Tool falla al escribir | 8 | Implementar rollback, logging detallado |
| RP-02 | Dependencias bloqueantes | 8 | Replanificar secuencia de implementación |
| RP-04 | Cambios de requerimientos | 9 | Congelar requerimientos después de Sprint 1 |
| RN-02 | Plantillas insuficientes | 6 | Priorizar plantillas más usadas |
| RN-03 | Expectativas no alineadas | 6 | Demo al final de cada sprint |

### Riesgos Bajos (1-4)

| ID | Riesgo | Crit. | Plan de Contingencia |
|----|--------|-------|----------------------|
| RT-03 | HTML no renderiza | 4 | Usar estilos inline, simplificar CSS |
| RT-04 | Versiones se sobreescriben | 5 | Backup antes de escribir |
| RT-05 | Rendimiento lento | 4 | Optimizar después de MVP |
| RP-03 | Recursos insuficientes | 6 | Escalar con patrocinador |

---

## 4. Matriz de Riesgos Visual

```
                    IMPACTO
         1       2       3       4       5
    ┌───────┬───────┬───────┬───────┬───────┐
  5 │       │       │       │       │       │
    │       │       │       │       │       │
    ├───────┼───────┼───────┼───────┼───────┤
  4 │       │       │       │       │       │
    │       │       │       │       │       │
    ├───────┼───────┼───────┼───────┼───────┤
P 3 │       │       │ RP-04 │ RP-01 │       │
R   │       │       │ RN-02 │ RN-01 │       │
O   ├───────┼───────┼───────┼───────┼───────┤
B 2 │       │ RT-03 │ RP-03 │ RT-01 │ RT-04 │
    │       │ RT-05 │       │ RT-02 │       │
    ├───────┼───────┼───────┼───────┼───────┤
  1 │       │       │       │       │       │
    │       │       │       │       │       │
    └───────┴───────┴───────┴───────┴───────┘

Leyenda:
  Verde   = Bajo (1-4)
  Amarillo = Medio (5-9)
  Naranja = Alto (10-15)
  Rojo    = Crítico (16-25)
```

---

## 5. Estrategias de Mitigación

### Prevención (Reducir Probabilidad)

| Riesgo | Acción Preventiva |
|--------|-------------------|
| RT-01 | Verificar frontmatter de skills antes de implementar |
| RT-02 | Implementar manejo de errores robusto |
| RT-04 | Implementar verificación de existencia |
| RP-01 | Priorizar HU críticas, definir MVP claro |
| RP-02 | Mapear dependencias en planificación |
| RN-01 | Involucrar usuarios desde el inicio |

### Mitigación (Reducir Impacto)

| Riesgo | Acción Mitigadora |
|--------|-------------------|
| RT-01 | Simplificar skills si fallan |
| RT-02 | Implementar logging detallado |
| RT-03 | Testing en múltiples navegadores |
| RP-01 | Reducir alcance a 4 plantillas |
| RN-01 | Capacitación individual |

### Contingencia (Plan B)

| Riesgo | Plan de Contingencia |
|--------|----------------------|
| RP-01 | Extender plazo 1 semana |
| RN-01 | Demo personalizado a cada usuario |
| RT-01 | Integrar lógica directamente en agent |

---

## 6. Monitoreo de Riesgos

### Indicadores de Alerta

| Riesgo | Indicador | Umbral |
|--------|-----------|--------|
| RP-01 | Avance vs planificado | < 70% al final de Sprint 1 |
| RN-01 | Usuarios comprometidos | < 3 usuarios dispuestos |
| RT-01 | Errores de carga de skills | > 2 errores por sesión |

### Frecuencia de Revisión

| Tipo | Frecuencia | Participantes |
|------|------------|---------------|
| Revisión diaria | Diario | Director, Desarrollador |
| Revisión de sprint | Fin de sprint | Todo el equipo |
| Revisión de riesgos | Semanal | Director, PO |

---

## 7. Responsabilidades

| Rol | Responsabilidad |
|-----|-----------------|
| Director de Proyecto | Identificar, monitorear, escalar riesgos |
| Desarrollador | Implementar mitigaciones técnicas |
| Product Owner | Validar impacto en requerimientos |
| Tester | Reportar riesgos encontrados en testing |

---

## 8. Riesgos Cerrados

| ID | Riesgo | Fecha Cierre | Resolución |
|----|--------|--------------|------------|
| - | - | - | - |

---

## 9. Lecciones Aprendidas

| Riesgo | Lección | Acción Futura |
|--------|---------|---------------|
| - | - | - |

---

## 10. Apéndice: Matriz de Decisión

### ¿Cuándo Escalar un Riesgo?

| Criticidad | Acción |
|------------|--------|
| Bajo (1-4) | Monitorear, no requiere acción inmediata |
| Medio (5-9) | Implementar mitigación, reportar en status |
| Alto (10-15) | Escalar a Director, plan de acción obligatorio |
| Crítico (16-25) | Escalar a Patrocinador, reunión de emergencia |

### Comunicación de Riesgos

| Criticidad | Canal | Frecuencia |
|------------|-------|------------|
| Bajo | Status report | Semanal |
| Medio | Stand-up | Diario |
| Alto | Email + reunión | Inmediato |
| Crítico | Reunión de emergencia | Inmediato |

---

*Documento generado: Mayo 2026*
*Versión: 1.0*
