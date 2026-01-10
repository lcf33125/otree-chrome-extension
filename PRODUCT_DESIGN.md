# Product Design Document

## Executive Summary

oTree Launcher Helper is a Chrome extension that transforms the oTree Hub browsing experience by eliminating friction in the research workflow. It enables researchers to go from discovering a project on oTree Hub to running it locally in under 30 seconds, compared to the traditional 5-10 minute manual process.

## Problem Statement

### Current Pain Points

**For oTree Researchers:**
1. **Complex Setup Process**: Downloading a project requires multiple manual steps:
   - Download ZIP file
   - Extract to appropriate directory
   - Open terminal/command prompt
   - Navigate to project directory
   - Create virtual environment
   - Install dependencies
   - Run database migrations
   - Start development server

2. **Code Preview Limitations**:
   - GitHub's web interface is basic for code reading
   - Must clone repository to read code in proper IDE
   - No quick way to browse project structure

3. **Discovery Gap**:
   - No easy way to bookmark or track interesting projects
   - Difficult to remember project URLs
   - No integration between browser and local development environment

### Target Users

1. **Academic Researchers**: Economics, psychology, political science professors
2. **Graduate Students**: Learning oTree for dissertation research
3. **Research Assistants**: Setting up experiments for research labs
4. **Experimental Economists**: Running behavioral economics studies

### User Research Insights

From oTree community forums and GitHub discussions:
- "Setting up oTree projects is the biggest barrier to entry"
- "I wish there was a one-click way to try out example projects"
- "Half my students struggle with Python environment setup"

## Product Vision

### Core Philosophy: "Light Server, Heavy Local"

Instead of building expensive cloud infrastructure, we leverage existing tools:
- **GitHub** for code hosting
- **github1s.com** for instant code preview
- **Local oTree Launcher** for execution
- **VS Code** for professional editing

This approach:
- ✅ Minimizes infrastructure costs
- ✅ Maximizes security (code runs locally)
- ✅ Leverages mature ecosystems
- ✅ Provides offline capabilities

### Three-Tier Integration

```
┌─────────────────────────────────────────────────┐
│  Chrome Extension (Traffic Entry Point)         │
│  - Injects enhanced UI                          │
│  - Captures user intent                         │
│  - Routes to appropriate tool                   │
└─────────────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────────────┐
│  oTree Launcher (Control Center)                │
│  - Environment management                       │
│  - Dependency automation                        │
│  - Project organization                         │
└─────────────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────────────┐
│  VS Code (Professional Tool)                    │
│  - Code editing                                 │
│  - Debugging                                    │
│  - Version control                              │
└─────────────────────────────────────────────────┘
```

## Feature Specification

### Phase 1: Core Functionality (MVP) ✅

#### Feature 1.1: Preview Button
**Location**: Next to "Demo" link on oTree Hub

**Behavior**:
- Opens oTree Launcher documentation in new tab
- Links to: `https://xindamate.com/blog/otree-launcher/`

**Value**: Educates users about the desktop app while they browse projects

#### Feature 1.2: Browser Code Online
**Location**: Next to "Browse source code" link

**Behavior**:
- Transforms GitHub URL: `github.com/...` → `github1s.com/...`
- Opens VS Code web interface in new tab
- Instant code browsing without cloning

**Value**:
- Zero setup code reading
- Professional IDE interface
- Fast project evaluation

#### Feature 1.3: Load in oTree Launcher
**Location**: Next to "Download" link

**Behavior**:
1. Extracts project download URL
2. Constructs protocol URL: `otree-launcher://load?url=...`
3. Invokes desktop app
4. Desktop app handles:
   - Download
   - Extraction
   - Environment setup
   - Dependency installation
   - Server launch

**Value**:
- One-click project execution
- Eliminates manual setup
- Reduces errors from misconfiguration

### Phase 2: Enhanced Features

#### Feature 2.1: Smart Installation Detection
**Trigger**: User visits oTree Hub without Launcher installed

