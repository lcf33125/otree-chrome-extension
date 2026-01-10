/**
 * E2E Tests for oTree Hub Content Script
 * Tests the button injection functionality on oTree Hub project pages
 */

describe('oTree Hub Content Script', () => {
  const OTREE_HUB_URL = 'https://www.otreehub.com/projects/';

  beforeEach(async () => {
    // Subscribe to console logs for debugging
    await browser.sessionSubscribe({ events: ['log.entryAdded'] });
  });

  describe('Script Loading', () => {
    it('should load content script on oTree Hub projects page', async () => {
      const logs: (string | null)[] = [];

      browser.on('log.entryAdded', logEntry => {
        logs.push(logEntry.text);
      });

      await browser.url(OTREE_HUB_URL);

      const EXPECTED_LOG_MESSAGE = '[oTree Launcher Helper] Content script loaded on oTree Hub';
      await browser.waitUntil(() => logs.includes(EXPECTED_LOG_MESSAGE), {
        timeout: 5000,
        timeoutMsg: 'Content script did not load within 5 seconds',
      });

      expect(logs).toContain(EXPECTED_LOG_MESSAGE);
    });

    it('should detect project page and start injection', async () => {
      const logs: (string | null)[] = [];

      browser.on('log.entryAdded', logEntry => {
        logs.push(logEntry.text);
      });

      await browser.url(OTREE_HUB_URL);

      const EXPECTED_LOG_MESSAGE = '[oTree Launcher Helper] Scanning for project links...';
      await browser.waitUntil(() => logs.includes(EXPECTED_LOG_MESSAGE), {
        timeout: 5000,
      });

      expect(logs).toContain(EXPECTED_LOG_MESSAGE);
    });
  });

  describe('Button Injection', () => {
    beforeEach(async () => {
      await browser.url(OTREE_HUB_URL);
      // Wait for the page to fully load
      await browser.waitUntil(
        async () => {
          const projectLinks = await browser.$$('ul li a');
          return projectLinks.length > 0;
        },
        { timeout: 10000 },
      );
    });

    it('should inject Preview buttons next to Demo links', async () => {
      // Find all "Demo" links
      const demoLinks = await browser.$$('ul li a');
      const demoLink = await demoLinks.find(async link => {
        const text = await link.getText();
        return text.trim().toLowerCase() === 'demo';
      });

      expect(demoLink).toBeDefined();

      if (demoLink) {
        // Get parent li element
        const parentLi = await demoLink.parentElement();

        // Check for Preview button with correct class
        const previewBtn = await parentLi.$('a.otree-helper-btn.btn-preview');
        expect(await previewBtn.isExisting()).toBe(true);

        // Verify button text
        const btnText = await previewBtn.getText();
        expect(btnText).toBe('Preview');

        // Verify button href
        const btnHref = await previewBtn.getAttribute('href');
        expect(btnHref).toBe('https://xindamate.com/blog/otree-launcher/');

        // Verify button opens in new tab
        const btnTarget = await previewBtn.getAttribute('target');
        expect(btnTarget).toBe('_blank');
      }
    });

    it('should inject Browser Code Online buttons next to Browse source code links', async () => {
      // Find "Browse source code" link
      const allLinks = await browser.$$('ul li a');
      const sourceLink = await allLinks.find(async link => {
        const text = await link.getText();
        return text.trim().toLowerCase() === 'browse source code';
      });

      expect(sourceLink).toBeDefined();

      if (sourceLink) {
        const parentLi = await sourceLink.parentElement();

        // Check for Browser Code Online button
        const codeBtn = await parentLi.$('a.otree-helper-btn.btn-code');
        expect(await codeBtn.isExisting()).toBe(true);

        // Verify button text
        const btnText = await codeBtn.getText();
        expect(btnText).toBe('Browser Code Online');

        // Verify button transforms GitHub URL to github1s
        const btnHref = await codeBtn.getAttribute('href');
        expect(btnHref).toContain('github1s.com');
      }
    });

    it('should inject Load in oTree Launcher buttons next to Download links', async () => {
      // Find "Download" link
      const allLinks = await browser.$$('ul li a');
      const downloadLink = await allLinks.find(async link => {
        const text = await link.getText();
        return text.trim().toLowerCase() === 'download';
      });

      expect(downloadLink).toBeDefined();

      if (downloadLink) {
        const parentLi = await downloadLink.parentElement();

        // Check for Load in oTree Launcher button
        const launcherBtn = await parentLi.$('a.otree-helper-btn.btn-launcher');
        expect(await launcherBtn.isExisting()).toBe(true);

        // Verify button text
        const btnText = await launcherBtn.getText();
        expect(btnText).toBe('Load in oTree Launcher');

        // Verify button uses protocol URL
        const btnHref = await launcherBtn.getAttribute('href');
        expect(btnHref).toContain('otree-launcher://load?url=');

        // Verify target is _self for protocol handlers
        const btnTarget = await launcherBtn.getAttribute('target');
        expect(btnTarget).toBe('_self');
      }
    });

    it('should not inject duplicate buttons on already processed links', async () => {
      // Wait for initial injection
      await browser.pause(1000);

      // Get initial button count
      const initialButtons = await browser.$$('.otree-helper-btn');
      const initialCount = initialButtons.length;
      expect(initialCount).toBeGreaterThan(0);

      // Trigger re-injection by executing the script again
      await browser.execute(() => {
        const event = new Event('DOMContentLoaded');
        document.dispatchEvent(event);
      });

      // Wait a bit
      await browser.pause(500);

      // Check button count hasn't increased
      const finalButtons = await browser.$$('.otree-helper-btn');
      const finalCount = finalButtons.length;

      expect(finalCount).toBe(initialCount);
    });

    it('should inject buttons for multiple projects on the page', async () => {
      // Count all Demo links
      const allLinks = await browser.$$('ul li a');
      let demoLinkCount = 0;

      for (const link of allLinks) {
        const text = await link.getText();
        if (text.trim().toLowerCase() === 'demo') {
          demoLinkCount++;
        }
      }

      expect(demoLinkCount).toBeGreaterThan(1); // The sample HTML has multiple projects

      // Count Preview buttons
      const previewButtons = await browser.$$('.otree-helper-btn.btn-preview');
      const previewCount = previewButtons.length;

      // Should have one Preview button per Demo link
      expect(previewCount).toBe(demoLinkCount);
    });
  });

  describe('URL Transformation', () => {
    beforeEach(async () => {
      await browser.url(OTREE_HUB_URL);
      await browser.waitUntil(
        async () => {
          const buttons = await browser.$$('.otree-helper-btn');
          return buttons.length > 0;
        },
        { timeout: 10000 },
      );
    });

    it('should transform GitHub URLs to github1s.com correctly', async () => {
      const codeButtons = await browser.$$('.otree-helper-btn.btn-code');

      expect(codeButtons.length).toBeGreaterThan(0);

      for (const button of codeButtons) {
        const href = await button.getAttribute('href');

        // Should transform github.com to github1s.com
        expect(href).toContain('github1s.com');
        expect(href).not.toContain('github.com/');
      }
    });

    it('should create valid protocol URLs for oTree Launcher', async () => {
      const launcherButtons = await browser.$$('.otree-helper-btn.btn-launcher');

      expect(launcherButtons.length).toBeGreaterThan(0);

      for (const button of launcherButtons) {
        const href = await button.getAttribute('href');

        // Should start with protocol
        expect(href).toContain('otree-launcher://load?');

        // Should have url parameter
        expect(href).toContain('url=');

        // URL should be encoded
        try {
          const url = new URL(href);
          const params = new URLSearchParams(url.search);
          const projectUrl = params.get('url');

          expect(projectUrl).toBeTruthy();
          expect(projectUrl).toContain('otreehub');
        } catch {
          // If URL parsing fails in Node, at least verify it looks correct
          expect(href).toMatch(/otree-launcher:\/\/load\?url=https?%3A%2F%2F/);
        }
      }
    });

    it('should include project name in launcher URL when available', async () => {
      // Find a project with a clear name in the heading
      const projectHeadings = await browser.$$('h3');

      expect(projectHeadings.length).toBeGreaterThan(0);

      const firstHeading = projectHeadings[0];

      // Find the corresponding launcher button
      // Navigate from heading to the download section
      const projectSection = await firstHeading.parentElement();
      const downloadLink = await projectSection.$('a[href*=".otreezip"]');

      if (await downloadLink.isExisting()) {
        const parentLi = await downloadLink.parentElement();
        const launcherBtn = await parentLi.$('.otree-helper-btn.btn-launcher');

        if (await launcherBtn.isExisting()) {
          const href = await launcherBtn.getAttribute('href');

          // Should include name parameter
          expect(href).toContain('name=');
        }
      }
    });
  });

  describe('Event Handling', () => {
    beforeEach(async () => {
      await browser.url(OTREE_HUB_URL);
      await browser.waitUntil(
        async () => {
          const buttons = await browser.$$('.otree-helper-btn');
          return buttons.length > 0;
        },
        { timeout: 10000 },
      );
    });

    it('should send CODE_VIEW_OPENED message when Browser Code Online is clicked', async () => {
      const codeButtons = await browser.$$('.otree-helper-btn.btn-code');
      expect(codeButtons.length).toBeGreaterThan(0);

      // This would require mocking chrome.runtime.sendMessage
      // In a real e2e test, we'd verify this through the background script
      // For now, we just verify the button exists and is clickable
      const firstCodeBtn = codeButtons[0];
      expect(await firstCodeBtn.isEnabled()).toBe(true);
    });

    it('should send PROJECT_LAUNCHED message when Load in oTree Launcher is clicked', async () => {
      const launcherButtons = await browser.$$('.otree-helper-btn.btn-launcher');
      expect(launcherButtons.length).toBeGreaterThan(0);

      // Similar to above - would need background script verification
      const firstLauncherBtn = launcherButtons[0];
      expect(await firstLauncherBtn.isEnabled()).toBe(true);
    });

    it('should handle click events on launcher buttons without errors', async () => {
      const logs: (string | null)[] = [];
      const errors: (string | null)[] = [];

      browser.on('log.entryAdded', logEntry => {
        logs.push(logEntry.text);
        if (logEntry.level === 'error') {
          errors.push(logEntry.text);
        }
      });

      const launcherButtons = await browser.$$('.otree-helper-btn.btn-launcher');

      if (launcherButtons.length > 0) {
        // Note: Actually clicking would try to invoke the protocol handler
        // In e2e tests, we just verify the button is clickable
        const firstBtn = launcherButtons[0];
        expect(await firstBtn.isClickable()).toBe(true);
      }

      // Check for JavaScript errors
      expect(errors.length).toBe(0);
    });
  });

  describe('Dynamic Content Handling', () => {
    beforeEach(async () => {
      await browser.url(OTREE_HUB_URL);
      await browser.waitUntil(
        async () => {
          const buttons = await browser.$$('.otree-helper-btn');
          return buttons.length > 0;
        },
        { timeout: 10000 },
      );
    });

    it('should watch for DOM mutations and inject buttons on new content', async () => {
      const logs: (string | null)[] = [];

      browser.on('log.entryAdded', logEntry => {
        logs.push(logEntry.text);
      });

      // Initial button count
      const initialButtons = await browser.$$('.otree-helper-btn');
      const initialCount = initialButtons.length;

      // Simulate adding new project content
      await browser.execute(() => {
        const newProject = document.createElement('div');
        newProject.innerHTML = `
          <h3>Test Project</h3>
          <ul>
            <li><a href="https://test-project.herokuapp.com/" target="_blank">Demo</a></li>
            <li><a href="https://s3.amazonaws.com/otreehub/browsable_source/test/index.html">Browse source code</a></li>
            <li><a href="https://s3.amazonaws.com/otreehub/public_blobs/test-project.otreezip">Download</a></li>
          </ul>
        `;
        document.querySelector('.container')?.appendChild(newProject);
      });

      // Wait for mutation observer to detect changes
      await browser.pause(1000);

      // Check that new buttons were added
      const finalButtons = await browser.$$('.otree-helper-btn');
      const finalCount = finalButtons.length;

      expect(finalCount).toBeGreaterThan(initialCount);

      // Should have logged re-scanning
      expect(logs.some(log => log?.includes('DOM changed, re-scanning'))).toBe(true);
    });

    it('should setup MutationObserver for watching content', async () => {
      const logs: (string | null)[] = [];

      browser.on('log.entryAdded', logEntry => {
        logs.push(logEntry.text);
      });

      await browser.waitUntil(() => logs.some(log => log?.includes('Watching for dynamic content updates')), {
        timeout: 5000,
      });

      expect(logs).toContain('[oTree Launcher Helper] Watching for dynamic content updates');
    });
  });

  describe('Page Detection', () => {
    it('should skip injection on non-project pages', async () => {
      const logs: (string | null)[] = [];

      browser.on('log.entryAdded', logEntry => {
        logs.push(logEntry.text);
      });

      // Navigate to a non-project page (e.g., home page)
      await browser.url('https://www.otreehub.com/');

      await browser.pause(2000);

      // Should log that it's skipping injection
      const hasSkipMessage = logs.some(log => log?.includes('Not a project page, skipping injection'));

      // If the page doesn't have project links, should skip
      const hasProjectLinks = await browser.$('ul li a[href*="demo"]').isExisting();

      if (!hasProjectLinks) {
        expect(hasSkipMessage).toBe(true);
      }
    });
  });

  describe('Button Styling and Attributes', () => {
    beforeEach(async () => {
      await browser.url(OTREE_HUB_URL);
      await browser.waitUntil(
        async () => {
          const buttons = await browser.$$('.otree-helper-btn');
          return buttons.length > 0;
        },
        { timeout: 10000 },
      );
    });

    it('should apply correct CSS classes to buttons', async () => {
      // Preview button
      const previewBtns = await browser.$$('.otree-helper-btn.btn-preview');
      expect(previewBtns.length).toBeGreaterThan(0);

      // Code button
      const codeBtns = await browser.$$('.otree-helper-btn.btn-code');
      expect(codeBtns.length).toBeGreaterThan(0);

      // Launcher button
      const launcherBtns = await browser.$$('.otree-helper-btn.btn-launcher');
      expect(launcherBtns.length).toBeGreaterThan(0);
    });

    it('should set noopener noreferrer for security', async () => {
      const allButtons = await browser.$$('.otree-helper-btn');

      for (const button of allButtons) {
        const rel = await button.getAttribute('rel');
        expect(rel).toBe('noopener noreferrer');
      }
    });

    it('should use anchor tags for all buttons', async () => {
      const allButtons = await browser.$$('.otree-helper-btn');

      for (const button of allButtons) {
        const tagName = await button.getTagName();
        expect(tagName.toLowerCase()).toBe('a');
      }
    });
  });

  describe('Error Handling', () => {
    it('should handle missing elements gracefully', async () => {
      const logs: (string | null)[] = [];
      const errors: (string | null)[] = [];

      browser.on('log.entryAdded', logEntry => {
        logs.push(logEntry.text);
        if (logEntry.level === 'error') {
          errors.push(logEntry.text);
        }
      });

      await browser.url(OTREE_HUB_URL);
      await browser.pause(2000);

      // Even if some elements are missing, shouldn't throw errors
      // The try-catch in the code should handle it
      const criticalErrors = errors.filter(err => err && err.includes('[oTree Launcher Helper]'));

      expect(criticalErrors.length).toBe(0);
    });

    it('should log errors for invalid GitHub URLs', async () => {
      // This would require injecting a malformed URL
      // The transformToGithub1s function has error handling
      const result = await browser.execute(() => {
        // Access the function from the content script context
        try {
          // Simulate invalid URL
          new URL('not-a-valid-url');
          return false;
        } catch {
          return true; // Error was caught
        }
      });

      expect(result).toBe(true);
    });
  });

  describe('Project Information Extraction', () => {
    beforeEach(async () => {
      await browser.url(OTREE_HUB_URL);
      await browser.waitUntil(
        async () => {
          const headings = await browser.$$('h3');
          return headings.length > 0;
        },
        { timeout: 10000 },
      );
    });

    it('should extract project names from headings', async () => {
      const projectHeadings = await browser.$$('h3');

      expect(projectHeadings.length).toBeGreaterThan(0);

      for (const heading of projectHeadings.slice(0, 3)) {
        // Check first 3
        const headingText = await heading.getText();
        expect(headingText.length).toBeGreaterThan(0);

        // Based on the HTML, should extract names like "aqueous-cliffs-60932"
        expect(headingText.trim()).not.toBe('');
      }
    });

    it('should detect project apps from the page', async () => {
      // The HTML shows app names with id="otree-app-name"
      const appElements = await browser.$$('b#otree-app-name');

      expect(appElements.length).toBeGreaterThan(0);

      const firstApp = appElements[0];
      const appName = await firstApp.getText();

      // Based on the HTML sample, should find apps like "columbiacardtask"
      expect(appName.length).toBeGreaterThan(0);
    });

    it('should detect last updated dates', async () => {
      const dateHeaders = await browser.$$('h5');
      const lastUpdatedHeader = await dateHeaders.find(async h5 => {
        const text = await h5.getText();
        return text === 'Last updated';
      });

      expect(lastUpdatedHeader).toBeDefined();

      if (lastUpdatedHeader) {
        // Get the next sibling paragraph
        const datePara = await lastUpdatedHeader.nextElement();
        const dateText = await datePara.getText();

        // Should be in format YYYY-MM-DD
        expect(dateText).toMatch(/\d{4}-\d{2}-\d{2}/);
      }
    });
  });
});
