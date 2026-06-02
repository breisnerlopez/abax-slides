# Especificación Funcional

## SlideDeck Agent - Fase 2: Análisis

---

## 1. Visión General

### Propósito

Este documento define la especificación funcional del SlideDeck Agent, detallando los componentes, flujos de trabajo, reglas de negocio y comportamientos esperados del sistema.

### Alcance

La especificación cubre:
- Componentes del sistema (Command, Agent, Skills, Tool)
- Flujos de trabajo principales
- Reglas de negocio
- Manejo de excepciones
- Interfaces de usuario

---

## 2. Arquitectura Funcional

### Diagrama de Componentes

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              USUARIO                                        │
│                                 │                                           │
│                                 ▼                                           │
│                      ┌─────────────────┐                                   │
│                      │   /presentacion │                                   │
│                      │    (Command)    │                                   │
│                      └────────┬────────┘                                   │
│                               │                                            │
│                               ▼                                            │
│                      ┌─────────────────┐                                   │
│                      │   presentation  │                                   │
│                      │    (Agent)      │                                   │
│                      └────────┬────────┘                                   │
│                               │                                            │
│              ┌────────────────┼────────────────┐                           │
│              ▼                ▼                ▼                           │
│   ┌──────────────┐  ┌──────────────┐  ┌──────────────┐                    │
│   │  select      │  │    fill      │  │   generate   │                    │
│   │  (Skill)     │  │   (Skill)    │  │   (Skill)    │                    │
│   └──────┬───────┘  └──────┬───────┘  └──────┬───────┘                    │
│          │                 │                 │                              │
│          └─────────────────┼─────────────────┘                              │
│                            ▼                                                │
│                   ┌─────────────────┐                                       │
│                   │  presentation   │                                       │
│                   │    (Tool)       │                                       │
│                   └────────┬────────┘                                       │
│                            │                                                │
│              ┌─────────────┼─────────────┐                                  │
│              ▼             ▼             ▼                                  │
│   ┌──────────────┐ ┌──────────────┐ ┌──────────────┐                      │
│   │   HTML       │ │  data.json   │ │   history    │                      │
│   │   (Output)   │ │  (Metadata)  │ │  (Versiones) │                      │
│   └──────────────┘ └──────────────┘ └──────────────┘                      │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Componentes Funcionales

### 3.1 Command: /presentacion

**Nombre:** presentacion
**Tipo:** Command
**Agente Asociado:** presentation
**Modo:** subtask

**Comportamiento:**
1. Recibe argumentos opcionales del usuario
2. Invoca al agente presentation en modo subtask
3. Pasa argumentos como contexto inicial

**Parámetros:**

| Parámetro | Tipo | Requerido | Descripción |
|-----------|------|-----------|-------------|
| argumentos | string | No | Nombre del proyecto o instrucción inicial |

**Ejemplo de uso:**
```
/presentacion incidente de pagos
/presentacion
```

---

### 3.2 Agent: presentation

**Nombre:** presentation
**Tipo:** Subagente
**Modo:** subagent
**Temperatura:** 0.2

**Responsabilidades:**
1. Orquestar el flujo completo de creación
2. Cargar skills según la fase del proceso
3. Interactuar con el usuario via tool question
4. Invocar tool presentation para generación

**Permisos:**

| Tool | Permiso | Justificación |
|------|---------|---------------|
| read | allow | Leer plantillas |
| glob | allow | Buscar archivos |
| grep | allow | Buscar contenido |
| edit | allow | Modificar archivos |
| bash | ask | Ejecutar comandos |
| skill | allow | Cargar skills |
| question | allow | Preguntar al usuario |

**Comportamiento:**
1. Al iniciar, carga skill presentation-select
2. Sigue instrucciones del skill para selección
3. Carga skill presentation-fill
4. Sigue instrucciones del skill para recopilación
5. Carga skill presentation-generate
6. Sigue instrucciones del skill para generación
7. Confirma resultado con usuario

