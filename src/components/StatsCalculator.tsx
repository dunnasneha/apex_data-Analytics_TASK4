import React, { useMemo } from "react";
import { Scenario, StatisticalResults } from "../types";
import { generateDistributionCurve, runScenarioAnalysis } from "../utils/stats";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  BarChart,
  Bar,
  Cell,
  Legend
} from "recharts";
import { Check, X, Shield, ArrowRight, Table, Settings, BarChart2 } from "lucide-react";

interface StatsCalculatorProps {
  scenario: Scenario;
  onScenarioChange: (scenario: Scenario) => void;
  alpha: number;
  onAlphaChange: (alpha: number) => void;
  results: StatisticalResults;
}

export function StatsCalculator({
  scenario,
  onScenarioChange,
  alpha,
  onAlphaChange,
  results
}: StatsCalculatorProps) {
  // Generate distribution points
  const { points, criticalValue } = useMemo(() => {
    return generateDistributionCurve(results.testStatistic, alpha);
  }, [results.testStatistic, alpha]);

  // Handle value change for proportion
  const handlePropChange = (group: "A" | "B", field: "size" | "successes", value: number) => {
    const updated = { ...scenario };
    if (group === "A") {
      updated.sampleGroupA = {
        ...updated.sampleGroupA,
        [field]: value
      };
    } else {
      updated.sampleGroupB = {
        ...updated.sampleGroupB,
        [field]: value
      };
    }
    // Prevent successes > size
    if (field === "size") {
      const successes = group === "A" ? (updated.sampleGroupA.successes || 0) : (updated.sampleGroupB.successes || 0);
      if (successes > value) {
        if (group === "A") updated.sampleGroupA.successes = value;
        else updated.sampleGroupB.successes = value;
      }
    } else {
      const size = group === "A" ? updated.sampleGroupA.size : updated.sampleGroupB.size;
      if (value > size) {
        if (group === "A") updated.sampleGroupA.successes = size;
        else updated.sampleGroupB.successes = size;
      }
    }
    onScenarioChange(updated);
  };

  // Handle list list mean updates (for numerical array)
  const handleMeanInputsChange = (group: "A" | "B", text: string) => {
    const updated = { ...scenario };
    const arr = text.split(",").map(v => parseFloat(v.trim())).filter(v => !isNaN(v));
    if (group === "A") {
      updated.sampleGroupA = {
        size: arr.length || 30,
        values: arr
      };
    } else {
      updated.sampleGroupB = {
        size: arr.length || 30,
        values: arr
      };
    }
    onScenarioChange(updated);
  };

  // Convert array to CSV string
  const getArrayString = (arr?: number[]) => {
    return arr ? arr.join(", ") : "";
  };

  // Performance comparison bar chart
  const barChartData = [
    {
      name: scenario.groupAName,
      "Average Performance": results.groupAMean * (scenario.testType === "proportion" ? 100 : 1),
      unit: scenario.testType === "proportion" ? "%" : scenario.metricUnit
    },
    {
      name: scenario.groupBName,
      "Average Performance": results.groupBMean * (scenario.testType === "proportion" ? 100 : 1),
      unit: scenario.testType === "proportion" ? "%" : scenario.metricUnit
    }
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Controls Column */}
      <div className="lg:col-span-1 bg-white rounded-2xl border border-slate-100 p-6 shadow-xs h-fit space-y-6">
        <div className="flex items-center space-x-3 pb-4 border-b border-slate-50">
          <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-semibold text-slate-800">Validation Matrix</h4>
            <p className="text-xs text-slate-500">Fine-tune numerical sample properties</p>
          </div>
        </div>

        {/* Alpha Selector */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <label className="text-xs font-semibold text-slate-700">Significance Level (α)</label>
            <span className="font-mono text-xs font-bold text-indigo-600">{(alpha * 100).toFixed(0)}% (p = {alpha})</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[0.10, 0.05, 0.01].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => onAlphaChange(val)}
                className={`py-1.5 text-xs font-mono font-medium rounded-lg border transition-all ${
                  alpha === val
                    ? "bg-indigo-600 border-indigo-600 text-white shadow-xs"
                    : "bg-white border-slate-200 text-slate-600 hover:border-slate-300"
                }`}
              >
                α = {val}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-slate-400 leading-normal">
            Defines the risk tolerance threshold for false-positive detections. An a of 0.05 indicates a 5% maximum allowed risk of detecting an effect that does not exist.
          </p>
        </div>

        {/* Input Parameters */}
        {scenario.testType === "proportion" ? (
          <div className="space-y-5">
            {/* Group A Proportion Inputs */}
            <div className="space-y-3 bg-slate-50/50 p-4 rounded-xl border border-slate-100">
              <div className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">{scenario.groupAName}</div>
              <div>
                <label className="block text-[11px] text-slate-500 font-medium mb-1">Total Visitors (Sample Size $N_A$)</label>
                <input
                  type="number"
                  min="1"
                  value={scenario.sampleGroupA.size}
                  onChange={(e) => handlePropChange("A", "size", parseInt(e.target.value) || 1)}
                  className="w-full text-sm font-mono border border-slate-200 rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 font-medium mb-1">Total Completions (Successes $k_A$)</label>
                <input
                  type="number"
                  min="0"
                  value={scenario.sampleGroupA.successes || 0}
                  onChange={(e) => handlePropChange("A", "successes", parseInt(e.target.value) || 0)}
                  className="w-full text-sm font-mono border border-slate-200 rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
                />
              </div>
              <div className="text-xs text-indigo-600 font-mono text-right font-medium">
                Rate: {((scenario.sampleGroupA.successes || 0) / scenario.sampleGroupA.size * 100).toFixed(2)}%
              </div>
            </div>

            {/* Group B Proportion Inputs */}
            <div className="space-y-3 bg-indigo-50/10 p-4 rounded-xl border border-indigo-50/20">
              <div className="text-xs font-bold text-indigo-800 uppercase tracking-wider mb-1">{scenario.groupBName}</div>
              <div>
                <label className="block text-[11px] text-indigo-700 font-medium mb-1">Total Visitors (Sample Size $N_B$)</label>
                <input
                  type="number"
                  min="1"
                  value={scenario.sampleGroupB.size}
                  onChange={(e) => handlePropChange("B", "size", parseInt(e.target.value) || 1)}
                  className="w-full text-sm font-mono border border-slate-200 rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
                />
              </div>
              <div>
                <label className="block text-[11px] text-indigo-700 font-medium mb-1">Total Completions (Successes $k_B$)</label>
                <input
                  type="number"
                  min="0"
                  value={scenario.sampleGroupB.successes || 0}
                  onChange={(e) => handlePropChange("B", "successes", parseInt(e.target.value) || 0)}
                  className="w-full text-sm font-mono border border-slate-200 rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
                />
              </div>
              <div className="text-xs text-indigo-600 font-mono text-right font-medium">
                Rate: {((scenario.sampleGroupB.successes || 0) / scenario.sampleGroupB.size * 100).toFixed(2)}%
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Continuous Inputs */}
            <div className="space-y-3 bg-slate-50/50 p-4 rounded-xl border border-slate-100">
              <div className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">{scenario.groupAName}</div>
              <div>
                <label className="block text-[11px] text-slate-500 font-medium mb-1">Continuous Values (Comma Separated)</label>
                <textarea
                  rows={2}
                  value={getArrayString(scenario.sampleGroupA.values)}
                  onChange={(e) => handleMeanInputsChange("A", e.target.value)}
                  className="w-full text-xs font-mono border border-slate-200 rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white resize-none"
                  placeholder="e.g. 42.1, 35.5, 51.0"
                />
              </div>
              <div className="grid grid-cols-2 gap-2 text-[10px] font-mono text-slate-500">
                <div>Size: {scenario.sampleGroupA.values?.length || 0}</div>
                <div>Mean: {results.groupAMean.toFixed(2)}</div>
              </div>
            </div>

            <div className="space-y-3 bg-indigo-50/10 p-4 rounded-xl border border-indigo-50/20">
              <div className="text-xs font-bold text-indigo-800 uppercase tracking-wider mb-1">{scenario.groupBName}</div>
              <div>
                <label className="block text-[11px] text-indigo-700 font-medium mb-1">Continuous Values (Comma Separated)</label>
                <textarea
                  rows={2}
                  value={getArrayString(scenario.sampleGroupB.values)}
                  onChange={(e) => handleMeanInputsChange("B", e.target.value)}
                  className="w-full text-xs font-mono border border-slate-200 rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white resize-none"
                  placeholder="e.g. 49.5, 45.2, 58.1"
                />
              </div>
              <div className="grid grid-cols-2 gap-2 text-[10px] font-mono text-slate-500">
                <div>Size: {scenario.sampleGroupB.values?.length || 0}</div>
                <div>Mean: {results.groupBMean.toFixed(2)}</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Analysis Output Columns */}
      <div className="lg:col-span-2 space-y-6">
        {/* Results Banner */}
        <div className={`p-6 rounded-2xl border flex flex-col md:flex-row items-start md:items-center justify-between text-slate-800 gap-4 ${
          results.significant
            ? "bg-emerald-50/40 border-emerald-100"
            : "bg-amber-50/40 border-amber-100"
        }`}>
          <div className="flex items-start space-x-4">
            <div className={`p-3 rounded-xl mt-1 md:mt-0 ${
              results.significant ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
            }`}>
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className={`text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded ${
                  results.significant ? "bg-emerald-150 text-emerald-800" : "bg-amber-150 text-amber-800"
                }`}>
                  {results.significant ? "Statistically Significant" : "Not Statistically Significant"}
                </span>
                <span className="text-xs font-mono text-slate-400">| p-value: {results.pValue.toFixed(4)}</span>
              </div>
              <h3 className="text-lg font-bold text-slate-800 mt-1">
                {results.significant
                  ? "Reject Null Hypothesis ($H_0$)"
                  : "Fail to Reject Null Hypothesis ($H_0$)"}
              </h3>
              <p className="text-sm text-slate-500 mt-1 mr-2 leading-relaxed">
                {results.significant
                  ? `Success! The metric uplift of ${((results.difference * (scenario.testType === "proportion" ? 100 : 1))).toFixed(2)}${scenario.testType === "proportion" ? "%" : " units"} observed in Group B is highly unlikely to have occurred due to random tracking error.`
                  : `Any observed difference of ${((results.difference * (scenario.testType === "proportion" ? 100 : 1))).toFixed(2)}${scenario.testType === "proportion" ? "%" : " units"} can be reasonably explained by random variance. You cannot confidently declare a winner.`}
              </p>
            </div>
          </div>

          <div className="text-left md:text-right font-mono min-w-[120px]">
            <div className="text-[10px] text-slate-400 font-sans">Empirical p-Value</div>
            <div className={`text-2xl font-bold ${
              results.pValue <= alpha ? "text-emerald-600" : "text-amber-600"
            }`}>
              {results.pValue < 0.0001 ? "< 0.0001" : results.pValue.toFixed(4)}
            </div>
            <div className="text-[10px] text-slate-400 mt-1 font-sans">Threshold α = {alpha}</div>
          </div>
        </div>

        {/* Charting & Distribution Tab */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs space-y-6">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-slate-800 flex items-center space-x-2">
              <BarChart2 className="w-5 h-5 text-indigo-500" />
              <span>Statistical Distribution PDF & Critical Rejection Zone</span>
            </h4>
            <span className="text-xs text-slate-400 font-mono">Two-Tailed Rejection Model</span>
          </div>

          {/* Recharts Curve plot */}
          <div className="h-[240px] w-full bg-slate-50/50 rounded-xl p-2 border border-slate-50">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={points} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                <XAxis dataKey="x" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-white p-3 border border-slate-100 rounded-lg shadow-sm text-xs font-mono">
                          <p className="font-semibold text-slate-700">Z / Standard Dev: {data.x}</p>
                          <p className="text-indigo-600">Density: {data.y.toFixed(4)}</p>
                          <p className={data.isRejectionRegion ? "text-rose-500 font-bold" : "text-slate-400"}>
                            {data.isRejectionRegion ? "Critical Rejection Region" : "Acceptance Region"}
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                
                {/* Baseline normal curve */}
                <Area
                  type="monotone"
                  dataKey="acceptanceArea"
                  stroke="#cbd5e1"
                  fill="#f1f5f9"
                  strokeWidth={1.5}
                  name="Accept Null Region"
                />
                <Area
                  type="monotone"
                  dataKey="rejectionArea"
                  stroke="#fecdd3"
                  fill="#ffe4e6"
                  strokeWidth={1.5}
                  name="Rejection Region"
                />

                {/* Draw reference lines */}
                {/* Critical bound left */}
                <ReferenceLine x={-criticalValue} stroke="#f43f5e" strokeDasharray="3 3" label={{ value: `-Zcrit (-${criticalValue.toFixed(2)})`, position: 'top', fill: '#f43f5e', fontSize: 10 }} />
                {/* Critical bound right */}
                <ReferenceLine x={criticalValue} stroke="#f43f5e" strokeDasharray="3 3" label={{ value: `+Zcrit (+${criticalValue.toFixed(2)})`, position: 'top', fill: '#f43f5e', fontSize: 10 }} />
                
                {/* Realized Statistic */}
                <ReferenceLine
                  x={Math.max(-3.9, Math.min(3.9, results.testStatistic))}
                  stroke={results.significant ? "#10b981" : "#f59e0b"}
                  strokeWidth={2.5}
                  label={{ value: `Our ${results.testStatisticLabel}: ${results.testStatistic.toFixed(2)}`, position: 'insideBottom', fill: results.significant ? "#047857" : "#b45309", fontSize: 11, fontWeight: "bold" }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Quick Metrics stats table */}
            <div className="bg-slate-50/50 rounded-xl p-4 border border-slate-100 space-y-3">
              <h5 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center space-x-1.5">
                <Table className="w-3.5 h-3.5" />
                <span>Test Metrics Breakdown</span>
              </h5>
              <div className="space-y-2 text-xs font-mono">
                <div className="flex justify-between py-1 border-b border-slate-150">
                  <span className="text-slate-500">Standard Error (SE)</span>
                  <span className="font-semibold text-slate-700">{results.stdError.toFixed(5)}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-150">
                  <span className="text-slate-500">Calculated {results.testStatisticLabel.toUpperCase()}-score</span>
                  <span className="font-semibold text-slate-700">{results.testStatistic.toFixed(4)}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-150">
                  <span className="text-slate-500">Degrees of Freedom (df)</span>
                  <span className="font-semibold text-slate-700">{results.degreesOfFreedom}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-500">95% Conf. Interval of Diff</span>
                  <span className="font-semibold text-slate-700">
                    [{results.confidenceInterval[0].toFixed(4)}, {results.confidenceInterval[1].toFixed(4)}]
                  </span>
                </div>
              </div>
            </div>

            {/* Performance Bar compare side */}
            <div className="h-[150px] bg-slate-50/50 rounded-xl p-4 border border-slate-100 flex flex-col justify-between">
              <h5 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Group A vs. Group B Averages</h5>
              <div className="h-[90px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barChartData} layout="vertical" margin={{ left: -10, right: 30, top: 5, bottom: 5 }}>
                    <XAxis type="number" stroke="#94a3b8" fontSize={9} />
                    <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={9} width={90} tickFormatter={(v) => v.slice(0, 15) + "..."} />
                    <Tooltip formatter={(value, name) => [`${Number(value).toFixed(2)}${scenario.testType === "proportion" ? "%" : " " + scenario.metricUnit}`, name]} />
                    <Bar dataKey="Average Performance" barSize={12} radius={[0, 4, 4, 0]}>
                      <Cell fill="#94a3b8" />
                      <Cell fill="#6366f1" />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
