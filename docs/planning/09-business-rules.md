# Reglas de Negocio

## SlideDeck Agent - Fase 2: Análisis

---

## 1. Reglas de Selección de Plantilla

### R-SEL-001: Mapeo de Necesidad a Plantilla

| Si el usuario necesita... | Entonces usar plantilla |
|---------------------------|------------------------|
| Informar estado general de aplicaciones | 01-ejecutivo-comite |
| Mostrar avance de proyectos y dependencias | 02-roadmap |
| Explicar un incidente y sus correctivas | 03-incidente-post-mortem |
| Pedir aprobación de inversión o mejora | 04-propuesta-business-case |
| Explicar arquitectura técnica | 05-arquitectura |
| Gestionar riesgos y mitigaciones | 06-riesgos |
| Mostrar estado de equipos o squads | 07-equipos-squads |
| Planificar un despliegue o rollout | 08-rollout-despliegue |

**Prioridad:** Alta
**Excepciones:** Si el usuario no está seguro, hacer preguntas de clarificación.

---

### R-SEL-002: Prioridad de Plantillas

Cuando múltiples plantillas parecen adecuadas:

1. Priorizar por audiencia:
   - Comité directivo → 01-ejecutivo-comite
   - Gerencia → 04-propuesta-business-case
   - Equipo técnico → 05-arquitectura

2. Priorizar por propósito:
   - Informar → 01, 02, 07
   - Decidir → 04, 06
   - Explicar → 03, 05
   - Planificar → 08

**Prioridad:** Media
**Excepciones:** Si ambas opciones son válidas, sugerir ambas y dejar que el usuario elija.

---

### R-SEL-003: Confirmación Obligatoria

Antes de pasar a la fase de recopilación:

1. Mostrar plantilla seleccionada
2. Mostrar cantidad de slides
3. Mostrar secciones principales
4. Pedir confirmación explícita

**Prioridad:** Alta
**Excepciones:** Ninguna. La confirmación es obligatoria.

---

## 2. Reglas de Recopilación de Datos

### R-REC-001: Campos Obligatorios por Plantilla

#### 01-ejecutivo-comite

| Campo | Obligatorio | Tipo |
|-------|-------------|------|
| Título de la presentación | Sí | Texto |
| Periodo evaluado | Sí | Texto |
| Área / Jefatura | Sí | Texto |
| Fecha | Sí | Fecha |
| Estado general | Sí | Semáforo |
| Principales avances | Sí | Texto |
| Riesgos principales | Sí | Texto |
| Bloqueos | No | Texto |
| Decisiones requeridas | No | Texto |
| Próximo foco | No | Texto |

#### 02-roadmap

| Campo | Obligatorio | Tipo |
|-------|-------------|------|
| Título de la presentación | Sí | Texto |
| Periodo evaluado | Sí | Texto |
| Iniciativas activas | Sí | Número |
| En curso sin bloqueo | Sí | Número |
| En riesgo | Sí | Número |
| Bloqueadas | Sí | Número |
| Iniciativas (nombre, mes, estado) | Sí | Tabla |

#### 03-incidente-post-mortem

| Campo | Obligatorio | Tipo |
|-------|-------------|------|
| Título de la presentación | Sí | Texto |
| Sistema / Aplicación | Sí | Texto |
| Fecha del incidente | Sí | Fecha |
| Severidad | Sí | Lista |
| Qué ocurrió | Sí | Texto |
| Cuándo ocurrió | Sí | Texto |
| Impacto | Sí | Texto |
| Estado actual | Sí | Lista |
| Causa raíz | Sí | Texto |

#### 04-propuesta-business-case

| Campo | Obligatorio | Tipo |
|-------|-------------|------|
| Título de la presentación | Sí | Texto |
| Nombre de iniciativa | Sí | Texto |
| Área / Equipo | Sí | Texto |
| Problema actual | Sí | Texto |
| Impacto en negocio | Sí | Texto |
| Solución propuesta | Sí | Texto |
| Beneficios esperados | Sí | Texto |
| Decisión requerida | Sí | Texto |

#### 05-arquitectura

| Campo | Obligatorio | Tipo |
|-------|-------------|------|
| Título de la presentación | Sí | Texto |
| Sistema / Iniciativa | Sí | Texto |
| Versión | Sí | Texto |
| Contexto | Sí | Texto |
| Arquitectura actual | Sí | Texto |
| Limitaciones | Sí | Texto |
| Arquitectura propuesta | Sí | Texto |
| Componentes | Sí | Tabla |

