# AI Job Portal - Architecture Documentation

## System Overview

The AI Job Portal is a production-ready, full-stack application that leverages artificial intelligence to match candidates with job opportunities. The system provides intelligent resume scoring, job matching, and streamlined hiring workflows.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              USERS                                          │
│                    (Candidates / Recruiters / Admins)                       │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                           AWS CLOUDFRONT                                    │
│                        (CDN / SSL Termination)                              │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                    ┌───────────────┴───────────────┐
                    ▼                               ▼
┌───────────────────────────────┐   ┌───────────────────────────────┐
│         S3 BUCKET             │   │   APPLICATION LOAD BALANCER   │
│    (Next.js Static Assets)    │   │         (HTTPS/443)           │
└───────────────────────────────┘   └───────────────────────────────┘
                                                    │
                                                    ▼
                                    ┌───────────────────────────────┐
                                    │      EC2 INSTANCES            │
                                    │   (Node.js Backend API)       │
                                    │   - Auto Scaling Group        │
                                    │   - Nginx Reverse Proxy       │
                                    └───────────────────────────────┘
                                                    │
                    ┌───────────────┬───────────────┼───────────────┐
                    ▼               ▼               ▼               ▼
┌─────────────────────┐ ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐
│   AWS RDS           │ │   AWS S3        │ │   OpenAI API    │ │   AWS SES       │
│   (PostgreSQL)      │ │   (Resumes)     │ │   (AI Scoring)  │ │   (Emails)      │
└─────────────────────┘ └─────────────────┘ └─────────────────┘ └─────────────────┘
```

## Technology Stack

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI + shadcn/ui
- **Forms**: React Hook Form + Zod
- **HTTP Client**: Axios
- **Icons**: Lucide React

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Language**: TypeScript
- **ORM**: Prisma
- **Database**: PostgreSQL
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcryptjs
- **File Upload**: Multer
- **Validation**: Zod
- **AI Integration**: OpenAI API

### Infrastructure
- **Cloud Provider**: AWS
- **CDN**: CloudFront
- **Load Balancer**: Application Load Balancer
- **Compute**: EC2 (Auto Scaling)
- **Database**: RDS PostgreSQL
- **Storage**: S3
- **SSL**: AWS Certificate Manager
- **DNS**: Route 53

## Application Layers

```
┌─────────────────────────────────────────────────────────────────┐
│                        PRESENTATION LAYER                        │
│                     (Next.js React Components)                   │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                          API LAYER                               │
│                    (Express.js REST API)                         │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐              │
│  │   Routes    │→ │ Controllers │→ │  Validators │              │
│  └─────────────┘  └─────────────┘  └─────────────┘              │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                        SERVICE LAYER                             │
│              (Business Logic & AI Integration)                   │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐              │
│  │ Auth Service│  │ AI Service  │  │ Job Service │              │
│  └─────────────┘  └─────────────┘  └─────────────┘              │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                         DATA LAYER                               │
│                      (Prisma ORM)                                │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                      DATABASE LAYER                              │
│                   (PostgreSQL on RDS)                            │
└─────────────────────────────────────────────────────────────────┘
```

## Database Schema

### Entity Relationship Diagram

```
┌─────────────────┐       ┌─────────────────┐       ┌─────────────────┐
│      USER       │       │     PROFILE     │       │     COMPANY     │
├─────────────────┤       ├─────────────────┤       ├─────────────────┤
│ id (PK)         │──1:1──│ id (PK)         │       │ id (PK)         │
│ email           │       │ userId (FK)     │       │ recruiterId(FK) │──┐
│ password        │       │ bio             │       │ name            │  │
│ name            │       │ skills[]        │       │ description     │  │
│ role            │       │ experience      │       │ website         │  │
│ isActive        │       │ education       │       │ industry        │  │
│ createdAt       │       │ resumeUrl       │       │ size            │  │
│ updatedAt       │       │ aiScore         │       │ location        │  │
└─────────────────┘       │ aiAnalysis      │       │ logoUrl         │  │
        │                 └─────────────────┘       └─────────────────┘  │
        │                                                   │            │
        │                                                   │            │
        │                 ┌─────────────────┐               │            │
        │                 │       JOB       │               │            │
        │                 ├─────────────────┤               │            │
        │                 │ id (PK)         │◄──────────────┘            │
        │                 │ companyId (FK)  │                            │
        │                 │ title           │                            │
        │                 │ description     │                            │
        │                 │ requirements[]  │                            │
        │                 │ location        │                            │
        │                 │ salary          │                            │
        │                 │ skills[]        │                            │
        │                 │ isActive        │                            │
        │                 └─────────────────┘                            │
        │                         │                                      │
        │                         │                                      │
        │                         ▼                                      │
        │                 ┌─────────────────┐                            │
        └────────────────►│   APPLICATION   │◄───────────────────────────┘
                          ├─────────────────┤
                          │ id (PK)         │
                          │ jobId (FK)      │
                          │ candidateId(FK) │
                          │ status          │
                          │ coverLetter     │
                          │ matchScore      │
                          │ aiAnalysis      │
                          │ createdAt       │
                          └─────────────────┘