**Behavior**:
- Non-intrusive banner at top of page
- Message: "Install oTree Launcher for one-click project execution"
- Dismissible (stored in extension storage)
- Direct link to download page

**Value**: Increases Launcher adoption rate

#### Feature 2.2: Version Compatibility Pre-check
**Behavior**:
- Extract oTree version from `requirements.txt`
- Check against local Launcher capabilities
- Warn if incompatible
- Suggest upgrade path

**Value**: Prevents runtime errors, better UX

#### Feature 2.3: Project Favorites Sync
**Behavior**:
- "Add to Favorites" star icon on each project
- Syncs to oTree Launcher desktop app
- View favorites in extension popup
- Quick access from desktop app

**Value**: Personal research library management

#### Feature 2.4: Community Ratings Display
**Behavior**:
- Display community ratings from xindamate.com
- Show "Tested ✓" badge for verified projects
- Link to troubleshooting guides

**Value**: Build trust, reduce friction

### Phase 3: Growth & Ecosystem

#### Feature 3.1: GitHub Badge Integration
**Deliverable**: SVG badge developers can add to their README

```markdown
[![Run in oTree Launcher](badge_url)](launcher_url)
```

**Value**:
- Viral growth mechanism
- Developer buy-in
- Community building

#### Feature 3.2: Usage Analytics Dashboard
**Privacy**: Fully anonymized, opt-in

**Metrics**:
- Most launched projects
- Average time to first run
- Success rate of launches

**Value**:
- Product improvement insights
- Community engagement ("X researchers used this today")

#### Feature 3.3: Multi-language Support
**Languages**: English, Chinese (Simplified), Chinese (Traditional)

**Rationale**: Large oTree user base in Asia

### Phase 4: Advanced Integration

#### Feature 4.1: VS Code Direct Launch
**Behavior**:
- "Edit in VS Code" button
- Invokes `code .` command via Launcher
- Opens project in local VS Code

**Value**: Seamless local development workflow

#### Feature 4.2: Environment Export/Sharing
**Behavior**:
- Export environment as shareable code
- Other researchers can recreate exact setup
- Version-locked dependencies

**Value**: Reproducible research

## User Experience Flows

### Flow 1: First-Time User
1. User installs extension from Chrome Web Store
2. Visits oTree Hub to browse projects
3. Sees new buttons but no Launcher installed
4. Banner appears: "Install oTree Launcher for best experience"
5. Clicks banner → Downloads Launcher
6. Returns to oTree Hub
7. Clicks "Load in oTree Launcher"
8. Desktop app opens, project starts automatically
9. Browser opens `localhost:8000` showing running experiment

**Success Metric**: Time from install to first successful project launch < 5 minutes

### Flow 2: Experienced User
1. User sees interesting project on oTree Hub
2. Clicks "Browser Code Online" to preview code
3. Decides to run it locally
4. Clicks "Load in oTree Launcher"
5. Project launches automatically in 30 seconds
6. User makes modifications in VS Code
7. Refreshes browser to see changes

**Success Metric**: Average time from discovery to modification < 2 minutes

### Flow 3: Researcher Sharing Project
1. User creates oTree project
2. Uploads to GitHub
3. Adds "Run in oTree Launcher" badge to README
4. Submits to oTree Hub
5. Other researchers discover project
6. One-click launch via extension

**Success Metric**: Projects with badge get 3x more trials

## Design Principles

### 1. Non-Intrusive
- Buttons use subtle red outline (matches oTree Hub aesthetic)
- No popup overlays or modal dialogs
- Respects user's browsing flow

### 2. Progressive Enhancement
- Extension enhances existing UI
- Doesn't break if Launcher not installed
- Graceful degradation

### 3. Zero Configuration
- Works out of the box
- No settings required (but available)
- Smart defaults

### 4. Fast & Lightweight
- Extension loads in <100ms
- Minimal memory footprint
- No background CPU usage

