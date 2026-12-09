// Chart-exercise skills (Chart gym, Daily challenge): names, groups, and the lesson that teaches each one.
export const NAMES = {
  trend: "Read the trend", swinglow: "Find swing lows", swinghigh: "Find swing highs", sweep: "Liquidity sweeps",
  wick: "Long wicks", body: "Strong bodies", volume: "Volume spikes",
  rsi: "Read RSI", divergence: "RSI divergence", hiddendiv: "Hidden divergence", emafilter: "EMA trend filter", regime: "Volatility regime", fib: "Fibonacci 61.8%",
  stopatr: "ATR stops", stopsize: "Stop + size", plan: "Plan a trade", noise: "Stop vs noise", rr: "Risk : reward", liq: "Liquidation price", ordertype: "Order types", meanrev: "Range entries",
};
export const GROUPS = {
  "Structure": ["trend", "swinglow", "swinghigh", "sweep"],
  "Candles & volume": ["wick", "body", "volume"],
  "Indicators": ["rsi", "divergence", "hiddendiv", "emafilter", "regime", "fib"],
  "Risk & execution": ["stopatr", "stopsize", "plan", "noise", "rr", "liq", "ordertype", "meanrev"],
};
export const ALL = Object.values(GROUPS).flat();
export const SKILL_LESSON = { trend: "structure", swinglow: "structure", swinghigh: "structure", sweep: "liquidity", wick: "candles", body: "candles",
  volume: "volume", rsi: "momentum", divergence: "momentum", hiddendiv: "momentum", emafilter: "indicators", regime: "volatility", fib: "fibonacci",
  stopatr: "indicators", stopsize: "sizing", plan: "plan", noise: "volatility", rr: "expectancy", liq: "derivatives", ordertype: "ordertypes", meanrev: "meanrev" };
