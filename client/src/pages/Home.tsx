import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import {
  Search, TrendingUp, Bot, FileText, ChevronRight,
  Clock, Zap, Target, DollarSign, CheckCircle, Loader2,
  Download, Sparkles, ArrowRight, BarChart3, Users
} from "lucide-react";

// Types
interface UseCase {
  title: string;
  description: string;
  timeToValue: string;
  adoptionEase: string;
  estimatedHoursSaved: number;
  waldoRelevance: string;
}
interface ROIData {
  weeklyHoursSaved: number;
  annualHoursSaved: number;
  annualValueAUD: number;
  conservativeHrsPerPerson: string;
  optimisticHrsPerPerson: string;
  benchmarks: string[];
  assumptions: string[];
}
interface Blueprint {
  agentName: string;
  purpose: string;
  triggerMethod: string;
  connectedSources: string[];
  waldoRole: string;
  examplePrompts: string[];
  successMetrics: string[];
  implementationPhases: { phase: string; duration: string; action: string }[];
  estimatedDeploymentTime: string;
}

const INDUSTRIES = [
  "Healthcare", "Financial Services", "Fintech", "Retail", "Manufacturing",
  "Government", "Education", "Technology", "Professional Services", "Logistics"
];

const ADOPTIONCOLORS: Record<string, string> = {
  Easy: "bg-green-50 text-green-700 border-green-200",
  Medium: "bg-amber-50 text-amber-700 border-amber-200",
  Complex: "bg-red-50 text-red-700 border-red-200",
};
const TIMECOLORS: Record<string, string> = {
  "Quick Win (1-2 weeks)": "bg-blue-50 text-blue-700 border-blue-200",
  "Medium (1 month)": "bg-purple-50 text-purple-700 border-purple-200",
  "Strategic (2-3 months)": "bg-slate-100 text-slate-700 border-slate-200",
};

