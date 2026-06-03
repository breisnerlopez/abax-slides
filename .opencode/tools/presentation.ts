// Tool: presentation
// Genera, lista, obtiene y compara presentaciones ejecutivas.
// Solo este archivo contiene el default export `tool(...)`; las helpers
// viven en presentation-helpers.ts para que OpenCode no las registre
// como tools individuales.

import { tool } from "@opencode-ai/plugin";
import * as fs from "fs";
import * as path from "path";
import {
  ensureHistoryFile,
  loadHistory,
  saveHistory,
  getProjectHistory,
  determineNextVersion,
  createProjectDir,
  generateHTMLWithWarnings,
  validateHTML,
  isValidProjectName,
  isInsideDir,
  assessOverflowRisk,
  TEMPLATES_DIR,
  type PresentationData,
  type VersionData,
} from "../lib/presentation-helpers";

const z = tool.schema;

ensureHistoryFile();

export default tool({
  description:
    "Genera, lista, obtiene, compara, previsualiza, valida y consulta el " +
    "diccionario de placeholders de presentaciones ejecutivas. " +
    "action=generate requiere projectName, templatePath y data (JSON string). " +
    "action=preview es como generate pero no escribe a disco. " +
    "action=open devuelve la ruta absoluta al HTML de una versión. " +
    "action=prefill devuelve el data.json de una versión para editarla. " +
    "action=dictionary devuelve el diccionario de placeholders (concepto, " +
    "tipo, ejemplos) de una plantilla. " +
    "action=validate abre el HTML con un navegador headless y mide el " +
    "overflow real de cada slide (más preciso que la heurística pero más lento).",
  args: {
    action: z
      .enum([
        "generate",
        "list",
        "get",
        "diff",
        "preview",
        "open",
        "prefill",
        "dictionary",
        "validate",
      ])
      .describe("Acción a realizar"),
    projectName: z
      .string()
      .optional()
      .describe("Nombre del proyecto (requerido para generate, get, diff, preview, open, prefill)"),
    templatePath: z
      .string()
      .optional()
      .describe("Ruta absoluta a la plantilla HTML (requerido para generate, preview y dictionary)"),
    data: z
      .string()
      .optional()
      .describe("JSON string con los datos para reemplazar placeholders (requerido para generate y preview)"),
    version: z
      .number()
      .optional()
      .describe("Número de versión (opcional; usa la última si se omite)"),
  },
  async execute(args) {
    const { action, projectName, templatePath, data, version } = args;
    switch (action) {
      case "generate":
        return handleGenerate({ projectName, templatePath, data });
      case "list":
        return handleList();
      case "get":
        return handleGet({ projectName, version });
      case "diff":
        return handleDiff({ projectName, version });
      case "preview":
        return handlePreview({ projectName, templatePath, data });
      case "open":
        return handleOpen({ projectName, version });
      case "prefill":
        return handlePrefill({ projectName, version });
      case "dictionary":
        return handleDictionary({ templatePath });
      case "validate":
        return handleValidate({ projectName, version });
    }
  },
});

function toResult(payload: unknown) {
  const text = typeof payload === "string" ? payload : JSON.stringify(payload, null, 2);
  const metadata =
    typeof payload === "object" && payload !== null
      ? (payload as Record<string, unknown>)
      : undefined;
  return { output: text, metadata };
}

