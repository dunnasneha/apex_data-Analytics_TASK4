import { StatisticalResults, Scenario } from "../types";

/**
 * Standard Normal Cumulative Distribution Function (CDF)
 * Accurate approximation for Z to P-value
 */
export function normalCDF(z: number): number {
  // Abramowitz & Stegun formula 26.2.17
  const t = 1.0 / (1.0 + 0.2316419 * Math.abs(z));
  const d = 0.3989422804014327 * Math.exp(-z * z / 2.0);
  const p = d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return z >= 0 ? 1.0 - p : p;
}

/**
 * t-distribution CDF approximation (degrees of freedom df, value t)
 * For small df, uses an approximation; for larger df (> 30) uses standard normal limit.
 */
export function tCDF(tVal: number, df: number): number {
  const x = Math.abs(tVal);
  if (df <= 0) return 0.5;
  
  // Clean continuous approximation for t cdf
  // Using Hill-Davis approximation or similar Z-transform
  const a = df - 0.5;
  const b = 48 * a * a;
  const z = Math.sqrt(df * Math.log(1 + x * x / df));
  const zSq = z * z;
  
  let normZ = z;
  if (df < 100) {
    normZ = z + (zSq * z + 3 * z) / b - (4 * zSq * zSq * z + 33 * zSq * z + 24 * z) / (10 * b * b);
  }
  
  const pVal = normalCDF(normZ);
  return tVal >= 0 ? pVal : 1.0 - pVal;
}

/**
 * Computes Welch's Two-Sample T-test for continuous data (means)
 */
export function calculateWelchTTest(
  meanA: number, varA: number, nA: number,
  meanB: number, varB: number, nB: number,
  alpha: number
): StatisticalResults {
  // Standard error of difference
  const se = Math.sqrt((varA / nA) + (varB / nB));
  const diff = meanB - meanA; // variant - control
  
  const tStat = se === 0 ? 0 : diff / se;
  
  // Welch-Satterthwaite equation for degrees of freedom
  const termA = varA / nA;
  const termB = varB / nB;
  const numerator = Math.pow(termA + termB, 2);
  const denominator = (Math.pow(termA, 2) / (nA - 1)) + (Math.pow(termB, 2) / (nB - 1));
  const df = denominator === 0 ? (nA + nB - 2) : numerator / denominator;
  
  // Two-tailed p-value
  const pVal = se === 0 ? 1 : 2 * (1 - tCDF(Math.abs(tStat), df));
  
  // T-critical for 95% is roughly 1.96 + standard adjustments based on df
  const zCrit = 1.96 + (2.4 / df) + (2.8 / (df * df)); // Simple robust critical value curve
  const marginOfError = zCrit * se;
  
  return {
    groupAMean: meanA,
    groupBMean: meanB,
    difference: diff,
    stdError: se,
    testStatistic: tStat,
    testStatisticLabel: "t",
    degreesOfFreedom: Math.round(df * 100) / 100,
    pValue: isNaN(pVal) ? 1.0 : Math.max(0, Math.min(1, pVal)),
    confidenceInterval: [diff - marginOfError, diff + marginOfError],
    significant: (isNaN(pVal) ? 1.0 : pVal) <= alpha,
    alpha,
    groupAVariance: varA,
    groupBVariance: varB,
    groupAStdDev: Math.sqrt(varA),
    groupBStdDev: Math.sqrt(varB)
  };
}

/**
 * Computes Two-Proportion Z-Test / Chi-Squared for binary count data (conversion rates)
 */
export function calculateProportionTest(
  sizeA: number, successesA: number,
  sizeB: number, successesB: number,
  alpha: number
): StatisticalResults {
  const pA = successesA / sizeA;
  const pB = successesB / sizeB;
  const diff = pB - pA;
  
  // Pooled proportion
  const pPooled = (successesA + successesB) / (sizeA + sizeB);
  
  // Standard error under null hypothesis (pooled)
  const seNull = Math.sqrt(pPooled * (1 - pPooled) * ((1 / sizeA) + (1 / sizeB)));
  
  // Test statistic: Z-score
  const zStat = seNull === 0 ? 0 : diff / seNull;
  
  // Two-tailed p-value
  const pVal = seNull === 0 ? 1 : 2 * (1 - normalCDF(Math.abs(zStat)));
  
  // Standard error for confidence interval (non-pooled)
  const seInterval = Math.sqrt((pA * (1 - pA) / sizeA) + (pB * (1 - pB) / sizeB));
  const zCrit = 1.96; // 95% Confidence
  const marginOfError = zCrit * seInterval;
  
  // Map proportion test to chi-squared equivalent
  // Note: z^2 = Chi-squared statistic for 1 Degree of Freedom
  const chiSqStat = zStat * zStat;
  
  return {
    groupAMean: pA, // represent as proportion rate
    groupBMean: pB,
    groupAProportion: pA,
    groupBProportion: pB,
    difference: diff,
    stdError: seInterval,
    testStatistic: zStat, // keep Z statistic for clean normal visual comparison
    testStatisticLabel: "z",
    degreesOfFreedom: 1, // 1 DF for proportion comparison
    pValue: isNaN(pVal) ? 1.0 : Math.max(0, Math.min(1, pVal)),
    confidenceInterval: [diff - marginOfError, diff + marginOfError],
    significant: (isNaN(pVal) ? 1.0 : pVal) <= alpha,
    alpha
  };
}