---

### 3.3 Skill: presentation-select

**Nombre:** presentation-select
**Tipo:** Skill
**Descripción:** Instrucciones para seleccionar la plantilla adecuada

**Contenido:**

#### Propósito
Guiar al usuario para identificar qué plantilla usar.

#### Flujo

```
┌─────────────────┐
│  Pregunta 1     │
│  ¿Qué presentar?│
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Pregunta 2     │
│  ¿Para quién?   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Pregunta 3     │
│  ¿Qué decisión? │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Mapeo a        │
│  plantilla      │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Confirmación   │
│  con usuario    │
└─────────────────┘
```

#### Mapeo de Respuestas

| Necesidad | Plantilla | Código |
|-----------|-----------|--------|
| Informar estado general | Ejecutivo / Comité | 01 |
| Mostrar avance de proyectos | Roadmap | 02 |
| Explicar un incidente | Post Mortem | 03 |
| Pedir aprobación/inversión | Business Case | 04 |
| Explicar arquitectura técnica | Arquitectura | 05 |
| Gestionar riesgos | Riesgos | 06 |
| Mostrar estado de equipos | Squads | 07 |
| Planificar despliegue | Rollout | 08 |

#### Preguntas

**P1: ¿Qué necesitas presentar?**
- Estado general de aplicaciones
- Avance de proyectos
- Un incidente o problema
- Una propuesta o inversión
- Arquitectura técnica
- Riesgos
- Estado de equipos
- Un despliegue

**P2: ¿Para quién es la presentación?**
- Comité directivo
- Gerencia
- Equipo técnico
- Áreas involucradas

**P3: ¿Qué decisión necesitas que tomen?**
- Aprobar inversión
- Aprobar cambios
- Informar estado
- Solicitar recursos
- Definir prioridades

---

### 3.4 Skill: presentation-fill

**Nombre:** presentation-fill
**Tipo:** Skill
**Descripción:** Instrucciones para recopilar datos de la presentación

**Contenido:**

#### Propósito
Guiar al usuario para proporcionar toda la información necesaria.

#### Flujo

```
┌─────────────────┐
│  Leer plantilla │
│  seleccionada   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Identificar    │
│  placeholders   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Agrupar por    │
│  secciones      │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Preguntar por  │
│  cada sección   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Validar        │
│  completitud    │
└─────────────────┘
```

#### Tipos de Placeholders

