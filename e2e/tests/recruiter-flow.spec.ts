import { test, expect } from '@playwright/test';
import { generateTestEmail } from '../utils/test-helpers';

test.describe('Recruiter Flow Tests', () => {
  test.describe('Recruiter Registration', () => {
    test('should register recruiter and redirect', async ({ page }) => {
      const email = generateTestEmail('recruiter-reg');
      
      await page.goto('/register');
      await page.click('text=Recruiter');
      await page.fill('input#name', 'Test Recruiter');
      await page.fill('input#email', email);
      await page.fill('input#password', 'TestPassword123');
      await page.click('button[type="submit"]');
      
      // Wait for redirect to recruiter area
      await expect(page).toHaveURL(/\/recruiter/, { timeout: 30000 });
    });
  });

  test.describe('Recruiter Pages', () => {
    test('should access create company page after registration', async ({ page }) => {
      const email = generateTestEmail('recruiter-company');
      
      await page.goto('/register');
      await page.click('text=Recruiter');
      await page.fill('input#name', 'Company Recruiter');
      await page.fill('input#email', email);
      await page.fill('input#password', 'TestPassword123');
      await page.click('button[type="submit"]');
      
      await expect(page).toHaveURL(/\/recruiter/, { timeout: 30000 });
      
      await page.goto('/recruiter/company/create');
      await expect(page.locator('h1')).toContainText('Create Company');
    });

    test('should access dashboard after registration', async ({ page }) => {
      const email = generateTestEmail('recruiter-dash');
      
      await page.goto('/register');
      await page.click('text=Recruiter');
      await page.fill('input#name', 'Dashboard Recruiter');
      await page.fill('input#email', email);
      await page.fill('input#password', 'TestPassword123');
      await page.click('button[type="submit"]');
      
      await expect(page).toHaveURL(/\/recruiter/, { timeout: 30000 });
      
      await page.goto('/recruiter/dashboard');
      await expect(page.locator('h1')).toContainText('Recruiter Dashboard');
    });
  });
});
