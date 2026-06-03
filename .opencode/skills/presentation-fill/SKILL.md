---
name: presentation-fill
description: Skill para entender qué se va a presentar y rellenar la plantilla guiado por el diccionario de placeholders
---

# Skill: Recopilación de Datos (guiada por diccionario)

## Propósito
Entender el contenido que el usuario quiere presentar y rellenar los placeholders de la plantilla seleccionada **agrupando** preguntas mediante el diccionario de la plantilla. El objetivo es bajar de "una pregunta por placeholder" a "10–15 confirmaciones" para una presentación típica.

## Entradas
- `templatePath`: ruta absoluta de la plantilla (de la skill `presentation-select`)
- `tema`: clase CSS del tema (`theme-navy` | `theme-graphite` | `theme-bronze`)
- *(opcional)* `prefillData`: objeto JSON con datos previos (usado en flujo de edición); cuando viene, todos los valores se proponen como defaults editables.

## Flujo

### Paso 1 — Cargar diccionario
Invocar la tool:

```
presentation({ action: "dictionary", templatePath })
```

Devuelve un objeto con:
- `description`: para qué sirve la plantilla
- `contextQuestions`: 4–7 preguntas amplias agrupadoras
- `sections`: lista de secciones, cada una con sus placeholders detallados (`key`, `concept`, `type`, `examples`, `guidance`, `optional`)

Si la tool retorna error (no hay diccionario para esta plantilla), caer al modo legacy: preguntar placeholder por placeholder según los tipos primitivos.

### Paso 2 — Contexto inicial
Antes de preguntar nada, decir:

> "Voy a hacerte 4–6 preguntas amplias sobre tu presentación. Con eso completo gran parte de los datos; al final solo confirmamos detalles."

Hacer las `contextQuestions` **una por una**. Cada respuesta queda guardada como contexto general — NO se asigna aún a placeholders.

### Paso 3 — Inferir valores
Con el contexto recopilado, recorrer `sections` → `placeholders` y, para cada placeholder:

1. **Si `key` aparece en `covers` de alguna contextQuestion respondida**: proponer un valor derivado del contexto. Ejemplo:
   - Pregunta: "¿Qué sistema reportas?" → respuesta: "Core Bancario"
   - Placeholder `[Sistema / Aplicación]` → propuesta: `Core Bancario`
   - Placeholder `[Ámbito]` → propuesta: `Core Bancario` (o variante)
2. **Si no se puede inferir** pero hay `examples` en el diccionario: mostrar los ejemplos y pedir el valor.
3. **Si es `optional: true` (tenía `|default`)**: NO preguntar; usar el default de la plantilla salvo que el usuario pida personalizar (ver Paso 5).
4. Validar el `type` según las reglas de "Validación de Formatos" más abajo.

### Paso 4 — Confirmación por sección
Recorrer `sections` agrupando la salida así:

```
📋 Sección "Resumen ejecutivo" (4 datos)
  • Estado general: Ámbar          (inferido)
  • Mensaje 1: <falta>             (texto libre, 1-2 líneas)
  • Foco del periodo: Plataforma   (inferido)
  • Riesgos críticos: 3            (número)

¿Esto está bien? (S/n / qué cambiar)
```

El usuario puede:
- Confirmar todo (`s`, `ok`, enter)
- Pedir cambios puntuales (`Mensaje 1 = ...`)
- Pedir re-inferir (`vuelve a proponer`)

### Paso 5 — Placeholders opcionales (con default)
Después de cubrir los obligatorios, mostrar el conteo de opcionales y ofrecer:

> "Detecté N títulos personalizables (eyebrows, títulos de slide). Por defecto uso los que trae la plantilla. ¿Quieres revisar/cambiar alguno?"

- Si "no": omitir todas estas claves del JSON → la tool inyecta los defaults.
- Si "sí": listar `key` + `default` y permitir personalización selectiva.

