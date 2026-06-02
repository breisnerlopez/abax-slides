---
name: presentation-generate
description: Skill para generar presentación final con datos recopilados
---

# Skill: Generación de Presentación

## Propósito
Confirmar los datos recopilados con el usuario, determinar un nombre apropiado para el proyecto, invocar la tool de generación y mostrar un resumen del resultado.

## Ubicación de Plantillas
Las plantillas están ubicadas en: `/workspace/abax-slides/templates-pack/templates/`

## Flujo

### Confirmar datos
Mostrar un resumen de todos los datos recopilados y pedir confirmación al usuario de que son correctos.

### Determinar nombre
Sugerir un nombre basado en el contenido de la presentación y pedir al usuario que confirme o proporcione uno alternativo.

### Preview (opcional, recomendado para presentaciones nuevas)
Antes de escribir a disco, llamar a la tool con `action: "preview"`:

```
presentation({
  action: "preview",
  projectName: <nombre>,
  templatePath: <ruta>,
  data: <json-string>
})
```

La respuesta incluye:
- `placeholders.total / provided / missingCount`
- `placeholders.missing` — claves sin valor (primeras 50)
- `htmlPreview` — primeras ~4000 chars del HTML generado

Mostrar al usuario el resumen y la lista de faltantes. Si hay faltantes críticos, ofrecer volver a Fase 2 para completarlos antes de generar.

### Invocar tool (generate)
Llamar a la tool `presentation` con la acción "generate" pasando:
- `projectName`: nombre determinado (kebab-case, 1–50 caracteres a–z 0–9 y `-`)
- `templatePath`: ruta absoluta de la plantilla seleccionada (debe estar dentro de templates-pack/templates/)
- `data`: JSON string con los datos recopilados, incluyendo:
  - `Tema` (con la clase CSS elegida, ej. `theme-navy`)
  - Placeholders obligatorios completados
  - Solo los placeholders con default que el usuario personalizó (el resto la tool los rellena con el default de la plantilla)

### Mostrar resumen
Mostrar la ruta donde se generó la presentación, el número de versión y el `file://` URL para abrirla. Si la tool retornó error, mostrarlo y preguntar si reintentar.

### Preguntar ajustes
Preguntar al usuario si desea:
- Hacer cambios y generar una nueva versión (puede usar `/presentacion edit <nombre>` después)
- Comparar con la versión anterior (`action: "diff"`)
- Abrir el HTML (`action: "open"`)
- Crear otra presentación distinta

## Nombre del Proyecto

El nombre debe seguir estas reglas:
- Formato kebab-case (palabras separadas por guiones)
- Máximo 30 caracteres
- Sin caracteres especiales excepto guiones
- Descriptivo del contenido

### Sugerencia Automática
El skill sugerirá un nombre basado en:
1. Extraer palabras clave de los datos (título, proyecto, tema)
2. Convertir a minúsculas
3. Reemplazar espacios y caracteres especiales por guiones
4. Eliminar guiones consecutivos y guiones al inicio/final
5. Truncar a 30 caracteres si es necesario

### Validación
- Si el usuario proporciona un nombre, validar que cumple las reglas
- Si no cumple, explicar las reglas y pedir uno nuevo
- Si el usuario deja vacío, usar el nombre sugerido

## Flujo de Implementación

1. Recibir datos recopilados (JSON)
2. Mostrar resumen de datos en formato legible
3. Preguntar: "¿Estos datos son correctos?" 
   - Si no, volver a skill de recopilación o permitir correcciones específicas
4. Sugerir nombre basado en datos
5. Preguntar: "¿Usar este nombre para el proyecto? [sugerido] o ingrese otro:"
6. Validar nombre ingresado
7. Invocar tool presentation con acción "generate"
8. Mostrar resultado:
   - Ruta de presentación generada
   - Número de versión
   - Cantidad de placeholders reemplazados
9. Preguntar: "¿Desea hacer algún ajuste o generar otra versión?"
   - Si sí, volver al paso apropiado
   - Si no, terminar

## Manejo de Errores
- Si la tool falla, mostrar error específico y preguntar si quiere reintentar
- Si hay problemas con permisos de escritura, sugerir rutas alternativas
- Si el nombre ya existe, preguntar si quiere sobrescribir o usar otro nombre

## Placeholders Esperados en Entrada
- `data`: Objeto JSON con los datos recopilados de la skill presentation-fill (incluye `Tema`)
- `templatePath`: Ruta absoluta de la plantilla seleccionada (para referencia en mensajes)

## Placeholders en Salida
Ninguna - esta skill solo coordina la generación y muestra resultados