function handleGenerate(params: { projectName?: string; templatePath?: string; data?: string }) {
  try {
    if (!params.projectName || !params.templatePath || !params.data) {
      return toResult({ error: "Faltan parámetros requeridos: projectName, templatePath, data" });
    }
    if (!isValidProjectName(params.projectName)) {
      return toResult({
        error:
          "projectName inválido: usa kebab-case (a-z, 0-9, '-'), entre 1 y 50 caracteres, " +
          "sin empezar ni terminar con '-'",
      });
    }
    if (!isInsideDir(params.templatePath, TEMPLATES_DIR)) {
      return toResult({
        error: `templatePath debe estar dentro de ${TEMPLATES_DIR}`,
      });
    }
    if (!fs.existsSync(params.templatePath)) {
      return toResult({ error: `Plantilla no encontrada: ${params.templatePath}` });
    }

    let parsedData: PresentationData;
    try {
      parsedData = JSON.parse(params.data);
    } catch {
      return toResult({ error: "Datos no son un JSON válido" });
    }
    if (typeof parsedData !== "object" || parsedData === null || Array.isArray(parsedData)) {
      return toResult({ error: "Datos deben ser un objeto JSON (no array, no primitivo)" });
    }

    const history = loadHistory();
    const projectHistory = getProjectHistory(history, params.projectName);
    const versionNumber = determineNextVersion(projectHistory.versions);
    const projectDir = createProjectDir(params.projectName, versionNumber);

    const templateDir = path.dirname(params.templatePath);
    const assetsDir = path.join(templateDir, "assets");
    if (fs.existsSync(assetsDir)) {
      fs.cpSync(assetsDir, path.join(projectDir, "assets"), { recursive: true });
    }

    const { html, warnings } = generateHTMLWithWarnings(params.templatePath, parsedData);
    if (!validateHTML(html)) return toResult({ error: "HTML generado no es válido" });

    const htmlPath = path.join(projectDir, "presentation.html");
    const dataPath = path.join(projectDir, "data.json");
    const changelogPath = path.join(projectDir, ".changelog.md");

    fs.writeFileSync(htmlPath, html, "utf8");
    fs.writeFileSync(dataPath, params.data, "utf8");
    fs.writeFileSync(
      changelogPath,
      `# Historial de Cambios\n\n## v${versionNumber} - ${new Date().toLocaleDateString()}\n- Presentación inicial generada\n`,
      "utf8"
    );

    projectHistory.versions.push({
      version: versionNumber,
      timestamp: new Date().toISOString(),
      data: parsedData,
      templatePath: params.templatePath,
      htmlPath,
    });
    saveHistory(history);

    const slideRisks = assessOverflowRisk(html);
    const overflowSlides = slideRisks.filter((s) => s.level !== "ok");

    return toResult({
      success: true,
      message: "Presentación generada exitosamente",
      projectName: params.projectName,
      version: versionNumber,
      path: htmlPath,
      warnings,
      overflowRisk: {
        slidesAtRisk: overflowSlides.length,
        totalSlides: slideRisks.length,
        details: overflowSlides,
      },
      dataPath,
      changelogPath,
    });
  } catch (error) {
    return toResult({ error: `Error al generar presentación: ${(error as Error).message}` });
  }
}

function handleList() {
  try {
    const history = loadHistory();
    const projects = Object.keys(history.projects).map((key) => {
      const project = history.projects[key];
      const latest = project.versions[project.versions.length - 1];
      return {
        name: project.name,
        versions: project.versions.length,
        latestVersion: latest ? latest.version : 0,
        lastUpdated: latest ? latest.timestamp : null,
      };
    });
    return toResult({ success: true, projects, total: projects.length });
  } catch (error) {
    return toResult({ error: `Error al listar presentaciones: ${(error as Error).message}` });
  }
}

function handleGet(params: { projectName?: string; version?: number }) {
  try {
    if (!params.projectName) return toResult({ error: "Se requiere projectName" });
    const history = loadHistory();
    const project = history.projects[params.projectName];
    if (!project) return toResult({ error: `Proyecto no encontrado: ${params.projectName}` });

    const versionData =
      params.version !== undefined
        ? project.versions.find((v) => v.version === params.version)
        : project.versions[project.versions.length - 1];

    if (!versionData)
      return toResult({ error: `No hay versiones disponibles para el proyecto ${params.projectName}` });

    let htmlContent = "";
    let dataContent = "";
    let changelogContent = "";
    try { htmlContent = fs.readFileSync(versionData.htmlPath, "utf8"); } catch { /* ignore */ }
    try { dataContent = fs.readFileSync(path.join(path.dirname(versionData.htmlPath), "data.json"), "utf8"); } catch { /* ignore */ }
    try { changelogContent = fs.readFileSync(path.join(path.dirname(versionData.htmlPath), ".changelog.md"), "utf8"); } catch { /* ignore */ }

    return toResult({
      success: true,
      project: {
        name: project.name,
        version: versionData.version,
        timestamp: versionData.timestamp,
        templatePath: versionData.templatePath,
        data: versionData.data,
        htmlPath: versionData.htmlPath,
        htmlContent,
        dataContent,
        changelogContent,
      },
    });
  } catch (error) {
    return toResult({ error: `Error al obtener presentación: ${(error as Error).message}` });
  }
}

async function handleValidate(params: { projectName?: string; version?: number }) {
  try {
    if (!params.projectName) return toResult({ error: "Se requiere projectName" });
    const history = loadHistory();
    const project = history.projects[params.projectName];
    if (!project) return toResult({ error: `Proyecto no encontrado: ${params.projectName}` });

    const versionData =
      params.version !== undefined
        ? project.versions.find((v) => v.version === params.version)
        : project.versions[project.versions.length - 1];

    if (!versionData) {
      return toResult({ error: `No hay versiones disponibles para ${params.projectName}` });
    }

    const { validateWithBrowser } = await import("../lib/presentation-validator");
    const result = await validateWithBrowser(versionData.htmlPath);

    if (!result.success) {
      return toResult({
        success: false,
        error: result.error,
        durationMs: result.durationMs,
      });
    }

    return toResult({
      success: true,
      projectName: project.name,
      version: versionData.version,
      htmlPath: versionData.htmlPath,
      totalSlides: result.totalSlides,
      slidesWithOverflow: result.slidesWithOverflow,
      overflowing: result.details.filter((d) => d.hasOverflow),
      durationMs: result.durationMs,
    });
  } catch (error) {
    return toResult({ error: `Error en validación: ${(error as Error).message}` });
  }
}

