import * as fs from 'fs';
import * as path from 'path';
import { generateHTML } from '../../.opencode/lib/presentation-helpers';

const TEMPLATES_DIR = path.join(process.cwd(), 'templates-pack', 'templates');
const PRESENTATIONS_ROOT = path.join(process.cwd(), 'presentations');

const RUN_ID = (process.env.QA_RUN_ID && process.env.QA_RUN_ID.trim())
  ? process.env.QA_RUN_ID.trim()
  : new Date().toISOString().replace(/[:.]/g, '-');

const RUN_BASE_DIR = path.join(PRESENTATIONS_ROOT, '.qa-runs', RUN_ID);
const PRESENTATIONS_DIR = RUN_BASE_DIR;
const HISTORY_FILE = path.join(RUN_BASE_DIR, '.history', 'index.json');

const EVIDENCE_DIR = path.join(PRESENTATIONS_ROOT, '.qa-evidence');
const EVIDENCE_LATEST = path.join(EVIDENCE_DIR, 'latest.json');
const EVIDENCE_RUN = path.join(EVIDENCE_DIR, `${RUN_ID}.json`);

function writeEvidence(payload: any) {
  if (!fs.existsSync(EVIDENCE_DIR)) fs.mkdirSync(EVIDENCE_DIR, { recursive: true });
  fs.writeFileSync(EVIDENCE_RUN, JSON.stringify(payload, null, 2), 'utf8');
  fs.writeFileSync(EVIDENCE_LATEST, JSON.stringify({ ...payload, latest: true }, null, 2), 'utf8');
}

interface PresentationData {
  [key: string]: string | number | boolean;
}

class SlideDeckAgent {
  private history: any = { projects: {}, lastUpdated: '' };
  private selectedTemplate: string = '';
  private collectedData: PresentationData = {};

  constructor() {
    this.loadHistory();
  }

  private loadHistory(): void {
    try {
      if (fs.existsSync(HISTORY_FILE)) {
        const data = fs.readFileSync(HISTORY_FILE, 'utf8');
        this.history = JSON.parse(data);
      } else {
        this.history = { projects: {}, lastUpdated: new Date().toISOString() };
      }
    } catch (error) {
      this.history = { projects: {}, lastUpdated: new Date().toISOString() };
    }
  }

  private saveHistory(): void {
    this.history.lastUpdated = new Date().toISOString();
    const historyDir = path.dirname(HISTORY_FILE);
    if (!fs.existsSync(historyDir)) {
      fs.mkdirSync(historyDir, { recursive: true });
    }
    fs.writeFileSync(HISTORY_FILE, JSON.stringify(this.history, null, 2));
  }

  selectTemplate(userResponse: string): string {
    const responseLower = userResponse.toLowerCase();
    const mapping: Record<string, string[]> = {
      '01-ejecutivo-comite': ['estado', 'status', 'avance general', 'reporte', 'comité', 'ejecutivo'],
      '02-roadmap': ['proyecto', 'proyectos', 'roadmap', 'planificación', 'cronograma', 'avance'],
      '03-incidente-post-mortem': ['incidente', 'fallo', 'problema', 'error', 'post-mortem', 'retrospectiva'],
      '04-propuesta-business-case': ['propuesta', 'business case', 'aprobación', 'inversión', 'presupuesto', 'roi'],
      '05-arquitectura': ['arquitectura', 'diseño', 'técnico', 'infraestructura', 'sistema', 'plataforma'],
      '06-riesgos': ['riesgo', 'riesgos', 'amenaza', 'vulnerabilidad', 'mitigación', 'contingencia'],
      '07-equipos-squads': ['equipo', 'equipos', 'squad', 'squads', 'organización', 'estructura', 'roles'],
      '08-rollout-despliegue': ['despliegue', 'rollout', 'lanzamiento', 'migración', 'implementación', 'release']
    };

    for (const [template, keywords] of Object.entries(mapping)) {
      for (const keyword of keywords) {
        if (responseLower.includes(keyword)) {
          this.selectedTemplate = template;
          return template;
        }
      }
    }
    return '01-ejecutivo-comite';
  }

