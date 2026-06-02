import * as fs from 'fs';
import * as path from 'path';
import { generateHTML } from '../../.opencode/lib/presentation-helpers';

// Configuración de paths
const TEMPLATES_DIR = path.join(process.cwd(), 'templates-pack', 'templates');
const PRESENTATIONS_DIR = path.join(process.cwd(), 'presentations');
const HISTORY_FILE = path.join(PRESENTATIONS_DIR, '.history', 'index.json');

const RUN_ID = (process.env.QA_RUN_ID && process.env.QA_RUN_ID.trim())
  ? process.env.QA_RUN_ID.trim()
  : new Date().toISOString().replace(/[:.]/g, '-');

const EVIDENCE_DIR = path.join(PRESENTATIONS_DIR, '.qa-evidence');
const EVIDENCE_LATEST = path.join(EVIDENCE_DIR, 'latest.json');
const EVIDENCE_RUN = path.join(EVIDENCE_DIR, `${RUN_ID}.json`);

function appendEvidence(entry: any) {
  if (!fs.existsSync(EVIDENCE_DIR)) fs.mkdirSync(EVIDENCE_DIR, { recursive: true });
  const current = fs.existsSync(EVIDENCE_RUN)
    ? JSON.parse(fs.readFileSync(EVIDENCE_RUN, 'utf8'))
    : { runId: RUN_ID, createdAt: new Date().toISOString(), suites: {}, dirsCreated: [] as string[] };

  const suiteName = entry.suite || 'real-conversation-flow-v2';
  current.suites[suiteName] = current.suites[suiteName] || { entries: [] };
  current.suites[suiteName].entries.push(entry);
  if (entry.dirName && !current.dirsCreated.includes(entry.dirName)) current.dirsCreated.push(entry.dirName);

  fs.writeFileSync(EVIDENCE_RUN, JSON.stringify(current, null, 2), 'utf8');
  fs.writeFileSync(EVIDENCE_LATEST, JSON.stringify({ ...current, latest: true }, null, 2), 'utf8');
}

// Tipos
interface PresentationData {
  [key: string]: string | number | boolean;
}

interface ConversationStep {
  agent: string;
  user?: string;
}

interface TestScenario {
  name: string;
  description: string;
  templateIndex: number;
  conversation: ConversationStep[];
  expectedData: PresentationData;
}

