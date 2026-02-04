import { useState, useMemo, useEffect, useCallback } from "react";

// ─────────────────────────────────────────────────────────────────
// MASTER STOCK UNIVERSE
// ─────────────────────────────────────────────────────────────────
const UNIVERSE = [
  { ticker:"NVDA", name:"Nvidia",            region:"US",   sector:"Tech",       instOwn:72.1, avgDailyVol:9200,  shareCountTrend:-8.2, passiveOwn:58, buybackYield:1.2, freeFloat:83, indexAdded:true,  peRatio:68, topIndices:["SP500","NDX100"], initPrice:138.07 },
  { ticker:"AAPL", name:"Apple",             region:"US",   sector:"Tech",       instOwn:78.5, avgDailyVol:11500, shareCountTrend:-3.8, passiveOwn:61, buybackYield:3.1, freeFloat:99, indexAdded:false, peRatio:31, topIndices:["SP500","NDX100"], initPrice:229.04 },
  { ticker:"MSFT", name:"Microsoft",         region:"US",   sector:"Tech",       instOwn:75.2, avgDailyVol:8800,  shareCountTrend:-1.1, passiveOwn:59, buybackYield:1.8, freeFloat:98, indexAdded:false, peRatio:34, topIndices:["SP500","NDX100"], initPrice:416.52 },
  { ticker:"GOOGL",name:"Alphabet",          region:"US",   sector:"Tech",       instOwn:71.0, avgDailyVol:7200,  shareCountTrend:-2.5, passiveOwn:55, buybackYield:2.4, freeFloat:88, indexAdded:false, peRatio:24, topIndices:["SP500","NDX100"], initPrice:191.93 },
  { ticker:"AMZN", name:"Amazon",            region:"US",   sector:"Tech",       instOwn:73.8, avgDailyVol:9100,  shareCountTrend:0.4,  passiveOwn:57, buybackYield:0.0, freeFloat:95, indexAdded:false, peRatio:44, topIndices:["SP500","NDX100"], initPrice:229.79 },
  { ticker:"META", name:"Meta Platforms",    region:"US",   sector:"Tech",       instOwn:70.5, avgDailyVol:5600,  shareCountTrend:-3.2, passiveOwn:54, buybackYield:2.9, freeFloat:61, indexAdded:false, peRatio:26, topIndices:["SP500","NDX100"], initPrice:609.41 },
  { ticker:"AVGO", name:"Broadcom",          region:"US",   sector:"Tech",       instOwn:74.3, avgDailyVol:3200,  shareCountTrend:-0.8, passiveOwn:56, buybackYield:1.5, freeFloat:82, indexAdded:false, peRatio:55, topIndices:["SP500","NDX100"], initPrice:177.68 },
  { ticker:"AMD",  name:"AMD",               region:"US",   sector:"Tech",       instOwn:71.6, avgDailyVol:4100,  shareCountTrend:1.8,  passiveOwn:53, buybackYield:0.8, freeFloat:93, indexAdded:false, peRatio:48, topIndices:["SP500","NDX100"], initPrice:143.24 },
  { ticker:"AMAT", name:"Applied Materials", region:"US",   sector:"Tech",       instOwn:76.0, avgDailyVol:1800,  shareCountTrend:-4.1, passiveOwn:58, buybackYield:2.7, freeFloat:96, indexAdded:false, peRatio:23, topIndices:["SP500","NDX100"], initPrice:175.89 },
  { ticker:"KLAC", name:"KLA Corp",          region:"US",   sector:"Tech",       instOwn:75.5, avgDailyVol:1100,  shareCountTrend:-3.6, passiveOwn:60, buybackYield:2.2, freeFloat:97, indexAdded:false, peRatio:32, topIndices:["SP500","NDX100"], initPrice:591.02 },
  { ticker:"LRCX", name:"Lam Research",      region:"US",   sector:"Tech",       instOwn:74.8, avgDailyVol:1500,  shareCountTrend:-5.0, passiveOwn:57, buybackYield:2.8, freeFloat:95, indexAdded:false, peRatio:28, topIndices:["SP500","NDX100"], initPrice:744.13 },
  { ticker:"ORCL", name:"Oracle",            region:"US",   sector:"Tech",       instOwn:69.2, avgDailyVol:3400,  shareCountTrend:-2.0, passiveOwn:52, buybackYield:1.9, freeFloat:87, indexAdded:false, peRatio:36, topIndices:["SP500","NDX100"], initPrice:167.44 },
  { ticker:"ADBE", name:"Adobe",             region:"US",   sector:"Tech",       instOwn:73.1, avgDailyVol:2900,  shareCountTrend:-2.8, passiveOwn:56, buybackYield:2.1, freeFloat:99, indexAdded:false, peRatio:30, topIndices:["SP500","NDX100"], initPrice:388.12 },
  { ticker:"CRM",  name:"Salesforce",        region:"US",   sector:"Tech",       instOwn:71.9, avgDailyVol:2600,  shareCountTrend:0.9,  passiveOwn:54, buybackYield:0.6, freeFloat:94, indexAdded:false, peRatio:40, topIndices:["SP500","NDX100"], initPrice:268.77 },
  { ticker:"NOW",  name:"ServiceNow",        region:"US",   sector:"Tech",       instOwn:78.4, avgDailyVol:2100,  shareCountTrend:-0.5, passiveOwn:60, buybackYield:0.4, freeFloat:82, indexAdded:true,  peRatio:58, topIndices:["SP500","NDX100"], initPrice:1019.50 },
  { ticker:"INTU", name:"Intuit",            region:"US",   sector:"Tech",       instOwn:74.2, avgDailyVol:1900,  shareCountTrend:1.2,  passiveOwn:57, buybackYield:0.7, freeFloat:91, indexAdded:false, peRatio:52, topIndices:["SP500","NDX100"], initPrice:585.33 },
  { ticker:"NFLX", name:"Netflix",           region:"US",   sector:"Consumer",   instOwn:72.8, avgDailyVol:2200,  shareCountTrend:-2.6, passiveOwn:55, buybackYield:2.3, freeFloat:96, indexAdded:false, peRatio:42, topIndices:["SP500","NDX100"], initPrice:1033.80 },
  { ticker:"UBER", name:"Uber",              region:"US",   sector:"Consumer",   instOwn:70.1, avgDailyVol:4500,  shareCountTrend:2.1,  passiveOwn:51, buybackYield:0.0, freeFloat:88, indexAdded:true,  peRatio:38, topIndices:["SP500","NDX100"], initPrice:149.62 },
  { ticker:"ABNB", name:"Airbnb",            region:"US",   sector:"Consumer",   instOwn:71.5, avgDailyVol:2800,  shareCountTrend:-1.9, passiveOwn:53, buybackYield:1.4, freeFloat:79, indexAdded:true,  peRatio:29, topIndices:["SP500","NDX100"], initPrice:131.15 },
  { ticker:"V",    name:"Visa",              region:"US",   sector:"Payments",   instOwn:76.3, avgDailyVol:3100,  shareCountTrend:-3.9, passiveOwn:59, buybackYield:2.5, freeFloat:98, indexAdded:false, peRatio:32, topIndices:["SP500","NDX100"], initPrice:320.41 },
  { ticker:"MA",   name:"Mastercard",        region:"US",   sector:"Payments",   instOwn:77.0, avgDailyVol:2700,  shareCountTrend:-4.2, passiveOwn:60, buybackYield:2.6, freeFloat:97, indexAdded:false, peRatio:35, topIndices:["SP500","NDX100"], initPrice:467.22 },
  { ticker:"PYPL", name:"PayPal",            region:"US",   sector:"Payments",   instOwn:70.8, avgDailyVol:3900,  shareCountTrend:-1.5, passiveOwn:52, buybackYield:1.1, freeFloat:92, indexAdded:false, peRatio:22, topIndices:["SP500","NDX100"], initPrice:82.47 },
  { ticker:"LLY",  name:"Eli Lilly",         region:"US",   sector:"Healthcare", instOwn:78.9, avgDailyVol:4200,  shareCountTrend:-0.7, passiveOwn:60, buybackYield:0.5, freeFloat:84, indexAdded:false, peRatio:58, topIndices:["SP500","NDX100"], initPrice:761.90 },
  { ticker:"UNH",  name:"UnitedHealth",      region:"US",   sector:"Healthcare", instOwn:74.5, avgDailyVol:3500,  shareCountTrend:-1.3, passiveOwn:57, buybackYield:1.0, freeFloat:95, indexAdded:false, peRatio:26, topIndices:["SP500","NDX100"], initPrice:531.78 },
  { ticker:"TMO",  name:"Thermo Fisher",     region:"US",   sector:"Healthcare", instOwn:75.1, avgDailyVol:1600,  shareCountTrend:0.6,  passiveOwn:58, buybackYield:0.3, freeFloat:93, indexAdded:false, peRatio:28, topIndices:["SP500","NDX100"], initPrice:590.45 },
  { ticker:"ISRG", name:"Intuitive Surgical",region:"US",   sector:"Healthcare", instOwn:72.4, avgDailyVol:1200,  shareCountTrend:0.3,  passiveOwn:55, buybackYield:0.0, freeFloat:81, indexAdded:false, peRatio:64, topIndices:["SP500","NDX100"], initPrice:387.56 },
  { ticker:"GE",   name:"GE Aerospace",      region:"US",   sector:"Industrial", instOwn:73.6, avgDailyVol:2400,  shareCountTrend:-2.1, passiveOwn:56, buybackYield:1.6, freeFloat:90, indexAdded:true,  peRatio:30, topIndices:["SP500"],          initPrice:195.11 },
  { ticker:"CAT",  name:"Caterpillar",       region:"US",   sector:"Industrial", instOwn:71.2, avgDailyVol:2100,  shareCountTrend:-3.3, passiveOwn:54, buybackYield:2.0, freeFloat:96, indexAdded:false, peRatio:22, topIndices:["SP500"],          initPrice:369.88 },
  { ticker:"TSLA", name:"Tesla",             region:"US",   sector:"Auto",       instOwn:52.3, avgDailyVol:12000, shareCountTrend:1.5,  passiveOwn:42, buybackYield:0.0, freeFloat:79, indexAdded:true,  peRatio:72, topIndices:["SP500","NDX100"], initPrice:403.84 },
  // ── International ──
  { ticker:"TSM",  name:"TSMC",              region:"Intl", sector:"Tech",       instOwn:73.5, avgDailyVol:3800,  shareCountTrend:-0.4, passiveOwn:55, buybackYield:1.7, freeFloat:76, indexAdded:false, peRatio:22, topIndices:["SP500","MSCI"],   initPrice:189.14 },
  { ticker:"ASML", name:"ASML Holding",      region:"Intl", sector:"Tech",       instOwn:74.8, avgDailyVol:1400,  shareCountTrend:-2.9, passiveOwn:56, buybackYield:2.3, freeFloat:94, indexAdded:false, peRatio:38, topIndices:["NDX100","MSCI"],  initPrice:645.22 },
  { ticker:"SAP",  name:"SAP SE",            region:"Intl", sector:"Tech",       instOwn:71.3, avgDailyVol:2100,  shareCountTrend:-1.8, passiveOwn:53, buybackYield:1.4, freeFloat:92, indexAdded:false, peRatio:32, topIndices:["MSCI"],           initPrice:298.77 },
  { ticker:"NVO",  name:"Novo Nordisk",      region:"Intl", sector:"Healthcare", instOwn:76.1, avgDailyVol:3200,  shareCountTrend:-0.9, passiveOwn:57, buybackYield:0.8, freeFloat:70, indexAdded:false, peRatio:40, topIndices:["MSCI"],           initPrice:549.33 },
  { ticker:"AZN",  name:"AstraZeneca",       region:"Intl", sector:"Healthcare", instOwn:72.9, avgDailyVol:2500,  shareCountTrend:0.1,  passiveOwn:54, buybackYield:0.5, freeFloat:91, indexAdded:false, peRatio:24, topIndices:["MSCI"],           initPrice:67.18 },
  { ticker:"NVS",  name:"Novartis",          region:"Intl", sector:"Healthcare", instOwn:73.4, avgDailyVol:2800,  shareCountTrend:-2.4, passiveOwn:55, buybackYield:1.9, freeFloat:89, indexAdded:false, peRatio:21, topIndices:["MSCI"],           initPrice:100.44 },
  { ticker:"TM",   name:"Toyota",            region:"Intl", sector:"Auto",       instOwn:68.2, avgDailyVol:3400,  shareCountTrend:0.8,  passiveOwn:50, buybackYield:0.6, freeFloat:85, indexAdded:false, peRatio:12, topIndices:["MSCI"],           initPrice:182.56 },
  { ticker:"SONY", name:"Sony Group",        region:"Intl", sector:"Consumer",   instOwn:69.7, avgDailyVol:1900,  shareCountTrend:-1.1, passiveOwn:51, buybackYield:0.9, freeFloat:82, indexAdded:false, peRatio:18, topIndices:["MSCI"],           initPrice:78.91 },
  { ticker:"SHEL", name:"Shell",             region:"Intl", sector:"Energy",     instOwn:70.4, avgDailyVol:4100,  shareCountTrend:-4.5, passiveOwn:53, buybackYield:3.2, freeFloat:97, indexAdded:false, peRatio:14, topIndices:["MSCI"],           initPrice:60.22 },
  { ticker:"BABA", name:"Alibaba",           region:"Intl", sector:"Tech",       instOwn:55.8, avgDailyVol:5200,  shareCountTrend:3.1,  passiveOwn:38, buybackYield:0.2, freeFloat:72, indexAdded:false, peRatio:10, topIndices:["MSCI"],           initPrice:113.55 },
  { ticker:"LVMH", name:"LVMH",             region:"Intl", sector:"Consumer",   instOwn:74.0, avgDailyVol:1800,  shareCountTrend:-1.5, passiveOwn:56, buybackYield:1.1, freeFloat:59, indexAdded:false, peRatio:25, topIndices:["MSCI"],           initPrice:761.45 },
  { ticker:"INFY", name:"Infosys",           region:"Intl", sector:"Tech",       instOwn:65.3, avgDailyVol:2200,  shareCountTrend:-0.6, passiveOwn:48, buybackYield:1.3, freeFloat:84, indexAdded:true,  peRatio:26, topIndices:["MSCI"],           initPrice:32.18 },
  { ticker:"SHOP", name:"Shopify",           region:"Intl", sector:"Tech",       instOwn:71.8, avgDailyVol:3100,  shareCountTrend:2.3,  passiveOwn:54, buybackYield:0.0, freeFloat:86, indexAdded:true,  peRatio:55, topIndices:["MSCI"],           initPrice:127.44 },
  // ── Excluded by design ──
  { ticker:"XOM",  name:"ExxonMobil",        region:"US",   sector:"Energy",     instOwn:73.0, avgDailyVol:5800,  shareCountTrend:-1.0, passiveOwn:56, buybackYield:2.8, freeFloat:99, indexAdded:false, peRatio:15, topIndices:["SP500"],          initPrice:104.50 },
  { ticker:"PFE",  name:"Pfizer",            region:"US",   sector:"Healthcare", instOwn:64.1, avgDailyVol:4200,  shareCountTrend:5.2,  passiveOwn:49, buybackYield:0.0, freeFloat:98, indexAdded:false, peRatio:45, topIndices:["SP500"],          initPrice:26.77 },
];

