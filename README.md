# BriefReady AI

### From Scattered Conversations to Development-Ready Clarity.

BriefReady AI is an AI-powered requirements intelligence platform that transforms unstructured client conversations and project information into structured, traceable, and actionable software requirements.

It helps software teams identify missing information, detect contradictions, evaluate project readiness, manage risks, and improve requirement quality before development begins.

**Stop Guessing Requirements. Start Building with Clarity.**

---

## Project Overview

In software development, unclear requirements often lead to misunderstandings, scope creep, project delays, and costly rework.

BriefReady AI addresses these challenges through a centralized requirements intelligence workspace.

The platform analyzes project requirements and provides structured insights to help teams understand what needs to be built, what is missing, what conflicts exist, and what should be resolved before implementation.

### Key Objectives

- Transform unstructured project information into structured requirements.
- Identify ambiguous and incomplete requirements.
- Detect contradictions between requirements.
- Measure project readiness using a weighted scoring system.
- Identify project risks and potential scope issues.
- Generate acceptance criteria and test cases.
- Maintain traceability between requirements, evidence, and tests.
- Provide actionable project intelligence through a centralized dashboard.

---

## Features

### 1. Dashboard

A centralized workspace providing an overview of project progress and analysis insights.

- Total projects and analyses.
- Extracted requirements.
- Open conflicts and risks.
- Critical risk indicators.
- Average project readiness.
- Project activity overview.

### 2. Requirement Analysis

Analyze project information and extract structured software requirements.

- Requirement extraction.
- Requirement classification.
- Requirement prioritization.
- Evidence tracking.
- Requirement summaries.

### 3. Readiness Intelligence

Evaluate how prepared a project is for development.

The readiness score uses the following weighted dimensions:

| Dimension | Weight |
|---|---:|
| Completeness | 30% |
| Clarity | 25% |
| Evidence Coverage | 20% |
| Conflict Resolution | 15% |
| Scope Definition | 10% |

**Readiness Levels**

| Score | Level |
|---|---|
| 0–39 | Early Discovery |
| 40–59 | Needs Clarification |
| 60–79 | Nearly Ready |
| 80–100 | Development Ready |

### 4. Conflict Detection

Identify contradictory requirements and help users understand potential inconsistencies.

- Conflict identification.
- Conflict severity.
- Conflict explanations.
- Resolution tracking.

### 5. Clarification Center

Identify missing project information and organize clarification questions to improve requirement understanding.

### 6. Scope Guard

Help identify scope-related issues and prevent uncontrolled project expansion.

### 7. Risk Intelligence

Analyze project risks and provide structured risk information.

- Risk identification.
- Risk categorization.
- Severity and likelihood.
- Impact assessment.
- Mitigation suggestions.

### 8. Acceptance Criteria Generator

Generate structured acceptance criteria to define when a requirement is considered complete.

### 9. Test Case Manager

Manage test cases associated with project requirements.

- Test case generation.
- Test case review.
- Execution status management.
- Test result tracking.

### 10. Traceability Matrix

Connect requirements with supporting evidence, acceptance criteria, and test cases.

### 11. Implementation Tracker

Track requirement implementation progress and monitor development status.

### 12. Change Impact Analysis

Understand how changes to requirements may affect related requirements and project components.

### 13. Dependency Graph

Visualize requirement dependencies and understand:

- Upstream and downstream dependencies.
- Critical dependency paths.
- Blocked requirement chains.
- Dependency depth.
- Circular dependency detection.
- Downstream impact.

### 14. Project Brief

Generate a structured project brief containing important project information and analysis insights.

### 15. System Copilot

An integrated floating assistant that helps users understand BriefReady AI and retrieve project information.

- Answer questions about system features.
- Explain readiness calculations.
- Summarize project information.
- Retrieve requirement, risk, and conflict insights.
- Provide guidance about the platform.

The current Copilot uses a structured knowledge engine and keyword-based response logic. It is not yet a generative LLM integration.

### 16. Settings

Manage account information, application preferences, appearance, and other workspace settings.

---

## Technology Stack

### Frontend

- React.js
- Vite
- JavaScript
- Tailwind CSS
- Framer Motion
- React Router DOM
- Axios
- Lucide React
- Recharts
- Sonner

### Backend

- Node.js
- Express.js
- JavaScript (ES Modules)
- REST API
- MongoDB
- Mongoose
- JSON Web Tokens
- bcryptjs
- Zod
- Helmet
- Express Rate Limit
- Cookie Parser

### Database

- MongoDB Atlas

### Development Tools

- Visual Studio Code
- Git
- GitHub
- Postman

---

## System Architecture

