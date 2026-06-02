# Guía de Pruebas de Validación de Calidad

## Propósito

Estas pruebas garantizan que las presentaciones generadas cumplan con los estándares de calidad establecidos en el reporte QA (Documento 16).

---

## Problemas que Detectan

### 1. Placeholders Sin Reemplazar
- **Qué**: Verifica que TODOS los `[placeholders]` se reemplacen
- **Por qué**: El 83% de placeholders quedaban sin reemplazar
- **Umbral**: 0% placeholders restantes

### 2. CSS No Incluido
- **Qué**: Verifica que los estilos estén incluidos (inline o archivo)
- **Por qué**: Las presentaciones se veían sin estilos
- **Umbral**: CSS inline O styles.css existente

### 3. Dependencias Faltantes
- **Qué**: Verifica que deck.js esté incluido
- **Por qué**: La navegación de slides no funcionaba
- **Umbral**: Referencia a deck.js válida

### 4. Estructura HTML
- **Qué**: Verifica HTML válido con doctype, html, head, body
- **Por qué**: Algunos HTML estaban malformados
- **Umbral**: Estructura completa

---

## Cómo Ejecutar

### Ejecutar solo pruebas de calidad
```bash
npm run test:quality
```

### Ejecutar todas las pruebas
```bash
npm test
```

### Ejecutar con cobertura
```bash
npm run test:coverage
```

---

## Interpretar Resultados

### Test Exitoso
```
✅ Validación de calidad: PASÓ
```

### Test Fallido
```
❌ Validación de calidad: FALLÓ

Los cambios en presentation.ts generan presentaciones con problemas.
Revisa el reporte en: presentations/validation-report.md
```

---

## Reporte de Validación

Las pruebas generan un reporte automático en:
```
presentations/validation-report.md
```

El reporte incluye:
- Estado de cada presentación (VÁLIDO/REQUIERE CORRECCIÓN)
- Estadísticas de placeholders
- Errores encontrados
- Advertencias
- Resumen general

---

## Integración con Git

### Pre-commit Hook

Se instaló un hook de pre-commit que ejecuta automáticamente las pruebas de validación antes de cada commit.

**Ubicación**: `.git/hooks/pre-commit`

**Comportamiento**:
- Si las pruebas pasan → commit permitido
- Si las pruebas fallan → commit rechazado con mensaje de error

### Desactivar Hook (temporalmente)
```bash
git commit --no-verify -m "mensaje"
```

---

## Corregir Errores

### Error: Placeholders sin reemplazar
1. Revisar `presentation.ts` función `generateHTML()`
2. Asegurar que reemplace TODOS los placeholders, no solo los proporcionados
3. Usar valores por defecto para placeholders sin datos

### Error: CSS no incluido
1. Revisar `presentation.ts` función `generateHTML()`
2. Incluir CSS inline en el HTML generado
3. O copiar styles.css y shared/ al directorio de presentación

### Error: deck.js no incluido
1. Revisar `presentation.ts` función `generateHTML()`
2. Incluir deck.js inline o copiarlo al directorio

---

## Archivos Relacionados

| Archivo | Propósito |
|---------|-----------|
| `tests/quality/validation.test.ts` | Pruebas de validación |
| `presentations/validation-report.md` | Reporte generado |
| `.git/hooks/pre-commit` | Hook de Git |
| `docs/planning/16-reporte-problemas-qa.md` | Reporte de problemas |
| `docs/planning/README.md` | Índice de documentación |

---

## Agregar Nuevas Validaciones

Para agregar una nueva validación:

1. Abrir `tests/quality/validation.test.ts`
2. Agregar función de validación
3. Agregar test en el describe apropiado
4. Ejecutar `npm run test:quality` para verificar

### Ejemplo
```typescript
test('Mi nueva validación', () => {
  // 1. Preparar datos
  const presentationDir = path.join(PRESENTATIONS_DIR, 'mi-presentacion');
  
  // 2. Ejecutar validación
  const html = fs.readFileSync(path.join(presentationDir, 'presentation.html'), 'utf8');
  
  // 3. Verificar resultado
  expect(html).toContain('mi-validacion');
});
```

---

*Última actualización: Mayo 2026*