// Clase que simula el agente SlideDeck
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

  // Fase 1: Selección de plantilla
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
    
    return '01-ejecutivo-comite'; // Default
  }

  // Fase 2: Recopilación de datos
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
        // Valores por defecto según el tipo
        if (placeholder.includes('DD/MM/AAAA') || placeholder.match(/^\d{2}\/\d{2}\/\d{4}$/)) {
          data[placeholder] = '24/05/2026';
        } else if (placeholder.includes('%')) {
          data[placeholder] = '85.0 %';
        } else if (placeholder.includes('Verde / Ámbar / Rojo')) {
          data[placeholder] = 'Verde';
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
        } else if (placeholder === 'A') {
          data[placeholder] = 'Opción A';
        } else if (placeholder === 'B') {
          data[placeholder] = 'Opción B';
        } else if (placeholder === 'C') {
          data[placeholder] = 'Opción C';
        } else if (placeholder === 'HH:MM') {
          data[placeholder] = '14:30';
        } else if (placeholder === 'DD/MM') {
          data[placeholder] = '24/05';
        } else {
          // Para todos los demás placeholders, usar un valor genérico
          data[placeholder] = placeholder;
        }
      }
    }
    
    this.collectedData = data;
    return data;
  }

  // Fase 3: Generación
  generatePresentation(projectName: string): any {
    const templatePath = path.join(TEMPLATES_DIR, this.selectedTemplate, 'index.html');
    
    if (!fs.existsSync(templatePath)) {
      return { error: `Plantilla no encontrada: ${templatePath}` };
    }

    // Determinar versión
    const projectHistory = this.history.projects[projectName] || { name: projectName, versions: [] };
    const versionNumber = projectHistory.versions.length + 1;

    // Crear directorio del proyecto
    const projectDir = path.join(PRESENTATIONS_DIR, `${projectName}-v${versionNumber}`);
    if (!fs.existsSync(projectDir)) {
      fs.mkdirSync(projectDir, { recursive: true });
    }

    // Generar HTML usando generateHTML de presentation.ts
    const html = generateHTML(templatePath, this.collectedData);

    // Definir rutas de archivos
    const htmlPath = path.join(projectDir, 'presentation.html');
    const dataPath = path.join(projectDir, 'data.json');
    const changelogPath = path.join(projectDir, '.changelog.md');

    // Guardar archivos
    fs.writeFileSync(htmlPath, html, 'utf8');
    fs.writeFileSync(dataPath, JSON.stringify(this.collectedData, null, 2), 'utf8');
    
    const changelogContent = `# Historial de Cambios\n\n## v${versionNumber} - ${new Date().toLocaleDateString()}\n- Presentación inicial generada\n`;
    fs.writeFileSync(changelogPath, changelogContent, 'utf8');

    // Actualizar historial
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
      message: 'Presentación generada exitosamente',
      projectName: projectName,
      version: versionNumber,
      path: htmlPath,
      dataPath: dataPath,
      changelogPath: changelogPath
    };
  }

  // Simular conversación completa
  simulateConversation(scenario: TestScenario): any {
    console.log(`\n🎬 Simulando: ${scenario.name}`);
    console.log(`📝 ${scenario.description}\n`);

    // Fase 1: Selección de plantilla
    const selectStep = scenario.conversation.find(s => s.user && 
      (s.user.toLowerCase().includes('estado') || 
       s.user.toLowerCase().includes('incidente') ||
       s.user.toLowerCase().includes('roadmap') ||
       s.user.toLowerCase().includes('propuesta') ||
       s.user.toLowerCase().includes('arquitectura') ||
       s.user.toLowerCase().includes('riesgos') ||
       s.user.toLowerCase().includes('equipos') ||
       s.user.toLowerCase().includes('despliegue')));

    if (selectStep && selectStep.user) {
      const template = this.selectTemplate(selectStep.user);
      console.log(`👤 Usuario: ${selectStep.user}`);
      console.log(`🤖 Agente: Seleccionando plantilla ${template}`);
    }

    // Fase 2: Recopilación de datos
    const templatePath = path.join(TEMPLATES_DIR, this.selectedTemplate, 'index.html');
    const placeholders = this.parsePlaceholders(templatePath);
    
    console.log(`🤖 Agente: Encontré ${placeholders.length} placeholders en la plantilla`);
    
    // Simular respuestas del usuario
    const userResponses: Record<string, string> = {};
    const dataStep = scenario.conversation.find(s => s.agent.includes('datos'));
    
    if (dataStep) {
      console.log(`🤖 Agente: ${dataStep.agent}`);
    }

    // Llenar datos del escenario
    for (const [key, value] of Object.entries(scenario.expectedData)) {
      userResponses[key] = String(value);
      console.log(`👤 Usuario: ${key}: ${value}`);
    }

    const data = this.fillData(placeholders, userResponses);
    console.log(`🤖 Agente: Datos recopilados correctamente`);

    // Fase 3: Generación
    console.log(`🤖 Agente: Generando presentación...`);
    const projectName = `${scenario.name}-${RUN_ID}`;
    const result = this.generatePresentation(projectName);
    
    if (result.success) {
      console.log(`✅ Presentación generada: ${result.path}`);
    } else {
      console.log(`❌ Error: ${result.error}`);
    }

    try {
      const dirName = result?.path ? path.basename(path.dirname(result.path)) : undefined;
      appendEvidence({
        suite: 'real-conversation-flow-v2',
        scenario: scenario.name,
        projectName,
        dirName,
        success: !!result?.success,
        timestamp: new Date().toISOString()
      });
    } catch (e) {
      // no-op
    }

    return result;
  }
}

// Nota QA: No borramos evidencia. RUN_ID evita colisiones entre ejecuciones.

