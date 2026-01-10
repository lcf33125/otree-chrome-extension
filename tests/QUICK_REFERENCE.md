# Quick Test Reference

## 🚀 Run Tests

```bash
# All E2E tests
pnpm e2e

# Specific test file
pnpm exec wdio run ./tests/e2e/config/wdio.conf.ts --spec ./tests/e2e/specs/page-content-otreehub.test.ts

# Unit tests (when configured)
pnpm test
```

## 📁 Test Files

| File | Type | Tests |
|------|------|-------|
| `tests/e2e/specs/page-content-otreehub.test.ts` | E2E | 28 browser tests |
| `tests/unit/otreehub-helpers.test.ts` | Unit | 45 function tests |
| `tests/mock-otreehub.html` | Manual | Interactive test page |

## 🎯 What's Tested

✅ Button injection (Preview, Browser Code, Launcher)
✅ URL transformations (GitHub → github1s, Download → protocol)
✅ Event handling (clicks, messages)
✅ Dynamic content detection (MutationObserver)
✅ Error handling and edge cases
✅ DOM manipulation safety
✅ Project information extraction

## 🧪 Manual Testing

1. Build: `pnpm build`
2. Load extension in Chrome (`chrome://extensions`)
3. Open: `tests/mock-otreehub.html`
4. Test button injection and interactions

## 📊 Expected Results

Each project should have **3 buttons**:
- **Preview** → https://xindamate.com/blog/otree-launcher/
- **Browser Code Online** → github1s.com URL
- **Load in oTree Launcher** → otree-launcher:// protocol

## 🐛 Debug Commands

```bash
# Run with debug mode
DEBUG=true pnpm e2e

# Take screenshot during test
await browser.saveScreenshot('./debug.png')

# Pause for inspection
await browser.debug()
```

## 📚 Documentation

- Detailed guide: [tests/OTREEHUB_TESTS.md](OTREEHUB_TESTS.md)
- Full summary: [tests/TEST_SUITE_SUMMARY.md](TEST_SUITE_SUMMARY.md)
- Main README: [README.md](../README.md)