// ─────────────────────────────────────────────
// SCREENING ENGINE
// ─────────────────────────────────────────────
const EXCLUDED_SECTORS = ["Energy", "Materials"];
const EXCLUDED_CHINESE_ADR = ["BABA"];

function applyTier1(stock) {
  const flags = [];
  if (stock.instOwn < 70) flags.push("Inst. ownership <70%");
  if (stock.avgDailyVol < 100) flags.push("ADV <$100M");
  if (stock.shareCountTrend > 2) flags.push("Dilution >2% (3yr)");
  if (EXCLUDED_SECTORS.includes(stock.sector)) flags.push(`Excluded sector: ${stock.sector}`);
  if (EXCLUDED_CHINESE_ADR.includes(stock.ticker)) flags.push("Chinese ADR exclusion");
  return { passes: flags.length === 0, flags };
}

function scoreTier2(stock) {
  let score = 0;
  const breakdown = [];
  if (stock.topIndices.length >= 2) { score += 3; breakdown.push("+3 Multi-index"); }
  if (stock.passiveOwn > 50)        { score += 2; breakdown.push("+2 Passive >50%"); }
  if (stock.buybackYield >= 2)      { score += 2; breakdown.push("+2 Buyback ≥2%"); }
  if (stock.freeFloat < 80)         { score += 1; breakdown.push("+1 Float <80%"); }
  if (stock.indexAdded)             { score += 1; breakdown.push("+1 Recent index add"); }
  return { score, breakdown };
}

function screenAll() {
  return UNIVERSE.map(s => ({ ...s, ...applyTier1(s), ...scoreTier2(s) }));
}

function buildPortfolio(screened) {
  const passed = screened.filter(s => s.passes).sort((a, b) => b.score - a.score);
  const us   = passed.filter(s => s.region === "US").slice(0, 28);
  const intl = passed.filter(s => s.region === "Intl").slice(0, 12);
  return { us, intl, total: [...us, ...intl] };
}

// ─────────────────────────────────────────────
// SHARED UI UTILS
// ─────────────────────────────────────────────
const TABS = ["Portfolio", "Rebalance", "Circuit Breaker", "IMH Analysis", "Screener", "Exclusions"];

const mono = "'IBM Plex Mono', monospace";
const sans = "'IBM Plex Sans', system-ui, sans-serif";

const scoreColor = s => s >= 7 ? "#4ade80" : s >= 5 ? "#a3e635" : s >= 3 ? "#facc15" : "#fb923c";
const tierBadge  = s => s >= 7 ? { label:"A", bg:"#166534", text:"#4ade80" }
                      : s >= 5 ? { label:"B", bg:"#3f3f46", text:"#a3e635" }
                      : s >= 3 ? { label:"C", bg:"#451a03", text:"#facc15" }
                               : { label:"D", bg:"#7c2d12", text:"#fb923c" };

const Label = ({ children, style={} }) => (
  <div style={{ color:"#52525b", fontSize:9, letterSpacing:1.5, textTransform:"uppercase", fontFamily:mono, marginBottom:4, ...style }}>{children}</div>
);

const Muted = ({ children, style={} }) => (
  <div style={{ color:"#71717a", fontSize:11, fontFamily:mono, ...style }}>{children}</div>
);

// ─────────────────────────────────────────────
// FINNHUB DATA LAYER
// ─────────────────────────────────────────────
const FINNHUB_BASE = "https://finnhub.io/api/v1/quote";

async function fetchOne(symbol, token) {
  try {
    const res = await fetch(`${FINNHUB_BASE}?symbol=${symbol}&token=${token}`);
    if (!res.ok) return null;
    const d   = await res.json();
    if (!d.c) return null;
    return { price: d.c, pe: d.pe || null };
  } catch { return null; }
}

async function fetchAll(tickers, token) {
  return Promise.all(tickers.map(async t => ({ ticker: t, data: await fetchOne(t, token) })));
}

