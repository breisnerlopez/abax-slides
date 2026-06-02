---
name: presentation-select
description: Skill para seleccionar plantilla de presentación según contexto
---

# Skill: Selección de Plantilla

## Propósito
Guiar al usuario en la selección de la plantilla más apropiada para su presentación ejecutiva mediante preguntas contextuales.

## Flujo

### P0: ¿Qué estilo visual prefieres?
Antes de cualquier otra pregunta, ofrecer las tres opciones de tema visual disponibles:

- **Navy** *(default)* — Azul ejecutivo formal, ideal para comités y reportes corporativos.
- **Graphite** — Carbón neutro con acento teal, ideal para presentaciones técnicas.
- **Bronze** — Marrón cálido con ámbar tostado, ideal para presentaciones de mayor impacto narrativo.

Capturar la respuesta como `tema`. Mapear a las clases CSS:

| Respuesta del usuario | Clase a guardar |
|---|---|
| Navy / azul / formal / (vacío, usar default) | `theme-navy` |
| Graphite / técnico / carbón | `theme-graphite` |
| Bronze / cálido / marrón | `theme-bronze` |

### P1: ¿Qué necesitas presentar?
Preguntar al usuario qué tipo de información o contenido necesita presentar.

### P2: ¿Para quién es la presentación?
Identificar el público objetivo para ajustar el tono y nivel de detalle.

### P3: ¿Qué decisión necesitan tomar?
Determinar el objetivo de la presentación para seleccionar la plantilla más efectiva.

### Mapeo a plantilla
Basado en las respuestas, mapear a una de las 8 plantillas disponibles.

### Confirmación
Mostrar la plantilla sugerida y pedir confirmación al usuario.

## Mapeo de Respuestas

| Respuesta Clave | Plantilla Sugerida | Ruta Completa |
|-----------------|-------------------|---------------|
| informar estado, status, avance general | 01-ejecutivo-comite | templates-pack/templates/01-ejecutivo-comite/index.html |
| avance proyectos, roadmap, planificación | 02-roadmap | templates-pack/templates/02-roadmap/index.html |
| incidente, fallo, problema, post-mortem | 03-incidente-post-mortem | templates-pack/templates/03-incidente-post-mortem/index.html |
| propuesta, business case, aprobación, inversión | 04-propuesta-business-case | templates-pack/templates/04-propuesta-business-case/index.html |
| arquitectura, diseño técnico, infraestructura | 05-arquitectura | templates-pack/templates/05-arquitectura/index.html |
| riesgos, amenazas, vulnerabilidades, mitigación | 06-riesgos | templates-pack/templates/06-riesgos/index.html |
| equipos, squads, organización, estructura | 07-equipos-squads | templates-pack/templates/07-equipos-squads/index.html |
| despliegue, rollout, lanzamiento, migración | 08-rollout-despliegue | templates-pack/templates/08-rollout-despliegue/index.html |

## Lógica de Mapeo Detallada

1. **Analizar respuesta a P1** (¿Qué necesitas presentar?):
   - Si contiene palabras como "estado", "status", "avance general", "reporte" → candidato a 01-ejecutivo-comite
   - Si contiene "proyecto", "proyectos", "roadmap", "planificación", "cronograma" → candidato a 02-roadmap
   - Si contiene "incidente", "fallo", "problema", "error", "post-mortem", "retrospectiva" → candidato a 03-incidente-post-mortem
   - Si contiene "propuesta", "business case", "aprobación", "inversión", "presupuesto", "ROI" → candidato a 04-propuesta-business-case
   - Si contiene "arquitectura", "diseño", "técnico", "infraestructura", "sistema", "plataforma" → candidato a 05-arquitectura
   - Si contiene "riesgo", "riesgos", "amenaza", "vulnerabilidad", "mitigación", "contingencia" → candidato a 06-riesgos
   - Si contiene "equipo", "equipos", "squad", "squads", "organización", "estructura", "roles" → candidato a 07-equipos-squads
   - Si contiene "despliegue", "rollout", "lanzamiento", "migración", "implementación", "release" → candidato a 08-rollout-despliegue

2. **Refinar con P2** (¿Para quién es?):
   - Ajustar nivel de formalidad según audiencia (ejecutivos, técnicos, mixtos)

3. **Confirmar con P3** (¿Qué decisión necesitan tomar?):
   - Validar que la plantilla seleccionada apoye el tipo de decisión necesaria

## Flujo de Implementación

1. Preguntar P0 (tema visual) y capturar como `tema` (clase CSS: `theme-navy` | `theme-graphite` | `theme-bronze`)
2. Preguntar P1 y capturar respuesta
3. Preguntar P2 y capturar respuesta
4. Preguntar P3 y capturar respuesta
5. Aplicar lógica de mapeo basada en respuestas
6. Sugerir plantilla al usuario y mostrar ruta completa
7. Pedir confirmación
8. Si se confirma, retornar `{ templatePath, tema }`
9. Si no se confirma, repetir proceso o permitir selección manual

## Placeholders Esperados en Respuesta
Salida: `{ templatePath: string, tema: "theme-navy" | "theme-graphite" | "theme-bronze" }`