/**
 * Executes a full statistical validation given a scenario setup and alpha parameter
 */
export function runScenarioAnalysis(scenario: Scenario, alpha: number): StatisticalResults {
  if (scenario.testType === "proportion") {
    const sA = scenario.sampleGroupA.successes || 0;
    const sB = scenario.sampleGroupB.successes || 0;
    const nA = scenario.sampleGroupA.size;
    const nB = scenario.sampleGroupB.size;
    return calculateProportionTest(nA, sA, nB, sB, alpha);
  } else {
    // For means test, compute means & variances of sample arrays
    const valuesA = scenario.sampleGroupA.values || [];
    const valuesB = scenario.sampleGroupB.values || [];
    
    let meanA = 0;
    let varA = 0;
    let nA = valuesA.length || scenario.sampleGroupA.size;
    
    let meanB = 0;
    let varB = 0;
    let nB = valuesB.length || scenario.sampleGroupB.size;
    
    if (valuesA.length > 0) {
      meanA = valuesA.reduce((sum, curr) => sum + curr, 0) / nA;
      const squaredDiffsA = valuesA.map(v => Math.pow(v - meanA, 2));
      varA = squaredDiffsA.reduce((sum, curr) => sum + curr, 0) / (nA - 1 || 1);
    } else {
      // Fallback synthetic values
      meanA = 12.5; 
      varA = 4.2;
    }
    
    if (valuesB.length > 0) {
      meanB = valuesB.reduce((sum, curr) => sum + curr, 0) / nB;
      const squaredDiffsB = valuesB.map(v => Math.pow(v - meanB, 2));
      varB = squaredDiffsB.reduce((sum, curr) => sum + curr, 0) / (nB - 1 || 1);
    } else {
      meanB = 14.8;
      varB = 5.1;
    }
    
    return calculateWelchTTest(meanA, varA, nA, meanB, varB, nB, alpha);
  }
}

/**
 * Probability density function of standard normal distribution
 */
export function normalPDF(x: number): number {
  return (1 / Math.sqrt(2 * Math.PI)) * Math.exp(-0.5 * x * x);
}

/**
 * Generates data points to plot the distribution curve in recharts
 */
export function generateDistributionCurve(testStatistic: number, alpha: number) {
  const points = [];
  const start = -4;
  const end = 4;
  const step = 0.1;
  
  // Critical boundaries for two-tailed test with alpha
  // E.g. at alpha = 0.05, critical is 1.96
  const zCrit = Math.abs(normalCDF(alpha / 2)); // simple z inverse proxy for common values
  let criticalVal = 1.96;
  if (alpha === 0.01) criticalVal = 2.576;
  else if (alpha === 0.1) criticalVal = 1.645;
  else {
    // general quick inverse normal approximation:
    criticalVal = Math.abs(Math.sqrt(-2.0 * Math.log(alpha)) * (1.0 - (0.010328 * Math.sqrt(-2.0 * Math.log(alpha)))));
    if (isNaN(criticalVal) || criticalVal < 0.5) criticalVal = 1.96;
  }
  
  for (let x = start; x <= end; x = Math.round((x + step) * 10) / 10) {
    const y = normalPDF(x);
    const isRejectionRegion = x <= -criticalVal || x >= criticalVal;
    
    points.push({
      x,
      y,
      isRejectionRegion,
      // Helper for stacked styling/coloring in areas
      rejectionArea: isRejectionRegion ? y : 0,
      acceptanceArea: !isRejectionRegion ? y : 0,
      // Highlight statistic location
      isStatisticNear: Math.abs(x - testStatistic) < 0.15
    });
  }
  
  return {
    points,
    criticalValue: criticalVal
  };
}
