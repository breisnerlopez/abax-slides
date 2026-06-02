import * as fs from 'fs';
import * as path from 'path';

const TEMPLATES_DIR = path.join(process.cwd(), 'templates-pack', 'templates');
const PRESENTATIONS_DIR = path.join(process.cwd(), 'presentations');
const SHARED_DIR = path.join(process.cwd(), 'templates-pack', 'shared');

/**
 * Suite de pruebas de VALIDACIÓN para garantizar que:
 * 1. CSS esté incluido (inline o como archivo)
 * 2. TODOS los placeholders se reemplacen
 * 3. Dependencias estén incluidas
 * 4. Navegación funcione (deck.js)
 * 
 * Estas pruebas deben ejecutarse DESPUÉS de generar presentaciones
 * para detectar los problemas identificados en el reporte QA.
 */

// Función para extraer placeholders de un HTML
function extractPlaceholders(html: string): string[] {
  const placeholderRegex = /\[([^\]]+)\]/g;
  const placeholders: string[] = [];
  let match;
  while ((match = placeholderRegex.exec(html)) !== null) {
    const content = match[1];
    // Excluir atributos HTML, valores JS, números y contenido de CSS/JS inline
    if (content.startsWith('data-')) continue;
    if (content.includes('=')) continue;
    if (/^\d+\.?\d*$/.test(content)) continue;
    if (content === 'idx') continue;
    if (content.includes('contenteditable')) continue;
    // Excluir matches que son oraciones (contienen ". " que indica texto, no placeholder)
    if (/\.\s/.test(content)) continue;
    if (!placeholders.includes(content)) {
      placeholders.push(content);
    }
  }
  return placeholders;
}

// Función para verificar si el CSS está incluido
function hasStylesIncluded(html: string, presentationDir: string): {
  hasInlineCSS: boolean;
  hasExternalCSS: boolean;
  cssFileExists: boolean;
  details: string[];
} {
  const details: string[] = [];
  
  // Verificar CSS inline
  const hasInlineCSS = html.includes('<style');
  if (hasInlineCSS) {
    details.push('✅ CSS inline encontrado');
  } else {
    details.push('❌ CSS inline NO encontrado');
  }
  
  // Verificar referencia a CSS externo
  const hasExternalCSS = html.includes('href="styles.css"') || html.includes("href='styles.css'");
  if (hasExternalCSS) {
    details.push('⚠️ Referencia a CSS externo (styles.css)');
  }
  
  // Verificar si existe el archivo styles.css
  const cssFilePath = path.join(presentationDir, 'styles.css');
  const cssFileExists = fs.existsSync(cssFilePath);
  if (cssFileExists) {
    details.push('✅ Archivo styles.css existe');
  } else if (hasExternalCSS) {
    details.push('❌ Archivo styles.css NO existe (referencia rota)');
  }
  
  return { hasInlineCSS, hasExternalCSS, cssFileExists, details };
}

// Función para verificar dependencias
function checkDependencies(html: string, presentationDir: string): {
  hasDeckJS: boolean;
  hasSharedCSS: boolean;
  details: string[];
} {
  const details: string[] = [];
  
  // Verificar deck.js (inline o como referencia)
  const hasDeckJS = html.includes('deck.js') || html.includes('shared/deck.js') || html.includes('data-role="cur"');
  if (hasDeckJS) {
    details.push('✅ deck.js incluido (inline o referencia)');
  } else {
    details.push('❌ deck.js NO incluido');
  }
  
  // Verificar shared CSS
  const hasSharedCSS = html.includes('slide-deck.css') || html.includes('components.css');
  if (hasSharedCSS) {
    details.push('✅ Referencia a shared CSS encontrada');
  }
  
  return { hasDeckJS, hasSharedCSS, details };
}

