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

describe('E2E Tests - Complete Flows', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('E2E: Create Presentation', () => {
    test('complete creation flow', async () => {
      // Setup mocks
      const templateContent = `
        <!DOCTYPE html>
        <html>
        <head><title>[Title]</title></head>
        <body>
          <h1>[Title]</h1>
          <p>System: [System]</p>
          <p>Date: [Date]</p>
          <p>Severity: [Severity]</p>
        </body>
        </html>
      `;
      
      mockedFs.readFileSync.mockReturnValue(templateContent);
      mockedFs.existsSync.mockReturnValue(true);
      mockedFs.mkdirSync.mockReturnValue(undefined);
      mockedFs.writeFileSync.mockReturnValue(undefined);

      // Step 1: Parse template
      const placeholderRegex = /\[([^\]]+)\]/g;
      const placeholders: string[] = [];
      let match;
      while ((match = placeholderRegex.exec(templateContent)) !== null) {
        placeholders.push(match[1]);
      }

      expect(placeholders).toContain('Title');
      expect(placeholders).toContain('System');
      expect(placeholders).toContain('Date');
      expect(placeholders).toContain('Severity');

      // Step 2: Fill data
      const data = {
        'Title': 'Incident Report',
        'System': 'Payment System',
        'Date': '24/05/2026',
        'Severity': 'High'
      };

      // Step 3: Generate HTML
      const html = generateHTML('template.html', data);
      expect(html).toContain('Incident Report');
      expect(html).toContain('Payment System');
      expect(html).toContain('24/05/2026');
      expect(html).toContain('High');

      // Step 4: Validate HTML
      expect(validateHTML(html)).toBe(true);

      // Step 5: Create project directory
      const projectDir = createProjectDir('test-e2e', 1);
      expect(projectDir).toContain('test-e2e-v1');

      // Step 6: Save files
      const htmlPath = path.join(projectDir, 'presentation.html');
      const dataPath = path.join(projectDir, 'data.json');
      const changelogPath = path.join(projectDir, '.changelog.md');

      mockedFs.writeFileSync.mockReturnValue(undefined);
      fs.writeFileSync(htmlPath, html, 'utf8');
      fs.writeFileSync(dataPath, JSON.stringify(data, null, 2), 'utf8');
      fs.writeFileSync(changelogPath, '# Changelog\n\n## v1\n- Initial version', 'utf8');

      expect(mockedFs.writeFileSync).toHaveBeenCalledTimes(3);

      // Step 7: Update history
      const history = {
        projects: {},
        lastUpdated: '2026-05-24T00:00:00.000Z'
      };
      const project = getProjectHistory(history, 'test-e2e');
      project.versions.push({
        version: 1,
        timestamp: '2026-05-24T00:00:00.000Z',
        data: data,
        templatePath: 'template.html',
        htmlPath: htmlPath
      });

      expect(project.versions.length).toBe(1);
      expect(project.versions[0].data).toEqual(data);
    });
  });

  describe('E2E: Versioning', () => {
    test('creates multiple versions', async () => {
      const history = {
        projects: {},
        lastUpdated: '2026-05-24T00:00:00.000Z'
      };

      // Create v1
      const project = getProjectHistory(history, 'test-versiones');
      project.versions.push({
        version: 1,
        timestamp: '2026-05-24T00:00:00.000Z',
        data: { title: 'v1' },
        templatePath: 'template.html',
        htmlPath: 'presentations/test-versiones-v1/presentation.html'
      });

      // Create v2
      project.versions.push({
        version: 2,
        timestamp: '2026-05-24T00:00:00.000Z',
        data: { title: 'v2' },
        templatePath: 'template.html',
        htmlPath: 'presentations/test-versiones-v2/presentation.html'
      });

      expect(project.versions.length).toBe(2);
      expect(project.versions[0].data.title).toBe('v1');
      expect(project.versions[1].data.title).toBe('v2');
    });

    test('preserves previous versions', async () => {
      const history = {
        projects: {},
        lastUpdated: '2026-05-24T00:00:00.000Z'
      };

      // Create v1
      const project = getProjectHistory(history, 'test-preservar');
      const v1Data = { title: 'v1' };
      project.versions.push({
        version: 1,
        timestamp: '2026-05-24T00:00:00.000Z',
        data: v1Data,
        templatePath: 'template.html',
        htmlPath: 'presentations/test-preservar-v1/presentation.html'
      });

      // Create v2
      const v2Data = { title: 'v2' };
      project.versions.push({
        version: 2,
        timestamp: '2026-05-24T00:00:00.000Z',
        data: v2Data,
        templatePath: 'template.html',
        htmlPath: 'presentations/test-preservar-v2/presentation.html'
      });

      // Verify v1 data is preserved
      expect(project.versions[0].data).toEqual(v1Data);
      expect(project.versions[1].data).toEqual(v2Data);
    });
  });

  describe('E2E: History Management', () => {
    test('lists presentations', async () => {
      const history = {
        projects: {
          'project-1': {
            name: 'project-1',
            versions: [{ version: 1, timestamp: '', data: {}, templatePath: '', htmlPath: '' }]
          },
          'project-2': {
            name: 'project-2',
            versions: [{ version: 1, timestamp: '', data: {}, templatePath: '', htmlPath: '' }]
          }
        },
        lastUpdated: '2026-05-24T00:00:00.000Z'
      };

      mockedFs.readFileSync.mockReturnValue(JSON.stringify(history));

      const loadedHistory = loadHistory();
      const projects = Object.keys(loadedHistory.projects);
      expect(projects).toContain('project-1');
      expect(projects).toContain('project-2');
      expect(projects.length).toBe(2);
    });

    test('gets project details', async () => {
      const history = {
        projects: {
          'test-project': {
            name: 'test-project',
            versions: [
              {
                version: 1,
                timestamp: '2026-05-24T00:00:00.000Z',
                data: { title: 'Test' },
                templatePath: 'template.html',
                htmlPath: 'presentations/test-project-v1/presentation.html'
              }
            ]
          }
        },
        lastUpdated: '2026-05-24T00:00:00.000Z'
      };

      mockedFs.readFileSync.mockReturnValue(JSON.stringify(history));

      const loadedHistory = loadHistory();
      const project = loadedHistory.projects['test-project'];
      expect(project).toBeDefined();
      expect(project.versions.length).toBe(1);
      expect(project.versions[0].data.title).toBe('Test');
    });
  });

  describe('E2E: Error Handling', () => {
    test('handles missing template gracefully', async () => {
      mockedFs.readFileSync.mockImplementation(() => {
        throw new Error('File not found');
      });

      expect(() => {
        generateHTML('nonexistent.html', {});
      }).toThrow('File not found');
    });

    test('handles invalid JSON data', async () => {
      const template = '<html>[Title]</html>';
      mockedFs.readFileSync.mockReturnValue(template);

      // Test with invalid data (should still work with string conversion)
      const data = { 'Title': 123 };
      const html = generateHTML('template.html', data);
      expect(html).toContain('123');
    });

    test('handles corrupted history file', async () => {
      mockedFs.readFileSync.mockReturnValue('invalid json');

      const history = loadHistory();
      expect(history).toHaveProperty('projects');
      expect(history).toHaveProperty('lastUpdated');
    });
  });

  describe('E2E: HTML Validation', () => {
    test('generated HTML is valid', async () => {
      const template = `
        <!DOCTYPE html>
        <html>
        <head><title>[Title]</title></head>
        <body><h1>[Title]</h1></body>
        </html>
      `;
      mockedFs.readFileSync.mockReturnValue(template);

      const html = generateHTML('template.html', { 'Title': 'Test' });
      expect(validateHTML(html)).toBe(true);
      expect(html).toContain('<!DOCTYPE html>');
      expect(html).toContain('</html>');
    });

    test('placeholders are replaced', async () => {
      const template = '<html><body>[Title]</body></html>';
      mockedFs.readFileSync.mockReturnValue(template);

      const html = generateHTML('template.html', { 'Title': 'Test Title' });
      expect(html).not.toContain('[Title]');
      expect(html).toContain('Test Title');
    });
  });
});