import 'webextension-polyfill';

/**
 * oTree Launcher Helper - Background Service Worker
 * Handles extension lifecycle, protocol communication, and user preferences
 */

console.log('[oTree Launcher Helper] Background service worker loaded');

// Storage key for user preferences
const STORAGE_KEYS = {
  BANNER_DISMISSED: 'banner_dismissed',
  LAUNCHER_INSTALLED: 'launcher_installed',
  STATS: 'usage_stats',
} as const;

interface UsageStats {
  projectsLaunched: number;
  codeViewsOpened: number;
  lastUsed: number;
}

/**
 * Initialize extension on install
 */
chrome.runtime.onInstalled.addListener(details => {
  console.log('[oTree Launcher Helper] Extension installed/updated:', details.reason);

  if (details.reason === 'install') {
    // First time installation
    chrome.storage.local.set({
      [STORAGE_KEYS.BANNER_DISMISSED]: false,
      [STORAGE_KEYS.LAUNCHER_INSTALLED]: false,
      [STORAGE_KEYS.STATS]: {
        projectsLaunched: 0,
        codeViewsOpened: 0,
        lastUsed: Date.now(),
      } as UsageStats,
    });

    // Open welcome page
    chrome.tabs.create({
      url: 'https://xindamate.com/blog/otree-launcher/',
    });

    console.log('[oTree Launcher Helper] Welcome to oTree Launcher Helper!');
  } else if (details.reason === 'update') {
    console.log('[oTree Launcher Helper] Extension updated to version', chrome.runtime.getManifest().version);
  }
});

/**
 * Handle messages from content scripts
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('[oTree Launcher Helper] Message received:', message);

  switch (message.type) {
    case 'PROJECT_LAUNCHED':
      handleProjectLaunched(message.data);
      sendResponse({ success: true });
      break;

    case 'CODE_VIEW_OPENED':
      handleCodeViewOpened(message.data);
      sendResponse({ success: true });
      break;

    case 'CHECK_LAUNCHER_INSTALLED':
      checkLauncherInstalled().then(installed => {
        sendResponse({ installed });
      });
      return true; // Keep channel open for async response

    case 'DISMISS_BANNER':
      chrome.storage.local.set({ [STORAGE_KEYS.BANNER_DISMISSED]: true });
      sendResponse({ success: true });
      break;

    default:
      console.warn('[oTree Launcher Helper] Unknown message type:', message.type);
      sendResponse({ success: false, error: 'Unknown message type' });
  }

  return false;
});

/**
 * Track when a project is launched
 */
const handleProjectLaunched = async (data: { projectUrl: string; projectName?: string }): Promise<void> => {
  try {
    const result = await chrome.storage.local.get(STORAGE_KEYS.STATS);
    const stats: UsageStats = result[STORAGE_KEYS.STATS] || {
      projectsLaunched: 0,
      codeViewsOpened: 0,
      lastUsed: Date.now(),
    };

    stats.projectsLaunched += 1;
    stats.lastUsed = Date.now();

    await chrome.storage.local.set({ [STORAGE_KEYS.STATS]: stats });

    console.log('[oTree Launcher Helper] Project launched:', data.projectName || data.projectUrl);
    console.log('[oTree Launcher Helper] Total projects launched:', stats.projectsLaunched);

    // Mark that launcher is likely installed (since protocol was invoked)
    await chrome.storage.local.set({ [STORAGE_KEYS.LAUNCHER_INSTALLED]: true });
  } catch (error) {
    console.error('[oTree Launcher Helper] Error tracking project launch:', error);
  }
};

/**
 * Track when code view is opened
 */
const handleCodeViewOpened = async (data: { githubUrl: string }): Promise<void> => {
  try {
    const result = await chrome.storage.local.get(STORAGE_KEYS.STATS);
    const stats: UsageStats = result[STORAGE_KEYS.STATS] || {
      projectsLaunched: 0,
      codeViewsOpened: 0,
      lastUsed: Date.now(),
    };

    stats.codeViewsOpened += 1;
    stats.lastUsed = Date.now();

    await chrome.storage.local.set({ [STORAGE_KEYS.STATS]: stats });

    console.log('[oTree Launcher Helper] Code view opened:', data.githubUrl);
    console.log('[oTree Launcher Helper] Total code views:', stats.codeViewsOpened);
  } catch (error) {
    console.error('[oTree Launcher Helper] Error tracking code view:', error);
  }
};

/**
 * Check if oTree Launcher appears to be installed
 * This is a heuristic - we can't directly detect protocol handlers
 */
const checkLauncherInstalled = async (): Promise<boolean> => {
  try {
    const result = await chrome.storage.local.get(STORAGE_KEYS.LAUNCHER_INSTALLED);
    return result[STORAGE_KEYS.LAUNCHER_INSTALLED] || false;
  } catch (error) {
    console.error('[oTree Launcher Helper] Error checking launcher status:', error);
    return false;
  }
};

/**
 * Handle browser action click (extension icon in toolbar)
 */
chrome.action.onClicked.addListener(async tab => {
  console.log('[oTree Launcher Helper] Extension icon clicked');

  // If on oTree Hub, show stats
  if (tab.url?.includes('otreehub.com')) {
    const result = await chrome.storage.local.get(STORAGE_KEYS.STATS);
    const stats: UsageStats = result[STORAGE_KEYS.STATS];

    if (stats) {
      console.log('[oTree Launcher Helper] Usage stats:', stats);
      // Could show a notification here
    }
  } else {
    // Otherwise, navigate to oTree Hub
    chrome.tabs.create({
      url: 'https://www.otreehub.com/projects',
    });
  }
});

/**
 * Keep service worker alive (workaround for Chromium limitation)
 */
let keepAliveInterval: NodeJS.Timeout;

const keepAlive = () => {
  if (keepAliveInterval) {
    clearInterval(keepAliveInterval);
  }

  // Ping every 20 seconds to keep service worker active
  keepAliveInterval = setInterval(() => {
    chrome.runtime.getPlatformInfo(() => {
      // This does nothing, just keeps the service worker alive
    });
  }, 20000);
};

keepAlive();

// Re-establish keepalive on service worker startup
chrome.runtime.onStartup.addListener(() => {
  console.log('[oTree Launcher Helper] Browser started, service worker reactivated');
  keepAlive();
});

// Log when service worker is about to be terminated
self.addEventListener('beforeunload', () => {
  console.log('[oTree Launcher Helper] Service worker terminating');
  if (keepAliveInterval) {
    clearInterval(keepAliveInterval);
  }
});

console.log('[oTree Launcher Helper] Background service worker ready');
