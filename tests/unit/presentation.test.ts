import * as fs from 'fs';
import * as path from 'path';
import {
  loadHistory,
  saveHistory,
  getProjectHistory,
  determineNextVersion,
  createProjectDir,
  generateHTML,
  validateHTML
} from '../../.opencode/lib/presentation-helpers';

// Mock fs module
jest.mock('fs');
const mockedFs = fs as jest.Mocked<typeof fs>;

describe('Presentation Tool - Unit Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('loadHistory', () => {
    test('loads history from file', () => {
      const mockHistory = {
        projects: {},
        lastUpdated: '2026-05-24T00:00:00.000Z'
      };
      mockedFs.readFileSync.mockReturnValue(JSON.stringify(mockHistory));

      const result = loadHistory();
      expect(result).toEqual(mockHistory);
      expect(mockedFs.readFileSync).toHaveBeenCalled();
    });

    test('returns default structure on error', () => {
      mockedFs.readFileSync.mockImplementation(() => {
        throw new Error('File not found');
      });

      const result = loadHistory();
      expect(result).toHaveProperty('projects');
      expect(result).toHaveProperty('lastUpdated');
    });
  });

  describe('saveHistory', () => {
    test('saves history to file', () => {
      const mockHistory = {
        projects: {},
        lastUpdated: '2026-05-24T00:00:00.000Z'
      };

      saveHistory(mockHistory);
      expect(mockedFs.writeFileSync).toHaveBeenCalled();
    });
  });

  describe('getProjectHistory', () => {
    test('returns existing project history', () => {
      const history = {
        projects: {
          'test-project': {
            name: 'test-project',
            versions: []
          }
        },
        lastUpdated: '2026-05-24T00:00:00.000Z'
      };

      const result = getProjectHistory(history, 'test-project');
      expect(result).toEqual({
        name: 'test-project',
        versions: []
      });
    });

    test('creates new project history if not exists', () => {
      const history: any = {
        projects: {},
        lastUpdated: '2026-05-24T00:00:00.000Z'
      };

      const result = getProjectHistory(history, 'new-project');
      expect(result).toEqual({
        name: 'new-project',
        versions: []
      });
      expect(history.projects['new-project']).toBeDefined();
    });
  });

  describe('determineNextVersion', () => {
    test('returns 1 for empty versions', () => {
      const result = determineNextVersion([]);
      expect(result).toBe(1);
    });

    test('returns incremental version', () => {
      const versions = [
        { version: 1, timestamp: '', data: {}, templatePath: '', htmlPath: '' },
        { version: 2, timestamp: '', data: {}, templatePath: '', htmlPath: '' }
      ];
      const result = determineNextVersion(versions);
      expect(result).toBe(3);
    });
  });

  describe('createProjectDir', () => {
    test('creates directory if not exists', () => {
      mockedFs.existsSync.mockReturnValue(false);
      mockedFs.mkdirSync.mockReturnValue(undefined);

      const result = createProjectDir('test-project', 1);
      expect(result).toContain('test-project-v1');
      expect(mockedFs.mkdirSync).toHaveBeenCalled();
    });

    test('does not create directory if exists', () => {
      mockedFs.existsSync.mockReturnValue(true);

      const result = createProjectDir('test-project', 1);
      expect(result).toContain('test-project-v1');
      expect(mockedFs.mkdirSync).not.toHaveBeenCalled();
    });
  });

  describe('generateHTML', () => {
    test('replaces placeholders in template', () => {
      const template = '<h1>[Title]</h1><p>[Content]</p>';
      const data = { 'Title': 'Test Title', 'Content': 'Test Content' };
      mockedFs.readFileSync.mockReturnValue(template);

      const result = generateHTML('template.html', data);
      expect(result).toBe('<h1>Test Title</h1><p>Test Content</p>');
    });

    test('handles template with no placeholders', () => {
      const template = '<h1>No placeholders</h1>';
      mockedFs.readFileSync.mockReturnValue(template);

      const result = generateHTML('template.html', {});
      expect(result).toBe('<h1>No placeholders</h1>');
    });

    test('replaces placeholders without data with empty string', () => {
      const template = '<h1>[Title]</h1><p>[Missing]</p>';
      const data = { 'Title': 'Test' };
      mockedFs.readFileSync.mockReturnValue(template);

      const result = generateHTML('template.html', data);
      expect(result).toBe('<h1>Test</h1><p></p>');
    });

    test('uses default value when key has [clave | default] syntax and no data', () => {
      const template = '<h2>[Título Slide 2 | Resumen ejecutivo]</h2>';
      mockedFs.readFileSync.mockReturnValue(template);

      const result = generateHTML('template.html', {});
      expect(result).toBe('<h2>Resumen ejecutivo</h2>');
    });

    test('overrides default when data provides the key', () => {
      const template = '<h2>[Título Slide 2 | Resumen ejecutivo]</h2>';
      const data = { 'Título Slide 2': 'Resumen Q2 2026' };
      mockedFs.readFileSync.mockReturnValue(template);

      const result = generateHTML('template.html', data);
      expect(result).toBe('<h2>Resumen Q2 2026</h2>');
    });

    test('uses default when data value is empty string', () => {
      const template = '<h2>[Título Slide 2 | Resumen ejecutivo]</h2>';
      const data = { 'Título Slide 2': '   ' };
      mockedFs.readFileSync.mockReturnValue(template);

      const result = generateHTML('template.html', data);
      expect(result).toBe('<h2>Resumen ejecutivo</h2>');
    });

    test('applies theme class via body placeholder', () => {
      const template = '<body class="[Tema | theme-navy]">content</body>';
      const data = { 'Tema': 'theme-bronze' };
      mockedFs.readFileSync.mockReturnValue(template);

      const result = generateHTML('template.html', data);
      expect(result).toBe('<body class="theme-bronze">content</body>');
    });

    test('falls back to default theme when not provided', () => {
      const template = '<body class="[Tema | theme-navy]">content</body>';
      mockedFs.readFileSync.mockReturnValue(template);

      const result = generateHTML('template.html', {});
      expect(result).toBe('<body class="theme-navy">content</body>');
    });
  });

  describe('validateHTML', () => {
    test('valid HTML with doctype', () => {
      const html = '<!DOCTYPE html><html><body></body></html>';
      expect(validateHTML(html)).toBe(true);
    });

    test('valid HTML with html tag', () => {
      const html = '<html><body></body></html>';
      expect(validateHTML(html)).toBe(true);
    });

    test('invalid empty HTML', () => {
      expect(validateHTML('')).toBe(false);
    });

    test('invalid HTML without structure', () => {
      expect(validateHTML('just text')).toBe(false);
    });
  });
});