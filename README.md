# PulseBoard AI

### Customer Feedback Intelligence Platform for SaaS Teams

PulseBoard AI is an AI-powered customer feedback intelligence platform that helps SaaS product teams turn unstructured customer feedback into actionable product insights.

Customer feedback is often scattered across support tickets, surveys, reviews, and emails. Manually reviewing this information makes it difficult to identify recurring problems, understand customer sentiment, and prioritize product improvements.

PulseBoard AI centralizes feedback, uses a locally running Large Language Model (LLM) to analyze it, and presents the results through an interactive dashboard.

The project combines a React and TypeScript frontend with a Java Spring Boot backend, PostgreSQL persistence, and local AI processing through Spring AI and Ollama.

---

## Key Features

### Feedback Management
- Add customer feedback manually.
- Browse and view individual feedback records.
- Search and filter feedback.
- Track feedback analysis status.

### CSV Import
- Import customer feedback through CSV files.
- Validate required and optional fields.
- Process valid rows even when other rows contain errors.
- Report row-level validation errors.
- Support multiple feedback sources.

Supported feedback sources:
- SUPPORT
- SURVEY
- REVIEW
- EMAIL
- OTHER

Required CSV column: `feedback_text`

Optional columns: `source`, `customer_identifier`, `feedback_date`

### AI-Powered Feedback Analysis
Analyze customer feedback using a locally running Llama 3.2 model.

Each analysis produces:
- **Sentiment:** POSITIVE, NEUTRAL, or NEGATIVE.
- **Category:** A descriptive classification of the feedback.
- **Urgency:** LOW, MEDIUM, or HIGH.
- **Summary:** A concise summary of the customer's feedback.

Additional capabilities:
- Manually trigger batch analysis.
- Process selected feedback records sequentially.
- Track analysis status.
- Retry failed analyses individually.
- Validate structured AI responses before persisting results.

### Dashboard and Analytics
The dashboard provides an overview of customer feedback through persisted analysis data.

It includes:
- Feedback overview and analysis statistics.
- Sentiment distribution.
- Category distribution.
- Urgency distribution.
- Recent feedback.
- Negative sentiment and high-urgency feedback insights.

Dashboard analytics are calculated from persisted application data rather than triggering new AI requests.

### Recurring Issues and Recommendations
- Identify recurring feedback themes through category-based grouping.
- Require at least three successfully analyzed feedback records for a category to qualify.
- Generate AI-assisted summaries and recommendations grounded in the underlying feedback.
- View recurring issue details.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, TypeScript |
| Build Tool | Vite |
| Styling | Tailwind CSS 4 |
| Routing | React Router |
| API Communication | Axios |
| Server State Management | TanStack Query |
| Data Visualization | Recharts |
| Backend | Java 21, Spring Boot 4.1.2 |
| AI Integration | Spring AI 2.0.2 |
| Language Model | Ollama, Llama 3.2 |
| Persistence | Spring Data JPA, Hibernate |
| Database | PostgreSQL |
| CSV Processing | Apache Commons CSV |
| Validation | Spring Boot Validation |
| Build Tool | Maven |

---

## System Architecture

PulseBoard AI follows a layered backend architecture with a separate React frontend.

```mermaid
flowchart TD
    A[React Frontend] -->|HTTP / REST API| B[Spring Boot Backend]

    B --> C[Controller Layer]
    C --> D[Service Layer]

    D --> E[Repository Layer]
    E --> F[(PostgreSQL)]

    D --> G[AI Analysis Service]
    G --> H[Spring AI ChatClient]
    H --> I[Ollama - Llama 3.2]

    D --> J[CSV Processing]
```

### Frontend
The React application provides the user interface for feedback management, CSV imports, AI processing, dashboard analytics, and recurring issue exploration.

Axios handles backend communication, while TanStack Query manages server-side state and data fetching.

### Backend
The Spring Boot application handles:
- REST API requests.
- Business logic and validation.
- Feedback management.
- CSV parsing and import.
- AI analysis orchestration.
- Dashboard calculations.
- Recurring issue identification.

The backend uses a layered structure to separate controllers, services, repositories, entities, and DTOs.

### Database
PostgreSQL stores feedback records and their associated analysis results.

