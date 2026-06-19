import React, { useState } from "react";
import { Scenario } from "../types";
import { Zap, Shuffle, RotateCcw, Sparkles, Building, BarChart2, BookOpen } from "lucide-react";

interface ScenarioSimulatorProps {
  currentScenario: Scenario;
  onScenarioChange: (scenario: Scenario) => void;
  onGenerateWithAI: (industry: string, topic: string) => Promise<void>;
  isGeneratingAI: boolean;
}

export const PRESET_SCENARIOS: Scenario[] = [
  {
    title: "Checkout Form Friction Reduction",
    background: "An e-commerce business noticed high cart abandonment during checkout. Group B received a new, single-page streamlined checkout flow with optional auto-saved fields, while Group A remained on the legacy multi-step layout.",
    groupAName: "Control Group (Legacy Flow)",
    groupBName: "Variant Group (Single-Page Form)",
    metricName: "Checkout Completion",
    metricUnit: "% Conversion",
    testType: "proportion",
    hypothesis: {
      null: "The new single-page form layout has no effect on checkout completion rates (pA = pB).",
      alternative: "The new single-page form layout leads to a statistically significant increase in checkout completion rates (pB > pA)."
    },
    sampleGroupA: {
      size: 1500,
      successes: 225 // 15.0%
    },
    sampleGroupB: {
      size: 1500,
      successes: 273 // 18.2%
    },
    businessGoal: "Boost transaction volume by 15% and minimize customer cart friction."
  },
  {
    title: "AI Recommendation Engine Basket Order Value",
    background: "A retail brand deployed an immersive deep-learning recommender on the cart drawer. Group A received standard trending products, whereas Group B received personalized suggestions based on real-time item embeddings.",
    groupAName: "Control Group (Standard Trends)",
    groupBName: "Variant Group (AI Embeddings)",
    metricName: "Average Cart Value",
    metricUnit: "USD ($)",
    testType: "mean",
    hypothesis: {
      null: "The embedding-based recommendation engine has no effect on average cart order value (μA = μB).",
      alternative: "The embedding-based recommendation engine increases average order values significantly (μB > μA)."
    },
    sampleGroupA: {
      size: 120,
      values: [42.1, 35.5, 51.0, 48.2, 39.9, 44.5, 30.2, 55.4, 47.1, 41.0, 38.6, 45.4, 49.9, 40.2, 33.1, 52.3, 46.8, 37.5, 41.2, 43.8, 39.2, 50.1, 42.6, 36.9, 48.7, 44.1, 39.5, 40.8, 43.3, 37.9]
    },
    sampleGroupB: {
      size: 120,
      values: [49.5, 45.2, 58.1, 52.4, 47.9, 41.5, 48.0, 61.2, 54.3, 46.8, 50.2, 53.6, 52.8, 48.1, 43.9, 56.4, 51.1, 47.8, 55.2, 49.0, 48.5, 59.2, 53.1, 46.2, 52.9, 51.0, 47.5, 49.3, 54.8, 50.1]
    },
    businessGoal: "Elevate cart margins by $5 per user session without increasing churn."
  },
  {
    title: "Premium SaaS Landing Page Value Proposition",
    background: "A project management tool wants to scale sub-tier subscriptions. Group B was exposed to a new interactive pricing page showing dynamic value calculators, while Group A showed a static grid displaying columns.",
    groupAName: "Control (Static Matrix Layout)",
    groupBName: "Variant (Dynamic Calcs)",
    metricName: "Growth Tier Subscription Rate",
    metricUnit: "% Signups",
    testType: "proportion",
    hypothesis: {
      null: "Pricing layouts have no impact on Premium growth-tier conversions.",
      alternative: "Dynamic value calculators lead to a significant uplift in conversion."
    },
    sampleGroupA: {
      size: 3200,
      successes: 112 // 3.5%
    },
    sampleGroupB: {
      size: 3200,
      successes: 154 // 4.8%
    },
    businessGoal: "Increase SaaS annual recurring revenue (ARR) with minimal friction."
  }
];

