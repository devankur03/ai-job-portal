import { Page, expect } from '@playwright/test';

// Login helper
export async function login(page: Page, email: string, password: string): Promise<void> {
  await page.goto('/login');
  await page.fill('input[type="email"]', email);
  await page.fill('input[type="password"]', password);
  await page.click('button[type="submit"]');
  
  // Wait for redirect after successful login
  await page.waitForURL(/\/(candidate|recruiter|admin)/);
}

// Register helper
export async function register(
  page: Page,
  email: string,
  password: string,
  name: string,
  role: 'CANDIDATE' | 'RECRUITER'
): Promise<void> {
  await page.goto('/register');
  await page.fill('input[name="name"]', name);
  await page.fill('input[type="email"]', email);
  await page.fill('input[type="password"]', password);
  
  // Select role
  await page.click(`[data-value="${role}"]`);
  
  await page.click('button[type="submit"]');
  
  // Wait for redirect after successful registration
  await page.waitForURL(/\/(candidate|recruiter)/);
}

// Create company helper (for recruiters)
export async function createCompany(
  page: Page,
  companyData: {
    name: string;
    description?: string;
    location?: string;
    industry?: string;
    size?: string;
  }
): Promise<void> {
  await page.goto('/recruiter/company/create');
  
  await page.fill('input[id="name"]', companyData.name);
  
  if (companyData.description) {
    await page.fill('textarea[id="description"]', companyData.description);
  }
  if (companyData.location) {
    await page.fill('input[id="location"]', companyData.location);
  }
  if (companyData.industry) {
    await page.fill('input[id="industry"]', companyData.industry);
  }
  if (companyData.size) {
    await page.selectOption('select[id="size"]', companyData.size);
  }
  
  await page.click('button[type="submit"]');
  
  // Wait for redirect to dashboard
  await page.waitForURL('/recruiter/dashboard');
}

// Create job helper (for recruiters)
export async function createJob(
  page: Page,
  jobData: {
    title: string;
    description: string;
    location?: string;
    locationType?: string;
    employmentType?: string;
    experienceLevel?: string;
    skills?: string;
    salaryMin?: number;
    salaryMax?: number;
  }
): Promise<void> {
  await page.goto('/recruiter/jobs/create');
  
  await page.fill('input[id="title"]', jobData.title);
  await page.fill('textarea[id="description"]', jobData.description);
  
  if (jobData.location) {
    await page.fill('input[id="location"]', jobData.location);
  }
  if (jobData.locationType) {
    await page.selectOption('select[id="locationType"]', jobData.locationType);
  }
  if (jobData.employmentType) {
    await page.selectOption('select[id="employmentType"]', jobData.employmentType);
  }
  if (jobData.experienceLevel) {
    await page.selectOption('select[id="experienceLevel"]', jobData.experienceLevel);
  }
  if (jobData.skills) {
    await page.fill('input[id="skills"]', jobData.skills);
  }
  if (jobData.salaryMin) {
    await page.fill('input[id="salaryMin"]', jobData.salaryMin.toString());
  }
  if (jobData.salaryMax) {
    await page.fill('input[id="salaryMax"]', jobData.salaryMax.toString());
  }
  
  await page.click('button[type="submit"]');
  
  // Wait for redirect to dashboard
  await page.waitForURL('/recruiter/dashboard');
}

// Apply to job helper (for candidates)
export async function applyToJob(page: Page, jobId: string, coverLetter?: string): Promise<void> {
  await page.goto(`/jobs/${jobId}`);
  
  // Click apply button
  await page.click('button:has-text("Apply Now")');
  
  // If there's a cover letter field, fill it
  if (coverLetter) {
    const coverLetterField = page.locator('textarea[name="coverLetter"]');
    if (await coverLetterField.isVisible()) {
      await coverLetterField.fill(coverLetter);
    }
  }
  
  // Confirm application
  const confirmButton = page.locator('button:has-text("Confirm"), button:has-text("Submit")');
  if (await confirmButton.isVisible()) {
    await confirmButton.click();
  }
  
  // Wait for success message or status change
  await expect(page.locator('text=Already Applied, text=Application submitted')).toBeVisible({ timeout: 10000 });
}

// Update profile helper (for candidates)
export async function updateProfile(
  page: Page,
  profileData: {
    phone?: string;
    location?: string;
    title?: string;
    bio?: string;
    skills?: string;
  }
): Promise<void> {
  await page.goto('/candidate/profile');
  
  if (profileData.phone) {
    await page.fill('input[id="phone"]', profileData.phone);
  }
  if (profileData.location) {
    await page.fill('input[id="location"]', profileData.location);
  }
  if (profileData.title) {
    await page.fill('input[id="title"]', profileData.title);
  }
  if (profileData.bio) {
    await page.fill('textarea[id="bio"]', profileData.bio);
  }
  if (profileData.skills) {
    await page.fill('input[id="skills"]', profileData.skills);
  }
  
  await page.click('button[type="submit"]');
  
  // Wait for success toast
  await expect(page.locator('text=Profile updated')).toBeVisible({ timeout: 5000 });
}

// Logout helper
export async function logout(page: Page): Promise<void> {
  // Click user menu
  await page.click('[data-testid="user-menu"], button:has-text("Logout")');
  
  // Click logout option if menu exists
  const logoutButton = page.locator('text=Logout, text=Sign out');
  if (await logoutButton.isVisible()) {
    await logoutButton.click();
  }
  
  // Wait for redirect to home or login
  await page.waitForURL(/\/(login)?$/);
}

// Wait for page load helper
export async function waitForPageLoad(page: Page): Promise<void> {
  await page.waitForLoadState('networkidle');
}

// Generate unique email for tests
export function generateTestEmail(prefix: string = 'test'): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(7);
  return `${prefix}-${timestamp}-${random}@test.com`;
}

// Generate unique company name
export function generateCompanyName(): string {
  const timestamp = Date.now();
  return `Test Company ${timestamp}`;
}

// Generate unique job title
export function generateJobTitle(): string {
  const titles = ['Software Engineer', 'Product Manager', 'Data Scientist', 'DevOps Engineer'];
  const timestamp = Date.now();
  return `${titles[Math.floor(Math.random() * titles.length)]} ${timestamp}`;
}
