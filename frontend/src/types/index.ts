export type Role = 'ADMIN' | 'RECRUITER' | 'CANDIDATE';

export type ApplicationStatus = 'PENDING' | 'REVIEWING' | 'SHORTLISTED' | 'REJECTED' | 'ACCEPTED';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  isActive: boolean;
  createdAt: string;
  profile?: Profile;
  company?: Company;
}

export interface Profile {
  id: string;
  userId: string;
  bio?: string;
  skills: string[];
  experience?: string;
  education?: string;
  phone?: string;
  location?: string;
  linkedinUrl?: string;
  githubUrl?: string;
  portfolioUrl?: string;
  resumeUrl?: string;
  aiScore?: number;
  aiAnalysis?: ResumeAnalysis;
  createdAt: string;
  updatedAt: string;
}

export interface ResumeAnalysis {
  overallScore: number;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  skillsExtracted: string[];
  experienceLevel: string;
}

export interface Company {
  id: string;
  recruiterId: string;
  name: string;
  description?: string;
  website?: string;
  industry?: string;
  size?: string;
  location?: string;
  logoUrl?: string;
  createdAt: string;
  updatedAt: string;
  jobs?: Job[];
  _count?: {
    jobs: number;
  };
}

export interface Job {
  id: string;
  companyId: string;
  title: string;
  description: string;
  requirements: string[];
  responsibilities: string[];
  location: string;
  locationType: 'onsite' | 'remote' | 'hybrid';
  salary?: string;
  salaryMin?: number;
  salaryMax?: number;
  currency: string;
  employmentType: 'full-time' | 'part-time' | 'contract' | 'internship';
  experienceLevel?: 'entry' | 'mid' | 'senior' | 'lead';
  skills: string[];
  isActive: boolean;
  expiresAt?: string;
  createdAt: string;
  updatedAt: string;
  company?: Company;
  _count?: {
    applications: number;
  };
}

export interface Application {
  id: string;
  jobId: string;
  candidateId: string;
  status: ApplicationStatus;
  coverLetter?: string;
  matchScore?: number;
  aiAnalysis?: JobMatchAnalysis;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  job?: Job;
  candidate?: User;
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

export interface DashboardStats {
  totalUsers: number;
  totalCandidates: number;
  totalRecruiters: number;
  totalJobs: number;
  activeJobs: number;
  totalApplications: number;
  totalCompanies: number;
  recentApplications: number;
  applicationsByStatus: Record<string, number>;
}

export interface AuthResponse {
  user: User;
  token: string;
}
