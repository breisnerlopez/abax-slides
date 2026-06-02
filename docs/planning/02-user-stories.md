# Historias de Usuario

## SlideDeck Agent - Fase 0

---

## Convenciones

### Formato

```
Como [rol], necesito [acción], para [beneficio].

Criterios de Aceptación:
- [ ] Criterio 1
- [ ] Criterio 2

Prioridad: Alta | Media | Baja
Épica: Número y nombre
Estimación: XS | S | M | L | XL
```

### Tallas de Estimación

| Talla | Horas | Descripción |
|-------|-------|-------------|
| XS | < 2 | Cambio menor, configuración |
| S | 2-4 | Feature simple, una herramienta |
| M | 4-8 | Feature mediana, múltiples herramientas |
| L | 8-16 | Feature compleja, lógica de negocio |
| XL | > 16 | Feature muy compleja, investigación |

---

## Épica 1: Descubrir Necesidad

### HU-001: Iniciar Creación de Presentación

```
Como usuario de OpenCode,
necesito iniciar el proceso de creación de una presentación ejecutiva,
para que el sistema me guíe en la selección de la plantilla adecuada.

Criterios de Aceptación:
- [ ] Puedo ejecutar /presentacion para iniciar el flujo
- [ ] El sistema me da la bienvenida y explica el proceso
- [ ] El sistema pregunta qué tipo de presentación necesito
- [ ] Las opciones son claras y no técnicas

Prioridad: Alta
Épica: 1 - Descubrir Necesidad
Estimación: S
```

**Notas de Implementación:**
- Requiere: Command `.opencode/commands/presentacion.md`
- Requiere: Agent `.opencode/agents/presentation.md`
- Tool `question` para preguntas al usuario

---

### HU-002: Responder Preguntas de Contexto

```
Como usuario,
necesito responder preguntas sobre mi necesidad de presentación,
para que el sistema pueda sugerirme la plantilla más adecuada.

Criterios de Aceptación:
- [ ] El sistema pregunta para quién es la presentación (comité, gerencia, equipo)
- [ ] El sistema pregunta qué decisión necesito que tomen
- [ ] El sistema pregunta qué información tengo disponible
- [ ] Puedo responder con lenguaje natural
- [ ] El sistema interpreta correctamente mis respuestas

Prioridad: Alta
Épica: 1 - Descubrir Necesidad
Estimación: M
```

**Notas de Implementación:**
- Requiere: Skill `.opencode/skills/presentation-select/SKILL.md`
- Tool `question` con opciones predefinidas
- Lógica de mapeo: respuesta → plantilla sugerida

---

### HU-003: Recibir Sugerencia de Plantilla

```
Como usuario,
necesito que el sistema me sugiera la plantilla más adecuada,
para no tener que investigar las 8 opciones por mi cuenta.

Criterios de Aceptación:
- [ ] El sistema sugiere 1-2 plantillas basadas en mis respuestas
- [ ] La sugerencia incluye explicación de por qué es adecuada
- [ ] Puedo aceptar la sugerencia o pedir otra opción
- [ ] El sistema muestra información básica de la plantilla sugerida

Prioridad: Alta
Épica: 1 - Descubrir Necesidad
Estimación: M
```

**Notas de Implementación:**
- Requiere: Lógica de mapeo en SKILL.md
- Lectura de plantillas para mostrar info básica
- Tool `question` para confirmación

---

### HU-004: Ver Estructura de Plantilla Seleccionada

```
Como usuario,
necesito ver la estructura de la plantilla seleccionada,
para entender qué información me van a pedir.

Criterios de Aceptación:
- [ ] El sistema muestra cantidad de slides
- [ ] El sistema muestra secciones principales
- [ ] El sistema indica qué tipo de datos necesita cada sección
- [ ] Puedo cambiar de selección si no es lo que esperaba

Prioridad: Media
Épica: 1 - Descubrir Necesidad
Estimación: S
```

**Notas de Implementación:**
- Lectura de plantilla HTML
- Parsing de placeholders
- Resumen de estructura

---

## Épica 2: Recopilar Información

### HU-005: Proporcionar Datos Generales

