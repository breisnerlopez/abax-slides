# Anti-Mock Review

## SlideDeck Agent - Fase 4: Construcción

## 0 Mocks Silenciosos

---

## 1. Política de Anti-Mock

### 1.1 Definición

Un **mock silencioso** es una simulación que oculta un problema real en el sistema. A diferencia de los mocks legítimos (que aíslan dependencias externas), los mocks silenciosos:

- Retornan datos falsos que enmascaran errores
- No validan que el comportamiento real sea correcto
- Permiten que pruebas pasen cuando no deberían
- Ocultan bugs que aparecerán en producción

### 1.2 Regla Fundamental

```
┌─────────────────────────────────────────────────────────────────┐
│                    REGLA ANTI-MOCK                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  SI un mock permite que una prueba pase cuando el sistema real   │
│  fallaría, ENTONCES el mock debe ser eliminado.                  │
│                                                                  │
│  SI un mock es necesario para aislar una dependencia externa,    │
│  ENTONCES debe validarse contra el comportamiento real.          │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 2. Categorías de Mocks

### 2.1 Mocks Prohibidos (Silenciosos)

| Tipo | Ejemplo | Por qué está prohibido |
|------|---------|----------------------|
| Mock de FileSystem | `jest.mock('fs')` sin validación | Oculta errores de escritura |
| Mock de Tool | `jest.mock('./presentation')` | No prueba la lógica real |
| Mock de datos | Datos hardcoded en test | No prueba parsing real |
| Mock de HTML | HTML pre-fabricado | No prueba generación real |

### 2.2 Mocks Permitidos (Legítimos)

| Tipo | Ejemplo | Por qué está permitido |
|------|---------|----------------------|
| Mock de tiempo | `jest.useFakeTimers()` | Controla tiempo en tests |
| Mock de consola | `jest.spyOn(console, 'log')` | Verifica logging |
| Mock de fetch | `jest.mock('node-fetch')` | Aísla red externa |
| Mock de Date | `Date.now = jest.fn()` | Controla fechas |

---

## 3. Revisión Anti-Mock

### 3.1 Checklist de Revisión

Para cada prueba, verificar:

- [ ] **No mockea FileSystem sin validación**
  - ❌ `jest.mock('fs')`
  - ✅ Usar `fs` real en directorio temporal

- [ ] **No mockea Tool presentation**
  - ❌ `jest.mock('./tools/presentation')`
  - ✅ Invocar tool real

- [ ] **No usa datos hardcoded**
  - ❌ `const data = { title: "Test" }`
  - ✅ `const data = parsePlaceholders(template)`

- [ ] **No mockea generación de HTML**
  - ❌ `jest.mock('./generateHTML')`
  - ✅ Ejecutar generación real

- [ ] **Valida contra comportamiento real**
  - ❌ `expect(mockFn).toHaveBeenCalled()`
  - ✅ `expect(fs.existsSync(path)).toBe(true)`

### 3.2 Matriz de Decisión

```
┌─────────────────────────────────────────────────────────────────┐
│                ¿DEBO USAR UN MOCK?                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ¿Es una dependencia externa (red, API, DB)?                    │
│  ├─ SÍ → Mock permitido, pero validar contra real              │
│  └─ NO ↓                                                        │
│                                                                  │
│  ¿Es una operación de tiempo?                                   │
│  ├─ SÍ → Mock permitido (fake timers)                          │
│  └─ NO ↓                                                        │
│                                                                  │
│  ¿Es una operación del sistema (FS, tool, skill)?               │
│  ├─ SÍ → NO MOCK - usar real en entorno temporal               │
│  └─ NO ↓                                                        │
│                                                                  │
│  ¿Es logging o consola?                                        │
│  ├─ SÍ → Mock permitido (spy)                                  │
│  └─ NO → NO MOCK                                               │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 4. Implementación Anti-Mock

### 4.1 FileSystem Real

