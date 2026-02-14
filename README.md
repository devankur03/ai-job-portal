# AI Job Portal

A production-ready, AI-powered job portal built with Next.js, Express.js, PostgreSQL, and OpenAI integration. Features intelligent resume scoring, job matching, and role-based access control.

## Features

### For Candidates
- **Profile Management**: Create and manage professional profiles
- **Resume Upload**: Upload PDF resumes to AWS S3
- **AI Resume Analysis**: Get instant AI-powered feedback on your resume
- **Job Search**: Browse and filter job listings
- **Smart Applications**: Apply to jobs with AI-calculated match scores
- **Application Tracking**: Monitor application status in real-time

### For Recruiters
- **Company Profiles**: Create and manage company information
- **Job Posting**: Post jobs with detailed requirements
- **AI-Powered Ranking**: View applicants ranked by AI match scores
- **Application Management**: Review, shortlist, and manage candidates
- **Analytics**: Track job performance and applicant metrics

### For Admins
- **Dashboard**: Overview of platform statistics
- **User Management**: Manage all users and their status
- **Job Moderation**: Review and manage all job postings
- **System Monitoring**: Track platform health and usage

## Tech Stack

### Frontend
- **Next.js 14** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **Radix UI / shadcn/ui**
- **React Hook Form + Zod**
- **Axios**

### Backend
- **Node.js + Express.js**
- **TypeScript**
- **Prisma ORM**
- **PostgreSQL**
- **JWT Authentication**
- **Multer (File uploads)**
- **OpenAI API**

### Infrastructure
- **AWS S3** (Resume storage)
- **AWS RDS** (PostgreSQL)
- **Docker** (Containerization)

## Project Structure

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
│   ├── architecture.md      # System architecture
│   ├── api-docs.md          # API documentation
│   └── deployment.md        # Deployment guide
│
├── docker-compose.yml        # Docker configuration
└── README.md
```

## Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 15+
- AWS Account (for S3)
- OpenAI API Key

### 1. Clone the Repository

```bash
git clone https://github.com/your-org/job-portal.git
cd job-portal
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your configuration
# - DATABASE_URL
# - JWT_SECRET
# - AWS credentials
# - OPENAI_API_KEY

# Generate Prisma client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate

# Start development server
npm run dev
```

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env.local

# Start development server
npm run dev
```

### 4. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api/v1
- **API Health**: http://localhost:5000/api/v1/health

## Docker Setup

### Using Docker Compose

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Environment Variables

Create a `.env` file in the root directory:

```bash
AWS_ACCESS_KEY_ID=your-aws-access-key
AWS_SECRET_ACCESS_KEY=your-aws-secret-key
OPENAI_API_KEY=your-openai-api-key
```

## Database Schema

### Core Models
- **User**: Authentication and role management
- **Profile**: Candidate profile with resume and AI analysis
- **Company**: Recruiter company information
- **Job**: Job postings with requirements
- **Application**: Job applications with match scores

### Roles
- `ADMIN`: Full system access
- `RECRUITER`: Company and job management
- `CANDIDATE`: Profile and application management

## API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - User login
- `GET /api/v1/auth/me` - Get current user
- `POST /api/v1/auth/change-password` - Change password

### Profile (Candidates)
- `GET /api/v1/profile` - Get profile
- `PUT /api/v1/profile` - Update profile
- `POST /api/v1/profile/resume` - Upload resume
- `POST /api/v1/profile/resume/analyze` - AI analysis

### Jobs
- `GET /api/v1/jobs` - List jobs (with filters)
- `GET /api/v1/jobs/:id` - Get job details
- `POST /api/v1/jobs` - Create job (Recruiter)
- `PUT /api/v1/jobs/:id` - Update job (Recruiter)
- `DELETE /api/v1/jobs/:id` - Delete job (Recruiter)

