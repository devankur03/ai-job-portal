'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Building2, Briefcase, Users, Plus, Loader2, Eye, Edit } from 'lucide-react';
import api from '@/lib/api';

interface Company {
  id: string;
  name: string;
  description: string | null;
  location: string | null;
  industry: string | null;
}

interface Job {
  id: string;
  title: string;
  location: string | null;
  isActive: boolean;
  createdAt: string;
  _count?: {
    applications: number;
  };
}

export default function RecruiterDashboardPage() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [company, setCompany] = useState<Company | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
      return;
    }
    if (!authLoading && user?.role !== 'RECRUITER') {
      router.push('/');
      return;
    }
    if (isAuthenticated && user?.role === 'RECRUITER') {
      fetchData();
    }
  }, [isAuthenticated, authLoading, user]);

  const fetchData = async () => {
    try {
      // Fetch company
      const companyRes = await api.get('/companies/me').catch(() => null);
      if (companyRes?.data?.data) {
        setCompany(companyRes.data.data);
      }

      // Fetch jobs
      const jobsRes = await api.get('/jobs/my-jobs').catch(() => null);
      if (jobsRes?.data?.data) {
        setJobs(jobsRes.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const totalApplications = jobs.reduce((sum, job) => sum + (job._count?.applications || 0), 0);
  const activeJobs = jobs.filter(job => job.isActive).length;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Recruiter Dashboard</h1>
        <p className="text-muted-foreground">
          Manage your company and job postings
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Jobs</CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{jobs.length}</div>
            <p className="text-xs text-muted-foreground">{activeJobs} active</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Applications</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalApplications}</div>
            <p className="text-xs text-muted-foreground">Total received</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Company</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{company ? '1' : '0'}</div>
            <p className="text-xs text-muted-foreground">
              {company ? 'Profile complete' : 'Not set up'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Company Section */}
      <Card className="mb-8">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Company Profile
              </CardTitle>
              <CardDescription>Your company information</CardDescription>
            </div>
            {!company && (
              <Button asChild>
                <Link href="/recruiter/company/create">
                  <Plus className="mr-2 h-4 w-4" />
                  Create Company
                </Link>
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {company ? (
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold text-lg">{company.name}</h3>
                {company.industry && (
                  <p className="text-muted-foreground">{company.industry}</p>
                )}
                {company.location && (
                  <p className="text-sm text-muted-foreground">{company.location}</p>
                )}
                {company.description && (
                  <p className="text-sm mt-2 line-clamp-2">{company.description}</p>
                )}
              </div>
              <Button variant="outline" asChild>
                <Link href="/recruiter/company/edit">
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </Link>
              </Button>
            </div>
          ) : (
            <p className="text-muted-foreground">
              You haven't created a company profile yet. Create one to start posting jobs.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Jobs Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-5 w-5" />
                Job Postings
              </CardTitle>
              <CardDescription>Manage your job listings</CardDescription>
            </div>
            {company && (
              <Button asChild>
                <Link href="/recruiter/jobs/create">
                  <Plus className="mr-2 h-4 w-4" />
                  Post New Job
                </Link>
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {jobs.length === 0 ? (
            <p className="text-muted-foreground">
              {company
                ? "You haven't posted any jobs yet."
                : 'Create a company profile first to post jobs.'}
            </p>
          ) : (
            <div className="space-y-4">
              {jobs.map((job) => (
                <div
                  key={job.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div>
                    <h4 className="font-medium">{job.title}</h4>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      {job.location && <span>{job.location}</span>}
                      <span>{job._count?.applications || 0} applications</span>
                      <span
                        className={`px-2 py-0.5 rounded text-xs ${
                          job.isActive
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {job.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/recruiter/jobs/${job.id}/applications`}>
                        <Users className="mr-2 h-4 w-4" />
                        Applications
                      </Link>
                    </Button>
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/jobs/${job.id}`}>
                        <Eye className="mr-2 h-4 w-4" />
                        View
                      </Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