// Escenarios de prueba con placeholders correctos
const testScenarios: TestScenario[] = [
  {
    name: 'comite-ejecutivo-q2',
    description: 'Presentación de estado para comité ejecutivo Q2 2026',
    templateIndex: 0,
    conversation: [
      { agent: '¿Qué necesitas presentar?', user: 'Necesito presentar el estado general del área al comité ejecutivo' },
      { agent: '¿Para quién es la presentación?', user: 'Para el comité ejecutivo de la empresa' },
      { agent: '¿Qué decisión necesitan tomar?', user: 'Aprobación del presupuesto Q3' },
      { agent: 'Necesito recopilar los datos para la plantilla' }
    ],
    expectedData: {
      'Área / Jefatura': 'Jefatura de Aplicaciones',
      'Título de la presentación': 'Reporte de Estado Q2 2026',
      'Subtítulo descriptivo de la presentación': 'Avances, riesgos y decisiones requeridas',
      'Periodo evaluado': 'Q2 2026',
      'DD/MM/AAAA': '24/05/2026',
      'Clasificación del documento': 'Confidencial',
      'Nombre de presentación': 'Reporte Q2',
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
    description: 'Post-mortem de incidente en sistema de pagos',
    templateIndex: 2,
    conversation: [
      { agent: '¿Qué necesitas presentar?', user: 'Un incidente grave que tuvimos en el sistema de pagos' },
      { agent: '¿Para quién es la presentación?', user: 'Para el equipo técnico y gerencia' },
      { agent: '¿Qué decisión necesitan tomar?', user: 'Implementar medidas preventivas' },
      { agent: 'Necesito recopilar los datos para la plantilla' }
    ],
    expectedData: {
      'Título del incidente': 'Caída del Sistema de Pagos - Mayo 2026',
      'Sistema / Aplicación afectado': 'Sistema de Pagos en Línea',
      'Fecha y hora del incidente': '15/05/2026 14:30',
      'Duración total del incidente': '4 horas 30 minutos',
      'Impacto': 'Pérdida de $50,000 en transacciones',
      'Severidad': 'Crítica',
      'Causa raíz': 'Fallo en base de datos por falta de espacio en disco',
      'Acciones correctivas': 'Implementar monitoreo de espacio y alertas automáticas',
      'Responsable de seguimiento': 'Equipo de Infraestructura',
      'Fecha de implementación': '30/05/2026'
    }
  },
  {
    name: 'roadmap-transformacion-digital',
    description: 'Roadmap de proyecto de transformación digital',
    templateIndex: 1,
    conversation: [
      { agent: '¿Qué necesitas presentar?', user: 'El avance del roadmap de transformación digital' },
      { agent: '¿Para quién es la presentación?', user: 'Para stakeholders del proyecto' },
      { agent: '¿Qué decisión necesitan tomar?', user: 'Priorización de fases del proyecto' },
      { agent: 'Necesito recopilar los datos para la plantilla' }
    ],
    expectedData: {
      'Nombre del proyecto': 'Transformación Digital 2026',
      'Patrocinador': 'CEO - Juan Pérez',
      'Líder del proyecto': 'María González',
      'Fecha de inicio': '01/01/2026',
      'Fecha estimada de cierre': '31/12/2026',
      'Presupuesto total': '$2,500,000 USD',
      'Avance general': '45%',
      'Fase actual': 'Fase 2 - Migración de sistemas legacy',
      'Principales logros': 'Migración de 3 sistemas críticos completada',
      'Próximos hitos': 'Migración de sistema de RRHH en junio',
      'Riesgos activos': 'Resistencia al cambio en áreas operativas',
      'Recursos necesarios': '2 arquitectos cloud, 3 desarrolladores senior'
    }
  },
  {
    name: 'propuesta-cloud-aws',
    description: 'Business case para migración a AWS',
    templateIndex: 3,
    conversation: [
      { agent: '¿Qué necesitas presentar?', user: 'Una propuesta de migración a AWS' },
      { agent: '¿Para quién es la presentación?', user: 'Para el comité de inversiones' },
      { agent: '¿Qué decisión necesitan tomar?', user: 'Aprobación de inversión en cloud' },
      { agent: 'Necesito recopilar los datos para la plantilla' }
    ],
    expectedData: {
      'Título de la propuesta': 'Migración a AWS - Business Case',
      'Solicitante': 'Jefatura de Infraestructura',
      'Fecha de presentación': '24/05/2026',
      'Inversión solicitada': '$500,000 USD',
      'ROI esperado': '35% en 3 años',
      'Periodo de retorno': '18 meses',
      'Beneficios clave': 'Reducción de costos operativos 40%, escalabilidad mejorada',
      'Riesgos principales': 'Dependencia de proveedor, curva de aprendizaje',
      'Alternativas consideradas': 'Azure, Google Cloud, Data Center propio',
      'Recomendación': 'Migración gradual a AWS con piloto en 3 aplicaciones'
    }
  },
  {
    name: 'riesgos-proyecto-sap',
    description: 'Análisis de riesgos del proyecto SAP',
    templateIndex: 5,
    conversation: [
      { agent: '¿Qué necesitas presentar?', user: 'Los riesgos del proyecto de implementación SAP' },
      { agent: '¿Para quién es la presentación?', user: 'Para el comité de riesgos' },
      { agent: '¿Qué decisión necesitan tomar?', user: 'Aprobación de plan de mitigación' },
      { agent: 'Necesito recopilar los datos para la plantilla' }
    ],
    expectedData: {
      'Nombre del proyecto': 'Implementación SAP S/4HANA',
      'Responsable de riesgos': 'Carlos López',
      'Fecha de análisis': '24/05/2026',
      'Total de riesgos identificados': '12',
      'Riesgos críticos': '3',
      'Riesgos altos': '4',
      'Riesgos medios': '3',
      'Riesgos bajos': '2',
      'Riesgo principal': 'Resistencia al cambio en usuarios finales',
      'Plan de mitigación principal': 'Programa de capacitación intensivo y change management',
      'Presupuesto para mitigación': '$150,000 USD',
      'Fecha de revisión': '15/06/2026'
    }
  },
  {
    name: 'equipos-squads-agiles',
    description: 'Reorganización de equipos en squads ágiles',
    templateIndex: 6,
    conversation: [
      { agent: '¿Qué necesitas presentar?', user: 'La reorganización de equipos en squads ágiles' },
      { agent: '¿Para quién es la presentación?', user: 'Para RRHH y gerencia general' },
      { agent: '¿Qué decisión necesitan tomar?', user: 'Aprobación de nueva estructura organizacional' },
      { agent: 'Necesito recopilar los datos para la plantilla' }
    ],
    expectedData: {
      'Nombre de la iniciativa': 'Transformación Ágil - Squads',
      'Patrocinador': 'CTO - Ana Martínez',
      'Líder de transformación': 'Roberto Sánchez',
      'Fecha de implementación': '01/06/2026',
      'Número de squads': '8',
      'Personas involucradas': '64',
      'Estructura actual': 'Equipos funcionales separados',
      'Estructura objetivo': 'Squads cross-funcionales autónomos',
      'Beneficios esperados': 'Reducción time-to-market 50%, mejora en satisfacción del equipo',
      'Riesgos de la transición': 'Pérdida temporal de productividad, conflictos de prioridades',
      'Plan de comunicación': 'Town halls semanales, workshops de capacitación',
      'Métricas de éxito': 'Velocidad del equipo, satisfacción del empleado, time-to-market'
    }
  },
  {
    name: 'rollout-migracion-cloud',
    description: 'Plan de rollout para migración a cloud',
    templateIndex: 7,
    conversation: [
      { agent: '¿Qué necesitas presentar?', user: 'El plan de rollout para la migración a cloud' },
      { agent: '¿Para quién es la presentación?', user: 'Para el comité técnico' },
      { agent: '¿Qué decisión necesitan tomar?', user: 'Aprobación del plan de despliegue' },
      { agent: 'Necesito recopilar los datos para la plantilla' }
    ],
    expectedData: {
      'Nombre del despliegue': 'Migración Cloud - Fase 1',
      'Responsable del despliegue': 'Equipo de Infraestructura',
      'Fecha planificada': '01/07/2026',
      'Ventana de mantenimiento': 'Sábado 02:00 - 08:00',
      'Sistemas afectados': 'Sistema de Pagos, CRM, ERP',
      'Rollback plan': 'Restauración desde backup en menos de 2 horas',
      'Criterios de éxito': 'Zero downtime, todas las APIs respondiendo',
      'Equipo asignado': '5 ingenieros cloud, 2 DBAs, 1 arquitecto',
      'Comunicación previa': 'Notificación a usuarios 72 horas antes',
      'Monitoreo post-despliegue': 'Dashboard en tiempo real por 48 horas',
      'Lecciones aprendidas anteriores': 'Necesidad de pruebas de carga más robustas',
      'Próximo despliegue': 'Fase 2 - Migración de datos históricos'
    }
  }
];

// Suite de pruebas E2E reales
describe('E2E Real - SlideDeck Agent Conversational Flow', () => {
  let agent: SlideDeckAgent;

  beforeEach(() => {
    agent = new SlideDeckAgent();
  });

  test('Escenario 1: Comité Ejecutivo Q2 - Flujo completo', () => {
    const scenario = testScenarios[0];
    const result = agent.simulateConversation(scenario);

    // Verificar que la presentación se generó
    expect(result.success).toBe(true);
    expect(result.version).toBe(1);
    expect(result.path).toContain('comite-ejecutivo-q2');

    // Verificar que los archivos existen
    expect(fs.existsSync(result.path)).toBe(true);
    expect(fs.existsSync(result.dataPath)).toBe(true);
    expect(fs.existsSync(result.changelogPath)).toBe(true);

    // Verificar contenido del HTML
    const html = fs.readFileSync(result.path, 'utf8');
    
    // Verificar que los datos proporcionados están en el HTML
    // Nota: Algunos placeholders pueden tener HTML interno como [Título de la<br/>presentación]
    expect(html).toContain('Jefatura de Aplicaciones');
    expect(html).toContain('24/05/2026');
    expect(html).toContain('Q2 2026');
    expect(html).toContain('Reporte Q2');

    // Verificar data.json
    const data = JSON.parse(fs.readFileSync(result.dataPath, 'utf8'));
    expect(data['Área / Jefatura']).toBe('Jefatura de Aplicaciones');
    expect(data['Periodo evaluado']).toBe('Q2 2026');

    // Verificar changelog
    const changelog = fs.readFileSync(result.changelogPath, 'utf8');
    expect(changelog).toContain('v1');
    expect(changelog).toContain('Presentación inicial generada');

    console.log(`✅ Escenario 1 completado: ${result.path}`);
  });

  test('Escenario 2: Incidente Pagos Mayo - Flujo completo', () => {
    const scenario = testScenarios[1];
    const result = agent.simulateConversation(scenario);

    expect(result.success).toBe(true);
    expect(fs.existsSync(result.path)).toBe(true);

    const html = fs.readFileSync(result.path, 'utf8');
    // Verificar que el HTML es válido
    expect(html).toContain('<!doctype html>');
    expect(html).toContain('</html>');

    console.log(`✅ Escenario 2 completado: ${result.path}`);
  });

  test('Escenario 3: Roadmap Transformación Digital - Flujo completo', () => {
    const scenario = testScenarios[2];
    const result = agent.simulateConversation(scenario);

    expect(result.success).toBe(true);
    expect(fs.existsSync(result.path)).toBe(true);

    const html = fs.readFileSync(result.path, 'utf8');
    // Verificar que el HTML es válido
    expect(html).toContain('<!doctype html>');
    expect(html).toContain('</html>');

    console.log(`✅ Escenario 3 completado: ${result.path}`);
  });

  test('Escenario 4: Propuesta Cloud AWS - Flujo completo', () => {
    const scenario = testScenarios[3];
    const result = agent.simulateConversation(scenario);

    expect(result.success).toBe(true);
    expect(fs.existsSync(result.path)).toBe(true);

    const html = fs.readFileSync(result.path, 'utf8');
    // Verificar que el HTML es válido
    expect(html).toContain('<!doctype html>');
    expect(html).toContain('</html>');

    console.log(`✅ Escenario 4 completado: ${result.path}`);
  });

  test('Escenario 5: Riesgos Proyecto SAP - Flujo completo', () => {
    const scenario = testScenarios[4];
    const result = agent.simulateConversation(scenario);

    expect(result.success).toBe(true);
    expect(fs.existsSync(result.path)).toBe(true);

    const html = fs.readFileSync(result.path, 'utf8');
    // Verificar que el HTML es válido
    expect(html).toContain('<!doctype html>');
    expect(html).toContain('</html>');

    console.log(`✅ Escenario 5 completado: ${result.path}`);
  });

  test('Escenario 6: Equipos Squads Ágiles - Flujo completo', () => {
    const scenario = testScenarios[5];
    const result = agent.simulateConversation(scenario);

    expect(result.success).toBe(true);
    expect(fs.existsSync(result.path)).toBe(true);

    const html = fs.readFileSync(result.path, 'utf8');
    // Verificar que el HTML es válido
    expect(html).toContain('<!doctype html>');
    expect(html).toContain('</html>');

    console.log(`✅ Escenario 6 completado: ${result.path}`);
  });

  test('Escenario 7: Rollout Migración Cloud - Flujo completo', () => {
    const scenario = testScenarios[6];
    const result = agent.simulateConversation(scenario);

    expect(result.success).toBe(true);
    expect(fs.existsSync(result.path)).toBe(true);

    const html = fs.readFileSync(result.path, 'utf8');
    // Verificar que el HTML es válido
    expect(html).toContain('<!doctype html>');
    expect(html).toContain('</html>');

    // Verificar que los datos proporcionados están en el HTML
    // (al menos los que coinciden con placeholders de la plantilla)
    expect(html).toContain('24/05/2026'); // Fecha siempre se reemplaza

    console.log(`✅ Escenario 7 completado: ${result.path}`);
  });

  test('Verificar historial global actualizado', () => {
    // Verificar que el historial se actualizó correctamente
    expect(fs.existsSync(HISTORY_FILE)).toBe(true);

    const history = JSON.parse(fs.readFileSync(HISTORY_FILE, 'utf8'));
    const expectedProjects = testScenarios.map(s => `${s.name}-${RUN_ID}`);
    expectedProjects.forEach(p => {
      expect(history.projects[p]).toBeDefined();
      expect(history.projects[p].versions.length).toBeGreaterThanOrEqual(1);
    });

    console.log('✅ Historial global verificado correctamente');
  });

  test('Verificar estructura de directorios', () => {
    // Verificar que se crearon los directorios de presentaciones
    for (const scenario of testScenarios) {
      const projectDir = path.join(PRESENTATIONS_DIR, `${scenario.name}-${RUN_ID}-v1`);
      expect(fs.existsSync(projectDir)).toBe(true);

      // Verificar archivos dentro del directorio
      const files = fs.readdirSync(projectDir);
      expect(files).toContain('presentation.html');
      expect(files).toContain('data.json');
      expect(files).toContain('.changelog.md');
    }

    console.log('✅ Estructura de directorios verificada');
  });

  test('Verificar que los HTML son válidos', () => {
    for (const scenario of testScenarios) {
      const projectDir = path.join(PRESENTATIONS_DIR, `${scenario.name}-${RUN_ID}-v1`);
      const htmlPath = path.join(projectDir, 'presentation.html');
      
      if (fs.existsSync(htmlPath)) {
        const html = fs.readFileSync(htmlPath, 'utf8');
        
        // Verificar estructura HTML básica
        expect(html).toContain('<!doctype html>');
        expect(html).toContain('<html');
        expect(html).toContain('</html>');
        expect(html).toContain('<head>');
        expect(html).toContain('<body>');
        
        // Verificar que tiene slides
        expect(html).toContain('class="slide"');
        expect(html).toContain('class="deck"');
      }
    }

    console.log('✅ HTMLs válidos verificados');
  });
});

// Suite de pruebas de versionado
describe('E2E Real - Versioning Flow', () => {
  test('Crear múltiples versiones del mismo proyecto', () => {
    const agent1 = new SlideDeckAgent();
    const scenario = testScenarios[0];

    // Crear una versión (puede no ser la 1 si hay evidencia persistente)
    const result1 = agent1.simulateConversation(scenario);
    expect(result1.success).toBe(true);
    expect(result1.version).toBeGreaterThanOrEqual(1);

    // Crear versión 2 con datos actualizados
    const agent2 = new SlideDeckAgent();
    const scenarioV2 = {
      ...scenario,
      expectedData: {
        ...scenario.expectedData,
        'Periodo evaluado': 'Q3 2026',
        'Mensaje ejecutivo de una línea sobre el periodo': 'Nuevo récord de productividad'
      }
    };

    const result2 = agent2.simulateConversation(scenarioV2);
    expect(result2.success).toBe(true);
    expect(result2.version).toBe(result1.version + 1);

    // Verificar que ambas versiones existen
    expect(fs.existsSync(result1.path)).toBe(true);
    expect(fs.existsSync(result2.path)).toBe(true);

    // Verificar que la v1 no cambió
    const htmlV1 = fs.readFileSync(result1.path, 'utf8');
    expect(htmlV1).toContain('Q2 2026');

    // Verificar que la v2 tiene los nuevos datos
    const htmlV2 = fs.readFileSync(result2.path, 'utf8');
    expect(htmlV2).toContain('Q3 2026');

    console.log('✅ Versionado verificado: v1 y v2 creadas correctamente');
  });
});

// Suite de pruebas de validación de HTML
describe('E2E Real - HTML Validation', () => {
  test('HTML generado es válido y navegable', () => {
    const agent = new SlideDeckAgent();
    const scenario = testScenarios[0];
    const result = agent.simulateConversation(scenario);

    const html = fs.readFileSync(result.path, 'utf8');

    // Verificar estructura HTML básica
    expect(html).toContain('<!doctype html>');
    expect(html).toContain('<html');
    expect(html).toContain('</html>');
    expect(html).toContain('<head>');
    expect(html).toContain('</head>');
    expect(html).toContain('<body>');
    expect(html).toContain('</body>');

    // Verificar que tiene slides
    expect(html).toContain('class="slide"');
    expect(html).toContain('class="deck"');

    // Verificar que tiene estilos
    expect(html).toContain('class="kpi"');
    expect(html).toContain('class="chip"');

    console.log('✅ HTML válido verificado');
  });
});
