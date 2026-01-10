# oTree Hub Content Script Tests

This directory contains comprehensive tests for the oTree Hub content script functionality.

## Test Files

### 1. E2E Tests: `page-content-otreehub.test.ts`

End-to-end tests using WebdriverIO that test the content script in a real browser environment.

**What it tests:**
- Content script loading on oTree Hub pages
- Button injection next to Demo, Browse source code, and Download links
- URL transformations (GitHub → github1s, Download → protocol URL)
- Dynamic content detection via MutationObserver
- Event handling (clicks, messages)
- DOM manipulation safety
- Project information extraction
- Error handling

**Test Suites:**
1. **Script Loading** - Verifies the content script loads correctly
2. **Button Injection** - Tests button creation and placement
3. **URL Transformation** - Tests GitHub and protocol URL generation
4. **Event Handling** - Tests click events and messages
5. **Dynamic Content Handling** - Tests MutationObserver functionality
6. **Page Detection** - Tests project page identification
7. **Button Styling and Attributes** - Tests CSS classes and HTML attributes
8. **Error Handling** - Tests graceful error handling
9. **Project Information Extraction** - Tests data extraction from HTML

### 2. Unit Tests: `otreehub-helpers.test.ts`

Lightweight unit tests for individual helper functions using jsdom.

**What it tests:**
- `transformToGithub1s()` - URL transformation logic
- `createLauncherProtocolUrl()` - Protocol URL generation
- `createButton()` - Button element creation
- `extractProjectName()` - Project name extraction
- Button injection logic
- URL validation and parsing
- DOM manipulation safety
- Error scenarios

## Running Tests

### Prerequisites

```bash
# Install dependencies
pnpm install
```

### Run E2E Tests

```bash
# Run all E2E tests
pnpm e2e

# Run only oTree Hub tests
pnpm exec wdio run ./tests/e2e/config/wdio.conf.ts --spec ./tests/e2e/specs/page-content-otreehub.test.ts
```

### Run Unit Tests

```bash
# Run all unit tests (if jest/vitest is configured)
pnpm test

# Run specific test file
pnpm test otreehub-helpers.test.ts
```

## Test Structure

### E2E Test Example

```typescript
describe('oTree Hub Content Script', () => {
  it('should inject Preview buttons next to Demo links', async () => {
    await browser.url('https://www.otreehub.com/projects/');

    const previewBtn = await browser.$('a.otree-helper-btn.btn-preview');
    expect(await previewBtn.isExisting()).toBe(true);

    const btnText = await previewBtn.getText();
    expect(btnText).toBe('Preview');
  });
});
```

### Unit Test Example

```typescript
describe('transformToGithub1s', () => {
  test('should transform github.com to github1s.com', () => {
    const input = 'https://github.com/user/repo';
    const expected = 'https://github1s.com/user/repo';
    expect(transformToGithub1s(input)).toBe(expected);
  });
});
```

## Test Coverage

The test suite covers:

✅ **Functionality**
- Button injection for all three button types
- URL transformations
- Project name extraction
- Dynamic content detection
- Multiple projects on same page

✅ **Edge Cases**
- Missing elements
- Invalid URLs
- Empty strings
- Special characters in names
- DOM mutations

✅ **Security**
- `noopener noreferrer` attributes
- URL encoding
- XSS prevention via proper DOM manipulation

✅ **Performance**
- No duplicate button injection
- Efficient DOM queries
- Mutation observer optimization

## HTML Test Data

The tests use real HTML structure from oTree Hub (view-source:https://www.otreehub.com/projects/):

```html
<h3>aqueous-cliffs-60932</h3>
<ul>
  <li><a href="https://aqueous-cliffs-60932.herokuapp.com/">Demo</a></li>
  <li><a href="https://s3.amazonaws.com/.../index.html">Browse source code</a></li>
  <li><a href="https://s3.amazonaws.com/.../project.otreezip">Download</a></li>
</ul>
```

## Expected Button Behavior

### 1. Preview Button
- **Location**: Next to "Demo" link
- **Text**: "Preview"
- **Href**: `https://xindamate.com/blog/otree-launcher/`
- **Target**: `_blank`
- **Class**: `otree-helper-btn btn-preview`

### 2. Browser Code Online Button
- **Location**: Next to "Browse source code" link
- **Text**: "Browser Code Online"
- **Href**: Transformed GitHub URL (github.com → github1s.com)
- **Target**: `_blank`
- **Class**: `otree-helper-btn btn-code`
- **Event**: Sends `CODE_VIEW_OPENED` message

### 3. Load in oTree Launcher Button
- **Location**: Next to "Download" link
- **Text**: "Load in oTree Launcher"
- **Href**: `otree-launcher://load?url=<encoded>&name=<project>`
- **Target**: `_self`
- **Class**: `otree-helper-btn btn-launcher`
- **Event**: Sends `PROJECT_LAUNCHED` message

## Debugging Tests

### View Browser Logs

```typescript
await browser.sessionSubscribe({ events: ['log.entryAdded'] });
const logs: string[] = [];

browser.on('log.entryAdded', logEntry => {
  console.log(logEntry.text);
  logs.push(logEntry.text);
});
```

### Pause for Inspection

```typescript
await browser.pause(5000); // Pause for 5 seconds
await browser.debug(); // Interactive debugging
```

### Take Screenshots

```typescript
await browser.saveScreenshot('./screenshot.png');
```

## Common Issues

### Issue: Content script not loading
**Solution**: Check manifest.json matches configuration and extension is properly loaded

### Issue: Buttons not appearing
**Solution**: Verify DOM structure matches selectors and page has fully loaded

### Issue: URL transformation failing
**Solution**: Check GitHub URL format and ensure it starts with https://github.com

### Issue: Tests timing out
**Solution**: Increase `waitforTimeout` in wdio.conf.ts or add explicit waits

## CI/CD Integration

Add to your CI pipeline:

```yaml
# .github/workflows/test.yml
- name: Run E2E Tests
  run: |
    pnpm install
    pnpm zip
    pnpm e2e
```

## Performance Benchmarks

Expected test execution times:
- Unit tests: < 1 second
- E2E tests: 30-60 seconds (depends on network)
- Full test suite: 1-2 minutes

## Contributing

When adding new features to the oTree Hub content script:

1. Add corresponding E2E tests to `page-content-otreehub.test.ts`
2. Add unit tests for helper functions to `otreehub-helpers.test.ts`
3. Update this README with new test coverage
4. Ensure all tests pass before submitting PR

## Resources

- [WebdriverIO Documentation](https://webdriver.io/docs/api)
- [Mocha Test Framework](https://mochajs.org/)
- [Chrome Extension Testing Best Practices](https://developer.chrome.com/docs/extensions/mv3/tut_testing/)
- [oTree Hub](https://www.otreehub.com/)

## License

MIT