export default function Home() {
  const { toast } = useToast();

  // Form state
  const [jobTitle, setJobTitle] = useState("");
  const [industry, setIndustry] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [headcount, setHeadcount] = useState("");
  const [avgSalary, setAvgSalary] = useState("");
  const [hoursOnSearch, setHoursOnSearch] = useState("");
  const [useCaseInput, setUseCaseInput] = useState("");
  const [department, setDepartment] = useState("");

  // Result state
  const [useCases, setUseCases] = useState<UseCase[]>([]);
  const [roiData, setRoiData] = useState<ROIData | null>(null);
  const [blueprint, setBlueprint] = useState<Blueprint | null>(null);
  const [summary, setSummary] = useState<string>("");
  const [selectedUseCase, setSelectedUseCase] = useState<UseCase | null>(null);

  // Active step tracking
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());

  // Mutations
  const useCaseMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/use-cases", { jobTitle, industry });
      return res.json();
    },
    onSuccess: (data) => {
      setUseCases(data.useCases || []);
      setCompletedSteps(prev => new Set([...prev, 1]));
      toast({ title: "Use cases generated", description: `${data.useCases?.length} opportunities identified` });
    },
    onError: () => toast({ title: "Error", description: "Failed to generate use cases", variant: "destructive" }),
  });

  const roiMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/roi", {
        headcount: parseInt(headcount),
        avgSalaryAUD: parseInt(avgSalary),
        hoursPerWeekOnSearch: parseFloat(hoursOnSearch),
        industry,
      });
      return res.json();
    },
    onSuccess: (data) => {
      setRoiData(data);
      setCompletedSteps(prev => new Set([...prev, 2]));
      toast({ title: "ROI calculated", description: `AUD $${data.annualValueAUD?.toLocaleString()} annual value identified` });
    },
    onError: () => toast({ title: "Error", description: "Failed to calculate ROI", variant: "destructive" }),
  });

  const blueprintMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/agent-blueprint", {
        useCase: useCaseInput || selectedUseCase?.title,
        industry,
        department,
      });
      return res.json();
    },
    onSuccess: (data) => {
      setBlueprint(data.blueprint);
      setCompletedSteps(prev => new Set([...prev, 3]));
      toast({ title: "Agent blueprint ready", description: `${data.blueprint?.agentName} designed` });
    },
    onError: () => toast({ title: "Error", description: "Failed to generate blueprint", variant: "destructive" }),
  });

  const summaryMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/discovery-summary", {
        customerName, jobTitle, industry, useCases, roiData, blueprint,
      });
      return res.json();
    },
    onSuccess: (data) => {
      setSummary(data.summary);
      setCompletedSteps(prev => new Set([...prev, 4]));
    },
    onError: () => toast({ title: "Error", description: "Failed to generate summary", variant: "destructive" }),
  });

  const handleExportPDF = () => {
    const content = `GLEAN AI DISCOVERY SESSION SUMMARY

Customer: ${customerName || "Enterprise Customer"}
Persona: ${jobTitle} | ${industry}
Date: ${new Date().toLocaleDateString("en-AU", { day: "numeric", month: "long", year: "numeric" })}

EXECUTIVE SUMMARY
${summary}

TOP USE CASES IDENTIFIED
${useCases.map((u, i) => `${i + 1}. ${u.title}\n   ${u.description}\n   Time to Value: ${u.timeToValue} | Adoption: ${u.adoptionEase} | Est. ${u.estimatedHoursSaved}h saved/person/week`).join("\n\n")}

ROI ESTIMATE
Annual hours saved: ${roiData?.annualHoursSaved?.toLocaleString()} hours
Annual value: AUD $${roiData?.annualValueAUD?.toLocaleString()}
Per person: ${roiData?.conservativeHrsPerPerson}h saved per week (conservative)

AGENT BLUEPRINT: ${blueprint?.agentName || ""}
Purpose: ${blueprint?.purpose || ""}
Trigger: ${blueprint?.triggerMethod || ""}
Connected Sources: ${blueprint?.connectedSources?.join(", ") || ""}
Waldo's Role: ${blueprint?.waldoRole || ""}
Deployment Time: ${blueprint?.estimatedDeploymentTime || ""}

NEXT STEPS
${blueprint?.implementationPhases?.map((p, i) => `Phase ${i + 1}: ${p.phase} (${p.duration}) — ${p.action}`).join("\n") || ""}

---
Built with Glean AI Discovery Tool | Powered by Waldo + GPT-4o
Grounded in Glean customer outcomes: DBS Bank, GCash, Confluent, Booking.com
`;
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Glean-Discovery-${customerName || "Session"}-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Exported", description: "Discovery summary downloaded" });
  };

  const isLoading = useCaseMutation.isPending || roiMutation.isPending || blueprintMutation.isPending || summaryMutation.isPending;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 glean-gradient rounded-lg flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="text-sm font-semibold text-slate-900">Glean AI Discovery Tool</h1>
              <p className="text-xs text-slate-500">Powered by Waldo + GPT-4o</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="waldo-badge">
              <Zap className="w-3 h-3" />
              Waldo-enabled
            </span>
            <span className="section-badge bg-slate-100 text-slate-600 border border-slate-200">
              AI Outcomes Toolkit
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8 space-y-8">

        {/* Hero */}
        <div className="glean-gradient rounded-2xl p-8 text-white">
          <div className="max-w-2xl">
            <h2 className="text-xl font-bold mb-2">AI Outcomes Discovery Session</h2>
            <p className="text-blue-100 text-sm leading-relaxed">
              A tool to run enterprise AI discovery workshops. Identify high-impact use cases, estimate ROI grounded in real Glean customer data, and design AI agents powered by Waldo's agentic reasoning.
            </p>
            <div className="flex flex-wrap gap-4 mt-4 text-xs text-blue-200">
              <span className="flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Grounded in DBS Bank, GCash & Confluent outcomes</span>
              <span className="flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Waldo-powered agent blueprints</span>
              <span className="flex items-center gap-1"><CheckCircle className="w-3 h-3" /> AUD ROI estimates</span>
            </div>
          </div>
        </div>

        {/* Step 0: Session Setup */}
        <Card className="glean-card">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center font-bold">0</div>
              <CardTitle className="text-base">Session Setup</CardTitle>
            </div>
            <CardDescription>Enter the customer and persona details before starting the discovery.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="customerName" className="text-xs font-medium">Customer Name</Label>
                <Input
                  id="customerName"
                  data-testid="input-customerName"
                  placeholder="e.g. ANZ Bank"
                  value={customerName}
                  onChange={e => setCustomerName(e.target.value)}
                  className="text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="jobTitle" className="text-xs font-medium">Persona / Job Title</Label>
                <Input
                  id="jobTitle"
                  data-testid="input-jobTitle"
                  placeholder="e.g. Procurement Manager"
                  value={jobTitle}
                  onChange={e => setJobTitle(e.target.value)}
                  className="text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="industry" className="text-xs font-medium">Industry</Label>
                <select
                  id="industry"
                  data-testid="select-industry"
                  value={industry}
                  onChange={e => setIndustry(e.target.value)}
                  className="w-full h-9 px-3 text-sm rounded-md border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select industry...</option>
                  {INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Step 1: Use Case Generator */}
        <Card className="glean-card">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2">
              <div className={`w-6 h-6 rounded-full text-xs flex items-center justify-center font-bold ${completedSteps.has(1) ? "bg-green-600 text-white" : "bg-blue-600 text-white"}`}>
                {completedSteps.has(1) ? <CheckCircle className="w-3.5 h-3.5" /> : "1"}
              </div>
              <CardTitle className="text-base flex items-center gap-2">
                <Search className="w-4 h-4 text-blue-600" />
                Use Case Discovery
              </CardTitle>
            </div>
            <CardDescription>Generate the top 5 high-impact Glean use cases for this persona, ranked by adoption ease and time-to-value.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              data-testid="button-generateUseCases"
              onClick={() => useCaseMutation.mutate()}
              disabled={!jobTitle || !industry || useCaseMutation.isPending}
              className="bg-blue-600 hover:bg-blue-700 text-white text-sm"
            >
              {useCaseMutation.isPending ? (
                <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Analysing persona...</>
              ) : (
                <><Search className="w-4 h-4 mr-2" />Generate Use Cases</>
              )}
            </Button>

            {useCases.length > 0 && (
              <div className="space-y-3 mt-2">
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">{useCases.length} opportunities identified</p>
                {useCases.map((uc, i) => (
                  <div
                    key={i}
                    data-testid={`card-usecase-${i}`}
                    className={`result-card cursor-pointer ${selectedUseCase?.title === uc.title ? "border-blue-400 bg-blue-50" : ""}`}
                    onClick={() => { setSelectedUseCase(uc); setUseCaseInput(uc.title); }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1.5">
                          <span className="text-xs font-bold text-blue-600">#{i + 1}</span>
                          <h3 className="text-sm font-semibold text-slate-900 truncate">{uc.title}</h3>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed mb-2">{uc.description}</p>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className={`section-badge border text-xs ${TIMECOLORS[uc.timeToValue] || "bg-slate-100 text-slate-600"}`}>
                            <Clock className="w-3 h-3" />{uc.timeToValue}
                          </span>
                          <span className={`section-badge border text-xs ${ADOPTIONCOLORS[uc.adoptionEase] || "bg-slate-100 text-slate-600"}`}>
                            <Target className="w-3 h-3" />{uc.adoptionEase} adoption
                          </span>
                          <span className="section-badge bg-slate-100 text-slate-600 border border-slate-200 text-xs">
                            <Clock className="w-3 h-3" />{uc.estimatedHoursSaved}h saved/person/wk
                          </span>
                        </div>
                        {uc.waldoRelevance && (
                          <div className="mt-2 p-2 bg-blue-50 rounded-md border border-blue-100">
                            <p className="text-xs text-blue-700 flex items-start gap-1.5">
                              <Zap className="w-3 h-3 mt-0.5 flex-shrink-0" />
                              <span><strong>Waldo:</strong> {uc.waldoRelevance}</span>
                            </p>
                          </div>
                        )}
                      </div>
                      {selectedUseCase?.title === uc.title && (
                        <CheckCircle className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Step 2: ROI Estimator */}
        <Card className="glean-card">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2">
              <div className={`w-6 h-6 rounded-full text-xs flex items-center justify-center font-bold ${completedSteps.has(2) ? "bg-green-600 text-white" : "bg-blue-600 text-white"}`}>
                {completedSteps.has(2) ? <CheckCircle className="w-3.5 h-3.5" /> : "2"}
              </div>
              <CardTitle className="text-base flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-blue-600" />
                ROI Estimator
              </CardTitle>
            </div>
            <CardDescription>Calculate the productivity value, grounded in real Glean customer benchmarks from DBS Bank and GCash.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Number of Employees</Label>
                <Input
                  data-testid="input-headcount"
                  type="number"
                  placeholder="e.g. 500"
                  value={headcount}
                  onChange={e => setHeadcount(e.target.value)}
                  className="text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Avg. Annual Salary (AUD)</Label>
                <Input
                  data-testid="input-avgSalary"
                  type="number"
                  placeholder="e.g. 95000"
                  value={avgSalary}
                  onChange={e => setAvgSalary(e.target.value)}
                  className="text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Hours/Week Searching for Info</Label>
                <Input
                  data-testid="input-hoursOnSearch"
                  type="number"
                  placeholder="e.g. 5"
                  value={hoursOnSearch}
                  onChange={e => setHoursOnSearch(e.target.value)}
                  className="text-sm"
                />
              </div>
            </div>

            <Button
              data-testid="button-calculateROI"
              onClick={() => roiMutation.mutate()}
              disabled={!headcount || !avgSalary || !hoursOnSearch || roiMutation.isPending}
              className="bg-blue-600 hover:bg-blue-700 text-white text-sm"
            >
              {roiMutation.isPending ? (
                <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Calculating...</>
              ) : (
                <><DollarSign className="w-4 h-4 mr-2" />Calculate ROI</>
              )}
            </Button>

            {roiData && (
              <div className="space-y-4 mt-2">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="bg-blue-600 text-white rounded-xl p-4">
                    <p className="text-blue-200 text-xs font-medium mb-1">Annual Value</p>
                    <p className="text-xl font-bold">AUD ${roiData.annualValueAUD?.toLocaleString()}</p>
                    <p className="text-blue-200 text-xs mt-1">productivity recovered</p>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-4">
                    <p className="text-slate-500 text-xs font-medium mb-1">Hours Saved / Year</p>
                    <p className="text-xl font-bold text-slate-900">{roiData.annualHoursSaved?.toLocaleString()}</p>
                    <p className="text-slate-400 text-xs mt-1">across the team</p>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-4">
                    <p className="text-slate-500 text-xs font-medium mb-1">Per Person / Week</p>
                    <p className="text-xl font-bold text-slate-900">{roiData.conservativeHrsPerPerson}h</p>
                    <p className="text-slate-400 text-xs mt-1">conservative estimate</p>
                  </div>
                </div>

                <div className="bg-slate-50 rounded-lg p-4 border border-slate-200 space-y-2">
                  <p className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                    <CheckCircle className="w-3.5 h-3.5 text-green-600" />
                    Grounded in real Glean customer outcomes
                  </p>
                  {roiData.benchmarks?.map((b, i) => (
                    <p key={i} className="text-xs text-slate-600 pl-5">• {b}</p>
                  ))}
                  <Separator className="my-1" />
                  <p className="text-xs font-semibold text-slate-500">Assumptions</p>
                  {roiData.assumptions?.map((a, i) => (
                    <p key={i} className="text-xs text-slate-500 pl-2">• {a}</p>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Step 3: Agent Blueprint */}
        <Card className="glean-card">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2">
              <div className={`w-6 h-6 rounded-full text-xs flex items-center justify-center font-bold ${completedSteps.has(3) ? "bg-green-600 text-white" : "bg-blue-600 text-white"}`}>
                {completedSteps.has(3) ? <CheckCircle className="w-3.5 h-3.5" /> : "3"}
              </div>
              <CardTitle className="text-base flex items-center gap-2">
                <Bot className="w-4 h-4 text-blue-600" />
                Waldo-Powered Agent Blueprint
              </CardTitle>
            </div>
            <CardDescription>Design a production-ready Glean agent spec. Select a use case above or type your own.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Use Case</Label>
                <Input
                  data-testid="input-useCase"
                  placeholder={selectedUseCase ? selectedUseCase.title : "e.g. HR policy query agent"}
                  value={useCaseInput}
                  onChange={e => setUseCaseInput(e.target.value)}
                  className="text-sm"
                />
                {selectedUseCase && (
                  <p className="text-xs text-blue-600">Selected from discovery: {selectedUseCase.title}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Department (optional)</Label>
                <Input
                  data-testid="input-department"
                  placeholder="e.g. HR, Finance, Engineering"
                  value={department}
                  onChange={e => setDepartment(e.target.value)}
                  className="text-sm"
                />
              </div>
            </div>

            <Button
              data-testid="button-generateBlueprint"
              onClick={() => blueprintMutation.mutate()}
              disabled={(!useCaseInput && !selectedUseCase) || blueprintMutation.isPending}
              className="bg-blue-600 hover:bg-blue-700 text-white text-sm"
            >
              {blueprintMutation.isPending ? (
                <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Designing agent...</>
              ) : (
                <><Bot className="w-4 h-4 mr-2" />Generate Agent Blueprint</>
              )}
            </Button>

            {blueprint && (
              <div className="space-y-4 mt-2">
                {/* Agent header */}
                <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Bot className="w-4 h-4" />
                        <h3 className="text-base font-bold">{blueprint.agentName}</h3>
                      </div>
                      <p className="text-blue-100 text-sm">{blueprint.purpose}</p>
                    </div>
                    <span className="text-xs bg-white/20 px-2 py-1 rounded-full whitespace-nowrap">
                      Deploy: {blueprint.estimatedDeploymentTime}
                    </span>
                  </div>
                  <div className="mt-3 pt-3 border-t border-white/20">
                    <p className="text-xs text-blue-200 font-medium mb-1">Trigger method</p>
                    <p className="text-sm text-white">{blueprint.triggerMethod}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Waldo role */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p className="text-xs font-semibold text-blue-700 flex items-center gap-1.5 mb-2">
                      <Zap className="w-3.5 h-3.5" />Waldo's Role in This Agent
                    </p>
                    <p className="text-sm text-blue-800 leading-relaxed">{blueprint.waldoRole}</p>
                  </div>

                  {/* Connected sources */}
                  <div className="bg-white border border-slate-200 rounded-lg p-4">
                    <p className="text-xs font-semibold text-slate-700 mb-2">Connected Data Sources</p>
                    <div className="space-y-1.5">
                      {blueprint.connectedSources?.map((s, i) => (
                        <div key={i} className="flex items-center gap-2 text-xs text-slate-700">
                          <div className="w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0" />
                          {s}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Example prompts */}
                  <div className="bg-white border border-slate-200 rounded-lg p-4">
                    <p className="text-xs font-semibold text-slate-700 mb-2">Example User Prompts</p>
                    <div className="space-y-2">
                      {blueprint.examplePrompts?.map((p, i) => (
                        <div key={i} className="bg-slate-50 rounded-md px-3 py-2 text-xs text-slate-700 italic border border-slate-100">
                          "{p}"
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Success metrics */}
                  <div className="bg-white border border-slate-200 rounded-lg p-4">
                    <p className="text-xs font-semibold text-slate-700 mb-2 flex items-center gap-1.5">
                      <TrendingUp className="w-3.5 h-3.5 text-green-600" />Success Metrics
                    </p>
                    <div className="space-y-1.5">
                      {blueprint.successMetrics?.map((m, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs text-slate-700">
                          <CheckCircle className="w-3 h-3 text-green-500 mt-0.5 flex-shrink-0" />
                          {m}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Implementation phases */}
                <div className="bg-white border border-slate-200 rounded-lg p-4">
                  <p className="text-xs font-semibold text-slate-700 mb-3">Implementation Roadmap</p>
                  <div className="flex flex-col md:flex-row gap-3">
                    {blueprint.implementationPhases?.map((phase, i) => (
                      <div key={i} className="flex-1 relative">
                        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center font-bold flex-shrink-0">{i + 1}</span>
                            <span className="text-xs font-semibold text-slate-800">{phase.phase}</span>
                          </div>
                          <p className="text-xs text-blue-600 font-medium mb-1">{phase.duration}</p>
                          <p className="text-xs text-slate-600">{phase.action}</p>
                        </div>
                        {i < (blueprint.implementationPhases?.length || 0) - 1 && (
                          <ArrowRight className="hidden md:block absolute -right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 z-10" />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Step 4: Discovery Summary & Export */}
        {(useCases.length > 0 || roiData || blueprint) && (
          <Card className="glean-card">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-2">
                <div className={`w-6 h-6 rounded-full text-xs flex items-center justify-center font-bold ${completedSteps.has(4) ? "bg-green-600 text-white" : "bg-blue-600 text-white"}`}>
                  {completedSteps.has(4) ? <CheckCircle className="w-3.5 h-3.5" /> : "4"}
                </div>
                <CardTitle className="text-base flex items-center gap-2">
                  <FileText className="w-4 h-4 text-blue-600" />
                  Discovery Session Summary
                </CardTitle>
              </div>
              <CardDescription>Generate an executive summary to send to the customer after the workshop.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button
                data-testid="button-generateSummary"
                onClick={() => summaryMutation.mutate()}
                disabled={summaryMutation.isPending}
                className="bg-blue-600 hover:bg-blue-700 text-white text-sm"
              >
                {summaryMutation.isPending ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Writing summary...</>
                ) : (
                  <><FileText className="w-4 h-4 mr-2" />Generate Executive Summary</>
                )}
              </Button>

              {summary && (
                <div className="space-y-4">
                  <div className="bg-white border border-slate-200 rounded-lg p-5">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{customerName || "Enterprise Customer"} — AI Discovery Session</p>
                        <p className="text-xs text-slate-500">{new Date().toLocaleDateString("en-AU", { day: "numeric", month: "long", year: "numeric" })}</p>
                      </div>
                      <span className="section-badge bg-green-50 text-green-700 border border-green-200">
                        <CheckCircle className="w-3 h-3" />Session Complete
                      </span>
                    </div>
                    <Separator className="mb-3" />
                    <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{summary}</div>
                  </div>

                  <Button
                    data-testid="button-export"
                    onClick={handleExportPDF}
                    variant="outline"
                    className="border-blue-300 text-blue-700 hover:bg-blue-50 text-sm"
                  >
                    <Download className="w-4 h-4 mr-2" />Export Discovery Summary
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Footer */}
        <div className="text-center py-4 border-t border-slate-200">
          <p className="text-xs text-slate-400">
            Built to demonstrate AI Outcomes methodology. Grounded in published Glean customer data: DBS Bank, GCash, Confluent, Booking.com.
            <span className="mx-2">·</span>
            <span className="waldo-badge inline-flex"><Zap className="w-3 h-3" />Waldo + GPT-4o</span>
          </p>
        </div>
      </main>
    </div>
  );
}
