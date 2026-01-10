/**
 * oTree Hub Content Script
 * Injects custom buttons into oTree Hub project pages
 */

console.log('[oTree Launcher Helper] Content script loaded on oTree Hub');

interface ButtonConfig {
  text: string;
  href: string;
  className: string;
  target?: string;
}

/**
 * Creates a custom button element
 */
const createButton = (config: ButtonConfig): HTMLAnchorElement => {
  const button = document.createElement('a');
  button.textContent = config.text;
  button.href = config.href;
  button.className = `otree-helper-btn ${config.className}`;
  button.target = config.target || '_blank';
  button.rel = 'noopener noreferrer';
  return button;
};

/**
 * Transforms GitHub URL to github1s.com for VS Code web interface
 */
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

/**
 * Creates protocol URL for oTree Launcher desktop app
 */
const createLauncherProtocolUrl = (downloadUrl: string, projectName?: string): string => {
  const params = new URLSearchParams({
    url: downloadUrl,
  });

  if (projectName) {
    params.append('name', projectName);
  }

  return `otree-launcher://load?${params.toString()}`;
};

/**
 * Extracts project name from the page context
 */
const extractProjectName = (linkElement: HTMLAnchorElement): string | undefined => {
  // Try to find project name from nearby heading or title
  const container = linkElement.closest('div, article, section');
  if (container) {
    const heading = container.querySelector('h1, h2, h3, h4');
    if (heading?.textContent) {
      return heading.textContent.trim();
    }
  }
  return undefined;
};

/**
 * Main injection function - finds links and adds custom buttons
 */
const injectButtons = (): void => {
  console.log('[oTree Launcher Helper] Scanning for project links...');

  // Find all list items that contain project action links
  const listItems = document.querySelectorAll('ul li');
  let buttonsAdded = 0;

  listItems.forEach(li => {
    const link = li.querySelector('a');
    if (!link) return;

    const linkText = link.textContent?.trim().toLowerCase() || '';
    const linkHref = link.href;

    // Skip if we've already processed this link
    if (li.querySelector('.otree-helper-btn')) {
      return;
    }

    try {
      // 1. Add "Preview" button next to "Demo" link
      if (linkText === 'demo') {
        const previewBtn = createButton({
          text: 'Preview',
          href: 'https://xindamate.com/blog/otree-launcher/',
          className: 'btn-preview',
        });
        li.appendChild(document.createTextNode(' '));
        li.appendChild(previewBtn);
        buttonsAdded++;
        console.log('[oTree Launcher Helper] Added Preview button');
      }

      // 2. Add "Browser Code Online" button next to "Browse source code" link
      if (linkText === 'browse source code' || linkText.includes('source')) {
        const vscodeUrl = transformToGithub1s(linkHref);
        const codeBtn = createButton({
          text: 'Browser Code Online',
          href: vscodeUrl,
          className: 'btn-code',
        });

        // Track code view opens
        codeBtn.addEventListener('click', () => {
          chrome.runtime.sendMessage({
            type: 'CODE_VIEW_OPENED',
            data: {
              githubUrl: linkHref,
            },
          });
        });

        li.appendChild(document.createTextNode(' '));
        li.appendChild(codeBtn);
        buttonsAdded++;
        console.log('[oTree Launcher Helper] Added Browser Code Online button');
      }

      // 3. Add "Load in oTree Launcher" button next to "Download" link
      if (linkText === 'download' && linkHref) {
        const projectName = extractProjectName(link);
        const launcherUrl = createLauncherProtocolUrl(linkHref, projectName);

        const loadBtn = createButton({
          text: 'Load in oTree Launcher',
          href: launcherUrl,
          className: 'btn-launcher',
          target: '_self', // Protocol handlers work better with _self
        });

        // Add click handler to provide feedback and track usage
        loadBtn.addEventListener('click', (e: MouseEvent) => {
          e.preventDefault();
          console.log('[oTree Launcher Helper] Launching project:', projectName || linkHref);

          // Track the launch with background service
          chrome.runtime.sendMessage({
            type: 'PROJECT_LAUNCHED',
            data: {
              projectUrl: linkHref,
              projectName: projectName,
            },
          });

          // Try to open the protocol URL
          window.location.href = launcherUrl;

          // Show a brief notification (if desktop app not installed, browser will show its own prompt)
          setTimeout(() => {
            console.log(
              '[oTree Launcher Helper] If oTree Launcher did not open, please install it from https://xindamate.com/blog/otree-launcher/',
            );
          }, 1000);
        });

        li.appendChild(document.createTextNode(' '));
        li.appendChild(loadBtn);
        buttonsAdded++;
        console.log('[oTree Launcher Helper] Added Load in oTree Launcher button');
      }
    } catch (error) {
      console.error('[oTree Launcher Helper] Error processing link:', error);
    }
  });

  console.log(`[oTree Launcher Helper] Injection complete. Added ${buttonsAdded} buttons.`);
};

/**
 * Initialize with delay to ensure DOM is ready
 */
const initialize = (): void => {
  // Check if we're on a project page
  const isProjectPage =
    window.location.pathname.includes('/projects') || document.querySelector('ul li a[href*="demo"]') !== null;

  if (!isProjectPage) {
    console.log('[oTree Launcher Helper] Not a project page, skipping injection');
    return;
  }

  // Initial injection
  injectButtons();

  // Watch for dynamic content changes
  const observer = new MutationObserver(mutations => {
    // Check if any mutations added new list items
    const hasNewContent = mutations.some(mutation =>
      Array.from(mutation.addedNodes).some(node => {
        if (node instanceof HTMLElement) {
          return node.matches('ul, li') || node.querySelector('ul, li') !== null;
        }
        return false;
      }),
    );

    if (hasNewContent) {
      console.log('[oTree Launcher Helper] DOM changed, re-scanning...');
      injectButtons();
    }
  });

  // Start observing
  observer.observe(document.body, {
    childList: true,
    subtree: true,
  });

  console.log('[oTree Launcher Helper] Watching for dynamic content updates');
};

// Wait for DOM to be ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initialize);
} else {
  // DOM is already ready
  initialize();
}
