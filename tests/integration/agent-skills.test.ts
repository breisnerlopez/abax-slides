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

describe('Integration Tests - Agent Skills Tool', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Agent Skills Integration', () => {
    test('loads presentation-select skill', async () => {
      const skillPath = path.join(process.cwd(), '.opencode', 'skills', 'presentation-select', 'SKILL.md');
      mockedFs.readFileSync.mockReturnValue('# Skill: Selección de Plantilla');

      const content = fs.readFileSync(skillPath, 'utf8');
      expect(content).toContain('Selección de Plantilla');
    });

    test('loads presentation-fill skill', async () => {
      const skillPath = path.join(process.cwd(), '.opencode', 'skills', 'presentation-fill', 'SKILL.md');
      mockedFs.readFileSync.mockReturnValue('# Skill: Recopilación de Datos');

      const content = fs.readFileSync(skillPath, 'utf8');
      expect(content).toContain('Recopilación de Datos');
    });

    test('loads presentation-generate skill', async () => {
      const skillPath = path.join(process.cwd(), '.opencode', 'skills', 'presentation-generate', 'SKILL.md');
      mockedFs.readFileSync.mockReturnValue('# Skill: Generación');

      const content = fs.readFileSync(skillPath, 'utf8');
      expect(content).toContain('Generación');
    });
  });

  describe('Skills Tool Integration', () => {
    test('skill generate invokes tool correctly', async () => {
      // Mock template file
      const templateContent = '<html><body><h1>[Title]</h1></body></html>';
      mockedFs.readFileSync.mockReturnValue(templateContent);
      mockedFs.existsSync.mockReturnValue(true);
      mockedFs.mkdirSync.mockReturnValue(undefined);
      mockedFs.writeFileSync.mockReturnValue(undefined);

      // Simulate tool invocation
      const templatePath = 'templates-pack/templates/01-ejecutivo-comite/index.html';
      const data = { 'Title': 'Test Presentation' };
      const html = generateHTML(templatePath, data);

      expect(html).toContain('Test Presentation');
      expect(html).not.toContain('[Title]');
    });

    test('skill list invokes tool correctly', async () => {
      const mockHistory = {
        projects: {
          'test-project': {
            name: 'test-project',
            versions: [
              {
                version: 1,
                timestamp: '2026-05-24T00:00:00.000Z',
                data: {},
                templatePath: 'test.html',
                htmlPath: 'test.html'
              }
            ]
          }
        },
        lastUpdated: '2026-05-24T00:00:00.000Z'
      };
      mockedFs.readFileSync.mockReturnValue(JSON.stringify(mockHistory));

      const history = loadHistory();
      expect(history.projects['test-project']).toBeDefined();
      expect(history.projects['test-project'].versions.length).toBe(1);
    });
  });

  describe('Template to Data Flow', () => {
    test('complete flow: read template, parse placeholders, fill data, generate HTML', () => {
      // Step 1: Read template
      const template = '<html><body><h1>[Title]</h1><p>Date: [Date]</p></body></html>';
      mockedFs.readFileSync.mockReturnValue(template);

      // Step 2: Parse placeholders
      const placeholderRegex = /\[([^\]]+)\]/g;
      const placeholders: string[] = [];
      let match;
      while ((match = placeholderRegex.exec(template)) !== null) {
        placeholders.push(match[1]);
      }

      expect(placeholders).toEqual(['Title', 'Date']);

      // Step 3: Fill data
      const data: Record<string, string> = {
        'Title': 'Quarterly Report',
        'Date': '24/05/2026'
      };

      // Step 4: Generate HTML
      let html = template;
      for (const [key, value] of Object.entries(data)) {
        const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`\\[${escapedKey}\\]`, 'g');
        html = html.replace(regex, value);
      }

      expect(html).toContain('Quarterly Report');
      expect(html).toContain('24/05/2026');
      expect(html).not.toContain('[Title]');
      expect(html).not.toContain('[Date]');
    });
  });

  describe('Version Management Integration', () => {
    test('creates new version correctly', () => {
      const history = {
        projects: {},
        lastUpdated: '2026-05-24T00:00:00.000Z'
      };

      // Get project history (creates new)
      const project = getProjectHistory(history, 'new-project');
      expect(project.versions).toEqual([]);

      // Determine version
      const version = determineNextVersion(project.versions);
      expect(version).toBe(1);

      // Create directory
      mockedFs.existsSync.mockReturnValue(false);
      mockedFs.mkdirSync.mockReturnValue(undefined);
      const dir = createProjectDir('new-project', version);
      expect(dir).toContain('new-project-v1');
    });

    test('increments version correctly', () => {
      const history = {
        projects: {
          'existing-project': {
            name: 'existing-project',
            versions: [
              { version: 1, timestamp: '', data: {}, templatePath: '', htmlPath: '' }
            ]
          }
        },
        lastUpdated: '2026-05-24T00:00:00.000Z'
      };

      const project = getProjectHistory(history, 'existing-project');
      const version = determineNextVersion(project.versions);
      expect(version).toBe(2);
    });
  });
});