```

## Authentication Flow

```
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│  Client  │     │   API    │     │ Service  │     │ Database │
└────┬─────┘     └────┬─────┘     └────┬─────┘     └────┬─────┘
     │                │                │                │
     │  POST /login   │                │                │
     │───────────────►│                │                │
     │                │  validate()    │                │
     │                │───────────────►│                │
     │                │                │  findUser()    │
     │                │                │───────────────►│
     │                │                │◄───────────────│
     │                │                │                │
     │                │  comparePassword()              │
     │                │◄───────────────│                │
     │                │                │                │
     │                │  generateJWT() │                │
     │                │◄───────────────│                │
     │                │                │                │
     │  { token }     │                │                │
     │◄───────────────│                │                │
     │                │                │                │
```

## AI Integration Flow

```
┌──────────────────────────────────────────────────────────────────┐
│                    RESUME ANALYSIS FLOW                          │
└──────────────────────────────────────────────────────────────────┘

1. Candidate uploads resume (PDF)
           │
           ▼
2. File stored in S3 bucket
           │
           ▼
3. Profile updated with resume URL
           │
           ▼
4. Candidate requests AI analysis
           │
           ▼
5. AI Service extracts profile data
           │
           ▼
6. OpenAI API analyzes resume
   - Overall score (0-100)
   - Strengths identification
   - Weakness identification
   - Improvement suggestions
   - Skills extraction
   - Experience level detection
           │
           ▼
7. Results stored in profile.aiAnalysis
           │
           ▼
8. Score displayed to candidate


┌──────────────────────────────────────────────────────────────────┐
│                    JOB MATCHING FLOW                             │
└──────────────────────────────────────────────────────────────────┘

1. Candidate applies to job
           │
           ▼
2. System retrieves candidate profile
           │
           ▼
3. System retrieves job requirements
           │
           ▼
4. OpenAI API compares resume vs job
   - Match score (0-100)
   - Skill match percentage
   - Experience match percentage
   - Matching skills list
   - Missing skills list
   - Recommendations
           │
           ▼
5. Results stored in application.aiAnalysis
           │
           ▼
6. Recruiter sees ranked applicants
```

## Security Measures

### Authentication & Authorization
- JWT-based stateless authentication
- Role-based access control (RBAC)
- Password hashing with bcrypt (12 rounds)
- Token expiration and refresh

### API Security
- Helmet.js for HTTP headers
- CORS configuration
- Rate limiting per endpoint
- Input validation with Zod
- SQL injection prevention via Prisma

### Data Protection
- HTTPS everywhere (SSL/TLS)
- Encrypted database connections
- S3 bucket policies
- Environment variable management
- Sensitive data never logged

## Scalability Considerations

### Horizontal Scaling
- Stateless API design
- Load balancer distribution
- Auto Scaling Groups
- Database connection pooling

### Performance Optimization
- CDN for static assets
- Database indexing
- Query optimization
- Caching strategies (future)

### Monitoring
- CloudWatch metrics
- Application logging
- Error tracking
- Performance monitoring

## Directory Structure

```
job-portal/
├── frontend/                 # Next.js application
│   ├── src/
│   │   ├── app/             # App Router pages
│   │   ├── components/      # React components
│   │   ├── contexts/        # React contexts
│   │   ├── lib/             # Utilities
│   │   └── types/           # TypeScript types
│   └── package.json
│
├── backend/                  # Express.js API
│   ├── src/
│   │   ├── config/          # Configuration
│   │   ├── controllers/     # Request handlers
│   │   ├── middlewares/     # Express middlewares
│   │   ├── routes/          # API routes
│   │   ├── services/        # Business logic
│   │   ├── utils/           # Utilities
│   │   ├── validators/      # Zod schemas
│   │   └── server.ts        # Entry point
│   ├── prisma/
│   │   └── schema.prisma    # Database schema
│   └── package.json
│
├── docs/                     # Documentation
│   ├── architecture.md
│   ├── api-docs.md
│   └── deployment.md
│
├── docker-compose.yml        # Local development
└── README.md
```