```text
                 USER
                   |
                   v
          REACT FRONTEND
             (Vite)
                   |
                   v
           AXIOS API CLIENT
                   |
                   v
          EXPRESS REST API
                   |
          +--------+--------+
          |        |        |
          v        v        v
       AUTH    ANALYSIS  COPILOT
          |        |        |
          +--------+--------+
                   |
                   v
             AI ENGINES
                   |
                   v
             MONGODB
             ATLAS
```

---

## Project Structure

```text
briefready-ai/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── system-copilot/
│   │   │   ├── requirement-quality/
│   │   │   └── ...
│   │   │
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── src/
│   │   ├── ai/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   │
│   ├── package.json
│   └── .env
│
├── .gitignore
└── README.md
```

*Note: This is a representative project structure. Some directories and components may vary as development continues.*

---

## Installation and Setup

### Prerequisites

Install the following:

- Node.js
- npm
- MongoDB Atlas account
- Git
- Visual Studio Code

### 1. Clone the Repository

```bash
git clone https://github.com/kaushalyadav4644/briefready-ai.git
```

Navigate to the project directory:

```bash
cd briefready-ai
```

### 2. Backend Setup

Navigate to the backend:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside the backend directory:

```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173

MONGODB_URI=your_mongodb_connection_string

JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=7d
```

Replace the placeholder values with your own credentials.

### 3. Start the Backend

```bash
npm run dev
```

Backend development server:

```text
http://localhost:5000
```

### 4. Frontend Setup

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create the frontend environment file if your API service uses a Vite environment variable:

```env
VITE_API_URL=http://localhost:5000/api
```

Make sure the variable name matches the one used in your frontend API service.

### 5. Start the Frontend

```bash
npm run dev
```

Frontend development server:

```text
http://localhost:5173
```

---

## Environment Variables

### Backend

| Variable | Description |
|---|---|
| PORT | Backend server port |
| NODE_ENV | Application environment |
| FRONTEND_URL | Frontend origin allowed by CORS |
| MONGODB_URI | MongoDB Atlas connection string |
| JWT_SECRET | Secret used for JWT signing |
| JWT_EXPIRES_IN | JWT expiration duration |

### Frontend

| Variable | Description |
|---|---|
| VITE_API_URL | Backend API base URL |

**Security Note:** Never upload `.env` files, database credentials, JWT secrets, or private API keys to GitHub.

---

## API Overview

The backend exposes REST API endpoints for authentication, project management, analysis, and project intelligence.

| Module | Base Endpoint |
|---|---|
| Authentication | `/api/auth` |
| Projects | `/api/projects` |
| Analysis | `/api/analysis` |
| Dashboard | `/api/dashboard` |
| Conflicts | `/api/conflicts` |
| Clarifications | `/api/clarifications` |
| System Copilot | `/api/system-copilot` |

Additional API routes support risks, acceptance criteria, test cases, traceability, implementation tracking, change impact, and dependency intelligence.

Most application endpoints require authentication.

---

## Security

BriefReady AI includes security mechanisms such as:

- Password hashing with bcryptjs.
- JWT-based authentication.
- HTTP-only authentication cookies.
- Protected API routes.
- User-specific project access.
- CORS configuration.
- Helmet security headers.
- API rate limiting.
- Environment-based secret management.

---

## Current Implementation Notes

BriefReady AI uses custom deterministic intelligence engines for several analysis tasks.

These engines use structured rules, keyword matching, and application logic rather than claiming that every feature is powered by a large language model.

Readiness scores are decision-support indicators, not guarantees of project success or development readiness.

---

## Deployment

Planned deployment architecture:

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |
| Source Code | GitHub |

Deployment configuration and live application URLs will be added after deployment is completed.

---

## Future Enhancements

- Generative AI integration for advanced requirement understanding.
- Semantic requirement similarity detection.
- Advanced requirement quality scoring.
- Improved natural-language project Copilot.
- Automated project documentation.
- Advanced team collaboration.
- Real-time notifications.
- Advanced analytics and reporting.
- More comprehensive automated testing.

---

## Why BriefReady AI?

Traditional requirement management often focuses on storing requirements.

BriefReady AI focuses on understanding them.

It brings requirement extraction, evidence tracking, conflict detection, clarification, readiness intelligence, risk analysis, and traceability into one integrated platform.

**The goal is simple: Help development teams move from unclear conversations to confident implementation.**

---

## Author

**Kaushal Yadav**

GitHub: https://github.com/kaushalyadav4644

Project Repository: https://github.com/kaushalyadav4644/briefready-ai

---

## License

This project is currently available for educational and portfolio development purposes. A formal open-source license can be added separately.

---

**BriefReady AI — From Scattered Conversations to Development-Ready Clarity.**
