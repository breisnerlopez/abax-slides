# Criterios de Aceptación

## SlideDeck Agent - Fase 2: Análisis

---

## 1. Criterios de Aceptación por Historia de Usuario

### Épica 1: Descubrir Necesidad

#### HU-001: Iniciar Creación de Presentación

| # | Criterio | Verificación |
|---|----------|--------------|
| CA-001-1 | El comando /presentacion está disponible | Ejecutar /presentacion |
| CA-001-2 | El sistema da bienvenida al usuario | Verificar mensaje de bienvenida |
| CA-001-3 | El sistema explica el proceso | Verificar instrucciones claras |
| CA-001-4 | El sistema pregunta qué tipo de presentación | Verificar pregunta inicial |

**Evidencia de Aceptación:**
- [ ] Captura de pantalla del comando ejecutándose
- [ ] Log de interacción con usuario

---

#### HU-002: Responder Preguntas de Contexto

| # | Criterio | Verificación |
|---|----------|--------------|
| CA-002-1 | El sistema pregunta para quién es la presentación | Verificar pregunta P2 |
| CA-002-2 | El sistema pregunta qué decisión necesitan tomar | Verificar pregunta P3 |
| CA-002-3 | El sistema pregunta qué información tiene disponible | Verificar pregunta adicional |
| CA-002-4 | Las preguntas son claras y no técnicas | Revisión de redacción |
| CA-002-5 | El sistema interpreta respuestas en lenguaje natural | Probar con respuestas variadas |

**Evidencia de Aceptación:**
- [ ] Log de preguntas y respuestas
- [ ] Pruebas con diferentes tipos de usuario

---

#### HU-003: Recibir Sugerencia de Plantilla

| # | Criterio | Verificación |
|---|----------|--------------|
| CA-003-1 | El sistema sugiere 1-2 plantillas | Verificar sugerencia |
| CA-003-2 | La sugerencia incluye explicación | Verificar justificación |
| CA-003-3 | El usuario puede aceptar la sugerencia | Probar aceptación |
| CA-003-4 | El usuario puede rechazar y pedir otra | Probar rechazo |
| CA-003-5 | El sistema muestra info básica de la plantilla | Verificar información |

**Evidencia de Aceptación:**
- [ ] Log de sugerencias y decisiones
- [ ] Pruebas con diferentes necesidades

---

#### HU-004: Ver Estructura de Plantilla Seleccionada

| # | Criterio | Verificación |
|---|----------|--------------|
| CA-004-1 | El sistema muestra cantidad de slides | Verificar contador |
| CA-004-2 | El sistema muestra secciones principales | Verificar lista |
| CA-004-3 | El sistema indica qué datos necesita cada sección | Verificar descripciones |
| CA-004-4 | El usuario puede cambiar de selección | Probar cambio |

**Evidencia de Aceptación:**
- [ ] Captura de estructura mostrada
- [ ] Prueba de cambio de selección

---

### Épica 2: Recopilar Información

#### HU-005: Proporcionar Datos Generales

| # | Criterio | Verificación |
|---|----------|--------------|
| CA-005-1 | El sistema pide título | Verificar campo título |
| CA-005-2 | El sistema pide periodo | Verificar campo periodo |
| CA-005-3 | El sistema pide responsable | Verificar campo responsable |
| CA-005-4 | El sistema pide fecha | Verificar campo fecha |
| CA-005-5 | Cada campo tiene descripción clara | Verificar tooltips |
| CA-005-6 | El sistema valida formato de fecha | Probar formatos incorrectos |

**Evidencia de Aceptación:**
- [ ] Log de campos solicitados
- [ ] Pruebas de validación

---

#### HU-006: Llenar Contenido de Slides

| # | Criterio | Verificación |
|---|----------|--------------|
| CA-006-1 | El sistema agrupa preguntas por sección | Verificar agrupación |
| CA-006-2 | Cada sección tiene explicación | Verificar descripciones |
| CA-006-3 | El usuario puede indicar "no aplica" | Probar opción nula |
| CA-006-4 | El sistema valida campos obligatorios | Probar campos vacíos |
| CA-006-5 | El usuario puede pausar y continuar | Probar interrupción |

**Evidencia de Aceptación:**
- [ ] Log de recopilación por sección
- [ ] Prueba de pausa/reanudación

---

#### HU-007: Seleccionar Estados de Semáforo

| # | Criterio | Verificación |
|---|----------|--------------|
| CA-007-1 | El sistema presenta opciones Verde/Ámbar/Rojo | Verificar opciones |
| CA-007-2 | Cada opción tiene descripción clara | Verificar descripciones |
| CA-007-3 | El usuario puede cambiar selecciones | Probar cambios |
| CA-007-4 | El sistema aplica clase CSS correcta | Verificar HTML generado |

