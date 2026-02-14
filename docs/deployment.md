# AI Job Portal - Deployment Guide

## AWS Deployment Architecture

```
                                    ┌─────────────────┐
                                    │    Route 53     │
                                    │  (DNS Routing)  │
                                    └────────┬────────┘
                                             │
                                             ▼
                                    ┌─────────────────┐
                                    │   CloudFront    │
                                    │  (CDN + SSL)    │
                                    └────────┬────────┘
                                             │
                    ┌────────────────────────┼────────────────────────┐
                    │                        │                        │
                    ▼                        ▼                        ▼
           ┌─────────────────┐     ┌─────────────────┐      ┌─────────────────┐
           │   S3 Bucket     │     │      ALB        │      │   S3 Bucket     │
           │  (Frontend)     │     │ (Load Balancer) │      │   (Resumes)     │
           └─────────────────┘     └────────┬────────┘      └─────────────────┘
                                            │
                                            ▼
                                   ┌─────────────────┐
                                   │  Auto Scaling   │
                                   │     Group       │
                                   └────────┬────────┘
                                            │
                              ┌─────────────┼─────────────┐
                              ▼             ▼             ▼
                       ┌───────────┐ ┌───────────┐ ┌───────────┐
                       │    EC2    │ │    EC2    │ │    EC2    │
                       │ (Backend) │ │ (Backend) │ │ (Backend) │
                       └─────┬─────┘ └─────┬─────┘ └─────┬─────┘
                             │             │             │
                             └─────────────┼─────────────┘
                                           │
                                           ▼
                                   ┌─────────────────┐
                                   │   RDS (Multi-AZ)│
                                   │   PostgreSQL    │
                                   └─────────────────┘
```

## Prerequisites

- AWS Account with appropriate permissions
- AWS CLI configured
- Domain name registered
- SSL certificate in ACM

---

## 1. Database Setup (RDS PostgreSQL)

### Create RDS Instance

```bash
aws rds create-db-instance \
  --db-instance-identifier job-portal-db \
  --db-instance-class db.t3.medium \
  --engine postgres \
  --engine-version 15.4 \
  --master-username admin \
  --master-user-password <secure-password> \
  --allocated-storage 100 \
  --storage-type gp3 \
  --vpc-security-group-ids sg-xxxxxxxx \
  --db-subnet-group-name job-portal-subnet-group \
  --multi-az \
  --backup-retention-period 7 \
  --storage-encrypted \
  --deletion-protection
```

### Security Group Rules

```
Inbound:
- PostgreSQL (5432) from EC2 Security Group
- PostgreSQL (5432) from your IP (for migrations)

Outbound:
- All traffic
```

### Connection String

```
postgresql://admin:<password>@job-portal-db.xxxxxx.us-east-1.rds.amazonaws.com:5432/job_portal?schema=public
```

---

## 2. S3 Buckets Setup

### Resume Storage Bucket

```bash
aws s3 mb s3://job-portal-resumes --region us-east-1

aws s3api put-bucket-cors --bucket job-portal-resumes --cors-configuration '{
  "CORSRules": [
    {
      "AllowedOrigins": ["https://yourjobportal.com"],
      "AllowedMethods": ["GET", "PUT", "POST"],
      "AllowedHeaders": ["*"],
      "MaxAgeSeconds": 3000
    }
  ]
}'
```

### Frontend Static Hosting Bucket

```bash
aws s3 mb s3://job-portal-frontend --region us-east-1

aws s3 website s3://job-portal-frontend \
  --index-document index.html \
  --error-document 404.html
```

---

## 3. Backend Deployment (EC2)

### Launch Template

```bash
aws ec2 create-launch-template \
  --launch-template-name job-portal-backend \
  --version-description "v1" \
  --launch-template-data '{
    "ImageId": "ami-0c55b159cbfafe1f0",
    "InstanceType": "t3.medium",
    "KeyName": "job-portal-key",
    "SecurityGroupIds": ["sg-xxxxxxxx"],
    "IamInstanceProfile": {
      "Name": "job-portal-ec2-role"
    },
    "UserData": "'$(base64 -w0 user-data.sh)'"
  }'
```

### User Data Script (user-data.sh)

```bash
#!/bin/bash
set -e

# Update system
yum update -y

# Install Node.js 18
curl -fsSL https://rpm.nodesource.com/setup_18.x | bash -
yum install -y nodejs

# Install PM2
npm install -g pm2

# Install Nginx
amazon-linux-extras install nginx1 -y

# Clone application
cd /home/ec2-user
git clone https://github.com/your-org/job-portal.git
cd job-portal/backend

# Install dependencies
npm ci --production

# Build application
npm run build

# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate deploy

# Start with PM2
pm2 start dist/server.js --name job-portal-api
pm2 save
pm2 startup

# Configure Nginx
cat > /etc/nginx/conf.d/job-portal.conf << 'EOF'
upstream backend {
    server 127.0.0.1:5000;
    keepalive 64;
}

server {
    listen 80;
    server_name api.yourjobportal.com;

    location / {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 60s;
        proxy_send_timeout 60s;
    }

    location /health {
        proxy_pass http://backend/api/v1/health;
        proxy_http_version 1.1;
    }
}
EOF

# Start Nginx
systemctl enable nginx
systemctl start nginx
```