#### 06-riesgos

| Campo | Obligatorio | Tipo |
|-------|-------------|------|
| Título de la presentación | Sí | Texto |
| Ámbito | Sí | Texto |
| Periodo evaluado | Sí | Texto |
| Riesgos críticos | Sí | Número |
| Riesgos altos | Sí | Número |
| Riesgos medios | Sí | Número |
| Riesgos bajos | Sí | Número |
| Matriz de riesgos | Sí | Tabla |

#### 07-equipos-squads

| Campo | Obligatorio | Tipo |
|-------|-------------|------|
| Título de la presentación | Sí | Texto |
| Periodo evaluado | Sí | Texto |
| Área / Jefatura | Sí | Texto |
| Equipos (nombre, foco, estado) | Sí | Tabla |
| Objetivos por equipo | Sí | Tabla |
| Bloqueos | No | Tabla |

#### 08-rollout-despliegue

| Campo | Obligatorio | Tipo |
|-------|-------------|------|
| Título de la presentación | Sí | Texto |
| Nombre de iniciativa | Sí | Texto |
| Fecha objetivo | Sí | Fecha |
| Área / Equipo | Sí | Texto |
| Qué se desplegará | Sí | Texto |
| Alcance | Sí | Texto |
| Fases de despliegue | Sí | Tabla |
| Plan de rollback | Sí | Texto |

**Prioridad:** Alta
**Excepciones:** Ninguna. Los campos obligatorios deben completarse para generar.

---

### R-REC-002: Validación de Formatos

| Tipo | Formato | Ejemplo Válido | Ejemplo Inválido |
|------|---------|----------------|------------------|
| Fecha | DD/MM/AAAA | 24/05/2026 | 2026-05-24 |
| Número | Solo dígitos | 150 | 150 unidades |
| Porcentaje | Número + % | 75.5 % | 75.5 |
| Estado | Verde/Ámbar/Rojo | Verde | verde, V |
| Texto libre | Sin restricciones | Cualquier texto | - |

**Prioridad:** Alta
**Excepciones:** El usuario puede indicar "no aplica" para campos opcionales.

---

### R-REC-003: Agrupación por Secciones

Los datos deben recopilarse en este orden:

1. **Datos generales:** Título, periodo, responsable, fecha
2. **Resumen ejecutivo:** Estado, avances, riesgos
3. **Contenido principal:** Varía según plantilla
4. **Cierre:** Mensaje, próximos pasos

**Prioridad:** Media
**Excepciones:** El usuario puede saltar secciones opcionales.

---

### R-REC-004: Validación de Completitud

Antes de generar:

1. Verificar que todos los campos obligatorios estén llenos
2. Verificar que los formatos sean correctos
3. Si faltan campos, listarlos y pedir completar
4. No generar hasta que todo esté completo

**Prioridad:** Alta
**Excepciones:** Ninguna. La generación requiere datos completos.

---

## 3. Reglas de Generación

### R-GEN-001: Reemplazo de Placeholders

