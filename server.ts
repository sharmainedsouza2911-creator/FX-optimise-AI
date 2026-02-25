import express from "express";
import { createServer as createViteServer } from "vite";
import { FXMarketData, ExecutionWindow, OptimizationResult, AgentStatus, AgentPlan, FeeBreakdown, LedgerEntry, AINotification } from "./src/types";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());
const PORT = 3000;

// Agent State
let currentAgentPlan: AgentPlan | null = null;
let ledger: LedgerEntry[] = [];

// Deterministic Compliance Engine
const performComplianceChecks = (amount: number, corridor: string) => {
  const checks = {
    sanctions: { passed: true, detail: "No matches in OFAC/UNSD lists" },
    balance: { passed: amount < 5000000, detail: amount < 5000000 ? "Sufficient pre-funded balance" : "Insufficient funds" },
    limit: { passed: true, detail: "Within daily corridor limit" }
  };
  const passed = checks.sanctions.passed && checks.balance.passed && checks.limit.passed;
  return { passed, checks };
};

// AI Notification Generator
const generateAINotification = async (plan: AgentPlan): Promise<AINotification> => {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
  const result = plan.executionResult!;
  const fees = plan.feeBreakdown!;
  
  const prompt = `
    As an FX Execution Assistant, generate a post-trade summary for a $1,000,000 ${plan.constraints.corridor} trade.
    
    Trade Details:
    - Execution Time: ${result.executionTime}
    - Final Rate: ${result.finalRate.toFixed(5)}
    - Actual Savings: $${result.actualSavings.toLocaleString()} (Predicted: $${result.reconciliation.predictedSavings.toLocaleString()})
    - Actual Spread: ${(result.actualSpread * 10000).toFixed(2)} pips
    
    Fee Summary:
    - Client Tier: ${fees.clientTier}
    - FX Markup: $${fees.baseMarkup.toLocaleString()}
    - Corridor Fee: $${fees.corridorFee.toLocaleString()}
    - Bank/Network Fees: $${fees.bankNetworkFee.toFixed(2)}
    - Total Fees: $${fees.totalFee.toFixed(2)}
    
    Provide:
    1. "explanation": Why this specific time was chosen based on the target window and market conditions.
    2. "savingsSummary": A comparison of expected vs actual savings.
    3. "feeSummary": A transparent breakdown of all costs.
    4. "clientTemplate": A professional email/message template to send to the client confirming the execution and savings.
    
    Return in JSON format:
    {
      "explanation": "string",
      "savingsSummary": "string",
      "feeSummary": "string",
      "clientTemplate": "string"
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: { responseMimeType: "application/json" },
    });
    return JSON.parse(response.text || "{}");
  } catch (error) {
    return {
      explanation: "Execution triggered at optimal liquidity peak within the target window.",
      savingsSummary: `Realized $${result.actualSavings.toLocaleString()} in savings, closely tracking the predicted $${result.reconciliation.predictedSavings.toLocaleString()}.`,
      feeSummary: `Total transparent fees of $${fees.totalFee.toFixed(2)} applied based on ${fees.clientTier} tier.`,
      clientTemplate: "Dear Client, your trade has been executed successfully with optimized savings."
    };
  }
};

// Mock FX Data Generator
const generateMarketData = (pair: string = "EUR/USD"): FXMarketData => {
  const baseRates: Record<string, number> = {
    "EUR/USD": 1.0850,
    "GBP/USD": 1.2650,
    "USD/JPY": 150.20,
    "USD/CHF": 0.8820,
    "AUD/USD": 0.6540
  };
  
  const baseRate = baseRates[pair] || 1.0000;
  const volatilityFactor = pair.includes("JPY") ? 0.5 : 0.002;
  const randomWalk = (Math.random() - 0.5) * volatilityFactor;
  const bid = baseRate + randomWalk;
  const spread = (pair.includes("JPY") ? 0.01 : 0.0001) + Math.random() * (pair.includes("JPY") ? 0.05 : 0.0005);
  const ask = bid + spread;
  
  return {
    timestamp: new Date().toISOString(),
    pair,
    bid,
    ask,
    spread,
    volatility: Math.random() * 0.1,
    liquidity: 0.5 + Math.random() * 0.5,
  };
};

// AI Optimization Logic
const getAIOptimization = async (marketData: FXMarketData): Promise<OptimizationResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
  
  const prompt = `
    As an expert FX Quantitative Analyst, analyze the following market conditions for ${marketData.pair}:
    - Current Bid/Ask: ${marketData.bid.toFixed(5)} / ${marketData.ask.toFixed(5)}
    - Spread: ${(marketData.spread * 10000).toFixed(2)} pips
    - Volatility: ${(marketData.volatility * 100).toFixed(2)}%
    - Liquidity Index: ${marketData.liquidity.toFixed(2)}
    
    Predict the best execution windows for a $1,000,000 payment operation over the next 60 minutes.
    Identify 3 ranked windows. For each window, provide:
    1. Start and End time (relative to now, e.g., "T+10m")
    2. Expected spread improvement
    3. Estimated savings in USD
    4. Confidence score (0-1)
    5. Brief reasoning based on market microstructure patterns.
    
    Also provide a high-level AI analysis of the current market state.
    
    Return the response in JSON format matching this structure:
    {
      "windows": [
        { "startTime": "string", "endTime": "string", "expectedSpread": number, "expectedSavings": number, "confidence": number, "reasoning": "string", "rank": number }
      ],
      "aiAnalysis": "string"
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const result = JSON.parse(response.text || "{}");
    return {
      currentMarket: marketData,
      windows: result.windows || [],
      aiAnalysis: result.aiAnalysis || "Unable to analyze market at this time.",
    };
  } catch (error) {
    console.error("AI Error:", error);
    return {
      currentMarket: marketData,
      windows: [
        {
          startTime: "Now",
          endTime: "T+5m",
          expectedSpread: marketData.spread,
          expectedSavings: 0,
          confidence: 0.5,
          reasoning: "Fallback: Execute now due to AI unavailability.",
          rank: 1
        }
      ],
      aiAnalysis: "AI analysis currently unavailable. Using deterministic fallback.",
    };
  }
};

