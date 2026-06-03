// Helpers para la tool presentation.
// Se mantienen en archivo separado para que OpenCode NO los registre como tools
// (OpenCode trata cada export del archivo de tool como una tool independiente).

import * as fs from "fs";
import * as path from "path";

const ROOT_DIR =
  process.env.SLIDEDECK_ROOT_DIR ?? process.cwd();

export const PRESENTATIONS_DIR =
  process.env.SLIDEDECK_PRESENTATIONS_DIR ?? path.join(ROOT_DIR, "presentations");

export const TEMPLATES_DIR =
  process.env.SLIDEDECK_TEMPLATES_DIR ??
  path.join(ROOT_DIR, "templates-pack", "templates");

export const HISTORY_FILE = path.join(PRESENTATIONS_DIR, ".history", "index.json");

const PROJECT_NAME_RE = /^[a-z0-9](?:[a-z0-9-]{0,48}[a-z0-9])?$/;

export function isValidProjectName(name: string): boolean {
  return PROJECT_NAME_RE.test(name);
}

/**
 * Normaliza cualquier valor recibido del agente a una string segura para
 * inyectar en el HTML. Captura los casos donde el agente entrega un tipo
 * inesperado (null, array, objeto) en vez de fallar silenciosamente con
 * "[object Object]" o "null".
 *
 * Retorna { value, warning? } — `warning` se llena si hubo coerción no
 * trivial, para que el caller pueda reportar al usuario.
 */
export function normalizeValue(
  raw: unknown
): { value: string; warning?: string } {
  if (raw === undefined || raw === null) return { value: "" };
  if (typeof raw === "string") return { value: raw };
  if (typeof raw === "number" || typeof raw === "boolean") {
    return { value: String(raw) };
  }
  if (Array.isArray(raw)) {
    return {
      value: raw.map((x) => normalizeValue(x).value).join(", "),
      warning: `valor era array de ${raw.length} elementos; se unió con ", "`,
    };
  }
  if (typeof raw === "object") {
    return {
      value: JSON.stringify(raw),
      warning: "valor era objeto; se serializó como JSON",
    };
  }
  return { value: String(raw), warning: `tipo inesperado: ${typeof raw}` };
}

export function isInsideDir(child: string, parent: string): boolean {
  const c = path.resolve(child);
  const p = path.resolve(parent);
  const rel = path.relative(p, c);
  return rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel));
}

export interface PresentationData {
  [key: string]: string | number | boolean;
}

export interface VersionData {
  version: number;
  timestamp: string;
  data: PresentationData;
  templatePath: string;
  htmlPath: string;
}

export interface ProjectHistory {
  name: string;
  versions: VersionData[];
}

export interface HistoryData {
  projects: Record<string, ProjectHistory>;
  lastUpdated: string;
}

export function ensureHistoryFile(): void {
  const historyDir = path.dirname(HISTORY_FILE);
  if (!fs.existsSync(historyDir)) fs.mkdirSync(historyDir, { recursive: true });
  if (!fs.existsSync(HISTORY_FILE)) {
    fs.writeFileSync(
      HISTORY_FILE,
      JSON.stringify({ projects: {}, lastUpdated: new Date().toISOString() }, null, 2)
    );
  }
}

export function loadHistory(): HistoryData {
  try {
    return JSON.parse(fs.readFileSync(HISTORY_FILE, "utf8"));
  } catch {
    return { projects: {}, lastUpdated: new Date().toISOString() };
  }
}

export function saveHistory(history: HistoryData): void {
  history.lastUpdated = new Date().toISOString();
  fs.writeFileSync(HISTORY_FILE, JSON.stringify(history, null, 2));
}

export function getProjectHistory(history: HistoryData, projectName: string): ProjectHistory {
  if (!history.projects[projectName]) {
    history.projects[projectName] = { name: projectName, versions: [] };
  }
  return history.projects[projectName];
}

export function determineNextVersion(versions: VersionData[]): number {
  return versions.length + 1;
}

