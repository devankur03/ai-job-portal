'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { 
  Briefcase, MapPin, Clock, DollarSign, Building2, 
  ArrowLeft, Loader2, CheckCircle, Users
} from 'lucide-react';
import api from '@/lib/api';

interface Job {
  id: string;
  title: string;
  description: string;
  requirements: string[];
  responsibilities: string[];
  location: string | null;
  locationType: string;
  employmentType: string;
  experienceLevel: string | null;
  salaryMin: number | null;
  salaryMax: number | null;
  skills: string[];
  createdAt: string;
  isActive: boolean;
  company: {
    id: string;
    name: string;
    description: string | null;
    location: string | null;
    logo: string | null;
  };
}

export default function JobDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);

  useEffect(() => {
    if (params.id) {
      fetchJob();
    }
  }, [params.id]);

  const fetchJob = async () => {
    try {
      const response = await api.get(`/jobs/${params.id}`);
      setJob(response.data.data);
      
      // Check if user has already applied
      if (isAuthenticated && user?.role === 'CANDIDATE') {
        try {
          const appResponse = await api.get('/applications/my-applications');
          const applications = appResponse.data.data || [];
          setHasApplied(applications.some((app: any) => app.jobId === params.id));
        } catch (e) {
          // Ignore error
        }
      }
    } catch (error) {
      console.error('Failed to fetch job:', error);
      toast({
        title: 'Error',
        description: 'Failed to load job details',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async () => {
    if (!isAuthenticated) {
      router.push(`/login?redirect=/jobs/${params.id}`);
      return;
    }

    setApplying(true);
    try {
      await api.post('/applications', { jobId: params.id });
      setHasApplied(true);
      toast({
        title: 'Application submitted',
        description: 'Your application has been submitted successfully!',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to submit application',
        variant: 'destructive',
      });
    } finally {
      setApplying(false);
    }
  };

  const formatSalary = (min: number | null, max: number | null) => {
    if (!min && !max) return 'Not specified';
    if (min && max) return `$${min.toLocaleString()} - $${max.toLocaleString()} / year`;
    if (min) return `From $${min.toLocaleString()} / year`;
    return `Up to $${max?.toLocaleString()} / year`;
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getEmploymentTypeLabel = (type: string) => {
    const types: Record<string, string> = {
      'full-time': 'Full-time',
      'part-time': 'Part-time',
      'contract': 'Contract',
      'internship': 'Internship',
      'freelance': 'Freelance',
    };
    return types[type] || type;
  };

  const getExperienceLevelLabel = (level: string | null) => {
    if (!level) return 'Not specified';
    const levels: Record<string, string> = {
      'entry': 'Entry Level',
      'mid': 'Mid Level',
      'senior': 'Senior Level',
      'lead': 'Lead / Manager',
      'executive': 'Executive',
    };
    return levels[level] || level;
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h1 className="text-2xl font-bold mb-4">Job not found</h1>
        <Button asChild>
          <Link href="/jobs">Browse Jobs</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Back button */}
      <Button variant="ghost" className="mb-6" onClick={() => router.back()}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header */}
          <Card>
            <CardHeader>
              <div className="flex items-start gap-4">
                <div className="h-16 w-16 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  {job.company.logo ? (
                    <img src={job.company.logo} alt={job.company.name} className="h-14 w-14 object-contain rounded" />
                  ) : (
                    <Building2 className="h-8 w-8 text-primary" />
                  )}
                </div>
                <div className="flex-1">
                  <CardTitle className="text-2xl">{job.title}</CardTitle>
                  <CardDescription className="text-base mt-1">
                    <Link href={`/companies/${job.company.id}`} className="hover:underline">
                      {job.company.name}
                    </Link>
                  </CardDescription>
                  <div className="flex flex-wrap gap-3 mt-3 text-sm text-muted-foreground">
                    {job.location && (
                      <span className="flex items-center gap-1">
                        <MapPin className="h-4 w-4" />
                        {job.location}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <Briefcase className="h-4 w-4" />
                      {getEmploymentTypeLabel(job.employmentType)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      Posted {formatDate(job.createdAt)}
                    </span>
                  </div>
                </div>
              </div>
            </CardHeader>
          </Card>

          {/* Description */}
          <Card>
            <CardHeader>
              <CardTitle>About this role</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap">{job.description}</p>
            </CardContent>
          </Card>

          {/* Requirements */}
          {job.requirements && job.requirements.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Requirements</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="list-disc list-inside space-y-2">
                  {job.requirements.map((req, index) => (
                    <li key={index}>{req}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {/* Responsibilities */}
          {job.responsibilities && job.responsibilities.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Responsibilities</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="list-disc list-inside space-y-2">
                  {job.responsibilities.map((resp, index) => (
                    <li key={index}>{resp}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {/* Skills */}
          {job.skills && job.skills.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Required Skills</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {job.skills.map((skill, index) => (
                    <span
                      key={index}
                      className="bg-secondary text-secondary-foreground px-3 py-1 rounded-full text-sm"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Apply Card */}
          <Card>
            <CardHeader>
              <CardTitle>Apply for this job</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Salary</span>
                  <span className="font-medium">{formatSalary(job.salaryMin, job.salaryMax)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Work Type</span>
                  <span className="font-medium capitalize">{job.locationType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Experience</span>
                  <span className="font-medium">{getExperienceLevelLabel(job.experienceLevel)}</span>
                </div>
              </div>

              {user?.role === 'CANDIDATE' ? (
                hasApplied ? (
                  <Button className="w-full" disabled>
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Already Applied
                  </Button>
                ) : (
                  <Button className="w-full" onClick={handleApply} disabled={applying}>
                    {applying && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Apply Now
                  </Button>
                )
              ) : user?.role === 'RECRUITER' ? (
                <p className="text-sm text-muted-foreground text-center">
                  Recruiters cannot apply to jobs
                </p>
              ) : (
                <Button className="w-full" asChild>
                  <Link href={`/login?redirect=/jobs/${job.id}`}>
                    Login to Apply
                  </Link>
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Company Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                About the Company
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-semibold">{job.company.name}</h4>
                {job.company.location && (
                  <p className="text-sm text-muted-foreground">{job.company.location}</p>
                )}
              </div>
              {job.company.description && (
                <p className="text-sm line-clamp-4">{job.company.description}</p>
              )}
              <Button variant="outline" className="w-full" asChild>
                <Link href={`/companies/${job.company.id}`}>
                  View Company Profile
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
