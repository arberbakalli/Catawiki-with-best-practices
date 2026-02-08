# Logger Implementation Guide for Playwright Test Automation

## 📚 Overview

This guide provides a production-ready Logger class for your Playwright test automation project.

---

## 🎯 Quick Decision: Console.log vs Logger

### For Your Catawiki Assignment (Current State):

**✅ KEEP console.log** - It's perfect for your assignment because:

- Simple and straightforward
- No additional dependencies
- Easy for reviewers to understand
- Shows debugging visibility
- Appropriate for demonstration projects

### When to Use Logger (Production/Portfolio):

**✅ USE Logger class** when you want to show:

- Production-ready code practices
- Configurable logging (CI vs local)
- Structured logging with context
- Professional software engineering
- Easy troubleshooting in production

---

## 📦 Files Included

1. **Logger.ts** - Core Logger class implementation
2. **logger.config.ts** - Environment-aware configuration
3. **Logger-Examples.ts** - 10 usage examples

---

## 🚀 Quick Start

### Step 1: Add Logger to Your Project

```bash
# Create the utils directory if it doesn't exist
mkdir -p src/utils

# Copy Logger.ts to src/utils/
cp Logger.ts src/utils/Logger.ts
```

### Step 2: Basic Usage

```typescript
import { logger } from '../utils/Logger';

// Simple logging
logger.info('Test started');
logger.debug('Debug information');
logger.warn('Warning message');
logger.error('Error occurred', new Error('Something failed'));
```

### Step 3: Create Module-Specific Loggers

```typescript
import { createLogger } from '../utils/Logger';

const consentLogger = createLogger('CONSENT');
consentLogger.info('Checking cookie consent');
```

---

## 🎨 Features

### 1. Multiple Log Levels

```typescript
enum LogLevel {
  DEBUG = 0, // Detailed diagnostic info
  INFO = 1, // General information
  WARN = 2, // Potential problems
  ERROR = 3, // Error events
  NONE = 4, // No logging
}
```

### 2. Color-Coded Output

- 🔵 DEBUG - Cyan
- 🟢 INFO - Green
- 🟡 WARN - Yellow
- 🔴 ERROR - Red

### 3. Structured Context

```typescript
logger.info('User action', {
  action: 'search',
  keyword: 'train',
  timestamp: Date.now(),
});
```

### 4. Timestamp & Prefix

```
2024-02-08T10:30:45.123Z [CONSENT] [INFO] Cookie bar detected
```

### 5. Child Loggers

```typescript
const parentLogger = Logger.getInstance('[TEST]');
const childLogger = parentLogger.child('PageObject');
// Output: [TEST]:PageObject
```

---

## 📋 Usage Examples

### Example 1: Replace console.log in Cookie Consent

**Before (console.log):**

```typescript
export async function consentPageIfNeeded(page: Page) {
  console.log('[CONSENT] Checking for cookie consent overlay...');

  try {
    // ... code ...
    if (isVisible) {
      console.log('[CONSENT] Cookie bar detected, dismissing...');
      await agreeButton.click();
      console.log('[CONSENT] Cookie bar dismissed successfully');
    }
  } catch (err) {
    console.warn('[CONSENT] Error:', err);
  }
}
```

**After (Logger):**

```typescript
import { createLogger } from '../utils/Logger';

export async function consentPageIfNeeded(page: Page): Promise<void> {
  const logger = createLogger('CONSENT');

  logger.info('Checking for cookie consent overlay');

  try {
    // ... code ...
    if (isVisible) {
      logger.info('Cookie bar detected, dismissing');
      await agreeButton.click();
      logger.info('Cookie bar dismissed successfully');
    }
  } catch (error) {
    logger.warn('Error handling cookie bar', { error });
  }
}
```

### Example 2: In Page Objects

```typescript
import { Page, Locator } from '@playwright/test';
import { createLogger } from '../utils/Logger';

export class HomePage extends BasePage {
  private readonly logger = createLogger('HomePage');

  async searchForKeyword(keyword: string): Promise<void> {
    this.logger.info('Searching for keyword', { keyword });
    await this.searchInput.fill(keyword);
    await this.searchButton.click();
    this.logger.debug('Search submitted');
  }
}
```

### Example 3: In Tests

```typescript
import { test } from '@playwright/test';
import { createLogger } from '../utils/Logger';

test('should search and extract details', async ({ page }) => {
  const logger = createLogger('TEST');

  logger.step(1, 'Navigate to homepage');
  // ... test code ...

  logger.step(2, 'Search for keyword');
  // ... test code ...

  logger.result('PASS', 'Test completed successfully');
});
```

---

