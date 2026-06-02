import * as fs from 'fs';
import * as path from 'path';
import { generateHTML } from '../../.opencode/lib/presentation-helpers';

function realBodyClass(html: string): string | undefined {
  const bodyTagAfterHead = html.split('</head>')[1]?.match(/<body[^>]*>/)?.[0];
  return bodyTagAfterHead?.match(/class="([^"]+)"/)?.[1];
}

const TEMPLATES_DIR = '/workspace/abax-slides/templates-pack/templates';
const ALL_TEMPLATES = [
  '01-ejecutivo-comite',
  '02-roadmap',
  '03-incidente-post-mortem',
  '04-propuesta-business-case',
  '05-arquitectura',
  '06-riesgos',
  '07-equipos-squads',
  '08-rollout-despliegue',
];

describe('E2E — defaults silenciosos y temas aplicados en las 8 plantillas', () => {
  test.each(ALL_TEMPLATES)('%s: sin data → defaults inyectados, sin placeholders sobrantes, tema navy', (tpl) => {
    const html = generateHTML(path.join(TEMPLATES_DIR, tpl, 'index.html'), {});

    // Tema por defecto aplicado
    expect(realBodyClass(html)).toBe('theme-navy');

    // Ningún placeholder de título/eyebrow queda sin reemplazar en el body
    // (excluyendo el contenido inlineado de tokens.css)
    const bodyPart = html.split('</head>')[1] ?? '';
    expect(bodyPart.match(/\[Título Slide[^\]]*\]/g)).toBeNull();
    expect(bodyPart.match(/\[Eyebrow Slide[^\]]*\]/g)).toBeNull();
    expect(bodyPart.match(/\[Tema[^\]]*\]/g)).toBeNull();
  });

  test.each(['theme-navy', 'theme-graphite', 'theme-bronze'])(
    'tema %s se aplica correctamente al <body> de plantilla 04',
    (tema) => {
      const html = generateHTML(
        path.join(TEMPLATES_DIR, '04-propuesta-business-case/index.html'),
        { Tema: tema }
      );
      expect(realBodyClass(html)).toBe(tema);
    }
  );

  test('personalización selectiva de títulos en plantilla 02-roadmap', () => {
    const html = generateHTML(
      path.join(TEMPLATES_DIR, '02-roadmap/index.html'),
      {
        Tema: 'theme-graphite',
        'Título Slide 3': 'Hoja de ruta 2026',
        'Título Slide 5': 'Iniciativas en peligro este Q',
      }
    );

    expect(realBodyClass(html)).toBe('theme-graphite');
    expect(html).toContain('>Hoja de ruta 2026<');
    expect(html).toContain('>Iniciativas en peligro este Q<');
    // Los no personalizados conservan defaults
    expect(html).toContain('>Resumen del portafolio<');
    expect(html).toContain('>Dependencias<');
  });
});
