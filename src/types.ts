export interface FXMarketData {
  timestamp: string;
  pair: string;
  bid: number;
  ask: number;
  spread: number;
  volatility: number;
  liquidity: number;
}

export interface ExecutionWindow {
  startTime: string;
  endTime: string;
  expectedSpread: number;
  expectedSavings: number;
  confidence: number;
  reasoning: string;
  rank: number;
}

export interface OptimizationResult {
  currentMarket: FXMarketData;
  windows: ExecutionWindow[];
  aiAnalysis: string;
}

export enum AgentStatus {
  IDLE = "IDLE",
  MONITORING = "MONITORING",
  EXECUTING = "EXECUTING",
  COMPLETED = "COMPLETED",
  FAILED = "FAILED"
}

export interface AgentPlan {
  targetWindow: ExecutionWindow;
  thresholds: {
    maxVolatility: number;
    minLiquidity: number;
    maxSpread: number;
  };
  constraints: {
    cutoffTime: string;
    corridor: string;
    preference: string;
  };
  lastReevaluation: string;
  status: AgentStatus;
  executionLog: string[];
  feeBreakdown?: FeeBreakdown;
  executionResult?: ExecutionResult;
  aiNotification?: AINotification;
}

export interface ExecutionResult {
  executionTime: string;
  finalRate: number;
  actualSpread: number;
  actualSavings: number;
  compliancePassed: boolean;
  ledgerId: string;
  reconciliation: {
    predictedSavings: number;
    actualSavings: number;
    variance: number;
    predictedSpread: number;
    actualSpread: number;
  };
}

export interface AINotification {
  explanation: string;
  savingsSummary: string;
  feeSummary: string;
  clientTemplate: string;
}

export interface LedgerEntry {
  id: string;
  timestamp: string;
  pair: string;
  amount: number;
  rate: number;
  fees: number;
  corridor: string;
  status: "SETTLED" | "PENDING" | "FAILED";
}

export interface FeeBreakdown {
  clientTier: string;
  baseMarkup: number;
  corridorFee: number;
  bankNetworkFee: number;
  totalFee: number;
  isLocked: boolean;
  lockedAt?: string;
}
