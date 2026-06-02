# Acta de Constitución del Proyecto

## SlideDeck Agent - Fase 1: Inicio

---

## 1. Información General

| Campo | Valor |
|-------|-------|
| **Nombre del Proyecto** | SlideDeck Agent |
| **Código** | SLIDE-2026 |
| **Fecha de Inicio** | 26 de Mayo 2026 |
| **Fecha Estimada de Cierre** | 6 de Junio 2026 |
| **Duración Total** | 2 semanas (10 días hábiles) |
| **Patrocinador** | Jefatura de Aplicaciones |
| **Director de Proyecto** | Por definir |
| **Estado** | En Ejecución |

---

## 2. Declaración del Problema

### Situación Actual

La creación de presentaciones ejecutivas en la Jefatura de Aplicaciones presenta los siguientes problemas:

- **Tiempo excesivo**: Cada presentación requiere entre 4 y 8 horas de trabajo manual
- **Inconsistencia**: No existe un formato estandarizado, cada presentador usa su propio estilo
- **Falta de trazabilidad**: No se documentan los cambios entre versiones
- **Reinventar la rueda**: Los formatos probados no se reutilizan de manera sistemática

### Impacto del Problema

| Impacto | Descripción |
|---------|-------------|
| Productividad | Se pierden ~20 horas mensuales por analista en creación de presentaciones |
| Calidad | Variabilidad en la comunicación ejecutiva |
| Trazabilidad | Imposible rastrear decisiones históricas |

---

## 3. Objetivos del Proyecto

### Objetivo General

Implementar un agente de OpenCode que permita crear presentaciones ejecutivas profesionales mediante una interfás conversacional, reduciendo el tiempo de creación en un 50% y garantizando consistencia en los formatos.

### Objetivos Específicos

| # | Objetivo | Métrica | Meta |
|---|----------|---------|------|
| OE1 | Reducir tiempo de creación | Tiempo promedio por presentación | < 60 minutos |
| OE2 | Estandarizar formatos | % de presentaciones usando plantillas | > 80% |
| OE3 | Mantener trazabilidad | % de presentaciones con historial | 100% |
| OE4 | Facilitar adopción | Usuarios capacitados | > 5 |

---

## 4. Alcance

### Alcance Incluido (In Scope)

| # | Entregable | Descripción |
|---|------------|-------------|
| E1 | Command /presentacion | Punto de entrada del usuario |
| E2 | Agent presentation | Subagente especializado |
| E3 | Skills de flujo | 3 skills para selección, recopilación y generación |
| E4 | Tool presentation | Generación de HTML y versionado |
| E5 | Plantillas soportadas | 8 plantillas ejecutivas |
| E6 | Documentación | Guía de uso para el usuario |

### Alcance No Incluido (Out of Scope)

| Item | Razón |
|------|-------|
| Edición de presentaciones existentes | Funcionalidad V2 |
| Exportación a PDF/PPTX | Requiere dependencias externas |
| Colaboración multiusuario | Fuera del alcance inicial |
| Integración con sistemas externos | Sin acceso a APIs |

### Supuestos

| # | Supuesto |
|---|----------|
| S1 | OpenCode está instalado y configurado |
| S2 | El usuario tiene acceso al directorio de trabajo |
| S3 | Las plantillas HTML están disponibles en templates/ |
| S4 | No se requiere conexión a internet |

### Restricciones

| # | Restricción | Impacto |
|---|-------------|---------|
| R1 | Debe funcionar como agente de OpenCode | Limita tecnologías |
| R2 | HTML estático sin servidor | No puede usar frameworks |
| R3 | Sin dependencias externas | Todo empaquetado localmente |
| R4 | Plazo de 2 semanas | Limita alcance |

---

## 5. Stakeholders

| Stakeholder | Rol | Responsabilidad | Interés |
|-------------|-----|-----------------|---------|
| Jefatura de Aplicaciones | Patrocinador | Aprobar resultados, proporcionar recursos | Alto |
| Director de Proyecto | Líder | Coordinar equipo, gestionar riesgos | Alto |
| Desarrollador | Ejecutor | Implementar solución | Alto |
| Usuarios Finales | Validadores | Probar y dar feedback | Medio |
| Equipo de TI | Soporte | Infraestructura y soporte técnico | Bajo |

### Matriz de Poder/Interés

```
        INTERES
        Alto    │ Medio   │ Bajo
────────────────┼─────────┼────────
PODER  │        │         │
Alto   │ Patroc.│         │
       │ Dir.Proy│        │
───────┼────────┼─────────┼────────
Medio  │ Desarr.│ Usuarios│
       │        │         │
───────┼────────┼─────────┼────────
Bajo   │        │         │ Equipo TI
       │        │         │
```

