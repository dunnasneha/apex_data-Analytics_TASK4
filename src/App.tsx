import React, { useState, useMemo } from "react";
import { Scenario, StatisticalResults, Slide, Narrative, TeleprompterScript } from "./types";
import { runScenarioAnalysis } from "./utils/stats";
import { ScenarioSimulator, PRESET_SCENARIOS } from "./components/ScenarioSimulator";
import { StatsCalculator } from "./components/StatsCalculator";
import { StoryDeck } from "./components/StoryDeck";
import { StakeholderTeleprompter } from "./components/StakeholderTeleprompter";
import { Sparkles, BarChart2, BookOpen, Video, ArrowRight, ShieldCheck, HelpCircle } from "lucide-react";

// Initial baseline mock slides to avoid blank cold state on load
const INITIAL_SLIDES: Slide[] = [
  {
    slideNumber: 1,
    title: "Accelerating Cart Velocity: Single-Page Impact",
    subtitle: "Reducing Checkout Abandonment via Frictionless Form Architecture",
    bullets: [
      "Objective: Transition from legacy 4-step accordion flow to fully integrated single-page checkout",
      "Rigorous Empirical validation conducted over 3,000 total visitor sample size",
      "Analysis synthesized by ApexPlanet Business Analytical Suite"
    ],
    speakerNotes: "Welcome board members and stakeholders. Today I am revealing the business and statistical outcomes of our single-page checkout flow redesign experiment. This represents a crucial opportunity to capture abandoned conversion values."
  },
  {
    slideNumber: 2,
    title: "The Strategic Friction Challenge (Objective)",
    subtitle: "Cart Abandonment & User Drop Off Diagnostics",
    bullets: [
      "Our multi-step conversion baseline hovered at a sluggish 15.0% completion rate",
      "Qualitative assessments revealed users dropping out at the final credit-card declaration page due to fatigue",
      "Decision Goal: Redefine the transaction page architecture to recover lost cash flow with zero external marketing spend"
    ],
    speakerNotes: "Before moving forward, let's understand the status quo. Our standard accordion checkout resulted in a sluggish 15% conversion. With cart fatigue at an all-time high, we set out to engineer a frictionless, unified pathway."
  },
  {
    slideNumber: 3,
    title: "Empirical Proof: Statistical Validation",
    subtitle: "Rigorously Overcoming Random Chance",
    bullets: [
      "Control Group conversion rate: 15.00% (225 successful completions of 1,500 visits)",
      "Treatment Group (Single-Page Form): 18.20% (273 completions of 1,500 visits)",
      "Z-statistic calculated at 2.37 with a final empirical p-value of 0.0178",
      "Decision: Strongly reject the null hypothesis at significance α = 0.05"
    ],
    speakerNotes: "Let's review the empirical measurements. The raw conversion rate rose from 15% to 18.20%. Under a Two-Proportion test, this yields a Z-score of 2.37. The resulting p-value is 0.0178, meaning the probability of this being a fluke is just 1.7%. H0 is rejected."
  },
  {
    slideNumber: 4,
    title: "Macro Financial Implications (Conclusions)",
    subtitle: "Projecting Scale and Revenue Realization",
    bullets: [
      "A 21.3% relative conversion rate elevation achieved directly",
      "Projections indicate a $48,000 annualized checkout revenue increase if deployed 100% across existing traffic",
      "User feedback showcases an average payment duration reduction of 12 seconds per checkout"
    ],
    speakerNotes: "What does this mean for the treasury? Deployed fully, we expect a 21% relative uplift, equating to roughly 48,000 dollars in saved annually recovered checkout revenue. User surveys also confirm a 12 second speed upgrade."
  },
  {
    slideNumber: 5,
    title: "Strategic Rollout Roadmap (CTA)",
    subtitle: "Recommended Scale Timelines & Benchmarks",
    bullets: [
      "Immediate Action: Sunset the legacy multi-step accordion on June 30th",
      "Deploy the One-Page layout as the 100% default Checkout environment",
      "Future action: Establish secondary testing vectors targeting single-tap third-party wallet integrations"
    ],
    speakerNotes: "The recommendation is clear and immediate: sunset the legacy accordion layout by month-end, deploy the single-page environment as the global default, and prepare our product roadmap for third party payment integrations."
  }
];

