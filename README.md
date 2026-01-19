# Complaint Management API

A robust backend system for user authentication, complaint handling, and time-based onboarding reminder flow built with Node.js, TypeScript, Express, and PostgreSQL.

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture Overview](#architecture-overview)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Database Structure](#database-structure)
- [API Documentation](#api-documentation)
- [Key Design Decisions](#key-design-decisions)
- [Running the Application](#running-the-application)
- [Testing the APIs](#testing-the-apis)

---

## ✨ Features

- **User Authentication**: Secure registration and login with JWT tokens
- **Complaint System**: Multi-type complaint handling (live demo, billing, technical, feedback)
- **Status Management**: Controlled status transitions with validation
- **Time Metrics**: Track complaint lifecycle and status durations
- **Automated Notifications**: Event-driven notifications for status changes
- **Onboarding Reminders**: Cron-based reminder system with stage-specific scheduling
- **Type Safety**: Full TypeScript implementation with strict typing

---

## 🛠 Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: PostgreSQL
- **ORM**: TypeORM
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcrypt
- **Cron Jobs**: node-cron
- **Containerization**: Docker & Docker Compose

---

## 🏗 Architecture Overview

```
┌─────────────┐
│   Client    │
└──────┬──────┘
       │
       ▼
┌─────────────────────────────────┐
│        Express Routes           │
│  (auth, user, complaints)       │
└──────┬──────────────────────────┘
       │
       ▼
┌─────────────────────────────────┐
│      Middlewares                │
│  (auth, validation, errors)     │
└──────┬──────────────────────────┘
       │
       ▼
┌─────────────────────────────────┐
│       Controllers               │
│  (handle HTTP requests)         │
└──────┬──────────────────────────┘
       │
       ▼
┌─────────────────────────────────┐
│        Services                 │
│  (business logic)               │
└──────┬──────────────────────────┘
       │
       ├─────────────┬─────────────┐
       ▼             ▼             ▼
┌──────────┐  ┌──────────┐  ┌──────────┐
│   TypeORM │  │  Events  │  │  Cron    │
│ Entities  │  │ Emitter  │  │  Jobs    │
└─────┬────┘  └────┬─────┘  └────┬─────┘
      │            │             │
      ▼            ▼             ▼
┌────────────────────────────────────┐
│         PostgreSQL Database        │
│  (users, complaints, notifications)│
└────────────────────────────────────┘
```

**Key Architectural Patterns:**
- **Layered Architecture**: Separation of concerns (routes → controllers → services → repositories)
- **Event-Driven**: Decoupled notification system using EventEmitter
- **Repository Pattern**: TypeORM entities abstract database operations
- **Dependency Injection**: Services injected into controllers

---

## 📦 Prerequisites

- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn
- Docker & Docker Compose (optional, for containerized setup)

---

## 🚀 Installation

### Option 1: Local Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/Mridul-Tilwaliya/Complaint-Management-API.git
   cd complaint-management-api
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up PostgreSQL**
   - Install PostgreSQL on your system
   - Create a database named `complaint_management`
   ```sql
   CREATE DATABASE complaint_management;
   ```

4. **Configure environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

5. **Run the application**
   ```bash
   # Development mode with auto-reload
   npm run dev

   # Production build
   npm run build
   npm start
   ```

### Option 2: Docker Setup (Recommended)

1. **Clone and navigate to directory**
   ```bash
   git clone https://github.com/Mridul-Tilwaliya/Complaint-Management-API.git
   cd complaint-management-api
   ```

2. **Configure environment**
   ```bash
   cp .env.example .env
   ```

3. **Start services**
   ```bash
   docker-compose up -d
   ```

4. **Install dependencies and run**
   ```bash
   npm install
   npm run dev
   ```

---

## 🔐 Environment Variables

Create a `.env` file in the root directory:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=complaint_management

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRY=24h

# Cron Job Configuration
CRON_SCHEDULE=*/10 * * * *
```

**Important**: Change `JWT_SECRET` to a strong, random value in production.

---

## 💾 Database Structure

### Users Table
```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  onboarding_stage INTEGER DEFAULT 0,
  onboarding_complete BOOLEAN DEFAULT false,
  stage_entered_at TIMESTAMP DEFAULT NOW(),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Complaints Table
```sql
CREATE TABLE complaints (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  complaint_type VARCHAR(50) NOT NULL,
  status VARCHAR(50) DEFAULT 'raised',
  metadata JSONB,  -- Stores type-specific fields
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  status_updated_at TIMESTAMP DEFAULT NOW()
);
```

**Complaint Types**: `live_demo`, `billing_issue`, `technical_issue`, `feedback`

**Status Flow**: `raised` → `in_progress` → `waiting_on_user` → `in_progress` → `resolved` → `closed`

### Notifications Table
```sql
CREATE TABLE notifications (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  type VARCHAR(50) NOT NULL,
  title VARCHAR(500) NOT NULL,
  body TEXT NOT NULL,
  metadata JSONB,
  is_sent BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW()
);
```

---

## 📡 API Documentation

### Authentication APIs

#### 1. Register User
```http
POST /register
Content-Type: application/json

{
  "name": "Amit Sharma",
  "email": "amit@test.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": 1,
      "name": "Amit Sharma",
      "email": "amit@test.com",
      "created_at": "2024-12-10T10:00:00Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### 2. Login User
```http
POST /login
Content-Type: application/json

{
  "email": "amit@test.com",
  "password": "password123"
}
```

### User APIs (Requires Authentication)

#### 3. Get User Details
```http
GET /user/details
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 7,
    "name": "Amit Sharma",
    "email": "amit@test.com",
    "created_at": "2024-12-10T10:00:00Z",
    "onboarding_stage": 1,
    "complaints_count": 2,
    "onboarding_complete": false
  }
}
```

#### 4. Update Onboarding Stage
```http
PATCH /user/onboarding-stage
Authorization: Bearer <token>
Content-Type: application/json

{
  "stage": 1
}
```

### Complaint APIs (Requires Authentication)

#### 5. Create Complaint
```http
POST /complaints
Authorization: Bearer <token>
Content-Type: application/json

{
  "complaint_type": "live_demo",
  "metadata": {
    "preferred_date": "2026-02-10",
    "preferred_time": "15:00",
    "business_name": "ABC Fashion",
    "contact_number": "+91XXXXXXXXXX",
    "demo_type": "online"
  }
}
```

**Other Complaint Examples:**

**Technical Issue:**
```json
{
  "complaint_type": "technical_issue",
  "metadata": {
    "module": "Content Generation",
    "platform": "Instagram",
    "error_code": "AI_503",
    "issue_description": "AI caption generation failed multiple times",
    "attachments": ["screenshot_1.png", "error_log.txt"]
  }
}
```

**Billing Issue:**
```json
{
  "complaint_type": "billing_issue",
  "metadata": {
    "invoice_id": "INV-2026-1021",
    "transaction_id": "TXN_893423",
    "amount": 1499,
    "currency": "INR",
    "issue_reason": "Charged twice"
  }
}
```

**Feedback:**
```json
{
  "complaint_type": "feedback",
  "metadata": {
    "feedback_text": "Great product, but needs better mobile app",
    "rating": 4,
    "category": "feature_request"
  }
}
```

#### 6. Update Complaint Status
```http
PATCH /complaints/:id/status
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "in_progress"
}
```

**Valid Status Transitions:**
- `raised` → `in_progress`
- `in_progress` → `waiting_on_user` or `resolved`
- `waiting_on_user` → `in_progress`
- `resolved` → `closed`

#### 7. Get Complaint Metrics
```http
GET /complaints/:id/metrics
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "complaint_id": 12,
    "current_status": "in_progress",
    "time_in_current_status_minutes": 90,
    "total_time_minutes": 350
  }
}
```

#### 8. Get All User Complaints
```http
GET /complaints
Authorization: Bearer <token>
```

---

## 🎯 Key Design Decisions

### 1. JSONB for Complaint Metadata

**Decision**: Store type-specific complaint fields in a JSONB column rather than separate columns or tables.

**Reasoning**:
- ✅ Maintains "one table" requirement
- ✅ Flexible schema for different complaint types
- ✅ Easy to add new complaint types without schema changes
- ✅ PostgreSQL JSONB is performant and queryable
- ✅ Type safety enforced through TypeScript interfaces and validation

**Alternative Considered**: Separate columns for each field → Rejected due to 15+ nullable columns creating messy schema.

### 2. Event-Driven Notification System

**Decision**: Use EventEmitter to decouple notification creation from complaint status updates.

**Reasoning**:
- ✅ Separation of concerns
- ✅ Easy to add more event listeners (email, SMS, webhooks)
- ✅ Business logic stays clean in complaint service
- ✅ Follows Single Responsibility Principle

### 3. Status Transition Validation

**Decision**: Implement strict status flow with validation logic.

**Valid Transitions**:
```typescript
{
  raised: [in_progress],
  in_progress: [waiting_on_user, resolved],
  waiting_on_user: [in_progress],
  resolved: [closed],
  closed: [] // terminal state
}
```

**Reasoning**:
- ✅ Prevents invalid state changes
- ✅ Maintains data integrity
- ✅ Clear, predictable workflow
- ✅ Easy to understand and maintain

### 4. Onboarding Reminder Strategy

**Decision**: Single cron job checks all users, deduplication via notification metadata.

**Schedule**:
- **Stage 0**: 24h, 3 days, 5 days
- **Stage 1**: 12h, 24h
- **Stage 2**: 24h, 3 days, 5 days

**Deduplication**: Each reminder tracked by `{onboarding_stage, reminder_number}` in notification metadata.

**Reasoning**:
- ✅ Simple implementation
- ✅ No missed reminders
- ✅ Easy to modify schedules
- ✅ Handles stage changes correctly (old reminders not sent)

### 5. JWT Authentication

**Decision**: Stateless JWT tokens with 24-hour expiry.

**Reasoning**:
- ✅ Scalable (no server-side session storage)
- ✅ Industry standard for REST APIs
- ✅ Easy to implement and test
- ✅ Works well with microservices architecture

---

## 🏃 Running the Application

### Development Mode
```bash
npm run dev
```
- Auto-reload on file changes
- Detailed logging enabled
- Port: 3000 (configurable via .env)

### Production Build
```bash
npm run build
npm start
```

### Check Application Status
```bash
curl http://localhost:3000/
```

---

## 🧪 Testing the APIs

### Using cURL

**1. Register a user:**
```bash
curl -X POST http://localhost:3000/register \
  -H "Content-Type: application/json" \
  -d '{"name": "Test User", "email": "test@example.com", "password": "password123"}'
