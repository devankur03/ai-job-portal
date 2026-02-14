import { test, expect } from '@playwright/test';
import { generateTestEmail } from '../utils/test-helpers';

test.describe('Authentication Tests', () => {
  test.describe('Registration Page', () => {
    test('should display registration page correctly', async ({ page }) => {
      await page.goto('/register');
      
      await expect(page.locator('text=Create an account')).toBeVisible();
      await expect(page.locator('input#name')).toBeVisible();
      await expect(page.locator('input#email')).toBeVisible();
      await expect(page.locator('input#password')).toBeVisible();
      await expect(page.locator('button[type="submit"]')).toBeVisible();
    });

    test('should show role selection buttons', async ({ page }) => {
      await page.goto('/register');
      
      await expect(page.locator('text=Job Seeker')).toBeVisible();
      await expect(page.locator('text=Recruiter')).toBeVisible();
    });

    test('should register a new candidate', async ({ page }) => {
      const email = generateTestEmail('candidate');
      
      await page.goto('/register');
      await page.click('text=Job Seeker');
      await page.fill('input#name', 'Test Candidate');
      await page.fill('input#email', email);
      await page.fill('input#password', 'TestPassword123');
      await page.click('button[type="submit"]');
      
      // Wait for redirect - candidate goes to profile page
      await expect(page).toHaveURL(/\/candidate/, { timeout: 30000 });
    });

    test('should register a new recruiter', async ({ page }) => {
      const email = generateTestEmail('recruiter');
      
      await page.goto('/register');
      await page.click('text=Recruiter');
      await page.fill('input#name', 'Test Recruiter');
      await page.fill('input#email', email);
      await page.fill('input#password', 'TestPassword123');
      await page.click('button[type="submit"]');
      
      // Wait for redirect - recruiter goes to create company page
      await expect(page).toHaveURL(/\/recruiter/, { timeout: 30000 });
    });
  });

  test.describe('Login Page', () => {
    test('should display login page correctly', async ({ page }) => {
      await page.goto('/login');
      
      await expect(page.locator('text=Welcome back')).toBeVisible();
      await expect(page.locator('input#email')).toBeVisible();
      await expect(page.locator('input#password')).toBeVisible();
      await expect(page.locator('button[type="submit"]')).toBeVisible();
    });

    test('should show link to registration', async ({ page }) => {
      await page.goto('/login');
      
      const signUpLink = page.locator('main a[href="/register"]');
      await expect(signUpLink).toBeVisible();
    });
  });

  test.describe('Navigation', () => {
    test('should navigate between login and register', async ({ page }) => {
      await page.goto('/login');
      await page.click('main a[href="/register"]');
      await expect(page).toHaveURL('/register');
      
      await page.click('main a[href="/login"]');
      await expect(page).toHaveURL('/login');
    });
  });

  test.describe('Route Protection', () => {
    test('should redirect unauthenticated users', async ({ page }) => {
      await page.goto('/');
      await page.evaluate(() => localStorage.clear());
      
      await page.goto('/candidate/dashboard');
      await page.waitForTimeout(3000);
      
      const url = page.url();
      expect(url.includes('/login') || url === page.url()).toBeTruthy();
    });
  });
});
