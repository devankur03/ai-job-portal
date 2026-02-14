import OpenAI from 'openai';
import { config } from '../config';
import { prisma } from '../config/database';
import { NotFoundError } from '../utils/errors';

const openai = new OpenAI({
  apiKey: config.openai.apiKey,
});

export interface ResumeAnalysis {
  overallScore: number;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  skillsExtracted: string[];
  experienceLevel: string;
}

export interface JobMatchAnalysis {
  matchScore: number;
  analysis: {
    skillMatch: number;
    experienceMatch: number;
    overallFit: string;
    matchingSkills: string[];
    missingSkills: string[];
    recommendations: string[];
  };
}

export async function analyzeResume(userId: string): Promise<ResumeAnalysis> {
  const profile = await prisma.profile.findUnique({
    where: { userId },
    include: {
      user: {
        select: { name: true },
      },
    },
  });

  if (!profile) {
    throw new NotFoundError('Profile not found');
  }

  const resumeContent = buildResumeContent(profile);

  const completion = await openai.chat.completions.create({
    model: 'gpt-4-turbo-preview',
    messages: [
      {
        role: 'system',
        content: `You are an expert HR consultant and resume analyst. Analyze the following resume and provide a detailed assessment. Return your response as a valid JSON object with the following structure:
{
  "overallScore": <number between 0-100>,
  "strengths": [<array of strength strings>],
  "weaknesses": [<array of weakness strings>],
  "suggestions": [<array of improvement suggestion strings>],
  "skillsExtracted": [<array of identified skills>],
  "experienceLevel": "<entry|mid|senior|lead>"
}`,
      },
      {
        role: 'user',
        content: `Please analyze this resume:\n\n${resumeContent}`,
      },
    ],
    response_format: { type: 'json_object' },
    temperature: 0.3,
  });

  const analysisText = completion.choices[0].message.content;
  
  if (!analysisText) {
    throw new Error('Failed to get AI analysis');
  }

  const analysis: ResumeAnalysis = JSON.parse(analysisText);

  await prisma.profile.update({
    where: { userId },
    data: {
      aiScore: analysis.overallScore,
      aiAnalysis: analysis as any,
    },
  });

  return analysis;
}

export async function analyzeResumeJobMatch(
  profile: any,
  job: any
): Promise<JobMatchAnalysis> {
  const resumeContent = buildResumeContent(profile);
  const jobContent = buildJobContent(job);

  const completion = await openai.chat.completions.create({
    model: 'gpt-4-turbo-preview',
    messages: [
      {
        role: 'system',
        content: `You are an expert HR consultant specializing in candidate-job matching. Analyze how well the candidate's resume matches the job requirements. Return your response as a valid JSON object with the following structure:
{
  "matchScore": <number between 0-100>,
  "analysis": {
    "skillMatch": <number between 0-100>,
    "experienceMatch": <number between 0-100>,
    "overallFit": "<excellent|good|moderate|poor>",
    "matchingSkills": [<array of matching skills>],
    "missingSkills": [<array of required skills the candidate lacks>],
    "recommendations": [<array of recommendations for the recruiter>]
  }
}`,
      },
      {
        role: 'user',
        content: `Resume:\n${resumeContent}\n\nJob Description:\n${jobContent}`,
      },
    ],
    response_format: { type: 'json_object' },
    temperature: 0.3,
  });

  const analysisText = completion.choices[0].message.content;
  
  if (!analysisText) {
    throw new Error('Failed to get AI analysis');
  }

  return JSON.parse(analysisText);
}

export async function generateJobDescription(
  title: string,
  company: string,
  requirements: string[],
  skills: string[]
): Promise<string> {
  const completion = await openai.chat.completions.create({
    model: 'gpt-4-turbo-preview',
    messages: [
      {
        role: 'system',
        content: 'You are an expert HR copywriter. Generate a compelling and professional job description based on the provided information.',
      },
      {
        role: 'user',
        content: `Generate a job description for:
Title: ${title}
Company: ${company}
Key Requirements: ${requirements.join(', ')}
Required Skills: ${skills.join(', ')}

Please write a professional, engaging job description that would attract top talent.`,
      },
    ],
    temperature: 0.7,
  });

  return completion.choices[0].message.content || '';
}

function buildResumeContent(profile: any): string {
  const parts: string[] = [];

  if (profile.user?.name) {
    parts.push(`Name: ${profile.user.name}`);
  }

  if (profile.bio) {
    parts.push(`Summary: ${profile.bio}`);
  }

  if (profile.skills && profile.skills.length > 0) {
    parts.push(`Skills: ${profile.skills.join(', ')}`);
  }

  if (profile.experience) {
    parts.push(`Experience: ${profile.experience}`);
  }

  if (profile.education) {
    parts.push(`Education: ${profile.education}`);
  }

  if (profile.location) {
    parts.push(`Location: ${profile.location}`);
  }

  return parts.join('\n\n');
}

function buildJobContent(job: any): string {
  const parts: string[] = [];

  parts.push(`Title: ${job.title}`);
  parts.push(`Description: ${job.description}`);

  if (job.requirements && job.requirements.length > 0) {
    parts.push(`Requirements:\n${job.requirements.map((r: string) => `- ${r}`).join('\n')}`);
  }

  if (job.responsibilities && job.responsibilities.length > 0) {
    parts.push(`Responsibilities:\n${job.responsibilities.map((r: string) => `- ${r}`).join('\n')}`);
  }

  if (job.skills && job.skills.length > 0) {
    parts.push(`Required Skills: ${job.skills.join(', ')}`);
  }

  if (job.experienceLevel) {
    parts.push(`Experience Level: ${job.experienceLevel}`);
  }

  parts.push(`Location: ${job.location} (${job.locationType})`);
  parts.push(`Employment Type: ${job.employmentType}`);

  return parts.join('\n\n');
}