```
Como usuario,
necesito proporcionar los datos generales de mi presentación,
para que el sistema pueda llenar la portada y metadatos.

Criterios de Aceptación:
- [ ] El sistema me pide: título, periodo, responsable, fecha
- [ ] Cada campo tiene descripción clara
- [ ] Puedo ver los valores que voy ingresando
- [ ] El sistema valida formatos de fecha

Prioridad: Alta
Épica: 2 - Recopilar Información
Estimación: S
```

**Notas de Implementación:**
- Requiere: Skill `.opencode/skills/presentation-fill/SKILL.md`
- Tool `question` para cada campo
- Validación de formatos

---

### HU-006: Llenar Contenido de Slides

```
Como usuario,
necesito proporcionar el contenido específico de cada slide,
para que la presentación refleje mi información real.

Criterios de Aceptación:
- [ ] El sistema agrupa preguntas por sección
- [ ] Cada sección tiene explicación de qué información necesita
- [ ] Puedo indicar "no aplica" para secciones opcionales
- [ ] El sistema valida que los campos obligatorios estén completos
- [ ] Puedo pausar y continuar después

Prioridad: Alta
Épica: 2 - Recopilar Información
Estimación: L
```

**Notas de Implementación:**
- Parsing de placeholders de la plantilla
- Iteración por secciones
- Tool `question` adaptativo
- Guardado parcial en data.json

---

### HU-007: Seleccionar Estados de Semáforo

```
Como usuario,
necesito seleccionar estados de semáforo (verde/ámbar/rojo),
para indicar el estado de cada frente o iniciativa.

Criterios de Aceptación:
- [ ] El sistema presenta opciones: Verde, Ámbar, Rojo
- [ ] Cada opción tiene descripción clara
- [ ] Puedo cambiar selecciones antes de confirmar
- [ ] El sistema aplica la clase CSS correcta

Prioridad: Media
Épica: 2 - Recopilar Información
Estimación: S
```

**Notas de Implementación:**
- Mapeo: selección → clase CSS (chip--green, chip--amber, chip--red)
- Tool `question` con opciones predefinidas

---

### HU-008: Validar Completitud de Datos

```
Como usuario,
necesito que el sistema valide que he proporcionado todos los datos necesarios,
para evitar errores en la presentación generada.

Criterios de Aceptación:
- [ ] El sistema identifica campos faltantes
- [ ] El sistema distingue obligatorios de opcionales
- [ ] El sistema permite corregir omisiones
- [ ] No se genera HTML hasta que los datos estén completos

Prioridad: Media
Épica: 2 - Recopilar Información
Estimación: M
```

**Notas de Implementación:**
- Comparación: placeholders vs datos proporcionados
- Lista de campos obligatorios por plantilla
- Loop de validación hasta completitud

---

## Épica 3: Generar Presentación

### HU-009: Generar HTML con Datos Reales

```
Como usuario,
necesito que el sistema genere un archivo HTML con mis datos,
para tener una presentación lista para usar.

Criterios de Aceptación:
- [ ] El sistema reemplaza todos los placeholders con mis datos
- [ ] El HTML generado es válido
- [ ] Los estilos de la plantilla se mantienen
- [ ] El archivo se abre correctamente en Chrome, Firefox, Edge

Prioridad: Alta
Épica: 3 - Generar Presentación
Estimación: M
```

**Notas de Implementación:**
- Requiere: Tool `.opencode/tools/presentation.ts`
- Lectura de plantilla
- Reemplazo de placeholders
- Escritura de archivo

---

### HU-010: Guardar Presentación con Nomenclatura Correcta

```
Como usuario,
necesito que la presentación se guarde con un nombre descriptivo,
para poder encontrarla fácilmente después.

Criterios de Aceptación:
- [ ] El archivo se guarda en presentations/{nombre}-v{n}/
- [ ] El nombre está en kebab-case
- [ ] Se genera archivo data.json con metadatos
- [ ] Se genera archivo .changelog.md

Prioridad: Alta
Épica: 3 - Generar Presentación
Estimación: S
```

**Notas de Implementación:**
- Creación de directorio
- Generación de nombres en kebab-case
- Escritura de archivos de metadatos

---

### HU-011: Ver Resumen de Presentación Generada

