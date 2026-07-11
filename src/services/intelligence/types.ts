export type PeriodPreset = "today" | "7d" | "30d" | "month" | "custom";

export type IntelligencePeriod = {
  preset: PeriodPreset;
  label: string;
  start: Date;
  end: Date;
  previousStart: Date;
  previousEnd: Date;
};

export type IntelligenceDirection = "UP" | "DOWN" | "STABLE" | "INSUFFICIENT_DATA";

export type IntelligenceSeverity = "INFO" | "ATTENTION" | "HIGH" | "CRITICAL";

export type IntelligenceMetric = {
  key: string;
  label: string;
  value: number;
  unit?: "%" | "h" | "items";
  previousValue?: number;
  variationPercent?: number;
  direction: IntelligenceDirection;
  explanation: string;
  source: string;
  recordCount: number;
};

export type IntelligenceTrend = {
  key: string;
  label: string;
  currentValue: number;
  previousValue: number;
  variationPercent?: number;
  direction: IntelligenceDirection;
  explanation: string;
  recordCount: number;
};

export type IntelligenceRankingItem = {
  label: string;
  count: number;
  percent: number;
  metadata?: Record<string, string | number | null>;
};

export type IntelligenceRanking = {
  key: string;
  title: string;
  source: string;
  total: number;
  items: IntelligenceRankingItem[];
  note?: string;
};

export type IntelligenceInsight = {
  ruleCode: string;
  title: string;
  description: string;
  severity: IntelligenceSeverity;
  category: string;
  period?: string;
  recommendation: string;
  dataUsed: string;
  href?: string;
};

export type OperationalAlert = {
  severity: IntelligenceSeverity;
  origin: string;
  message: string;
  recommendedAction: string;
  href?: string;
  calculatedAt: Date;
};

export type DataSufficiency = {
  hasEnoughData: boolean;
  minimumRecords: number;
  actualRecords: number;
  message: string;
};

export type IntelligenceSnapshot = {
  period: IntelligencePeriod;
  metrics: IntelligenceMetric[];
  trends: IntelligenceTrend[];
  rankings: IntelligenceRanking[];
  alerts: OperationalAlert[];
  insights: IntelligenceInsight[];
  executiveSummary: string;
  generatedAt: Date;
  dataSufficiency: DataSufficiency;
};
