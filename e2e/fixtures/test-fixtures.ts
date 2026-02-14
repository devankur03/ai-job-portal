import { test as base, expect, Page, BrowserContext } from '@playwright/test';
import { TestDatabase } from '../utils/test-database';
import { ApiClient } from '../utils/api-client';
import { MockServer } from '../utils/mock-server';

// Test user types
export interface TestUser {
  id?: string;
  email: string;
  password: string;
  name: string;
  role: 'CANDIDATE' | 'RECRUITER' | 'ADMIN';
  token?: string;
}

// Test company type
export interface TestCompany {
  id?: string;
  name: string;
  description: string;
  location: string;
  industry: string;
  size: string;
}

// Test job type
export interface TestJob {
  id?: string;
  title: string;
  description: string;
  location: string;
  locationType: 'onsite' | 'remote' | 'hybrid';
  employmentType: 'full-time' | 'part-time' | 'contract' | 'internship';
  skills: string[];
  salaryMin?: number;
  salaryMax?: number;
}

// Extended test fixtures
type TestFixtures = {
  testDb: TestDatabase;
  apiClient: ApiClient;
  mockServer: MockServer;
  candidateUser: TestUser;
  recruiterUser: TestUser;
  adminUser: TestUser;
  testCompany: TestCompany;
  testJob: TestJob;
  authenticatedPage: Page;
};

// Create extended test with fixtures
export const test = base.extend<TestFixtures>({
  // Database fixture
  testDb: async ({}, use) => {
    const db = new TestDatabase();
    await db.connect();
    await db.seed();
    await use(db);
    await db.cleanup();
    await db.disconnect();
  },

  // API client fixture
  apiClient: async ({}, use) => {
    const client = new ApiClient(process.env.API_URL || 'http://localhost:5000/api/v1');
    await use(client);
  },

  // Mock server fixture
  mockServer: async ({}, use) => {
    const mock = new MockServer();
    await mock.start();
    await use(mock);
    await mock.stop();
  },

  // Pre-configured test users
  candidateUser: async ({}, use) => {
    await use({
      email: process.env.TEST_CANDIDATE_EMAIL || 'candidate@test.com',
      password: process.env.TEST_CANDIDATE_PASSWORD || 'Test123!@#',
      name: 'Test Candidate',
      role: 'CANDIDATE',
    });
  },

  recruiterUser: async ({}, use) => {
    await use({
      email: process.env.TEST_RECRUITER_EMAIL || 'recruiter@test.com',
      password: process.env.TEST_RECRUITER_PASSWORD || 'Test123!@#',
      name: 'Test Recruiter',
      role: 'RECRUITER',
    });
  },

  adminUser: async ({}, use) => {
    await use({
      email: process.env.TEST_ADMIN_EMAIL || 'admin@test.com',
      password: process.env.TEST_ADMIN_PASSWORD || 'Admin123!@#',
      name: 'Test Admin',
      role: 'ADMIN',
    });
  },

  // Test company data
  testCompany: async ({}, use) => {
    await use({
      name: 'E2E Test Company',
      description: 'A company created for E2E testing purposes',
      location: 'San Francisco, CA',
      industry: 'Technology',
      size: 'medium',
    });
  },

  // Test job data
  testJob: async ({}, use) => {
    await use({
      title: 'Senior Software Engineer',
      description: 'We are looking for a talented software engineer to join our team. This is an exciting opportunity to work on cutting-edge technology and make a real impact.',
      location: 'San Francisco, CA',
      locationType: 'hybrid',
      employmentType: 'full-time',
      skills: ['JavaScript', 'TypeScript', 'React', 'Node.js'],
      salaryMin: 120000,
      salaryMax: 180000,
    });
  },

  // Authenticated page fixture
  authenticatedPage: async ({ page, candidateUser, apiClient }, use) => {
    // Login and get token
    const response = await apiClient.login(candidateUser.email, candidateUser.password);
    if (response.token) {
      // Set token in localStorage
      await page.goto('/');
      await page.evaluate((token) => {
        localStorage.setItem('token', token);
      }, response.token);
    }
    await use(page);
  },
});

export { expect };