### Auto Scaling Group

```bash
aws autoscaling create-auto-scaling-group \
  --auto-scaling-group-name job-portal-asg \
  --launch-template LaunchTemplateName=job-portal-backend,Version='$Latest' \
  --min-size 2 \
  --max-size 10 \
  --desired-capacity 2 \
  --vpc-zone-identifier "subnet-xxxxx,subnet-yyyyy" \
  --target-group-arns arn:aws:elasticloadbalancing:... \
  --health-check-type ELB \
  --health-check-grace-period 300
```

### Scaling Policies

```bash
# Scale up on high CPU
aws autoscaling put-scaling-policy \
  --auto-scaling-group-name job-portal-asg \
  --policy-name scale-up \
  --policy-type TargetTrackingScaling \
  --target-tracking-configuration '{
    "TargetValue": 70.0,
    "PredefinedMetricSpecification": {
      "PredefinedMetricType": "ASGAverageCPUUtilization"
    }
  }'
```

---

## 4. Application Load Balancer

```bash
# Create ALB
aws elbv2 create-load-balancer \
  --name job-portal-alb \
  --subnets subnet-xxxxx subnet-yyyyy \
  --security-groups sg-xxxxxxxx \
  --scheme internet-facing \
  --type application

# Create Target Group
aws elbv2 create-target-group \
  --name job-portal-tg \
  --protocol HTTP \
  --port 80 \
  --vpc-id vpc-xxxxxxxx \
  --health-check-path /api/v1/health \
  --health-check-interval-seconds 30 \
  --healthy-threshold-count 2 \
  --unhealthy-threshold-count 3

# Create HTTPS Listener
aws elbv2 create-listener \
  --load-balancer-arn arn:aws:elasticloadbalancing:... \
  --protocol HTTPS \
  --port 443 \
  --certificates CertificateArn=arn:aws:acm:... \
  --default-actions Type=forward,TargetGroupArn=arn:aws:elasticloadbalancing:...
```

---

## 5. Frontend Deployment

### Build Next.js

```bash
cd frontend

# Install dependencies
npm ci

# Build for production
npm run build

# Export static files (if using static export)
# npm run export
```

### Deploy to S3

```bash
# Sync build output to S3
aws s3 sync out/ s3://job-portal-frontend --delete

# Set cache headers
aws s3 cp s3://job-portal-frontend s3://job-portal-frontend \
  --recursive \
  --metadata-directive REPLACE \
  --cache-control "public, max-age=31536000, immutable" \
  --exclude "*.html"

aws s3 cp s3://job-portal-frontend s3://job-portal-frontend \
  --recursive \
  --metadata-directive REPLACE \
  --cache-control "public, max-age=0, must-revalidate" \
  --include "*.html"
```

---

## 6. CloudFront Distribution

```bash
aws cloudfront create-distribution \
  --distribution-config '{
    "CallerReference": "job-portal-'$(date +%s)'",
    "Origins": {
      "Quantity": 2,
      "Items": [
        {
          "Id": "S3-Frontend",
          "DomainName": "job-portal-frontend.s3.amazonaws.com",
          "S3OriginConfig": {
            "OriginAccessIdentity": ""
          }
        },
        {
          "Id": "ALB-Backend",
          "DomainName": "job-portal-alb-xxxxx.us-east-1.elb.amazonaws.com",
          "CustomOriginConfig": {
            "HTTPPort": 80,
            "HTTPSPort": 443,
            "OriginProtocolPolicy": "https-only"
          }
        }
      ]
    },
    "DefaultCacheBehavior": {
      "TargetOriginId": "S3-Frontend",
      "ViewerProtocolPolicy": "redirect-to-https",
      "CachePolicyId": "658327ea-f89d-4fab-a63d-7e88639e58f6"
    },
    "CacheBehaviors": {
      "Quantity": 1,
      "Items": [
        {
          "PathPattern": "/api/*",
          "TargetOriginId": "ALB-Backend",
          "ViewerProtocolPolicy": "https-only",
          "CachePolicyId": "4135ea2d-6df8-44a3-9df3-4b5a84be39ad"
        }
      ]
    },
    "Enabled": true,
    "Aliases": {
      "Quantity": 1,
      "Items": ["yourjobportal.com"]
    },
    "ViewerCertificate": {
      "ACMCertificateArn": "arn:aws:acm:...",
      "SSLSupportMethod": "sni-only"
    }
  }'
```

---

## 7. Route 53 DNS

