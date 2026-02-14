# Testing Guide

This document explains how to run all types of tests in the AI Job Portal application.

## Overview

The project includes three types of tests:

| Test Type | Framework | Location | Purpose |
|-----------|-----------|----------|---------|
| Backend Unit Tests | Jest | `backend/src/__tests__/` | Test backend services, validators, and utilities |
| Frontend Unit Tests | Jest + React Testing Library | `frontend/src/__tests__/` | Test React components and hooks |
| E2E Tests | Playwright | `e2e/tests/` | Test full user flows in the browser |

---

## Prerequisites

Before running tests, ensure you have:

1. **Node.js** (v18+) installed
2. **Dependencies installed** in all directories:
   ```bash
   # Install root dependencies (for E2E tests)
   cd job-portal
   npm install

   # Install backend dependencies
   cd backend
   npm install

   # Install frontend dependencies
   cd ../frontend
   npm install
   ```

3. **For E2E tests**: Both backend and frontend servers must be running

---

## Backend Unit Tests

Backend unit tests cover services, validators, and business logic.

### Run All Backend Tests
```bash
cd job-portal/backend
npm test
```

### Run Tests in Watch Mode
```bash
cd job-portal/backend
npm run test:watch
```

### Run Tests with Coverage
```bash
cd job-portal/backend
npm run test:coverage
```

### Run Specific Test File
```bash
cd job-portal/backend
npm test -- --testPathPattern="auth.service"
```

### Test Structure
```
backend/src/__tests__/
├── services/
│   ├── auth.service.test.ts
│   ├── job.service.test.ts
│   ├── application.service.test.ts
│   ├── company.service.test.ts
│   └── profile.service.test.ts
└── validators/
    └── auth.validator.test.ts
```

---

## Frontend Unit Tests

Frontend unit tests cover React components using Jest and React Testing Library.

### Run All Frontend Tests
```bash
cd job-portal/frontend
npm test
```

### Run Tests in Watch Mode
```bash
cd job-portal/frontend
npm run test:watch
```

### Run Tests with Coverage
```bash
cd job-portal/frontend
npm run test:coverage
```

### Run Specific Test File
```bash
cd job-portal/frontend
npm test -- --testPathPattern="HomePage"
```

### Test Structure
```
frontend/src/__tests__/
├── components/
│   └── Button.test.tsx
└── pages/
    └── HomePage.test.tsx
```

---

## E2E (End-to-End) Tests

E2E tests use Playwright to test complete user flows in a real browser.

### Prerequisites for E2E Tests

1. **Start the backend server** (in one terminal):
   ```bash
   cd job-portal/backend
   npm run dev
   ```

2. **Start the frontend server** (in another terminal):
   ```bash
   cd job-portal/frontend
   npm run dev
   ```

3. **Ensure database is running** with test data (optional)

### Run All E2E Tests
```bash
cd job-portal
npx playwright test
```

### Run E2E Tests with UI Mode
```bash
cd job-portal
npx playwright test --ui
```

### Run E2E Tests in Headed Mode (see browser)
```bash
cd job-portal
npx playwright test --headed
```

### Run Specific Browser Only
```bash
# Chromium only
npx playwright test --project=chromium

# Firefox only
npx playwright test --project=firefox

# WebKit (Safari) only
npx playwright test --project=webkit
```

### Run Specific Test File
```bash
npx playwright test e2e/tests/auth.spec.ts
```

### Run Tests with Specific Tag/Pattern
```bash
npx playwright test --grep "should register"
```

### View Test Report
```bash
npx playwright show-report
```

### Debug Failed Tests
```bash
# Show trace for failed tests
npx playwright show-trace test-results/<test-folder>/trace.zip

# Run with debug mode
npx playwright test --debug
```

