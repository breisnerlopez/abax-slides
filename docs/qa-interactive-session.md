# Guía: Generar Sesión Interactiva con OpenCode

## Métodos Disponibles

### 1. Iniciar TUI (Terminal User Interface)
```bash
# Iniciar OpenCode en el directorio actual
opencode

# Iniciar en un proyecto específico
opencode /ruta/al/proyecto

# Continuar la última sesión
opencode --continue

# Continuar una sesión específica
opencode --session <session-id>
```

### 2. Ejecutar Comandos No Interactivos
```bash
# Ejecutar un prompt directamente
opencode run "Explica cómo funcionan los closures en JavaScript"

# Ejecutar con modelo específico
opencode run --model anthropic/claude-sonnet-4-20250514 "Crea una función que ordene un array"

# Ejecutar con archivo adjunto
opencode run --file archivo.ts "Revisa este código"
```

### 3. Gestionar Sesiones
```bash
# Listar sesiones
opencode session list

# Listar las 10 sesiones más recientes
opencode session list --max-count 10

# Eliminar una sesión
opencode session delete <session-id>
```

### 4. Servidor Headless (para integración)
```bash
# Iniciar servidor headless
opencode serve

# Iniciar servidor web con interfaz
opencode web

# Adjuntar TUI a servidor remoto
opencode attach http://localhost:4096
```

## Ejemplos de Uso para QA

### Ejecutar Pruebas de Forma Interactiva
```bash
# Iniciar OpenCode y ejecutar pruebas
opencode run "Ejecuta las pruebas unitarias del proyecto"

# Ejecutar pruebas específicas
opencode run "Ejecuta solo las pruebas de integración"
```

### Automatización de Pruebas
```bash
# Crear script de pruebas automatizado
opencode run "Crea un script que ejecute todas las pruebas y genere reporte"

# Ejecutar pruebas en CI/CD
opencode run --format json "Ejecuta las pruebas y retorna resultados en JSON"
```

### Depuración Interactiva
```bash
# Iniciar sesión interactiva para depurar
opencode

# Dentro de la sesión, ejecutar comandos:
# > Ejecuta las pruebas y muestra los errores
# > Corrige los errores encontrados
# > Vuelve a ejecutar las pruebas
```

## Comandos Útiles para QA

### Comandos de Pruebas
```bash
# Ejecutar todas las pruebas
npm test

# Ejecutar pruebas unitarias
npm run test:unit

# Ejecutar pruebas de integración
npm run test:integration

# Ejecutar pruebas E2E
npm run test:e2e

# Ejecutar con cobertura
npm run test:coverage
```

### Comandos de OpenCode para QA
```bash
# Ver estadísticas de uso
opencode stats

# Exportar sesión
opencode export <session-id>

# Importar sesión
opencode import session.json

# Compartir sesión
opencode share
```

## Integración con CI/CD

### GitHub Actions
```yaml
name: QA Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '22'
      - run: npm install
      - run: npm test
      - run: npm run test:coverage
```

### GitLab CI
```yaml
test:
  image: node:22
  script:
    - npm install
    - npm test
    - npm run test:coverage
  artifacts:
    reports:
      coverage_report:
        coverage_format: cobertura
        path: coverage/cobertura-coverage.xml
```

## Comandos de Depuración

### Ver Logs
```bash
# Ejecutar con logs detallados
opencode --print-logs run "Ejecuta las pruebas"

# Ejecutar con nivel de log específico
opencode --log-level DEBUG run "Ejecuta las pruebas"
```

### Verificar Configuración
```bash
# Ver modelos disponibles
opencode models

# Ver proveedores autenticados
opencode auth list

# Ver MCP servers
opencode mcp list
```

## Consejos para QA

1. **Usar sesiones persistentes**: Continúa sesiones anteriores para mantener contexto
2. **Exportar resultados**: Exporta sesiones para documentar resultados de pruebas
3. **Automatizar flujos**: Usa `opencode run` para scripts automatizados
4. **Integrar con CI/CD**: Ejecuta pruebas en pipelines de integración continua
5. **Usar formatos de salida**: Usa `--format json` para procesamiento automatizado

## Solución de Problemas

### Si OpenCode no responde
```bash
# Verificar instalación
opencode --version

# Reinstalar
curl -fsSL https://opencode.ai/install | bash
```

### Si las pruebas fallan
```bash
# Ejecutar con verbose
npm test -- --verbose

# Ejecutar una sola prueba
npm test -- --testNamePattern="nombre de la prueba"

# Limpiar caché
npm test -- --clearCache
```

### Si hay problemas de permisos
```bash
# Ejecutar con permisos peligrosos (solo para desarrollo)
opencode run --dangerously-skip-permissions "Ejecuta las pruebas"
```

---

*Última actualización: Mayo 2026*