| Tipo | Formato | Ejemplo |
|------|---------|---------|
| Texto libre | [Descripción] | [Nombre del proyecto] |
| Fecha | [DD/MM/AAAA] | [24/05/2026] |
| Número | [##] | [150] |
| Porcentaje | [##.#] % | [75.5] % |
| Estado | [Verde / Ámbar / Rojo] | [Verde] |
| Lista | [Item 1, Item 2] | [Servidor, Red] |

#### Agrupación por Secciones

| Sección | Placeholders | Prioridad |
|---------|--------------|-----------|
| Portada | Título, Periodo, Responsable, Fecha | Alta |
| Resumen | Estado general, Avances, Riesgos | Alta |
| Contenido | Varía según plantilla | Alta |
| Cierre | Mensaje, Próximos pasos | Media |

#### Validación

| Validación | Regla |
|------------|-------|
| Campo obligatorio | No puede estar vacío |
| Formato fecha | DD/MM/AAAA |
| Formato número | Solo dígitos |
| Formato porcentaje | Número + % |
| Estado | Verde, Ámbar o Rojo |

---

### 3.5 Skill: presentation-generate

**Nombre:** presentation-generate
**Tipo:** Skill
**Descripción:** Instrucciones para generar la presentación final

**Contenido:**

#### Propósito
Guiar el proceso de generación del HTML.

#### Flujo

```
┌─────────────────┐
│  Confirmar      │
│  datos          │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Determinar     │
│  nombre proyecto│
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Invocar tool   │
│  presentation   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Mostrar        │
│  resumen        │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Preguntar      │
│  ajustes        │
└─────────────────┘
```

#### Nombre del Proyecto

| Regla | Ejemplo |
|-------|---------|
| Kebab-case | caida-pagos |
| Descriptivo | migracion-cloud |
| Sin caracteres especiales | sso-corporativo |
| Máximo 30 caracteres | - |

#### Confirmación

Antes de generar, confirmar:
- Datos generales correctos
- Contenido de slides correcto
- Estados de semáforo correctos
- Nombre del proyecto definido

---

### 3.6 Tool: presentation

**Nombre:** presentation
**Tipo:** Custom Tool
**Descripción:** Genera presentación HTML y gestiona versiones

#### Acciones

##### generate

**Descripción:** Genera HTML con datos reales

**Argumentos:**

| Arg | Tipo | Requerido | Descripción |
|-----|------|-----------|-------------|
| projectName | string | Sí | Nombre del proyecto |
| templatePath | string | Sí | Ruta de la plantilla |
| data | string | Sí | JSON con datos |

**Proceso:**
1. Validar argumentos
2. Determinar versión (incremental)
3. Crear directorio presentations/{nombre}-v{n}/
4. Leer plantilla
5. Reemplazar placeholders
6. Guardar presentation.html
7. Guardar data.json
8. Guardar .changelog.md
9. Actualizar historial

**Retorna:** Ruta del archivo generado

##### list

**Descripción:** Lista presentaciones existentes

**Argumentos:** Ninguno

**Proceso:**
1. Leer presentations/.history/index.json
2. Formatear lista

**Retorna:** Lista de presentaciones con versiones

##### get

**Descripción:** Obtiene detalles de una presentación

**Argumentos:**

| Arg | Tipo | Requerido | Descripción |
|-----|------|-----------|-------------|
| projectName | string | Sí | Nombre del proyecto |

**Proceso:**
1. Buscar en historial
2. Retornar detalles

**Retorna:** Detalles de versiones

##### diff

**Descripción:** Compara versiones

**Argumentos:**

| Arg | Tipo | Requerido | Descripción |
|-----|------|-----------|-------------|
| projectName | string | Sí | Nombre del proyecto |
| version | number | Sí | Versión base |

**Proceso:**
1. Leer data.json de versión N
2. Leer data.json de versión N+1
3. Comparar datos

**Retorna:** Diferencias entre versiones

---

## 4. Flujos de Trabajo

### 4.1 Flujo Principal: Crear Presentación

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           FLUJO PRINCIPAL                                    │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐  │
│  │ Inicio  │───▶│ Select  │───▶│  Fill   │───▶│Generate │───▶│  Fin    │  │
│  │         │    │         │    │         │    │         │    │         │  │
│  └─────────┘    └─────────┘    └─────────┘    └─────────┘    └─────────┘  │
│                                                                             │
│  Usuario         Preguntas      Recopilar      Generar       Confirmar     │
│  inicia          contexto       datos          HTML          resultado     │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 4.2 Flujo de Excepción: Plantilla No Identificada

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                     FLUJO EXCEPCIÓN: NO IDENTIFICADA                         │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐                 │
│  │ P1      │───▶│ P2      │───▶│ P3      │───▶│ Mapeo   │                 │
│  │         │    │         │    │         │    │ falla   │                 │
│  └─────────┘    └─────────┘    └─────────┘    └────┬────┘                 │
│                                                     │                      │
│                                                     ▼                      │
│                                              ┌─────────┐                   │
│                                              │ Mostrar │                   │
│                                              │ opciones│                   │
│                                              └────┬────┘                   │
│                                                   │                        │
│                                                   ▼                        │
│                                              ┌─────────┐                   │
│                                              │Usuario  │                   │
│                                              │elige    │                   │
│                                              └─────────┘                   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 4.3 Flujo de Excepción: Datos Incompletos

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                     FLUJO EXCEPCIÓN: DATOS INCOMPLETOS                       │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐                 │
│  │ Fill    │───▶│Validar  │───▶│Faltan   │───▶│Pedir    │                 │
│  │         │    │         │    │campos   │    │faltantes│                 │
│  └─────────┘    └─────────┘    └────┬────┘    └────┬────┘                 │
│                                     │              │                       │
│                                     │              ▼                       │
│                                     │         ┌─────────┐                  │
│                                     │         │Validar  │                  │
│                                     │         │nuevamente│                 │
│                                     │         └────┬────┘                  │
│                                     │              │                       │
│                                     ▼              ▼                       │
│                                 ┌─────────────────────┐                    │
│                                 │  ¿Todos completos?  │                    │
│                                 └──────────┬──────────┘                    │
│                                            │                               │
│                                     Sí     │     No                        │
│                                     ▼      │      ▼                        │
│                                ┌────────┐  │  ┌────────┐                   │
│                                │Continue│  │  │Repetir │                   │
│                                └────────┘  │  └────────┘                   │
│                                                                            │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 4.4 Flujo de Excepción: Error de Generación

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                     FLUJO EXCEPCIÓN: ERROR GENERACIÓN                        │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐                 │
│  │Generate │───▶│Tool     │───▶│Error al │───▶│Mostrar  │                 │
│  │         │    │ejecuta  │    │escribir │    │error    │                 │
│  └─────────┘    └─────────┘    └────┬────┘    └────┬────┘                 │
│                                     │              │                       │
│                                     ▼              ▼                       │
│                                ┌─────────┐   ┌─────────┐                   │
│                                │¿Reinten-│   │Usuario  │                   │
│                                │tar?     │   │decide   │                   │
│                                └────┬────┘   └─────────┘                   │
│                                     │                                      │
│                              Sí     │     No                               │
│                              ▼      │      ▼                               │
│                         ┌────────┐  │  ┌────────┐                          │
│                         │Repetir │  │  │ Cancel │                          │
│                         └────────┘  │  └────────┘                          │
│                                                                            │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 5. Interfaces de Usuario

### 5.1 Preguntas del Sistema

**Formato de pregunta:**
```
┌─────────────────────────────────────────────┐
│  [HEADER]                                   │
│                                             │
│  Pregunta del sistema?                      │
│                                             │
│  ○ Opción 1                                 │
│  ○ Opción 2                                 │
│  ○ Opción 3                                 │
│                                             │
│  ─────────────────────────────────────────  │
│  Escriba su respuesta...                    │
└─────────────────────────────────────────────┘
```

**Tipos de preguntas:**

| Tipo | Uso | Ejemplo |
|------|-----|---------|
| Opción múltiple | Selección de plantilla | ¿Qué necesitas presentar? |
| Texto libre | Datos específicos | ¿Cuál es el título? |
| Fecha | Fechas | ¿Cuál es la fecha? |
| Confirmación | Validar selección | ¿Es correcto esto? |

### 5.2 Resumen de Generación

**Formato:**
```
┌─────────────────────────────────────────────┐
│  ✅ Presentación generada                   │
│                                             │
│  Proyecto: caida-pagos                      │
│  Versión: v1                                │
│  Plantilla: 03-incidente-post-mortem        │
│  Slides: 10                                 │
│                                             │
│  Archivo: presentations/caida-pagos-v1/     │
│          presentation.html                  │
│                                             │
│  ¿Desea hacer algún ajuste?                │
│  ○ Sí, quiero modificar                     │
│  ○ No, todo correcto                        │
└─────────────────────────────────────────────┘
```

---

## 6. Manejo de Excepciones

### 6.1 Errores del Sistema

| Error | Causa | Acción |
|-------|-------|--------|
| Plantilla no encontrada | Ruta incorrecta | Verificar ruta, mostrar error |
| Error de lectura | Archivo corrupto | Mostrar error, sugerir reintento |
| Error de escritura | Sin permisos | Mostrar error, sugerir permisos |
| JSON inválido | Datos corruptos | Mostrar error, pedir datos nuevos |
| Versión duplicada | Error de lógica | Incrementar versión automáticamente |

### 6.2 Errores de Usuario

| Error | Causa | Acción |
|-------|-------|--------|
| Datos incompletos | Usuario no llenó todo | Pedir campos faltantes |
| Formato incorrecto | Fecha/número mal | Mostrar formato esperado |
| Nombre inválido | Caracteres especiales | Sugerir nombre válido |
| Selección ambigua | Respuesta no clara | Pedir clarificación |

### 6.3 Errores de Negocio

| Error | Causa | Acción |
|-------|-------|--------|
| Plantilla no existe | Código incorrecto | Mostrar opciones disponibles |
| Proyecto ya existe | Nombre duplicado | Preguntar si crear nueva versión |
| Sin datos para diff | Versiones inexistentes | Mostrar error, sugerir alternativas |

---

## 7. Datos de Entrada/Salida

### 7.1 Datos de Entrada

**Por plantilla:**

| Plantilla | Datos Requeridos |
|-----------|------------------|
| 01-ejecutivo-comite | Título, Periodo, Responsable, Estado general, Avances, Riesgos, Bloqueos, Decisiones |
| 02-roadmap | Título, Periodo, Iniciativas, Estados, Fechas, Dependencias |
| 03-incidente-post-mortem | Título, Sistema, Fecha incidente, Severidad, Impacto, Causa, Acciones |
| 04-propuesta-business-case | Título, Iniciativa, Problema, Solución, Beneficios, Decisión |
| 05-arquitectura | Título, Sistema, Contexto, Componentes, Flujos, Seguridad |
| 06-riesgos | Título, Ámbito, Riesgos, Probabilidad, Impacto, Mitigación |
| 07-equipos-squads | Título, Periodo, Equipos, Foco, Avance, Bloqueos |
| 08-rollout-despliegue | Título, Iniciativa, Alcance, Fases, Monitoreo, Rollback |

### 7.2 Datos de Salida

**Archivos generados:**

| Archivo | Contenido |
|---------|-----------|
| presentation.html | HTML con datos reales |
| data.json | Metadatos y datos usados |
| .changelog.md | Cambios en esta versión |

**Estructura de data.json:**
```json
{
  "template": "03-incidente-post-mortem",
  "version": 1,
  "created": "2026-05-24T10:30:00Z",
  "project": "caida-pagos",
  "data": {
    "title": "Informe de Incidente",
    "system": "Sistema de Pagos",
    "date": "24/05/2026",
    "severity": "Alta",
    "placeholders": {
      "Título de la presentación": "Informe de Incidente - Sistema de Pagos",
      "Periodo evaluado": "Mayo 2026",
      "Área / Jefatura": "Jefatura de Aplicaciones"
    }
  },
  "changes": "Versión inicial"
}
```

---

## 8. Extensiones Futuras

### 8.1 Funcionalidades V2

| Funcionalidad | Descripción | Prioridad |
|---------------|-------------|-----------|
| Edición de presentaciones | Modificar presentaciones existentes | Alta |
| Exportación a PDF | Generar PDF desde HTML | Media |
| Plantillas personalizadas | Crear nuevas plantillas | Media |
| Modo colaborativo | Múltiples usuarios | Baja |

### 8.2 Integraciones Futuras

| Integración | Descripción | Prioridad |
|-------------|-------------|-----------|
| Jira | Importar datos de tickets | Media |
| Confluence | Exportar a Confluence | Baja |
| Calendar | Recordatorios de presentaciones | Baja |

---

*Documento generado: Mayo 2026*
*Versión: 1.0*
