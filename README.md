# Glean AI Discovery Tool

A full-stack AI-powered workshop tool designed for running enterprise AI discovery sessions — helping sales engineers and AI outcomes managers identify high-impact use cases, estimate ROI, and design production-ready AI agents on the Glean platform.

🔗 **[Live Demo](https://glean-discovery-tool-production.up.railway.app/)**

---

## Overview

Enterprise AI adoption is often slowed by a lack of structured discovery — teams struggle to identify where AI delivers the most value, how to quantify it, and what to build first. This tool solves that by guiding users through a four-step workshop workflow — grounded in real Glean customer outcomes — that transforms a vague "we want AI" conversation into a concrete, actionable plan.

Built as a demonstration of AI Outcomes methodology, the tool leverages GPT-4o to generate persona-specific recommendations and Glean's Waldo agentic search model context to design intelligent agent blueprints.

---

## Features

### 1. Use Case Discovery
Enter a customer persona (job title + industry) and generate five high-impact Glean use cases — each ranked by time-to-value, adoption ease, and estimated hours saved per employee per week. Every use case includes a Waldo relevance statement explaining how agentic reasoning — not just keyword search — enables the workflow.

### 2. ROI Estimator
Calculate productivity savings in AUD based on headcount, average salary, and time spent searching for information. The model is grounded in published Glean customer benchmarks — DBS Bank freed up 10% of work hours across 40,000 employees, and GCash saved 2–3 hours per employee per week with over 90% adoption. The estimator provides conservative and optimistic projections with full assumption transparency.

### 3. Waldo-Powered Agent Blueprint Generator
Design a production-ready Glean AI agent specification for any use case — whether selected from the discovery step or custom-defined. Each blueprint includes:
- **Agent name and purpose** — a clear one-line description of what the agent does
- **Trigger method** — how users invoke it (Slack command, Glean search bar, email assistant, etc.)
- **Connected data sources** — 3–5 specific enterprise systems the agent pulls from (Confluence, Workday, Slack history, etc.)
- **Waldo's role** — a detailed explanation of how agentic reasoning enables the agent beyond simple document retrieval
- **Example prompts** — three realistic user queries the agent handles
- **Success metrics** — measurable KPIs grounded in Glean benchmarks
- **Implementation roadmap** — a phased rollout plan with durations and actions

### 4. Discovery Session Summary & Export
Generate an executive summary suitable for sending to the customer after the workshop — covering the AI opportunity, top use cases, estimated value, and recommended next steps. Export the full discovery session — including use cases, ROI data, agent blueprint, and summary — as a downloadable report.

---

## Tech Stack

| Layer       | Technology                                                                 |
|-------------|---------------------------------------------------------------------------|
| **Frontend**  | React 18 · Tailwind CSS · Radix UI (shadcn/ui) · TanStack React Query · Wouter |
| **Backend**   | Express 5 · TypeScript · OpenAI SDK (GPT-4o)                              |
| **Build**     | Vite 7 · esbuild · tsx                                                    |
| **Deployment**| Railway                                                                   |

---

## Getting Started

### Prerequisites

- Node.js 18+
- An OpenAI API key with GPT-4o access

### Installation

```bash
git clone https://github.com/piyushisc/Glean-discovery-tool.git
cd Glean-discovery-tool
npm install
```

### Configuration

Create a `.env` file in the project root:

```env
OPENAI_API_KEY=your-openai-api-key
```

### Development

```bash
npm run dev
```

The app will be available at `http://localhost:5000`.

### Production Build

```bash
npm run build
npm run start
```

---

## How It Works

The tool follows a structured four-step discovery flow — each step building on the previous one:

1. **Session Setup** — Capture the customer name, persona (job title), and industry to ground all subsequent AI generation in the right context.

2. **Use Case Generation** — GPT-4o generates five tailored use cases using a prompt enriched with Glean's product capabilities, Waldo's agentic reasoning context, and real customer outcome data — ensuring recommendations are specific, realistic, and grounded.

3. **ROI Calculation** — A deterministic model (no AI hallucination risk) computes savings using the customer's headcount, salary, and search time inputs — benchmarked against DBS Bank and GCash outcomes.

4. **Agent Design** — GPT-4o designs a complete agent specification — from data source connections to implementation phases — that a customer success team could use to actually build and deploy the agent in Glean.

---

## Customer Benchmarks

All ROI estimates and recommendations are grounded in published Glean customer outcomes:

| Customer       | Industry             | Key Outcome                                                   |
|----------------|----------------------|---------------------------------------------------------------|
| **DBS Bank**   | Financial Services   | Freed up 10% of work hours across 40,000 employees            |
| **GCash**      | Fintech              | Saved 2–3 hours/employee/week — 90%+ adoption in some departments |
| **Confluent**  | Data Infrastructure  | Unified search across 20+ internal systems                    |
| **Booking.com**| Travel               | First AI platform adopted company-wide                        |
| **Motive**     | Logistics            | Rapid deployment via phased launch and grassroots enablement   |

---

## Project Structure

```
├── client/                  # React frontend
│   ├── src/
│   │   ├── pages/Home.tsx   # Main discovery workflow UI
│   │   ├── components/ui/   # shadcn/ui component library
│   │   ├── hooks/           # Custom React hooks
│   │   └── lib/             # Utilities and query client
│   └── index.html
├── server/
│   ├── index.ts             # Express server entry point
│   ├── routes.ts            # API endpoints (use cases, ROI, blueprint, summary)
│   ├── vite.ts              # Vite dev server integration
│   └── static.ts            # Production static file serving
├── shared/
│   └── schema.ts            # Shared types and schemas
├── script/
│   └── build.ts             # Production build script
└── package.json
```

---

## API Endpoints

| Method | Endpoint               | Description                                      |
|--------|------------------------|--------------------------------------------------|
| POST   | `/api/use-cases`       | Generate persona-specific Glean use cases         |
| POST   | `/api/roi`             | Calculate ROI based on headcount and salary data  |
| POST   | `/api/agent-blueprint` | Design a Waldo-powered agent specification        |
| POST   | `/api/discovery-summary` | Generate an executive summary of the session    |

---

## License

MIT