## ⚙️ Configuration

### Set Log Level by Environment

**Option 1: Environment Variable**

```bash
# Development (verbose)
LOG_LEVEL=DEBUG npm test

# CI (less verbose)
LOG_LEVEL=INFO npm test

# Production (minimal)
LOG_LEVEL=WARN npm test
```

**Option 2: Programmatic**

```typescript
import { logger, LogLevel } from '../utils/Logger';

if (process.env.CI) {
  logger.setLogLevel(LogLevel.INFO);
} else {
  logger.setLogLevel(LogLevel.DEBUG);
}
```

**Option 3: Auto-Configure**

```typescript
// In playwright.config.ts
import { configureLogger } from './src/utils/logger.config';

export default defineConfig({
  globalSetup: () => {
    configureLogger(); // Auto-detects environment
  },
  // ... rest of config
});
```

---

## 🔄 Migration Strategy

### Gradual Migration (Recommended)

**Phase 1: Add Logger (Week 1)**

- Create `src/utils/Logger.ts`
- Keep existing console.log for now
- No breaking changes

**Phase 2: New Code Uses Logger (Week 2)**

- All new code uses Logger
- Old code still uses console.log
- Both coexist peacefully

**Phase 3: Migrate Critical Paths (Week 3)**

- Migrate cookie consent function
- Migrate page objects
- Migrate main test flows

**Phase 4: Complete Migration (Week 4)**

- Migrate remaining console.log
- Remove console.log entirely
- Add ESLint rule: `no-console: error`

---

## 📊 Comparison: Console.log vs Logger

| Feature                | console.log       | Logger Class             |
| ---------------------- | ----------------- | ------------------------ |
| **Simplicity**         | ✅ Very simple    | ⚠️ More setup            |
| **Configuration**      | ❌ None           | ✅ Environment-aware     |
| **Structured Logging** | ❌ No             | ✅ Yes (context objects) |
| **Log Levels**         | ⚠️ log/warn/error | ✅ DEBUG/INFO/WARN/ERROR |
| **Disable in CI**      | ❌ Hard           | ✅ Easy (LogLevel.NONE)  |
| **Color Coding**       | ❌ No             | ✅ Yes                   |
| **Timestamps**         | ❌ No             | ✅ Yes                   |
| **Module Prefixes**    | ⚠️ Manual         | ✅ Automatic             |
| **Production Ready**   | ❌ No             | ✅ Yes                   |
| **Assignment Ready**   | ✅ Yes            | ✅ Yes (shows skill)     |

---

## 🎯 Recommendation for Your Catawiki Assignment

### Option A: Keep console.log (Simpler)

**Best if:**

- ✅ You want to keep things simple
- ✅ Assignment deadline is tight
- ✅ You're comfortable with current approach

**Benefit:** Works perfectly fine, reviewers understand it immediately

### Option B: Add Logger (Show Production Skills)

**Best if:**

- ✅ You want to demonstrate production practices
- ✅ You have time to implement properly
- ✅ You want to stand out in the review

**Benefit:** Shows you understand production-ready code patterns

### My Recommendation: **Hybrid Approach**

1. **Keep console.log for now** ✅
2. **Add Logger class to project** ✅
3. **Add comment in cookie consent:**
   ```typescript
   /**
    * Note: Using console.log for assignment visibility.
    * Production implementation available in src/utils/Logger.ts
    */
   ```
4. **Mention in README:**

   ```markdown
   ## Production Considerations

   The project includes a production-ready Logger class (`src/utils/Logger.ts`)
   with configurable log levels and structured logging. Current implementation
   uses console.log for assignment clarity and reviewer visibility.
   ```

**This shows:**

- ✅ You understand production practices
- ✅ You made an intentional choice (console.log for clarity)
- ✅ You have production-ready code available
- ✅ You respect reviewers' time (simple = good)

---

## 🚀 Next Steps

### If Keeping console.log:

1. Add Logger.ts to project (for reference)
2. Add comment explaining choice
3. Mention in README

### If Migrating to Logger:

1. Copy Logger.ts to `src/utils/`
2. Start with cookie consent function
3. Gradually migrate page objects
4. Update tests last
5. Test thoroughly

---

## 📚 Additional Resources

- **Winston** (if you need file logging): https://github.com/winstonjs/winston
- **Pino** (if you need super fast logging): https://github.com/pinojs/pino
- **Playwright Reporter** (for test-specific logging): https://playwright.dev/docs/test-reporters

---

**TL;DR: Your current console.log approach is perfectly fine for the assignment. Add the Logger class if you want to show production-ready skills, but don't feel obligated to migrate everything.** ✅