```
Como usuario,
necesito ver un resumen de la presentación generada,
para verificar que todo está correcto antes de usarla.

Criterios de Aceptación:
- [ ] El sistema muestra cantidad de slides generadas
- [ ] El sistema muestra ruta del archivo
- [ ] El sistema indica si hubo problemas
- [ ] Puedo abrir la presentación desde el resumen

Prioridad: Media
Épica: 3 - Generar Presentación
Estimación: S
```

**Notas de Implementación:**
- Conteo de slides
- Resumen de contenido
- Instrucciones para abrir

---

## Épica 4: Versionar Presentaciones

### HU-012: Crear Nueva Versión de Presentación

```
Como usuario,
necesito crear una nueva versión de una presentación existente,
para documentar cambios y mantener historial.

Criterios de Aceptación:
- [ ] El sistema detecta si ya existe una versión anterior
- [ ] Asigna número de versión incremental
- [ ] Crea nuevo directorio con versión actualizada
- [ ] Mantiene versiones anteriores intactas

Prioridad: Alta
Épica: 4 - Versionar Presentaciones
Estimación: M
```

**Notas de Implementación:**
- Lectura de historial existente
- Incremento de versión
- Creación de nuevo directorio

---

### HU-013: Consultar Historial de Presentaciones

```
Como usuario,
necesito consultar el historial de mis presentaciones,
para saber qué versiones existen y cuándo se crearon.

Criterios de Aceptación:
- [ ] Puedo listar todas mis presentaciones
- [ ] Cada entrada muestra: nombre, versión, fecha, plantilla
- [ ] Puedo filtrar por nombre de proyecto
- [ ] La información es clara y organizada

Prioridad: Media
Épica: 4 - Versionar Presentaciones
Estimación: S
```

**Notas de Implementación:**
- Lectura de presentations/.history/index.json
- Formateo de salida
- Tool `presentation` con acción "list"

---

### HU-014: Documentar Cambios entre Versiones

```
Como usuario,
necesito documentar los cambios que hice entre versiones,
para mantener trazabilidad de decisiones.

Criterios de Aceptación:
- [ ] El sistema me pregunta qué cambié
- [ ] Se genera .changelog.md con los cambios
- [ ] El changelog incluye fecha y versión
- [ ] Puedo ver changelog de versiones anteriores

Prioridad: Baja
Épica: 4 - Versionar Presentaciones
Estimación: S
```

**Notas de Implementación:**
- Tool `question` para cambios
- Generación de .changelog.md
- Historial de changelogs

---

## Resumen de Historias

| Épica | Historias | XS | S | M | L | XL |
|-------|-----------|----|----|----|----|----|
| 1. Descubrir | 4 | 0 | 2 | 2 | 0 | 0 |
| 2. Recopilar | 4 | 0 | 2 | 1 | 1 | 0 |
| 3. Generar | 3 | 0 | 2 | 1 | 0 | 0 |
| 4. Versionar | 3 | 0 | 2 | 1 | 0 | 0 |
| **Total** | **14** | **0** | **8** | **5** | **1** | **0** |

---

## Mapa de Historias por Sprint

### Sprint 1 (Semana 1)

| Historia | Épica | Talla | Dependencias |
|----------|-------|-------|--------------|
| HU-001 | 1 | S | Ninguna |
| HU-002 | 1 | M | HU-001 |
| HU-003 | 1 | M | HU-002 |
| HU-005 | 2 | S | HU-003 |
| HU-009 | 3 | M | HU-005 |

### Sprint 2 (Semana 2)

| Historia | Épica | Talla | Dependencias |
|----------|-------|-------|--------------|
| HU-004 | 1 | S | HU-003 |
| HU-006 | 2 | L | HU-005 |
| HU-007 | 2 | S | HU-006 |
| HU-008 | 2 | M | HU-006 |
| HU-010 | 3 | S | HU-009 |
| HU-011 | 3 | S | HU-010 |
| HU-012 | 4 | M | HU-010 |
| HU-013 | 4 | S | HU-012 |
| HU-014 | 4 | S | HU-012 |

---

## Criterios de Aceptación Global

- [ ] Todas las historias con prioridad Alta están completas
- [ ] El usuario puede crear una presentación completa en < 60 minutos
- [ ] Las 8 plantillas están disponibles
- [ ] El versionado funciona correctamente
- [ ] El historial es consultable
- [ ] No hay errores en el HTML generado

---

*Documento generado: Mayo 2026*
*Versión: 1.0*