export function ScenarioSimulator({
  currentScenario,
  onScenarioChange,
  onGenerateWithAI,
  isGeneratingAI
}: ScenarioSimulatorProps) {
  const [industry, setIndustry] = useState("E-Commerce & Digital Products");
  const [scenarioType, setScenarioType] = useState("Conversion Optimization & Friction");

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden h-full flex flex-col">
      <div className="p-6 border-b border-slate-100 bg-slate-50/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-800">Business Case Study Setup</h3>
              <p className="text-xs text-slate-500">Pick a baseline template or generate a custom training case study with AI</p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 flex-1 space-y-6 overflow-y-auto">
        {/* Presets */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Pre-designed Core Templates</label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {PRESET_SCENARIOS.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => onScenarioChange(p)}
                className={`text-left p-4 rounded-xl border transition-all ${
                  currentScenario.title === p.title
                    ? "border-indigo-600 bg-indigo-50/30 ring-1 ring-indigo-100"
                    : "border-slate-100 bg-white hover:border-slate-200 hover:bg-slate-50/50"
                }`}
              >
                <div className="font-medium text-slate-800 text-sm mb-1 line-clamp-1">{p.title}</div>
                <div className="text-xs text-slate-400 font-mono mb-2">
                  Test Type: {p.testType === "proportion" ? "Proportion comparison (Z/Chi2)" : "Means Comparison (T-Test)"}
                </div>
                <p className="text-xs text-slate-500 line-clamp-2">{p.background}</p>
              </button>
            ))}
          </div>
        </div>

        {/* AI Generator Panel */}
        <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 space-y-4">
          <div className="flex items-center space-x-2 text-slate-700 font-medium text-sm">
            <Sparkles className="w-4 h-4 text-indigo-500" />
            <span>Generate Immersive Scenario with AI</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-500 font-medium mb-1">Company Industry</label>
              <select
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="w-full text-sm bg-white border border-slate-200 rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="E-Commerce & Digital Products">E-Commerce & Digital Products</option>
                <option value="SaaS & Cloud Platforms">SaaS & Cloud Platforms</option>
                <option value="Healthcare & Wellness Tech">Healthcare & Wellness Tech</option>
                <option value="FinTech & Banking Apps">FinTech & Banking Apps</option>
                <option value="Mobile Gaming & Media Content">Mobile Gaming & Media Content</option>
                <option value="Education Technology (EdTech)">Education Technology (EdTech)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-500 font-medium mb-1">Testing Objective</label>
              <select
                value={scenarioType}
                onChange={(e) => setScenarioType(e.target.value)}
                className="w-full text-sm bg-white border border-slate-200 rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="Conversion Optimization & Friction">Conversion Optimization & Friction</option>
                <option value="Subscription Tier Funnel Progression">Subscription Tier Funnel Progression</option>
                <option value="User Session Timing & Continuous Attention">User Session Timing & Continuous Attention</option>
                <option value="Notification Interaction & Retention Rates">Notification Interaction & Retention Rates</option>
                <option value="Onboarding Flow Dropout Prevention">Onboarding Flow Dropout Prevention</option>
              </select>
            </div>
          </div>

          <button
            type="button"
            disabled={isGeneratingAI}
            onClick={() => onGenerateWithAI(industry, scenarioType)}
            className="w-full flex items-center justify-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs rounded-xl py-3 px-4 shadow-sm hover:shadow transition-all disabled:bg-indigo-400"
          >
            {isGeneratingAI ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>Synthesizing Immersive Corporate Case Study...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Simulate Custom Scenario via Gemini</span>
              </>
            )}
          </button>
        </div>

        {/* Selected Display details */}
        <div className="border border-slate-100 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 tracking-wide uppercase">Active Context</span>
            <span className="px-2.5 py-0.5 bg-slate-100 rounded-full text-xs font-medium text-slate-600 capitalize">
              {currentScenario.testType === "proportion" ? "Proportions (Click/Conversion)" : "Means (Value/Duration)"} Test
            </span>
          </div>

          <div>
            <h4 className="text-base font-bold text-slate-800">{currentScenario.title}</h4>
            <p className="text-sm text-slate-500 mt-2 leading-relaxed">{currentScenario.background}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-50">
            <div>
              <div className="text-xs text-slate-400">Control Target (Group A)</div>
              <div className="text-sm font-semibold text-slate-700 mt-0.5">{currentScenario.groupAName}</div>
            </div>
            <div>
              <div className="text-xs text-slate-400">Variant Target (Group B)</div>
              <div className="text-sm font-semibold text-slate-700 mt-0.5">{currentScenario.groupBName}</div>
            </div>
          </div>

          <div className="bg-indigo-50/10 rounded-xl p-4 border border-indigo-50/20 space-y-2">
            <div className="text-xs font-semibold text-indigo-700 uppercase tracking-wider flex items-center space-x-1">
              <Zap className="w-3.5 h-3.5" />
              <span>Formulated Hypotheses</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              <strong>Null ($H_0$):</strong> {currentScenario.hypothesis.null}
            </p>
            <p className="text-xs text-slate-600 leading-relaxed">
              <strong>Alternative ($H_a$):</strong> {currentScenario.hypothesis.alternative}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