function DataConnector({ apiKey, setApiKey, connected, setConnected, livePrices, fetchStatus, lastFetched, onFetch }) {
  const [inputVal, setInputVal] = useState(apiKey);

  const handleConnect = () => {
    const trimmed = inputVal.trim();
    if (!trimmed) return;
    setApiKey(trimmed);
    setConnected(true);
  };
  const handleDisconnect = () => { setConnected(false); setApiKey(""); setInputVal(""); };

  useEffect(() => { if (connected && apiKey) onFetch(); }, [connected]);

  const fetched = Object.keys(livePrices).length;

  return (
    <div style={{ background:"#16161a", border:"1px solid #27272a", borderRadius:8, padding:"12px 16px", marginBottom:20 }}>
      <div style={{ display:"flex", alignItems:"center", gap:12, flexWrap:"wrap" }}>
        <div style={{ display:"flex", alignItems:"center", gap:6 }}>
          <div style={{ width:8, height:8, borderRadius:"50%", background: connected ? (fetchStatus==="loading"?"#facc15":"#4ade80") : "#3f3f46", boxShadow: connected && fetchStatus!=="loading" ? "0 0 6px #4ade8088" : "none" }} />
          <span style={{ color:"#52525b", fontSize:10, fontFamily:mono, letterSpacing:1.5, textTransform:"uppercase" }}>
            {connected ? (fetchStatus === "loading" ? "Fetching…" : fetched > 0 ? `Live · ${fetched} prices` : "Connected") : "Manual Mode"}
          </span>
        </div>
        {!connected ? (
          <>
            <input placeholder="Finnhub API key" value={inputVal} onChange={e => setInputVal(e.target.value)} onKeyDown={e => { if (e.key === "Enter") handleConnect(); }}
              style={{ flex:1, minWidth:180, maxWidth:260, background:"#0f0f11", border:"1px solid #3f3f46", borderRadius:4, color:"#e4e4e7", fontSize:12, fontFamily:mono, padding:"5px 10px", outline:"none" }} />
            <button onClick={handleConnect} style={{ background:"#4ade80", color:"#0f0f11", border:"none", borderRadius:4, padding:"5px 14px", fontSize:11, fontWeight:700, fontFamily:mono, cursor:"pointer" }}>CONNECT</button>
            <span style={{ color:"#3f3f46", fontSize:10, fontFamily:mono }}>Free key at finnhub.io · 60 req/min</span>
          </>
        ) : (
          <>
            <button onClick={onFetch} disabled={fetchStatus === "loading"} style={{ background:"#22222a", border:"1px solid #3f3f46", borderRadius:4, color: fetchStatus==="loading" ? "#52525b" : "#a1a1aa", fontSize:11, fontFamily:mono, padding:"5px 12px", cursor: fetchStatus==="loading" ? "default" : "pointer" }}>
              {fetchStatus === "loading" ? "…" : "↻ Refresh"}
            </button>
            <button onClick={handleDisconnect} style={{ background:"transparent", border:"1px solid #3f3f46", borderRadius:4, color:"#71717a", fontSize:11, fontFamily:mono, padding:"5px 10px", cursor:"pointer" }}>Disconnect</button>
            {lastFetched && <span style={{ color:"#3f3f46", fontSize:10, fontFamily:mono, marginLeft:"auto" }}>Updated {lastFetched}</span>}
            {fetchStatus === "error" && <span style={{ color:"#f87171", fontSize:10, fontFamily:mono }}>Some prices failed — manual edit still works</span>}
          </>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// PORTFOLIO TAB
// ─────────────────────────────────────────────
function PortfolioTable({ data, label, alloc, count }) {
  const perPos = alloc / count;
  const [expanded, setExpanded] = useState(null);
  return (
    <div style={{ marginBottom:32 }}>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:10 }}>
        <span style={{ color:"#a1a1aa", fontSize:11, letterSpacing:2, textTransform:"uppercase", fontFamily:mono }}>{label} — {data.length} positions</span>
        <span style={{ color:"#71717a", fontSize:11, fontFamily:mono }}>${alloc.toLocaleString()} total · ${perPos.toFixed(0)} each</span>
      </div>
      <div style={{ borderRadius:8, overflow:"hidden", border:"1px solid #27272a" }}>
        <div style={{ display:"grid", gridTemplateColumns:"52px 1fr 72px 72px 68px 72px", background:"#1a1a1f", borderBottom:"1px solid #27272a" }}>
          {["#","Ticker / Name","Score","Inst%","BYB%","P/E"].map(h => (
            <div key={h} style={{ padding:"8px 10px", color:"#52525b", fontSize:10, letterSpacing:1, textTransform:"uppercase", fontFamily:mono, textAlign:h==="#"?"center":"left" }}>{h}</div>
          ))}
        </div>
        {data.map((s, i) => {
          const badge = tierBadge(s.score);
          const isOpen = expanded === s.ticker;
          return (
            <div key={s.ticker}>
              <div onClick={() => setExpanded(isOpen ? null : s.ticker)}
                style={{ display:"grid", gridTemplateColumns:"52px 1fr 72px 72px 68px 72px", borderBottom:"1px solid #1f1f24", cursor:"pointer", background:isOpen?"#1e1e24":"transparent", transition:"background 0.15s" }}
                onMouseEnter={e => { if(!isOpen) e.currentTarget.style.background="#1c1c22"; }}
                onMouseLeave={e => { if(!isOpen) e.currentTarget.style.background="transparent"; }}
              >
                <div style={{ padding:"10px 0", textAlign:"center", color:"#52525b", fontSize:12, fontFamily:mono }}>{i+1}</div>
                <div style={{ padding:"10px 10px 10px 0" }}>
                  <div style={{ color:"#e4e4e7", fontSize:14, fontWeight:600 }}>{s.ticker}</div>
                  <div style={{ color:"#71717a", fontSize:11, marginTop:1 }}>{s.name}</div>
                </div>
                <div style={{ padding:"10px 10px 10px 0", display:"flex", alignItems:"center", gap:6 }}>
                  <span style={{ width:22, height:22, borderRadius:4, background:badge.bg, color:badge.text, display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:700 }}>{badge.label}</span>
                  <span style={{ color:scoreColor(s.score), fontSize:13, fontWeight:600, fontFamily:mono }}>{s.score}</span>
                </div>
                <div style={{ padding:"10px 10px 10px 0", color:"#e4e4e7", fontSize:13, fontFamily:mono }}>{s.instOwn}%</div>
                <div style={{ padding:"10px 10px 10px 0", color:s.buybackYield>=2?"#4ade80":"#a1a1aa", fontSize:13, fontFamily:mono }}>{s.buybackYield}%</div>
                <div style={{ padding:"10px 10px 10px 0", color:s.peRatio>50?"#fb923c":"#e4e4e7", fontSize:13, fontFamily:mono }}>{s.peRatio}x</div>
              </div>
              {isOpen && (
                <div style={{ background:"#141416", borderBottom:"1px solid #27272a", padding:"10px 10px 12px 52px" }}>
                  <div style={{ display:"flex", gap:24, flexWrap:"wrap" }}>
                    <div>
                      <Label>Score Breakdown</Label>
                      <div style={{ display:"flex", gap:4, flexWrap:"wrap" }}>
                        {s.breakdown.map(b => <span key={b} style={{ background:"#22222a", color:"#a3e635", fontSize:10, padding:"2px 7px", borderRadius:3, fontFamily:mono }}>{b}</span>)}
                      </div>
                    </div>
                    <div>
                      <Label>Details</Label>
                      <div style={{ display:"flex", gap:16 }}>
                        {[["Passive Own",`${s.passiveOwn}%`],["Free Float",`${s.freeFloat}%`],["Share Chg 3yr",`${s.shareCountTrend>0?"+":""}${s.shareCountTrend}%`],["Indices",s.topIndices.join(", ")]].map(([k,v]) => (
                          <div key={k}><div style={{ color:"#52525b", fontSize:9, fontFamily:mono }}>{k}</div><div style={{ color:"#a1a1aa", fontSize:11, fontFamily:mono, marginTop:1 }}>{v}</div></div>
                        ))}
                      </div>
                    </div>
                    <div style={{ marginLeft:"auto", textAlign:"right" }}>
                      <Label>Allocation</Label>
                      <div style={{ color:"#e4e4e7", fontSize:16, fontWeight:700, fontFamily:mono }}>${perPos.toFixed(0)}</div>
                      <div style={{ color:"#52525b", fontSize:10, fontFamily:mono }}>{((perPos/10000)*100).toFixed(1)}% of portfolio</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SummaryBar({ portfolio }) {
  const avg = (fn) => portfolio.total.reduce((s,x) => s + fn(x), 0) / portfolio.total.length;
  const totalPE     = avg(s => s.peRatio);
  const avgScore    = avg(s => s.score);
  const avgBuyback  = avg(s => s.buybackYield);
  const pePasses    = totalPE <= 35;
  const stats = [
    { label:"Positions",         value:portfolio.total.length, sub:`${portfolio.total.length < 40 ? portfolio.total.length + " qualified (40 max)" : "Target: 40"}` },
    { label:"Avg Score",         value:avgScore.toFixed(1),    sub:"/ 9 max" },
    { label:"Avg Buyback Yield", value:`${avgBuyback.toFixed(1)}%`, sub:"Target >1.5%" },
    { label:"Port. P/E",         value:`${totalPE.toFixed(0)}x`,    sub:pePasses?"✓ Under 35x":"⚠ Circuit breaker zone", warn:!pePasses },
  ];
  return (
    <div style={{ display:"grid", gridTemplateColumns:"repeat(4, 1fr)", gap:12, marginBottom:28 }}>
      {stats.map(s => (
        <div key={s.label} style={{ background:s.warn?"#1f1510":"#16161a", border:`1px solid ${s.warn?"#3f2a1a":"#27272a"}`, borderRadius:8, padding:"14px 16px" }}>
          <Label>{s.label}</Label>
          <div style={{ color:s.warn?"#fb923c":"#e4e4e7", fontSize:22, fontWeight:700, fontFamily:mono }}>{s.value}</div>
          <div style={{ color:s.warn?"#92400e":"#52525b", fontSize:10, fontFamily:mono, marginTop:2 }}>{s.sub}</div>
        </div>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────
// REBALANCE TAB
// ─────────────────────────────────────────────
const DRIFT_THRESHOLD = 15; // ±15% from target weight triggers action

function RebalanceTab({ portfolio, livePrices }) {
  // prices keyed by ticker — initialised from initPrice
  const [prices, setPrices] = useState(() => {
    const m = {};
    portfolio.total.forEach(s => { m[s.ticker] = s.initPrice; });
    return m;
  });
  const [editingTicker, setEditingTicker] = useState(null);
  const [editVal, setEditVal]             = useState("");

  // seed from live fetch whenever it updates
  useEffect(() => {
    if (Object.keys(livePrices).length === 0) return;
    setPrices(prev => ({ ...prev, ...livePrices }));
  }, [livePrices]);

  const TARGET_WEIGHT = 1 / portfolio.total.length; // equal weight

  // derive live positions
  const positions = useMemo(() => {
    const sharesMap = {};
    portfolio.total.forEach(s => { sharesMap[s.ticker] = 250 / s.initPrice; }); // shares bought at init

    const rows = portfolio.total.map(s => {
      const shares      = sharesMap[s.ticker];
      const currentPrice = prices[s.ticker] || s.initPrice;
      const currentValue = shares * currentPrice;
      return { ...s, shares, currentPrice, currentValue };
    });

    const totalValue = rows.reduce((sum, r) => sum + r.currentValue, 0);

    return rows.map(r => {
      const currentWeight = r.currentValue / totalValue;
      const driftPct      = ((currentWeight - TARGET_WEIGHT) / TARGET_WEIGHT) * 100;
      const targetValue   = totalValue * TARGET_WEIGHT;
      const dollarDrift   = r.currentValue - targetValue;
      const sharesToTrade = dollarDrift / r.currentPrice; // negative = buy, positive = sell
      return { ...r, currentWeight, driftPct, targetValue, dollarDrift, sharesToTrade, totalValue };
    });
  }, [prices, portfolio.total, TARGET_WEIGHT]);

  const totalValue   = positions.length ? positions[0].totalValue : 10000;
  const totalReturn  = ((totalValue - 10000) / 10000) * 100;
  const drifted      = positions.filter(p => Math.abs(p.driftPct) > DRIFT_THRESHOLD);
  const sorted       = [...positions].sort((a,b) => b.driftPct - a.driftPct);

  const startEdit = (ticker, val) => { setEditingTicker(ticker); setEditVal(String(val)); };
  const commitEdit = (ticker) => {
    const n = parseFloat(editVal);
    if (!isNaN(n) && n > 0) setPrices(prev => ({ ...prev, [ticker]: n }));
    setEditingTicker(null);
  };

  const driftColor = d => d > DRIFT_THRESHOLD ? "#4ade80" : d < -DRIFT_THRESHOLD ? "#f87171" : "#a1a1aa";
  const driftBg    = d => d > DRIFT_THRESHOLD ? "#162816" : d < -DRIFT_THRESHOLD ? "#1f1212" : "transparent";

  return (
    <div>
      {/* top stats row */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4, 1fr)", gap:12, marginBottom:20 }}>
        {[
          { label:"Portfolio Value", value:`$${totalValue.toFixed(2)}`, sub:"from $10,000", color: totalReturn >= 0 ? "#4ade80" : "#f87171" },
          { label:"Total Return",    value:`${totalReturn >= 0 ? "+" : ""}${totalReturn.toFixed(2)}%`, sub:"since inception", color: totalReturn >= 0 ? "#4ade80" : "#f87171" },
          { label:"Positions Drifted", value:drifted.length, sub:`>${DRIFT_THRESHOLD}% from target`, color: drifted.length > 0 ? "#fb923c" : "#4ade80" },
          { label:"Rebalance Status", value:drifted.length > 0 ? "ACTION NEEDED" : "In Balance", sub: drifted.length > 0 ? `${drifted.length} positions to trade` : "All within ±15%", color: drifted.length > 0 ? "#fb923c" : "#4ade80" },
        ].map(s => (
          <div key={s.label} style={{ background:"#16161a", border:"1px solid #27272a", borderRadius:8, padding:"14px 16px" }}>
            <Label>{s.label}</Label>
            <div style={{ color:s.color, fontSize:20, fontWeight:700, fontFamily:mono }}>{s.value}</div>
            <div style={{ color:"#52525b", fontSize:10, fontFamily:mono, marginTop:2 }}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* drift threshold note */}
      <div style={{ background:"#141416", border:"1px solid #27272a", borderRadius:8, padding:"12px 16px", marginBottom:20, display:"flex", alignItems:"center", gap:12 }}>
        <span style={{ color:"#52525b", fontSize:10, fontFamily:mono }}>DRIFT THRESHOLD</span>
        <span style={{ color:"#a1a1aa", fontSize:11 }}>Positions outside ±{DRIFT_THRESHOLD}% of target weight are flagged. Equal-weight target: <span style={{ color:"#e4e4e7", fontWeight:600 }}>{(TARGET_WEIGHT*100).toFixed(2)}%</span> per stock.</span>
      </div>

      {/* trade instructions for drifted positions */}
      {drifted.length > 0 && (
        <div style={{ marginBottom:20 }}>
          <div style={{ color:"#fb923c", fontSize:10, letterSpacing:1.5, textTransform:"uppercase", fontFamily:mono, marginBottom:8 }}>Rebalance Instructions — {drifted.length} trades</div>
          <div style={{ borderRadius:8, overflow:"hidden", border:"1px solid #3f2a1a", background:"#1a1510" }}>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 100px 110px 110px 140px", background:"#1f1510", borderBottom:"1px solid #3f2a1a" }}>
              {["Ticker","Current","Target","Drift","Action"].map(h => (
                <div key={h} style={{ padding:"7px 10px", color:"#92400e", fontSize:9, letterSpacing:1, textTransform:"uppercase", fontFamily:mono }}>{h}</div>
              ))}
            </div>
            {drifted.sort((a,b) => Math.abs(b.driftPct) - Math.abs(a.driftPct)).map(p => {
              const isSell = p.driftPct > 0;
              return (
                <div key={p.ticker} style={{ display:"grid", gridTemplateColumns:"1fr 100px 110px 110px 140px", borderBottom:"1px solid #2a1f1f" }}>
                  <div style={{ padding:"9px 10px" }}>
                    <span style={{ color:"#e4e4e7", fontSize:13, fontWeight:600 }}>{p.ticker}</span>
                    <span style={{ color:"#71717a", fontSize:11, marginLeft:8 }}>{p.name}</span>
                  </div>
                  <div style={{ padding:"9px 10px", color:"#a1a1aa", fontSize:12, fontFamily:mono }}>{(p.currentWeight*100).toFixed(2)}%</div>
                  <div style={{ padding:"9px 10px", color:"#71717a", fontSize:12, fontFamily:mono }}>{(TARGET_WEIGHT*100).toFixed(2)}%</div>
                  <div style={{ padding:"9px 10px", color: isSell ? "#4ade80" : "#f87171", fontSize:12, fontWeight:600, fontFamily:mono }}>{p.driftPct > 0 ? "+" : ""}{p.driftPct.toFixed(1)}%</div>
                  <div style={{ padding:"9px 10px" }}>
                    <span style={{ background: isSell ? "#162816" : "#1f1212", color: isSell ? "#4ade80" : "#f87171", fontSize:11, fontWeight:600, padding:"3px 8px", borderRadius:4, fontFamily:mono }}>
                      {isSell ? "SELL" : "BUY"} {Math.abs(p.sharesToTrade).toFixed(2)} sh
                    </span>
                    <div style={{ color:"#52525b", fontSize:9, fontFamily:mono, marginTop:2 }}>${Math.abs(p.dollarDrift).toFixed(2)}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* full position table with editable prices */}
      <div style={{ color:"#a1a1aa", fontSize:10, letterSpacing:1.5, textTransform:"uppercase", fontFamily:mono, marginBottom:8 }}>All Positions — Click price to edit</div>
      <div style={{ borderRadius:8, overflow:"hidden", border:"1px solid #27272a" }}>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 90px 90px 80px 80px 100px", background:"#1a1a1f", borderBottom:"1px solid #27272a" }}>
          {["Ticker","Price","Value","Weight","Target","Drift"].map(h => (
            <div key={h} style={{ padding:"7px 10px", color:"#52525b", fontSize:9, letterSpacing:1, textTransform:"uppercase", fontFamily:mono }}>{h}</div>
          ))}
        </div>
        {sorted.map(p => {
          const isEditing = editingTicker === p.ticker;
          const hasDrift  = Math.abs(p.driftPct) > DRIFT_THRESHOLD;
          return (
            <div key={p.ticker} style={{ display:"grid", gridTemplateColumns:"1fr 90px 90px 80px 80px 100px", borderBottom:"1px solid #1f1f24", background: hasDrift ? driftBg(p.driftPct) : "transparent" }}>
              <div style={{ padding:"9px 10px" }}>
                <span style={{ color:"#e4e4e7", fontSize:13, fontWeight:600 }}>{p.ticker}</span>
                <span style={{ color:"#52525b", fontSize:11, marginLeft:8 }}>{p.region}</span>
              </div>
              {/* editable price cell */}
              <div style={{ padding:"7px 10px" }}
                onClick={() => { if(!isEditing) startEdit(p.ticker, p.currentPrice); }}
              >
                {isEditing ? (
                  <input
                    autoFocus
                    value={editVal}
                    onChange={e => setEditVal(e.target.value)}
                    onBlur={() => commitEdit(p.ticker)}
                    onKeyDown={e => { if(e.key === "Enter") commitEdit(p.ticker); if(e.key === "Escape") setEditingTicker(null); }}
                    style={{ background:"#22222a", border:"1px solid #4ade80", borderRadius:4, color:"#e4e4e7", fontSize:12, fontFamily:mono, padding:"2px 6px", width:"100%", outline:"none" }}
                  />
                ) : (
                  <span style={{ color:"#e4e4e7", fontSize:12, fontFamily:mono, cursor:"pointer", borderBottom:"1px dashed #3f3f46" }}>${p.currentPrice.toFixed(2)}</span>
                )}
              </div>
              <div style={{ padding:"9px 10px", color:"#a1a1aa", fontSize:12, fontFamily:mono }}>${p.currentValue.toFixed(2)}</div>
              <div style={{ padding:"9px 10px", color:"#a1a1aa", fontSize:12, fontFamily:mono }}>{(p.currentWeight*100).toFixed(2)}%</div>
              <div style={{ padding:"9px 10px", color:"#52525b", fontSize:12, fontFamily:mono }}>{(TARGET_WEIGHT*100).toFixed(2)}%</div>
              <div style={{ padding:"9px 10px", color: driftColor(p.driftPct), fontSize:12, fontWeight:600, fontFamily:mono }}>
                {p.driftPct > 0 ? "+" : ""}{p.driftPct.toFixed(1)}%
                {hasDrift && <span style={{ fontSize:9, marginLeft:4 }}>⚠</span>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// CIRCUIT BREAKER TAB
// ─────────────────────────────────────────────
const CB_LEVELS = [
  { label:"ZONE 1",  threshold:35, color:"#4ade80", bg:"#162816", border:"#1e3a1e", action:"Normal operations. Continue contributions + DRIP.", status:"CLEAR" },
  { label:"ZONE 2",  threshold:35, color:"#facc15", bg:"#1a1a0a", border:"#3a3a1e", action:"Halt new purchases. Continue DRIP only. Monitor monthly.", status:"CAUTION" },
  { label:"ZONE 3",  threshold:40, color:"#fb923c", bg:"#1f1510", border:"#3f2a1a", action:"Sell 10% of portfolio (equal $ from each position). Move to cash.", status:"WARNING" },
];

function CircuitBreakerTab({ portfolio, livePE }) {
  // live PE input per stock
  const [peOverrides, setPeOverrides] = useState(() => {
    const m = {};
    portfolio.total.forEach(s => { m[s.ticker] = s.peRatio; });
    return m;
  });
  const [editingTicker, setEditingTicker] = useState(null);
  const [editVal, setEditVal]             = useState("");

  // seed from live fetch whenever it updates
  useEffect(() => {
    if (Object.keys(livePE).length === 0) return;
    setPeOverrides(prev => ({ ...prev, ...livePE }));
  }, [livePE]);

  const portPE = useMemo(() => {
    const vals = portfolio.total.map(s => peOverrides[s.ticker] ?? s.peRatio);
    return vals.reduce((a,b) => a + b, 0) / vals.length;
  }, [peOverrides, portfolio.total]);

  // determine active zone
  const activeZone = portPE <= 35 ? 0 : portPE <= 40 ? 1 : 2;

  const startEdit = (ticker, val) => { setEditingTicker(ticker); setEditVal(String(val)); };
  const commitEdit = (ticker) => {
    const n = parseFloat(editVal);
    if (!isNaN(n) && n > 0) setPeOverrides(prev => ({ ...prev, [ticker]: n }));
    setEditingTicker(null);
  };

  // sort by PE desc so highest-PE names float up
  const sorted = [...portfolio.total].sort((a,b) => (peOverrides[b.ticker] ?? b.peRatio) - (peOverrides[a.ticker] ?? a.peRatio));

  // gauge visual
  const gaugePercent = Math.min((portPE / 50) * 100, 100); // 50x = full red

  return (
    <div>
      {/* main gauge card */}
      <div style={{ background:"#16161a", border:`2px solid ${activeZone === 0 ? "#1e3a1e" : activeZone === 1 ? "#3a3a1e" : "#3f2a1a"}`, borderRadius:12, padding:"24px 22px", marginBottom:20 }}>
        <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:18 }}>
          <div>
            <Label style={{ marginBottom:6 }}>Portfolio P/E — Live</Label>
            <div style={{ display:"flex", alignItems:"baseline", gap:8 }}>
              <span style={{ fontSize:48, fontWeight:700, fontFamily:mono, color: activeZone===0?"#4ade80":activeZone===1?"#facc15":"#fb923c", lineHeight:1 }}>{portPE.toFixed(1)}</span>
              <span style={{ color:"#52525b", fontSize:18, fontFamily:mono }}>x</span>
            </div>
          </div>
          <div style={{ textAlign:"right" }}>
            <span style={{ background: activeZone===0?"#162816":activeZone===1?"#1a1a0a":"#1f1510", color: activeZone===0?"#4ade80":activeZone===1?"#facc15":"#fb923c", fontSize:11, fontWeight:700, padding:"4px 12px", borderRadius:4, fontFamily:mono, letterSpacing:1 }}>
              {activeZone===0?"CLEAR":activeZone===1?"CAUTION":"WARNING"}
            </span>
          </div>
        </div>

        {/* gauge bar */}
        <div style={{ position:"relative", height:8, background:"#1a1a1f", borderRadius:4, marginBottom:12, overflow:"hidden" }}>
          <div style={{ position:"absolute", inset:0, display:"flex" }}>
            <div style={{ flex:1, background:"#162816" }} />
            <div style={{ flex:1, background:"#1a1a0a" }} />
            <div style={{ flex:1, background:"#1f1510" }} />
          </div>
          <div style={{ position:"absolute", top:0, left:0, height:"100%", width:`${gaugePercent}%`, background: activeZone===0?"#4ade80":activeZone===1?"#facc15":"#fb923c", borderRadius:4, transition:"width 0.4s ease, background 0.4s ease", boxShadow:`0 0 8px ${activeZone===0?"#4ade80":activeZone===1?"#facc15":"#fb923c"}66` }} />
        </div>
        {/* gauge labels */}
        <div style={{ display:"flex", justifyContent:"space-between" }}>
          <span style={{ color:"#4ade80", fontSize:9, fontFamily:mono }}>0x</span>
          <span style={{ color:"#4ade80", fontSize:9, fontFamily:mono }}>≤35x CLEAR</span>
          <span style={{ color:"#facc15", fontSize:9, fontFamily:mono }}>35–40x CAUTION</span>
          <span style={{ color:"#fb923c", fontSize:9, fontFamily:mono }}>&gt;40x WARNING</span>
          <span style={{ color:"#52525b", fontSize:9, fontFamily:mono }}>50x+</span>
        </div>
      </div>

      {/* action card for current zone */}
      <div style={{ background: activeZone===0?"#162816":activeZone===1?"#1a1a0a":"#1f1510", border:`1px solid ${activeZone===0?"#1e3a1e":activeZone===1?"#3a3a1e":"#3f2a1a"}`, borderRadius:8, padding:"16px 18px", marginBottom:20 }}>
        <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:6 }}>
          <span style={{ color: activeZone===0?"#4ade80":activeZone===1?"#facc15":"#fb923c", fontSize:11, fontWeight:700, fontFamily:mono, letterSpacing:1 }}>
            {activeZone===0?"ZONE 1 — CLEAR":activeZone===1?"ZONE 2 — CAUTION":"ZONE 3 — WARNING"}
          </span>
        </div>
        <div style={{ color: activeZone===0?"#86efac":activeZone===1?"#fde047":"#fdba74", fontSize:13 }}>
          {activeZone===0 && "Normal operations. Continue contributions and DRIP as scheduled. No action required."}
          {activeZone===1 && "Portfolio P/E has breached 35x. Halt all new cash contributions. Continue DRIP only. Monitor P/E monthly until it falls back below 35x."}
          {activeZone===2 && "Portfolio P/E has breached 40x. Sell 10% of portfolio value (equal dollar amount from each position). Move proceeds to cash. Resume purchases only when P/E drops below 35x."}
        </div>
      </div>

      {/* threshold reference */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3, 1fr)", gap:10, marginBottom:24 }}>
        {[
          { label:"Zone 1", range:"P/E ≤ 35x", color:"#4ade80", bg:"#162816", bdr:"#1e3a1e", desc:"Full operations" },
          { label:"Zone 2", range:"35x < P/E ≤ 40x", color:"#facc15", bg:"#1a1a0a", bdr:"#3a3a1e", desc:"DRIP only, no new cash" },
          { label:"Zone 3", range:"P/E > 40x", color:"#fb923c", bg:"#1f1510", bdr:"#3f2a1a", desc:"Sell 10%, hold cash" },
        ].map((z,i) => (
          <div key={z.label} style={{ background:z.bg, border:`1px solid ${z.bdr}`, borderRadius:8, padding:"12px 14px", outline: i === activeZone ? `2px solid ${z.color}` : "none", outlineOffset:"-2px" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:4 }}>
              <span style={{ color:z.color, fontSize:11, fontWeight:700, fontFamily:mono }}>{z.label}</span>
              <span style={{ color:z.color, fontSize:10, fontFamily:mono }}>{z.range}</span>
            </div>
            <div style={{ color:"#71717a", fontSize:11 }}>{z.desc}</div>
          </div>
        ))}
      </div>

      {/* per-stock PE table — editable */}
      <div style={{ color:"#a1a1aa", fontSize:10, letterSpacing:1.5, textTransform:"uppercase", fontFamily:mono, marginBottom:8 }}>Individual P/E Ratios — Click to edit</div>
      <div style={{ borderRadius:8, overflow:"hidden", border:"1px solid #27272a" }}>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 80px 80px 1fr", background:"#1a1a1f", borderBottom:"1px solid #27272a" }}>
          {["Ticker","P/E","Weight","Contribution to Port. P/E"].map(h => (
            <div key={h} style={{ padding:"7px 10px", color:"#52525b", fontSize:9, letterSpacing:1, textTransform:"uppercase", fontFamily:mono }}>{h}</div>
          ))}
        </div>
        {sorted.map(s => {
          const pe        = peOverrides[s.ticker] ?? s.peRatio;
          const isEditing = editingTicker === s.ticker;
          const contribution = pe / portfolio.total.length; // each stock's equal-weight contribution
          const barWidth  = Math.min((pe / 80) * 100, 100);
          const barColor  = pe > 50 ? "#fb923c" : pe > 35 ? "#facc15" : "#4ade80";
          return (
            <div key={s.ticker} style={{ display:"grid", gridTemplateColumns:"1fr 80px 80px 1fr", borderBottom:"1px solid #1f1f24" }}>
              <div style={{ padding:"9px 10px" }}>
                <span style={{ color:"#e4e4e7", fontSize:13, fontWeight:600 }}>{s.ticker}</span>
                <span style={{ color:"#52525b", fontSize:11, marginLeft:8 }}>{s.name}</span>
              </div>
              <div style={{ padding:"7px 10px" }} onClick={() => { if(!isEditing) startEdit(s.ticker, pe); }}>
                {isEditing ? (
                  <input
                    autoFocus
                    value={editVal}
                    onChange={e => setEditVal(e.target.value)}
                    onBlur={() => commitEdit(s.ticker)}
                    onKeyDown={e => { if(e.key==="Enter") commitEdit(s.ticker); if(e.key==="Escape") setEditingTicker(null); }}
                    style={{ background:"#22222a", border:"1px solid #4ade80", borderRadius:4, color:"#e4e4e7", fontSize:12, fontFamily:mono, padding:"2px 6px", width:"100%", outline:"none" }}
                  />
                ) : (
                  <span style={{ color: pe>50?"#fb923c":pe>35?"#facc15":"#e4e4e7", fontSize:12, fontWeight:600, fontFamily:mono, cursor:"pointer", borderBottom:"1px dashed #3f3f46" }}>{pe.toFixed(1)}x</span>
                )}
              </div>
              <div style={{ padding:"9px 10px", color:"#52525b", fontSize:12, fontFamily:mono }}>{(1/portfolio.total.length*100).toFixed(1)}%</div>
              <div style={{ padding:"9px 10px", display:"flex", alignItems:"center", gap:8 }}>
                <div style={{ flex:1, height:6, background:"#1a1a1f", borderRadius:3, overflow:"hidden" }}>
                  <div style={{ width:`${barWidth}%`, height:"100%", background:barColor, borderRadius:3, transition:"width 0.3s, background 0.3s" }} />
                </div>
                <span style={{ color:"#52525b", fontSize:10, fontFamily:mono, minWidth:40, textAlign:"right" }}>{contribution.toFixed(2)}x</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// SCREENER TAB
// ─────────────────────────────────────────────
function ScreenerTab({ screened }) {
  return (
    <div>
      <div style={{ background:"#141416", border:"1px solid #27272a", borderRadius:8, padding:"16px 18px", marginBottom:20 }}>
        <div style={{ color:"#a1a1aa", fontSize:10, letterSpacing:1.5, textTransform:"uppercase", fontFamily:mono, marginBottom:10 }}>Tier 1 — Pass/Fail Filters</div>
        <div style={{ display:"flex", gap:12, flexWrap:"wrap" }}>
          {[["Inst. Ownership",">70%"],["Avg Daily Volume",">$100M"],["Share Count (3yr)","≤ +2%"],["Sector Exclusion","Energy, Materials"],["ADR Exclusion","Chinese VIE structures"]].map(([k,v]) => (
            <div key={k} style={{ background:"#1a1a1f", border:"1px solid #22222a", borderRadius:5, padding:"6px 10px" }}>
              <div style={{ color:"#71717a", fontSize:10, fontFamily:mono }}>{k}</div>
              <div style={{ color:"#e4e4e7", fontSize:11, fontWeight:600, fontFamily:mono, marginTop:1 }}>{v}</div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ background:"#141416", border:"1px solid #27272a", borderRadius:8, padding:"16px 18px", marginBottom:24 }}>
        <div style={{ color:"#a1a1aa", fontSize:10, letterSpacing:1.5, textTransform:"uppercase", fontFamily:mono, marginBottom:10 }}>Tier 2 — Inelasticity Score (0–9)</div>
        <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
          {[["+3","Multi-index inclusion","#4ade80"],["+2","Passive ownership >50%","#a3e635"],["+2","Buyback yield ≥ 2%","#a3e635"],["+1","Free float < 80%","#facc15"],["+1","Recent index addition","#facc15"]].map(([pts,desc,col]) => (
            <div key={desc} style={{ background:"#1a1a1f", border:"1px solid #22222a", borderRadius:5, padding:"6px 10px", display:"flex", alignItems:"center", gap:8 }}>
              <span style={{ color:col, fontSize:13, fontWeight:700, fontFamily:mono }}>{pts}</span>
              <span style={{ color:"#a1a1aa", fontSize:11 }}>{desc}</span>
            </div>
          ))}
        </div>
      </div>
      <div style={{ color:"#a1a1aa", fontSize:11, letterSpacing:2, textTransform:"uppercase", fontFamily:mono, marginBottom:8 }}>Full Universe — {screened.length} stocks screened</div>
      <div style={{ borderRadius:8, overflow:"hidden", border:"1px solid #27272a" }}>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 60px 60px 60px 60px 70px", background:"#1a1a1f", borderBottom:"1px solid #27272a" }}>
          {["Ticker","Score","Pass","Inst%","BYB%","P/E"].map(h => (
            <div key={h} style={{ padding:"8px 10px", color:"#52525b", fontSize:10, letterSpacing:1, textTransform:"uppercase", fontFamily:mono }}>{h}</div>
          ))}
        </div>
        {[...screened].sort((a,b) => (b.passes?1:0)-(a.passes?1:0) || b.score-a.score).map(s => {
          const badge = tierBadge(s.score);
          return (
            <div key={s.ticker} style={{ display:"grid", gridTemplateColumns:"1fr 60px 60px 60px 60px 70px", borderBottom:"1px solid #1f1f24", background:!s.passes?"#1a1512":"transparent", opacity:s.passes?1:0.6 }}>
              <div style={{ padding:"9px 10px" }}>
                <span style={{ color:"#e4e4e7", fontSize:13, fontWeight:600 }}>{s.ticker}</span>
                <span style={{ color:"#52525b", fontSize:11, marginLeft:8 }}>{s.name}</span>
                <span style={{ color:"#52525b", fontSize:10, marginLeft:8 }}>{s.region}</span>
              </div>
              <div style={{ padding:"9px 10px", display:"flex", alignItems:"center", gap:4 }}>
                <span style={{ width:20, height:20, borderRadius:3, background:badge.bg, color:badge.text, display:"flex", alignItems:"center", justifyContent:"center", fontSize:10, fontWeight:700 }}>{badge.label}</span>
                <span style={{ color:scoreColor(s.score), fontSize:12, fontWeight:600, fontFamily:mono }}>{s.score}</span>
              </div>
              <div style={{ padding:"9px 10px" }}>
                {s.passes ? <span style={{ color:"#4ade80", fontSize:11, fontFamily:mono }}>✓ Pass</span> : <span style={{ color:"#f87171", fontSize:11, fontFamily:mono }}>✗ Fail</span>}
              </div>
              <div style={{ padding:"9px 10px", color:"#a1a1aa", fontSize:12, fontFamily:mono }}>{s.instOwn}%</div>
              <div style={{ padding:"9px 10px", color:s.buybackYield>=2?"#4ade80":"#a1a1aa", fontSize:12, fontFamily:mono }}>{s.buybackYield}%</div>
              <div style={{ padding:"9px 10px", color:s.peRatio>50?"#fb923c":"#a1a1aa", fontSize:12, fontFamily:mono }}>{s.peRatio}x</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// EXCLUSIONS TAB
// ─────────────────────────────────────────────
function ExclusionsTab({ excluded }) {
  return (
    <div>
      <div style={{ background:"#1a1510", border:"1px solid #3f2a1a", borderRadius:8, padding:"14px 18px", marginBottom:20 }}>
        <div style={{ color:"#fb923c", fontSize:12, fontWeight:600, marginBottom:4 }}>Exclusion Rules Active</div>
        <div style={{ color:"#92400e", fontSize:11 }}>Energy & Materials sectors excluded (commodity cyclicality breaks inelasticity). Chinese ADRs excluded (VIE delisting risk). Stocks with &gt;2% share dilution over 3 years excluded.</div>
      </div>
      <div style={{ color:"#a1a1aa", fontSize:11, letterSpacing:2, textTransform:"uppercase", fontFamily:mono, marginBottom:8 }}>Excluded Candidates — {excluded.length} stocks</div>
      <div style={{ borderRadius:8, overflow:"hidden", border:"1px solid #3f3f46" }}>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", background:"#1a1a1f", borderBottom:"1px solid #3f3f46" }}>
          {["Ticker / Name","Reason","Failed Criteria"].map(h => (
            <div key={h} style={{ padding:"8px 12px", color:"#52525b", fontSize:10, letterSpacing:1, textTransform:"uppercase", fontFamily:mono }}>{h}</div>
          ))}
        </div>
        {excluded.map(s => (
          <div key={s.ticker} style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", borderBottom:"1px solid #1f1f24", background:"#111113" }}>
            <div style={{ padding:"10px 12px" }}>
              <div style={{ color:"#e4e4e7", fontSize:14, fontWeight:600 }}>{s.ticker}</div>
              <div style={{ color:"#71717a", fontSize:11, marginTop:1 }}>{s.name} · {s.sector}</div>
            </div>
            <div style={{ padding:"10px 12px" }}>
              {s.flags.map(f => <span key={f} style={{ display:"inline-block", background:"#3f1111", color:"#f87171", fontSize:10, padding:"2px 7px", borderRadius:3, marginRight:4, marginBottom:2, fontFamily:mono }}>{f}</span>)}
            </div>
            <div style={{ padding:"10px 12px" }}>
              <div style={{ color:"#71717a", fontSize:11, fontFamily:mono }}>Inst: {s.instOwn}% · Dilution: {s.shareCountTrend>0?"+":""}{s.shareCountTrend}% · Sector: {s.sector}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// IMH ANALYSIS TAB (Backend Integration)
// ─────────────────────────────────────────────
const API_BASE = import.meta.env.VITE_API_URL || '';

function IMHAnalysisTab({ portfolio }) {
  const [selectedStock, setSelectedStock] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [portfolioAnalysis, setPortfolioAnalysis] = useState(null);
  const [flowAmount, setFlowAmount] = useState("1");
  const [flowResult, setFlowResult] = useState(null);
  const [calibration, setCalibration] = useState(null);

  // Fetch calibration params on mount
  useEffect(() => {
    fetch(`${API_BASE}/api/calibration`)
      .then(r => r.json())
      .then(setCalibration)
      .catch(() => setCalibration(null));
  }, []);

  // Convert UNIVERSE stock to API format
  const toApiFormat = (s) => ({
    ticker: s.ticker,
    institutional_ownership: s.instOwn,
    passive_ownership: s.passiveOwn,
    index_count: s.topIndices?.length || 1,
    free_float: s.freeFloat,
    buyback_yield: s.buybackYield,
    recent_index_addition: s.indexAdded,
    avg_daily_volume_pct: s.avgDailyVol / 10000, // normalize
    share_count_change: s.shareCountTrend,
    market_cap_billions: 100, // placeholder
    dividend_yield: 0.02
  });

  const analyzeStock = async (stock) => {
    setSelectedStock(stock);
    setLoading(true);
    setAnalysis(null);
    setFlowResult(null);

    try {
      const res = await fetch(`${API_BASE}/api/analyze/single`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(toApiFormat(stock))
      });
      const data = await res.json();
      setAnalysis(data);
    } catch (err) {
      console.error('Analysis failed:', err);
    }
    setLoading(false);
  };

  const analyzePortfolio = async () => {
    setLoading(true);
    try {
      const stocks = portfolio.total.map(toApiFormat);
      const res = await fetch(`${API_BASE}/api/analyze/portfolio`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stocks })
      });
      const data = await res.json();
      setPortfolioAnalysis(data);
    } catch (err) {
      console.error('Portfolio analysis failed:', err);
    }
    setLoading(false);
  };

  const simulateFlow = async () => {
    if (!selectedStock) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/analyze/flow-impact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stock: toApiFormat(selectedStock),
          flow_pct: parseFloat(flowAmount),
          persistence: 1.0
        })
      });
      const data = await res.json();
      setFlowResult(data);
    } catch (err) {
      console.error('Flow simulation failed:', err);
    }
    setLoading(false);
  };

  const multiplierColor = (m) => m > 2 ? "#4ade80" : m > 1.5 ? "#a3e635" : m > 1 ? "#facc15" : "#fb923c";

  return (
    <div>
      {/* Theory Panel */}
      <div style={{ background:"#141416", border:"1px solid #27272a", borderRadius:8, padding:"16px 18px", marginBottom:20 }}>
        <div style={{ color:"#4ade80", fontSize:11, letterSpacing:1.5, textTransform:"uppercase", fontFamily:mono, marginBottom:10 }}>Inelastic Markets Hypothesis — Gabaix & Koijen (2021)</div>
        <div style={{ color:"#a1a1aa", fontSize:12, lineHeight:1.6 }}>
          The IMH posits that flows into/out of stocks create price movements larger than traditional models suggest.
          The <strong style={{color:"#e4e4e7"}}>multiplier (M)</strong> measures this: a 1% inflow to a stock with M=2 causes a ~2% price increase.
          Stocks with high passive ownership, index membership, and buybacks tend to have higher multipliers.
        </div>
        {calibration && (
          <div style={{ marginTop:12, display:"flex", gap:16, flexWrap:"wrap" }}>
            <div style={{ background:"#1a1a1f", borderRadius:4, padding:"8px 12px" }}>
              <div style={{ color:"#52525b", fontSize:9, fontFamily:mono }}>Macro Elasticity (ζ)</div>
              <div style={{ color:"#4ade80", fontSize:16, fontWeight:700, fontFamily:mono }}>{calibration.macro_elasticity}</div>
            </div>
            <div style={{ background:"#1a1a1f", borderRadius:4, padding:"8px 12px" }}>
              <div style={{ color:"#52525b", fontSize:9, fontFamily:mono }}>Macro Multiplier (M)</div>
              <div style={{ color:"#4ade80", fontSize:16, fontWeight:700, fontFamily:mono }}>{calibration.price_to_flow_slope}x</div>
            </div>
            <div style={{ background:"#1a1a1f", borderRadius:4, padding:"8px 12px" }}>
              <div style={{ color:"#52525b", fontSize:9, fontFamily:mono }}>Flow Share of Variance</div>
              <div style={{ color:"#facc15", fontSize:16, fontWeight:700, fontFamily:mono }}>{(calibration.flow_share_of_variance * 100).toFixed(0)}%</div>
            </div>
          </div>
        )}
      </div>

      {/* Portfolio Analysis */}
      <div style={{ background:"#16161a", border:"1px solid #27272a", borderRadius:8, padding:"16px 18px", marginBottom:20 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
          <div style={{ color:"#a1a1aa", fontSize:11, letterSpacing:1.5, textTransform:"uppercase", fontFamily:mono }}>Portfolio-Level Analysis</div>
          <button onClick={analyzePortfolio} disabled={loading} style={{
            background:"#4ade80", color:"#0f0f11", border:"none", borderRadius:4,
            padding:"6px 14px", fontSize:11, fontWeight:700, fontFamily:mono, cursor:"pointer",
            opacity: loading ? 0.5 : 1
          }}>
            {loading ? "ANALYZING..." : "ANALYZE PORTFOLIO"}
          </button>
        </div>
        {portfolioAnalysis && (
          <div style={{ display:"grid", gridTemplateColumns:"repeat(4, 1fr)", gap:12 }}>
            <div style={{ background:"#1a1a1f", borderRadius:6, padding:"12px 14px" }}>
              <div style={{ color:"#52525b", fontSize:9, fontFamily:mono }}>Avg Multiplier</div>
              <div style={{ color:multiplierColor(portfolioAnalysis.portfolio_metrics.avg_multiplier), fontSize:24, fontWeight:700, fontFamily:mono }}>
                {portfolioAnalysis.portfolio_metrics.avg_multiplier.toFixed(2)}x
              </div>
            </div>
            <div style={{ background:"#1a1a1f", borderRadius:6, padding:"12px 14px" }}>
              <div style={{ color:"#52525b", fontSize:9, fontFamily:mono }}>Avg Inelasticity Score</div>
              <div style={{ color:"#e4e4e7", fontSize:24, fontWeight:700, fontFamily:mono }}>
                {portfolioAnalysis.portfolio_metrics.avg_inelasticity_score.toFixed(3)}
              </div>
            </div>
            <div style={{ background:"#1a1a1f", borderRadius:6, padding:"12px 14px" }}>
              <div style={{ color:"#52525b", fontSize:9, fontFamily:mono }}>Cap-Weighted Mult.</div>
              <div style={{ color:"#a3e635", fontSize:24, fontWeight:700, fontFamily:mono }}>
                {portfolioAnalysis.portfolio_metrics.cap_weighted_multiplier.toFixed(2)}x
              </div>
            </div>
            <div style={{ background:"#1a1a1f", borderRadius:6, padding:"12px 14px" }}>
              <div style={{ color:"#52525b", fontSize:9, fontFamily:mono }}>Multiplier Range</div>
              <div style={{ color:"#e4e4e7", fontSize:24, fontWeight:700, fontFamily:mono }}>
                {portfolioAnalysis.portfolio_metrics.multiplier_range[0].toFixed(2)}-{portfolioAnalysis.portfolio_metrics.multiplier_range[1].toFixed(2)}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Stock Selector */}
      <div style={{ color:"#a1a1aa", fontSize:11, letterSpacing:1.5, textTransform:"uppercase", fontFamily:mono, marginBottom:8 }}>Single Stock Analysis — Select to analyze</div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(120px, 1fr))", gap:8, marginBottom:20 }}>
        {portfolio.total.map(s => (
          <button key={s.ticker} onClick={() => analyzeStock(s)}
            style={{
              background: selectedStock?.ticker === s.ticker ? "#22222a" : "#16161a",
              border: `1px solid ${selectedStock?.ticker === s.ticker ? "#4ade80" : "#27272a"}`,
              borderRadius:6, padding:"10px 12px", cursor:"pointer", textAlign:"left",
              transition:"all 0.15s"
            }}
            onMouseEnter={e => e.currentTarget.style.borderColor = "#3f3f46"}
            onMouseLeave={e => e.currentTarget.style.borderColor = selectedStock?.ticker === s.ticker ? "#4ade80" : "#27272a"}
          >
            <div style={{ color:"#e4e4e7", fontSize:13, fontWeight:600 }}>{s.ticker}</div>
            <div style={{ color:"#52525b", fontSize:10, marginTop:2 }}>{s.sector}</div>
          </button>
        ))}
      </div>

      {/* Analysis Results */}
      {analysis && (
        <div style={{ background:"#16161a", border:"1px solid #4ade80", borderRadius:8, padding:"18px 20px", marginBottom:20 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:16 }}>
            <div>
              <div style={{ color:"#4ade80", fontSize:20, fontWeight:700 }}>{analysis.ticker}</div>
              <div style={{ color:"#71717a", fontSize:11 }}>{selectedStock?.name} · {selectedStock?.sector}</div>
            </div>
            <div style={{ textAlign:"right" }}>
              <div style={{ color:"#52525b", fontSize:9, fontFamily:mono }}>Flow Impact Rating</div>
              <div style={{
                background: analysis.interpretation.flow_impact_rating === "A" ? "#162816" :
                            analysis.interpretation.flow_impact_rating === "B" ? "#1a1a0a" : "#1f1510",
                color: analysis.interpretation.flow_impact_rating === "A" ? "#4ade80" :
                       analysis.interpretation.flow_impact_rating === "B" ? "#facc15" : "#fb923c",
                fontSize:20, fontWeight:700, padding:"4px 12px", borderRadius:4
              }}>{analysis.interpretation.flow_impact_rating}</div>
            </div>
          </div>

          <div style={{ display:"grid", gridTemplateColumns:"repeat(3, 1fr)", gap:16, marginBottom:16 }}>
            <div style={{ background:"#1a1a1f", borderRadius:6, padding:"12px 14px" }}>
              <div style={{ color:"#52525b", fontSize:9, fontFamily:mono }}>Multiplier (M)</div>
              <div style={{ color:multiplierColor(analysis.multiplier), fontSize:28, fontWeight:700, fontFamily:mono }}>{analysis.multiplier.toFixed(2)}x</div>
              <div style={{ color:"#52525b", fontSize:10 }}>Price sensitivity: {analysis.interpretation.price_sensitivity}</div>
            </div>
            <div style={{ background:"#1a1a1f", borderRadius:6, padding:"12px 14px" }}>
              <div style={{ color:"#52525b", fontSize:9, fontFamily:mono }}>Elasticity (ζ)</div>
              <div style={{ color:"#a1a1aa", fontSize:28, fontWeight:700, fontFamily:mono }}>{analysis.elasticity.toFixed(3)}</div>
              <div style={{ color:"#52525b", fontSize:10 }}>Lower = more inelastic</div>
            </div>
            <div style={{ background:"#1a1a1f", borderRadius:6, padding:"12px 14px" }}>
              <div style={{ color:"#52525b", fontSize:9, fontFamily:mono }}>Inelasticity Score</div>
              <div style={{ color:"#e4e4e7", fontSize:28, fontWeight:700, fontFamily:mono }}>{analysis.inelasticity_score.toFixed(3)}</div>
              <div style={{ color:"#52525b", fontSize:10 }}>Tier 2: {analysis.tier2_score}/9</div>
            </div>
          </div>

          {/* Component breakdown */}
          <div style={{ marginBottom:16 }}>
            <div style={{ color:"#52525b", fontSize:9, letterSpacing:1.5, textTransform:"uppercase", fontFamily:mono, marginBottom:8 }}>Score Components</div>
            <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
              {Object.entries(analysis.components).map(([k, v]) => (
                <div key={k} style={{
                  background:"#22222a", borderRadius:4, padding:"6px 10px",
                  display:"flex", alignItems:"center", gap:6
                }}>
                  <span style={{ color:"#71717a", fontSize:10, textTransform:"capitalize" }}>{k}</span>
                  <span style={{ color: v > 0.05 ? "#4ade80" : "#a1a1aa", fontSize:12, fontWeight:600, fontFamily:mono }}>{v.toFixed(3)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Flow Simulator */}
          <div style={{ background:"#1a1a1f", borderRadius:6, padding:"14px 16px" }}>
            <div style={{ color:"#52525b", fontSize:9, letterSpacing:1.5, textTransform:"uppercase", fontFamily:mono, marginBottom:10 }}>Flow Impact Simulator</div>
            <div style={{ display:"flex", gap:12, alignItems:"center" }}>
              <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                <span style={{ color:"#71717a", fontSize:11 }}>Flow:</span>
                <input
                  value={flowAmount}
                  onChange={e => setFlowAmount(e.target.value)}
                  style={{ width:60, background:"#22222a", border:"1px solid #3f3f46", borderRadius:4, color:"#e4e4e7", fontSize:12, fontFamily:mono, padding:"4px 8px", textAlign:"right" }}
                />
                <span style={{ color:"#71717a", fontSize:11 }}>% of mkt cap</span>
              </div>
              <button onClick={simulateFlow} style={{ background:"#22222a", border:"1px solid #3f3f46", borderRadius:4, color:"#a1a1aa", fontSize:11, fontFamily:mono, padding:"5px 12px", cursor:"pointer" }}>
                Simulate
              </button>
              {flowResult && (
                <div style={{ marginLeft:"auto", display:"flex", gap:16 }}>
                  <div>
                    <div style={{ color:"#52525b", fontSize:9, fontFamily:mono }}>Price Impact</div>
                    <div style={{ color:"#4ade80", fontSize:16, fontWeight:700, fontFamily:mono }}>{flowResult.flow_analysis.price_impact_pct.toFixed(3)}%</div>
                  </div>
                  <div>
                    <div style={{ color:"#52525b", fontSize:9, fontFamily:mono }}>Expected Return Δ</div>
                    <div style={{ color:"#f87171", fontSize:16, fontWeight:700, fontFamily:mono }}>{flowResult.flow_analysis.expected_return_change_pct.toFixed(4)}%</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {!analysis && !loading && (
        <div style={{ background:"#141416", border:"1px dashed #27272a", borderRadius:8, padding:"40px 20px", textAlign:"center" }}>
          <div style={{ color:"#52525b", fontSize:12 }}>Select a stock above to see its IMH analysis</div>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// ROOT APP
// ─────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState("Portfolio");

  const screened  = useMemo(() => screenAll(), []);
  const portfolio = useMemo(() => buildPortfolio(screened), [screened]);
  const excluded  = useMemo(() => screened.filter(s => !s.passes), [screened]);

  // ── data-layer state ──
  const [apiKey, setApiKey]           = useState("");
  const [connected, setConnected]     = useState(false);
  const [livePrices, setLivePrices]   = useState({});   // { ticker: number }
  const [livePE, setLivePE]           = useState({});   // { ticker: number }
  const [fetchStatus, setFetchStatus] = useState("idle"); // idle | loading | done | error
  const [lastFetched, setLastFetched] = useState(null);

  const doFetch = useCallback(async () => {
    if (!apiKey) return;
    setFetchStatus("loading");
    const tickers = portfolio.total.map(s => s.ticker);
    const results = await fetchAll(tickers, apiKey);

    const prices = {};
    const pes    = {};
    let anyFailed = false;

    results.forEach(({ ticker, data }) => {
      if (data) {
        prices[ticker] = data.price;
        if (data.pe != null && data.pe > 0) pes[ticker] = data.pe;
      } else {
        anyFailed = true;
      }
    });

    setLivePrices(prices);
    setLivePE(pes);
    setFetchStatus(anyFailed && Object.keys(prices).length === 0 ? "error" : anyFailed ? "error" : "done");
    setLastFetched(new Date().toLocaleTimeString([], { hour:"2-digit", minute:"2-digit" }));
  }, [apiKey, portfolio.total]);

  // show DataConnector on Rebalance + Circuit Breaker tabs
  const showConnector = tab === "Rebalance" || tab === "Circuit Breaker";

  return (
    <div style={{ background:"#0f0f11", minHeight:"100vh", color:"#e4e4e7", fontFamily:sans, padding:"32px 28px" }}>
      <div style={{ maxWidth:960, margin:"0 auto" }}>
        {/* header */}
        <div style={{ display:"flex", alignItems:"flex-end", justifyContent:"space-between", marginBottom:8 }}>
          <div>
            <div style={{ fontSize:11, letterSpacing:3, textTransform:"uppercase", color:"#52525b", fontFamily:mono, marginBottom:6 }}>Strategy Engine</div>
            <h1 style={{ margin:0, fontSize:24, fontWeight:700, color:"#e4e4e7", letterSpacing:-0.5 }}>Inelastic <span style={{ color:"#4ade80" }}>Markets</span> Screener</h1>
          </div>
          <div style={{ textAlign:"right" }}>
            <div style={{ color:"#52525b", fontSize:10, fontFamily:mono }}>Capital</div>
            <div style={{ color:"#e4e4e7", fontSize:18, fontWeight:700, fontFamily:mono }}>$10,000</div>
          </div>
        </div>
        <div style={{ color:"#52525b", fontSize:12, marginBottom:24, maxWidth:600 }}>
          Rules-based screen implementing Tier 1 filters + Tier 2 scoring. Equal-weight, 40-stock portfolio. Includes live rebalance calculator and P/E circuit breaker.
        </div>

        {/* tabs */}
        <div style={{ display:"flex", gap:4, marginBottom:24, background:"#141416", borderRadius:6, padding:3 }}>
          {TABS.map(t => (
            <button key={t} onClick={() => setTab(t)} style={{
              flex:1, padding:"8px 0", border:"none", borderRadius:5, cursor:"pointer", fontSize:12, fontWeight:600,
              background: tab===t ? "#22222a" : "transparent",
              color: tab===t ? "#e4e4e7" : "#52525b",
              transition:"all 0.15s", fontFamily:sans,
              boxShadow: tab===t ? "0 1px 3px rgba(0,0,0,0.3)" : "none"
            }}>{t}</button>
          ))}
        </div>

        {/* data connector — visible on Rebalance & Circuit Breaker */}
        {showConnector && (
          <DataConnector
            apiKey={apiKey} setApiKey={setApiKey}
            connected={connected} setConnected={setConnected}
            livePrices={livePrices} fetchStatus={fetchStatus}
            lastFetched={lastFetched} onFetch={doFetch}
          />
        )}

        {/* tab content */}
        {tab === "Portfolio" && (
          <div>
            <SummaryBar portfolio={portfolio} />
            <PortfolioTable data={portfolio.us}   label="US Holdings"            alloc={7000} count={28} />
            <PortfolioTable data={portfolio.intl} label="International Holdings" alloc={3000} count={12} />
          </div>
        )}
        {tab === "Rebalance"        && <RebalanceTab portfolio={portfolio} livePrices={livePrices} />}
        {tab === "Circuit Breaker"  && <CircuitBreakerTab portfolio={portfolio} livePE={livePE} />}
        {tab === "IMH Analysis"     && <IMHAnalysisTab portfolio={portfolio} />}
        {tab === "Screener"         && <ScreenerTab screened={screened} />}
        {tab === "Exclusions"       && <ExclusionsTab excluded={excluded} />}

        {/* footer */}
        <div style={{ marginTop:32, paddingTop:16, borderTop:"1px solid #1f1f24", display:"flex", justifyContent:"space-between" }}>
          <div style={{ color:"#3f3f46", fontSize:10, fontFamily:mono }}>IMH Screener v2.1 · Live prices via Finnhub · Manual edit always available</div>
          <div style={{ color:"#3f3f46", fontSize:10, fontFamily:mono }}>Next rebalance: Mar 15, 2026</div>
        </div>
      </div>
    </div>
  );
}
