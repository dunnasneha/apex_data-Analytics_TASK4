import React, { useState } from "react";
import { Slide, Narrative, Scenario, StatisticalResults } from "../types";
import { Sparkles, ArrowLeft, ArrowRight, Video, FileText, Clipboard, Edit, Check, HelpCircle } from "lucide-react";
import Markdown from "react-markdown";

interface StoryDeckProps {
  slides: Slide[];
  narrative: Narrative;
  scenario: Scenario;
  results: StatisticalResults;
  onSynthesize: () => Promise<void>;
  onRefineSlide: (slideIdx: number, promptText: string) => Promise<void>;
  isGeneratingStory: boolean;
  isRefiningSlide: boolean;
}

export function StoryDeck({
  slides,
  narrative,
  scenario,
  results,
  onSynthesize,
  onRefineSlide,
  isGeneratingStory,
  isRefiningSlide
}: StoryDeckProps) {
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [refinePrompt, setRefinePrompt] = useState("");
  const [isCopiedNotes, setIsCopiedNotes] = useState(false);
  const [activeTab, setActiveTab] = useState<"deck" | "report">("deck");

  const currentSlide = slides[activeSlideIdx];

  const handleCopyNotes = () => {
    if (currentSlide?.speakerNotes) {
      navigator.clipboard.writeText(currentSlide.speakerNotes);
      setIsCopiedNotes(true);
      setTimeout(() => setIsCopiedNotes(false), 2000);
    }
  };

  const handleRefine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refinePrompt.trim()) return;
    await onRefineSlide(activeSlideIdx, refinePrompt);
    setRefinePrompt("");
  };

  // Convert the synthesized narrative and slides to a perfect Markdown Report
  const handleExportMarkdown = () => {
    let report = `# APEXPLANET ANALYTICAL REPORT: DATA STORYTELLING & STATISTICAL VALIDATION\n`;
    report += `**Project Case Study:** ${scenario.title}\n`;
    report += `**Metric Evaluated:** ${scenario.metricName} (${scenario.metricUnit})\n`;
    report += `**Statistical Result:** Test Statistic = ${results.testStatistic.toFixed(4)} (${results.testStatisticLabel}), p-value = ${results.pValue.toFixed(6)}\n\n`;
    
    report += `## EXECUTIVE NARRATIVE STUDY\n\n`;
    report += `### 1. MISSION OBJECTIVE\n${narrative.objective}\n\n`;
    report += `### 2. RIGOROUS STATISTICAL ANALYSIS\n${narrative.analysis}\n\n`;
    report += `### 3. DECLARED CONCLUSION\n${narrative.conclusions}\n\n`;
    report += `### 4. STRATEGIC CALL TO ACTION (CTA)\n${narrative.callToAction}\n\n`;
    
    report += `\n---\n## PRESENTATION DECK SLIDES\n\n`;
    slides.forEach(s => {
      report += `### SLIDE ${s.slideNumber}: ${s.title}\n`;
      report += `*${s.subtitle}*\n\n`;
      s.bullets.forEach(b => {
        report += `- ${b}\n`;
      });
      report += `\n**Speaker Notes:**\n> ${s.speakerNotes}\n\n---\n`;
    });

    const blob = new Blob([report], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${scenario.title.replace(/\s+/g, "_")}_Data_Story.md`;
    a.click();
  };

  if (slides.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-12 text-center max-w-2xl mx-auto space-y-6">
        <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto shadow-xs">
          <Sparkles className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h3 className="text-xl font-bold text-slate-800">Synthesize All Research into a Compelling Data Story</h3>
          <p className="text-sm text-slate-500 leading-relaxed">
            Ready to validate? Click the button below to allow Gemini to run an AI synthesis of your hypotheses background and statistical metrics. It will compile a comprehensive, boardroom-ready executive report and beautifully formatted presentation deck.
          </p>
        </div>
        
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-left space-y-2 max-w-md mx-auto">
          <div className="text-xs font-semibold text-slate-700 uppercase tracking-wider">What Will Be Generated:</div>
          <ul className="text-xs text-slate-500 space-y-1.5 list-disc pl-4 font-sans">
            <li>An executive text narrative spanning Objective, Analysis, and Recommendations.</li>
            <li>5 fully-detailed presentation slides tailored directly to the study.</li>
            <li>Ready-to-speak coach speaker notes with exact vocal cues for the camera.</li>
          </ul>
        </div>

        <button
          type="button"
          disabled={isGeneratingStory}
          onClick={onSynthesize}
          className="inline-flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm rounded-xl px-6 py-3 shadow-sm hover:shadow transition-all disabled:bg-indigo-400"
        >
          {isGeneratingStory ? (
            <>
              <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span>Constructing Data Presentation Deck...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Generate Beautiful Corporate Storytelling Deck</span>
            </>
          )}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Tab Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-2">
        <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-xl w-fit">
          <button
            onClick={() => setActiveTab("deck")}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
              activeTab === "deck"
                ? "bg-white text-slate-800 shadow-xs"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            PowerPoint/Google Slides Deck (Step 2)
          </button>
          <button
            onClick={() => setActiveTab("report")}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
              activeTab === "report"
                ? "bg-white text-slate-800 shadow-xs"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Executive Written Briefing (Step 1)
          </button>
        </div>

        <div className="flex items-center space-x-3">
          <button
            type="button"
            onClick={handleExportMarkdown}
            className="flex items-center space-x-1.5 text-slate-600 hover:text-slate-800 font-medium text-xs border border-slate-200 bg-white py-2 px-3 rounded-xl hover:bg-slate-50 transition-all font-mono"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Export Markdown Study (.md)</span>
          </button>
          <button
            type="button"
            disabled={isGeneratingStory}
            onClick={onSynthesize}
            className="flex items-center space-x-1.5 text-indigo-600 hover:text-indigo-800 font-medium text-xs border border-indigo-100 bg-indigo-50/50 py-2 px-3 rounded-xl hover:bg-indigo-50 transition-all font-mono"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Re-Generate Deck</span>
          </button>
        </div>
      </div>

      {activeTab === "deck" ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Active slide layout */}
          <div className="lg:col-span-2 space-y-4">
            <div className="aspect-video w-full bg-slate-900 rounded-3xl p-8 shadow-md border border-slate-800 flex flex-col justify-between relative overflow-hidden text-white group">
              {/* Backglow decor */}
              <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-indigo-550/10 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none group-hover:bg-indigo-550/15 transition-all duration-700" />
              
              <div className="flex items-center justify-between text-indigo-300 relative z-10">
                <span className="text-xs font-bold tracking-widest uppercase font-mono">APEXPLANET EMPIRICAL PROOF</span>
                <span className="text-xs font-medium bg-slate-800 border border-slate-700 px-3 py-1 rounded-full">
                  Slide {currentSlide.slideNumber} of {slides.length}
                </span>
              </div>

              <div className="relative z-10 space-y-4 max-w-2xl">
                <div>
                  <h2 className="text-xl md:text-3xl font-extrabold tracking-tight text-white leading-tight">
                    {currentSlide.title}
                  </h2>
                  <p className="text-sm text-indigo-200 italic mt-1 font-sans">
                    {currentSlide.subtitle}
                  </p>
                </div>

                <ul className="space-y-3 pt-2">
                  {currentSlide.bullets.map((b, bIdx) => (
                    <li key={bIdx} className="flex items-start space-x-3 text-sm md:text-base text-slate-200 leading-snug">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-2 shrink-0" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex items-center justify-between border-t border-slate-850 pt-4 text-xs text-slate-400 relative z-10 font-mono">
                <span>Case study: {scenario.title}</span>
                <span>Confid. Threshold: p &lt; {results.alpha}</span>
              </div>
            </div>

            {/* Presentation Navigation */}
            <div className="flex items-center justify-between bg-slate-50 p-3 rounded-2xl border border-slate-100">
              <button
                type="button"
                disabled={activeSlideIdx === 0}
                onClick={() => setActiveSlideIdx(p => p - 1)}
                className="p-2 bg-white rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 transition-all"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>

              <div className="flex items-center space-x-1.5">
                {slides.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveSlideIdx(idx)}
                    className={`w-2.5 h-2.5 rounded-full transition-all ${
                      idx === activeSlideIdx ? "bg-indigo-600 w-6" : "bg-slate-300 hover:bg-slate-450"
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                disabled={activeSlideIdx === slides.length - 1}
                onClick={() => setActiveSlideIdx(p => p + 1)}
                className="p-2 bg-white rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 transition-all"
              >
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Notes and Refiner sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Speaker Notes */}
            <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-50">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Stakeholder Presentation Speaker Notes</span>
                <button
                  type="button"
                  onClick={handleCopyNotes}
                  className="flex items-center space-x-1 text-slate-400 hover:text-slate-600 text-xs transition-all font-mono"
                >
                  {isCopiedNotes ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span className="text-emerald-500">Copied</span>
                    </>
                  ) : (
                    <>
                      <Clipboard className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <p className="text-xs text-slate-600 italic bg-amber-50/20 p-4 rounded-xl border border-amber-50/40 relative leading-relaxed">
                "{currentSlide.speakerNotes}"
              </p>
            </div>

            {/* AI Refiner Widget */}
            <div className="bg-slate-50 rounded-2xl border border-slate-100 p-5 space-y-3">
              <div className="flex items-center space-x-2 text-slate-700 font-bold text-xs uppercase tracking-wider">
                <Edit className="w-3.5 h-3.5 text-indigo-500" />
                <span>Refine Active Slide via Gemini</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-normal">
                Want to fine-tune this specific slide? Enter your prompt (e.g., "Summarize points further" or "Emphasize market scale opportunity") and let the model update just this slide.
              </p>

              <form onSubmit={handleRefine} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Ask Gemini to refine..."
                  value={refinePrompt}
                  onChange={(e) => setRefinePrompt(e.target.value)}
                  disabled={isRefiningSlide}
                  className="flex-1 text-xs bg-white border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:bg-slate-100"
                />
                <button
                  type="submit"
                  disabled={isRefiningSlide || !refinePrompt.trim()}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white p-2 rounded-lg text-xs font-medium shadow-xs hover:shadow transition-all disabled:bg-indigo-400 shrink-0"
                >
                  {isRefiningSlide ? "Refining..." : "Send"}
                </button>
              </form>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-8 max-w-4xl mx-auto space-y-8">
          <div className="text-center pb-4 border-b border-slate-50 max-w-xl mx-auto">
            <h2 className="text-xl font-bold text-slate-800">Analytical Story Synthesis Report</h2>
            <p className="text-xs text-slate-400 mt-1 leading-normal">
              An exhaustive written breakdown prepared automatically to justify research conclusions in official company briefs.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm">
            <div className="space-y-3 p-5 rounded-2xl border border-slate-50 bg-slate-50/10">
              <div className="text-xs font-bold text-indigo-700 uppercase tracking-widest">1. Experimental Opportunity & Objective</div>
              <p className="text-slate-600 leading-relaxed text-xs leading-normal whitespace-pre-line">
                {narrative.objective}
              </p>
            </div>

            <div className="space-y-3 p-5 rounded-2xl border border-slate-50 bg-slate-50/10">
              <div className="text-xs font-bold text-indigo-700 uppercase tracking-widest">2. In-Depth Statistical Validation</div>
              <p className="text-slate-600 leading-relaxed text-xs leading-normal whitespace-pre-line">
                {narrative.analysis}
              </p>
            </div>

            <div className="space-y-3 p-5 rounded-2xl border border-slate-50 bg-slate-50/10">
              <div className="text-xs font-bold text-indigo-700 uppercase tracking-widest">3. Strategic Business Takeaways</div>
              <p className="text-slate-600 leading-relaxed text-xs leading-normal whitespace-pre-line">
                {narrative.conclusions}
              </p>
            </div>

            <div className="space-y-3 p-5 rounded-2xl border border-slate-50 bg-slate-50/10">
              <div className="text-xs font-bold text-indigo-700 uppercase tracking-widest">4. Tactical Action Plan (CTA)</div>
              <p className="text-slate-600 leading-relaxed text-xs leading-normal whitespace-pre-line">
                {narrative.callToAction}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