### Applications
- `POST /api/v1/applications` - Apply to job
- `GET /api/v1/applications/my-applications` - Candidate applications
- `GET /api/v1/applications/job/:jobId` - Job applicants (Recruiter)
- `PATCH /api/v1/applications/:id/status` - Update status (Recruiter)

### Admin
- `GET /api/v1/admin/dashboard` - Dashboard stats
- `GET /api/v1/admin/users` - List users
- `PATCH /api/v1/admin/users/:id/toggle-status` - Toggle user status

See [API Documentation](./docs/api-docs.md) for complete details.

## AI Features

### Resume Analysis
The AI analyzes uploaded resumes and provides:
- Overall score (0-100)
- Identified strengths
- Areas for improvement
- Extracted skills
- Experience level assessment

### Job Matching
When applying to jobs, the AI calculates:
- Match score (0-100)
- Skill match percentage
- Experience match percentage
- Matching and missing skills
- Hiring recommendations

## Deployment

See [Deployment Guide](./docs/deployment.md) for detailed AWS deployment instructions including:
- RDS PostgreSQL setup
- S3 bucket configuration
- EC2 with Auto Scaling
- Application Load Balancer
- CloudFront CDN
- Route 53 DNS
- SSL/TLS with ACM

## E2E Testing

This project includes comprehensive End-to-End testing with Playwright.

### Test Structure

```
e2e/
├── fixtures/           # Playwright fixtures
│   └── test-fixtures.ts
├── tests/              # Test specifications
│   ├── auth.spec.ts           # Authentication tests
│   ├── candidate-flow.spec.ts # Candidate user journey
│   ├── recruiter-flow.spec.ts # Recruiter user journey
│   └── admin-flow.spec.ts     # Admin user journey
├── utils/              # Test utilities
│   ├── api-client.ts          # API helper
│   ├── mock-server.ts         # Mock external services
│   ├── test-database.ts       # Database seeding/cleanup
│   └── test-helpers.ts        # Reusable test functions
├── .auth/              # Auth state storage
└── tsconfig.json       # TypeScript config
```

### Running E2E Tests

```bash
# Install Playwright browsers (first time)
npx playwright install

# Run all tests
npm run test:e2e

# Run tests with UI
npm run test:e2e:ui

# Run tests in headed mode (see browser)
npm run test:e2e:headed

# Run tests in debug mode
npm run test:e2e:debug

# Run specific browser
npm run test:e2e:chromium
npm run test:e2e:firefox
npm run test:e2e:webkit

# View test report
npm run test:e2e:report

# Run against staging
npm run test:e2e:staging
```

### Test Scenarios

**Authentication Tests:**
- User registration (candidate/recruiter)
- Login/logout
- Invalid credentials handling
- Role-based route protection

**Candidate Flow:**
- Profile creation and updates
- Resume upload (mocked S3)
- AI score viewing
- Job application
- Application history

**Recruiter Flow:**
- Company creation
- Job posting
- Viewing applicants
- AI match score viewing
- Application status updates

**Admin Flow:**
- User management
- Job moderation
- Platform statistics

### Environment Configuration

Create `.env.test` for local testing:
```env
BASE_URL=http://localhost:3000
API_URL=http://localhost:5000/api/v1
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/job_portal_test
TEST_CANDIDATE_EMAIL=candidate@test.com
TEST_CANDIDATE_PASSWORD=Test123!@#
TEST_RECRUITER_EMAIL=recruiter@test.com
TEST_RECRUITER_PASSWORD=Test123!@#
```

### CI/CD Integration

E2E tests run automatically on:
- Push to `main` or `develop` branches
- Pull requests to `main` or `develop`

See `.github/workflows/e2e-tests.yml` for the GitHub Actions configuration.

## Security

- JWT-based authentication
- Password hashing with bcrypt
- Role-based access control
- Rate limiting
- Input validation with Zod
- Helmet.js security headers
- CORS configuration

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

For support, please open an issue on GitHub or contact the development team.
