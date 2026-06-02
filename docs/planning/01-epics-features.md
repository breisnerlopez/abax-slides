# Épicas y Features

## SlideDeck Agent - Fase 0

---

## Mapa de Producto

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        SLIDEDECK AGENT                                  │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌────────────┐  │
│  │   ÉPICA 1    │  │   ÉPICA 2    │  │   ÉPICA 3    │  │  ÉPICA 4   │  │
│  │  Descubrir   │  │  Recopilar   │  │  Generar     │  │ Versionar  │  │
│  │              │  │              │  │              │  │            │  │
│  │ F1.1 Guía    │  │ F2.1 Form.  │  │ F3.1 Render  │  │ F4.1 Save  │  │
│  │ F1.2 Sugerir │  │ F2.2 Valid. │  │ F3.2 Export  │  │ F4.2 Hist  │  │
│  │ F1.3 Confirm │  │ F2.3 Save   │  │ F3.3 Preview │  │ F4.3 Diff  │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  └────────────┘  │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Épica 1: Descubrir Necesidad

### Descripción

Como usuario, necesito que el sistema me guíe para identificar qué tipo de presentación ejecutiva requiero, para que pueda seleccionar la plantilla más adecuada sin conocimiento previo de las opciones disponibles.

### Criterio de Éxito

- Usuario llega con una necesidad vaga y sale con la plantilla correcta seleccionada
- El proceso toma < 5 minutos
- Usuario entiende por qué se seleccionó esa plantilla

### Features

#### F1.1: Guía Conversacional

**Descripción**: Interfaz conversacional que hace preguntas dirigidas para entender la necesidad del usuario.

| Atributo | Valor |
|----------|-------|
| Prioridad | Alta |
| Tipo | Funcional |
| Dependencias | Ninguna |

**Criterios de Aceptación:**
- [ ] Sistema pregunta qué necesita presentar
- [ ] Sistema pregunta para quién es la presentación
- [ ] Sistema pregunta qué decisión necesita que tomen
- [ ] Preguntas son claras y no técnicas

#### F1.2: Sugerencia de Plantilla

**Descripción**: Sistema sugiere la plantilla más adecuada basada en las respuestas del usuario.

| Atributo | Valor |
|----------|-------|
| Prioridad | Alta |
| Tipo | Funcional |
| Dependencias | F1.1 |

**Criterios de Aceptación:**
- [ ] Sistema sugiere 1-2 plantillas basadas en respuestas
- [ ] Sugestión incluye explicación de por qué es adecuada
- [ ] Usuario puede aceptar o rechazar sugerencia

#### F1.3: Confirmación de Selección

**Descripción**: Sistema confirma la selección y muestra vista previa de la plantilla.

| Atributo | Valor |
|----------|-------|
| Prioridad | Media |
| Tipo | Funcional |
| Dependencias | F1.2 |

**Criterios de Aceptación:**
- [ ] Muestra estructura de la plantilla seleccionada
- [ ] Indica cantidad de slides y secciones
- [ ] Usuario puede cambiar de selección

---

## Épica 2: Recopilar Información

### Descripción

Como usuario, necesito que el sistema me guíe para proporcionar toda la información necesaria de forma estructurada, para que la presentación se llene correctamente sin omitir datos importantes.

### Criterio de Éxito

- Todos los placeholders de la plantilla son llenados
- El proceso es progresivo (no abrumador)
- Usuario puede pausar y continuar después

### Features

#### F2.1: Formulario Estructurado

**Descripción**: Sistema presenta los campos a llenar de forma organizada por secciones.

| Atributo | Valor |
|----------|-------|
| Prioridad | Alta |
| Tipo | Funcional |
| Dependencias | Épica 1 |

**Criterios de Aceptación:**
- [ ] Campos agrupados por sección de la presentación
- [ ] Cada campo tiene descripción clara
- [ ] Indica si el campo es obligatorio u opcional

#### F2.2: Validación de Datos

**Descripción**: Sistema valida que los datos proporcionados sean correctos y completos.

| Atributo | Valor |
|----------|-------|
| Prioridad | Media |
| Tipo | Funcional |
| Dependencias | F2.1 |

**Criterios de Aceptación:**
- [ ] Valida formatos de fecha
- [ ] Valida que campos obligatorios no estén vacíos
- [ ] Sugiere correcciones cuando es posible

#### F2.3: Guardado Parcial

**Descripción**: Sistema guarda progreso parcial para que el usuario pueda continuar después.

