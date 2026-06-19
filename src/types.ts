export interface Scenario {
  title: string;
  background: string;
  groupAName: string;
  groupBName: string;
  metricName: string;
  metricUnit: string;
  testType: 'proportion' | 'mean';
  hypothesis: {
    null: string;
    alternative: string;
  };
  sampleGroupA: {
    size: number;
    successes?: number;
    values?: number[];
  };
  sampleGroupB: {
    size: number;
    successes?: number;
    values?: number[];
  };
  businessGoal: string;
}

export interface StatisticalResults {
  groupAMean: number;
  groupBMean: number;
  groupAProportion?: number;
  groupBProportion?: number;
  difference: number;
  stdError: number;
  testStatistic: number;
  testStatisticLabel: string; // 't' or 'chi2'
  degreesOfFreedom: number;
  pValue: number;
  confidenceInterval: [number, number];
  significant: boolean;
  alpha: number;
  groupAVariance?: number;
  groupBVariance?: number;
  groupAStdDev?: number;
  groupBStdDev?: number;
}

export interface Slide {
  slideNumber: number;
  title: string;
  subtitle: string;
  bullets: string[];
  speakerNotes: string;
}

export interface Narrative {
  objective: string;
  analysis: string;
  conclusions: string;
  callToAction: string;
}

export interface StoryResponse {
  narrative: Narrative;
  slides: Slide[];
}

export interface TeleprompterSection {
  id: string;
  sectionTitle: string;
  script: string;
  coachCues: string;
}

export interface TeleprompterScript {
  totalEstimatedMin: number;
  teleprompterSections: TeleprompterSection[];
  generalTips: string[];
}
