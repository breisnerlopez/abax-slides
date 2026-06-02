# Visión de Producto

## SlideDeck Agent

---

## 1. Contexto

### Problema Actual

La creación de presentaciones ejecutivas en entornos corporativos presenta varios desafíos:

- **Tiempo excesivo**: Una presentación ejecutiva típica requiere 4-8 horas de trabajo manual
- **Inconsistencia**: Cada presentador tiene su propio estilo, generando variabilidad en la comunicación corporativa
- **Reinventar la rueda**: No existe un repositorio centralizado de formatos probados
- **Pérdida de contexto**: Las versiones anteriores no se documentan, dificultando el seguimiento
- **Barreras técnicas**: Las herramientas de diseño requieren habilidades que no todos poseen

### Oportunidad

Las plantillas HTML ejecutivas ya existen y están probadas. El desafío es hacerlas accesibles mediante una interfaz conversacional inteligente que guíe al usuario desde la necesidad hasta la presentación final.

---

## 2. Producto

### Definición

**SlideDeck Agent** es un agente de OpenCode que permite crear presentaciones ejecutivas profesionales mediante una interfaz conversacional. Guía al usuario en la selección de plantillas, recopila información de forma estructurada y genera presentaciones HTML listas para usar.

### Propuesta de Valor

| Para | Valor |
|------|-------|
| Jefes de proyecto | Reducir tiempo de creación de 4-8 horas a 30-60 minutos |
| Equipos de TI | Comunicación consistente con formatos estandarizados |
| Gerentes | Presentaciones profesionales sin habilidades de diseño |
| Organización | Repositorio centralizado de conocimiento y mejores prácticas |

### Diferenciadores

1. **Conversacional**: No requiere conocimiento técnico del usuario
2. **Contextual**: Mantiene historial entre versiones
3. **Consistente**: Usa plantillas probadas y estandarizadas
4. **Versionado**: Registro completo de cambios y decisiones

---

## 3. Objetivos

### Objetivos de Negocio

| Objetivo | Métrica | Meta |
|----------|---------|------|
| Reducir tiempo de creación | Tiempo promedio por presentación | < 60 minutos |
| Aumentar consistencia | % de presentaciones usando plantillas | > 80% |
| Mejorar trazabilidad | % de presentaciones con historial | 100% |
| Facilitar adopción | Usuarios activos en primer mes | > 10 |

### Objetivos Técnicos

| Objetivo | Criterio |
|----------|----------|
| Integración nativa | Funciona como agente de OpenCode |
| Rendimiento | Generación de HTML < 5 segundos |
| Extensibilidad | Nuevas plantillas sin modificar código |
| Portabilidad | HTML estático, sin dependencias externas |

---

## 4. Usuario Objetivo

### Persona Primaria: Jefe de Proyecto TI

- **Rol**: Líder de proyectos de tecnología
- **Contexto**: Reporta a comité directivo quincenalmente
- **Dolor**: Dedica demasiado tiempo a preparar presentaciones
- **Necesidad**: Formato estandarizado, rápido de llenar, profesional
- **Habilidad técnica**: Media (usa herramientas de oficina, no código)

### Persona Secundaria: Analista de Aplicaciones

- **Rol**: Analista en jefatura de aplicaciones
- **Contexto**: Crea documentación técnica y ejecutiva
- **Dolor**: No tiene plantillas consistentes
- **Necesidad**: Reutilizar formatos probados
- **Habilidad técnica**: Alta (puede editar HTML si es necesario)

### Persona Terciaria: Gerente de Área

- **Rol**: Director o gerente que presenta a comité
- **Contexto**: Necesita presentaciones de alto impacto
- **Dolor**: No tiene tiempo para diseño
- **Necesidad**: Presentación lista para usar con mínimo esfuerzo
- **Habilidad técnica**: Baja (solo necesita llenar datos)

---

## 5. Alcance

### In Scope (V1)

- Creación de presentaciones nuevas desde plantillas
- Guía conversacional para selección de plantilla
- Recopilación estructurada de datos
- Generación de HTML con datos reales
- Versionado de presentaciones
- Historial de cambios

### Out of Scope (V1)

- Edición de presentaciones existentes
- Exportación directa a PDF/PPTX
- Colaboración multiusuario
- Integración con sistemas externos (Jira, etc.)
- Análisis de contenido con IA
- Plantillas personalizadas por usuario

### Futuro (V2+)

- Exportación a PDF integrada
- Plantillas personalizadas
- Integración con calendario para recordatorios
- Análisis de tendencias en presentaciones
- Modo colaborativo

---

## 6. Restricciones

### Restricciones Técnicas

| Restricción | Impacto |
|-------------|---------|
| Debe funcionar como agente de OpenCode | Limita tecnologías disponibles |
| HTML estático sin servidor | No puede usar frameworks dinámicos |
| Sin dependencias externas | Todo debe empaquetarse localmente |
| Compatible con plantillas existentes | No puede modificar formato de plantillas |

### Restricciones de Negocio

| Restricción | Impacto |
|-------------|---------|
| Sin acceso a internet | No puede usar servicios externos |
| Datos sensibles | No puede enviar datos a terceros |
| Tiempo de entrega | V1 en 2 semanas |

---

## 7. Éxito

### Criterios de Aceptación V1

- [ ] Usuario puede crear presentación en < 60 minutos
- [ ] Las 8 plantillas están disponibles
- [ ] Cada presentación tiene versionado
- [ ] Historial de cambios es consultable
- [ ] HTML generado se abre en cualquier navegador
- [ ] No requiere conexión a internet

### KPIs

| KPI | Fórmula | Meta |
|-----|---------|------|
| Adopción | Usuarios que crean ≥1 presentación | > 5 en primer mes |
| Eficiencia | Tiempo promedio vs manual | 50% reducción |
| Satisfacción | Encuesta post-uso | > 4/5 |
| Calidad | Presentaciones completadas vs abandonadas | > 90% |

---

## 8. Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
|--------|--------------|---------|------------|
| Baja adopción | Media | Alto | Onboarding guiado, ejemplos incluidos |
| Complejidad técnica | Baja | Medio | Documentación clara, soporte inicial |
| Limitaciones de plantillas | Media | Medio | Feedback loop para mejoras |
| Rendimiento | Baja | Bajo | Testing con datos reales |

---

## 9. Cronograma

| Fase | Duración | Entregable |
|------|----------|------------|
| Fase 0: Descubrimiento | 1 semana | Documentación de producto |
| Fase 1: MVP | 1 semana | Agente + 1 plantilla funcional |
| Fase 2: Completo | 1 semana | 8 plantillas + versionado |
| Fase 3: Pulido | 3 días | Testing + documentación usuario |

---

## 10. Stakeholders

| Rol | Responsabilidad |
|-----|-----------------|
| Product Owner | Definir requerimientos, priorizar |
| Desarrollador | Implementar agente y tools |
| Usuario Final | Validar usabilidad |
| Jefatura | Patrocinar iniciativa |

---

*Documento generado: Mayo 2026*
*Versión: 1.0*
