---
name: presentation-fill
description: Skill para recopilar datos estructurados según plantilla seleccionada
---

# Skill: Recopilación de Datos

## Propósito
Recopilar información estructurada del usuario para rellenar los placeholders de una plantilla seleccionada, organizando las preguntas por secciones y validando los formatos de datos.

## Ubicación de Plantillas
Las plantillas están ubicadas en: `/workspace/abax-slides/templates-pack/templates/`

Cada plantilla sigue la estructura:
- `01-ejecutivo-comite/index.html`
- `02-roadmap/index.html`
- `03-incidente-post-mortem/index.html`
- `04-propuesta-business-case/index.html`
- `05-arquitectura/index.html`
- `06-riesgos/index.html`
- `07-equipos-squads/index.html`
- `08-rollout-despliegue/index.html`

## Flujo

### Leer plantilla
Leer el archivo HTML de la plantilla seleccionada para identificar placeholders.

### Identificar placeholders
Extraer todos los placeholders usando la sintaxis [contenido] y clasificarlos por tipo.

### Agrupar por secciones
Organizar los placeholders en secciones lógicas basadas en su posición en la plantilla o patrones reconocibles.

### Preguntar por sección
Para cada sección, mostrar su descripción y preguntar por cada placeholder de esa sección.

### Validar completitud
Verificar que todos los placeholders obligatorios tengan valores y que los formatos sean correctos.

## Tipos de Placeholders

Los placeholders siguen estos patrones según la documentación del templates-pack:

| Pattern | Tipo | Ejemplo | Descripción |
|---------|------|---------|-------------|
| [Texto entre corchetes] | Texto libre obligatorio | [Nombre del Proyecto] | Cualquier texto — se PREGUNTA |
| [Clave \| valor por defecto] | Texto opcional con default | [Título Slide 2 \| Resumen ejecutivo] | Si el usuario no personaliza, se inyecta el default — NO se pregunta uno a uno |
| [DD/MM/AAAA] | Fecha | [01/01/2026] | Formato de fecha europeo |
| [##] | Número entero | [25] | Número sin decimales |
| [##.#] % | Porcentaje | [85.5] % | Número con un decimal seguido de % |
| [Verde / Ámbar / Rojo] | Semáforo | Verde | Valor debe ser uno de los opciones separados por / |

### Detección de defaults
Un placeholder con un `|` dentro del corchete tiene la forma `[clave | valor por defecto]`:
- La **clave** (parte antes del `|`) es lo que va al JSON de salida.
- El **default** se aplicará automáticamente si la clave no aparece en el JSON (o tiene valor vacío).
- La tool de generación inyecta el default sin necesidad de incluir la clave en el JSON.

## Agrupación por Secciones

Los placeholders se agrupan naturalmente por:
- Proximidad en el HTML (placeholders cercanos pertenecen a la misma sección)
- Títulos o encabezados cercanos
- Comentarios HTML que indiquen secciones
- Patrones de nomenclatura similares

## Validación

### Validación de Obligatorios
Todos los placeholders se consideran obligatorios a menos que la plantilla indique lo contrario (mediante comentarios o convenciones).

### Validación de Formatos
- Texto: Cualquier valor no vacío
- Fecha: Debe coincidir con regex /^\d{2}\/\d{2}\/\d{4}$/ y ser una fecha válida
- Número entero: Debe coincidir con regex /^\d+$/
- Porcentaje: Debe coincidir con regex /^\d+\.\d+$/ y estar entre 0 y 100
- Semáforo: Debe coincidir exactamente con una de las opciones (case-insensitive)

### Validación de Completitud
Después de recopilar todos los datos, verificar que no queden placeholders sin llenar.

## Flujo de Implementación

1. Recibir ruta de plantilla seleccionada y el `tema` ya elegido en la skill anterior
2. Leer contenido HTML de la plantilla
3. Extraer todos los placeholders con sus posiciones, separándolos en dos grupos:
   - **Obligatorios**: `[clave]` sin `|` — se PREGUNTA siempre
   - **Opcionales con default**: `[clave | default]` — NO se pregunta uno a uno
4. Para los opcionales con default:
   - Contar cuántos son y anunciar: *"Detecté N títulos personalizables; por defecto usaré los textos sugeridos por la plantilla. ¿Quieres personalizar alguno?"*
   - Si el usuario dice **no** (o nada): no incluir esas claves en el JSON, la tool inyectará los defaults.
   - Si el usuario dice **sí**: listar las claves con sus defaults y permitir personalización selectiva (`Título Slide 3 = "Estado por frente Q2"`).
5. Para los obligatorios, agrupar por secciones (heurística de proximidad / estructura)
6. Para cada sección de obligatorios:
   - Mostrar título/sección (si se puede identificar)
   - Para cada placeholder en la sección:
     - Mostrar el placeholder y su tipo
     - Preguntar al usuario por el valor
     - Validar el formato según el tipo
     - Repetir pregunta si el formato es inválido
7. Incluir `Tema` en el JSON de salida con el valor recibido (`theme-navy` / `theme-graphite` / `theme-bronze`)
8. Mostrar resumen de todos los valores recopilados (omitir defaults aceptados)
9. Pedir confirmación de que los datos son correctos
10. Retornar objeto JSON con los datos recopilados (clave = placeholder sin brackets ni default, valor = dato proporcionado)

## Manejo de Errores
- Si el usuario proporciona formato inválido, explicar el formato esperado y volver a preguntar
- Si el usuario quiere saltar un placeholder no obligatorio, permitirlo solo si la plantilla lo indica explícitamente
- Si el usuario se niega a continuar, retornar error controlado

## Placeholders Esperados en Entrada
- `templatePath`: Ruta absoluta al archivo HTML de la plantilla seleccionada
- `tema`: Clase CSS del tema visual elegido en la skill anterior (`theme-navy` | `theme-graphite` | `theme-bronze`)

## Placeholders en Salida
JSON con formato:
```json
{
  "Tema": "theme-navy",
  "NOMBRE_PLACEHOLDER_OBLIGATORIO": "valor_proporcionado",
  "Título Slide N": "valor_personalizado_opcional"
}
```
Las claves con default que el usuario NO personalizó **se omiten** — la tool inyecta el default desde la plantilla.