**❌ Incorrecto (Mock Silencioso):**
```typescript
jest.mock('fs')

test('genera archivo', () => {
  const fs = require('fs')
  fs.writeFileSync = jest.fn()
  
  generateHTML('test', {})
  
  expect(fs.writeFileSync).toHaveBeenCalled()
})
```

**Problema:** No valida que el archivo realmente se escriba, que el contenido sea correcto, o que los permisos funcionen.

**✅ Correcto (Real en Temporal):**
```typescript
import fs from 'fs'
import path from 'path'
import os from 'os'

let tempDir: string

beforeEach(() => {
  tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'test-'))
})

afterEach(() => {
  fs.rmSync(tempDir, { recursive: true })
})

test('genera archivo correctamente', () => {
  const outputPath = path.join(tempDir, 'test.html')
  
  generateHTML('test', {}, tempDir)
  
  // Validar que el archivo existe
  expect(fs.existsSync(outputPath)).toBe(true)
  
  // Validar contenido
  const content = fs.readFileSync(outputPath, 'utf-8')
  expect(content).toContain('<!doctype html>')
  expect(content).not.toContain('[Título]')
})
```

### 4.2 Tool Real

**❌ Incorrecto (Mock Silencioso):**
```typescript
jest.mock('./tools/presentation')

test('genera presentación', async () => {
  const presentation = require('./tools/presentation')
  presentation.execute = jest.fn().mockResolvedValue('generada')
  
  const result = await presentation.execute({ action: 'generate' })
  
  expect(result).toBe('generada')
})
```

**Problema:** No prueba la lógica real del tool, solo que el mock retorna lo esperado.

**✅ Correcto (Tool Real):**
```typescript
import presentation from './tools/presentation'

test('genera presentación correctamente', async () => {
  const result = await presentation.execute({
    action: 'generate',
    projectName: 'test',
    templatePath: 'templates/01-ejecutivo-comite/index.html',
    data: JSON.stringify({
      title: 'Test',
      placeholders: { 'Título de la presentación': 'Test' }
    })
  }, { worktree: tempDir })
  
  // Validar resultado
  expect(result).toContain('generada')
  
  // Validar que los archivos se crearon
  expect(fs.existsSync(path.join(tempDir, 'presentations/test-v1/presentation.html'))).toBe(true)
})
```

### 4.3 Parsing Real

**❌ Incorrecto (Datos Hardcoded):**
```typescript
test('parsea placeholders', () => {
  const data = { 'Título': 'Test' }
  
  const result = replacePlaceholders('[Título]', data)
  
  expect(result).toBe('Test')
})
```

**Problema:** No prueba que el parsing realmente funcione con plantillas reales.

**✅ Correcto (Parsing Real):**
```typescript
test('parsea placeholders de plantilla real', () => {
  const template = fs.readFileSync('templates/01-ejecutivo-comite/index.html', 'utf-8')
  
  const placeholders = parsePlaceholders(template)
  
  // Validar que se encontraron placeholders
  expect(placeholders.length).toBeGreaterThan(0)
  expect(placeholders).toContain('Título de la presentación')
  
  // Validar reemplazo real
  const data = { 'Título de la presentación': 'Test' }
  const result = replacePlaceholders(template, data)
  
  expect(result).toContain('Test')
  expect(result).not.toContain('[Título de la presentación]')
})
```

---

## 5. Tests Anti-Mock Específicos

### 5.1 Test: Sin Mocks en Generación

