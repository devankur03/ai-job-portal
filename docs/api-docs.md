# AI Job Portal - API Documentation

## Base URL

```
Development: http://localhost:5000/api/v1
Production:  https://api.yourjobportal.com/api/v1
```

## Authentication

All protected endpoints require a Bearer token in the Authorization header:

```
Authorization: Bearer <jwt_token>
```

## Response Format

### Success Response
```json
{
  "success": true,
  "data": { ... },
  "message": "Optional success message",
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10
  }
}
```

### Error Response
```json
{
  "success": false,
  "error": {
    "message": "Error description",
    "code": "ERROR_CODE",
    "errors": {
      "field": ["validation error"]
    }
  }
}
```

---

## Authentication Endpoints

### Register User
```http
POST /auth/register
```

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123",
  "role": "CANDIDATE"  // or "RECRUITER"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "john@example.com",
      "name": "John Doe",
      "role": "CANDIDATE"
    },
    "token": "jwt_token"
  },
  "message": "Registration successful"
}
```

### Login
```http
POST /auth/login
```

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "SecurePass123"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "john@example.com",
      "name": "John Doe",
      "role": "CANDIDATE"
    },
    "token": "jwt_token"
  },
  "message": "Login successful"
}
```

### Get Current User
```http
GET /auth/me
```

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "john@example.com",
    "name": "John Doe",
    "role": "CANDIDATE",
    "isActive": true,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "profile": { ... },
    "company": null
  }
}
```

### Change Password
```http
POST /auth/change-password
```

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "currentPassword": "OldPassword123",
  "newPassword": "NewPassword456"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": null,
  "message": "Password changed successfully"
}
```

---

## Profile Endpoints (Candidates)

### Get Profile
```http
GET /profile
```

