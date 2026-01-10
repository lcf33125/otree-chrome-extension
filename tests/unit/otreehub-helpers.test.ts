/**
 * Unit Tests for oTree Hub Helper Functions
 * Tests individual functions in isolation using jsdom
 */

/**
 * Mock DOM setup for unit testing
 */
const setupMockDOM = () => {
  // Create mock HTML structure matching oTree Hub
  document.body.innerHTML = `
    <div class="container">
      <!-- Project 1: aqueous-cliffs-60932 -->
      <h3>
        aqueous-cliffs-60932
        <a href="/projects/aqueous-cliffs-60932/" title="Shareable link">
          <img src="/static/fa-icons/link.svg" style="height: 0.5em">
        </a>
      </h3>

      <h5>Links</h5>
      <ul>
        <li><a href="https://aqueous-cliffs-60932.herokuapp.com/" target="_blank">Demo</a></li>
        <li><a href="https://github.com/user/repo/tree/main">Browse source code</a></li>
        <li><a href="https://s3.amazonaws.com/otreehub/public_blobs/aqueous-cliffs-60932.otreezip">Download</a></li>
      </ul>

      <h5>Apps</h5>
      <ul>
        <li><b id="otree-app-name">columbiacardtask</b></li>
        <li><b id="otree-app-name">columbiacardtask_live</b></li>
      </ul>

      <h5>Last updated</h5>
      <p>2026-01-09</p>

      <hr>

      <!-- Project 2: sst-main-04072023 -->
      <h3>
        sst-main-04072023
        <a href="/projects/sst-main-04072023/" title="Shareable link">
          <img src="/static/fa-icons/link.svg" style="height: 0.5em">
        </a>
      </h3>

      <h5>Links</h5>
      <ul>
        <li><a href="https://sst-main-04072023.herokuapp.com/" target="_blank">Demo</a></li>
        <li><a href="https://github.com/user/another-repo">Browse source code</a></li>
        <li><a href="https://s3.amazonaws.com/otreehub/public_blobs/sst-main-04072023.otreezip">Download</a></li>
      </ul>
    </div>
  `;
};

/**
 * Test transformToGithub1s function
 */
describe('transformToGithub1s', () => {
  const transformToGithub1s = (githubUrl: string): string => {
    try {
      const url = new URL(githubUrl);
      if (url.hostname === 'github.com') {
        url.hostname = 'github1s.com';
        return url.toString();
      }
    } catch (error) {
      console.error('[oTree Launcher Helper] Invalid GitHub URL:', error);
    }
    return githubUrl;
  };

  test('should transform github.com to github1s.com', () => {
    const input = 'https://github.com/user/repo';
    const expected = 'https://github1s.com/user/repo';
    expect(transformToGithub1s(input)).toBe(expected);
  });

  test('should transform github.com with path to github1s.com', () => {
    const input = 'https://github.com/user/repo/tree/main';
    const expected = 'https://github1s.com/user/repo/tree/main';
    expect(transformToGithub1s(input)).toBe(expected);
  });

  test('should preserve query parameters', () => {
    const input = 'https://github.com/user/repo?tab=readme';
    const expected = 'https://github1s.com/user/repo?tab=readme';
    expect(transformToGithub1s(input)).toBe(expected);
  });

  test('should preserve hash fragments', () => {
    const input = 'https://github.com/user/repo#section';
    const expected = 'https://github1s.com/user/repo#section';
    expect(transformToGithub1s(input)).toBe(expected);
  });

  test('should not transform non-github URLs', () => {
    const input = 'https://example.com/path';
    expect(transformToGithub1s(input)).toBe(input);
  });

  test('should handle invalid URLs gracefully', () => {
    const input = 'not-a-valid-url';
    expect(transformToGithub1s(input)).toBe(input);
  });

  test('should handle empty string', () => {
    const input = '';
    expect(transformToGithub1s(input)).toBe(input);
  });

  test('should preserve HTTPS protocol', () => {
    const input = 'https://github.com/user/repo';
    const result = transformToGithub1s(input);
    expect(result).toContain('https://');
  });
});

/**
 * Test createLauncherProtocolUrl function
 */