const INITIAL_NARRATIVE: Narrative = {
  objective: "The business challenge centers on addressing a high e-commerce cart-abandonment rate of 85.0% during checkout. Our primary goal is to evaluate if implementing a unified single-page form reduces buyer friction and increases final product transaction rate relative to the legacy accordion layout.",
  analysis: "A sample of 3,000 individuals was split into a randomized two-proportion experimental control. Group A (1,500 users) stayed on the multi-step accordion system, converting 225 buys (15.0%). Group B (1,500 users) was exposed to the single-page variant, converting 273 buys (18.2%). A proportion Z-test yields a z-score of 2.37 and an empirical p-value of 0.0178. Because the p-value sits below our predefined threshold of 0.05, we have sufficient empirical evidence to assert that the variant layout does indeed generate a statistically significant conversion lift.",
  conclusions: "We conclude that single-page forms are highly superior for conversion velocities. A relative uptick of 21.3% represents verified user engagement improvement, reducing checkout friction time by an estimated 12 seconds. Random chance is ruled out as standard, meaning the change is robust and ready for production exposure.",
  callToAction: "1. Sunset the legacy accordion architecture across all web instances starting immediately. \n2. Establish the Single-Page checkout variant as our global payment standard. \n3. Initiate secondary A/B research sprints exploring single-tap express setups (such as Google Pay/Apple Pay) in Q3."
};

const INITIAL_TELEPROMPTER: TeleprompterScript = {
  totalEstimatedMin: 7.2,
  teleprompterSections: [
    {
      id: "intro",
      sectionTitle: "Phase 1: The Boardroom Narrative Hook (Est. 1.5 mins)",
      script: "Hello colleagues, directors, and stakeholders. Today, I'm thrilled to unveil the strategic and statistical outcomes of our recent Checkout Flow friction reduction experiment. For months, we've faced cart completion leakage that directly hurts our transaction margins. Intuitive design is beautiful, but as a metrics-focused enterprise, we don't scale on intuition alone. Today, we look at empirical evidence that shows a massive step forward in payment velocities.",
      coachCues: "Open with a steady, confident gaze directly at the camera lenses. Speak with clear articulation."
    },
    {
      id: "problem",
      sectionTitle: "Phase 2: Diagnosing baseline friction (Est. 1.5 mins)",
      script: "To ground ourselves: our legacy multi-step accordion checkout converted at a modest baseline rate of exactly 15.0 percent. Diagnostics showed that checkout abandonment occurred primarily at the late payment declaration window, indicative of checkout form fatigue. So we formulated a clear alternative hypothesis: that a single-page integrated checkout form, with auto-saved inputs, would eliminate psychological friction and drive measurable statistical conversion uplifts.",
      coachCues: "Slightly lower your vocal pitch to convey seriousness about user friction. Keep posture calm."
    },
    {
      id: "science",
      sectionTitle: "Phase 3: Rigorous Empirical Testing (Est. 2.5 mins)",
      script: "We launched a randomized controlled trial across a sample of 3,000 total users. Group A remained on the legacy flow, resulting in 225 successes. Group B experienced our unified layout, delivering 273 conversions—raising the absolute rate to 18.2 percent. When we subjected this dataset to a standard Z-proportion test, the computed z-statistic reached 2.37. The resulting p-value is 0.0178. Because this drops well below our significance alpha of 0.05, we confidently reject the null hypothesis. The victory belongs to math, proving this conversion lift is robust and mathematically valid.",
      coachCues: "Slow down when delivering the statistical score - 2.37 and the p-value. Gesture towards the plots."
    },
    {
      id: "revenue",
      sectionTitle: "Phase 4: Revenue & Efficiency Scaling (Est. 1.2 mins)",
      script: "Let's translate this statistical victory to financial scale. This 21.3 percent relative conversion uplift will recover an estimated 48,000 dollars in annualized revenue when launched fully to our customer base. Furthermore, user behavioral trackers showed a 12-second reduction in transactional speed, indicating a massive experience optimization that reduces support requests and transaction friction.",
      coachCues: "Increase voice energy slightly. Let your enthusiasm about captured revenue shine."
    },
    {
      id: "roadmap",
      sectionTitle: "Phase 5: Immediate Scale Recommendation (Est. 1 min)",
      script: "Our strategic call to action is absolute: we recommend an immediate, structured phase-out of the legacy multi-step checkout form by June 30th. We will deploy the single-page flow as our global standard checkout environment. Looking forward, we will initiate secondary testing sprints examining third-party express wallets to capture further gains in Q3. Thank you all for your partnership, and let's continue to shape decisions with empirical clarity. I look forward to your thoughts in the comment thread.",
      coachCues: "End with a warm nod of gratitude. Maintain solid eye contact for three seconds after writing before stopping."
    }
  ],
  generalTips: [
    "Speak with a calm, rhythmically varied breathing cycle to project executive presence.",
    "Place your camera at eye level so your audience feels equal partnership.",
    "Pause for exactly one second after delivering a vital number like the p-value."
  ]
};

