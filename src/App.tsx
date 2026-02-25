import React, { useState, useEffect } from "react";
import { FXMarketData, OptimizationResult, ExecutionWindow, AgentStatus, AgentPlan, LedgerEntry } from "./types";
import { 
  TrendingDown, 
  TrendingUp, 
  Zap, 
  Clock, 
  ShieldCheck, 
  AlertCircle,
  RefreshCw, 
  BarChart3,
  ChevronRight,
  Info,
  Cpu,
  Activity,
  Settings,
  XCircle,
  CheckCircle2,
  FileText,
  ArrowRightLeft
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line
} from "recharts";
import ReactMarkdown from "react-markdown";

const VolatilityHeatmap = ({ feed }: { feed: FXMarketData[] }) => {
  return (
    <div className="grid grid-cols-5 gap-2">
      {feed.map((data, i) => {
        const intensity = Math.min(data.volatility * 10, 1);
        return (
          <div key={i} className="space-y-1">
            <div 
              className="h-12 rounded-lg transition-all duration-500 flex items-center justify-center text-[10px] font-bold"
              style={{ 
                backgroundColor: `rgba(16, 185, 129, ${intensity + 0.1})`,
                border: `1px solid rgba(16, 185, 129, ${intensity + 0.2})`,
                color: intensity > 0.5 ? '#000' : '#fff'
              }}
            >
              {(data.volatility * 100).toFixed(1)}%
            </div>
            <p className="text-[8px] text-zinc-500 text-center font-mono uppercase">{data.pair.split('/')[0]}</p>
          </div>
        );
      })}
    </div>
  );
};

