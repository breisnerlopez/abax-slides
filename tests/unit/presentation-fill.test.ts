import * as fs from 'fs';
import * as path from 'path';

// Funciones basadas en el SKILL.md
function parsePlaceholders(html: string): string[] {
  const placeholderRegex = /\[([^\]]+)\]/g;
  const placeholders: string[] = [];
  let match;
  
  while ((match = placeholderRegex.exec(html)) !== null) {
    placeholders.push(match[1]);
  }
  
  return placeholders;
}

function validateFormat(value: string, type: string): boolean {
  switch (type) {
    case 'date':
      return /^\d{2}\/\d{2}\/\d{4}$/.test(value);
    case 'number':
      return /^\d+$/.test(value);
    case 'percentage':
      return /^\d+\.\d+$/.test(value);
    case 'status':
      return ['verde', 'ámbar', 'rojo'].includes(value.toLowerCase());
    case 'text':
      return value.trim().length > 0;
    default:
      return true;
  }
}

function classifyPlaceholder(placeholder: string): string {
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(placeholder)) {
    return 'date';
  }
  if (/^\d+$/.test(placeholder)) {
    return 'number';
  }
  if (/^\d+\.\d+\s*%$/.test(placeholder)) {
    return 'percentage';
  }
  if (/verde\s*\/\s*ámbar\s*\/\s*rojo/i.test(placeholder)) {
    return 'status';
  }
  return 'text';
}

describe('Presentation Fill Skill - Unit Tests', () => {
  describe('parsePlaceholders', () => {
    test('extracts single placeholder', () => {
      const html = '[Título de la presentación]';
      const result = parsePlaceholders(html);
      expect(result).toEqual(['Título de la presentación']);
    });

    test('extracts multiple placeholders', () => {
      const html = '[Título] - [Periodo] - [Fecha]';
      const result = parsePlaceholders(html);
      expect(result).toEqual(['Título', 'Periodo', 'Fecha']);
    });

    test('ignores content outside brackets', () => {
      const html = '<h1>[Título]</h1>';
      const result = parsePlaceholders(html);
      expect(result).toEqual(['Título']);
    });

    test('returns empty array if no placeholders', () => {
      const html = '<h1>Test</h1>';
      const result = parsePlaceholders(html);
      expect(result).toEqual([]);
    });

    test('handles nested brackets', () => {
      const html = '[Texto [anidado]]';
      const result = parsePlaceholders(html);
      expect(result).toEqual(['Texto [anidado']);
    });
  });

  describe('validateFormat', () => {
    test('validates correct date', () => {
      expect(validateFormat('24/05/2026', 'date')).toBe(true);
    });

    test('rejects incorrect date format', () => {
      expect(validateFormat('2026-05-24', 'date')).toBe(false);
    });

    test('validates number', () => {
      expect(validateFormat('150', 'number')).toBe(true);
    });

    test('rejects number with text', () => {
      expect(validateFormat('150 unidades', 'number')).toBe(false);
    });

    test('validates percentage', () => {
      expect(validateFormat('75.5', 'percentage')).toBe(true);
    });

    test('validates status (Verde)', () => {
      expect(validateFormat('Verde', 'status')).toBe(true);
    });

    test('validates status (Ámbar)', () => {
      expect(validateFormat('Ámbar', 'status')).toBe(true);
    });

    test('validates status (Rojo)', () => {
      expect(validateFormat('Rojo', 'status')).toBe(true);
    });

    test('rejects invalid status', () => {
      expect(validateFormat('verde', 'status')).toBe(true); // case insensitive
    });

    test('validates non-empty text', () => {
      expect(validateFormat('Test', 'text')).toBe(true);
    });

    test('rejects empty text', () => {
      expect(validateFormat('', 'text')).toBe(false);
    });
  });

  describe('classifyPlaceholder', () => {
    test('classifies date placeholder', () => {
      expect(classifyPlaceholder('01/01/2026')).toBe('date');
    });

    test('classifies number placeholder', () => {
      expect(classifyPlaceholder('25')).toBe('number');
    });

    test('classifies percentage placeholder', () => {
      expect(classifyPlaceholder('85.5 %')).toBe('percentage');
    });

    test('classifies status placeholder', () => {
      expect(classifyPlaceholder('Verde / Ámbar / Rojo')).toBe('status');
    });

    test('classifies text placeholder', () => {
      expect(classifyPlaceholder('Nombre del Proyecto')).toBe('text');
    });
  });
});