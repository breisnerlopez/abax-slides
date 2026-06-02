# Reporte de Problemas - Templates y Presentaciones Generadas

## Fecha: 24 Mayo 2026
## Estado: ✅ RESUELTO (ver cierre al final)

> **Nota de cierre**: todos los problemas críticos descritos en este reporte
> fueron corregidos en `presentation.ts` / `presentation-helpers.ts` (CSS inline,
> deck.js inline, reemplazo del 100% de placeholders, filtrado de atributos HTML).
> El detalle de la validación final está en
> **[docs/qa/test-results.md](../qa/test-results.md)**:
> 494/494 placeholders reemplazados en las 7 presentaciones de prueba.
>
> Este documento se conserva como histórico de la fase 5 QA y para trazar el
> origen de cada corrección hecha sobre la tool.

---

## Problema 1: Rutas CSS Rotas

### Descripción
Los archivos HTML generados referencian `styles.css` con rutas relativas que se rompen al copiar el HTML a otro directorio.

### Estructura Original
```
templates-pack/
├── templates/
│   └── 01-ejecutivo-comite/
│       ├── index.html      ← href="styles.css"
│       └── styles.css      ← @import url("../../shared/slide-deck.css")
└── shared/
    ├── slide-deck.css
    └── components.css
```

### Estructura Generada (ROTA)
```
presentations/
└── comite-ejecutivo-q2-v4/
    └── presentation.html    ← href="styles.css" (NO EXISTE)
```

### Solución Requerida
Opción A: Copiar `styles.css` y directorio `shared/` junto con el HTML
Opción B: Convertir CSS a inline en el HTML generado
Opción C: Usar rutas absolutas o CDN para los estilos

---

## Problema 2: Placeholders Sin Reemplazar

### Estadísticas
- **Placeholders en plantilla original**: 76
- **Placeholders reemplazados**: 13 (17%)
- **Placeholders sin reemplazar**: 63 (83%)

### Placeholders No Reemplazados (ejemplo plantilla 01)
```
[Acción requerida]
[Avance logrado en el periodo, descrito en una o dos líneas.]
[Bloqueo 1]
[Bloqueo 2]
[Comentario breve sobre el estado del frente]
[Criterio]
[Decisión 1]
[Decisión 2]
[Equipo / responsable]
[Foco 1]
[Foco 2]
[Frente 1 · Plataforma]
[Iniciativa 1]
[Responsable]
... (63 total)
```

### Causa
La función `fillData()` solo reemplaza placeholders que están en el diccionario de datos proporcionado. Los placeholders restantes se dejan sin reemplazar.

### Solución Requerida
Opción A: Usar valores por defecto para TODOS los placeholders
Opción B: Marcar placeholders sin datos con estilo visual (ej: fondo amarillo)
Opción C: Generar formulario interactivo para completar todos los datos

---

## Problema 3: Dependencias No Incluidas

### Archivos Faltantes
Los HTML generados necesitan pero no incluyen:
- `styles.css` (estilos específicos de la plantilla)
- `../../shared/slide-deck.css` (estilos base)
- `../../shared/components.css` (componentes)
- `../../shared/deck.js` (navegación de slides)
- `../../shared/tokens.css` (variables de diseño)

### Impacto
- Presentaciones sin estilos (HTML plano)
- Navegación de slides no funcional
- Sin responsividad
- Sin tipografía corporativa

---

## Problema 4: Archivos de Assets No Copiados

### Estructura de Plantilla Original
```
01-ejecutivo-comite/
├── index.html
├── styles.css
└── assets/
    └── README.md
```

### Archivos Generados
```
comite-ejecutivo-q2-v4/
├── presentation.html
├── data.json
└── .changelog.md
```

**Faltantes**: styles.css, assets/

---

## Resumen de Correcciones Necesarias

### Prioridad ALTA
1. ✅ Incluir `styles.css` en la generación
2. ✅ Copiar directorio `shared/` o incluir CSS inline
3. ✅ Reemplazar TODOS los placeholders (no solo los proporcionados)

### Prioridad MEDIA
4. ✅ Incluir `deck.js` para navegación
5. ✅ Copiar assets de la plantilla
6. ✅ Validar que el HTML generado se vea correctamente en navegador

### Prioridad BAJA
7. ⬜ Generar PDF desde el HTML
8. ⬜ Soporte para temas personalizados
9. ⬜ Exportación a PowerPoint

---

## Código Afectado

### Archivo: `.opencode/tools/presentation.ts`

#### Línea 87-106: Función `generateHTML()`
```typescript
// PROBLEMA: Solo reemplaza placeholders que están en data
for (const [key, value] of Object.entries(data)) {
  const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const placeholderRegex = new RegExp(`\\[${escapedKey}\\]`, 'g');
  template = template.replace(placeholderRegex, String(value));
}
```