const MarketCard = ({ data }: { data: FXMarketData | null }) => {
  if (!data) return <div className="h-32 bg-zinc-900 animate-pulse rounded-xl" />;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl shadow-xl"
    >
      <div className="flex justify-between items-start mb-6">
        <div>
          <h3 className="text-zinc-400 text-sm font-medium uppercase tracking-wider">Live Pair</h3>
          <p className="text-3xl font-bold text-white mt-1">{data.pair}</p>
        </div>
        <div className="bg-emerald-500/10 text-emerald-400 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
          <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
          LIVE
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-zinc-800/50 p-4 rounded-xl">
          <p className="text-zinc-500 text-xs mb-1">Bid</p>
          <p className="text-xl font-mono text-white">{data.bid.toFixed(5)}</p>
        </div>
        <div className="bg-zinc-800/50 p-4 rounded-xl">
          <p className="text-zinc-500 text-xs mb-1">Ask</p>
          <p className="text-xl font-mono text-white">{data.ask.toFixed(5)}</p>
        </div>
      </div>

      <div className="mt-6 space-y-3">
        <div className="flex justify-between items-center text-sm">
          <span className="text-zinc-500">Spread</span>
          <span className="text-white font-mono">{(data.spread * 10000).toFixed(2)} pips</span>
        </div>
        <div className="flex justify-between items-center text-sm">
          <span className="text-zinc-500">Volatility</span>
          <span className="text-white font-mono">{(data.volatility * 100).toFixed(2)}%</span>
        </div>
        <div className="flex justify-between items-center text-sm">
          <span className="text-zinc-500">Liquidity</span>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((i) => (
              <div 
                key={i} 
                className={`w-3 h-1 rounded-full ${i <= data.liquidity * 5 ? 'bg-emerald-400' : 'bg-zinc-700'}`} 
              />
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const WindowCard = ({ window, isBest }: { window: ExecutionWindow; isBest?: boolean }) => {
  return (
    <motion.div 
      whileHover={{ scale: 1.02 }}
      className={`p-5 rounded-2xl border transition-all ${
        isBest 
          ? 'bg-emerald-500/5 border-emerald-500/20 shadow-[0_0_20px_rgba(16,185,129,0.05)]' 
          : 'bg-zinc-900 border-zinc-800'
      }`}
    >
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
            isBest ? 'bg-emerald-500 text-white' : 'bg-zinc-800 text-zinc-400'
          }`}>
            {isBest ? <Zap size={20} /> : <Clock size={20} />}
          </div>
          <div>
            <p className="text-xs text-zinc-500 font-medium uppercase tracking-tighter">Window {window.rank}</p>
            <p className="text-lg font-bold text-white">{window.startTime} — {window.endTime}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs text-zinc-500 mb-1">Expected Savings</p>
          <p className={`text-xl font-bold ${isBest ? 'text-emerald-400' : 'text-white'}`}>
            +${window.expectedSavings.toLocaleString()}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="bg-black/20 p-3 rounded-lg">
          <p className="text-[10px] text-zinc-500 uppercase mb-1">Spread Improv.</p>
          <p className="text-sm font-mono text-white">{(window.expectedSpread * 10000).toFixed(2)} pips</p>
        </div>
        <div className="bg-black/20 p-3 rounded-lg">
          <p className="text-[10px] text-zinc-500 uppercase mb-1">Confidence</p>
          <div className="flex items-center gap-2">
            <div className="flex-1 h-1 bg-zinc-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-emerald-400" 
                style={{ width: `${window.confidence * 100}%` }} 
              />
            </div>
            <span className="text-xs font-mono text-white">{(window.confidence * 100).toFixed(0)}%</span>
          </div>
        </div>
      </div>

      <p className="text-xs text-zinc-400 leading-relaxed italic">
        "{window.reasoning}"
      </p>
    </motion.div>
  );
};

export default function App() {
  const [marketData, setMarketData] = useState<FXMarketData | null>(null);
  const [optimization, setOptimization] = useState<OptimizationResult | null>(null);
  const [agentPlan, setAgentPlan] = useState<AgentPlan | null>(null);
  const [ledger, setLedger] = useState<LedgerEntry[]>([]);
  const [marketFeed, setMarketFeed] = useState<FXMarketData[]>([]);
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'optimize' | 'analytics' | 'agent' | 'feed'>('dashboard');
  const [selectedWindowIdx, setSelectedWindowIdx] = useState<number>(0);
  const [windowExplanation, setWindowExplanation] = useState<string>("");
  const [loadingExplanation, setLoadingExplanation] = useState(false);
  const [feePreview, setFeePreview] = useState<any>(null);
  const [selectedCorridor, setSelectedCorridor] = useState<string>("US-EU");
  const [triggering, setTriggering] = useState(false);

  const fetchData = async () => {
    try {
      const marketRes = await fetch("/api/market-status");
      const market = await marketRes.json();
      setMarketData(market);
      
      setHistory(prev => [...prev.slice(-19), {
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        bid: market.bid,
        spread: market.spread * 10000,
        volatility: market.volatility * 100
      }]);
    } catch (e) {
      console.error(e);
    }
  };

  const runOptimization = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/optimize");
      const data = await res.json();
      setOptimization(data);
      setSelectedWindowIdx(0);
      if (data.windows && data.windows.length > 0) {
        fetchWindowExplanation(data.windows[0], data.currentMarket);
        fetchFeePreview("US-EU");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchWindowExplanation = async (window: ExecutionWindow, market: FXMarketData) => {
    setLoadingExplanation(true);
    try {
      const res = await fetch("/api/explain-window", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ window, market })
      });
      const data = await res.json();
      setWindowExplanation(data.explanation);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingExplanation(false);
    }
  };

  const fetchFeePreview = async (corridor: string) => {
    try {
      const res = await fetch("/api/preview-fees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ corridor })
      });
      const data = await res.json();
      setFeePreview(data);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchAgentStatus = async () => {
    try {
      const res = await fetch("/api/agent/status");
      const data = await res.json();
      if (data.status !== AgentStatus.IDLE) {
        setAgentPlan(data);
      } else {
        setAgentPlan(null);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchLedger = async () => {
    try {
      const res = await fetch("/api/ledger");
      const data = await res.json();
      setLedger(data);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchMarketFeed = async () => {
    try {
      const res = await fetch("/api/market-feed");
      const data = await res.json();
      setMarketFeed(data);
    } catch (e) {
      console.error(e);
    }
  };

  const startAgent = async (window: ExecutionWindow) => {
    try {
      const res = await fetch("/api/agent/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ window })
      });
      const data = await res.json();
      setAgentPlan(data);
      setActiveTab('agent');
    } catch (e) {
      console.error(e);
    }
  };

  const stopAgent = async () => {
    try {
      await fetch("/api/agent/stop", { method: "POST" });
      setAgentPlan(null);
    } catch (e) {
      console.error(e);
    }
  };

  const triggerExecution = async () => {
    setTriggering(true);
    try {
      await fetch("/api/agent/trigger", { method: "POST" });
      fetchAgentStatus();
    } catch (e) {
      console.error(e);
    } finally {
      setTriggering(false);
    }
  };

  useEffect(() => {
    fetchData();
    runOptimization();
    fetchAgentStatus();
    fetchLedger();
    fetchMarketFeed();
    const interval = setInterval(() => {
      fetchData();
      fetchAgentStatus();
      fetchLedger();
      fetchMarketFeed();
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-emerald-500/30">
      {/* Market Ticker */}
      <div className="bg-zinc-900 border-b border-zinc-800 h-10 flex items-center overflow-hidden whitespace-nowrap">
        <div className="flex animate-[marquee_30s_linear_infinite] gap-12 px-6">
          {marketFeed.concat(marketFeed).map((item, i) => (
            <div key={i} className="flex items-center gap-3 text-[10px] font-bold">
              <span className="text-zinc-400">{item.pair}</span>
              <span className="text-white font-mono">{item.bid.toFixed(5)}</span>
              <span className={item.volatility > 0.05 ? "text-emerald-400" : "text-red-400"}>
                {item.volatility > 0.05 ? "▲" : "▼"}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Navigation */}
      <nav className="border-b border-zinc-800/50 bg-black/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
              <TrendingDown className="text-black" size={20} />
            </div>
            <h1 className="text-lg font-bold tracking-tight">FX OPTIMIZE <span className="text-emerald-500">AI</span></h1>
          </div>
          <div className="flex items-center gap-6">
            <button 
              onClick={() => setActiveTab('dashboard')}
              className={`text-sm font-medium transition-colors ${activeTab === 'dashboard' ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'} flex items-center gap-2`}
            >
              <Activity size={16} />
              Dashboard
            </button>
            <button 
              onClick={() => setActiveTab('optimize')}
              className={`text-sm font-medium transition-colors ${activeTab === 'optimize' ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
            >
              Execution Optimizer
            </button>
            <button 
              onClick={() => setActiveTab('agent')}
              className={`text-sm font-medium transition-colors ${activeTab === 'agent' ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'} flex items-center gap-2`}
            >
              <Cpu size={16} className={agentPlan ? "text-emerald-400 animate-pulse" : ""} />
              Agent AI
            </button>
            <button 
              onClick={() => setActiveTab('analytics')}
              className={`text-sm font-medium transition-colors ${activeTab === 'analytics' ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'} flex items-center gap-2`}
            >
              <FileText size={16} />
              Ledger
            </button>
            <button 
              onClick={() => setActiveTab('feed')}
              className={`text-sm font-medium transition-colors ${activeTab === 'feed' ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'} flex items-center gap-2`}
            >
              <TrendingUp size={16} />
              Market Feed
            </button>
            <div className="h-4 w-[1px] bg-zinc-800" />
            <button 
              onClick={runOptimization}
              disabled={loading}
              className="bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 p-2 rounded-lg transition-all"
            >
              <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Market Status */}
          <div className="lg:col-span-4 space-y-6">
            <MarketCard data={marketData} />
            
            <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Activity size={18} className="text-zinc-400" />
                  <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-400">Volatility Heatmap</h3>
                </div>
                <span className="text-[10px] text-zinc-500 font-mono">Real-time Index</span>
              </div>
              <VolatilityHeatmap feed={marketFeed} />
            </div>

            <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp size={18} className="text-zinc-400" />
                <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-400">Price Trend</h3>
              </div>
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={history}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                    <XAxis dataKey="time" hide />
                    <YAxis hide domain={['auto', 'auto']} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '8px' }}
                      itemStyle={{ color: '#fff' }}
                    />
                    <Line type="monotone" dataKey="bid" stroke="#fff" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl">
              <div className="flex items-center gap-2 mb-4">
                <BarChart3 size={18} className="text-zinc-400" />
                <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-400">Spread Trend</h3>
              </div>
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={history}>
                    <defs>
                      <linearGradient id="colorSpread" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                    <XAxis dataKey="time" hide />
                    <YAxis hide domain={['auto', 'auto']} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '8px' }}
                      itemStyle={{ color: '#10b981' }}
                    />
                    <Area type="monotone" dataKey="spread" stroke="#10b981" fillOpacity={1} fill="url(#colorSpread)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl">
              <div className="flex items-center gap-2 mb-4">
                <ShieldCheck size={18} className="text-zinc-400" />
                <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-400">Operational Health</h3>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-zinc-500">API Latency</span>
                  <span className="text-xs font-mono text-emerald-400">12ms</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-zinc-500">ML Model Status</span>
                  <span className="text-xs font-mono text-emerald-400">Active</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-zinc-500">Data Integrity</span>
                  <span className="text-xs font-mono text-emerald-400">100%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Main Content Area */}
          <div className="lg:col-span-8 space-y-8">
            {activeTab === 'dashboard' ? (
              <div className="space-y-8">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold">Client Demo Dashboard</h2>
                    <p className="text-zinc-500 text-sm mt-1">Real-time execution optimization & autonomous agent status</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="bg-emerald-500/10 border border-emerald-500/20 px-4 py-2 rounded-xl flex items-center gap-2">
                      <ShieldCheck size={16} className="text-emerald-400" />
                      <span className="text-xs text-emerald-400 font-bold uppercase tracking-wider">Secure Channel</span>
                    </div>
                  </div>
                </div>

                {/* Top Row: Market & Best Window */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-3xl">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-widest">Optimal Execution</h3>
                      <span className="bg-emerald-500 text-black text-[10px] font-black px-2 py-0.5 rounded-full">AI SELECTED</span>
                    </div>
                    {optimization?.windows[0] ? (
                      <div className="space-y-6">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-2xl bg-emerald-500 flex items-center justify-center text-black">
                            <Zap size={24} />
                          </div>
                          <div>
                            <p className="text-2xl font-bold text-white">{optimization.windows[0].startTime} — {optimization.windows[0].endTime}</p>
                            <p className="text-xs text-zinc-500">Confidence: {(optimization.windows[0].confidence * 100).toFixed(0)}%</p>
                          </div>
                        </div>
                        <div className="pt-4 border-t border-zinc-800">
                          <p className="text-xs text-zinc-400 italic leading-relaxed">
                            "{optimization.windows[0].reasoning}"
                          </p>
                        </div>
                        <button 
                          onClick={() => setActiveTab('optimize')}
                          className="w-full bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2"
                        >
                          View All Windows
                          <ChevronRight size={14} />
                        </button>
                      </div>
                    ) : (
                      <div className="h-40 bg-zinc-800/50 animate-pulse rounded-2xl" />
                    )}
                  </div>

                  <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-3xl">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-widest">Fee Breakdown</h3>
                      <span className="text-[10px] text-zinc-500 font-mono">{selectedCorridor} Corridor</span>
                    </div>
                    {feePreview ? (
                      <div className="space-y-4">
                        <div className="flex justify-between text-xs">
                          <span className="text-zinc-500">FX Markup</span>
                          <span className="text-white font-mono">${feePreview.baseMarkup.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-zinc-500">Bank Fees</span>
                          <span className="text-white font-mono">${feePreview.bankNetworkFee.toFixed(2)}</span>
                        </div>
                        <div className="pt-4 border-t border-zinc-800 flex justify-between items-center">
                          <span className="text-sm font-bold text-white">Total Cost</span>
                          <span className="text-xl font-bold text-emerald-400">${feePreview.totalFee.toLocaleString()}</span>
                        </div>
                        <button 
                          onClick={() => setActiveTab('optimize')}
                          className="w-full mt-2 bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold py-3 rounded-xl transition-all"
                        >
                          Adjust Corridor
                        </button>
                      </div>
                    ) : (
                      <div className="h-40 bg-zinc-800/50 animate-pulse rounded-2xl" />
                    )}
                  </div>
                </div>

                {/* Agent Status / Outcome */}
                <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-3xl">
                  <div className="flex items-center justify-between mb-8">
                    <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                      <Cpu size={16} />
                      Execution Outcome & Audit Trail
                    </h3>
                    {agentPlan && (
                      <span className={`text-[10px] font-black px-3 py-1 rounded-full ${
                        agentPlan.status === AgentStatus.COMPLETED ? 'bg-emerald-500 text-black' : 'bg-blue-500 text-white animate-pulse'
                      }`}>
                        {agentPlan.status}
                      </span>
                    )}
                  </div>

                  {!agentPlan ? (
                    <div className="py-12 text-center space-y-4">
                      <div className="w-16 h-16 bg-zinc-800 rounded-2xl flex items-center justify-center mx-auto opacity-50">
                        <Activity size={32} className="text-zinc-500" />
                      </div>
                      <p className="text-zinc-500 text-sm">No active execution. Start an agent to see the audit trail.</p>
                      <button 
                        onClick={() => setActiveTab('optimize')}
                        className="bg-emerald-500 hover:bg-emerald-400 text-black font-bold px-6 py-2 rounded-xl text-xs transition-all"
                      >
                        Start Optimization
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                      <div className="space-y-6">
                        <div className="relative pl-8 space-y-6 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-zinc-800">
                          <AnimatePresence initial={false}>
                            {agentPlan.executionLog.slice(-5).map((log, i) => {
                              const isBreach = log.includes('Breach');
                              const isPrediction = log.includes('Spread prediction');
                              const isDecision = log.includes('Decision');
                              const isSuccess = log.includes('success') || log.includes('Optimal conditions');

                              return (
                                <motion.div 
                                  key={i}
                                  initial={{ opacity: 0, x: -10 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  className="relative"
                                >
                                  <div className={`absolute -left-[27px] top-1 w-4 h-4 rounded-full border-2 border-black z-10 ${
                                    isSuccess ? 'bg-emerald-500' : 
                                    isBreach ? 'bg-red-500' : 
                                    isPrediction ? 'bg-blue-500' :
                                    isDecision ? 'bg-purple-500' : 'bg-zinc-700'
                                  }`} />
                                  <p className={`text-xs leading-relaxed ${
                                    isBreach ? 'text-red-400' : 
                                    isSuccess ? 'text-emerald-400' : 
                                    isDecision ? 'text-purple-300' :
                                    isPrediction ? 'text-blue-300' :
                                    'text-zinc-400'
                                  }`}>
                                    <span className="text-[10px] font-mono opacity-50 mr-2">
                                      {log.match(/\[(.*?)\]/)?.[1] || ""}
                                    </span>
                                    {log.replace(/\[.*?\]\s*/, '')}
                                  </p>
                                </motion.div>
                              );
                            })}
                          </AnimatePresence>
                        </div>
                        <button 
                          onClick={() => setActiveTab('agent')}
                          className="text-emerald-400 text-xs font-bold hover:underline flex items-center gap-2"
                        >
                          View Full Audit Trail
                          <ArrowRightLeft size={12} />
                        </button>
                      </div>

                      <div className="space-y-6">
                        {agentPlan.executionResult ? (
                          <div className="bg-black/30 p-6 rounded-2xl border border-zinc-800">
                            <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest mb-4">Final Execution Result</p>
                            <div className="grid grid-cols-2 gap-6">
                              <div>
                                <p className="text-xs text-zinc-500 mb-1">Final Rate</p>
                                <p className="text-lg font-mono text-white">{agentPlan.executionResult.finalRate.toFixed(5)}</p>
                              </div>
                              <div>
                                <p className="text-xs text-zinc-500 mb-1">Total Savings</p>
                                <p className="text-lg font-bold text-emerald-400">${agentPlan.executionResult.actualSavings.toLocaleString()}</p>
                              </div>
                              <div className="col-span-2 pt-4 border-t border-zinc-800">
                                <p className="text-xs text-zinc-500 mb-1">Execution Time</p>
                                <p className="text-sm text-white">{new Date(agentPlan.executionResult.executionTime).toLocaleString()}</p>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="bg-black/30 p-6 rounded-2xl border border-zinc-800 border-dashed flex flex-col items-center justify-center text-center py-12">
                            <RefreshCw size={24} className="text-zinc-600 animate-spin mb-4" />
                            <p className="text-xs text-zinc-500">Agent is monitoring for optimal entry...</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : activeTab === 'optimize' ? (
              <>
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold">Execution Strategy</h2>
                    <p className="text-zinc-500 text-sm mt-1">AI-driven optimization for $1,000,000 payment volume</p>
                  </div>
                  <div className="bg-zinc-900 border border-zinc-800 px-4 py-2 rounded-xl flex items-center gap-2">
                    <AlertCircle size={16} className="text-amber-500" />
                    <span className="text-xs text-zinc-400">Next update in 45s</span>
                  </div>
                </div>

                {loading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="h-40 bg-zinc-900 animate-pulse rounded-2xl" />
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4">
                    {optimization?.windows.map((window, idx) => (
                      <div 
                        key={idx} 
                        onClick={() => {
                          setSelectedWindowIdx(idx);
                          fetchWindowExplanation(window, optimization.currentMarket);
                        }}
                        className={`cursor-pointer relative overflow-hidden rounded-2xl ${idx === selectedWindowIdx ? 'ring-2 ring-emerald-500 ring-offset-2 ring-offset-black' : ''}`}
                      >
                        {idx === 0 && (
                          <div className="absolute top-0 right-0 bg-emerald-500 text-black text-[10px] font-black px-3 py-1 rounded-bl-xl z-10 flex items-center gap-1">
                            <Zap size={10} fill="currentColor" />
                            AI OPTIMAL
                          </div>
                        )}
                        <WindowCard window={window} isBest={idx === selectedWindowIdx} />
                      </div>
                    ))}
                  </div>
                )}

                <AnimatePresence mode="wait">
                  {optimization && !loading && (
                    <motion.div 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="grid grid-cols-1 lg:grid-cols-2 gap-8"
                    >
                      <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-3xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-10">
                          <Zap size={120} />
                        </div>
                        <div className="relative z-10">
                          <div className="flex items-center gap-2 mb-6">
                            <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center">
                              <Cpu size={16} className="text-emerald-400" />
                            </div>
                            <h3 className="text-lg font-bold">AI Window Reasoning</h3>
                          </div>
                          
                          {loadingExplanation ? (
                            <div className="space-y-3">
                              <div className="h-4 bg-zinc-800 rounded animate-pulse w-full" />
                              <div className="h-4 bg-zinc-800 rounded animate-pulse w-5/6" />
                              <div className="h-4 bg-zinc-800 rounded animate-pulse w-4/6" />
                            </div>
                          ) : (
                            <div className="prose prose-invert max-w-none text-zinc-400 text-sm leading-relaxed">
                              <ReactMarkdown>{windowExplanation || optimization.windows[selectedWindowIdx]?.reasoning}</ReactMarkdown>
                            </div>
                          )}

                          <div className="mt-8 pt-8 border-t border-zinc-800 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <div className="text-center">
                                <p className="text-[10px] text-zinc-500 uppercase tracking-widest mb-1">Expected Savings</p>
                                <p className="text-xl font-bold text-emerald-400">
                                  ${optimization.windows[selectedWindowIdx]?.expectedSavings.toLocaleString()}
                                </p>
                              </div>
                              <div className="w-[1px] h-8 bg-zinc-800" />
                              <div className="text-center">
                                <p className="text-[10px] text-zinc-500 uppercase tracking-widest mb-1">Confidence</p>
                                <p className="text-xl font-bold text-white">
                                  {(optimization.windows[selectedWindowIdx]?.confidence * 100).toFixed(0)}%
                                </p>
                              </div>
                            </div>
                            <button 
                              onClick={() => optimization && startAgent(optimization.windows[selectedWindowIdx])}
                              className="bg-emerald-500 hover:bg-emerald-400 text-black font-bold px-6 py-3 rounded-xl flex items-center gap-2 transition-all group"
                            >
                              Delegate to Agent
                              <Cpu size={18} className="group-hover:rotate-12 transition-transform" />
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-3xl">
                        <div className="flex items-center justify-between mb-6">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center">
                              <ShieldCheck size={16} className="text-emerald-400" />
                            </div>
                            <h3 className="text-lg font-bold">Fee Summary Preview</h3>
                          </div>
                          <select 
                            value={selectedCorridor}
                            onChange={(e) => {
                              setSelectedCorridor(e.target.value);
                              fetchFeePreview(e.target.value);
                            }}
                            className="bg-zinc-800 border border-zinc-700 text-xs rounded-lg px-2 py-1 outline-none focus:ring-1 focus:ring-emerald-500"
                          >
                            <option value="US-EU">US-EU</option>
                            <option value="US-UK">US-UK</option>
                            <option value="EU-ASIA">EU-ASIA</option>
                          </select>
                        </div>
                        
                        {feePreview ? (
                          <div className="space-y-4">
                            <div className="flex justify-between text-sm">
                              <span className="text-zinc-500">Client Tier</span>
                              <span className="text-white font-bold">{feePreview.clientTier}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-zinc-500">FX Markup (5bps)</span>
                              <span className="text-white font-mono">${feePreview.baseMarkup.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-zinc-500">Corridor Fee</span>
                              <span className="text-white font-mono">${feePreview.corridorFee.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-zinc-500">Bank & Network Fees</span>
                              <span className="text-white font-mono">${feePreview.bankNetworkFee.toFixed(2)}</span>
                            </div>
                            <div className="pt-6 border-t border-zinc-800 flex justify-between items-center">
                              <span className="text-base font-bold text-white">Estimated Total Fee</span>
                              <span className="text-2xl font-bold text-emerald-400">${feePreview.totalFee.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                            </div>
                            <p className="text-[10px] text-zinc-500 mt-4 italic">
                              * Fees are deterministic based on client tier and corridor. Final fees locked upon execution.
                            </p>
                          </div>
                        ) : (
                          <div className="h-40 bg-zinc-800/50 animate-pulse rounded-2xl" />
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </>
            ) : activeTab === 'agent' ? (
              <div className="space-y-8">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold flex items-center gap-3">
                      Autonomous Execution Agent
                      {agentPlan && (
                        <span className={`text-xs px-2 py-1 rounded-full animate-pulse ${
                          agentPlan.status === AgentStatus.COMPLETED ? 'bg-emerald-500/10 text-emerald-400' : 'bg-blue-500/10 text-blue-400'
                        }`}>
                          {agentPlan.status}
                        </span>
                      )}
                    </h2>
                    <p className="text-zinc-500 text-sm mt-1">Multi-constraint optimization & adaptive market monitoring</p>
                  </div>
                  <div className="flex items-center gap-3">
                    {agentPlan && agentPlan.status === AgentStatus.MONITORING && (
                      <button 
                        onClick={triggerExecution}
                        disabled={triggering}
                        className="bg-emerald-500 hover:bg-emerald-400 text-black px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all disabled:opacity-50"
                      >
                        <Zap size={16} />
                        Simulate Execution Now
                      </button>
                    )}
                    {agentPlan && (
                      <button 
                        onClick={stopAgent}
                        className="bg-red-500/10 hover:bg-red-500/20 text-red-400 px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all"
                      >
                        <XCircle size={16} />
                        Terminate Agent
                      </button>
                    )}
                  </div>
                </div>

                {!agentPlan ? (
                  <div className="bg-zinc-900 border border-zinc-800 p-12 rounded-3xl text-center space-y-6">
                    <div className="w-20 h-20 bg-zinc-800 rounded-3xl flex items-center justify-center mx-auto">
                      <Cpu size={40} className="text-zinc-500" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold">No Active Agent</h3>
                      <p className="text-zinc-500 max-w-md mx-auto mt-2">
                        Delegate an execution window to the AI Agent to begin autonomous monitoring and adaptive execution.
                      </p>
                    </div>
                    <button 
                      onClick={() => setActiveTab('optimize')}
                      className="bg-white text-black font-bold px-8 py-3 rounded-xl hover:bg-zinc-200 transition-all"
                    >
                      Go to Optimizer
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-6">
                      {/* AI Post-Execution Summary */}
                      {agentPlan.aiNotification && (
                        <motion.div 
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="bg-emerald-500/5 border border-emerald-500/20 p-8 rounded-3xl space-y-6"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center text-black">
                              <Info size={20} />
                            </div>
                            <div>
                              <h3 className="text-lg font-bold text-emerald-400">AI Execution Summary</h3>
                              <p className="text-zinc-500 text-xs">Generated by Gemini 3 Flash</p>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="space-y-2">
                              <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Decision Reasoning</p>
                              <p className="text-sm text-zinc-300 leading-relaxed">{agentPlan.aiNotification.explanation}</p>
                            </div>
                            <div className="space-y-2">
                              <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Savings Performance</p>
                              <p className="text-sm text-zinc-300 leading-relaxed">{agentPlan.aiNotification.savingsSummary}</p>
                            </div>
                            <div className="space-y-2">
                              <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Fee Analysis</p>
                              <p className="text-sm text-zinc-300 leading-relaxed">{agentPlan.aiNotification.feeSummary}</p>
                            </div>
                          </div>

                          <div className="bg-black/40 p-6 rounded-2xl border border-zinc-800/50">
                            <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-3">Client Communication Template</p>
                            <div className="bg-zinc-900/50 p-4 rounded-xl font-mono text-xs text-zinc-400 leading-relaxed border border-zinc-800">
                              {agentPlan.aiNotification.clientTemplate}
                            </div>
                            <button className="mt-4 text-emerald-400 text-xs font-bold flex items-center gap-2 hover:underline">
                              Copy to Clipboard
                            </button>
                          </div>
                        </motion.div>
                      )}

                      {/* Reconciliation Table */}
                      {agentPlan.executionResult && (
                        <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-3xl">
                          <h3 className="text-sm font-bold text-zinc-400 uppercase mb-6 flex items-center gap-2">
                            <Activity size={16} />
                            Execution Reconciliation
                          </h3>
                          <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                              <thead>
                                <tr className="text-zinc-500 border-b border-zinc-800">
                                  <th className="text-left py-3 font-medium">Metric</th>
                                  <th className="text-right py-3 font-medium">Predicted</th>
                                  <th className="text-right py-3 font-medium">Actual</th>
                                  <th className="text-right py-3 font-medium">Variance</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-zinc-800/50">
                                <tr>
                                  <td className="py-4 text-zinc-400">Execution Spread</td>
                                  <td className="text-right font-mono">{(agentPlan.executionResult.reconciliation.predictedSpread * 10000).toFixed(2)} pips</td>
                                  <td className="text-right font-mono">{(agentPlan.executionResult.reconciliation.actualSpread * 10000).toFixed(2)} pips</td>
                                  <td className="text-right font-mono text-emerald-400">
                                    {((agentPlan.executionResult.reconciliation.actualSpread - agentPlan.executionResult.reconciliation.predictedSpread) * 10000).toFixed(2)} pips
                                  </td>
                                </tr>
                                <tr>
                                  <td className="py-4 text-zinc-400">Total Savings</td>
                                  <td className="text-right font-mono">${agentPlan.executionResult.reconciliation.predictedSavings.toLocaleString()}</td>
                                  <td className="text-right font-mono">${agentPlan.executionResult.reconciliation.actualSavings.toLocaleString()}</td>
                                  <td className={`text-right font-mono ${agentPlan.executionResult.reconciliation.variance >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                    ${agentPlan.executionResult.reconciliation.variance.toLocaleString()}
                                  </td>
                                </tr>
                                <tr>
                                  <td className="py-4 text-zinc-400">Final FX Rate</td>
                                  <td className="text-right font-mono">-</td>
                                  <td className="text-right font-mono text-white">{agentPlan.executionResult.finalRate.toFixed(5)}</td>
                                  <td className="text-right font-mono">-</td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}

                      {/* Agent Status Card */}
                      <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-3xl">
                        <div className="flex items-center justify-between mb-8">
                          <div className="flex items-center gap-4">
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                              agentPlan.status === AgentStatus.COMPLETED ? 'bg-emerald-500 text-black' : 'bg-blue-500 text-white animate-pulse'
                            }`}>
                              {agentPlan.status === AgentStatus.COMPLETED ? <CheckCircle2 /> : <Activity />}
                            </div>
                            <div>
                              <p className="text-xs text-zinc-500 uppercase font-bold tracking-widest">Current Status</p>
                              <p className="text-xl font-bold">{agentPlan.status}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-zinc-500 uppercase font-bold tracking-widest">Last Re-evaluation</p>
                            <p className="text-sm font-mono text-white">{new Date(agentPlan.lastReevaluation).toLocaleTimeString()}</p>
                          </div>
                        </div>

                        <div className="space-y-6">
                          <div>
                            <h4 className="text-sm font-bold text-zinc-400 uppercase mb-4 flex items-center gap-2">
                              <Settings size={14} />
                              Active Constraints & Thresholds
                            </h4>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                              <div className="bg-black/30 p-4 rounded-2xl border border-zinc-800">
                                <p className="text-[10px] text-zinc-500 uppercase mb-1">Max Volatility</p>
                                <p className="text-sm font-bold">{(agentPlan.thresholds.maxVolatility * 100).toFixed(1)}%</p>
                              </div>
                              <div className="bg-black/30 p-4 rounded-2xl border border-zinc-800">
                                <p className="text-[10px] text-zinc-500 uppercase mb-1">Min Liquidity</p>
                                <p className="text-sm font-bold">{(agentPlan.thresholds.minLiquidity * 10).toFixed(1)}/10</p>
                              </div>
                              <div className="bg-black/30 p-4 rounded-2xl border border-zinc-800">
                                <p className="text-[10px] text-zinc-500 uppercase mb-1">Cut-off Time</p>
                                <p className="text-sm font-bold">{agentPlan.constraints.cutoffTime}</p>
                              </div>
                              <div className="bg-black/30 p-4 rounded-2xl border border-zinc-800">
                                <p className="text-[10px] text-zinc-500 uppercase mb-1">Preference</p>
                                <p className="text-sm font-bold">{agentPlan.constraints.preference}</p>
                              </div>
                            </div>
                          </div>

                          <div>
                            <h4 className="text-sm font-bold text-zinc-400 uppercase mb-6 flex items-center gap-2">
                              <Clock size={14} />
                              Decision Timeline & Audit Trail
                            </h4>
                            <div className="relative pl-8 space-y-8 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-zinc-800">
                              <AnimatePresence initial={false}>
                                {agentPlan.executionLog.map((log, i) => {
                                  const isBreach = log.includes('Breach');
                                  const isPrediction = log.includes('Spread prediction');
                                  const isDecision = log.includes('Decision');
                                  const isSuccess = log.includes('success') || log.includes('Optimal conditions');
                                  const isCompliance = log.includes('Compliance');

                                  return (
                                    <motion.div 
                                      key={i}
                                      initial={{ opacity: 0, x: -20 }}
                                      animate={{ opacity: 1, x: 0 }}
                                      transition={{ duration: 0.4, ease: "easeOut" }}
                                      className="relative"
                                    >
                                      <div className={`absolute -left-[27px] top-1 w-4 h-4 rounded-full border-2 border-black z-10 ${
                                        isSuccess ? 'bg-emerald-500' : 
                                        isBreach ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]' : 
                                        isPrediction ? 'bg-blue-500' :
                                        isDecision ? 'bg-purple-500' :
                                        isCompliance ? 'bg-blue-400' : 'bg-zinc-700'
                                      }`} />
                                      
                                      <div className={`bg-zinc-900/50 p-4 rounded-xl border transition-colors ${
                                        isBreach ? 'border-red-500/30 bg-red-500/5' : 
                                        isDecision ? 'border-purple-500/30 bg-purple-500/5' :
                                        isPrediction ? 'border-blue-500/30 bg-blue-500/5' :
                                        'border-zinc-800/50'
                                      }`}>
                                        <div className="flex items-center gap-2 mb-1">
                                          {isBreach && <AlertCircle size={12} className="text-red-400" />}
                                          {isPrediction && <Activity size={12} className="text-blue-400" />}
                                          {isDecision && <Cpu size={12} className="text-purple-400" />}
                                          <span className="text-[10px] font-mono text-zinc-500">
                                            {log.match(/\[(.*?)\]/)?.[1] || "EVENT"}
                                          </span>
                                        </div>
                                        <p className={`text-xs leading-relaxed ${
                                          isBreach ? 'text-red-400' : 
                                          isSuccess ? 'text-emerald-400' : 
                                          isDecision ? 'text-purple-300' :
                                          isPrediction ? 'text-blue-300' :
                                          'text-zinc-300'
                                        }`}>
                                          {log.replace(/\[.*?\]\s*/, '')}
                                        </p>
                                      </div>
                                    </motion.div>
                                  );
                                })}
                              </AnimatePresence>
                              {agentPlan.status !== AgentStatus.COMPLETED && agentPlan.status !== AgentStatus.FAILED && (
                                <div className="relative">
                                  <div className="absolute -left-[27px] top-1 w-4 h-4 rounded-full border-2 border-black bg-emerald-500 animate-ping" />
                                  <div className="bg-zinc-900/50 p-4 rounded-xl border border-zinc-800/50 border-dashed">
                                    <p className="text-xs text-emerald-400 animate-pulse">Monitoring market conditions...</p>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-3xl">
                        <h3 className="text-sm font-bold text-zinc-400 uppercase mb-6">Target Window</h3>
                        <WindowCard window={agentPlan.targetWindow} isBest />
                        <div className="mt-6 p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl">
                          <p className="text-xs text-zinc-400 leading-relaxed">
                            The agent is autonomously waiting for the optimal micro-structure alignment within this window.
                          </p>
                        </div>
                      </div>

                      <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-3xl">
                        <div className="flex items-center justify-between mb-6">
                          <h3 className="text-sm font-bold text-zinc-400 uppercase">Deterministic Fee Engine</h3>
                          {agentPlan.feeBreakdown?.isLocked && (
                            <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded-full">
                              <ShieldCheck size={10} />
                              LOCKED
                            </div>
                          )}
                        </div>
                        
                        <div className="space-y-4">
                          <div className="flex justify-between text-xs">
                            <span className="text-zinc-500">Client Tier ({agentPlan.feeBreakdown?.clientTier})</span>
                            <span className="text-white font-mono">Applied</span>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span className="text-zinc-500">FX Markup (5bps)</span>
                            <span className="text-white font-mono">${agentPlan.feeBreakdown?.baseMarkup.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span className="text-zinc-500">Corridor Fee ({agentPlan.constraints.corridor})</span>
                            <span className="text-white font-mono">${agentPlan.feeBreakdown?.corridorFee.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span className="text-zinc-500">Bank & Network Fees</span>
                            <span className="text-white font-mono">${agentPlan.feeBreakdown?.bankNetworkFee.toFixed(2)}</span>
                          </div>
                          <div className="pt-4 border-t border-zinc-800 flex justify-between items-center">
                            <span className="text-sm font-bold text-white">Total Transparent Fee</span>
                            <span className="text-lg font-bold text-emerald-400">${agentPlan.feeBreakdown?.totalFee.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                          </div>
                        </div>
                      </div>

                      <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-3xl">
                        <h3 className="text-sm font-bold text-zinc-400 uppercase mb-4">Autonomous Logic</h3>
                        <div className="space-y-4">
                          <div className="flex gap-3">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5" />
                            <p className="text-xs text-zinc-400">Continuous order book depth monitoring</p>
                          </div>
                          <div className="flex gap-3">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5" />
                            <p className="text-xs text-zinc-400">Real-time volatility threshold validation</p>
                          </div>
                          <div className="flex gap-3">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5" />
                            <p className="text-xs text-zinc-400">Adaptive re-optimization on trend shift</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : activeTab === 'feed' ? (
              <div className="space-y-8">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold">Global Market Feed</h2>
                    <p className="text-zinc-500 text-sm mt-1">Real-time institutional liquidity and volatility metrics</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {marketFeed.map((item) => (
                    <motion.div 
                      key={item.pair}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-zinc-900 border border-zinc-800 p-6 rounded-3xl space-y-4"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-lg font-bold">{item.pair}</span>
                        <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
                          {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-black/30 p-3 rounded-xl border border-zinc-800/50">
                          <p className="text-[10px] text-zinc-500 uppercase mb-1">Bid</p>
                          <p className="text-lg font-mono">{item.bid.toFixed(5)}</p>
                        </div>
                        <div className="bg-black/30 p-3 rounded-xl border border-zinc-800/50">
                          <p className="text-[10px] text-zinc-500 uppercase mb-1">Ask</p>
                          <p className="text-lg font-mono">{item.ask.toFixed(5)}</p>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs">
                          <span className="text-zinc-500">Volatility</span>
                          <span className="text-white">{(item.volatility * 100).toFixed(2)}%</span>
                        </div>
                        <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${item.volatility * 100}%` }}
                            className="h-full bg-blue-500"
                          />
                        </div>
                      </div>
                      <div className="flex justify-between items-center pt-2">
                        <span className="text-[10px] text-zinc-500 uppercase font-bold">Liquidity Depth</span>
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map((i) => (
                            <div 
                              key={i} 
                              className={`w-2 h-2 rounded-full ${i <= item.liquidity * 5 ? 'bg-emerald-400' : 'bg-zinc-800'}`} 
                            />
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            ) : activeTab === 'analytics' ? (
              <div className="space-y-8">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold">Transaction Ledger</h2>
                    <p className="text-zinc-500 text-sm mt-1">Real-time posting and settlement status (BigQuery Simulated)</p>
                  </div>
                </div>

                <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-zinc-800/50 text-zinc-400">
                        <th className="text-left p-4 font-medium">Transaction ID</th>
                        <th className="text-left p-4 font-medium">Timestamp</th>
                        <th className="text-left p-4 font-medium">Pair</th>
                        <th className="text-right p-4 font-medium">Amount</th>
                        <th className="text-right p-4 font-medium">Rate</th>
                        <th className="text-right p-4 font-medium">Fees</th>
                        <th className="text-center p-4 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/50">
                      {ledger.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="p-12 text-center text-zinc-500">
                            No settled transactions found in ledger.
                          </td>
                        </tr>
                      ) : (
                        ledger.map((entry) => (
                          <tr key={entry.id} className="hover:bg-white/5 transition-colors">
                            <td className="p-4 font-mono text-xs text-emerald-400">{entry.id}</td>
                            <td className="p-4 text-zinc-400">{new Date(entry.timestamp).toLocaleString()}</td>
                            <td className="p-4 font-bold">{entry.pair}</td>
                            <td className="p-4 text-right font-mono">${entry.amount.toLocaleString()}</td>
                            <td className="p-4 text-right font-mono">{entry.rate.toFixed(5)}</td>
                            <td className="p-4 text-right font-mono">${entry.fees.toFixed(2)}</td>
                            <td className="p-4 text-center">
                              <span className="bg-emerald-500/10 text-emerald-400 px-2 py-1 rounded-full text-[10px] font-bold">
                                {entry.status}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl">
                    <h3 className="text-sm font-bold text-zinc-400 uppercase mb-6">Volatility Forecast</h3>
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={history}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                          <XAxis dataKey="time" hide />
                          <YAxis hide />
                          <Tooltip 
                            contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '8px' }}
                          />
                          <Line type="monotone" dataKey="volatility" stroke="#3b82f6" strokeWidth={2} dot={false} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                  <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl">
                    <h3 className="text-sm font-bold text-zinc-400 uppercase mb-6">Liquidity Depth</h3>
                    <div className="space-y-6">
                      {[
                        { bank: "J.P. Morgan", depth: 0.9, latency: "4ms" },
                        { bank: "Goldman Sachs", depth: 0.75, latency: "6ms" },
                        { bank: "HSBC", depth: 0.85, latency: "5ms" },
                        { bank: "Citibank", depth: 0.6, latency: "8ms" },
                      ].map((lp, i) => (
                        <div key={i} className="space-y-2">
                          <div className="flex justify-between text-xs">
                            <span className="text-white font-medium">{lp.bank}</span>
                            <span className="text-zinc-500">{lp.latency}</span>
                          </div>
                          <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${lp.depth * 100}%` }}
                              className="h-full bg-blue-500"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-3xl">
                  <h3 className="text-lg font-bold mb-6">Market Microstructure Insights</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                      <div className="text-amber-400 flex items-center gap-2">
                        <AlertCircle size={16} />
                        <span className="text-xs font-bold uppercase">Mean Reversion</span>
                      </div>
                      <p className="text-sm text-zinc-400">High probability of spread tightening in the next 15 minutes as volatility subsides.</p>
                    </div>
                    <div className="space-y-2">
                      <div className="text-emerald-400 flex items-center gap-2">
                        <TrendingUp size={16} />
                        <span className="text-xs font-bold uppercase">Liquidity Surge</span>
                      </div>
                      <p className="text-sm text-zinc-400">Institutional flow detected in EUR/USD pairs, increasing depth at top-of-book.</p>
                    </div>
                    <div className="space-y-2">
                      <div className="text-blue-400 flex items-center gap-2">
                        <BarChart3 size={16} />
                        <span className="text-xs font-bold uppercase">Skew Analysis</span>
                      </div>
                      <p className="text-sm text-zinc-400">Slight bullish skew observed in order book imbalance, favoring bid-side execution.</p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl">
                    <h3 className="text-sm font-bold text-zinc-400 uppercase mb-6">Volatility Forecast</h3>
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={history}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                          <XAxis dataKey="time" hide />
                          <YAxis hide />
                          <Tooltip 
                            contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '8px' }}
                          />
                          <Line type="monotone" dataKey="volatility" stroke="#3b82f6" strokeWidth={2} dot={false} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                  <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl">
                    <h3 className="text-sm font-bold text-zinc-400 uppercase mb-6">Liquidity Depth</h3>
                    <div className="space-y-6">
                      {[
                        { bank: "J.P. Morgan", depth: 0.9, latency: "4ms" },
                        { bank: "Goldman Sachs", depth: 0.75, latency: "6ms" },
                        { bank: "HSBC", depth: 0.85, latency: "5ms" },
                        { bank: "Citibank", depth: 0.6, latency: "8ms" },
                      ].map((lp, i) => (
                        <div key={i} className="space-y-2">
                          <div className="flex justify-between text-xs">
                            <span className="text-white font-medium">{lp.bank}</span>
                            <span className="text-zinc-500">{lp.latency}</span>
                          </div>
                          <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${lp.depth * 100}%` }}
                              className="h-full bg-blue-500"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-3xl">
                  <h3 className="text-lg font-bold mb-6">Market Microstructure Insights</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                      <div className="text-amber-400 flex items-center gap-2">
                        <AlertCircle size={16} />
                        <span className="text-xs font-bold uppercase">Mean Reversion</span>
                      </div>
                      <p className="text-sm text-zinc-400">High probability of spread tightening in the next 15 minutes as volatility subsides.</p>
                    </div>
                    <div className="space-y-2">
                      <div className="text-emerald-400 flex items-center gap-2">
                        <TrendingUp size={16} />
                        <span className="text-xs font-bold uppercase">Liquidity Surge</span>
                      </div>
                      <p className="text-sm text-zinc-400">Institutional flow detected in EUR/USD pairs, increasing depth at top-of-book.</p>
                    </div>
                    <div className="space-y-2">
                      <div className="text-blue-400 flex items-center gap-2">
                        <BarChart3 size={16} />
                        <span className="text-xs font-bold uppercase">Skew Analysis</span>
                      </div>
                      <p className="text-sm text-zinc-400">Slight bullish skew observed in order book imbalance, favoring bid-side execution.</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-800/50 py-12 mt-12 bg-zinc-950">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-3 opacity-50">
            <TrendingDown size={20} />
            <span className="text-sm font-bold tracking-tight">FX OPTIMIZE AI</span>
          </div>
          <div className="flex gap-8 text-xs text-zinc-500 font-medium uppercase tracking-widest">
            <a href="#" className="hover:text-white transition-colors">Documentation</a>
            <a href="#" className="hover:text-white transition-colors">API Reference</a>
            <a href="#" className="hover:text-white transition-colors">Security</a>
            <a href="#" className="hover:text-white transition-colors">Compliance</a>
          </div>
          <p className="text-[10px] text-zinc-600 uppercase tracking-widest">
            © 2026 QUANTUM PAYMENTS INC. ALL RIGHTS RESERVED.
          </p>
        </div>
      </footer>
    </div>
  );
}