```typescript
describe('Anti-Mock: Generación', () => {
  test('genera HTML real sin mocks', async () => {
    // Setup: usar directorio temporal real
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'test-'))
    
    try {
      // Ejecutar: tool real
      const result = await presentation.execute({
        action: 'generate',
        projectName: 'anti-mock-test',
        templatePath: 'templates/01-ejecutivo-comite/index.html',
        data: JSON.stringify({
          title: 'Anti-Mock Test',
          placeholders: { 'Título de la presentación': 'Anti-Mock Test' }
        })
      }, { worktree: tempDir })
      
      // Validar: resultado real
      expect(result).toContain('generada')
      
      // Validar: archivos reales creados
      const htmlPath = path.join(tempDir, 'presentations/anti-mock-test-v1/presentation.html')
      expect(fs.existsSync(htmlPath)).toBe(true)
      
      // Validar: contenido real
      const html = fs.readFileSync(htmlPath, 'utf-8')
      expect(html).toContain('Anti-Mock Test')
      expect(html).not.toContain('[Título de la presentación]')
      
      // Validar: data.json real
      const dataPath = path.join(tempDir, 'presentations/anti-mock-test-v1/data.json')
      const data = JSON.parse(fs.readFileSync(dataPath, 'utf-8'))
      expect(data.version).toBe(1)
      expect(data.project).toBe('anti-mock-test')
      
      // Validar: historial real
      const historyPath = path.join(tempDir, 'presentations/.history/index.json')
      const history = JSON.parse(fs.readFileSync(historyPath, 'utf-8'))
      expect(history.projects['anti-mock-test']).toBeDefined()
      
    } finally {
      // Cleanup
      fs.rmSync(tempDir, { recursive: true })
    }
  })
})
```

### 5.2 Test: Sin Mocks en Versionado

```typescript
describe('Anti-Mock: Versionado', () => {
  test('crea versiones reales sin mocks', async () => {
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'test-'))
    
    try {
      // Crear v1
      await presentation.execute({
        action: 'generate',
        projectName: 'version-test',
        templatePath: 'templates/01-ejecutivo-comite/index.html',
        data: JSON.stringify({ title: 'v1', placeholders: {} })
      }, { worktree: tempDir })
      
      // Crear v2
      await presentation.execute({
        action: 'generate',
        projectName: 'version-test',
        templatePath: 'templates/01-ejecutivo-comite/index.html',
        data: JSON.stringify({ title: 'v2', placeholders: {} })
      }, { worktree: tempDir })
      
      // Validar: v1 existe y no cambió
      const v1Path = path.join(tempDir, 'presentations/version-test-v1/presentation.html')
      expect(fs.existsSync(v1Path)).toBe(true)
      const v1Content = fs.readFileSync(v1Path, 'utf-8')
      expect(v1Content).toContain('v1')
      
      // Validar: v2 existe
      const v2Path = path.join(tempDir, 'presentations/version-test-v2/presentation.html')
      expect(fs.existsSync(v2Path)).toBe(true)
      const v2Content = fs.readFileSync(v2Path, 'utf-8')
      expect(v2Content).toContain('v2')
      
      // Validar: historial tiene 2 versiones
      const historyPath = path.join(tempDir, 'presentations/.history/index.json')
      const history = JSON.parse(fs.readFileSync(historyPath, 'utf-8'))
      expect(history.projects['version-test'].versions.length).toBe(2)
      
    } finally {
      fs.rmSync(tempDir, { recursive: true })
    }
  })
})
```

### 5.3 Test: Sin Mocks en Parsing

```typescript
describe('Anti-Mock: Parsing', () => {
  test('parsea plantilla real sin mocks', () => {
    // Leer plantilla real
    const template = fs.readFileSync('templates/01-ejecutivo-comite/index.html', 'utf-8')
    
    // Parsear placeholders reales
    const placeholders = parsePlaceholders(template)
    
    // Validar: encontró placeholders
    expect(placeholders.length).toBeGreaterThan(0)
    
    // Validar: cada placeholder existe en la plantilla
    placeholders.forEach(ph => {
      expect(template).toContain(`[${ph}]`)
    })
    
    // Validar: reemplazo real
    const data: Record<string, string> = {}
    placeholders.forEach(ph => {
      data[ph] = `Test ${ph}`
    })
    
    const result = replacePlaceholders(template, data)
    
    // Validar: no quedan placeholders
    expect(result).not.toMatch(/\[[^\]]+\]/)
    
    // Validar: datos insertados
    placeholders.forEach(ph => {
      expect(result).toContain(`Test ${ph}`)
    })
  })
})
```