// Función principal de validación
function validatePresentation(presentationDir: string): {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  stats: {
    totalPlaceholders: number;
    replacedPlaceholders: number;
    remainingPlaceholders: number;
    replacementRate: number;
  };
} {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  // Buscar archivo HTML
  const htmlFiles = fs.readdirSync(presentationDir).filter(f => f.endsWith('.html'));
  if (htmlFiles.length === 0) {
    return {
      isValid: false,
      errors: ['No se encontró archivo HTML en el directorio'],
      warnings: [],
      stats: { totalPlaceholders: 0, replacedPlaceholders: 0, remainingPlaceholders: 0, replacementRate: 0 }
    };
  }
  
  const htmlPath = path.join(presentationDir, htmlFiles[0]);
  const html = fs.readFileSync(htmlPath, 'utf8');
  
  // 1. Verificar placeholders
  const placeholders = extractPlaceholders(html);
  const templateName = path.basename(presentationDir).replace(/-v\d+$/, '');
  const templateDir = fs.readdirSync(TEMPLATES_DIR).find(d => d.includes(templateName.split('-')[0]));
  
  let totalTemplatePlaceholders = 0;
  if (templateDir) {
    const templatePath = path.join(TEMPLATES_DIR, templateDir, 'index.html');
    if (fs.existsSync(templatePath)) {
      const templateHtml = fs.readFileSync(templatePath, 'utf8');
      totalTemplatePlaceholders = extractPlaceholders(templateHtml).length;
    }
  }
  
  const remainingPlaceholders = placeholders.length;
  const replacedPlaceholders = totalTemplatePlaceholders - remainingPlaceholders;
  const replacementRate = totalTemplatePlaceholders > 0 
    ? Math.round((replacedPlaceholders / totalTemplatePlaceholders) * 100) 
    : 100;
  
  if (remainingPlaceholders > 0) {
    errors.push(`❌ ${remainingPlaceholders} placeholders sin reemplazar (${100 - replacementRate}% restante)`);
  }
  
  // 2. Verificar CSS
  const cssCheck = hasStylesIncluded(html, presentationDir);
  if (!cssCheck.hasInlineCSS && cssCheck.hasExternalCSS && !cssCheck.cssFileExists) {
    errors.push('❌ CSS no incluido: sin inline y styles.css no existe');
  }
  if (cssCheck.hasExternalCSS && !cssCheck.cssFileExists) {
    warnings.push('⚠️ styles.css referenciado pero no copiado');
  }
  
  // 3. Verificar dependencias
  const depCheck = checkDependencies(html, presentationDir);
  if (!depCheck.hasDeckJS) {
    warnings.push('⚠️ deck.js no incluido (navegación no funcionará)');
  }
  
  // 4. Verificar estructura HTML básica
  if (!html.includes('<!doctype html>')) {
    errors.push('❌ Falta doctype HTML');
  }
  if (!html.includes('<html') || !html.includes('</html>')) {
    errors.push('❌ Estructura HTML incompleta');
  }
  if (!html.includes('<head>') || !html.includes('<body>')) {
    errors.push('❌ Faltan etiquetas head o body');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    stats: {
      totalPlaceholders: totalTemplatePlaceholders,
      replacedPlaceholders,
      remainingPlaceholders,
      replacementRate
    }
  };
}

