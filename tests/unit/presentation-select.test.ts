import * as fs from 'fs';
import * as path from 'path';

// Función de mapeo basada en el SKILL.md
function mapResponseToTemplate(response: string): string | null {
  const responseLower = response.toLowerCase();
  
  // Mapeo de palabras clave a plantillas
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
        return template;
      }
    }
  }
  
  return null;
}

describe('Presentation Select Skill - Unit Tests', () => {
  describe('mapResponseToTemplate', () => {
    test('maps "incidente" to template 03', () => {
      expect(mapResponseToTemplate('incidente')).toBe('03-incidente-post-mortem');
    });

    test('maps "roadmap" to template 02', () => {
      expect(mapResponseToTemplate('roadmap')).toBe('02-roadmap');
    });

    test('maps "riesgos" to template 06', () => {
      expect(mapResponseToTemplate('riesgos')).toBe('06-riesgos');
    });

    test('maps "estado" to template 01', () => {
      expect(mapResponseToTemplate('estado')).toBe('01-ejecutivo-comite');
    });

    test('maps "propuesta" to template 04', () => {
      expect(mapResponseToTemplate('propuesta')).toBe('04-propuesta-business-case');
    });

    test('maps "arquitectura" to template 05', () => {
      expect(mapResponseToTemplate('arquitectura')).toBe('05-arquitectura');
    });

    test('maps "equipos" to template 07', () => {
      expect(mapResponseToTemplate('equipos')).toBe('07-equipos-squads');
    });

    test('maps "despliegue" to template 08', () => {
      expect(mapResponseToTemplate('despliegue')).toBe('08-rollout-despliegue');
    });

    test('returns null for unmapped response', () => {
      expect(mapResponseToTemplate('xyz')).toBeNull();
    });

    test('handles case insensitive', () => {
      expect(mapResponseToTemplate('INCIDENTE')).toBe('03-incidente-post-mortem');
    });

    test('handles response with multiple keywords', () => {
      expect(mapResponseToTemplate('reporte de estado')).toBe('01-ejecutivo-comite');
    });
  });
});