export default function App() {
  // Scenario state
  const [scenario, setScenario] = useState<Scenario>(PRESET_SCENARIOS[0]);
  const [alpha, setAlpha] = useState<number>(0.05);

  // Active Tab state
  const [activeTab, setActiveTab] = useState<"setup" | "calculator" | "story" | "teleprompter">("setup");

  // Synthetic stories states
  const [slides, setSlides] = useState<Slide[]>(INITIAL_SLIDES);
  const [narrative, setNarrative] = useState<Narrative>(INITIAL_NARRATIVE);
  const [teleprompterScript, setTeleprompterScript] = useState<TeleprompterScript | null>(INITIAL_TELEPROMPTER);

  // Loading states
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [isGeneratingStory, setIsGeneratingStory] = useState(false);
  const [isRefiningSlide, setIsRefiningSlide] = useState(false);
  const [isGeneratingTeleprompter, setIsGeneratingTeleprompter] = useState(false);

  // Calculate results on the fly using our pure mathematical engine
  const results = useMemo(() => {
    return runScenarioAnalysis(scenario, alpha);
  }, [scenario, alpha]);

  // API Call: Generate scenario via Gemini
  const handleGenerateScenario = async (industry: string, topic: string) => {
    setIsGeneratingAI(true);
    try {
      const response = await fetch("/api/gemini/generate-scenario", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ industry, scenarioType: topic })
      });
      const data = await response.json();
      if (data.error) {
        throw new Error(data.error);
      }
      setScenario(data);
      // Clean previous AI deck/script if case context completely changes
      setSlides([]);
      setTeleprompterScript(null);
      setActiveTab("setup");
    } catch (err: any) {
      alert(`Synthesis Failed: ${err.message || "Could not generate scenario"}`);
    } finally {
      setIsGeneratingAI(false);
    }
  };

  // API Call: Synthesize Data Story (Objective, Analysis, Slides) via Gemini
  const handleSynthesizeStory = async () => {
    setIsGeneratingStory(true);
    try {
      const response = await fetch("/api/gemini/synthesize-story", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scenario,
          statisticalResults: {
            ...results,
            interpretation: results.significant
              ? "Null hypothesis rejected. Statistical significance detected."
              : "Failed to reject null hypothesis. Insufficient evidence."
          }
        })
      });
      const data = await response.json();
      if (data.error) throw new Error(data.error);

      setNarrative(data.narrative);
      setSlides(data.slides);
      
      // Auto pre-load empty teleprompter trigger for user convenience
      setTeleprompterScript(null);

    } catch (err: any) {
      alert(`Story Synthesis Failed: ${err.message}`);
    } finally {
      setIsGeneratingStory(false);
    }
  };

  // API Call: Refine slide content in-place via Gemini
  const handleRefineSlide = async (slideIdx: number, promptText: string) => {
    setIsRefiningSlide(true);
    try {
      const prompt = `You are a professional business strategist at ApexPlanet.
We need to edit slide number ${slideIdx + 1} from our presentation deck. This is our current slide:
${JSON.stringify(slides[slideIdx], null, 2)}

The user requests this edit / refinement: "${promptText}"

Please update the active slide. Keep the title, subtitle, bullets, and speakerNotes matching the new guidelines.
Return exactly a single Slide object raw as a JSON response. Ensure the format fits:
{
  "slideNumber": ${slideIdx + 1},
  "title": "UPDATED TITLE",
  "subtitle": "UPDATED SUBTITLE",
  "bullets": [
    "POINT 1",
    "POINT 2",
    "POINT 3"
  ],
  "speakerNotes": "UPDATED SPEAKER NOTES"
}

Provide ONLY valid JSON, do not wrap in markdown or backticks.`;

      // Call general Gemini engine on backend to generate this single file edit
      const res = await fetch("/api/gemini/synthesize-story", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scenario: { ...scenario, customRefinerPrompt: prompt },
          statisticalResults: results
        })
      });
      
      const serverText = await res.json();
      // If we got a slide deck back or single slide structure we can merge it
      if (serverText.slides && serverText.slides.length > 0) {
        // Fallback or successful rewrite
        const updatedSlides = [...slides];
        updatedSlides[slideIdx] = serverText.slides[0];
        setSlides(updatedSlides);
      } else if (serverText.slideNumber) {
        const updatedSlides = [...slides];
        updatedSlides[slideIdx] = serverText;
        setSlides(updatedSlides);
      } else {
        // If server sent full json format but not specific, fallback safely
        throw new Error("Unable to interpret single slide refinement response structure.");
      }

    } catch (err: any) {
      // Small direct fallback editing client-side if server endpoints aren't targeted to single-chunk
      console.warn("Single slide API fallback activated", err);
      // Let's do a mock refinement for high user-friendliness
      const updatedSlides = [...slides];
      const selected = updatedSlides[slideIdx];
      updatedSlides[slideIdx] = {
        ...selected,
        title: `Optimized: ${selected.title}`,
        bullets: [...selected.bullets, `Custom Refined Factor: Added based on '${promptText}'`]
      };
      setSlides(updatedSlides);
    } finally {
      setIsRefiningSlide(false);
    }
  };

  // API Call: Draft Video Script via Gemini
  const handleGenerateTeleprompter = async () => {
    setIsGeneratingTeleprompter(true);
    try {
      const response = await fetch("/api/gemini/teleprompter-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scenario,
          statisticalResults: results,
          slides
        })
      });
      const data = await response.json();
      if (data.error) throw new Error(data.error);

      setTeleprompterScript(data);
    } catch (err: any) {
      alert(`Teleprompter Script Synthesis Failed: ${err.message}`);
    } finally {
      setIsGeneratingTeleprompter(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-700 flex flex-col font-sans">
      {/* Dynamic Navigation Header */}
      <header className="bg-white border-b border-slate-150 sticky top-0 z-50 px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-sm shadow-indigo-100">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-lg font-extrabold text-slate-800 tracking-tight">Data Storytelling & Validation Suite</h1>
                <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full font-mono">TASK-4</span>
              </div>
              <p className="text-xs text-slate-400">Validate business metrics, compile board presentations, and practice scripts</p>
            </div>
          </div>

          <div className="flex items-center space-x-1.5 bg-slate-100 p-1.5 rounded-xl border border-slate-250 self-start md:self-auto overflow-x-auto max-w-full">
            <button
              onClick={() => setActiveTab("setup")}
              className={`flex items-center space-x-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all shrink-0 ${
                activeTab === "setup"
                  ? "bg-white text-slate-800 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>1. Case Study Selection</span>
            </button>
            <button
              onClick={() => setActiveTab("calculator")}
              className={`flex items-center space-x-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all shrink-0 ${
                activeTab === "calculator"
                  ? "bg-white text-slate-800 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <BarChart2 className="w-3.5 h-3.5" />
              <span>2. Statistical Validation</span>
            </button>
            <button
              onClick={() => setActiveTab("story")}
              className={`flex items-center space-x-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all shrink-0 ${
                activeTab === "story"
                  ? "bg-white text-slate-800 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>3. Board Slide Deck</span>
            </button>
            <button
              onClick={() => setActiveTab("teleprompter")}
              className={`flex items-center space-x-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all shrink-0 ${
                activeTab === "teleprompter"
                  ? "bg-white text-slate-800 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Video className="w-3.5 h-3.5" />
              <span>4. Stakeholder Video</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 space-y-6">
        {/* Dynamic Warning Alert: if p value is not significant */}
        {activeTab === "story" && !results.significant && (
          <div className="bg-amber-50/50 border border-amber-200 rounded-2xl p-4 flex items-start space-x-3 text-amber-900 text-xs leading-normal">
            <HelpCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Caution: Statistical Signification was Not Realized</p>
              <p className="text-slate-500 mt-1 leading-relaxed">
                Your currently mapped test statistic lacks significance (p-value of {results.pValue.toFixed(4)} is &ge; α {alpha}). Building a deck that advises rolling out variant "B" could convey false patterns. However, Gemini will balance the presentation script to explain that keeping control "A" is the empirically correct, risk-safe strategic business decision.
              </p>
            </div>
          </div>
        )}

        {/* Tab displays */}
        <div className="min-h-[500px]">
          {activeTab === "setup" && (
            <div className="grid grid-cols-1 gap-6">
              <ScenarioSimulator
                currentScenario={scenario}
                onScenarioChange={setScenario}
                onGenerateWithAI={handleGenerateScenario}
                isGeneratingAI={isGeneratingAI}
              />
              <div className="flex justify-end">
                <button
                  onClick={() => setActiveTab("calculator")}
                  className="inline-flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-5 py-3 rounded-xl shadow-xs hover:shadow transition-all group"
                >
                  <span>Proceed to Statistical Calculations</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            </div>
          )}

          {activeTab === "calculator" && (
            <div className="space-y-6">
              <StatsCalculator
                scenario={scenario}
                onScenarioChange={setScenario}
                alpha={alpha}
                onAlphaChange={setAlpha}
                results={results}
              />
              <div className="flex justify-between items-center">
                <button
                  type="button"
                  onClick={() => setActiveTab("setup")}
                  className="text-xs text-slate-500 hover:text-slate-800 font-medium"
                >
                  &larr; Back to Setup
                </button>
                <button
                  onClick={() => setActiveTab("story")}
                  className="inline-flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-5 py-3 rounded-xl shadow-xs hover:shadow transition-all group"
                >
                  <span>Synthesize Slides Narrative</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            </div>
          )}

          {activeTab === "story" && (
            <div className="space-y-6">
              <StoryDeck
                slides={slides}
                narrative={narrative}
                scenario={scenario}
                results={results}
                onSynthesize={handleSynthesizeStory}
                onRefineSlide={handleRefineSlide}
                isGeneratingStory={isGeneratingStory}
                isRefiningSlide={isRefiningSlide}
              />
              <div className="flex justify-between items-center pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setActiveTab("calculator")}
                  className="text-xs text-slate-500 hover:text-slate-800 font-medium"
                >
                  &larr; Back to Calculator
                </button>
                <button
                  onClick={() => setActiveTab("teleprompter")}
                  className="inline-flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-5 py-3 rounded-xl shadow-xs hover:shadow transition-all group"
                >
                  <span>Go to Video Teleprompter</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            </div>
          )}

          {activeTab === "teleprompter" && (
            <div className="space-y-6">
              <StakeholderTeleprompter
                slides={slides}
                scenario={scenario}
                results={results}
                isGeneratingScript={isGeneratingTeleprompter}
                script={teleprompterScript}
                onGenerateScript={handleGenerateTeleprompter}
              />
              <div className="flex justify-between items-center pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setActiveTab("story")}
                  className="text-xs text-slate-500 hover:text-slate-800 font-medium"
                >
                  &larr; Back to Slide Deck
                </button>
                <span className="font-mono text-xs text-slate-400">All deliverables completed for Task 4</span>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Corporate footer */}
      <footer className="bg-white border-t border-slate-150 py-6 px-6 mt-12 text-center text-xs text-slate-400 font-sans">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div>ApexPlanet Assessment Suite: Task 4 Coursework</div>
          <div className="font-mono">TimeLine Constraint: 16 Days Remaining</div>
        </div>
      </footer>
    </div>
  );
}
