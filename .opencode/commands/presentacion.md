---
description: Crear presentaciones ejecutivas mediante agente conversacional
agent: presentation
subtask: true
---

# Generador de Presentaciones Ejecutivas

Este comando inicia el agente `presentation` para crear, editar, listar y abrir presentaciones ejecutivas profesionales.

## Uso

```
/presentacion                                         # flujo conversacional clásico
/presentacion --ayuda                                 # mostrar esta ayuda

# Modo express (salta las 4 preguntas iniciales):
/presentacion <tipo> [tema] [nombre]
/presentacion roadmap navy "migracion-cloud"
/presentacion incidente graphite
/presentacion comite

# Gestión de presentaciones generadas:
/presentacion list                                    # listar todas las presentaciones
/presentacion open <nombre> [version]                 # abrir el HTML de una presentación
/presentacion edit <nombre> [version]                 # editar una versión existente → genera v+1
/presentacion validate <nombre> [version]             # render real + medir overflow por slide
```

## Argumentos

| Argumento | Valores | Notas |
|---|---|---|
| `<tipo>` | `comite`, `roadmap`, `incidente`, `propuesta`, `arquitectura`, `riesgos`, `equipos`, `rollout` | Mapea a las 8 plantillas |
| `[tema]` | `navy` *(default)*, `graphite`, `bronze` | Opcional |
| `[nombre]` | kebab-case, 1–50 chars | Opcional (el agente sugiere uno si no se da) |
| `[version]` | número entero | Opcional para `open` y `edit` (usa la última si se omite) |

## Flujo del agente

- **Flujo clásico** (sin args): 3 fases — selección de plantilla → recopilación de datos → generación
- **Modo express**: salta las 4 preguntas de selección (tema + 3 preguntas contextuales) y va directo a recopilación de datos
- **`list`**: invoca `presentation({ action: "list" })` y muestra una tabla con nombres, versiones y última actualización
- **`open <nombre> [v]`**: invoca `presentation({ action: "open", ... })` y entrega el `file://` URL al usuario
- **`edit <nombre> [v]`**: invoca `presentation({ action: "prefill", ... })`, muestra los datos actuales, pregunta qué cambiar, y llama a `generate` con el mismo `projectName` (crea v+1)

Antes de escribir el HTML final, el agente puede invocar `action=preview` para validar que no falten placeholders y mostrar las primeras slides al usuario.