function handleDictionary(params: { templatePath?: string }) {
  try {
    if (!params.templatePath) {
      return toResult({ error: "Se requiere templatePath" });
    }
    if (!isInsideDir(params.templatePath, TEMPLATES_DIR)) {
      return toResult({
        error: `templatePath debe estar dentro de ${TEMPLATES_DIR}`,
      });
    }
    if (!fs.existsSync(params.templatePath)) {
      return toResult({ error: `Plantilla no encontrada: ${params.templatePath}` });
    }
    const dictPath = path.join(path.dirname(params.templatePath), "dictionary.json");
    if (!fs.existsSync(dictPath)) {
      return toResult({
        error: `No hay diccionario para esta plantilla (${dictPath}). ` +
          "Cae al modo legacy: pregunta placeholder por placeholder.",
        dictionaryPath: dictPath,
        hasDictionary: false,
      });
    }
    let dict: unknown;
    try {
      dict = JSON.parse(fs.readFileSync(dictPath, "utf8"));
    } catch (e) {
      return toResult({
        error: `Diccionario inválido (no es JSON): ${(e as Error).message}`,
        dictionaryPath: dictPath,
      });
    }
    return toResult({
      success: true,
      hasDictionary: true,
      dictionaryPath: dictPath,
      dictionary: dict,
    });
  } catch (error) {
    return toResult({ error: `Error al cargar diccionario: ${(error as Error).message}` });
  }
}

function handlePreview(params: { projectName?: string; templatePath?: string; data?: string }) {
  try {
    if (!params.templatePath || !params.data) {
      return toResult({ error: "Faltan parámetros requeridos: templatePath, data" });
    }
    if (!isInsideDir(params.templatePath, TEMPLATES_DIR)) {
      return toResult({ error: `templatePath debe estar dentro de ${TEMPLATES_DIR}` });
    }
    if (!fs.existsSync(params.templatePath)) {
      return toResult({ error: `Plantilla no encontrada: ${params.templatePath}` });
    }

    let parsedData: PresentationData;
    try {
      parsedData = JSON.parse(params.data);
    } catch {
      return toResult({ error: "Datos no son un JSON válido" });
    }
    if (typeof parsedData !== "object" || parsedData === null || Array.isArray(parsedData)) {
      return toResult({ error: "Datos deben ser un objeto JSON" });
    }

    const raw = fs.readFileSync(params.templatePath, "utf8");
    const allKeys = new Set<string>();
    for (const match of raw.matchAll(/\[([^\]]+)\]/g)) {
      const c = match[1];
      if (c.startsWith("data-") || c.includes("=") || c === "idx") continue;
      if (/^\d+\.?\d*$/.test(c)) continue;
      const k = c.indexOf("|") >= 0 ? c.slice(0, c.indexOf("|")).trim() : c.trim();
      allKeys.add(k);
    }
    const providedKeys = Object.keys(parsedData);
    const missing = [...allKeys].filter((k) => {
      const v = (parsedData as Record<string, unknown>)[k];
      if (v === undefined || v === null) return true;
      try {
        return String(v).trim() === "";
      } catch {
        return true;
      }
    });

    let html: string;
    let warnings: string[];
    try {
      const result = generateHTMLWithWarnings(params.templatePath, parsedData);
      html = result.html;
      warnings = result.warnings;
    } catch (err) {
      return toResult({
        error: `Error al inyectar datos en la plantilla: ${(err as Error).message}`,
        hint:
          "Revisa que todos los valores en `data` sean string/número/boolean. " +
          "Si algún campo viene como array u objeto, conviértelo antes de llamar a preview.",
      });
    }
    if (!validateHTML(html)) return toResult({ error: "HTML generado no es válido" });

    const slideRisks = assessOverflowRisk(html);
    const overflowSlides = slideRisks.filter((s) => s.level !== "ok");

    return toResult({
      success: true,
      preview: true,
      projectName: params.projectName ?? null,
      templatePath: params.templatePath,
      htmlLength: html.length,
      htmlPreview: html.slice(0, 4000),
      placeholders: {
        total: allKeys.size,
        provided: providedKeys.length,
        missingCount: missing.length,
        missing: missing.slice(0, 50),
      },
      warnings,
      overflowRisk: {
        slidesAtRisk: overflowSlides.length,
        totalSlides: slideRisks.length,
        details: overflowSlides,
      },
    });
  } catch (error) {
    return toResult({ error: `Error al generar preview: ${(error as Error).message}` });
  }
}