```bash
# Create A record for CloudFront
aws route53 change-resource-record-sets \
  --hosted-zone-id ZXXXXXXXXXXXXX \
  --change-batch '{
    "Changes": [
      {
        "Action": "CREATE",
        "ResourceRecordSet": {
          "Name": "yourjobportal.com",
          "Type": "A",
          "AliasTarget": {
            "HostedZoneId": "Z2FDTNDATAQYW2",
            "DNSName": "dxxxxxxxx.cloudfront.net",
            "EvaluateTargetHealth": false
          }
        }
      }
    ]
  }'
```

---

## 8. Environment Variables

### Backend (.env)

```bash
# Server
NODE_ENV=production
PORT=5000

# Database
DATABASE_URL=postgresql://admin:password@job-portal-db.xxxxx.rds.amazonaws.com:5432/job_portal

# JWT
JWT_SECRET=your-production-secret-key-min-32-chars
JWT_EXPIRES_IN=7d

# AWS
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=AKIAXXXXXXXXXXXXXXXX
AWS_SECRET_ACCESS_KEY=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
AWS_S3_BUCKET=job-portal-resumes

# OpenAI
OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# CORS
FRONTEND_URL=https://yourjobportal.com

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### Frontend (.env.production)

```bash
NEXT_PUBLIC_API_URL=https://yourjobportal.com/api/v1
```

---

## 9. SSL Certificate (ACM)

```bash
# Request certificate
aws acm request-certificate \
  --domain-name yourjobportal.com \
  --subject-alternative-names "*.yourjobportal.com" \
  --validation-method DNS \
  --region us-east-1

# Add DNS validation records to Route 53
# Certificate will be validated automatically
```

---

## 10. Monitoring & Logging

### CloudWatch Alarms

```bash
# High CPU Alarm
aws cloudwatch put-metric-alarm \
  --alarm-name job-portal-high-cpu \
  --metric-name CPUUtilization \
  --namespace AWS/EC2 \
  --statistic Average \
  --period 300 \
  --threshold 80 \
  --comparison-operator GreaterThanThreshold \
  --evaluation-periods 2 \
  --alarm-actions arn:aws:sns:...

# Database Connections Alarm
aws cloudwatch put-metric-alarm \
  --alarm-name job-portal-db-connections \
  --metric-name DatabaseConnections \
  --namespace AWS/RDS \
  --statistic Average \
  --period 300 \
  --threshold 100 \
  --comparison-operator GreaterThanThreshold \
  --evaluation-periods 2 \
  --alarm-actions arn:aws:sns:...
```

---

## 11. CI/CD Pipeline (GitHub Actions)

```yaml
# .github/workflows/deploy.yml
name: Deploy to AWS

on:
  push:
    branches: [main]

jobs:
  deploy-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '18'
          
      - name: Install dependencies
        run: cd backend && npm ci
        
      - name: Build
        run: cd backend && npm run build
        
      - name: Deploy to EC2
        uses: appleboy/ssh-action@master
        with:
          host: ${{ secrets.EC2_HOST }}
          username: ec2-user
          key: ${{ secrets.EC2_KEY }}
          script: |
            cd /home/ec2-user/job-portal/backend
            git pull origin main
            npm ci --production
            npm run build
            npx prisma migrate deploy
            pm2 restart job-portal-api

  deploy-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '18'
          
      - name: Install dependencies
        run: cd frontend && npm ci
        
      - name: Build
        run: cd frontend && npm run build
        env:
          NEXT_PUBLIC_API_URL: ${{ secrets.API_URL }}
          
      - name: Deploy to S3
        uses: jakejarvis/s3-sync-action@master
        with:
          args: --delete
        env:
          AWS_S3_BUCKET: job-portal-frontend
          AWS_ACCESS_KEY_ID: ${{ secrets.AWS_ACCESS_KEY_ID }}
          AWS_SECRET_ACCESS_KEY: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          SOURCE_DIR: frontend/out
          
      - name: Invalidate CloudFront
        uses: chetan/invalidate-cloudfront-action@v2
        env:
          DISTRIBUTION: ${{ secrets.CLOUDFRONT_DISTRIBUTION_ID }}
          PATHS: '/*'
          AWS_REGION: us-east-1
          AWS_ACCESS_KEY_ID: ${{ secrets.AWS_ACCESS_KEY_ID }}
          AWS_SECRET_ACCESS_KEY: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
```

---

## 12. Backup Strategy

### Database Backups
- Automated RDS snapshots (7-day retention)
- Manual snapshots before major deployments
- Cross-region replication for disaster recovery

### S3 Backups
- Versioning enabled on resume bucket
- Lifecycle policies for old versions
- Cross-region replication

---

## Security Checklist

- [ ] All secrets in AWS Secrets Manager or Parameter Store
- [ ] Security groups properly configured
- [ ] RDS encryption at rest enabled
- [ ] S3 bucket policies restricted
- [ ] CloudFront with HTTPS only
- [ ] WAF rules configured
- [ ] VPC flow logs enabled
- [ ] CloudTrail enabled
- [ ] Regular security audits