async function startServer() {
  // API Routes
  app.get("/api/market-status", (req, res) => {
    const data = generateMarketData();
    res.json(data);
  });

  app.get("/api/market-feed", (req, res) => {
    const pairs = ["EUR/USD", "GBP/USD", "USD/JPY", "USD/CHF", "AUD/USD"];
    const feed = pairs.map(p => generateMarketData(p));
    res.json(feed);
  });

  app.post("/api/explain-window", async (req, res) => {
    const { window, market } = req.body;
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
    
    const prompt = `
      As an FX Strategy Assistant, explain why this execution window was recommended:
      Window: ${window.startTime} to ${window.endTime}
      Expected Savings: $${window.expectedSavings}
      Confidence: ${window.confidence * 100}%
      
      Current Market:
      Pair: ${market.pair}
      Spread: ${(market.spread * 10000).toFixed(2)} pips
      Volatility: ${(market.volatility * 100).toFixed(2)}%
      
      Provide a concise, professional explanation of the market mechanics (liquidity, volatility, time-of-day) that make this window attractive.
    `;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });
      res.json({ explanation: response.text });
    } catch (error) {
      res.status(500).json({ error: "Failed to generate explanation" });
    }
  });

  app.get("/api/optimize", async (req, res) => {
    const marketData = generateMarketData();
    const optimization = await getAIOptimization(marketData);
    res.json(optimization);
  });

  app.post("/api/preview-fees", (req, res) => {
    const { corridor, amount } = req.body;
    const fees = calculateDeterministicFees(corridor || "US-EU", amount || 1000000);
    res.json(fees);
  });

  // Agent Endpoints
  app.post("/api/agent/start", async (req, res) => {
    const { window, constraints, thresholds } = req.body;
    
    const corridor = constraints?.corridor || "US-EU";
    const fees = calculateDeterministicFees(corridor);

    currentAgentPlan = {
      targetWindow: window,
      thresholds: thresholds || {
        maxVolatility: 0.05,
        minLiquidity: 0.6,
        maxSpread: 0.0008
      },
      constraints: constraints || {
        cutoffTime: "17:00 UTC",
        corridor: corridor,
        preference: "Balanced"
      },
      lastReevaluation: new Date().toISOString(),
      status: AgentStatus.MONITORING,
      executionLog: ["Agent initialized. Monitoring market for optimal window...", `Deterministic fees calculated for ${corridor} corridor.`],
      feeBreakdown: fees
    };
    
    res.json(currentAgentPlan);
  });

  app.post("/api/agent/trigger", (req, res) => {
    if (currentAgentPlan && currentAgentPlan.status === AgentStatus.MONITORING) {
      currentAgentPlan.status = AgentStatus.EXECUTING;
      currentAgentPlan.executionLog.push(`[${new Date().toLocaleTimeString()}] Manual override: Triggering execution simulator...`);
      res.json({ success: true });
    } else {
      res.status(400).json({ error: "Agent not in monitoring state" });
    }
  });

  app.get("/api/agent/status", (req, res) => {
    // Simulate agent re-evaluation logic
    if (currentAgentPlan && (currentAgentPlan.status === AgentStatus.MONITORING || currentAgentPlan.status === AgentStatus.EXECUTING)) {
      const market = generateMarketData();
      const now = new Date();
      currentAgentPlan.lastReevaluation = now.toISOString();
      
      // Auto-trigger logic (if not already executing)
      if (currentAgentPlan.status === AgentStatus.MONITORING) {
        // Randomly inject monitoring events
        const rand = Math.random();
        if (rand > 0.8) {
          const spreadPips = (market.spread * 10000).toFixed(2);
          currentAgentPlan.executionLog.push(`[${now.toLocaleTimeString()}] AI Model: Spread prediction updated to ${spreadPips} pips (Confidence: ${(Math.random() * 20 + 75).toFixed(0)}%)`);
        } else if (rand > 0.7) {
          const vol = (market.volatility * 100).toFixed(2);
          const threshold = (currentAgentPlan.thresholds.maxVolatility * 100).toFixed(1);
          if (market.volatility > currentAgentPlan.thresholds.maxVolatility) {
            currentAgentPlan.executionLog.push(`[${now.toLocaleTimeString()}] Constraint Breach: Volatility (${vol}%) exceeded threshold (${threshold}%)`);
          } else {
            currentAgentPlan.executionLog.push(`[${now.toLocaleTimeString()}] Monitoring: Volatility (${vol}%) within safe threshold (${threshold}%)`);
          }
        } else if (rand > 0.6) {
          currentAgentPlan.executionLog.push(`[${now.toLocaleTimeString()}] Agent Decision: Re-evaluating window priority due to market shift.`);
        }

        if (Math.random() > 0.95) {
          currentAgentPlan.status = AgentStatus.EXECUTING;
          currentAgentPlan.executionLog.push(`[${now.toLocaleTimeString()}] Optimal conditions met. Triggering execution...`);
        }
      }

      if (currentAgentPlan.status === AgentStatus.EXECUTING) {
        // 1. Compliance Checks
        const compliance = performComplianceChecks(1000000, currentAgentPlan.constraints.corridor);
        currentAgentPlan.executionLog.push(`[${now.toLocaleTimeString()}] Compliance: Sanctions Check [${compliance.checks.sanctions.detail}]`);
        currentAgentPlan.executionLog.push(`[${now.toLocaleTimeString()}] Compliance: Balance Check [${compliance.checks.balance.detail}]`);
        currentAgentPlan.executionLog.push(`[${now.toLocaleTimeString()}] Compliance: Limit Check [${compliance.checks.limit.detail}]`);

        if (!compliance.passed) {
          currentAgentPlan.status = AgentStatus.FAILED;
          currentAgentPlan.executionLog.push(`[${now.toLocaleTimeString()}] Execution aborted: Compliance failure.`);
          return res.json(currentAgentPlan);
        }

        // 2. Lock fees on execution
        if (currentAgentPlan.feeBreakdown) {
          currentAgentPlan.feeBreakdown.isLocked = true;
          currentAgentPlan.feeBreakdown.lockedAt = now.toISOString();
          currentAgentPlan.executionLog.push(`[${now.toLocaleTimeString()}] Execution confirmed. Fees locked at $${currentAgentPlan.feeBreakdown.totalFee.toFixed(2)}`);
        }

        // 3. Capture Final Rate & Execution Result
        const finalRate = market.bid;
        const actualSpread = market.spread;
        const actualSavings = currentAgentPlan.targetWindow.expectedSavings * (0.95 + Math.random() * 0.1); 
        
        currentAgentPlan.executionResult = {
          executionTime: now.toISOString(),
          finalRate,
          actualSpread,
          actualSavings,
          compliancePassed: true,
          ledgerId: `TX-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
          reconciliation: {
            predictedSavings: currentAgentPlan.targetWindow.expectedSavings,
            actualSavings,
            variance: actualSavings - currentAgentPlan.targetWindow.expectedSavings,
            predictedSpread: currentAgentPlan.targetWindow.expectedSpread,
            actualSpread
          }
        };

        // 4. Posting Logic (Mock BigQuery/Ledger)
        const entry: LedgerEntry = {
          id: currentAgentPlan.executionResult.ledgerId,
          timestamp: now.toISOString(),
          pair: market.pair,
          amount: 1000000,
          rate: finalRate,
          fees: currentAgentPlan.feeBreakdown?.totalFee || 0,
          corridor: currentAgentPlan.constraints.corridor,
          status: "SETTLED"
        };
        ledger.push(entry);
        currentAgentPlan.executionLog.push(`[${now.toLocaleTimeString()}] Ledger entry created: ${entry.id}. Posting to BigQuery...`);
        currentAgentPlan.executionLog.push(`[${now.toLocaleTimeString()}] Settlement status: SETTLED`);
        
        // 5. Generate AI Notification
        generateAINotification(currentAgentPlan).then(notif => {
          if (currentAgentPlan) {
            currentAgentPlan.aiNotification = notif;
            currentAgentPlan.status = AgentStatus.COMPLETED;
            currentAgentPlan.executionLog.push(`[${new Date().toLocaleTimeString()}] AI Post-Execution Summary generated.`);
            currentAgentPlan.executionLog.push(`[${new Date().toLocaleTimeString()}] Execution completed successfully. Savings realized: $${actualSavings.toLocaleString()}`);
          }
        });
      }
    }
    
    res.json(currentAgentPlan || { status: AgentStatus.IDLE });
  });

  app.get("/api/ledger", (req, res) => {
    res.json(ledger);
  });

  app.post("/api/agent/stop", (req, res) => {
    currentAgentPlan = null;
    res.json({ status: AgentStatus.IDLE });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

// Deterministic Fee Engine
const calculateDeterministicFees = (corridor: string, amount: number = 1000000): FeeBreakdown => {
  // Deterministic rules
  const tier = "Platinum"; // Mock client tier
  const markupBps = 5; // 0.05%
  const baseMarkup = (amount * markupBps) / 10000;
  
  const corridorFees: Record<string, number> = {
    "US-EU": 250,
    "US-UK": 300,
    "EU-ASIA": 500
  };
  
  const corridorFee = corridorFees[corridor] || 400;
  const bankNetworkFee = 150 + (Math.random() * 50); // Small variable component for simulation
  
  return {
    clientTier: tier,
    baseMarkup,
    corridorFee,
    bankNetworkFee,
    totalFee: baseMarkup + corridorFee + bankNetworkFee,
    isLocked: false
  };
};
