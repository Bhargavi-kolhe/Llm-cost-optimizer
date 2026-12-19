# TokenWise – Project Retrospective

## 1. Project Overview

TokenWise was developed as part of the Credex Web Development Intern take-home assignment.

The objective was to build a practical application that helps users understand and optimize the costs associated with AI workloads across multiple LLM providers.

The project combines workload configuration, AI-powered intake, cost estimation, optimization recommendations, lead capture, and shareable reports.

## 2. What Went Well

### Modular Application Design

Separating the frontend, API routes, model catalogue, and optimization engine made the application easier to develop and maintain.

### Multiple Workload Support

The application supports configuring multiple workloads with different providers, models, request volumes, token usage, and quality requirements.

### AI-Powered Intake

Integrating Google Gemini made it possible to convert natural-language workload descriptions into structured workload configurations.

### Cost Optimization Logic

The optimization engine evaluates model alternatives, caching, batching, and routing to estimate potential savings.

### Persistent Data and Sharing

Supabase integration enabled persistent lead and report storage, while unique report URLs made optimization results shareable.

### Production Deployment

The application was deployed successfully on Vercel, and its main user workflows were verified in production.

## 3. Challenges Faced

### Production Build and Rendering

The dynamic report route initially caused production build failures because of Next.js 16 Cache Components behavior.

**Resolution:** The report route was updated to use a compatible rendering configuration, allowing the production build to complete successfully.

### External Service Integration

Integrating Gemini, Supabase, and Resend required careful handling of API requests, credentials, validation, and server-side operations.

**Learning:** External service integrations need clear error handling and secure environment-variable management.

### Pricing and Optimization Assumptions

LLM pricing and caching behavior differ between providers.

**Learning:** A cost optimizer must distinguish published pricing from simplified assumptions such as cache-hit rates, routing shares, and hypothetical committed-capacity discounts.

### Report Sharing

Generating publicly accessible reports required persistent storage and unique identifiers.

**Learning:** Shareable application features need reliable database retrieval, public access considerations, and appropriate metadata.

## 4. What I Learned

Through this project, I improved my understanding of:

- Building applications using Next.js, React, and TypeScript.
- Designing and implementing API routes.
- Integrating external AI APIs.
- Working with Supabase databases.
- Implementing cost calculation and optimization logic.
- Handling environment variables and server-side secrets.
- Testing application functionality using Vitest.
- Using Git and GitHub for version control.
- Deploying applications through Vercel.
- Debugging production build and rendering issues.

## 5. What Could Be Improved

If more development time were available, I would focus on:

1. Expanding automated tests for optimization calculations and API routes.
2. Adding more granular model and pricing configurations.
3. Integrating automated pricing refresh and validation.
4. Improving the accuracy of cache-hit and workload-routing estimates using actual usage data.
5. Adding user authentication and private report management.
6. Improving report visualization with charts and downloadable exports.
7. Adding performance and load testing.
8. Introducing more robust monitoring and production error reporting.

## 6. Future Scope

Potential future enhancements include:

- Live provider pricing synchronization.
- Historical workload cost tracking.
- More advanced workload classification.
- Usage-based optimization recommendations.
- Team dashboards and role-based access.
- Budget alerts and cost monitoring.
- Detailed model performance and quality comparisons.

## 7. Final Reflection

Building TokenWise provided practical experience in developing a full-stack web application and integrating multiple external services.

One of the most valuable lessons was understanding that building a working feature is only part of the process. Testing, debugging, documenting assumptions, securing credentials, and verifying production behavior are equally important.

The project strengthened my confidence in developing and deploying practical web applications.

---

**Project:** TokenWise – AI Workload Cost Optimizer  
**Developer:** Bhargavi Kolhe  
**Assignment:** Credex Web Development Intern Take-Home Assignment