| Atributo | Valor |
|----------|-------|
| Prioridad | Baja |
| Tipo | No funcional |
| Dependencias | F2.1 |

**Criterios de Aceptación:**
- [ ] Progreso se guarda automáticamente
- [ ] Usuario puede reanudar donde quedó
- [ ] No se pierde información al interrumpir

---

## Épica 3: Generar Presentación

### Descripción

Como usuario, necesito que el sistema genere una presentación HTML profesional con los datos proporcionados, para que pueda usarla inmediatamente en reuniones ejecutivas.

### Criterio de Éxito

- HTML generado se abre correctamente en navegadores modernos
- Todos los datos del usuario están reflejados
- Formato es profesional y consistente

### Features

#### F3.1: Renderizado HTML

**Descripción**: Sistema genera HTML reemplazando placeholders con datos reales.

| Atributo | Valor |
|----------|-------|
| Prioridad | Alta |
| Tipo | Funcional |
| Dependencias | Épica 2 |

**Criterios de Aceptación:**
- [ ] Todos los placeholders son reemplazados
- [ ] Formato HTML es válido
- [ ] Mantiene estilos de la plantilla original

#### F3.2: Exportación

**Descripción**: Sistema guarda el HTML en una ubicación específica con nombre descriptivo.

| Atributo | Valor |
|----------|-------|
| Prioridad | Alta |
| Tipo | Funcional |
| Dependencias | F3.1 |

**Criterios de Aceptación:**
- [ ] Archivo se guarda en presentations/{nombre}-v{n}/
- [ ] Nombre es descriptivo y en kebab-case
- [ ] Incluye archivo data.json con metadatos

#### F3.3: Vista Previa

**Descripción**: Sistema muestra vista previa de la presentación generada.

| Atributo | Valor |
|----------|-------|
| Prioridad | Media |
| Tipo | Funcional |
| Dependencias | F3.1 |

**Criterios de Aceptación:**
- [ ] Muestra resumen de contenido generado
- [ ] Indica cantidad de slides generadas
- [ ] Permite abrir en navegador

---

## Épica 4: Versionar Presentaciones

### Descripción

Como usuario, necesito que el sistema mantenga un historial de versiones de mis presentaciones, para poder hacer seguimiento de cambios y recuperar versiones anteriores si es necesario.

### Criterio de Éxito

- Cada versión tiene número único
- Historial es consultable
- Cambios entre versiones son identificables

### Features

#### F4.1: Guardado con Versión

**Descripción**: Sistema asigna número de versión incremental a cada presentación.

| Atributo | Valor |
|----------|-------|
| Prioridad | Alta |
| Tipo | Funcional |
| Dependencias | Épica 3 |

**Criterios de Aceptación:**
- [ ] Versión se incrementa automáticamente
- [ ] Formato: {nombre}-v{n}
- [ ] No permite versiones duplicadas

#### F4.2: Historial de Cambios

**Descripción**: Sistema mantiene registro de todas las versiones con metadatos.

| Atributo | Valor |
|----------|-------|
| Prioridad | Media |
| Tipo | Funcional |
| Dependencias | F4.1 |

**Criterios de Aceptación:**
- [ ] Historial consultable por nombre de proyecto
- [ ] Incluye fecha, versión, plantilla usada
- [ ] Almacena en presentations/.history/index.json

#### F4.3: Comparación de Versiones

**Descripción**: Sistema permite comparar datos entre versiones.

| Atributo | Valor |
|----------|-------|
| Prioridad | Baja |
| Tipo | Funcional |
| Dependencias | F4.2 |

**Criterios de Aceptación:**
- [ ] Muestra diferencias entre versiones
- [ ] Identifica campos modificados
- [ ] Genera changelog automático

---

## Resumen de Prioridades

| Épica | Features | Prioridad Alta | Prioridad Media | Prioridad Baja |
|-------|----------|----------------|-----------------|----------------|
| 1. Descubrir | 3 | 2 | 1 | 0 |
| 2. Recopilar | 3 | 1 | 1 | 1 |
| 3. Generar | 3 | 2 | 1 | 0 |
| 4. Versionar | 3 | 1 | 1 | 1 |
| **Total** | **12** | **6** | **4** | **2** |

---

## Dependencias entre Features

```
F1.1 → F1.2 → F1.3
                ↓
              F2.1 → F2.2 → F2.3
                ↓
              F3.1 → F3.2 → F3.3
                ↓
              F4.1 → F4.2 → F4.3
```

---

*Documento generado: Mayo 2026*
*Versión: 1.0*