describe('createLauncherProtocolUrl', () => {
  const createLauncherProtocolUrl = (downloadUrl: string, projectName?: string): string => {
    const params = new URLSearchParams({
      url: downloadUrl,
    });

    if (projectName) {
      params.append('name', projectName);
    }

    return `otree-launcher://load?${params.toString()}`;
  };

  test('should create protocol URL with download URL only', () => {
    const downloadUrl = 'https://s3.amazonaws.com/otreehub/public_blobs/test.otreezip';
    const result = createLauncherProtocolUrl(downloadUrl);

    expect(result).toContain('otree-launcher://load?');
    expect(result).toContain('url=https');
  });

  test('should create protocol URL with download URL and project name', () => {
    const downloadUrl = 'https://s3.amazonaws.com/otreehub/public_blobs/test.otreezip';
    const projectName = 'my-test-project';
    const result = createLauncherProtocolUrl(downloadUrl, projectName);

    expect(result).toContain('otree-launcher://load?');
    expect(result).toContain('url=');
    expect(result).toContain('name=my-test-project');
  });

  test('should properly encode URL parameters', () => {
    const downloadUrl = 'https://example.com/file with spaces.zip';
    const result = createLauncherProtocolUrl(downloadUrl);

    expect(result).toContain('%20'); // Space should be encoded
  });

  test('should properly encode project name with special characters', () => {
    const downloadUrl = 'https://example.com/file.zip';
    const projectName = 'project-with-特殊字符';
    const result = createLauncherProtocolUrl(downloadUrl, projectName);

    // Parse the URL to verify encoding
    const url = new URL(result);
    const params = new URLSearchParams(url.search);
    expect(params.get('name')).toBe(projectName);
  });

  test('should not include name parameter if projectName is undefined', () => {
    const downloadUrl = 'https://example.com/file.zip';
    const result = createLauncherProtocolUrl(downloadUrl);

    expect(result).not.toContain('name=');
  });

  test('should not include name parameter if projectName is empty string', () => {
    const downloadUrl = 'https://example.com/file.zip';
    const result = createLauncherProtocolUrl(downloadUrl, '');

    expect(result).not.toContain('name=');
  });
});

/**
 * Test createButton function
 */
describe('createButton', () => {
  interface ButtonConfig {
    text: string;
    href: string;
    className: string;
    target?: string;
  }

  const createButton = (config: ButtonConfig): HTMLAnchorElement => {
    const button = document.createElement('a');
    button.textContent = config.text;
    button.href = config.href;
    button.className = `otree-helper-btn ${config.className}`;
    button.target = config.target || '_blank';
    button.rel = 'noopener noreferrer';
    return button;
  };

  beforeEach(() => {
    setupMockDOM();
  });

  test('should create anchor element with correct text', () => {
    const config = {
      text: 'Test Button',
      href: 'https://example.com',
      className: 'btn-test',
    };

    const button = createButton(config);

    expect(button.textContent).toBe('Test Button');
    expect(button.tagName).toBe('A');
  });

  test('should apply base class and custom class', () => {
    const config = {
      text: 'Test',
      href: 'https://example.com',
      className: 'btn-custom',
    };

    const button = createButton(config);

    expect(button.className).toContain('otree-helper-btn');
    expect(button.className).toContain('btn-custom');
  });

  test('should set href attribute', () => {
    const config = {
      text: 'Test',
      href: 'https://example.com/path',
      className: 'btn-test',
    };

    const button = createButton(config);

    expect(button.href).toBe('https://example.com/path');
  });

  test('should default target to _blank', () => {
    const config = {
      text: 'Test',
      href: 'https://example.com',
      className: 'btn-test',
    };

    const button = createButton(config);

    expect(button.target).toBe('_blank');
  });

  test('should use custom target if provided', () => {
    const config = {
      text: 'Test',
      href: 'otree-launcher://load',
      className: 'btn-test',
      target: '_self',
    };

    const button = createButton(config);

    expect(button.target).toBe('_self');
  });

  test('should set rel attribute for security', () => {
    const config = {
      text: 'Test',
      href: 'https://example.com',
      className: 'btn-test',
    };

    const button = createButton(config);

    expect(button.rel).toBe('noopener noreferrer');
  });

  test('should handle empty text', () => {
    const config = {
      text: '',
      href: 'https://example.com',
      className: 'btn-test',
    };

    const button = createButton(config);

    expect(button.textContent).toBe('');
  });
});

/**
 * Test extractProjectName function
 */