**Evidencia de Aceptación:**
- [ ] Log de selecciones de semáforo
- [ ] Verificación de clases CSS

---

#### HU-008: Validar Completitud de Datos

| # | Criterio | Verificación |
|---|----------|--------------|
| CA-008-1 | El sistema identifica campos faltantes | Probar datos incompletos |
| CA-008-2 | El sistema distingue obligatorios de opcionales | Verificar indicadores |
| CA-008-3 | El sistema permite corregir omisiones | Probar corrección |
| CA-008-4 | No se genera HTML hasta completar | Verificar bloqueo |

**Evidencia de Aceptación:**
- [ ] Log de validación
- [ ] Prueba de bloqueo

---

### Épica 3: Generar Presentación

#### HU-009: Generar HTML con Datos Reales

| # | Criterio | Verificación |
|---|----------|--------------|
| CA-009-1 | Todos los placeholders son reemplazados | Verificar HTML |
| CA-009-2 | El HTML es válido | Validador W3C |
| CA-009-3 | Los estilos se mantienen | Verificar visual |
| CA-009-4 | Se abre en Chrome, Firefox, Edge | Pruebas cross-browser |

**Evidencia de Aceptación:**
- [ ] HTML generado
- [ ] Capturas de diferentes navegadores

---

#### HU-010: Guardar Presentación con Nomenclatura Correcta

| # | Criterio | Verificación |
|---|----------|--------------|
| CA-010-1 | Se guarda en presentations/{nombre}-v{n}/ | Verificar ruta |
| CA-010-2 | El nombre está en kebab-case | Verificar formato |
| CA-010-3 | Se genera data.json | Verificar archivo |
| CA-010-4 | Se genera .changelog.md | Verificar archivo |

**Evidencia de Aceptación:**
- [ ] Estructura de directorios
- [ ] Archivos generados

---

#### HU-011: Ver Resumen de Presentación Generada

| # | Criterio | Verificación |
|---|----------|--------------|
| CA-011-1 | El sistema muestra cantidad de slides | Verificar contador |
| CA-011-2 | El sistema muestra ruta del archivo | Verificar ruta |
| CA-011-3 | El sistema indica si hubo problemas | Verificar mensajes |
| CA-011-4 | El usuario puede abrir la presentación | Probar apertura |

**Evidencia de Aceptación:**
- [ ] Resumen mostrado
- [ ] Prueba de apertura

---

### Épica 4: Versionar Presentaciones

#### HU-012: Crear Nueva Versión de Presentación

| # | Criterio | Verificación |
|---|----------|--------------|
| CA-012-1 | El sistema detecta versión anterior | Probar con existente |
| CA-012-2 | Asigna número incremental | Verificar versión |
| CA-012-3 | Crea nuevo directorio | Verificar estructura |
| CA-012-4 | Mantiene versiones anteriores | Verificar preservación |

**Evidencia de Aceptación:**
- [ ] Estructura de versiones
- [ ] Prueba de preservación

---

#### HU-013: Consultar Historial de Presentaciones

| # | Criterio | Verificación |
|---|----------|--------------|
| CA-013-1 | El usuario puede listar presentaciones | Probar listado |
| CA-013-2 | Cada entrada muestra nombre, versión, fecha | Verificar campos |
| CA-013-3 | El usuario puede filtrar por proyecto | Probar filtro |
| CA-013-4 | La información es clara y organizada | Revisión visual |

**Evidencia de Aceptación:**
- [ ] Listado generado
- [ ] Prueba de filtros

---

#### HU-014: Documentar Cambios entre Versiones

| # | Criterio | Verificación |
|---|----------|--------------|
| CA-014-1 | El sistema pregunta qué cambió | Verificar pregunta |
| CA-014-2 | Se genera .changelog.md | Verificar archivo |
| CA-014-3 | El changelog incluye fecha y versión | Verificar formato |
| CA-014-4 | Se puede ver changelog anterior | Probar consulta |

**Evidencia de Aceptación:**
- [ ] Changelog generado
- [ ] Prueba de consulta

---

## 2. Criterios de Aceptación por Feature

### F1.1: Guía Conversacional

| # | Criterio | Verificación |
|---|----------|--------------|
| CA-F1.1-1 | El sistema hace preguntas dirigidas | Verificar flujo |
| CA-F1.1-2 | Las preguntas son claras | Revisión de redacción |
| CA-F1.1-3 | El flujo toma < 5 minutos | Prueba de tiempo |

---

### F1.2: Sugerencia de Plantilla

| # | Criterio | Verificación |
|---|----------|--------------|
| CA-F1.2-1 | El sistema sugiere plantilla adecuada | Verificar mapeo |
| CA-F1.2-2 | La sugerencia es relevante | Pruebas con casos reales |

---

### F1.3: Confirmación de Selección

