# TokenWise – AI Workload Cost Optimizer

**Optimize LLM costs across multiple AI providers without compromising workload requirements.**

TokenWise is a web-based LLM cost optimization application that helps teams understand their AI workload expenses, compare model configurations, and identify potential cost-saving opportunities.


## Demo Video

[Watch the TokenWise demo](https://www.loom.com/share/322e214d711e4163bb8274da61c07f9f)

## Live Demo
- **Application:** https://llm-cost-optimizer-woad.vercel.app/
- **GitHub Repository:** https://github.com/Bhargavi-kolhe/Llm-cost-optimizer

## Key Features

### 1. Multi-Workload Management
- Add and manage multiple AI workloads.
- Configure provider, model, request volume, and input/output tokens.
- Specify workload types and quality requirements.
- Configure repeated-prefix and batch-processing eligibility.

### 2. AI-Powered Workload Intake
- Describe an AI workload using natural language.
- Gemini API processes the description and extracts structured workload information.
- Review the generated assumptions and workload configuration.

### 3. LLM Cost Optimization
- Estimate current and optimized monthly costs.
- Explore alternative model configurations.
- Evaluate potential savings through model selection, caching, batching, and routing strategies.
- Compare optimization recommendations across workloads.

### 4. Results and Reporting
- View estimated monthly and annual savings.
- Compare original and optimized workload costs.
- Generate shareable optimization reports.
- Access reports through unique public URLs.

### 5. Lead Capture
- Collect name, email, and company information.
- Store lead information in Supabase.
- Send notification emails through Resend.

## Supported AI Providers

- OpenAI
- Anthropic
- Google Gemini
- Mistral
- DeepSeek
- Together AI

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Styling | Tailwind CSS |
| Backend | Next.js API Routes |
| AI Integration | Google Gemini API |
| Database | Supabase |
| Email | Resend |
| Deployment | Vercel |
| Testing | Vitest |
| Code Quality | ESLint, TypeScript |

## Getting Started

### Prerequisites

- Node.js 24 or compatible supported version
- npm
- API credentials for the services you intend to use

### 1. Clone the repository

```bash
git clone https://github.com/Bhargavi-kolhe/Llm-cost-optimizer.git
cd Llm-cost-optimizer
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root:

```env
GEMINI_API_KEY=your_gemini_api_key
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
SUPABASE_SECRET_KEY=your_supabase_secret_key
RESEND_API_KEY=your_resend_api_key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Use your own credentials. Never commit `.env.local` or expose secret keys in client-side code.

### 4. Run the development server

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Create production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript checks |
| `npm test` | Run automated tests |

## Screenshots

### Homepage
![TokenWise Homepage](public/screenshots/homepage.jpeg)

### Workload Configuration
![Workload Input](public/screenshots/workload-input.jpeg)

### Optimization Results
![Optimization Results](public/screenshots/optimization-results.jpeg)

### Shareable Report
![Shareable Report](public/screenshots/shareable-report.jpeg)
## Decisions

1. **Next.js instead of a separate frontend and backend:** I chose Next.js to keep the application, API routes, and deployment in one project, reducing setup and integration overhead.

2. **Deterministic cost calculations instead of LLM-generated estimates:** Gemini is used only to structure natural-language workload input. All cost calculations and optimization decisions are handled by TypeScript logic for consistency and testability.

3. **Supabase for persistence:** I chose Supabase to store leads and shareable reports without managing a separate database server.

4. **Public shareable reports without user accounts:** Reports can be opened through unique URLs, reducing friction for users who want to share their results. Personal lead information is kept separate from public report data.

5. **Vitest and GitHub Actions for quality checks:** I added automated tests and CI checks for linting, type checking, and test execution so changes can be checked before deployment.

## Project Structure

```text
src/
├── app/
│   ├── api/
│   │   ├── intake/
│   │   ├── leads/
│   │   └── reports/
│   ├── report/
│   │   └── [slug]/
│   ├── lead-capture.tsx
│   └── page.tsx
└── lib/
    ├── supabase-server.ts
    └── workload-optimizer.ts
```

## Important Notes

- Cost and savings figures are estimates based on workload inputs and configured pricing assumptions.
- Actual costs depend on provider pricing, usage patterns, model availability, and negotiated rates.
- Optimization recommendations are decision-support estimates and should be validated before production adoption.
- API credentials and sensitive configuration must remain server-side.

## Deployment

TokenWise is deployed on Vercel.

**Production URL:** https://llm-cost-optimizer-woad.vercel.app/

### Deploy your own instance

1. Push the project to a GitHub repository.
2. Import the repository into Vercel.
3. Configure the environment variables listed in the Getting Started section in Vercel Project Settings.
4. Ensure the Supabase database tables and required database functions are configured.
5. Deploy the project using the Next.js framework preset.
6. Update `NEXT_PUBLIC_SITE_URL` to your production URL.
7. Redeploy after configuring environment variables.

Vercel automatically creates a new production deployment when changes are pushed to the connected main branch.

## Author

**Bhargavi Kolhe**

GitHub: https://github.com/Bhargavi-kolhe

---

Built as part of the Credex Web Development Intern take-home assignment.