function handleOpen(params: { projectName?: string; version?: number }) {
  try {
    if (!params.projectName) return toResult({ error: "Se requiere projectName" });
    const history = loadHistory();
    const project = history.projects[params.projectName];
    if (!project) return toResult({ error: `Proyecto no encontrado: ${params.projectName}` });

    const versionData =
      params.version !== undefined
        ? project.versions.find((v) => v.version === params.version)
        : project.versions[project.versions.length - 1];

    if (!versionData) {
      return toResult({ error: `No hay versiones disponibles para ${params.projectName}` });
    }
    if (!fs.existsSync(versionData.htmlPath)) {
      return toResult({
        error: `El archivo HTML no existe en disco: ${versionData.htmlPath}`,
      });
    }
    return toResult({
      success: true,
      projectName: project.name,
      version: versionData.version,
      htmlPath: versionData.htmlPath,
      fileUrl: `file://${versionData.htmlPath}`,
      hint:
        "Abre `fileUrl` en el navegador, o sirve el directorio padre con " +
        "`python3 -m http.server` para verlo en http://localhost:8000",
    });
  } catch (error) {
    return toResult({ error: `Error al abrir presentación: ${(error as Error).message}` });
  }
}

function handlePrefill(params: { projectName?: string; version?: number }) {
  try {
    if (!params.projectName) return toResult({ error: "Se requiere projectName" });
    const history = loadHistory();
    const project = history.projects[params.projectName];
    if (!project) return toResult({ error: `Proyecto no encontrado: ${params.projectName}` });

    const versionData =
      params.version !== undefined
        ? project.versions.find((v) => v.version === params.version)
        : project.versions[project.versions.length - 1];

    if (!versionData) {
      return toResult({ error: `No hay versiones disponibles para ${params.projectName}` });
    }
    return toResult({
      success: true,
      projectName: project.name,
      sourceVersion: versionData.version,
      nextVersion: determineNextVersion(project.versions),
      templatePath: versionData.templatePath,
      data: versionData.data,
      hint:
        "Usa este `data` como punto de partida, pide al usuario las modificaciones " +
        "y luego llama a action=generate con el mismo projectName para crear " +
        "una nueva versión.",
    });
  } catch (error) {
    return toResult({ error: `Error al precargar versión: ${(error as Error).message}` });
  }
}

function handleDiff(params: { projectName?: string; version?: number }) {
  try {
    if (!params.projectName) return toResult({ error: "Se requiere projectName" });
    const history = loadHistory();
    const project = history.projects[params.projectName];
    if (!project) return toResult({ error: `Proyecto no encontrado: ${params.projectName}` });
    if (project.versions.length < 2)
      return toResult({ error: "Se necesitan al menos 2 versiones para hacer diff" });

    let v1: VersionData;
    let v2: VersionData;
    if (params.version !== undefined) {
      v1 = project.versions.find((v) => v.version === params.version) as VersionData;
      if (!v1) return toResult({ error: `Versión ${params.version} no encontrada` });
      const index = project.versions.findIndex((v) => v.version === params.version);
      if (index === 0) return toResult({ error: "No hay versión anterior para comparar" });
      v2 = project.versions[index - 1];
    } else {
      v1 = project.versions[project.versions.length - 1];
      v2 = project.versions[project.versions.length - 2];
    }

    type Cell = PresentationData[string];
    const changes = {
      added: {} as Record<string, Cell>,
      removed: {} as Record<string, Cell>,
      changed: {} as Record<string, { old: Cell; new: Cell }>,
    };
    for (const [key, value] of Object.entries(v1.data)) {
      if (!(key in v2.data)) changes.added[key] = value;
      else if (JSON.stringify(v2.data[key]) !== JSON.stringify(value))
        changes.changed[key] = { old: v2.data[key], new: value };
    }
    for (const [key, value] of Object.entries(v2.data)) {
      if (!(key in v1.data)) changes.removed[key] = value;
    }

    return toResult({
      success: true,
      projectName: project.name,
      version1: { number: v1.version, timestamp: v1.timestamp },
      version2: { number: v2.version, timestamp: v2.timestamp },
      changes,
      summary: {
        added: Object.keys(changes.added).length,
        removed: Object.keys(changes.removed).length,
        changed: Object.keys(changes.changed).length,
      },
    });
  } catch (error) {
    return toResult({ error: `Error al hacer diff: ${(error as Error).message}` });
  }
}
