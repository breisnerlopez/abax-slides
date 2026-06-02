import * as fs from 'fs';
import * as path from 'path';
import { generateHTML, validateHTML } from '../../.opencode/lib/presentation-helpers';

describe('Sesión real interactiva — Capacitaciones en IA', () => {
  test('genera presentación end-to-end con tema graphite y defaults silenciosos', () => {
    const data: Record<string, string> = {
      "Tema": "theme-graphite",
      "Título de la<br/>presentación": "Capacitaciones en IA",
      "Subtítulo descriptivo de la presentación": "Expandir el uso efectivo de la IA en más equipos",
      "Nombre de presentación": "Capacitaciones en IA",
      "Nombre de iniciativa": "Plan de capacitación en IA",
      "Sponsor": "Ian Villacorta — Gerente de Integraciones",
      "Área sponsor": "Integraciones",
      "Área / Jefatura": "Integraciones",
      "Área / Equipo": "Integraciones",
      "Área": "Integraciones",
      "Áreas / equipos": "Squads de Integraciones, POS, Operaciones",
      "DD/MM/AAAA": "26/05/2026",
      "Clasificación del documento": "Confidencial — Uso interno",
      "Problema principal en una línea": "Escasa adopción de IA en el día a día de los equipos",
      "Problema principal": "Adopción dispersa y limitada de herramientas de IA",
      "Frase ejecutiva que captura el problema central — la razón por la que existe esta propuesta.":
        "El uso de IA en la organización está concentrado en pocas personas y sin un proceso formal de capacitación, lo que limita su impacto en la operación diaria.",
      "Problema 1": "No existe un flujo estandarizado de capacitación para adoptar IA",
      "Problema 2": "El conocimiento práctico está concentrado en muy pocas personas",
      "Problema 3": "Acceso limitado a herramientas — no todos los equipos cuentan con licencias activas",
      "Dato / señal / caso de ejemplo que evidencia el problema":
        "Solo el equipo POS ha desplegado agentes en producción; el resto de squads aún no tienen acceso ni training formal",
      "Impacto operativo o de negocio": "Pérdida de eficiencia en tareas repetitivas que podrían automatizarse",
      "Impacto operativo": "Avance más lento en calidad, tiempo y forma de los entregables",
      "Impacto en carga operativa": "Sobrecarga en equipos por trabajo manual evitable",
      "Impacto en experiencia": "Tiempos de atención largos y calidad variable para usuarios internos y externos",
      "Impacto en continuidad / control": "Riesgo de rezago competitivo y falta de control sobre el uso de IA en producción",
      "Impacto técnico": "Falta de estandarización en agentes y prompts críticos",
      "Impacto negativo": "Capacidad operativa subóptima vs. potencial real",
      "Impacto resumido": "Limitado",
      "Impacto": "Alto",
      "Costo estimado actual": "Alto — pendiente de cuantificación formal",
      "Costo estimado": "Bajo (interno, sin proveedor externo)",
      "Objetivo específico 1 — concreto, medible, con horizonte temporal.":
        "Capacitar al 80% de los squads de Integraciones en uso práctico de IA antes del 31/12/2026",
      "Objetivo específico 2 — concreto, medible, con horizonte temporal.":
        "Desplegar al menos 1 agente productivo por squad para el cierre de Q4 2026",
      "Objetivo específico 3 — concreto, medible, con horizonte temporal.":
        "Reducir 40% el tiempo dedicado a tareas repetitivas medibles en los squads capacitados",
      "Solución propuesta en una línea": "Plan interno de capacitación en IA basado en el modelo validado por el equipo POS",
      "Solución propuesta": "Plan de capacitación interno en 3 etapas",
      "Descripción de la solución, en una o dos líneas":
        "Programa estructurado de workshops semanales, mentorías 1:1 con embajadores del equipo POS y un repositorio compartido de agentes y prompts validados.",
      "Síntesis técnica de la solución — el componente o cambio principal que la hace funcionar.":
        "Embajadores internos del equipo POS replican prácticas validadas, soportados por un repositorio versionado de agentes con métricas de uso por squad.",
      "Beneficio principal": "Multiplicar la capacidad operativa sin crecer en headcount, mediante el uso disciplinado de IA",
      "Beneficio esperado": "Equipos autónomos en el uso productivo de IA con métricas claras de adopción",
      "Iniciativa": "Plan interno POS",
      "Dimensión 1": "Costo",
      "Dimensión 2": "Tiempo a valor",
      "Costo": "Bajo",
      "Equipo": "POS + Integraciones",
      "Equipo / esfuerzo / proveedor": "Equipo interno · embajadores POS",
      "Ventaja": "Capitaliza conocimiento validado · costo bajo · rápido inicio",
      "Desventaja": "Requiere disciplina de los embajadores para sostener el ritmo",
      "Métrica de referencia": "% de squads con al menos 1 agente productivo",
      "Beneficio 1": "Aumento de productividad operativa",
      "Beneficio 2": "Reducción de tiempos en tareas repetitivas",
      "Beneficio 3": "Mayor calidad y consistencia por validación automatizada",
      "Beneficio 4": "Escalamiento sin crecer en headcount",
      "Indicador": "% squads activos en IA",
      "Indicador / meta": "80% squads activos en Q4 2026",
      "Meta": "80%",
      "Meta esperada": "80% squads capacitados",
      "Método": "Encuesta trimestral + métricas de uso",
      "##": "6",
      "$": "Bajo",
      "$$": "Medio",
      "ROI / horizonte": "ROI esperado en 6 meses",
      "Análisis / diseño": "Definir currículo, identificar embajadores, mapear casos de uso por squad",
      "Construcción / configuración": "Producción de material, configuración del repositorio de agentes, onboarding de embajadores",
      "Piloto / primera fase / MVP": "Piloto con 2 squads piloto (POS + Integraciones core)",
      "Piloto / validación": "Validación de currículo con squads piloto antes de rollout amplio",
      "Despliegue / cierre": "Rollout a squads restantes y handover de embajadores",
      "Actividades de la fase": "Talleres, mentorías, documentación, validación con casos reales",
      "Responsable": "Ian Villacorta",
      "Entregable": "Currículo + repositorio + métricas de adopción por squad",
      "Duración": "6 meses",
      "Lo que no se incluye en esta fase": "Adquisición de herramientas externas o licencias adicionales",
      "Dependencias principales": "Acceso a licencias de IA para todos los squads, disponibilidad de embajadores del equipo POS",
      "Riesgo 1": "Baja participación de squads en talleres",
      "Riesgo 2": "Conocimiento concentrado se pierde si embajadores cambian de equipo",
      "Riesgo 3": "Calidad inconsistente de prompts/agentes desplegados",
      "Riesgo 4": "Acceso a herramientas no se aprovisiona a tiempo",
      "Mitigación": "Respaldo gerencial + métricas semanales + pareo de embajadores secundarios",
      "Nombre": "Capacitaciones en IA",
      "Nivel de prioridad solicitado": "Alta — habilitador transversal de productividad",
      "Acción inmediata": "Aprobar inicio inmediato y asignar 2 squads piloto para junio 2026"
    };

    const templatePath = '/workspace/abax-slides/templates-pack/templates/04-propuesta-business-case/index.html';
    const html = generateHTML(templatePath, data);

    // 1) HTML válido
    expect(validateHTML(html)).toBe(true);

    // 2) Tema graphite aplicado al body real
    const bodyTagAfterHead = html.split('</head>')[1]?.match(/<body[^>]*>/)?.[0];
    const bodyClass = bodyTagAfterHead?.match(/class="([^"]+)"/)?.[1];
    expect(bodyClass).toBe('theme-graphite');

    // 3) Contenido clave inyectado
    expect(html).toContain('Capacitaciones en IA');
    expect(html).toContain('Ian Villacorta');
    expect(html).toContain('26/05/2026');
    expect(html).toContain('Plan interno de capacitación en IA');

    // 4) Defaults de títulos preservados
    expect(html).toContain('>Problema actual<');
    expect(html).toContain('>Solución propuesta<');
    expect(html).toContain('>Decisión requerida<');

    // 5) Sin placeholders sobrantes en el body (excluyendo CSS inlineado y JS)
    const bodyPart = html
      .split('</head>')[1]
      ?.replace(/<style[\s\S]*?<\/style>/g, '')
      ?.replace(/<script[\s\S]*?<\/script>/g, '') ?? '';
    const leftover = bodyPart.match(/\[[^\]]+\]/g)?.filter(p => {
      const c = p.slice(1, -1);
      if (c.startsWith('data-')) return false;
      if (c.includes('=')) return false;
      if (c.match(/^\d+\.?\d*$/)) return false;
      if (c === 'idx') return false;
      return true;
    });
    expect(leftover ?? []).toEqual([]);

    // 6) Escribir el resultado a disk (simulando handleGenerate)
    const projectDir = '/workspace/abax-slides/presentations/capacitaciones-ia-v1';
    fs.mkdirSync(projectDir, { recursive: true });
    fs.writeFileSync(path.join(projectDir, 'presentation.html'), html, 'utf8');
    fs.writeFileSync(path.join(projectDir, 'data.json'), JSON.stringify(data, null, 2), 'utf8');
    fs.writeFileSync(
      path.join(projectDir, '.changelog.md'),
      `# Historial de Cambios\n\n## v1 - 26/05/2026\n- Presentación inicial generada desde sesión interactiva real\n- Tema: graphite\n- Sponsor: Ian Villacorta\n`,
      'utf8'
    );

    expect(fs.existsSync(path.join(projectDir, 'presentation.html'))).toBe(true);
    console.log(`\n✅ Presentación generada en: ${projectDir}/presentation.html`);
    console.log(`   Tamaño: ${(html.length / 1024).toFixed(1)} KB`);
  });
});
