# TokenWise – System Architecture

## 1. Overview

TokenWise is a web-based LLM workload cost optimization application built using Next.js. It combines a React-based frontend, server-side API routes, an optimization engine, AI-powered workload intake, and external services for database storage and email delivery.

The application allows users to configure multiple AI workloads, estimate their costs, explore optimization opportunities, and generate shareable reports.

## 2. High-Level Architecture

```mermaid
flowchart TD
    A[User] --> B[Next.js Frontend]
    B --> C[Workload Configuration]
    B --> D[AI Workload Intake]
    C --> E[Optimization Engine]
    D --> F[Next.js Intake API]
    F --> G[Google Gemini API]
    G --> F
    F --> B
    E --> H[Cost and Savings Results]
    H --> B
    B --> I[Lead Capture API]
    B --> J[Reports API]
    I --> K[Supabase Leads Table]
    I --> L[Resend Email API]
    J --> M[Supabase Reports Table]
    M --> N[Public Report Page]
```

## 3. Technology Architecture

### Frontend Layer

**Technologies:** Next.js, React, TypeScript, Tailwind CSS.

Responsibilities:
- Display the TokenWise dashboard.
- Allow users to add and configure multiple workloads.
- Collect workload parameters such as provider, model, request volume, and token usage.
- Support natural-language workload descriptions.
- Display optimization results and estimated savings.
- Provide lead capture and report-sharing interfaces.

Workload information is maintained in the browser, with local storage used for persistence.

### API Layer

Next.js API routes provide server-side functionality.

| Endpoint | Responsibility |
|---|---|
| `/api/intake` | Processes natural-language workload descriptions using Gemini. |
| `/api/leads` | Validates and stores lead information and triggers email delivery. |
| `/api/reports` | Creates and stores shareable optimization reports. |

### AI Integration Layer

**Service:** Google Gemini API.

The AI intake feature accepts a natural-language description of an AI workload and extracts structured information.

The extracted fields include:
- Workload name
- Monthly request volume
- Input and output tokens
- Task type
- Quality requirement
- Repeated-prefix percentage
- Batch-processing eligibility
- Assumptions

The structured response is returned to the frontend for workload configuration.

### Optimization Engine

**Implementation:** TypeScript.

The optimization engine processes workload inputs and estimates potential cost reductions.

It evaluates optimization opportunities such as:
- Model selection and downgrade opportunities.
- Prompt caching based on repeated-prefix usage.
- Batch processing where applicable.
- Workload routing.
- Committed-capacity considerations.

The engine compares baseline and optimized configurations and produces estimated cost and savings information.

### Database Layer

**Service:** Supabase.

Supabase stores persistent application data.

Two primary tables are used:

**Leads**
- `id`
- `name`
- `email`
- `company`
- `created_at`

**Reports**
- `id`
- `slug`
- `report_data`
- `created_at`

The reports table stores report data as JSONB and uses unique slugs for public report URLs.

Server-side database access uses the Supabase secret key. It is not exposed to the browser.

### Email Integration

**Service:** Resend.

The lead capture API sends email notifications through Resend after processing lead submissions.

Email delivery is handled server-side.

## 4. Main Application Workflows

### Workflow A: Manual Workload Optimization

1. User opens the TokenWise dashboard.
2. User adds one or more workloads.
3. User configures provider, model, request volume, token usage, and workload requirements.
4. The optimization engine processes the configured workloads.
5. The application displays baseline costs, optimized estimates, and potential savings.

### Workflow B: AI-Powered Workload Intake

1. User enters a natural-language workload description.
2. Frontend sends the description to `/api/intake`.
3. The API communicates with Google Gemini.
4. Gemini returns structured workload information.
5. The frontend displays the extracted configuration and assumptions.
6. User can review and use the configuration.

### Workflow C: Lead Capture

1. User submits their name, email, and company.
2. Frontend sends the information to `/api/leads`.
3. The API validates the submitted fields.
4. Lead information is saved in Supabase.
5. Resend is used to send the notification email.

### Workflow D: Shareable Reports

1. User requests a shareable optimization report.
2. Frontend sends report data to `/api/reports`.
3. API generates a unique report slug.
4. Report data is saved in Supabase.
5. API returns a shareable report URL.
6. The public report page retrieves the corresponding report using its slug.
7. Dynamic Open Graph metadata and an image support social sharing.

## 5. Security Considerations

- API keys are stored in environment variables.
- Secret credentials are not included in frontend code.
- Server-side API routes handle sensitive operations.
- Lead inputs are validated before database insertion.
- Supabase Row Level Security is enabled on the leads and reports tables.
- Database access requiring elevated privileges is performed server-side.

## 6. Deployment Architecture

The application is deployed on Vercel.

- **Source control:** GitHub
- **Hosting:** Vercel
- **Database:** Supabase
- **AI service:** Google Gemini
- **Email service:** Resend

Production environment variables are configured through Vercel project settings.

## 7. Design Considerations

- Modular separation between frontend, APIs, and optimization logic.
- Server-side handling of external service credentials.
- Structured workload data for multiple AI use cases.
- Persistent storage for leads and shareable reports.
- Estimated savings are presented as decision-support information rather than guaranteed financial outcomes.

---

**Project:** TokenWise – AI Workload Cost Optimizer  
**Developer:** Bhargavi Kolhe  
**Assignment:** Credex Web Development Intern Take-Home Assignment