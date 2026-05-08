import type { Express } from "express";
import { createServer, type Server } from "http";
import OpenAI from "openai";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY || "placeholder" });

// Grounded Glean customer case study data
const GLEAN_BENCHMARKS = {
  dbsBank: { employees: 40000, hoursSavedPct: 10, company: "DBS Bank", industry: "Financial Services" },
  gcash: { hoursSavedPerWeek: 2.5, adoptionRate: 90, company: "GCash", industry: "Fintech" },
  confluent: { systems: 20, company: "Confluent", industry: "Data Infrastructure" },
  motive: { company: "Motive", industry: "Logistics" },
};

const GLEAN_USE_CASE_CONTEXT = `
Glean is the Work AI platform. It provides enterprise search, AI assistant, and AI agents powered by the Enterprise Knowledge Graph.
Key capabilities: 100+ SaaS connectors, Waldo (Glean's agentic search model that reasons over enterprise knowledge paired with LLMs like GPT-5), Glean Protect for security.

Real customer outcomes:
- DBS Bank (40,000 employees): Freed up 10% of work hours. HR support agents deflect common questions. Customer support agents reduce ticket resolution times.
- GCash: Saves 2-3 hours per employee per week. Over 90% adoption in some departments. 1 AI agent per business unit.
- Confluent: Unified search across 20+ internal systems. Higher productivity and employee satisfaction.
- Booking.com: First AI platform adopted company-wide. Employees learned task automation and prompt creation through natural language.
- Motive: Rapid deployment via Glean's phased launch and grassroots enablement.

Waldo is Glean's first agentic search model — it reasons over enterprise knowledge (not just retrieves documents) and pairs with LLMs like GPT-5 to combine company context with world knowledge. Released May 2026.
`;

export function registerRoutes(httpServer: Server, app: Express): Server {

  // Feature 1: Use Case Generator
  app.post("/api/use-cases", async (req, res) => {
    try {
      const { jobTitle, industry } = req.body;
      if (!jobTitle || !industry) return res.status(400).json({ error: "jobTitle and industry required" });

      const prompt = `You are an AI Outcomes Manager at Glean. A customer has a ${jobTitle} in the ${industry} industry.

${GLEAN_USE_CASE_CONTEXT}

Generate exactly 5 high-impact Glean use cases for this persona. For each use case return:
- title: short name (5 words max)
- description: 1-2 sentences of what the use case does specifically for this persona
- timeToValue: "Quick Win (1-2 weeks)" | "Medium (1 month)" | "Strategic (2-3 months)"
- adoptionEase: "Easy" | "Medium" | "Complex"
- estimatedHoursSaved: number per employee per week (be realistic, reference Glean benchmarks)
- waldoRelevance: one sentence on how Waldo's agentic search specifically enables this use case

Return JSON array only, no markdown, no explanation.`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      });

      const content = response.choices[0].message.content || "{}";
      const parsed = JSON.parse(content);
      const useCases = parsed.useCases || parsed.use_cases || Object.values(parsed)[0] || [];
      res.json({ useCases });
    } catch (err: any) {
      console.error(err);
      res.status(500).json({ error: err.message });
    }
  });

  // Feature 2: ROI Estimator
  app.post("/api/roi", async (req, res) => {
    try {
      const { headcount, avgSalaryAUD, hoursPerWeekOnSearch, industry } = req.body;

      const hourlyRate = avgSalaryAUD / 52 / 40;
      const gleanSavingsPct = 0.10; // 10% from DBS benchmark
      const conservativeSavingsHrs = hoursPerWeekOnSearch * 0.35;
      const optimisticSavingsHrs = hoursPerWeekOnSearch * 0.55;

      const weeklyHoursSaved = headcount * conservativeSavingsHrs;
      const annualHoursSaved = weeklyHoursSaved * 48; // 48 working weeks
      const annualValueAUD = Math.round(annualHoursSaved * hourlyRate);

      const gcashComparison = `GCash saved 2-3 hrs/employee/week with 90%+ adoption`;
      const dbsComparison = `DBS Bank freed up 10% of work hours across 40,000 employees`;

      res.json({
        weeklyHoursSaved: Math.round(weeklyHoursSaved),
        annualHoursSaved: Math.round(annualHoursSaved),
        annualValueAUD,
        conservativeHrsPerPerson: conservativeSavingsHrs.toFixed(1),
        optimisticHrsPerPerson: optimisticSavingsHrs.toFixed(1),
        benchmarks: [gcashComparison, dbsComparison],
        assumptions: [
          `Average hourly rate: $${Math.round(hourlyRate)}/hr`,
          `Conservative saving: 35% of search time (Glean benchmark)`,
          `Based on 48 working weeks per year`,
          `Grounded in DBS Bank and GCash customer outcomes`,
        ],
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Feature 3: Agent Blueprint Generator
  app.post("/api/agent-blueprint", async (req, res) => {
    try {
      const { useCase, industry, department } = req.body;
      if (!useCase) return res.status(400).json({ error: "useCase required" });

      const prompt = `You are an AI Outcomes Manager at Glean designing an enterprise AI agent.

${GLEAN_USE_CASE_CONTEXT}

Design a Glean AI agent blueprint for this use case:
Use case: "${useCase}"
Industry: ${industry || "Enterprise"}
Department: ${department || "Cross-functional"}

Return a JSON object with:
- agentName: short descriptive name
- purpose: 1 sentence — what this agent does for the user
- triggerMethod: how users invoke it (e.g. "Slack command /ask-hr", "Glean search bar", "Email reply assistant")
- connectedSources: array of 3-5 specific data sources to connect (e.g. "Confluence HR policies", "Workday leave balances", "Slack #hr-questions history")
- waldoRole: 1-2 sentences on exactly how Waldo's agentic reasoning enables this agent — be specific about what Waldo does that keyword search cannot
- examplePrompts: array of 3 example user prompts this agent handles
- successMetrics: array of 3 measurable KPIs to track adoption and value (include specific numbers where possible, referencing Glean benchmarks)
- implementationPhases: array of 3 objects with {phase: string, duration: string, action: string}
- estimatedDeploymentTime: e.g. "2 weeks" 

Return JSON only, no markdown.`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      });

      const blueprint = JSON.parse(response.choices[0].message.content || "{}");
      res.json({ blueprint });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Feature 4: Discovery Summary (for PDF export on frontend)
  app.post("/api/discovery-summary", async (req, res) => {
    try {
      const { customerName, jobTitle, industry, useCases, roiData, blueprint } = req.body;

      const prompt = `You are an AI Outcomes Manager at Glean writing a discovery session summary for a customer.

Customer: ${customerName || "Enterprise Customer"}
Persona: ${jobTitle} in ${industry}
Top use cases identified: ${useCases?.map((u: any) => u.title).join(", ")}
Annual ROI estimate: AUD $${roiData?.annualValueAUD?.toLocaleString()}
Featured agent: ${blueprint?.agentName}

Write a concise executive summary (3 short paragraphs, no bullet points, no em dashes) that:
1. Summarises what was discovered about their AI opportunity
2. Highlights the top 2-3 use cases and estimated value
3. Recommends immediate next steps

Write in a professional but warm tone. Reference Waldo naturally where appropriate. Return plain text only.`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [{ role: "user", content: prompt }],
      });

      res.json({ summary: response.choices[0].message.content });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  return httpServer;
}