---

## 6. Equipo del Proyecto

| Rol | Responsable | Dedicación | Habilidades |
|-----|-------------|------------|-------------|
| Director de Proyecto | Por definir | 25% | Gestión, comunicación |
| Desarrollador | Por definir | 100% | TypeScript, OpenCode |
| Product Owner | Por definir | 25% | Requerimientos, validación |
| Tester | Por definir | 50% | Pruebas, documentación |

---

## 7. Presupuesto

### Recursos Humanos

| Rol | Horas Estimadas | Costo/Hora | Total |
|-----|-----------------|------------|-------|
| Director de Proyecto | 10 | Por definir | Por definir |
| Desarrollador | 40 | Por definir | Por definir |
| Product Owner | 10 | Por definir | Por definir |
| Tester | 20 | Por definir | Por definir |
| **Total** | **80** | | **Por definir** |

### Recursos Materiales

| Recurso | Costo |
|---------|-------|
| Licencias OpenCode | Incluido |
| Infraestructura | Incluido |
| **Total** | **$0** |

---

## 8. Cronograma de Alto Nivel

| Fase | Fechas | Duración | Entregable |
|------|--------|----------|------------|
| Fase 0: Descubrimiento | 24-25 May | 2 días | Documentación de producto |
| Fase 1: Inicio | 26 May | 1 día | Acta, cronograma, riesgos |
| Fase 2: Ejecución | 27 May - 4 Jun | 7 días | Implementación completa |
| Fase 3: Cierre | 5-6 Jun | 2 días | Testing, documentación |

---

## 9. Riesgos Principales

| # | Riesgo | Probabilidad | Impacto | Mitigación |
|---|--------|--------------|---------|------------|
| R1 | Baja adopción por usuarios | Media | Alto | Onboarding guiado |
| R2 | Complejidad técnica subestimada | Baja | Medio | Iteraciones cortas |
| R3 | Limitaciones de plantillas | Media | Bajo | Feedback loop |
| R4 | Dependencias bloqueantes | Baja | Alto | Identificación temprana |

---

## 10. Criterios de Aceptación

### Criterios de Aceptación del Proyecto

| # | Criterio | Verificación |
|---|----------|--------------|
| CA1 | Usuario puede crear presentación en < 60 min | Prueba de usabilidad |
| CA2 | Las 8 plantillas están disponibles | Verificación funcional |
| CA3 | Versionado funciona correctamente | Prueba de regresión |
| CA4 | Historial es consultable | Verificación funcional |
| CA5 | HTML se abre en navegadores modernos | Prueba cross-browser |

### Definición de Hecho (DoD)

- [ ] Código implementado y revisado
- [ ] Pruebas unitarias pasan
- [ ] Pruebas de integración pasan
- [ ] Documentación actualizada
- [ ] Sin errores críticos conocidos
- [ ] Aprobado por Product Owner

---

## 11. Comunicación

| Tipo | Frecuencia | Participantes | Medio |
|------|------------|---------------|-------|
| Stand-up | Diario | Todo el equipo | Presencial/Virtual |
| Revisión de Sprint | Fin de sprint | Equipo + PO | Presencial/Virtual |
| Retrospectiva | Fin de sprint | Equipo | Presencial/Virtual |
| Status Report | Semanal | Patrocinador | Email |

---

## 12. Gobernanza

### Toma de Decisiones

| Tipo de Decisión | Nivel | Tiempo |
|------------------|-------|--------|
| Cambio de alcance | Patrocinador | 24-48 hrs |
| Cambio técnico | Director de Proyecto | Inmediato |
| Cambio de requerimientos | Product Owner | 24 hrs |

### Control de Cambios

1. Identificar cambio necesario
2. Documentar impacto (alcance, tiempo, costo)
3. Evaluar con Director de Proyecto
4. Aprobar/rechazar con Patrocinador si es necesario
5. Comunicar al equipo

---

## 13. Criterios de Éxito

| Criterio | Métrica | Meta |
|----------|---------|------|
| Entrega a tiempo | % de entregables en fecha | 100% |
| Calidad | Defectos en producción | 0 críticos |
| Satisfacción | Encuesta de usuarios | > 4/5 |
| Adopción | Usuarios activos | > 5 |

---

## 14. Aprobaciones

| Rol | Nombre | Fecha | Firma |
|-----|--------|-------|-------|
| Patrocinador | | | |
| Director de Proyecto | | | |
| Product Owner | | | |

---

*Documento generado: Mayo 2026*
*Versión: 1.0*
