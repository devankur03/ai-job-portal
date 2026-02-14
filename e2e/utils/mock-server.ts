export class MockServer {
  private isRunning: boolean = false;

  async start(): Promise<void> {
    console.log('Starting mock server for external services...');
    this.isRunning = true;
    
    // Mock OpenAI API responses
    this.setupOpenAIMock();
    
    // Mock S3 upload responses
    this.setupS3Mock();
  }

  async stop(): Promise<void> {
    console.log('Stopping mock server...');
    this.isRunning = false;
  }

  private setupOpenAIMock(): void {
    // In a real implementation, this would intercept OpenAI API calls
    // For Playwright, we can use route interception in tests
    console.log('OpenAI mock configured');
  }

  private setupS3Mock(): void {
    // In a real implementation, this would intercept S3 API calls
    console.log('S3 mock configured');
  }

  // Mock response generators
  static getMockAIAnalysis() {
    return {
      matchScore: 85,
      analysis: {
        summary: 'Strong candidate with relevant experience',
        strengths: ['Technical skills match', 'Experience level appropriate'],
        weaknesses: ['Could improve communication skills'],
        recommendations: ['Consider for interview'],
      },
    };
  }

  static getMockS3UploadResponse() {
    return {
      success: true,
      url: 'https://mock-s3-bucket.s3.amazonaws.com/resumes/test-resume.pdf',
      key: 'resumes/test-resume.pdf',
    };
  }

  static getMockResumeAnalysis() {
    return {
      score: 78,
      skills: ['JavaScript', 'TypeScript', 'React', 'Node.js'],
      experience: '5 years',
      education: "Bachelor's in Computer Science",
      summary: 'Experienced full-stack developer with strong frontend skills',
    };
  }
}

// Route handler for mocking API responses in Playwright
export async function setupApiMocks(page: any): Promise<void> {
  // Mock OpenAI API
  await page.route('**/api.openai.com/**', async (route: any) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        choices: [
          {
            message: {
              content: JSON.stringify(MockServer.getMockAIAnalysis()),
            },
          },
        ],
      }),
    });
  });

  // Mock S3 uploads
  await page.route('**/s3.amazonaws.com/**', async (route: any) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(MockServer.getMockS3UploadResponse()),
    });
  });

  // Mock presigned URL generation
  await page.route('**/api/v1/profile/resume/upload-url', async (route: any) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        success: true,
        data: {
          uploadUrl: 'https://mock-s3-bucket.s3.amazonaws.com/upload',
          key: 'resumes/test-resume.pdf',
        },
      }),
    });
  });
}
