import { test as setup, expect } from '@playwright/test';
import { ApiClient } from './utils/api-client';

const apiClient = new ApiClient(process.env.API_URL || 'http://localhost:5000/api/v1');

// Setup: Create test users before running tests
setup('create test users', async ({ page }) => {
  // Create candidate user
  try {
    await apiClient.register(
      process.env.TEST_CANDIDATE_EMAIL || 'candidate@test.com',
      process.env.TEST_CANDIDATE_PASSWORD || 'Test123!@#',
      'Test Candidate',
      'CANDIDATE'
    );
    console.log('Candidate user created');
  } catch (error) {
    console.log('Candidate user may already exist');
  }

  // Create recruiter user
  try {
    await apiClient.register(
      process.env.TEST_RECRUITER_EMAIL || 'recruiter@test.com',
      process.env.TEST_RECRUITER_PASSWORD || 'Test123!@#',
      'Test Recruiter',
      'RECRUITER'
    );
    console.log('Recruiter user created');
  } catch (error) {
    console.log('Recruiter user may already exist');
  }

  // Save empty auth state (tests will login as needed)
  await page.goto('/');
  await page.context().storageState({ path: 'e2e/.auth/user.json' });
});