Spring Data JPA manages persistence, while Hibernate validates the database schema against the application's entity mappings.

---

## AI Processing Workflow

PulseBoard AI uses Spring AI's ChatClient to communicate with a locally running Ollama model.

The analysis workflow is:

1. The user selects feedback records for analysis.
2. The backend retrieves the selected feedback.
3. The AI service sends the feedback and analysis instructions to Llama 3.2.
4. The model generates structured analysis output.
5. The backend extracts and validates the response.
6. Valid results are persisted in PostgreSQL.
7. Failed analyses are marked accordingly, without losing the original feedback.

### Design Decisions

**Local LLM execution**

Ollama runs Llama 3.2 locally, avoiding dependence on external hosted LLM APIs for feedback analysis.

**Structured AI responses**

The AI is instructed to return structured output. The backend validates the generated values before persistence rather than blindly trusting model responses.

**Deterministic business logic**

Java handles validation, persistence, aggregation, and dashboard calculations. AI is used for tasks that benefit from language understanding, such as classification, extraction, summarization, and recommendation generation.

**Synchronous batch processing**

Batch analysis is performed sequentially through a synchronous request. This keeps the MVP architecture simple without introducing message brokers or background processing infrastructure.

**Persisted analytics**

Dashboard data is calculated from previously stored analysis results. Loading the dashboard does not trigger additional LLM calls.

---

## Project Structure

The repository contains two main applications:

```text
PulseBoard-AI/
│
├── pulseboard-backend/
│   ├── src/
│   │   └── main/
│   │       ├── java/
│   │       └── resources/
│   ├── mvnw
│   ├── mvnw.cmd
│   └── pom.xml
│
├── pulseboard-frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── features/
│   │   └── ...
│   ├── package.json
│   └── vite.config.ts
│
└── README.md
```

The backend follows a layered package structure, while the frontend organizes functionality into feature-oriented modules.

---

## Getting Started

Follow these instructions to run PulseBoard AI locally.

### Prerequisites

Install the following:

- Java 21
- Node.js and npm
- PostgreSQL
- Ollama
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/rohitthite2604/PulseBoard-AI.git

cd PulseBoard-AI
```

### 2. Set Up PostgreSQL

Create the database:

```sql
CREATE DATABASE pulseboard_ai;
```

Execute the database schema creation script located at:

```text
pulseboard-backend/src/main/resources/db/schema.sql
```

You can execute the script using pgAdmin's Query Tool or PostgreSQL's `psql` command-line utility.

**Important:** The database schema must be created before starting the backend. Hibernate uses `ddl-auto: validate`, which validates the existing schema without automatically creating or modifying tables.

Ensure PostgreSQL is running and accessible on port `5432`.

The backend uses:
- Database: `pulseboard_ai`
- Username: `postgres`
- Password: Configured through `DB_PASSWORD`.

### 3. Set Up Ollama

Install Ollama from:

https://ollama.com/

Pull the required model:

```bash
ollama pull llama3.2
```

Ensure Ollama is running and accessible at:

```text
http://localhost:11434
```

### 4. Configure the Backend

Navigate to the backend directory:

```bash
cd pulseboard-backend
```

Set the database password environment variable before starting the application.

**Windows PowerShell:**

```powershell
$env:DB_PASSWORD="your_postgres_password"
```

**Linux / macOS:**

```bash
export DB_PASSWORD="your_postgres_password"
```

The backend configuration uses:

| Property | Value |
|---|---|
| Server Port | 8080 |
| Database | pulseboard_ai |
| Database Host | localhost |
| Database Port | 5432 |
| Database Username | postgres |
| Database Password | DB_PASSWORD environment variable |
| Ollama URL | http://localhost:11434 |
| Ollama Model | llama3.2 |

Start the backend using the Maven wrapper.

**Windows:**

```powershell
.\mvnw.cmd spring-boot:run
```

**Linux / macOS:**

```bash
./mvnw spring-boot:run
```

The backend will be available at:

```text
http://localhost:8080
```

### 5. Configure the Frontend

Open a second terminal and navigate to the frontend directory:

```bash
cd pulseboard-frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file in the frontend directory:

