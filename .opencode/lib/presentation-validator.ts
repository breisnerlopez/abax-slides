// Validador post-render: abre el HTML con un navegador headless
// (puppeteer) y mide la altura real de cada slide para detectar
// overflow exacto. Complementa la heurística de `assessOverflowRisk`
// que solo cuenta texto sin renderizar.
//
// Carga puppeteer perezosamente para no penalizar a quien solo usa
// generate/preview/list sin validación.

import * as fs from "fs";
import * as path from "path";

export interface SlideValidation {
  index: number;
  label: string;
  bodyScrollHeight: number;
  bodyClientHeight: number;
  overflowPx: number;
  hasOverflow: boolean;
}

export interface ValidationResult {
  success: boolean;
  totalSlides: number;
  slidesWithOverflow: number;
  details: SlideValidation[];
  durationMs: number;
  error?: string;
}

const SLIDE_W = 1280;
const SLIDE_H = 720;

export async function validateWithBrowser(
  htmlPath: string
): Promise<ValidationResult> {
  const start = Date.now();
  if (!fs.existsSync(htmlPath)) {
    return {
      success: false,
      totalSlides: 0,
      slidesWithOverflow: 0,
      details: [],
      durationMs: 0,
      error: `Archivo no encontrado: ${htmlPath}`,
    };
  }

  let puppeteer: typeof import("puppeteer");
  try {
    puppeteer = await import("puppeteer");
  } catch {
    return {
      success: false,
      totalSlides: 0,
      slidesWithOverflow: 0,
      details: [],
      durationMs: 0,
      error:
        "puppeteer no está instalado. Instala con `npm install puppeteer` " +
        "para habilitar la validación post-render.",
    };
  }

  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: SLIDE_W, height: SLIDE_H });
    const fileUrl = "file://" + path.resolve(htmlPath);
    await page.goto(fileUrl, { waitUntil: "networkidle0", timeout: 15000 });

    const details: SlideValidation[] = await page.evaluate(() => {
      const slides = Array.from(document.querySelectorAll(".slide"));
      return slides.map((slide, i) => {
        const label =
          (slide as HTMLElement).getAttribute("data-screen-label") ||
          `slide ${i + 1}`;
        const body = slide.querySelector(".slide__body") as HTMLElement | null;
        const bodyScrollHeight = body ? body.scrollHeight : 0;
        const bodyClientHeight = body ? body.clientHeight : 0;
        const overflowPx = Math.max(0, bodyScrollHeight - bodyClientHeight);
        return {
          index: i + 1,
          label,
          bodyScrollHeight,
          bodyClientHeight,
          overflowPx,
          hasOverflow: overflowPx > 1, // tolerancia 1px por redondeo
        };
      });
    });

    const slidesWithOverflow = details.filter((d) => d.hasOverflow).length;
    await browser.close();

    return {
      success: true,
      totalSlides: details.length,
      slidesWithOverflow,
      details,
      durationMs: Date.now() - start,
    };
  } catch (err) {
    try {
      await browser.close();
    } catch {
      /* ignore */
    }
    return {
      success: false,
      totalSlides: 0,
      slidesWithOverflow: 0,
      details: [],
      durationMs: Date.now() - start,
      error: `Error en validación: ${(err as Error).message}`,
    };
  }
}
