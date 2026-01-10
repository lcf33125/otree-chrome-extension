# Architecture Documentation

## Overview

oTree Launcher Helper is a Chrome extension that enhances the oTree Hub user experience by providing one-click shortcuts for common research workflows.

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      User's Browser                          │
│  ┌───────────────────────────────────────────────────────┐  │
│  │           oTree Hub Website                           │  │
│  │  https://www.otreehub.com/projects                   │  │
│  └───────────────────────────────────────────────────────┘  │
│                          ↕                                   │
│  ┌───────────────────────────────────────────────────────┐  │
│  │      Content Script (Injected)                        │  │
│  │  - Detect project links                               │  │
│  │  - Inject custom buttons                              │  │
│  │  - Handle user interactions                           │  │
│  └───────────────────────────────────────────────────────┘  │
│                          ↕                                   │
│  ┌───────────────────────────────────────────────────────┐  │
│  │      Background Service Worker                        │  │
│  │  - Protocol handler registration                      │  │
│  │  - Cross-origin communication                         │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                           ↕
          otree-launcher:// protocol
                           ↕
┌─────────────────────────────────────────────────────────────┐
│                  oTree Launcher (Desktop)                    │
│  - Receive project URL                                       │
│  - Download and extract project                              │
│  - Setup Python environment                                  │
│  - Install dependencies                                      │
│  - Run otree devserver                                       │
└─────────────────────────────────────────────────────────────┘
```

## Component Breakdown

### 1. Content Scripts

**Location**: `pages/content/`

**Purpose**: Inject custom UI elements into oTree Hub pages

**Key Functions**:
- `injectButtons()`: Main entry point, scans DOM for project links
- `createButton()`: Factory function for creating custom buttons
- Button event handlers for each action type

**Targeted Elements**:
```html
<!-- oTree Hub structure -->
<ul>
  <li><a href="...">Demo</a></li>           <!-- + Preview -->
  <li><a href="...">Browse source code</a></li> <!-- + Browser Code Online -->
  <li><a href="...">Download</a></li>       <!-- + Load in oTree Launcher -->
</ul>
```

### 2. Background Service Worker

**Location**: `chrome-extension/src/background/`

**Purpose**: Handle extension lifecycle and protocol communication

**Responsibilities**:
- Register `otree-launcher://` protocol handler
- Manage storage for user preferences
- Handle cross-origin requests if needed

### 3. Popup UI

**Location**: `pages/popup/`

**Purpose**: Extension popup for settings and quick actions

**Features**:
- Show extension status
- Quick links to documentation
- Settings panel (future)

## Data Flow

### Scenario 1: User clicks "Load in oTree Launcher"

1. User clicks custom button on oTree Hub page
2. Content script extracts project download URL
3. Content script constructs protocol URL:
   ```
   otree-launcher://load?url=https://github.com/.../archive/master.zip&name=project-name
   ```
4. Browser invokes registered protocol handler
5. oTree Launcher desktop app receives URL and project name
6. Desktop app executes automated workflow

### Scenario 2: User clicks "Browser Code Online"

1. User clicks custom button
2. Content script extracts GitHub URL from "Browse source code" link
3. Content script transforms URL:
   ```
   github.com/user/repo → github1s.com/user/repo
   ```
4. Opens new tab with transformed URL
5. User sees VS Code web interface

## Protocol Specification

### otree-launcher:// Protocol

**Format**:
```
otree-launcher://load?url=<encoded_url>&name=<project_name>
```

**Parameters**:
- `url` (required): URL-encoded download link for the project zip file
- `name` (optional): Human-readable project name

**Example**:
```
otree-launcher://load?url=https%3A%2F%2Fgithub.com%2Fo树%2Fexample%2Farchive%2Fmaster.zip&name=Example%20Project
```

## Security Considerations

### 1. URL Validation

All URLs passed to the protocol handler must be validated:
- Must be from trusted domains (github.com, otreehub.com)
- Must use HTTPS
- No XSS vectors in URL parameters

### 2. Content Script Isolation

Content scripts run in isolated context:
- Cannot access page's JavaScript variables directly
- Communication via DOM events if needed
- CSP-compliant injection

### 3. Permissions

Extension requests minimal permissions:
- `storage`: For saving user preferences
- `scripting`: For content script injection
- `tabs`: For opening new tabs
- Host permissions limited to `otreehub.com` and `github.com`

## Performance Optimization

### 1. Lazy Loading

- Content script only activates on oTree Hub project pages
- No background processing when not on target pages

### 2. DOM Observation

- Use MutationObserver for dynamic content
- Efficient query selectors to minimize DOM traversal

### 3. Caching

- Cache GitHub URL transformations
- Store user preferences locally

## Future Architecture Enhancements

### Phase 2: Smart Detection
- Detect if oTree Launcher is installed
- Show onboarding banner for new users

### Phase 3: Sync System
- Sync favorites between browser and desktop app
- Cloud-based project bookmarks

### Phase 4: Analytics
- Anonymized usage statistics
- Popular project tracking

## Development Guidelines

### Adding New Buttons

1. Identify target element in oTree Hub DOM
2. Create button factory function in content script
3. Add styling in `styles.css`
4. Update manifest if new permissions needed
5. Test on actual oTree Hub pages

### Testing Strategy

1. **Unit Tests**: Button creation logic
2. **Integration Tests**: Protocol communication
3. **E2E Tests**: Full user workflow on live oTree Hub
4. **Manual Testing**: Browser compatibility (Chrome, Edge, Firefox)

## Deployment

### Build Process

```bash
pnpm build              # Production build
pnpm zip               # Create distributable zip
```

### Chrome Web Store Submission

1. Build production version
2. Update version in `package.json`
3. Create screenshots and promotional images
4. Submit to Chrome Web Store
5. Wait for review (typically 1-3 days)

### Firefox Add-ons

1. Build Firefox version: `pnpm build:firefox`
2. Submit to addons.mozilla.org
3. Different review process than Chrome

## Monitoring & Maintenance

### Error Tracking

- Log errors to chrome.runtime
- User-facing error messages for protocol failures
- Fallback UX when desktop app not installed

### Updates

- Semantic versioning
- Changelog in README
- Migration scripts for breaking changes

## References

- [Chrome Extension Manifest V3](https://developer.chrome.com/docs/extensions/mv3/)
- [Content Scripts Documentation](https://developer.chrome.com/docs/extensions/mv3/content_scripts/)
- [Protocol Handlers](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/registerProtocolHandler)
- [oTree Documentation](https://otree.readthedocs.io/)
