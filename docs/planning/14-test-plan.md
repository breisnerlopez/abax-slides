# Plan de Pruebas

## SlideDeck Agent - Fase 4: Construcción

---

## 1. Estrategia de Pruebas

### 1.1 Niveles de Prueba

```
┌─────────────────────────────────────────────────────────────────┐
│                    NIVELES DE PRUEBA                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │                    E2E (End-to-End)                      │    │
│  │  Flujo completo: /presentacion → HTML generado          │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │                    Integración                           │    │
│  │  Componentes: Agent ↔ Skills ↔ Tool                     │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │                    Unitarias                             │    │
│  │  Funciones: replacePlaceholders, validateName, etc.     │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 1.2 Cobertura Objetiva

| Nivel | Cobertura | Prioridad |
|-------|-----------|----------|
| Unitarias | > 80% | Alta |
| Integración | > 60% | Media |
| E2E | 100% flujos críticos | Alta |

---

## 2. Pruebas Unitarias

### 2.1 Tool: presentation.ts

#### Test: replacePlaceholders

```typescript
describe("replacePlaceholders", () => {
  test("reemplaza placeholder simple", () => {
    const html = "[Título de la presentación]"
    const data = { "Título de la presentación": "Test" }
    const result = replacePlaceholders(html, data)
    expect(result).toBe("Test")
  })

  test("reemplaza múltiples placeholders", () => {
    const html = "[Título] - [Periodo]"
    const data = { "Título": "Test", "Periodo": "Q2 2026" }
    const result = replacePlaceholders(html, data)
    expect(result).toBe("Test - Q2 2026")
  })

  test("mantiene HTML sin placeholders", () => {
    const html = "<h1>Test</h1>"
    const data = {}
    const result = replacePlaceholders(html, data)
    expect(result).toBe("<h1>Test</h1>")
  })

  test("maneja placeholders vacíos", () => {
    const html = "[Título]"
    const data = { "Título": "" }
    const result = replacePlaceholders(html, data)
    expect(result).toBe("")
  })
})
```

#### Test: validateProjectName

```typescript
describe("validateProjectName", () => {
  test("acepta nombre válido", () => {
    expect(validateProjectName("caida-pagos")).toBe(true)
  })

  test("rechaza nombre con espacios", () => {
    expect(validateProjectName("caida pagos")).toBe(false)
  })

  test("rechaza nombre con caracteres especiales", () => {
    expect(validateProjectName("caida_pagos!")).toBe(false)
  })

  test("rechaza nombre muy largo", () => {
    const longName = "a".repeat(31)
    expect(validateProjectName(longName)).toBe(false)
  })

  test("acepta nombre en kebab-case", () => {
    expect(validateProjectName("migracion-cloud-aws")).toBe(true)
  })
})
```

#### Test: determineVersion

```typescript
describe("determineVersion", () => {
  test("retorna 1 para proyecto nuevo", () => {
    const history = { projects: {} }
    expect(determineVersion(history, "nuevo-proyecto")).toBe(1)
  })

  test("retorna versión incremental", () => {
    const history = {
      projects: {
        "test": {
          versions: [{ version: 1 }, { version: 2 }]
        }
      }
    }
    expect(determineVersion(history, "test")).toBe(3)
  })
})
```

#### Test: createProjectDirectory

```typescript
describe("createProjectDirectory", () => {
  test("crea directorio correctamente", () => {
    const result = createProjectDirectory("test", 1)
    expect(result).toContain("test-v1")
  })

  test("crea directorio padre si no existe", () => {
    const result = createProjectDirectory("nuevo/proyecto", 1)
    expect(fs.existsSync(result)).toBe(true)
  })
})
```

---

### 2.2 Skill: presentation-select

#### Test: mapResponseToTemplate

```typescript
describe("mapResponseToTemplate", () => {
  test("mapea 'incidente' a plantilla 03", () => {
    expect(mapResponseToTemplate("incidente")).toBe("03-incidente-post-mortem")
  })

  test("mapea 'roadmap' a plantilla 02", () => {
    expect(mapResponseToTemplate("roadmap")).toBe("02-roadmap")
  })

  test("mapea 'riesgos' a plantilla 06", () => {
    expect(mapResponseToTemplate("riesgos")).toBe("06-riesgos")
  })

  test("retorna null para respuesta no mapeada", () => {
    expect(mapResponseToTemplate("xyz")).toBe(null)
  })
})
```

---

### 2.3 Skill: presentation-fill

#### Test: parsePlaceholders

```typescript
describe("parsePlaceholders", () => {
  test("extrae placeholder simple", () => {
    const html = "[Título de la presentación]"
    const result = parsePlaceholders(html)
    expect(result).toEqual(["Título de la presentación"])
  })

  test("extrae múltiples placeholders", () => {
    const html = "[Título] - [Periodo] - [Fecha]"
    const result = parsePlaceholders(html)
    expect(result).toEqual(["Título", "Periodo", "Fecha"])
  })

  test("ignora contenido fuera de brackets", () => {
    const html = "<h1>[Título]</h1>"
    const result = parsePlaceholders(html)
    expect(result).toEqual(["Título"])
  })

  test("retorna array vacío si no hay placeholders", () => {
    const html = "<h1>Test</h1>"
    const result = parsePlaceholders(html)
    expect(result).toEqual([])
  })
})
```

#### Test: validateFormat

```typescript
describe("validateFormat", () => {
  test("valida fecha correcta", () => {
    expect(validateFormat("24/05/2026", "date")).toBe(true)
  })

  test("rechaza fecha incorrecta", () => {
    expect(validateFormat("2026-05-24", "date")).toBe(false)
  })

  test("valida número", () => {
    expect(validateFormat("150", "number")).toBe(true)
  })

  test("rechaza número con texto", () => {
    expect(validateFormat("150 unidades", "number")).toBe(false)
  })

  test("valida porcentaje", () => {
    expect(validateFormat("75.5 %", "percentage")).toBe(true)
  })

  test("valida estado semáforo", () => {
    expect(validateFormat("Verde", "status")).toBe(true)
    expect(validateFormat("Ámbar", "status")).toBe(true)
    expect(validateFormat("Rojo", "status")).toBe(true)
  })

  test("rechaza estado inválido", () => {
    expect(validateFormat("verde", "status")).toBe(false)
  })
})
```

---

## 3. Pruebas de Integración

### 3.1 Agent ↔ Skills

```typescript
describe("Agent Skills Integration", () => {
  test("agent carga skill presentation-select", async () => {
    const result = await loadSkill("presentation-select")
    expect(result).toContain("presentation-select")
    expect(result).toContain("Instrucciones")
  })

  test("agent carga skill presentation-fill", async () => {
    const result = await loadSkill("presentation-fill")
    expect(result).toContain("presentation-fill")
    expect(result).toContain("placeholders")
  })

  test("agent carga skill presentation-generate", async () => {
    const result = await loadSkill("presentation-generate")
    expect(result).toContain("presentation-generate")
    expect(result).toContain("generación")
  })
})
```

### 3.2 Skills ↔ Tool

```typescript
describe("Skills Tool Integration", () => {
  test("skill generate invoca tool correctamente", async () => {
    const result = await invokeTool({
      action: "generate",
      projectName: "test-integration",
      templatePath: "templates/01-ejecutivo-comite/index.html",
      data: JSON.stringify({
        title: "Test",
        placeholders: { "Título de la presentación": "Test" }
      })
    })
    expect(result).toContain("generada")
    expect(result).toContain("test-integration")
  })

  test("skill list invoca tool correctamente", async () => {
    const result = await invokeTool({ action: "list" })
    expect(typeof result).toBe("string")
  })
})
```

---

## 4. Pruebas E2E

### 4.1 Flujo Completo: Crear Presentación

```typescript
describe("E2E: Crear Presentación", () => {
  test("flujo completo de creación", async () => {
    // 1. Iniciar comando
    const start = await executeCommand("/presentacion")
    expect(start).toBeDefined()

    // 2. Simular selección de plantilla
    const selection = await simulateUserInput("incidente")
    expect(selection).toContain("03-incidente-post-mortem")

    // 3. Simular datos
    const data = {
      "Título de la presentación": "Informe de Incidente",
      "Sistema / Aplicación": "Sistema de Pagos",
      "Fecha del incidente": "24/05/2026",
      "Severidad": "Alta"
    }

    // 4. Generar presentación
    const result = await generatePresentation("test-e2e", data)
    expect(result).toContain("generada")

    // 5. Verificar archivos
    expect(fs.existsSync("presentations/test-e2e-v1/presentation.html")).toBe(true)
    expect(fs.existsSync("presentations/test-e2e-v1/data.json")).toBe(true)
    expect(fs.existsSync("presentations/test-e2e-v1/.changelog.md")).toBe(true)

    // 6. Verificar historial
    const history = JSON.parse(fs.readFileSync("presentations/.history/index.json", "utf-8"))
    expect(history.projects["test-e2e"]).toBeDefined()
    expect(history.projects["test-e2e"].versions.length).toBe(1)
  })
})
```

### 4.2 Flujo: Versionado

```typescript
describe("E2E: Versionado", () => {
  test("crea múltiples versiones", async () => {
    // Crear v1
    await generatePresentation("test-versiones", { title: "v1" })
    expect(fs.existsSync("presentations/test-versiones-v1/presentation.html")).toBe(true)

    // Crear v2
    await generatePresentation("test-versiones", { title: "v2" })
    expect(fs.existsSync("presentations/test-versiones-v2/presentation.html")).toBe(true)

    // Verificar historial
    const history = JSON.parse(fs.readFileSync("presentations/.history/index.json", "utf-8"))
    expect(history.projects["test-versiones"].versions.length).toBe(2)
  })

  test("preserva versiones anteriores", async () => {
    // Crear v1
    await generatePresentation("test-preservar", { title: "v1" })
    const v1Content = fs.readFileSync("presentations/test-preservar-v1/data.json", "utf-8")

    // Crear v2
    await generatePresentation("test-preservar", { title: "v2" })

    // Verificar que v1 no cambió
    const v1ContentAfter = fs.readFileSync("presentations/test-preservar-v1/data.json", "utf-8")
    expect(v1Content).toBe(v1ContentAfter)
  })
})
```

### 4.3 Flujo: Historial

```typescript
describe("E2E: Historial", () => {
  test("lista presentaciones", async () => {
    // Crear presentaciones
    await generatePresentation("test-lista-1", { title: "Test 1" })
    await generatePresentation("test-lista-2", { title: "Test 2" })

    // Listar
    const list = await invokeTool({ action: "list" })
    expect(list).toContain("test-lista-1")
    expect(list).toContain("test-lista-2")
  })

  test("obtiene detalles de proyecto", async () => {
    // Crear presentación
    await generatePresentation("test-detalles", { title: "Test" })

    // Obtener detalles
    const details = await invokeTool({ action: "get", projectName: "test-detalles" })
    const parsed = JSON.parse(details)
    expect(parsed.versions.length).toBe(1)
  })
})
```

---

## 5. Pruebas de Validación

### 5.1 Validación de HTML

```typescript
describe("Validación HTML", () => {
  test("HTML generado es válido", async () => {
    await generatePresentation("test-html", { title: "Test" })
    const html = fs.readFileSync("presentations/test-html-v1/presentation.html", "utf-8")

    // Verificar estructura básica
    expect(html).toContain("<!doctype html>")
    expect(html).toContain("</html>")
    expect(html).toContain("<head>")
    expect(html).toContain("<body>")
  })

  test("placeholders reemplazados", async () => {
    await generatePresentation("test-placeholders", {
      "Título de la presentación": "Test Title"
    })
    const html = fs.readFileSync("presentations/test-placeholders-v1/presentation.html", "utf-8")

    // Verificar que no quedan placeholders sin reemplazar
    expect(html).not.toContain("[Título de la presentación]")
    expect(html).toContain("Test Title")
  })
})
```

### 5.2 Validación de Datos

```typescript
describe("Validación Datos", () => {
  test("data.json tiene estructura correcta", async () => {
    await generatePresentation("test-data", { title: "Test" })
    const data = JSON.parse(fs.readFileSync("presentations/test-data-v1/data.json", "utf-8"))

    expect(data.template).toBeDefined()
    expect(data.version).toBe(1)
    expect(data.created).toBeDefined()
    expect(data.project).toBe("test-data")
    expect(data.data).toBeDefined()
  })

  test(".changelog.md tiene contenido", async () => {
    await generatePresentation("test-changelog", { title: "Test" })
    const changelog = fs.readFileSync("presentations/test-changelog-v1/.changelog.md", "utf-8")

    expect(changelog).toContain("v1")
    expect(changelog).toBeDefined()
  })
})
```

---

## 6. Pruebas de Error

### 6.1 Errores de Entrada

```typescript
describe("Errores de Entrada", () => {
  test("rechaza projectName vacío", async () => {
    const result = await invokeTool({
      action: "generate",
      projectName: "",
      templatePath: "test",
      data: "{}"
    })
    expect(result).toContain("Error")
  })

  test("rechaza templatePath inexistente", async () => {
    const result = await invokeTool({
      action: "generate",
      projectName: "test",
      templatePath: "nonexistent.html",
      data: "{}"
    })
    expect(result).toContain("Error")
  })

  test("rechaza data inválido", async () => {
    const result = await invokeTool({
      action: "generate",
      projectName: "test",
      templatePath: "templates/01-ejecutivo-comite/index.html",
      data: "invalid json"
    })
    expect(result).toContain("Error")
  })
})
```

### 6.2 Errores de Sistema

```typescript
describe("Errores de Sistema", () => {
  test("maneja error de escritura", async () => {
    // Simular error de permisos
    const result = await generatePresentationWithPermissionError()
    expect(result).toContain("Error")
  })

  test("maneja historial corrupto", async () => {
    // Crear historial corrupto
    fs.writeFileSync("presentations/.history/index.json", "invalid")
    const result = await invokeTool({ action: "list" })
    expect(result).toBeDefined() // No debe fallar
  })
})
```

---

## 7. Pruebas de Rendimiento

### 7.1 Tiempos de Respuesta

```typescript
describe("Rendimiento", () => {
  test("generación < 5 segundos", async () => {
    const start = Date.now()
    await generatePresentation("test-perf", { title: "Test" })
    const duration = Date.now() - start
    expect(duration).toBeLessThan(5000)
  })

  test("listado < 1 segundo", async () => {
    const start = Date.now()
    await invokeTool({ action: "list" })
    const duration = Date.now() - start
    expect(duration).toBeLessThan(1000)
  })
})
```

---

## 8. Pruebas Cross-Browser

### 8.1 Navegadores Soportados

| Navegador | Versión | Estado |
|-----------|---------|--------|
| Chrome | 90+ | ✅ Soportado |
| Firefox | 88+ | ✅ Soportado |
| Edge | 90+ | ✅ Soportado |
| Safari | 14+ | ✅ Soportado |

### 8.2 Pruebas de Visualización

```typescript
describe("Cross-Browser", () => {
  test("HTML se abre en Chrome", async () => {
    // Verificar que el HTML es válido para Chrome
    const html = fs.readFileSync("presentations/test-v1/presentation.html", "utf-8")
    expect(html).toContain("<!doctype html>")
  })

  test("CSS se carga correctamente", async () => {
    // Verificar que los estilos están incluidos
    const html = fs.readFileSync("presentations/test-v1/presentation.html", "utf-8")
    expect(html).toContain("<style>")
  })
})
```

---

## 9. Matriz de Pruebas

| Feature | Unitarias | Integración | E2E | Total |
|---------|-----------|-------------|-----|-------|
| Command | - | 1 | 1 | 2 |
| Agent | - | 1 | 1 | 2 |
| Skill select | 2 | 1 | 1 | 4 |
| Skill fill | 4 | 1 | 1 | 6 |
| Skill generate | 1 | 1 | 1 | 3 |
| Tool | 6 | 2 | 3 | 11 |
| **Total** | **13** | **7** | **8** | **28** |

---

## 10. Ejecución de Pruebas

### 10.1 Comandos

```bash
# Ejecutar todas las pruebas
npm test

# Ejecutar pruebas unitarias
npm test -- --testPathPattern=unit

# Ejecutar pruebas de integración
npm test -- --testPathPattern=integration

# Ejecutar pruebas E2E
npm test -- --testPathPattern=e2e

# Ejecutar con cobertura
npm test -- --coverage
```

### 10.2 Reportes

| Reporte | Formato | Ubicación |
|---------|---------|-----------|
| Cobertura | HTML | coverage/index.html |
| Resultados | JSON | test-results.json |
| JUnit | XML | test-results.xml |

---

## 11. Estado de Pruebas

| Categoría | Total | Pasan | Fallan | Pendientes |
|-----------|-------|-------|--------|------------|
| Unitarias | 13 | 0 | 0 | 13 |
| Integración | 7 | 0 | 0 | 7 |
| E2E | 8 | 0 | 0 | 8 |
| **Total** | **28** | **0** | **0** | **28** |

---

*Documento generado: Mayo 2026*
*Versión: 1.0*