  parsePlaceholders(templatePath: string): string[] {
    const html = fs.readFileSync(templatePath, 'utf8');
    const placeholderRegex = /\[([^\]]+)\]/g;
    const placeholders: string[] = [];
    let match;
    while ((match = placeholderRegex.exec(html)) !== null) {
      if (!placeholders.includes(match[1])) {
        placeholders.push(match[1]);
      }
    }
    return placeholders;
  }

  fillData(placeholders: string[], responses: Record<string, string>): PresentationData {
    const data: PresentationData = {};
    for (const placeholder of placeholders) {
      if (responses[placeholder]) {
        data[placeholder] = responses[placeholder];
      } else {
        if (placeholder.includes('DD/MM/AAAA') || placeholder.match(/^\d{2}\/\d{2}\/\d{4}$/)) {
          data[placeholder] = '24/05/2026';
        } else if (placeholder.includes('%')) {
          data[placeholder] = '85.0 %';
        } else if (placeholder === '##') {
          data[placeholder] = '10';
        } else if (placeholder === '##.#') {
          data[placeholder] = '85.5';
        } else if (placeholder === '#.#') {
          data[placeholder] = '4.5';
        } else if (placeholder === '$$') {
          data[placeholder] = '$500,000';
        } else if (placeholder === '$$$') {
          data[placeholder] = '$1,000,000';
        } else if (placeholder === '$') {
          data[placeholder] = '$100,000';
        } else if (placeholder === 'A' || placeholder === 'B' || placeholder === 'C') {
          data[placeholder] = `Opción ${placeholder}`;
        } else if (placeholder === 'HH:MM') {
          data[placeholder] = '14:30';
        } else if (placeholder === 'DD/MM') {
          data[placeholder] = '24/05';
        } else {
          data[placeholder] = placeholder;
        }
      }
    }
    this.collectedData = data;
    return data;
  }

  generatePresentation(projectName: string): any {
    const templatePath = path.join(TEMPLATES_DIR, this.selectedTemplate, 'index.html');
    if (!fs.existsSync(templatePath)) {
      return { error: `Plantilla no encontrada: ${templatePath}` };
    }

    const projectHistory = this.history.projects[projectName] || { name: projectName, versions: [] };
    const versionNumber = projectHistory.versions.length + 1;
    const projectDir = path.join(PRESENTATIONS_DIR, `${projectName}-v${versionNumber}`);
    
    if (!fs.existsSync(projectDir)) {
      fs.mkdirSync(projectDir, { recursive: true });
    }

    // Usar generateHTML de presentation.ts para incluir CSS inline
    const html = generateHTML(templatePath, this.collectedData);

    const htmlPath = path.join(projectDir, 'presentation.html');
    const dataPath = path.join(projectDir, 'data.json');
    const changelogPath = path.join(projectDir, '.changelog.md');

    fs.writeFileSync(htmlPath, html, 'utf8');
    fs.writeFileSync(dataPath, JSON.stringify(this.collectedData, null, 2), 'utf8');
    fs.writeFileSync(changelogPath, `# Historial de Cambios\n\n## v${versionNumber} - ${new Date().toLocaleDateString()}\n- Presentación inicial generada\n`, 'utf8');

    const versionData = {
      version: versionNumber,
      timestamp: new Date().toISOString(),
      data: this.collectedData,
      templatePath: templatePath,
      htmlPath: htmlPath
    };

    projectHistory.versions.push(versionData);
    this.history.projects[projectName] = projectHistory;
    this.saveHistory();

    return {
      success: true,
      projectName,
      version: versionNumber,
      path: htmlPath,
      dataPath,
      changelogPath
    };
  }
}