export function createProjectDir(projectName: string, version: number): string {
  const projectDir = path.join(PRESENTATIONS_DIR, `${projectName}-v${version}`);
  if (!fs.existsSync(projectDir)) fs.mkdirSync(projectDir, { recursive: true });
  return projectDir;
}

export interface GenerateHTMLResult {
  html: string;
  warnings: string[];
}

export function generateHTML(
  templatePath: string,
  data: PresentationData
): string {
  return generateHTMLWithWarnings(templatePath, data).html;
}

export function generateHTMLWithWarnings(
  templatePath: string,
  data: PresentationData | Record<string, unknown>
): GenerateHTMLResult {
  let template = fs.readFileSync(templatePath, "utf8");
  const warnings: string[] = [];

  // Reemplazar TODOS los placeholders. Excluir atributos HTML como
  // [data-role="total"] y valores de JS como [idx]. Soporta sintaxis con default:
  //   [clave | valor por defecto]
  const allPlaceholders = template.match(/\[([^\]]+)\]/g) || [];
  const filtered = allPlaceholders.filter((p) => {
    const c = p.slice(1, -1);
    if (c.startsWith("data-")) return false;
    if (c.includes("=")) return false;
    if (c.match(/^\d+\.?\d*$/)) return false;
    if (c === "idx") return false;
    return true;
  });

  for (const placeholder of filtered) {
    try {
      const inner = placeholder.slice(1, -1);
      const pipeIdx = inner.indexOf("|");
      const key = (pipeIdx >= 0 ? inner.slice(0, pipeIdx) : inner).trim();
      const defaultValue = pipeIdx >= 0 ? inner.slice(pipeIdx + 1).trim() : "";

      const provided = (data as Record<string, unknown>)[key];
      const norm = normalizeValue(provided);
      if (norm.warning) warnings.push(`"${key}": ${norm.warning}`);
      const hasValue = norm.value.trim() !== "";
      const value = hasValue ? norm.value : defaultValue;

      const escaped = placeholder.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      template = template.replace(new RegExp(escaped, "g"), value);
    } catch (err) {
      warnings.push(
        `error procesando placeholder ${placeholder}: ${(err as Error).message}`
      );
    }
  }

  // Inlinear CSS — limpiar @imports y comentarios de cabecera para evitar
  // que se filtren al HTML generado y rompan el cascade del navegador
  // (los @import después de reglas son ignorados, y los relativos no
  // resuelven desde el HTML generado en otro directorio).
  const templateDir = path.dirname(templatePath);
  const stylesPath = path.join(templateDir, "styles.css");
  const sharedDir = path.join(templateDir, "../../shared");

  const externalImports = new Set<string>();

  const cleanCss = (raw: string): string => {
    // 1) Quitar comentarios de cabecera (todos los /* ... */ al principio
    //    del archivo, antes de cualquier regla)
    let out = raw.replace(/^(?:\s*\/\*[\s\S]*?\*\/)+/, "");
    // 2) Extraer @import url("https://..."); a externalImports y eliminarlos
    out = out.replace(
      /@import\s+url\(\s*["']?(https?:\/\/[^"')\s]+)["']?\s*\)\s*;?/g,
      (_m, url: string) => {
        externalImports.add(url);
        return "";
      }
    );
    // 3) Quitar @import a archivos locales (relativos) — son inválidos
    //    en el contexto del HTML generado y el contenido ya viene inlineado
    out = out.replace(
      /@import\s+url\(\s*["']?(?:\.{1,2}\/|\.\/)[^"')]+["']?\s*\)\s*;?/g,
      ""
    );
    return out.replace(/^\s*\n/gm, "").trimStart();
  };

  let css = "";
  try {
    if (fs.existsSync(stylesPath)) css += cleanCss(fs.readFileSync(stylesPath, "utf8"));
  } catch {
    /* ignore */
  }
  for (const f of ["slide-deck.css", "components.css", "tokens.css"]) {
    try {
      const fp = path.join(sharedDir, f);
      if (fs.existsSync(fp)) css += "\n" + cleanCss(fs.readFileSync(fp, "utf8"));
    } catch {
      /* ignore */
    }
  }
  if (css) {
    template = template.replace(
      /<link\s+rel="stylesheet"\s+href="styles\.css"\s*\/?>/,
      `<style>${css}</style>`
    );
  }

  // Promover @imports externos (ej. Google Fonts) a <link> en el <head>
  // para que sean válidos según la spec CSS.
  if (externalImports.size > 0) {
    const links = [...externalImports]
      .map((url) => {
        const isFonts = url.includes("fonts.googleapis.com");
        const preconnects = isFonts
          ? `  <link rel="preconnect" href="https://fonts.googleapis.com">\n  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n`
          : "";
        return `${preconnects}  <link rel="stylesheet" href="${url}">`;
      })
      .join("\n");
    template = template.replace(
      /<\/head>/,
      `${links}\n</head>`
    );
  }

  // Inlinear deck.js
  try {
    const deckJsPath = path.join(sharedDir, "deck.js");
    if (fs.existsSync(deckJsPath)) {
      const js = fs.readFileSync(deckJsPath, "utf8");
      template = template.replace(
        /<script\s+src="[^"]*deck\.js"\s*><\/script>/,
        `<script>${js}</script>`
      );
    }
  } catch {
    /* ignore */
  }

  return { html: template, warnings };
}

