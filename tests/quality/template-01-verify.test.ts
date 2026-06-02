import { generateHTML } from '../../.opencode/lib/presentation-helpers';

// El tool inlinea tokens.css, que contiene comentarios CSS con ejemplos
// `<body class="theme-X">`. Por eso buscamos el body REAL: el que aparece
// después de </head> (último match en el documento).
function realBodyClass(html: string): string | undefined {
  const bodyTagAfterHead = html.split('</head>')[1]?.match(/<body[^>]*>/)?.[0];
  return bodyTagAfterHead?.match(/class="([^"]+)"/)?.[1];
}

describe('Plantilla 01 — verificación de defaults y tema', () => {
  const templatePath = '/workspace/abax-slides/templates-pack/templates/01-ejecutivo-comite/index.html';

  test('A) sin personalizar → defaults aplicados + theme-navy', () => {
    const html = generateHTML(templatePath, {});
    const titles = [...html.matchAll(/<h2 class="title">([^<]+)<\/h2>/g)].map(m => m[1]);

    expect(realBodyClass(html)).toBe('theme-navy');
    expect(titles).toContain('Resumen ejecutivo');
    expect(titles).toContain('Estado por frente');
    expect(titles).toContain('Riesgos y bloqueos');
    expect(titles).toContain('Decisiones requeridas');
    expect(html.match(/\[Título[^\]]*\]/g)).toBeNull();
    expect(html.match(/\[Eyebrow[^\]]*\]/g)).toBeNull();
  });

  test('B) tema bronze + un título personalizado', () => {
    const html = generateHTML(templatePath, {
      'Tema': 'theme-bronze',
      'Título Slide 5': 'Riesgos Q2 abiertos',
    });
    const titles = [...html.matchAll(/<h2 class="title">([^<]+)<\/h2>/g)].map(m => m[1]);

    expect(realBodyClass(html)).toBe('theme-bronze');
    expect(titles).toContain('Riesgos Q2 abiertos');
    expect(titles).not.toContain('Riesgos y bloqueos');
    expect(titles).toContain('Resumen ejecutivo');
  });

  test('C) eyebrow personalizado independiente del título', () => {
    const html = generateHTML(templatePath, {
      'Eyebrow Slide 5': '05 · Riesgos del trimestre',
    });
    expect(html).toContain('05 · Riesgos del trimestre');
    expect(html).toContain('Riesgos y bloqueos');
  });
});