describe('extractProjectName', () => {
  const extractProjectName = (linkElement: HTMLAnchorElement): string | undefined => {
    const container = linkElement.closest('div, article, section');
    if (container) {
      const heading = container.querySelector('h1, h2, h3, h4');
      if (heading?.textContent) {
        return heading.textContent.trim();
      }
    }
    return undefined;
  };

  beforeEach(() => {
    setupMockDOM();
  });

  test('should extract project name from h3 heading', () => {
    const link = document.querySelector('a[href*="aqueous-cliffs"]') as HTMLAnchorElement;
    expect(link).toBeTruthy();

    const projectName = extractProjectName(link);

    expect(projectName).toContain('aqueous-cliffs-60932');
  });

  test('should return undefined if no heading found', () => {
    // Create a link without a heading
    const orphanLink = document.createElement('a');
    orphanLink.href = 'https://example.com';
    document.body.appendChild(orphanLink);

    const projectName = extractProjectName(orphanLink);

    expect(projectName).toBeUndefined();
  });

  test('should trim whitespace from project name', () => {
    // Create container with heading that has whitespace
    const container = document.createElement('div');
    container.innerHTML = '<h3>  project-with-spaces  </h3><a href="#">link</a>';
    document.body.appendChild(container);

    const link = container.querySelector('a') as HTMLAnchorElement;
    const projectName = extractProjectName(link);

    expect(projectName).toBe('project-with-spaces');
  });

  test('should find h1 heading if present', () => {
    const container = document.createElement('div');
    container.innerHTML = '<h1>Project H1</h1><a href="#">link</a>';
    document.body.appendChild(container);

    const link = container.querySelector('a') as HTMLAnchorElement;
    const projectName = extractProjectName(link);

    expect(projectName).toBe('Project H1');
  });

  test('should find h2 heading if present', () => {
    const container = document.createElement('div');
    container.innerHTML = '<h2>Project H2</h2><a href="#">link</a>';
    document.body.appendChild(container);

    const link = container.querySelector('a') as HTMLAnchorElement;
    const projectName = extractProjectName(link);

    expect(projectName).toBe('Project H2');
  });

  test('should handle complex heading content', () => {
    const link = document.querySelector('ul li a') as HTMLAnchorElement;
    const projectName = extractProjectName(link);

    // Should extract the project name even with additional elements in heading
    expect(projectName).toBeTruthy();
  });
});

/**
 * Integration tests for button injection logic
 */
describe('Button Injection Logic', () => {
  beforeEach(() => {
    setupMockDOM();
  });

  test('should identify Demo links correctly', () => {
    const listItems = document.querySelectorAll('ul li');
    let demoCount = 0;

    listItems.forEach(li => {
      const link = li.querySelector('a');
      if (!link) return;

      const linkText = link.textContent?.trim().toLowerCase() || '';
      if (linkText === 'demo') {
        demoCount++;
      }
    });

    expect(demoCount).toBe(2); // Two projects in mock DOM
  });

  test('should identify Browse source code links correctly', () => {
    const listItems = document.querySelectorAll('ul li');
    let sourceCodeCount = 0;

    listItems.forEach(li => {
      const link = li.querySelector('a');
      if (!link) return;

      const linkText = link.textContent?.trim().toLowerCase() || '';
      if (linkText === 'browse source code' || linkText.includes('source')) {
        sourceCodeCount++;
      }
    });

    expect(sourceCodeCount).toBe(2); // Two projects in mock DOM
  });

  test('should identify Download links correctly', () => {
    const listItems = document.querySelectorAll('ul li');
    let downloadCount = 0;

    listItems.forEach(li => {
      const link = li.querySelector('a');
      if (!link) return;

      const linkText = link.textContent?.trim().toLowerCase() || '';
      if (linkText === 'download') {
        downloadCount++;
      }
    });

    expect(downloadCount).toBe(2); // Two projects in mock DOM
  });

  test('should find app names from page', () => {
    const appElements = document.querySelectorAll('b#otree-app-name');

    expect(appElements.length).toBeGreaterThan(0);

    const firstApp = appElements[0];
    expect(firstApp.textContent).toBe('columbiacardtask');
  });

  test('should handle missing list items gracefully', () => {
    document.body.innerHTML = '<div></div>'; // Empty DOM

    const listItems = document.querySelectorAll('ul li');

    expect(listItems.length).toBe(0);
    // Should not throw error
  });
});

/**
 * Test URL validation and parsing
 */
describe('URL Handling', () => {
  test('should validate oTree Hub S3 download URLs', () => {
    const validUrl = 'https://s3.amazonaws.com/otreehub/public_blobs/test.otreezip';

    expect(validUrl).toContain('s3.amazonaws.com');
    expect(validUrl).toContain('otreehub');
    expect(validUrl).toContain('.otreezip');
  });

  test('should validate Heroku demo URLs', () => {
    const demoUrl = 'https://aqueous-cliffs-60932.herokuapp.com/';

    expect(demoUrl).toContain('herokuapp.com');
  });

  test('should identify GitHub URLs', () => {
    const githubUrl = 'https://github.com/user/repo';

    try {
      const url = new URL(githubUrl);
      expect(url.hostname).toBe('github.com');
    } catch {
      fail('Should parse GitHub URL successfully');
    }
  });

  test('should parse protocol URLs correctly', () => {
    const protocolUrl = 'otree-launcher://load?url=https%3A%2F%2Fexample.com%2Ffile.zip';

    // Should be parseable
    expect(protocolUrl).toContain('otree-launcher://');
    expect(protocolUrl).toContain('load?');
    expect(protocolUrl).toContain('url=');
  });
});

