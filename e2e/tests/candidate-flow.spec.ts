import { test, expect } from '@playwright/test';
import { generateTestEmail } from '../utils/test-helpers';

test.describe('Candidate Flow Tests', () => {
  test.describe('Jobs Page', () => {
    test('should display jobs listing page', async ({ page }) => {
      await page.goto('/jobs');
      await expect(page.locator('h1')).toBeVisible();
    });

    test('should load jobs page without errors', async ({ page }) => {
      await page.goto('/jobs');
      await page.waitForLoadState('networkidle');
      await expect(page).toHaveURL('/jobs');
    });
  });

  test.describe('Candidate Registration', () => {
    test('should register candidate and redirect', async ({ page }) => {
      const email = generateTestEmail('candidate-reg');
      
      await page.goto('/register');
      await page.click('text=Job Seeker');
      await page.fill('input#name', 'Test Candidate');
      await page.fill('input#email', email);
      await page.fill('input#password', 'TestPassword123');
      await page.click('button[type="submit"]');
      
      // Wait for redirect to candidate area
      await expect(page).toHaveURL(/\/candidate/, { timeout: 30000 });
    });
  });

  test.describe('Candidate Pages', () => {
    test('should access profile page after registration', async ({ page }) => {
      const email = generateTestEmail('candidate-profile');
      
      await page.goto('/register');
      await page.click('text=Job Seeker');
      await page.fill('input#name', 'Profile Test');
      await page.fill('input#email', email);
      await page.fill('input#password', 'TestPassword123');
      await page.click('button[type="submit"]');
      
      await expect(page).toHaveURL(/\/candidate/, { timeout: 30000 });
      
      // Navigate to profile if not already there
      await page.goto('/candidate/profile');
      await expect(page.locator('h1')).toContainText('Profile');
    });

    test('should access dashboard after registration', async ({ page }) => {
      const email = generateTestEmail('candidate-dash');
      
      await page.goto('/register');
      await page.click('text=Job Seeker');
      await page.fill('input#name', 'Dashboard Test');
      await page.fill('input#email', email);
      await page.fill('input#password', 'TestPassword123');
      await page.click('button[type="submit"]');
      
      await expect(page).toHaveURL(/\/candidate/, { timeout: 30000 });
      
      await page.goto('/candidate/dashboard');
      await expect(page.locator('h1')).toContainText('Dashboard');
    });
  });
});
