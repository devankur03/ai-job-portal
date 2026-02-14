interface AuthResponse {
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
  token: string;
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
}

export class ApiClient {
  private baseUrl: string;
  private token: string | null = null;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  setToken(token: string): void {
    this.token = token;
  }

  private getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }
    return headers;
  }

  async request<T>(method: string, endpoint: string, body?: object): Promise<T> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      method,
      headers: this.getHeaders(),
      body: body ? JSON.stringify(body) : undefined,
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || `API request failed: ${response.status}`);
    }

    return data;
  }

  // Auth methods
  async register(email: string, password: string, name: string, role: string): Promise<AuthResponse> {
    const response = await this.request<ApiResponse<AuthResponse>>('POST', '/auth/register', {
      email,
      password,
      name,
      role,
    });
    if (response.data?.token) {
      this.token = response.data.token;
    }
    return response.data as AuthResponse;
  }

  async login(email: string, password: string): Promise<AuthResponse> {
    try {
      const response = await this.request<ApiResponse<AuthResponse>>('POST', '/auth/login', {
        email,
        password,
      });
      if (response.data?.token) {
        this.token = response.data.token;
      }
      return response.data as AuthResponse;
    } catch (error) {
      // If login fails, try to register first
      return { user: { id: '', email, name: '', role: '' }, token: '' };
    }
  }

  // Company methods
  async createCompany(data: {
    name: string;
    description?: string;
    location?: string;
    industry?: string;
    size?: string;
  }): Promise<any> {
    return this.request('POST', '/companies', data);
  }

  async getMyCompany(): Promise<any> {
    return this.request('GET', '/companies/me');
  }

  // Job methods
  async createJob(data: {
    title: string;
    description: string;
    location?: string;
    locationType?: string;
    employmentType?: string;
    skills?: string[];
    salaryMin?: number;
    salaryMax?: number;
  }): Promise<any> {
    return this.request('POST', '/jobs', data);
  }

  async getJobs(): Promise<any> {
    return this.request('GET', '/jobs');
  }

  async getJob(id: string): Promise<any> {
    return this.request('GET', `/jobs/${id}`);
  }

  // Application methods
  async applyToJob(jobId: string, coverLetter?: string): Promise<any> {
    return this.request('POST', '/applications', { jobId, coverLetter });
  }

  async getMyApplications(): Promise<any> {
    return this.request('GET', '/applications/my-applications');
  }

  // Profile methods
  async updateProfile(data: {
    phone?: string;
    location?: string;
    title?: string;
    bio?: string;
    skills?: string[];
  }): Promise<any> {
    return this.request('PUT', '/profile', data);
  }

  async getProfile(): Promise<any> {
    return this.request('GET', '/profile');
  }

  // Admin methods
  async getUsers(): Promise<any> {
    return this.request('GET', '/admin/users');
  }

  async deleteJob(jobId: string): Promise<any> {
    return this.request('DELETE', `/admin/jobs/${jobId}`);
  }
}