export function validateHTML(html: string): boolean {
  return (
    html.trim().length > 0 &&
    (html.includes("<html") || html.includes("<!DOCTYPE") || html.includes("<body"))
  );
}

export interface SlideRisk {
  index: number;
  label: string;
  chars: number;
  tableRows: number;
  listItems: number;
  score: number;
  level: "ok" | "moderate" | "high";
  reasons: string[];
}

/**
 * Heurística para estimar qué slides tienen riesgo de desbordar el
 * lienzo de 16:9. NO renderiza — calcula con base en cantidad de texto
 * visible, filas de tabla y bullets por slide. Es una alerta temprana,
 * no una verificación rigurosa: solo un render real (Fase C) puede
 * confirmar overflow exacto.
 *
 * Umbrales calibrados sobre el caso despacho-inteligente-boticas:
 *   score = chars/1500 + tableRows/15 + listItems/12
 *   ≥ 1.0 → high · ≥ 0.75 → moderate · < 0.75 → ok
 */
export function assessOverflowRisk(html: string): SlideRisk[] {
  const slideRe =
    /<section\s+class="slide[^"]*"[^>]*data-screen-label="([^"]*)"[\s\S]*?<\/section>/g;
  const risks: SlideRisk[] = [];
  let match: RegExpExecArray | null;
  let idx = 0;
  while ((match = slideRe.exec(html)) !== null) {
    idx += 1;
    const block = match[0];
    const label = match[1] || `slide ${idx}`;

    // Texto visible (sin tags y sin scripts/styles)
    const text = block
      .replace(/<script[\s\S]*?<\/script>/g, "")
      .replace(/<style[\s\S]*?<\/style>/g, "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    const chars = text.length;

    const tableRows = (block.match(/<tr\b/g) || []).length;
    const listItems = (block.match(/<li\b/g) || []).length;

    const score =
      chars / 1500 + tableRows / 15 + listItems / 12;
    let level: SlideRisk["level"] = "ok";
    const reasons: string[] = [];
    if (chars > 1500) reasons.push(`${chars} chars de texto`);
    if (tableRows > 12) reasons.push(`${tableRows} filas de tabla`);
    if (listItems > 10) reasons.push(`${listItems} bullets/items`);
    if (score >= 1.0) level = "high";
    else if (score >= 0.75) level = "moderate";

    risks.push({
      index: idx,
      label,
      chars,
      tableRows,
      listItems,
      score: Math.round(score * 100) / 100,
      level,
      reasons,
    });
  }
  return risks;
}