```

**2. Login and save token:**
```bash
TOKEN=$(curl -X POST http://localhost:3000/login \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "password123"}' \
  | jq -r '.data.token')

echo $TOKEN
```

**3. Get user details:**
```bash
curl http://localhost:3000/user/details \
  -H "Authorization: Bearer $TOKEN"
```

**4. Create a complaint:**
```bash
curl -X POST http://localhost:3000/complaints \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "complaint_type": "technical_issue",
    "metadata": {
      "module": "AI Generator",
      "platform": "Instagram",
      "issue_description": "Feature not working"
    }
  }'
```

**5. Update complaint status:**
```bash
curl -X PATCH http://localhost:3000/complaints/1/status \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status": "in_progress"}'
```

**6. Get complaint metrics:**
```bash
curl http://localhost:3000/complaints/1/metrics \
  -H "Authorization: Bearer $TOKEN"
```

### Using Postman

1. Import the collection (create one with above endpoints)
2. Set environment variable `TOKEN` after login
3. Use `{{TOKEN}}` in Authorization headers

---

## 📊 Monitoring

### Cron Job Logs
The application logs cron job executions:
```
🔄 Running onboarding reminder job...
📧 ===== EMAIL NOTIFICATION =====
To User ID: 1
Type: onboarding_reminder
Subject: Welcome to ZocialOne! Let's get started
...
✅ Onboarding reminder job completed
```

### Database Queries
Enable logging in development mode (already configured in `database.ts`)

---

## 🔒 Security Considerations

- ✅ Passwords hashed with bcrypt (12 rounds)
- ✅ JWT tokens with expiration
- ✅ Input validation on all endpoints
- ✅ SQL injection prevention via TypeORM
- ✅ Error messages don't leak sensitive info
- ✅ Authentication required for all protected routes

---

## 📝 License

MIT

---

## 👤 Author

Mridul Tilwaliya

## 🔗 Repository

[GitHub Repository](https://github.com/Mridul-Tilwaliya/Complaint-Management-API)

---

## 🙏 Acknowledgments

Built as part of ZocialOne Backend Developer Assessment.