## Competitive Analysis

### Existing Solutions

1. **Manual Download**: Free but time-consuming (5-10 min)
2. **oTree Studio**: Cloud-based but expensive ($$$)
3. **GitHub Codespaces**: Cloud IDE but requires setup and costs

### Our Advantages

| Feature | oTree Launcher Helper | oTree Studio | Manual |
|---------|----------------------|--------------|---------|
| Cost | Free | $20+/month | Free |
| Setup Time | 30 sec | 5 min | 10 min |
| Offline | ✅ | ❌ | ✅ |
| Full Python | ✅ | Limited | ✅ |
| VS Code Integration | ✅ | ❌ | Manual |

## Success Metrics

### North Star Metric
**Average time from project discovery to first local execution**
- Current: 8.5 minutes
- Target (6 months): 45 seconds

### Key Performance Indicators (KPIs)

**Adoption**:
- Extension installs: 1,000 in first 3 months
- Daily active users: 200 by month 6
- Launcher adoption rate: 60% of extension users

**Engagement**:
- Projects launched per user per week: 3
- Return usage rate: 70% weekly active

**Quality**:
- Launch success rate: >95%
- Average rating: 4.5+ stars
- Support ticket rate: <2% of users

## Go-to-Market Strategy

### Phase 1: Seed Users (Months 1-2)
- Direct outreach to oTree Google Group members
- Post in academic economics forums
- Contact popular oTree project authors

### Phase 2: Community Building (Months 3-4)
- Create tutorial videos
- Write blog posts on xindamate.com
- Present at academic conferences (ESA, etc.)

### Phase 3: Viral Growth (Months 5-6)
- Launch GitHub badge program
- Partner with oTree Hub for featured placement
- Academic paper: "Reducing Friction in Experimental Economics Research"

### Phase 4: Sustainability (Months 7+)
- Premium features for labs (team management, etc.)
- Institutional licenses
- Training workshops

## Technical Constraints

### Must-Haves
- Works on Chrome 90+
- Compatible with Windows 10+, macOS 11+
- <5MB extension size
- Works offline after initial install

### Nice-to-Haves
- Firefox support
- Safari support (requires different protocol handler)
- Mobile device detection (show "Desktop only" message)

## Risk Assessment

### Technical Risks

**Risk 1**: Protocol handler conflicts with other apps
- **Mitigation**: Use unique protocol name `otree-launcher://`
- **Likelihood**: Low
- **Impact**: Medium

**Risk 2**: oTree Hub changes DOM structure
- **Mitigation**: Robust selectors, regular monitoring
- **Likelihood**: Medium
- **Impact**: High

**Risk 3**: GitHub rate limiting for URL transformations
- **Mitigation**: Client-side URL rewriting (no API calls)
- **Likelihood**: Low
- **Impact**: Low

### Business Risks

**Risk 1**: Low adoption rate
- **Mitigation**: Free forever, strong community presence
- **Likelihood**: Medium
- **Impact**: High

**Risk 2**: oTree Hub official integration makes extension obsolete
- **Mitigation**: Build features they won't (local-first)
- **Likelihood**: Low
- **Impact**: High

## Future Vision (2-3 Years)

### Ecosystem Play
- oTree Launcher becomes standard tool for oTree researchers
- "Works with oTree Launcher" becomes quality signal
- Integration with university IT systems
- Course adoption in experimental economics programs

### Platform Evolution
- Real-time collaboration features
- Cloud backup/sync of projects
- Integrated participant recruitment
- Data analysis pipeline integration

## Conclusion

oTree Launcher Helper bridges the gap between discovering research projects online and running them locally. By eliminating setup friction, we empower researchers to focus on science rather than configuration.

**Core Value Proposition**:
"From discovery to execution in 30 seconds."

---

**Document Version**: 1.0
**Last Updated**: 2026-01-10
**Owner**: Product & Engineering Team
