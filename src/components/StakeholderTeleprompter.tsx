import React, { useState, useEffect, useRef } from "react";
import { TeleprompterScript, Slide, Scenario, StatisticalResults } from "../types";
import { Play, Pause, RotateCcw, Video, Compass, Scale, ChevronRight, Check } from "lucide-react";

interface StakeholderTeleprompterProps {
  slides: Slide[];
  scenario: Scenario;
  results: StatisticalResults;
  isGeneratingScript: boolean;
  script: TeleprompterScript | null;
  onGenerateScript: () => Promise<void>;
}

export function StakeholderTeleprompter({
  slides,
  scenario,
  results,
  isGeneratingScript,
  script,
  onGenerateScript
}: StakeholderTeleprompterProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [scrollSpeed, setScrollSpeed] = useState(25); // value in milliseconds per pixel
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [completedMilestones, setCompletedMilestones] = useState<string[]>([]);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const intervalRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);

  // Playback timer tick
  useEffect(() => {
    if (isPlaying) {
      timerRef.current = window.setInterval(() => {
        setElapsedSeconds(s => s + 1);
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying]);

  // Handle autoscrolling
  useEffect(() => {
    if (isPlaying) {
      intervalRef.current = window.setInterval(() => {
        if (scrollContainerRef.current) {
          const container = scrollContainerRef.current;
          // Slowly increment scrollTop
          container.scrollTop += 1;
          
          // Pause if reached bottom
          if (container.scrollTop + container.clientHeight >= container.scrollHeight) {
            setIsPlaying(false);
          }
        }
      }, scrollSpeed);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isPlaying, scrollSpeed]);

  const handleReset = () => {
    setIsPlaying(false);
    setElapsedSeconds(0);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  };

  const toggleMilestone = (id: string) => {
    if (completedMilestones.includes(id)) {
      setCompletedMilestones(prev => prev.filter(m => m !== id));
    } else {
      setCompletedMilestones(prev => [...prev, id]);
    }
  };

  const formatTime = (secs: number) => {
    const min = Math.floor(secs / 60);
    const sec = secs % 60;
    return `${min}:${sec < 10 ? "0" : ""}${sec}`;
  };

  if (!script) {
    return (
      <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-12 text-center max-w-2xl mx-auto space-y-6">
        <div className="w-16 h-16 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center mx-auto shadow-xs">
          <Video className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h3 className="text-xl font-bold text-slate-800">Stakeholder Video Teleprompter & Speech Coach</h3>
          <p className="text-sm text-slate-500 leading-relaxed">
            The final step of your Milestone deliverables is a **7-to-10 minute presentation video** explaining these statistical insights to business stakeholders. Click below to allow Gemini to compile a cohesive, spoken, word-for-word voice presentation script.
          </p>
        </div>

        <button
          type="button"
          disabled={isGeneratingScript}
          onClick={onGenerateScript}
          className="inline-flex items-center space-x-2 bg-rose-600 hover:bg-rose-700 text-white font-medium text-sm rounded-xl px-6 py-3 shadow-sm hover:shadow transition-all disabled:bg-rose-400"
        >
          {isGeneratingScript ? (
            <>
              <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span>Drafting Spoken Speech Script...</span>
            </>
          ) : (
            <>
              <Video className="w-4 h-4" />
              <span>Draft Board Presentation script & Teleprompter</span>
            </>
          )}
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      {/* Teleprompter Dashboard & controls */}
      <div className="lg:col-span-1 space-y-6">
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs space-y-5">
          <div className="pb-3 border-b border-slate-50">
            <h4 className="font-bold text-slate-800 flex items-center space-x-2">
              <Video className="w-5 h-5 text-rose-500" />
              <span>Teleprompter Studio</span>
            </h4>
            <p className="text-[11px] text-slate-400 leading-normal mt-0.5">Control script play and speed settings for rehearsal</p>
          </div>

          {/* Time counters */}
          <div className="grid grid-cols-2 gap-3 py-2 bg-slate-50 rounded-xl border border-slate-100 px-4">
            <div>
              <div className="text-[10px] text-slate-400">Total Est. Speech</div>
              <div className="text-sm font-bold text-slate-800">{script.totalEstimatedMin.toFixed(1)} mins</div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400">Elapsed Time</div>
              <div className="text-sm font-bold text-rose-600 font-mono">{formatTime(elapsedSeconds)}</div>
            </div>
          </div>

          {/* Controls */}
          <div className="space-y-4">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setIsPlaying(!isPlaying)}
                className={`flex-1 flex items-center justify-center space-x-1.5 py-2.5 px-4 rounded-xl text-white font-medium text-xs shadow-xs transition-all ${
                  isPlaying ? "bg-amber-500 hover:bg-amber-600" : "bg-rose-600 hover:bg-rose-700"
                }`}
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-4 h-4" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    <span>Start Speaking</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="p-2.5 bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300 rounded-xl transition-all"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            {/* Scroll Speed Selection */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs font-semibold text-slate-700">
                <span>Auto-Scroll Rate</span>
                <span className="text-rose-600 font-mono">
                  {scrollSpeed === 45 ? "Slow" : scrollSpeed === 25 ? "Medium" : "Fast"}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1">
                {[
                  { label: "Slow", val: 45 },
                  { label: "Normal", val: 25 },
                  { label: "Fast", val: 15 }
                ].map((s) => (
                  <button
                    key={s.label}
                    type="button"
                    onClick={() => setScrollSpeed(s.val)}
                    className={`py-1 text-[10px] font-semibold rounded-lg border transition-all ${
                      scrollSpeed === s.val
                        ? "bg-rose-600 border-rose-600 text-white"
                        : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Presentation sections tracker */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs space-y-4">
          <span className="text-xs font-bold text-slate-400 tracking-wider uppercase">Scene Checklists</span>
          <div className="space-y-2">
            {script.teleprompterSections.map((sec, idx) => {
              const isCompleted = completedMilestones.includes(sec.id);
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => toggleMilestone(sec.id)}
                  className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-left transition-all ${
                    isCompleted
                      ? "bg-emerald-50/50 border-emerald-100 text-emerald-800"
                      : "bg-white border-slate-100 text-slate-600 hover:border-slate-200"
                  }`}
                >
                  <div className="truncate pr-2">
                    <div className="text-[10px] text-slate-400 font-mono">Part {idx+1}</div>
                    <div className="text-xs font-semibold truncate leading-tight mt-0.5">{sec.sectionTitle.split(":")[0]}</div>
                  </div>
                  <div className={`p-1 rounded-full border shrink-0 ${
                    isCompleted ? "bg-emerald-100 border-emerald-300 text-emerald-700" : "bg-white border-slate-200 text-slate-350"
                  }`}>
                    <Check className="w-3.5 h-3.5" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Actual Scrolling Viewport */}
      <div className="lg:col-span-3 space-y-6">
        <div className="bg-slate-900 rounded-3xl p-8 border border-slate-800 shadow-md flex flex-col justify-between relative overflow-hidden text-neutral-100 h-[480px]">
          {/* Active Highlight focal line */}
          <div className="absolute left-0 right-0 top-[180px] h-[72px] bg-indigo-500/10 border-y border-indigo-500/25 pointer-events-none z-10 flex items-center justify-between px-4">
            <span className="text-[10px] font-bold text-indigo-400 font-mono tracking-widest uppercase">READING ZONE</span>
            <div className="w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
          </div>

          <div
            ref={scrollContainerRef}
            className="flex-1 overflow-y-auto space-y-16 pr-4 pb-[200px] pt-[140px] text-slate-300 relative scroll-smooth select-none hide-scrollbar"
            style={{ WebkitUserSelect: "none" }}
          >
            {script.teleprompterSections.map((sec, idx) => (
              <div key={sec.id} className="space-y-4">
                <div className="text-rose-400 font-mono text-xs font-semibold uppercase tracking-wider">
                  {sec.sectionTitle}
                </div>
                {/* coach helper */}
                <div className="bg-slate-850 border border-slate-800 p-3 rounded-xl inline-flex items-center space-x-2 text-xs text-amber-300 font-medium">
                  <Compass className="w-4 h-4 shrink-0 text-amber-400" />
                  <span>Coach Tip: {sec.coachCues}</span>
                </div>
                <p className="text-lg md:text-2xl font-semibold leading-relaxed tracking-normal antialiased">
                  {sec.script}
                </p>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-800 pt-4 flex items-center justify-between text-xs text-slate-500 font-mono z-20 bg-slate-900/90 absolute bottom-0 left-0 right-0 p-8 pt-4">
            <span>Scroll rate: {scrollSpeed}ms/px</span>
            <span>Estimated Reading Interval and pauses configured</span>
          </div>
        </div>

        {/* General coach rules */}
        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 space-y-3">
          <div className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center space-x-1.5">
            <Scale className="w-4 h-4 text-rose-500" />
            <span>Professional Speaking Delivery Checkpoints</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {script.generalTips.map((tip, idx) => (
              <div key={idx} className="bg-white p-3 rounded-xl border border-slate-100 text-[11px] text-slate-500 flex items-start space-x-2 leading-relaxed shadow-3xs">
                <ChevronRight className="w-3.5 h-3.5 mt-0.5 shrink-0 text-indigo-500" />
                <span>{tip}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
export default StakeholderTeleprompter;
