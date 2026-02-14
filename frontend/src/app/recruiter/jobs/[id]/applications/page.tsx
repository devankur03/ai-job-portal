'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { 
  ArrowLeft, Loader2, User, Mail, FileText, 
  CheckCircle, XCircle, Clock, Eye
} from 'lucide-react';
import api from '@/lib/api';

interface Application {
  id: string;
  status: string;
  coverLetter: string | null;
  matchScore: number | null;
  createdAt: string;
  candidate: {
    id: string;
    name: string;
    email: string;
    profile: {
      skills: string[];
      resumeUrl: string | null;
      aiScore: number | null;
    } | null;
  };
}

interface Job {
  id: string;
  title: string;
  company: {
    name: string;
  };
}

export default function JobApplicationsPage() {
  const params = useParams();
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [job, setJob] = useState<Job | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
      return;
    }
    if (!authLoading && user?.role !== 'RECRUITER') {
      router.push('/');
      return;
    }
    if (isAuthenticated && user?.role === 'RECRUITER' && params.id) {
      fetchData();
    }
  }, [isAuthenticated, authLoading, user, params.id]);

  const fetchData = async () => {
    try {
      const [jobRes, appRes] = await Promise.all([
        api.get(`/jobs/${params.id}`),
        api.get(`/applications/job/${params.id}`),
      ]);
      setJob(jobRes.data.data);
      setApplications(appRes.data.data || []);
    } catch (error) {
      console.error('Failed to fetch data:', error);
      toast({
        title: 'Error',
        description: 'Failed to load applications',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (applicationId: string, status: string) => {
    setUpdating(applicationId);
    try {
      await api.patch(`/applications/${applicationId}/status`, { status });
      setApplications(apps =>
        apps.map(app =>
          app.id === applicationId ? { ...app, status } : app
        )
      );
      toast({
        title: 'Status updated',
        description: `Application marked as ${status.toLowerCase()}`,
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to update status',
        variant: 'destructive',
      });
    } finally {
      setUpdating(null);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'REVIEWING':
        return <Eye className="h-4 w-4 text-blue-500" />;
      case 'SHORTLISTED':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'REJECTED':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'ACCEPTED':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      case 'REVIEWING':
        return 'bg-blue-100 text-blue-800';
      case 'SHORTLISTED':
        return 'bg-green-100 text-green-800';
      case 'REJECTED':
        return 'bg-red-100 text-red-800';
      case 'ACCEPTED':
        return 'bg-green-200 text-green-900';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Button variant="ghost" className="mb-6" onClick={() => router.back()}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back
      </Button>

      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Applications</h1>
        {job && (
          <p className="text-muted-foreground">
            {applications.length} application{applications.length !== 1 ? 's' : ''} for{' '}
            <span className="font-medium">{job.title}</span>
          </p>
        )}
      </div>

      {applications.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <User className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No applications yet</h3>
            <p className="text-muted-foreground">
              Applications will appear here when candidates apply
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {applications.map((application) => (
            <Card key={application.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{application.candidate.name}</CardTitle>
                      <CardDescription className="flex items-center gap-1">
                        <Mail className="h-3 w-3" />
                        {application.candidate.email}
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                        application.status
                      )}`}
                    >
                      {getStatusIcon(application.status)}
                      {application.status}
                    </span>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Applied on</p>
                    <p className="font-medium">{formatDate(application.createdAt)}</p>
                  </div>
                  {application.matchScore !== null && (
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">AI Match Score</p>
                      <p className="font-medium">{application.matchScore}%</p>
                    </div>
                  )}
                </div>

                {application.candidate.profile?.skills && application.candidate.profile.skills.length > 0 && (
                  <div className="mb-4">
                    <p className="text-sm text-muted-foreground mb-2">Skills</p>
                    <div className="flex flex-wrap gap-2">
                      {application.candidate.profile.skills.slice(0, 8).map((skill, index) => (
                        <span
                          key={index}
                          className="bg-secondary text-secondary-foreground px-2 py-1 rounded text-xs"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {application.coverLetter && (
                  <div className="mb-4">
                    <p className="text-sm text-muted-foreground mb-2">Cover Letter</p>
                    <p className="text-sm bg-muted p-3 rounded-md line-clamp-3">
                      {application.coverLetter}
                    </p>
                  </div>
                )}

                <div className="flex flex-wrap gap-2 pt-4 border-t">
                  {application.candidate.profile?.resumeUrl && (
                    <Button variant="outline" size="sm" asChild>
                      <a href={application.candidate.profile.resumeUrl} target="_blank" rel="noopener noreferrer">
                        <FileText className="mr-2 h-4 w-4" />
                        View Resume
                      </a>
                    </Button>
                  )}
                  
                  {application.status === 'PENDING' && (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateStatus(application.id, 'REVIEWING')}
                        disabled={updating === application.id}
                      >
                        {updating === application.id ? (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                          <Eye className="mr-2 h-4 w-4" />
                        )}
                        Mark Reviewing
                      </Button>
                    </>
                  )}
                  
                  {(application.status === 'PENDING' || application.status === 'REVIEWING') && (
                    <>
                      <Button
                        size="sm"
                        variant="default"
                        onClick={() => updateStatus(application.id, 'SHORTLISTED')}
                        disabled={updating === application.id}
                      >
                        <CheckCircle className="mr-2 h-4 w-4" />
                        Shortlist
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => updateStatus(application.id, 'REJECTED')}
                        disabled={updating === application.id}
                      >
                        <XCircle className="mr-2 h-4 w-4" />
                        Reject
                      </Button>
                    </>
                  )}

                  {application.status === 'SHORTLISTED' && (
                    <Button
                      size="sm"
                      variant="default"
                      onClick={() => updateStatus(application.id, 'ACCEPTED')}
                      disabled={updating === application.id}
                    >
                      <CheckCircle className="mr-2 h-4 w-4" />
                      Accept
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
