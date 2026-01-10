<div align="center">

# oTree Launcher Helper

A Chrome extension that enhances the [oTree Hub](https://otreehub.com) workflow for oTree researchers.

![](https://img.shields.io/badge/React-61DAFB?style=flat-square&logo=react&logoColor=black)
![](https://img.shields.io/badge/Typescript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![](https://badges.aleen42.com/src/vitejs.svg)

</div>

## Overview

This Chrome extension transforms the oTree Hub browsing experience by adding powerful one-click shortcuts to project pages. It seamlessly integrates with [oTree Launcher](https://xindamate.com/blog/otree-launcher/) desktop app to enable a complete "cloud discovery → local execution" workflow for oTree researchers.

## Key Features

### 🚀 One-Click Workflows

- **Preview Button**: Quick access to oTree Launcher documentation and tutorials
- **Browser Code Online**: Instantly view project source code in VS Code web editor (github1s.com)
- **Load in oTree Launcher**: Direct integration with desktop app for automatic:
  - Project download and extraction
  - Virtual environment setup
  - Dependency installation
  - Database migration
  - Local server launch

### 🎯 Core Value Proposition

**Eliminates friction in the research workflow:**

Traditional: `Discover → Download → Extract → Configure → Install → Run` (5-10 minutes)

With Extension: `Discover → One Click → Run` (30 seconds)

### 🔄 Desktop Integration

The extension uses a custom protocol handler (`otree-launcher://`) to communicate with the oTree Launcher desktop application, enabling:

- Automatic environment detection
- Smart installation prompts
- Seamless handoff from browser to local development

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Installation](#installation)
- [Development](#development)
- [Product Strategy](#product-strategy)
- [Technical Architecture](#technical-architecture)
- [Roadmap](#roadmap)
- [Contributing](#contributing)

## Product Strategy

### Three-Tier Integration

1. **Chrome Extension** (Traffic Entry): Injects enhanced UI into oTree Hub pages
2. **oTree Launcher** (Control Center): Manages local Python environments and project execution
3. **VS Code** (Professional Tool): Provides code editing capabilities

### Design Philosophy

**"Light Server, Heavy Local"** - Instead of building expensive cloud infrastructure, we leverage:
- GitHub's existing code hosting
- github1s.com for read-only code preview
- Local oTree Launcher for execution and environment management
- VS Code's mature ecosystem for editing

## Technical Architecture

### Built With

- [React](https://reactjs.org/) - UI Components
- [TypeScript](https://www.typescriptlang.org/) - Type Safety
- [Tailwindcss](https://tailwindcss.com/) - Styling
- [Vite](https://vitejs.dev/) - Build Tool
- [Turborepo](https://turbo.build/repo) - Monorepo Management

### Extension Components

This extension targets **oTree Hub** pages (`https://www.otreehub.com/projects/*`) and injects custom functionality through:

- **Content Scripts**: Detect project links and inject action buttons
- **Background Service**: Handle protocol communication with desktop app
- **Custom Protocol**: `otree-launcher://` for seamless desktop integration

### Button Injection Logic

The extension enhances three existing oTree Hub actions:

| Original Button | Enhanced Feature | Implementation |
|----------------|------------------|----------------|
| Demo | + Preview | Links to oTree Launcher documentation |
| Browse source code | + Browser Code Online | Redirects to github1s.com for instant code viewing |
| Download | + Load in oTree Launcher | Triggers `otree-launcher://load?url=...` protocol |

## Installation

### Prerequisites

1. Ensure your node version is >= 22.15.1 (use [nvm](https://github.com/nvm-sh/nvm))
2. Install pnpm globally: `npm install -g pnpm`
3. [Optional] Install [oTree Launcher](https://xindamate.com/blog/otree-launcher/) desktop app for full integration

### Setup

1. Clone this repository:
   ```bash
   git clone https://github.com/lcf33125/otree-chrome-extension.git
   cd otree-chrome-extension
   ```

2. Install dependencies:
   ```bash
   pnpm install
   ```

3. Build and load the extension:

   **For Development:**
   ```bash
   pnpm dev
   ```

   **For Production:**
   ```bash
   pnpm build
   ```

4. Load in Chrome:
   - Open `chrome://extensions`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `dist` directory

### Customization

Edit localization strings in `/packages/i18n/locales/en/messages.json`:
- `extensionName`: Your extension name
- `extensionDescription`: Your extension description

## Development

### Project Structure

```
otree-chrome-extension/
├── chrome-extension/          # Extension configuration
│   └── manifest.ts           # Manifest v3 configuration
├── pages/
│   ├── content/              # Content scripts (injected into oTree Hub)
│   ├── content-ui/           # React components for injection
│   ├── popup/                # Extension popup UI
│   ├── options/              # Options page
│   └── background/           # Background service worker
├── packages/
│   ├── shared/               # Shared types and utilities
│   ├── storage/              # Chrome storage helpers
│   └── i18n/                 # Internationalization
└── dist/                     # Built extension (after build)
```

### Adding Dependencies

**For root:**
```bash
pnpm i <package> -w
```

**For specific module:**
```bash
pnpm i <package> -F <module-name>
```

Example: `pnpm i axios -F content-script`

### Scripts

- `pnpm dev` - Start development server with HMR
- `pnpm build` - Production build
- `pnpm lint` - Run ESLint
- `pnpm lint:fix` - Fix ESLint errors
- `pnpm format` - Format code with Prettier
- `pnpm type-check` - TypeScript type checking
- `pnpm zip` - Build and create zip for distribution
- `pnpm e2e` - Run end-to-end tests (WebdriverIO)
- `pnpm test` - Run unit tests

### Testing

The extension includes comprehensive test coverage for the oTree Hub integration:

- **E2E Tests**: Browser automation tests using WebdriverIO that verify button injection, URL transformations, and event handling
- **Unit Tests**: Lightweight tests for helper functions and DOM manipulation logic
- **Mock HTML**: Local test page that simulates oTree Hub structure for manual testing

See [tests/OTREEHUB_TESTS.md](tests/OTREEHUB_TESTS.md) for detailed testing documentation.

To run tests:
```bash
# Run E2E tests
pnpm e2e

# Run specific test file
pnpm exec wdio run ./tests/e2e/config/wdio.conf.ts --spec ./tests/e2e/specs/page-content-otreehub.test.ts

# Test locally with mock HTML
# 1. Build the extension: pnpm build
# 2. Load extension in Chrome
# 3. Open: tests/mock-otreehub.html
```

## Roadmap

### Phase 1: Core Functionality ✅
- [x] Button injection on oTree Hub
- [x] Protocol handler for desktop communication
- [x] github1s.com integration

### Phase 2: Enhanced Features (In Progress)
- [ ] Smart installation detection banner
- [ ] Version compatibility pre-check
- [ ] Project favorites sync with Launcher
- [ ] Community ratings display

### Phase 3: Growth & Ecosystem
- [ ] GitHub badge for projects
- [ ] Usage analytics dashboard
- [ ] Integration with oTree official documentation
- [ ] Multi-language support

### Phase 4: Advanced Integration
- [ ] VS Code direct launch from extension
- [ ] Environment export/sharing
- [ ] Real-time collaboration features

## Troubleshooting

### Extension not appearing on oTree Hub
- Ensure you're visiting `https://www.otreehub.com/projects/*`
- Check that the extension is enabled in `chrome://extensions`
- Try reloading the extension

### "Load in oTree Launcher" not working
- Install [oTree Launcher](https://xindamate.com/blog/otree-launcher/) desktop app
- Ensure the protocol handler is registered (happens automatically on first launch)
- On Windows, you may need to run the installer as administrator

### Development server frozen
- Stop the dev server (Ctrl+C)
- Run `pnpm dev` again
- If `grpc` error occurs, kill the turbo process and restart

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

### Development Guidelines

1. Follow the existing code style (ESLint + Prettier)
2. Write meaningful commit messages
3. Test your changes on actual oTree Hub pages
4. Update documentation as needed

## Related Projects

- [oTree Launcher](https://xindamate.com/blog/otree-launcher/) - Desktop application for managing oTree projects
- [oTree](https://www.otree.org/) - Platform for behavioral research
- [oTree Hub](https://www.otreehub.com/) - Repository of oTree projects

## License

MIT

## Acknowledgments

Built on top of the excellent [chrome-extension-boilerplate-react-vite](https://github.com/Jonghakseo/chrome-extension-boilerplate-react-vite) by Jonghakseo.

---

Made with ❤️ for the oTree research community