**Headers:** `Authorization: Bearer <token>`
**Role:** CANDIDATE

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "userId": "uuid",
    "bio": "Software developer...",
    "skills": ["JavaScript", "React", "Node.js"],
    "experience": "5 years...",
    "education": "BS Computer Science",
    "phone": "+1234567890",
    "location": "New York, NY",
    "linkedinUrl": "https://linkedin.com/in/johndoe",
    "githubUrl": "https://github.com/johndoe",
    "resumeUrl": "https://s3.../resume.pdf",
    "aiScore": 85.5,
    "aiAnalysis": { ... },
    "user": {
      "id": "uuid",
      "email": "john@example.com",
      "name": "John Doe",
      "role": "CANDIDATE"
    }
  }
}
```

### Update Profile
```http
PUT /profile
```

**Headers:** `Authorization: Bearer <token>`
**Role:** CANDIDATE

**Request Body:**
```json
{
  "bio": "Experienced software developer...",
  "skills": ["JavaScript", "TypeScript", "React"],
  "experience": "5 years of full-stack development",
  "education": "BS Computer Science, MIT",
  "phone": "+1234567890",
  "location": "San Francisco, CA",
  "linkedinUrl": "https://linkedin.com/in/johndoe",
  "githubUrl": "https://github.com/johndoe"
}
```

### Upload Resume
```http
POST /profile/resume
```

**Headers:** 
- `Authorization: Bearer <token>`
- `Content-Type: multipart/form-data`

**Role:** CANDIDATE

**Form Data:**
- `resume`: PDF file (max 5MB)

**Response (200):**
```json
{
  "success": true,
  "data": {
    "resumeUrl": "https://s3.../resume.pdf"
  },
  "message": "Resume uploaded successfully"
}
```

### Analyze Resume (AI)
```http
POST /profile/resume/analyze
```

**Headers:** `Authorization: Bearer <token>`
**Role:** CANDIDATE

**Response (200):**
```json
{
  "success": true,
  "data": {
    "overallScore": 85,
    "strengths": [
      "Strong technical skills",
      "Good project experience"
    ],
    "weaknesses": [
      "Limited leadership experience"
    ],
    "suggestions": [
      "Add more quantifiable achievements",
      "Include certifications"
    ],
    "skillsExtracted": ["JavaScript", "React", "Node.js"],
    "experienceLevel": "mid"
  },
  "message": "Resume analyzed successfully"
}
```

---

## Company Endpoints (Recruiters)

### Create Company
```http
POST /companies
```

**Headers:** `Authorization: Bearer <token>`
**Role:** RECRUITER

**Request Body:**
```json
{
  "name": "Tech Corp",
  "description": "Leading technology company...",
  "website": "https://techcorp.com",
  "industry": "Technology",
  "size": "100-500",
  "location": "San Francisco, CA"
}
```

### Get My Company
```http
GET /companies/me
```

**Headers:** `Authorization: Bearer <token>`
**Role:** RECRUITER

### Update Company
```http
PUT /companies
```

**Headers:** `Authorization: Bearer <token>`
**Role:** RECRUITER

### Get All Companies
```http
GET /companies?page=1&limit=10
```

### Get Company by ID
```http
GET /companies/:id
```

---

## Job Endpoints

### Create Job
```http
POST /jobs
```

**Headers:** `Authorization: Bearer <token>`
**Role:** RECRUITER

**Request Body:**
```json
{
  "title": "Senior Software Engineer",
  "description": "We are looking for...",
  "requirements": [
    "5+ years of experience",
    "Strong JavaScript skills"
  ],
  "responsibilities": [
    "Design and implement features",
    "Code reviews"
  ],
  "location": "San Francisco, CA",
  "locationType": "hybrid",
  "salaryMin": 120000,
  "salaryMax": 180000,
  "currency": "USD",
  "employmentType": "full-time",
  "experienceLevel": "senior",
  "skills": ["JavaScript", "React", "Node.js"]
}
```

### Get Jobs (with filters)
```http
GET /jobs?page=1&limit=10&search=engineer&location=SF&locationType=remote&employmentType=full-time&experienceLevel=senior&skills=React,Node.js
```

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| page | number | Page number (default: 1) |
| limit | number | Items per page (default: 10) |
| search | string | Search in title, description, company |
| location | string | Filter by location |
| locationType | string | onsite, remote, hybrid |
| employmentType | string | full-time, part-time, contract, internship |
| experienceLevel | string | entry, mid, senior, lead |
| skills | string | Comma-separated skills |

### Get Job by ID
```http
GET /jobs/:id
```

### Update Job
```http
PUT /jobs/:id
```

**Headers:** `Authorization: Bearer <token>`
**Role:** RECRUITER (owner only)

### Delete Job
```http
DELETE /jobs/:id
```

**Headers:** `Authorization: Bearer <token>`
**Role:** RECRUITER (owner only)

### Toggle Job Status
```http
PATCH /jobs/:id/toggle-status
```

**Headers:** `Authorization: Bearer <token>`
**Role:** RECRUITER (owner only)

### Get Recruiter's Jobs
```http
GET /jobs/my-jobs
```

**Headers:** `Authorization: Bearer <token>`
**Role:** RECRUITER

---

## Application Endpoints

### Apply to Job
```http
POST /applications
```

**Headers:** `Authorization: Bearer <token>`
**Role:** CANDIDATE

**Request Body:**
```json
{
  "jobId": "uuid",
  "coverLetter": "I am excited to apply..."
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "jobId": "uuid",
    "candidateId": "uuid",
    "status": "PENDING",
    "coverLetter": "...",
    "matchScore": 78.5,
    "aiAnalysis": {
      "matchScore": 78.5,
      "analysis": {
        "skillMatch": 85,
        "experienceMatch": 70,
        "overallFit": "good",
        "matchingSkills": ["React", "Node.js"],
        "missingSkills": ["AWS"],
        "recommendations": ["Consider for interview"]
      }
    },
    "job": { ... }
  },
  "message": "Application submitted successfully"
}
```

### Get My Applications (Candidate)
```http
GET /applications/my-applications?page=1&limit=10&status=PENDING
```

**Headers:** `Authorization: Bearer <token>`
**Role:** CANDIDATE

### Get Job Applications (Recruiter)
```http
GET /applications/job/:jobId?page=1&limit=10&status=PENDING
```

**Headers:** `Authorization: Bearer <token>`
**Role:** RECRUITER

### Get Application by ID
```http
GET /applications/:id
```

**Headers:** `Authorization: Bearer <token>`
**Role:** CANDIDATE or RECRUITER

### Update Application Status (Recruiter)
```http
PATCH /applications/:id/status
```

**Headers:** `Authorization: Bearer <token>`
**Role:** RECRUITER

**Request Body:**
```json
{
  "status": "SHORTLISTED",
  "notes": "Strong candidate, schedule interview"
}
```

**Status Values:** `PENDING`, `REVIEWING`, `SHORTLISTED`, `REJECTED`, `ACCEPTED`

### Withdraw Application (Candidate)
```http
DELETE /applications/:id
```

**Headers:** `Authorization: Bearer <token>`
**Role:** CANDIDATE

---

## Admin Endpoints

### Get Dashboard Stats
```http
GET /admin/dashboard
```

**Headers:** `Authorization: Bearer <token>`
**Role:** ADMIN

**Response (200):**
```json
{
  "success": true,
  "data": {
    "totalUsers": 1500,
    "totalCandidates": 1200,
    "totalRecruiters": 300,
    "totalJobs": 450,
    "activeJobs": 380,
    "totalApplications": 5000,
    "totalCompanies": 150,
    "recentApplications": 120,
    "applicationsByStatus": {
      "PENDING": 2000,
      "REVIEWING": 1500,
      "SHORTLISTED": 800,
      "REJECTED": 500,
      "ACCEPTED": 200
    }
  }
}
```

### Get All Users
```http
GET /admin/users?page=1&limit=10&role=CANDIDATE
```

**Headers:** `Authorization: Bearer <token>`
**Role:** ADMIN

### Get User by ID
```http
GET /admin/users/:id
```

**Headers:** `Authorization: Bearer <token>`
**Role:** ADMIN

### Toggle User Status
```http
PATCH /admin/users/:id/toggle-status
```

**Headers:** `Authorization: Bearer <token>`
**Role:** ADMIN

### Get All Jobs (Admin)
```http
GET /admin/jobs?page=1&limit=10
```

**Headers:** `Authorization: Bearer <token>`
**Role:** ADMIN

### Delete Job (Admin)
```http
DELETE /admin/jobs/:id
```

**Headers:** `Authorization: Bearer <token>`
**Role:** ADMIN

### Toggle Job Status (Admin)
```http
PATCH /admin/jobs/:id/toggle-status
```

**Headers:** `Authorization: Bearer <token>`
**Role:** ADMIN

---

## Health Check

### API Health
```http
GET /health
```

**Response (200):**
```json
{
  "success": true,
  "message": "API is running",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

## Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| BAD_REQUEST | 400 | Invalid request data |
| UNAUTHORIZED | 401 | Authentication required |
| FORBIDDEN | 403 | Insufficient permissions |
| NOT_FOUND | 404 | Resource not found |
| CONFLICT | 409 | Resource already exists |
| VALIDATION_ERROR | 422 | Validation failed |
| RATE_LIMIT_EXCEEDED | 429 | Too many requests |
| INTERNAL_SERVER_ERROR | 500 | Server error |

---

## Rate Limits

| Endpoint Type | Window | Max Requests |
|---------------|--------|--------------|
| General | 15 minutes | 100 |
| Authentication | 15 minutes | 10 |
| File Upload | 1 hour | 20 |