| # | Criterio | Verificación |
|---|----------|--------------|
| CA-F1.3-1 | Muestra estructura de plantilla | Verificar visual |
| CA-F1.3-2 | Indica cantidad de slides | Verificar contador |

---

### F2.1: Formulario Estructurado

| # | Criterio | Verificación |
|---|----------|--------------|
| CA-F2.1-1 | Campos agrupados por sección | Verificar agrupación |
| CA-F2.1-2 | Cada campo tiene descripción | Verificar tooltips |

---

### F2.2: Validación de Datos

| # | Criterio | Verificación |
|---|----------|--------------|
| CA-F2.2-1 | Valida formatos de fecha | Probar formatos |
| CA-F2.2-2 | Valida campos obligatorios | Probar vacíos |

---

### F2.3: Guardado Parcial

| # | Criterio | Verificación |
|---|----------|--------------|
| CA-F2.3-1 | Progreso se guarda automáticamente | Verificar guardado |
| CA-F2.3-2 | Se puede reanudar | Probar reanudación |

---

### F3.1: Renderizado HTML

| # | Criterio | Verificación |
|---|----------|--------------|
| CA-F3.1-1 | Placeholders reemplazados | Verificar HTML |
| CA-F3.1-2 | HTML válido | Validador W3C |

---

### F3.2: Exportación

| # | Criterio | Verificación |
|---|----------|--------------|
| CA-F3.2-1 | Archivo se guarda correctamente | Verificar ruta |
| CA-F3.2-2 | Nombre descriptivo | Verificar nombre |

---

### F3.3: Vista Previa

| # | Criterio | Verificación |
|---|----------|--------------|
| CA-F3.3-1 | Muestra resumen de contenido | Verificar resumen |
| CA-F3.3-2 | Indica cantidad de slides | Verificar contador |

---

### F4.1: Guardado con Versión

| # | Criterio | Verificación |
|---|----------|--------------|
| CA-F4.1-1 | Versión incremental | Verificar numeración |
| CA-F4.1-2 | Formato correcto | Verificar formato |

---

### F4.2: Historial de Cambios

| # | Criterio | Verificación |
|---|----------|--------------|
| CA-F4.2-1 | Historial consultable | Probar consulta |
| CA-F4.2-2 | Metadatos completos | Verificar campos |

---

### F4.3: Comparación de Versiones

| # | Criterio | Verificación |
|---|----------|--------------|
| CA-F4.3-1 | Muestra diferencias | Probar diff |
| CA-F4.3-2 | Identifica cambios | Verificar cambios |

---

## 3. Criterios de Aceptación Global

### Funcionales

| # | Criterio | Verificación |
|---|----------|--------------|
| CA-GLOBAL-1 | Las 8 plantillas están disponibles | Verificar plantillas |
| CA-GLOBAL-2 | El usuario puede crear presentación en < 60 min | Prueba de tiempo |
| CA-GLOBAL-3 | El versionado funciona correctamente | Prueba de versiones |
| CA-GLOBAL-4 | El historial es consultable | Prueba de consulta |
| CA-GLOBAL-5 | No hay errores en el HTML generado | Validación HTML |

### No Funcionales

| # | Criterio | Verificación |
|---|----------|--------------|
| CA-GLOBAL-6 | El sistema responde en < 5 segundos | Prueba de rendimiento |
| CA-GLOBAL-7 | El HTML se abre en navegadores modernos | Prueba cross-browser |
| CA-GLOBAL-8 | No requiere conexión a internet | Prueba offline |
| CA-GLOBAL-9 | Los datos se mantienen entre sesiones | Prueba de persistencia |

---

## 4. Plantilla de Criterio de Aceptación

```markdown
## CA-[ID]: [Nombre del Criterio]

**Descripción:** [Descripción del criterio]

**Precondiciones:**
- [Precondición 1]
- [Precondición 2]

**Pasos:**
1. [Paso 1]
2. [Paso 2]
3. [Paso 3]

**Resultado Esperado:**
- [Resultado 1]
- [Resultado 2]

**Evidencia:**
- [ ] [Evidencia 1]
- [ ] [Evidencia 2]

**Estado:** [Pendiente / Aprobado / Rechazado]
```

---

## 5. Estado de Criterios

| Épica | Total | Pendientes | Aprobados | Rechazados |
|-------|-------|------------|-----------|------------|
| 1. Descubrir | 18 | 18 | 0 | 0 |
| 2. Recopilar | 20 | 20 | 0 | 0 |
| 3. Generar | 16 | 16 | 0 | 0 |
| 4. Versionar | 16 | 16 | 0 | 0 |
| Global | 9 | 9 | 0 | 0 |
| **Total** | **79** | **79** | **0** | **0** |

---

*Documento generado: Mayo 2026*
*Versión: 1.0*