#### Línea 207-208: Guardar archivos
```typescript
// PROBLEMA: Solo guarda HTML, no copia CSS ni assets
fs.writeFileSync(htmlPath, html, "utf8");
fs.writeFileSync(dataPath, params.data, "utf8");
```

---

## Pruebas Afectadas

### Archivo: `tests/e2e/generate-all-presentations.test.ts`

Las pruebas validan que:
- ✅ El HTML se genera
- ✅ Los archivos existen
- ❌ NO validan que los estilos se apliquen
- ❌ NO validan que TODOS los placeholders se reemplacen
- ❌ NO validan que la navegación funcione

---

## Recomendaciones de Implementación

### 1. Función `generateHTML()` corregida
```typescript
function generateHTML(templatePath: string, data: PresentationData): string {
  let template = fs.readFileSync(templatePath, "utf8");
  
  // Reemplazar TODOS los placeholders
  const allPlaceholders = template.match(/\[([^\]]+)\]/g) || [];
  for (const placeholder of allPlaceholders) {
    const key = placeholder.slice(1, -1); // Remover [ ]
    const value = data[key] || `[${key}]`; // Usar valor o placeholder original
    template = template.replace(new RegExp(escapeRegex(placeholder), 'g'), String(value));
  }
  
  // Incluir CSS inline
  const cssPath = path.join(path.dirname(templatePath), 'styles.css');
  const sharedDir = path.join(path.dirname(templatePath), '../../shared');
  
  let css = fs.readFileSync(cssPath, 'utf8');
  css += fs.readFileSync(path.join(sharedDir, 'slide-deck.css'), 'utf8');
  css += fs.readFileSync(path.join(sharedDir, 'components.css'), 'utf8');
  
  // Reemplazar <link> con <style> inline
  template = template.replace(
    /<link rel="stylesheet" href="styles.css" \/>/,
    `<style>${css}</style>`
  );
  
  return template;
}
```

### 2. Función `createProjectDir()` corregida
```typescript
function createProjectDir(projectName: string, version: number): string {
  const projectDir = path.join(PRESENTATIONS_DIR, `${projectName}-v${version}`);
  if (!fs.existsSync(projectDir)) {
    fs.mkdirSync(projectDir, { recursive: true });
  }
  
  // Copiar assets
  const templateAssetsDir = path.join(TEMPLATES_DIR, selectedTemplate, 'assets');
  if (fs.existsSync(templateAssetsDir)) {
    fs.cpSync(templateAssetsDir, path.join(projectDir, 'assets'), { recursive: true });
  }
  
  return projectDir;
}
```

---

## Estado Actual

| Problema | Estado | Impacto |
|----------|--------|---------|
| CSS no incluido | ❌ CRÍTICO | Presentaciones sin estilo |
| Placeholders sin reemplazar | ❌ ALTO | 83% de datos faltantes |
| Assets no copiados | ⚠️ MEDIO | Imágenes/iconos faltantes |
| deck.js no incluido | ⚠️ MEDIO | Navegación no funcional |

---

## Próximos Pasos

1. ✅ **Revisar este reporte** con el equipo
2. ✅ **Priorizar correcciones** según impacto
3. ✅ **Implementar soluciones** en presentation.ts (ver `presentation-helpers.ts`)
4. ✅ **Actualizar pruebas** para validar estilos y placeholders (`tests/quality/validation.test.ts`)
5. ✅ **Regenerar presentaciones** con código corregido

---

## Prevención de Recurrencia

### Pruebas de Validación Implementadas

Se creó `tests/quality/validation.test.ts` que ejecuta automáticamente:

| Validación | Qué Detecta | Umbral |
|------------|-------------|--------|
| Placeholders | Cualquier `[placeholder]` sin reemplazar | 0% restante |
| CSS | Sin inline y sin styles.css | CSS presente |
| deck.js | Navegación no incluida | Referencia válida |
| HTML | Estructura incompleta | HTML válido |

### Ejecución

```bash
# Ejecutar solo validación de calidad
npm run test:quality

# Ejecutar todas las pruebas
npm test
```

### Pre-commit Hook

Se instaló `.git/hooks/pre-commit` que ejecuta automáticamente las pruebas de validación antes de cada commit.

**Si el commit falla**:
1. Revisar `presentations/validation-report.md`
2. Corregir los problemas en `presentation.ts`
3. Volver a intentar el commit

### Documentación Relacionada

- `docs/qa-validation-guide.md` - Guía completa de pruebas de calidad
- `docs/planning/README.md` - Índice actualizado con Fase 5 QA

---

*Reporte generado automáticamente por QA*
*Última actualización: Mayo 2026*