### Paso 6 — Resumen final
Mostrar todos los valores recopilados (excluyendo defaults aceptados). Pedir confirmación final.

### Paso 7 — Salida
Retornar `{ data }` como objeto JSON con:
- `Tema`: la clase CSS elegida
- Todas las claves obligatorias completadas
- Solo las claves opcionales que el usuario personalizó

Listo para que `presentation-generate` lo envíe a `action=generate` (o haga primero `action=preview`).

## Validación de Formatos
Aplicar según el `type` del placeholder en el diccionario:

| Type | Reglas |
|---|---|
| `text` | No vacío |
| `date` | Regex `/^\d{2}\/\d{2}\/\d{4}$/` **+** `new Date(año, mes-1, día)` valida que día/mes/año coincidan (rechaza `30/02/2026`) |
| `datetime` | `[DD/MM HH:MM]`: regex + validación de día/mes + horas 0-23 + minutos 0-59 |
| `time` | `[HH:MM]`: horas 0-23 + minutos 0-59 |
| `number` | Regex `/^\d+$/` |
| `percent` | Regex `/^\d+(\.\d+)?$/` y valor entre 0 y 100 |
| `semaforo` | Uno de `Verde`, `Ámbar`, `Rojo` (case-insensitive) |
| `enum` | Debe coincidir con uno de los `examples` del diccionario (case-insensitive) |

Si el formato es inválido, explicar el error con un ejemplo del diccionario y volver a preguntar.

### Límites editoriales (`maxLength`)
Si el placeholder declara `maxLength` en el diccionario, validar que el texto del usuario no lo exceda. Si lo excede:

1. Mostrar el largo actual vs el recomendado: *"Tu título tiene 84 chars; el slide se ve mejor con ≤ 60. ¿Quieres acortarlo?"*
2. Ofrecer 2-3 alternativas más cortas (mismo significado, menos palabras).
3. Permitir aceptar el texto largo bajo confirmación explícita — `maxLength` es un *soft limit*, no un bloqueo.

Cuando el placeholder NO declara `maxLength`, aplicar estos defaults por heurística según `type` y nombre:
- Títulos de portada y `cover__title`: ≤ 60 chars
- Subtítulos y eyebrows: ≤ 80 chars
- Mensajes ejecutivos (`exec-message`): ≤ 280 chars
- KPI value (`kpi__value`): ≤ 12 chars
- Celdas de tabla cortas (`is-num`, `is-meta`): ≤ 30 chars
- Otros `text`: sin límite duro

### Normalización de tipos (post-recopilación)
Antes de enviar el JSON a la tool, asegurar que cada valor sea **string** (la tool aplica `normalizeValue` igual, pero hacerlo aquí ayuda a detectar errores en la conversación):
- Listas/arrays: unirlas con `, ` o reformularlas como texto
- Objetos: nunca enviarlos; pedir al usuario que reformule

## Modo edición (con `prefillData`)
Cuando `prefillData` viene del flujo `/presentacion edit`:

1. Saltar paso 2 (contexto): ya se tiene la información en `prefillData`.
2. Para cada sección, mostrar valor actual como default y preguntar: *"¿Cambiar algo de esta sección? (enter = no, o `clave = nuevo valor`)"*.
3. Skipear secciones donde el usuario no quiere cambios.
4. Retornar el JSON modificado.

## Manejo de Errores
- Si el usuario quiere abandonar, terminar graciosamente y no llamar a `generate`.
- Si una validación falla 3 veces seguidas para el mismo placeholder, ofrecer dejarlo en blanco (queda visible como `[Placeholder]` en el HTML, recordatorio para edición manual).
- Si el diccionario no existe para la plantilla, avisar al usuario y caer al modo legacy.

## Salida
```json
{
  "Tema": "theme-navy",
  "Sistema / Aplicación": "Core Bancario",
  "Periodo evaluado": "Q2 2026 · abr–jun",
  "Estado general": "Ámbar",
  "...": "..."
}
```