| Placeholder | Reemplazo |
|-------------|-----------|
| [Texto] | Valor proporcionado por usuario |
| [DD/MM/AAAA] | Fecha en formato DD/MM/AAAA |
| [##] | Número proporcionado |
| [##.#] % | Porcentaje proporcionado |
| [Verde / Ámbar / Rojo] | Clase CSS correspondiente |

**Prioridad:** Alta
**Excepciones:** Si un placeholder no tiene valor, dejarlo vacío (solo para opcionales).

---

### R-GEN-002: Mapeo de Semáforos

| Estado | Clase CSS | Color |
|--------|-----------|-------|
| Verde | chip--green | Verde |
| Ámbar | chip--amber | Amarillo/Naranja |
| Rojo | chip--red | Rojo |
| Neutro | (sin clase) | Gris |

**Prioridad:** Alta
**Excepciones:** Ninguna.

---

### R-GEN-003: Nombre del Proyecto

| Regla | Ejemplo Válido | Ejemplo Inválido |
|-------|----------------|------------------|
| Kebab-case | caida-pagos | Caida Pagos |
| Sin caracteres especiales | sso-corporativo | sso_corporativo! |
| Máximo 30 caracteres | migracion-cloud | migracion-completa-a-cloud-aws-2026 |
| Descriptivo | incidente-pagos | presentacion-1 |

**Prioridad:** Alta
**Excepciones:** Si el nombre es inválido, sugerir corrección.

---

### R-GEN-004: Versionado

| Regla | Descripción |
|-------|-------------|
| Versión inicial | Si no existe, crear v1 |
| Versión incremental | Si existe, crear v{n+1} |
| Preservar anteriores | No modificar versiones existentes |
| Directorio único | Cada versión en su directorio |

**Prioridad:** Alta
**Excepciones:** Ninguna.

---

### R-GEN-005: Estructura de Archivos

```
presentations/
├── .history/
│   └── index.json
├── {nombre}-v1/
│   ├── presentation.html
│   ├── data.json
│   └── .changelog.md
└── {nombre}-v2/
    ├── presentation.html
    ├── data.json
    └── .changelog.md
```

**Prioridad:** Alta
**Excepciones:** Ninguna.

---

## 4. Reglas de Historial

### R-HIS-001: Registro en Historial

Cada presentación generada debe registrarse en:
- presentations/.history/index.json

**Campos del registro:**
- project: Nombre del proyecto
- versions: Array de versiones
- Cada versión: version, template, date, summary

**Prioridad:** Alta
**Excepciones:** Ninguna.

---

### R-HIS-002: Consulta de Historial

| Acción | Resultado |
|--------|-----------|
| Listar | Muestra todas las presentaciones |
| Get por nombre | Muestra versiones de un proyecto |
| Diff | Compara dos versiones |

**Prioridad:** Media
**Excepciones:** Si no hay presentaciones, mostrar mensaje informativo.

---

### R-HIS-003: Changelog

Cada versión debe incluir .changelog.md con:
- Número de versión
- Fecha de creación
- Descripción de cambios

**Prioridad:** Media
**Excepciones:** Versión inicial puede tener changelog genérico.

---

## 5. Reglas de Seguridad

### R-SEC-001: Permisos de Archivos

| Operación | Permiso Requerido |
|-----------|-------------------|
| Leer plantillas | read |
| Escribir presentaciones | edit |
| Ejecutar comandos | bash |
| Crear directorios | bash |

**Prioridad:** Alta
**Excepciones:** Ninguna.

---

### R-SEC-002: Datos Sensibles

| Regla | Descripción |
|-------|-------------|
| No almacenar credenciales | Los data.json no deben contener passwords |
| No exponer datos internos | El HTML no debe mostrar información de sistema |
| Logs seguros | Los logs no deben contener datos sensibles |

**Prioridad:** Alta
**Excepciones:** Ninguna.

---

## 6. Reglas de Rendimiento

### R-PER-001: Tiempos de Respuesta

| Operación | Tiempo Máximo |
|-----------|---------------|
| Cargar skill | 2 segundos |
| Generar HTML | 5 segundos |
| Guardar archivos | 2 segundos |
| Consultar historial | 1 segundo |

**Prioridad:** Media
**Excepciones:** Operaciones con archivos grandes pueden tomar más.

---

### R-PER-002: Tamaño de Archivos

| Archivo | Tamaño Máximo |
|---------|---------------|
| presentation.html | 500 KB |
| data.json | 50 KB |
| .changelog.md | 10 KB |

**Prioridad:** Baja
**Excepciones:** Plantillas complejas pueden exceder límites.

---

## 7. Reglas de Excepciones

### R-EXC-001: Plantilla No Encontrada

**Condición:** La ruta de plantilla no existe
**Acción:**
1. Mostrar error: "Plantilla no encontrada"
2. Listar plantillas disponibles
3. Pedir al usuario que seleccione

---

### R-EXC-002: Datos Incompletos

**Condición:** Faltan campos obligatorios
**Acción:**
1. Listar campos faltantes
2. Pedir completar
3. Validar nuevamente

---

### R-EXC-003: Formato Inválido

**Condición:** El formato no cumple la regla
**Acción:**
1. Mostrar campo con error
2. Mostrar formato esperado
3. Pedir corrección

---

### R-EXC-004: Error de Escritura

**Condición:** No se puede escribir el archivo
**Acción:**
1. Mostrar error: "No se pudo guardar"
2. Verificar permisos
3. Sugerir reintento

---

### R-EXC-005: Nombre de Proyecto Inválido

**Condición:** El nombre no cumple R-GEN-003
**Acción:**
1. Mostrar nombre inválido
2. Sugerir nombre válido
3. Pedir confirmación

---

### R-EXC-006: Versión Duplicada

**Condición:** Ya existe esa versión
**Acción:**
1. Incrementar versión automáticamente
2. Informar al usuario
3. Continuar con nueva versión

---

## 8. Reglas de Negocio por Plantilla

### 01-ejecutivo-comite

| Regla | Descripción |
|-------|-------------|
| RN-01-01 | El estado general debe ser un semáforo válido |
| RN-01-02 | Los avances deben ser máximo 5 bullets |
| RN-01-03 | Los riesgos deben ser máximo 5 bullets |

### 02-roadmap

| Regla | Descripción |
|-------|-------------|
| RN-02-01 | Las iniciativas deben tener nombre único |
| RN-02-02 | Los meses deben ser consecutivos |
| RN-02-03 | Los estados deben ser válidos (En curso, Completado, En riesgo, Bloqueado) |

### 03-incidente-post-mortem

| Regla | Descripción |
|-------|-------------|
| RN-03-01 | La severidad debe ser Alta, Media o Baja |
| RN-03-02 | La fecha del incidente no puede ser futura |
| RN-03-03 | El estado actual debe ser Resuelto, Mitigado o En seguimiento |

### 04-propuesta-business-case

| Regla | Descripción |
|-------|-------------|
| RN-04-01 | La solución debe tener alcance definido |
| RN-04-02 | Los beneficios deben tener indicadores |
| RN-04-03 | La decisión debe ser específica |

### 05-arquitectura

| Regla | Descripción |
|-------|-------------|
| RN-05-01 | Los componentes deben tener rol definido |
| RN-05-02 | Los flujos deben describir sistemas involucrados |
| RN-05-03 | La seguridad debe cubrir autenticación y autorización |

### 06-riesgos

| Regla | Descripción |
|-------|-------------|
| RN-06-01 | La matriz debe ser 3x3 (Probabilidad x Impacto) |
| RN-06-02 | Los riesgos críticos deben tener mitigación |
| RN-06-03 | Los riesgos deben tener responsable asignado |

### 07-equipos-squads

| Regla | Descripción |
|-------|-------------|
| RN-07-01 | Cada equipo debe tener foco actual |
| RN-07-02 | Los estados deben ser semáforos válidos |
| RN-07-03 | Los bloqueos deben tener área involucrada |

### 08-rollout-despliegue

| Regla | Descripción |
|-------|-------------|
| RN-08-01 | Las fases deben ser secuenciales |
| RN-08-02 | Cada fase debe tener criterio para avanzar |
| RN-08-03 | El plan de rollback debe ser específico |

---

## 9. Priorización de Reglas

| Prioridad | Cantidad | Impacto |
|-----------|----------|---------|
| Alta | 15 | Crítico para funcionamiento |
| Media | 8 | Importante para usabilidad |
| Baja | 3 | Mejora de experiencia |
| **Total** | **26** | |

---

## 10. Matriz de Trazabilidad

| Regla | Feature | Historia | Criterio |
|-------|---------|----------|----------|
| R-SEL-001 | F1.2 | HU-003 | CA-003-1 |
| R-SEL-002 | F1.2 | HU-003 | CA-003-2 |
| R-SEL-003 | F1.3 | HU-004 | CA-004-1 |
| R-REC-001 | F2.1 | HU-005, HU-006 | CA-005-1, CA-006-4 |
| R-REC-002 | F2.2 | HU-005 | CA-005-6 |
| R-REC-003 | F2.1 | HU-006 | CA-006-1 |
| R-REC-004 | F2.2 | HU-008 | CA-008-1 |
| R-GEN-001 | F3.1 | HU-009 | CA-009-1 |
| R-GEN-002 | F3.1 | HU-007 | CA-007-4 |
| R-GEN-003 | F3.2 | HU-010 | CA-010-2 |
| R-GEN-004 | F4.1 | HU-012 | CA-012-2 |
| R-GEN-005 | F3.2 | HU-010 | CA-010-1 |
| R-HIS-001 | F4.2 | HU-013 | CA-013-2 |
| R-HIS-002 | F4.2 | HU-013 | CA-013-1 |
| R-HIS-003 | F4.3 | HU-014 | CA-014-2 |

---

*Documento generado: Mayo 2026*
*Versión: 1.0*
