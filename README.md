# OneCart — Production-Style E-Commerce & PROOFLOOP Integration

OneCart is a modular full-stack e-commerce application built with **Next.js 15**, **Node.js Express**, **PostgreSQL (Amazon RDS)**, **Razorpay Test Mode**, **AWS CloudWatch Monitoring**, and **PROOFLOOP** external support integration.

> **Architecture Scope:** OneCart focuses strictly on serving customers, handling orders & payments, emitting structured CloudWatch logs & metrics, and reporting incidents to **PROOFLOOP** (with zero embedded AI analysis).

---

## Project Folder Structure

```text
gocart-main/
├── app/                          # Next.js App Router (Frontend)
│   ├── (public)/                 # /, /shop, /product/[productId], /cart, /orders, /profile, /support, /pricing
│   ├── admin/                    # Admin, CloudWatch Monitoring & Failure Simulation (/admin)
│   ├── auth/                     # Standalone Login, Register & Forgot Password (/auth)
│   └── store/                    # Vendor Store Dashboard (/store)
├── components/                   # Domain-organized UI components (layout, home, product, cart, orders, ui)
├── lib/                          # Redux Toolkit store, API client (lib/api.js), utils
├── backend/                      # Node.js Express REST API
│   ├── src/
│   │   ├── config/db.js          # Amazon RDS PostgreSQL pool + demo fallback
│   │   ├── middleware/           # Request ID, JWT auth, error handler
│   │   ├── routes/               # auth, products, cart, orders, payments, support (PROOFLOOP), health, simulate
│   │   └── utils/logger.js       # Structured JSON logs + CloudWatch Logs & Metrics
│   ├── Dockerfile
│   └── .env.example
├── database/migrations/          # PostgreSQL DDL & seed scripts (001_initial_schema.sql, 002_seed_data.sql)
├── infrastructure/               # Terraform (S3 + CloudFront, ECS Fargate, RDS, CloudWatch) & ECS task definition
├── scripts/                      # Failure simulation scripts (inject-failures.sh / .ps1)
└── docs/API_DOCUMENTATION.md     # Complete REST API reference
```

---

## Local Development

### 1. Frontend (Next.js)
```bash
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

### 2. Backend (Express API)
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```
Backend runs on [http://localhost:5000](http://localhost:5000). Set `DEMO_MODE=false` and `DATABASE_URL` in `backend/.env` to connect to Amazon RDS PostgreSQL.

### 3. Database Migration
```bash
psql "$DATABASE_URL" -f database/migrations/001_initial_schema.sql
psql "$DATABASE_URL" -f database/migrations/002_seed_data.sql
```

---

## AWS Deployment

1. **Provision S3 + CloudFront, ECS Fargate, RDS PostgreSQL, and CloudWatch:**
   ```bash
   cd infrastructure/terraform
   terraform init
   terraform apply -var="db_password=YourSecurePassword" -var="vpc_id=vpc-xxx" -var='subnet_ids=["subnet-aaa","subnet-bbb"]'
   ```
2. **Build & Push Backend Container (ECS Fargate):**
   ```bash
   cd backend
   docker build -t onecart-backend .
   ```
3. **Deploy Frontend (Amazon S3 + CloudFront):**
   ```bash
   npm run build
   aws s3 sync .next/static s3://<s3_frontend_bucket>/_next/static
   ```