// Suite de pruebas
describe('Validación de Calidad - Presentaciones Generadas', () => {
  let presentationDirs: string[] = [];
  const evidenceLatest = path.join(PRESENTATIONS_DIR, '.qa-evidence', 'latest.json');
  let evidenceRunId: string | undefined;

  function resolvePresentationDir(dirName: string): string | null {
    const direct = path.join(PRESENTATIONS_DIR, dirName);
    if (fs.existsSync(direct)) return direct;

    if (evidenceRunId) {
      const inRun = path.join(PRESENTATIONS_DIR, '.qa-runs', evidenceRunId, dirName);
      if (fs.existsSync(inRun)) return inRun;
    }

    return null;
  }
  
  beforeAll(() => {
    // Preferir validar SOLO lo generado en el ultimo run (evidencia)
    if (fs.existsSync(evidenceLatest)) {
      try {
        const evidence = JSON.parse(fs.readFileSync(evidenceLatest, 'utf8'));
        if (typeof evidence.runId === 'string' && evidence.runId.length > 0) {
          evidenceRunId = evidence.runId;
        }
        if (Array.isArray(evidence.dirsCreated) && evidence.dirsCreated.length > 0) {
          presentationDirs = evidence.dirsCreated.slice();
          return;
        }
      } catch {
        // fallback
      }
    }

    // Fallback: validar todo lo que exista (puede ser ruidoso)
    if (fs.existsSync(PRESENTATIONS_DIR)) {
      presentationDirs = fs.readdirSync(PRESENTATIONS_DIR)
        .filter(d => d !== '.history')
        .filter(d => fs.statSync(path.join(PRESENTATIONS_DIR, d)).isDirectory());
    }
  });

  test('Debe haber presentaciones para validar', () => {
    expect(presentationDirs.length).toBeGreaterThan(0);
    console.log(`\n📁 Directorios a validar: ${presentationDirs.length}`);
  });

  test('1-5. Validaciones por presentacion (placeholders, CSS, deck.js, HTML, archivos)', () => {
    const allErrors: string[] = [];

    for (const dir of presentationDirs) {
      const presentationDir = resolvePresentationDir(dir);
      if (!presentationDir) {
        allErrors.push(`${dir}: directorio no existe (root ni .qa-runs/${evidenceRunId ?? 'N/A'})`);
        continue;
      }
      const htmlFiles = fs.readdirSync(presentationDir).filter(f => f.endsWith('.html'));
      if (htmlFiles.length === 0) {
        allErrors.push(`${dir}: no tiene HTML`);
        continue;
      }

      const html = fs.readFileSync(path.join(presentationDir, htmlFiles[0]), 'utf8');

      // Placeholders
      const placeholders = extractPlaceholders(html);
      if (placeholders.length > 0) {
        allErrors.push(`${dir}: ${placeholders.length} placeholders sin reemplazar`);
      }

      // CSS
      const cssCheck = hasStylesIncluded(html, presentationDir);
      const hasCSS = cssCheck.hasInlineCSS || cssCheck.cssFileExists;
      if (!hasCSS) allErrors.push(`${dir}: CSS no incluido (inline o archivo)`);

      // deck.js
      const depCheck = checkDependencies(html, presentationDir);
      if (!depCheck.hasDeckJS) allErrors.push(`${dir}: deck.js no incluido`);

      // HTML basico
      if (!html.includes('<!doctype html>')) allErrors.push(`${dir}: falta doctype`);
      if (!html.includes('<html') || !html.includes('</html>')) allErrors.push(`${dir}: estructura html incompleta`);
      if (!html.includes('<head>') || !html.includes('<body>')) allErrors.push(`${dir}: falta head/body`);

      // Archivos requeridos
      if (!fs.existsSync(path.join(presentationDir, 'data.json'))) allErrors.push(`${dir}: falta data.json`);
      if (!fs.existsSync(path.join(presentationDir, '.changelog.md'))) allErrors.push(`${dir}: falta .changelog.md`);
    }

    if (allErrors.length > 0) {
      console.log('\n❌ Errores de validacion:');
      allErrors.slice(0, 50).forEach(e => console.log(`- ${e}`));
      if (allErrors.length > 50) console.log(`... y ${allErrors.length - 50} mas`);
    }

    expect(allErrors).toEqual([]);
  });

  describe('6. Reporte Consolidado', () => {
    test('Generar reporte de validación', () => {
      const report: string[] = ['# Reporte de Validación de Calidad', ''];
      let allValid = true;
      let totalErrors = 0;
      let totalWarnings = 0;
      
      presentationDirs.forEach(dir => {
        const presentationDir = resolvePresentationDir(dir);
        const validation = presentationDir
          ? validatePresentation(presentationDir)
          : {
              isValid: false,
              errors: ['No se encontró el directorio de la presentación (root ni .qa-runs)'],
              warnings: [],
              stats: { totalPlaceholders: 0, replacedPlaceholders: 0, remainingPlaceholders: 0, replacementRate: 0 }
            };
        
        report.push(`## ${dir}`);
        report.push('');
        
        if (validation.isValid) {
          report.push('✅ **Estado: VÁLIDO**');
        } else {
          report.push('❌ **Estado: REQUIERE CORRECCIÓN**');
          allValid = false;
        }
        
        report.push('');
        report.push(`### Estadísticas`);
        report.push(`- Placeholders totales: ${validation.stats.totalPlaceholders}`);
        report.push(`- Placeholders reemplazados: ${validation.stats.replacedPlaceholders}`);
        report.push(`- Placeholders restantes: ${validation.stats.remainingPlaceholders}`);
        report.push(`- Tasa de reemplazo: ${validation.stats.replacementRate}%`);
        report.push('');
        
        if (validation.errors.length > 0) {
          report.push('### Errores');
          validation.errors.forEach(e => report.push(`- ${e}`));
          totalErrors += validation.errors.length;
          report.push('');
        }
        
        if (validation.warnings.length > 0) {
          report.push('### Advertencias');
          validation.warnings.forEach(w => report.push(`- ${w}`));
          totalWarnings += validation.warnings.length;
          report.push('');
        }
        
        report.push('---');
        report.push('');
      });
      
      report.push('## Resumen');
      report.push('');
      report.push(`- Total presentaciones: ${presentationDirs.length}`);
      report.push(`- Total errores: ${totalErrors}`);
      report.push(`- Total advertencias: ${totalWarnings}`);
      report.push(`- Estado general: ${allValid ? '✅ TODAS VÁLIDAS' : '❌ REQUIEREN CORRECCIÓN'}`);
      
      // Guardar reporte
      const reportPath = path.join(PRESENTATIONS_DIR, 'validation-report.md');
      fs.writeFileSync(reportPath, report.join('\n'), 'utf8');
      
      console.log(`\n📄 Reporte guardado en: ${reportPath}`);
      
      // El test falla si hay errores
      expect(allValid).toBe(true);
    });
  });
});