// 7 escenarios completos
const scenarios: { name: string; template: string; response: string; data: Record<string, string> }[] = [
  {
    name: 'comite-ejecutivo-q2',
    template: '01-ejecutivo-comite',
    response: 'Necesito presentar el estado general del área al comité ejecutivo',
    data: {
      'Área / Jefatura': 'Jefatura de Aplicaciones',
      'Periodo evaluado': 'Q2 2026',
      'DD/MM/AAAA': '24/05/2026',
      'Clasificación del documento': 'Confidencial',
      'Nombre de presentación': 'Reporte Q2',
      'Subtítulo descriptivo de la presentación': 'Avances, riesgos y decisiones requeridas',
      'Mensaje ejecutivo de una línea sobre el periodo': 'Periodo exitoso con 95% de metas cumplidas',
      'Resumen de avances relevantes del periodo': 'Migración cloud completada, nuevo sistema de pagos en producción',
      'Riesgos más importantes a comunicar': 'Dependencia de proveedor externo para módulo de pagos',
      'Bloqueos que requieren atención del comité': 'Aprobación pendiente de presupuesto para licencias',
      'Decisiones esperadas del comité este periodo': 'Aprobación de presupuesto Q3 y contratación de 2 desarrolladores',
      'Prioridad del siguiente periodo': 'Implementar módulo de reportes automatizados'
    }
  },
  {
    name: 'incidente-pagos-mayo',
    template: '03-incidente-post-mortem',
    response: 'Un incidente grave que tuvimos en el sistema de pagos',
    data: {
      'Sistema / Aplicación': 'Sistema de Pagos en Línea',
      'DD/MM/AAAA': '15/05/2026',
      'Clasificación del documento': 'Confidencial',
      'Nombre de presentación': 'Post-Mortem Pagos',
      'Sistema': 'Pagos',
      'Severidad': 'Alta',
      'Estado': 'Resuelto'
    }
  },
  {
    name: 'roadmap-transformacion-digital',
    template: '02-roadmap',
    response: 'El avance del roadmap de transformación digital',
    data: {
      'DD/MM/AAAA': '24/05/2026',
      'Clasificación del documento': 'Interno',
      'Nombre de presentación': 'Roadmap TD 2026'
    }
  },
  {
    name: 'propuesta-cloud-aws',
    template: '04-propuesta-business-case',
    response: 'Una propuesta de migración a AWS',
    data: {
      'DD/MM/AAAA': '24/05/2026',
      'Clasificación del documento': 'Confidencial',
      'Nombre de presentación': 'Business Case AWS',
      'Iniciativa': 'Migración Cloud',
      'Sponsor': 'CTO'
    }
  },
  {
    name: 'riesgos-proyecto-sap',
    template: '06-riesgos',
    response: 'Necesito presentar un análisis de riesgos y mitigación de contingencias',
    data: {
      'DD/MM/AAAA': '24/05/2026',
      'Clasificación del documento': 'Confidencial',
      'Nombre de presentación': 'Riesgos SAP'
    }
  },
  {
    name: 'equipos-squads-agiles',
    template: '07-equipos-squads',
    response: 'La reorganización de equipos en squads ágiles',
    data: {
      'DD/MM/AAAA': '24/05/2026',
      'Clasificación del documento': 'Interno',
      'Nombre de presentación': 'Squads Ágiles'
    }
  },
  {
    name: 'rollout-migracion-cloud',
    template: '08-rollout-despliegue',
    response: 'El plan de rollout para la migración a cloud',
    data: {
      'DD/MM/AAAA': '01/07/2026',
      'Clasificación del documento': 'Confidencial',
      'Nombre de presentación': 'Rollout Cloud Fase 1'
    }
  }
];

describe('Generación Masiva - 7 Presentaciones Reales', () => {
  const results: any[] = [];
  const dirsCreated: string[] = [];

  beforeAll(() => {
    // Asegurar que existe el directorio
    if (!fs.existsSync(PRESENTATIONS_DIR)) {
      fs.mkdirSync(PRESENTATIONS_DIR, { recursive: true });
    }
  });

  scenarios.forEach((scenario, index) => {
    test(`${index + 1}. ${scenario.name}`, () => {
      const agent = new SlideDeckAgent();
      
      // Fase 1: Seleccionar plantilla
      const template = agent.selectTemplate(scenario.response);
      expect(template).toBe(scenario.template);

      // Fase 2: Recopilar datos
      const templatePath = path.join(TEMPLATES_DIR, template, 'index.html');
      const placeholders = agent.parsePlaceholders(templatePath);
      expect(placeholders.length).toBeGreaterThan(0);

      agent.fillData(placeholders, scenario.data);

      // Fase 3: Generar presentación
      const projectName = `${scenario.name}-${RUN_ID}`;
      const result = agent.generatePresentation(projectName);
      expect(result.success).toBe(true);
      expect(fs.existsSync(result.path)).toBe(true);
      expect(fs.existsSync(result.dataPath)).toBe(true);
      expect(fs.existsSync(result.changelogPath)).toBe(true);

      // Verificar HTML
      const html = fs.readFileSync(result.path, 'utf8');
      expect(html).toContain('<!doctype html>');
      expect(html).toContain('</html>');

      results.push(result);
      const dirName = path.basename(path.dirname(result.path));
      dirsCreated.push(dirName);
      console.log(`✅ ${projectName} → ${result.path}`);
    });
  });

  test('Verificar que se generaron las 7 presentaciones', () => {
    expect(dirsCreated.length).toBe(7);
    dirsCreated.forEach(d => expect(fs.existsSync(path.join(PRESENTATIONS_DIR, d))).toBe(true));
    console.log(`\n📁 Directorios generados (RUN_ID=${RUN_ID}): ${dirsCreated.length}`);
    dirsCreated.forEach(d => console.log(`   - ${d}`));

    writeEvidence({
      runId: RUN_ID,
      createdAt: new Date().toISOString(),
      suite: 'generate-all-presentations',
      dirsCreated
    });
  });

  test('Verificar historial global', () => {
    const history = JSON.parse(fs.readFileSync(HISTORY_FILE, 'utf8'));
    const expectedProjects = scenarios.map(s => `${s.name}-${RUN_ID}`);
    expectedProjects.forEach(p => {
      expect(history.projects[p]).toBeDefined();
      expect(history.projects[p].versions.length).toBe(1);
    });
    console.log(`\n📋 Proyectos verificados en historial (RUN_ID=${RUN_ID}): ${expectedProjects.length}`);
  });
});