---

## 6. Herramientas de Detección

### 6.1 ESLint Rule: No Mocks

```json
{
  "rules": {
    "no-restricted-imports": ["error", {
      "paths": [{
        "name": "jest-mock",
        "message": "Use real implementations in temp directories instead of mocks"
      }]
    }],
    "no-restricted-syntax": ["error", {
      "selector": "CallExpression[callee.object.name='jest'][callee.property.name='mock']",
      "message": "Use real implementations instead of jest.mock()"
    }]
  }
}
```

### 6.2 Script de Validación

```bash
#!/bin/bash
# validate-no-mocks.sh

echo "Buscando mocks prohibidos..."

# Buscar jest.mock
MOCKS=$(grep -r "jest.mock" --include="*.test.ts" --include="*.spec.ts" .)

if [ -n "$MOCKS" ]; then
  echo "ERROR: Se encontraron mocks prohibidos:"
  echo "$MOCKS"
  exit 1
fi

echo "No se encontraron mocks prohibidos."
exit 0
```

---

## 7. Excepciones Legítimas

### 7.1 Mocks Permitidos con Justificación

| Mock | Justificación | Validación Requerida |
|------|---------------|---------------------|
| `jest.useFakeTimers()` | Controlar tiempo en tests | Restaurar con `jest.useRealTimers()` |
| `jest.spyOn(console, 'log')` | Verificar logging | Restaurar con `mockRestore()` |
| `jest.mock('node-fetch')` | Aísla red externa | Validar contra respuesta real en test separado |

### 7.2 Ejemplo de Mock Legítimo

```typescript
// Mock legítimo: aislar red externa
jest.mock('node-fetch')

test('fetch de API externa', async () => {
  const fetch = require('node-fetch')
  fetch.mockResolvedValue({
    ok: true,
    json: () => Promise.resolve({ data: 'test' })
  })
  
  const result = await fetchExternalData()
  
  expect(result).toEqual({ data: 'test' })
  
  // Validación contra real en test separado
  // (ver test de integración con API real)
})
```

---

## 8. Reporte de Revisión Anti-Mock

### 8.1 Estado de Revisión

| Categoría | Archivos | Mocks Encontrados | Corregidos |
|-----------|----------|-------------------|------------|
| Unitarias | 0 | 0 | 0 |
| Integración | 0 | 0 | 0 |
| E2E | 0 | 0 | 0 |
| **Total** | **0** | **0** | **0** |

### 8.2 Mocks Prohibidos Detectados

| Archivo | Línea | Mock | Estado |
|---------|-------|------|--------|
| - | - | - | - |

### 8.3 Mocks Legítimos Aprobados

| Archivo | Mock | Justificación |
|---------|------|---------------|
| - | - | - |

---

## 9. Plantilla de Revisión

```markdown
## Revisión Anti-Mock: [Archivo]

### Mocks Encontrados
- [ ] Ninguno
- [ ] Lista de mocks

### Evaluación
| Mock | Tipo | ¿Silencioso? | Acción |
|------|------|--------------|--------|
| ... | ... | Sí/No | ... |

### Resultado
- [ ] Aprobado (0 mocks silenciosos)
- [ ] Rechazado (mocks silenciosos encontrados)

### Comentarios
[Comentarios adicionales]
```

---

## 10. Métricas de Calidad

| Métrica | Meta | Actual |
|---------|------|--------|
| Mocks silenciosos | 0 | 0 |
| Cobertura sin mocks | > 80% | 0% |
| Tests con real FS | 100% | 0% |
| Tests con real Tool | 100% | 0% |

---

*Documento generado: Mayo 2026*
*Versión: 1.0*