describe('Validación de Calidad - Plantillas Originales', () => {
  test('Todas las plantillas tienen styles.css', () => {
    const templates = fs.readdirSync(TEMPLATES_DIR);
    
    templates.forEach(template => {
      const templateDir = path.join(TEMPLATES_DIR, template);
      if (fs.statSync(templateDir).isDirectory()) {
        const hasStyles = fs.existsSync(path.join(templateDir, 'styles.css'));
        expect(hasStyles).toBe(true);
      }
    });
  });

  test('Todas las plantillas tienen index.html', () => {
    const templates = fs.readdirSync(TEMPLATES_DIR);
    
    templates.forEach(template => {
      const templateDir = path.join(TEMPLATES_DIR, template);
      if (fs.statSync(templateDir).isDirectory()) {
        const hasIndex = fs.existsSync(path.join(templateDir, 'index.html'));
        expect(hasIndex).toBe(true);
      }
    });
  });

  test('Directorio shared/ existe con dependencias', () => {
    expect(fs.existsSync(SHARED_DIR)).toBe(true);
    expect(fs.existsSync(path.join(SHARED_DIR, 'slide-deck.css'))).toBe(true);
    expect(fs.existsSync(path.join(SHARED_DIR, 'components.css'))).toBe(true);
    expect(fs.existsSync(path.join(SHARED_DIR, 'tokens.css'))).toBe(true);
    expect(fs.existsSync(path.join(SHARED_DIR, 'deck.js'))).toBe(true);
  });
});