```env
VITE_API_BASE_URL=http://localhost:8080
```

Start the development server:

```bash
npm run dev
```

The frontend will be available at:

```text
http://localhost:5173
```

---

## Available Frontend Commands

Run these commands from `pulseboard-frontend`.

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check and build the production frontend |
| `npm run lint` | Run ESLint |
| `npm run preview` | Preview the production build |

## Backend Build

Run from `pulseboard-backend`.

**Windows:**

```powershell
.\mvnw.cmd clean package -DskipTests
```

**Linux / macOS:**

```bash
./mvnw clean package -DskipTests
```

The executable Spring Boot JAR is generated under:

```text
target/
```

---

## API Overview

The backend exposes REST APIs for the following functional areas:

| Functional Area | Responsibilities |
|---|---|
| Feedback Management | Create, retrieve, search, and filter feedback |
| CSV Import | Upload and validate CSV feedback data |
| AI Analysis | Trigger feedback analysis and retry failed records |
| Dashboard | Retrieve overview statistics and analytics distributions |
| Recurring Issues | Retrieve recurring patterns and their details |

Refer to the backend controller implementations for the exact endpoint paths, HTTP methods, request parameters, and response structures.

---

## Engineering Decisions and Trade-offs

Some architectural decisions were intentionally made to keep the MVP maintainable and achievable.

| Decision | Reason |
|---|---|
| Monolithic Spring Boot backend | Avoid unnecessary distributed-system complexity |
| Local Ollama model | Keep AI inference local |
| PostgreSQL | Reliable relational persistence |
| Sequential synchronous AI processing | Simpler orchestration without background infrastructure |
| Structured AI output validation | Prevent malformed model responses from entering persistence |
| Java-based business logic | Keep deterministic calculations predictable |
| Persisted dashboard analytics | Avoid repeated AI calls and unnecessary inference costs |
| Category-based recurring issue detection | Avoid introducing embedding infrastructure in the MVP |

The goal was to build a complete working product while maintaining clear separation between deterministic backend logic and AI-assisted capabilities.

---

## Future Enhancements

The following capabilities are potential future improvements and are not part of the current MVP:

- Ask Your Feedback — conversational querying over customer feedback.
- Suggested Replies — AI-assisted responses to customer feedback.
- Background processing for larger analysis workloads.
- Feedback trend analysis over time.
- Embedding-based semantic clustering.
- Authentication and multi-workspace support.
- Advanced reporting and export capabilities.

---

## Project Status

PulseBoard AI's required MVP functionality has been implemented, including feedback management, CSV import, AI analysis, dashboard analytics, and recurring issue identification.

The project is currently in its final documentation, cleanup, and portfolio-readiness phase.

---

## Application Screenshots

### Dashboard
<img width="1365" height="597" alt="Screenshot 2026-12-04 171535" src="https://github.com/user-attachments/assets/e30dcc18-6d5d-4a66-9cc6-120a56607700" />

### Feedback Management
<img width="1365" height="597" alt="Screenshot 2026-12-04 171833" src="https://github.com/user-attachments/assets/b369edd1-d10c-4656-9518-5a12eaedd8ad" />

### CSV Import
<img width="1364" height="598" alt="Screenshot 2026-12-04 172002" src="https://github.com/user-attachments/assets/9bd45bae-f44e-4785-be25-cc827871a659" />

### AI Processing
<img width="1363" height="596" alt="Screenshot 2026-12-04 172131" src="https://github.com/user-attachments/assets/97d4f72c-d39a-4cf5-bf07-23bb9f66eea6" />

### Recurring Issues
<img width="1365" height="599" alt="Screenshot 2026-12-04 172217" src="https://github.com/user-attachments/assets/a56e17c6-ddd2-4ba3-8748-f94dba4f119b" />

### Recurring Issue Details
<img width="1364" height="598" alt="Screenshot 2026-12-04 172315" src="https://github.com/user-attachments/assets/93057d63-81be-4443-b333-c4661ec0bcda" />

---

## Author

**PulseBoard AI** — A portfolio project exploring practical applications of Generative AI in customer feedback intelligence.

**Repository:** https://github.com/rohitthite2604/PulseBoard-AI