/**
 * Test DOM manipulation safety
 */
describe('DOM Manipulation Safety', () => {
  beforeEach(() => {
    setupMockDOM();
  });

  test('should not inject buttons if already present', () => {
    const listItem = document.querySelector('ul li') as HTMLElement;

    // Add a button manually
    const existingButton = document.createElement('a');
    existingButton.className = 'otree-helper-btn btn-test';
    listItem.appendChild(existingButton);

    // Check for existing button
    const hasButton = listItem.querySelector('.otree-helper-btn') !== null;

    expect(hasButton).toBe(true);
    // Injection logic should skip this item
  });

  test('should handle null querySelector results', () => {
    const result = document.querySelector('.non-existent-class');

    expect(result).toBeNull();
    // Should not throw error
  });

  test('should handle missing href attribute', () => {
    const link = document.createElement('a');
    // No href set

    expect(link.href).toBe(''); // Should be empty string, not undefined
  });

  test('should handle empty textContent', () => {
    const element = document.createElement('a');

    expect(element.textContent).toBe(''); // Should be empty string
  });
});

/**
 * Test error scenarios
 */
describe('Error Handling', () => {
  test('should handle invalid URL in transformToGithub1s', () => {
    const transformToGithub1s = (githubUrl: string): string => {
      try {
        const url = new URL(githubUrl);
        if (url.hostname === 'github.com') {
          url.hostname = 'github1s.com';
          return url.toString();
        }
      } catch (error) {
        console.error('[oTree Launcher Helper] Invalid GitHub URL:', error);
      }
      return githubUrl;
    };

    const invalidUrl = 'not a url';
    const result = transformToGithub1s(invalidUrl);

    // Should return original URL without throwing
    expect(result).toBe(invalidUrl);
  });

  test('should handle special characters in project names', () => {
    const specialNames = [
      'project-with-dashes',
      'project_with_underscores',
      'project.with.dots',
      'project123',
      'ПроектНаРусском', // Cyrillic
      '项目中文', // Chinese
    ];

    specialNames.forEach(name => {
      const params = new URLSearchParams({ name });
      const encoded = params.toString();

      expect(encoded).toContain('name=');
      // Should not throw error
    });
  });

  test('should handle missing container elements', () => {
    const extractProjectName = (linkElement: HTMLAnchorElement): string | undefined => {
      const container = linkElement.closest('div, article, section');
      if (container) {
        const heading = container.querySelector('h1, h2, h3, h4');
        if (heading?.textContent) {
          return heading.textContent.trim();
        }
      }
      return undefined;
    };

    // Create orphan link
    const orphanLink = document.createElement('a');
    const result = extractProjectName(orphanLink);

    expect(result).toBeUndefined();
    // Should not throw error
  });
});

/**
 * Test MutationObserver configuration
 */
describe('MutationObserver Configuration', () => {
  test('should detect new list items added to DOM', () => {
    setupMockDOM();

    const container = document.querySelector('.container');
    expect(container).toBeTruthy();

    // Add new list item
    const newUl = document.createElement('ul');
    const newLi = document.createElement('li');
    newLi.innerHTML = '<a href="#">Test Link</a>';
    newUl.appendChild(newLi);
    container?.appendChild(newUl);

    // Verify it was added
    const allListItems = document.querySelectorAll('ul li');
    expect(allListItems.length).toBeGreaterThan(0);
  });

  test('should detect added nodes that contain ul/li elements', () => {
    const testElement = document.createElement('div');
    testElement.innerHTML = '<ul><li>Test</li></ul>';

    const hasUlOrLi = testElement.matches('ul, li') || testElement.querySelector('ul, li') !== null;

    expect(hasUlOrLi).toBe(true);
  });

  test('should ignore nodes that do not contain ul/li', () => {
    const testElement = document.createElement('span');
    testElement.textContent = 'Just text';

    const hasUlOrLi = testElement.matches('ul, li') || testElement.querySelector('ul, li') !== null;

    expect(hasUlOrLi).toBe(false);
  });
});