### E2E Test Structure
```
e2e/
├── tests/
│   ├── auth.spec.ts           # Authentication tests
│   ├── candidate-flow.spec.ts # Candidate user flows
│   ├── recruiter-flow.spec.ts # Recruiter user flows
│   └── admin-flow.spec.ts     # Admin/public page tests
├── fixtures/
│   └── test-fixtures.ts       # Shared test fixtures
├── utils/
│   ├── test-helpers.ts        # Helper functions
│   └── mock-server.ts         # API mocking utilities
└── auth.setup.ts              # Authentication setup
```

---

## Running All Tests

### Quick Test Commands

```bash
# Run all backend tests
cd job-portal/backend && npm test

# Run all frontend tests
cd job-portal/frontend && npm test

# Run all E2E tests (requires servers running)
cd job-portal && npx playwright test --project=chromium
```

### Full Test Suite Script

Create a script to run all tests:

```bash
#!/bin/bash
# run-all-tests.sh

echo "=== Running Backend Unit Tests ==="
cd backend && npm test
BACKEND_EXIT=$?

echo ""
echo "=== Running Frontend Unit Tests ==="
cd ../frontend && npm test
FRONTEND_EXIT=$?

echo ""
echo "=== Running E2E Tests ==="
cd .. && npx playwright test --project=chromium
E2E_EXIT=$?

echo ""
echo "=== Test Summary ==="
echo "Backend Tests: $([ $BACKEND_EXIT -eq 0 ] && echo 'PASSED' || echo 'FAILED')"
echo "Frontend Tests: $([ $FRONTEND_EXIT -eq 0 ] && echo 'PASSED' || echo 'FAILED')"
echo "E2E Tests: $([ $E2E_EXIT -eq 0 ] && echo 'PASSED' || echo 'FAILED')"
```

---

## CI/CD Integration

The project includes GitHub Actions workflow for automated testing:

**File**: `.github/workflows/e2e-tests.yml`

This workflow:
- Runs on push to `main` and `develop` branches
- Runs on pull requests
- Sets up PostgreSQL database
- Installs dependencies
- Runs backend and frontend servers
- Executes Playwright E2E tests
- Uploads test artifacts on failure

---

## Troubleshooting

### Backend Tests Failing

1. **Check mock setup**: Ensure Prisma mocks are correctly configured
2. **Check error assertions**: Use `.toThrow()` or check error messages

### Frontend Tests Failing

1. **Check component rendering**: Ensure all required providers are wrapped
2. **Check async operations**: Use `waitFor` for async state updates

### E2E Tests Failing

1. **Check servers are running**: Both backend (port 5000) and frontend (port 3000)
2. **Check database connection**: Ensure PostgreSQL is running
3. **Increase timeouts**: Some operations may need longer timeouts
4. **Check selectors**: Use Playwright Inspector to verify selectors:
   ```bash
   npx playwright codegen http://localhost:3000
   ```

### Common Issues

| Issue | Solution |
|-------|----------|
| "Connection refused" | Start backend/frontend servers |
| "Timeout exceeded" | Increase timeout in test or check server response |
| "Element not found" | Verify selector using browser DevTools |
| "Multiple elements found" | Use more specific selector |

---

## Test Coverage Goals

| Area | Target Coverage |
|------|-----------------|
| Backend Services | 80%+ |
| Frontend Components | 70%+ |
| E2E Critical Paths | 100% |

---

## Writing New Tests

### Backend Test Template
```typescript
import { describe, it, expect, beforeEach, jest } from '@jest/globals';

describe('ServiceName', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should do something', async () => {
    // Arrange
    // Act
    // Assert
  });
});
```

### Frontend Test Template
```typescript
import { render, screen } from '@testing-library/react';
import { ComponentName } from '@/components/ComponentName';

describe('ComponentName', () => {
  it('renders correctly', () => {
    render(<ComponentName />);
    expect(screen.getByText('Expected Text')).toBeInTheDocument();
  });
});
```

### E2E Test Template
```typescript
import { test, expect } from '@playwright/test';

test.describe('Feature Name', () => {
  test('should do something', async ({ page }) => {
    await page.goto('/path');
    await expect(page.locator('selector')).toBeVisible();
  });
});
```
