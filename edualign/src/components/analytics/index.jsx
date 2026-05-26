import { useState } from "react";
import { useApp } from "../../context/AppContext";
import { Card, Badge, Av, Btn, PanelHdr, ProgressBar } from "../common/index";
import { C } from "../../utils/colors";
import { analyticsService } from "../../services/index";
import { DB } from "../../utils/db";

// ── KPI Grid ─────────────────────────────────────────────────────
export function AnalyticsKPIs() {
  const { kpiData } = useApp();
  const [expanded, setExpanded] = useState(null);
  const kpis = [
    { label:"Avg Hire Time",  value:kpiData?.avg_hire_days?`${kpiData.avg_hire_days}d`:"1.8d", icon:"⚡", color:C.cyan,   glow:"rgba(0,212,255,.2)",  delta:"+0.2",  trend:[22,18,14,10,8,6,5] },
    { label:"Match Accuracy", value:kpiData?.match_accuracy?`${kpiData.match_accuracy}%`:"96.2%",icon:"🎯",color:C.green,  glow:"rgba(0,229,153,.2)",  delta:"+1.4%", trend:[90,91,93,94,95,96,96] },
    { label:"Retention Rate", value:kpiData?.retention_rate?`${kpiData.retention_rate}%`:"87%",  icon:"🔄",color:C.purple, glow:"rgba(155,127,255,.2)",delta:"+2%",   trend:[80,81,83,84,85,86,87] },
    { label:"Rural Placed",   value:kpiData?.rural_placed_pct?`${kpiData.rural_placed_pct}%`:"34%",icon:"🌾",color:C.amber,  glow:"rgba(245,166,35,.2)", delta:"+3%",   trend:[24,26,28,29,30,32,34] },
  ];
  return (
    <div className="kpi-grid">
      {kpis.map((k, i) => (
        <Card key={k.label} className="kpi-card slide-up" style={{ animationDelay:`${i*0.07}s`, cursor:"pointer" }}
          onClick={()=>setExpanded(expanded===i?null:i)}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:14 }}>
            <div style={{ width:42,height:42,borderRadius:12,background:k.glow,border:`1px solid ${k.color}33`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20 }}>{k.icon}</div>
            <Badge c={C.green} sm>↑ {k.delta}</Badge>
          </div>
          <div style={{ fontSize:28,fontWeight:800,color:k.color,fontFamily:"'Space Mono',monospace",letterSpacing:-1 }}>{k.value}</div>
          <div style={{ fontSize:12,color:C.text3,marginTop:5,marginBottom:10 }}>{k.label}</div>
          <ProgressBar pct={72} color={k.color} h={3}/>
          {/* Spec: click expands mini trend chart */}
          {expanded===i && (
            <div style={{ marginTop:12, padding:"10px", background:"var(--bg3)", borderRadius:8, border:"1px solid var(--border)", animation:"slideUp .2s ease" }}>
              <div style={{ fontSize:10, color:C.text3, marginBottom:6, fontWeight:600 }}>6-month trend</div>
              <div style={{ display:"flex", alignItems:"flex-end", gap:3, height:36 }}>
                {k.trend.map((v,ti) => {
                  const maxV = Math.max(...k.trend);
                  return (
                    <div key={ti} style={{ flex:1, background:ti===k.trend.length-1?k.color:`${k.color}55`, borderRadius:"3px 3px 0 0", height:`${(v/maxV)*100}%`, minHeight:4, transition:"height .4s" }}/>
                  );
                })}
              </div>
            </div>
          )}
        </Card>
      ))}
    </div>
  );
}

// ── Hiring Velocity Chart ─────────────────────────────────────────
// Spec: gradient fill #3498DB→#D6EAF8, hover tooltip, bar scale-up
export function HiringVelocityChart() {
  const [hovBar, setHovBar] = useState(null);
  const { hiringData } = useApp();
  const months = hiringData?.months || DB.analytics.months;
  const hires  = hiringData?.hires  || DB.analytics.hires;
  const max = Math.max(...hires, 1);

  return (
    <Card>
      <PanelHdr title="📈 Hiring Velocity" right={<Badge c={C.cyan} sm>Last 6 months</Badge>}/>
      <div className="bar-chart">
        {months.map((m, i) => (
          <div key={m} className="chart-col"
            onMouseEnter={() => setHovBar(i)} onMouseLeave={() => setHovBar(null)}>
            {hovBar===i && (
              <div className="chart-tip">Hired: {hires[i]}</div>
            )}
            <div style={{ flex:1, display:"flex", alignItems:"flex-end", width:"100%" }}>
              <div className="chart-bar" style={{
                height:`${(hires[i]/max)*100}%`,
                /* spec: gradient indigo → light blue; on hover: full cyan */
                background: hovBar===i
                  ? `linear-gradient(180deg,${C.cyan},rgba(0,212,255,.2))`
                  : `linear-gradient(180deg,${C.indigo},rgba(79,142,247,.15))`,
                boxShadow: hovBar===i ? `0 0 16px rgba(0,212,255,.4)` : "none",
                transform: hovBar===i ? "scaleY(1.04)" : "scaleY(1)",
                transformOrigin:"bottom", transition:"all .18s",
                animationDelay:`${i*0.08}s`,
              }}/>
            </div>
            <span className="chart-lbl">{m}</span>
          </div>
        ))}
      </div>
      {/* spec: grid lines */}
      <div style={{ display:"flex", justifyContent:"space-between", marginTop:6, fontSize:10, color:C.text3, borderTop:"1px solid var(--border)", paddingTop:4 }}>
        <span>0</span><span>{Math.round(max/2)}</span><span>{max}</span>
      </div>
    </Card>
  );
}

// ── Forecast Chart — solid historical + dashed forecast line ───────
export function ForecastChart() {
  const { forecastData } = useApp();
  const months    = forecastData?.months    || DB.analytics.months;
  const forecasts = forecastData?.forecasts || DB.analytics.forecasts;
  const max = Math.max(...forecasts, 1);
  const split = Math.floor(months.length/2);

  return (
    <Card>
      <PanelHdr title="🔮 Demand Forecast" right={<Badge c={C.purple} sm>Next 6 months</Badge>}/>
      {/* spec: line chart visual with solid/dashed representation */}
      <div className="bar-chart">
        {months.map((m, i) => {
          const isForecast = i>=split;
          return (
            <div key={m} className="chart-col">
              <div style={{ flex:1, display:"flex", alignItems:"flex-end", width:"100%" }}>
                <div className="chart-bar" style={{
                  height:`${(forecasts[i]/max)*100}%`,
                  background: isForecast
                    ? `repeating-linear-gradient(45deg,${C.purple}44 0,${C.purple}44 4px,transparent 4px,transparent 8px)`
                    : `linear-gradient(180deg,${C.purple},${C.purple}33)`,
                  border: isForecast ? `1px dashed ${C.purple}77` : "none",
                  borderBottom:"none",
                  boxShadow: isForecast ? "none" : `0 0 8px ${C.purple}44`,
                  animationDelay:`${i*0.08}s`,
                }}/>
              </div>
              <span className="chart-lbl" style={{ color:isForecast?C.purple:C.text3 }}>{m}</span>
            </div>
          );
        })}
      </div>
      <div style={{ display:"flex", gap:14, marginTop:10, fontSize:11, color:C.text2 }}>
        <div style={{ display:"flex", alignItems:"center", gap:5 }}>
          <div style={{ width:16,height:3,background:C.purple,borderRadius:2 }}/>Historical
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:5 }}>
          <div style={{ width:16,height:0,borderTop:`2px dashed ${C.purple}` }}/>Forecast
        </div>
      </div>
      <div style={{ marginTop:12, padding:"10px 14px", background:"var(--purple-dim)", border:"1px solid rgba(155,127,255,.25)", borderRadius:10, fontSize:12, color:C.purple }}>
        📊 LSTM predicts +22% demand spike. Prepare 40+ additional teachers by Q4.
      </div>
    </Card>
  );
}

// ── Teacher Performance ───────────────────────────────────────────
export function TeacherPerformancePanel({ teachers=[] }) {
  return (
    <Card>
      <PanelHdr title="👤 Teacher Performance"/>
      <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
        {teachers.slice(0,5).map(t => {
          const col = t.tts>=90?C.green:t.tts>=80?C.amber:C.red;
          return (
            <div key={t.id} style={{ display:"flex", alignItems:"center", gap:12 }}>
              <Av i={t.av} s={32}/>
              <div style={{ flex:1 }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
                  <span style={{ fontSize:12, fontWeight:600, color:C.text }}>{t.name}</span>
                  <span style={{ fontSize:12, fontWeight:700, color:col, fontFamily:"'Space Mono',monospace" }}>{t.tts}</span>
                </div>
                <ProgressBar pct={t.tts} color={col} h={5}/>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

// ── AI Insights ───────────────────────────────────────────────────
export function AIInsightsPanel() {
  const insights = analyticsService.getInsights();
  return (
    <Card>
      <PanelHdr title="🧠 AI Insight Cards"/>
      <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
        {insights.map((ins, i) => (
          <div key={i} style={{ padding:"12px 14px", borderRadius:10, background:`${ins.c}10`, border:`1px solid ${ins.c}22`, borderLeft:`3px solid ${ins.c}`, display:"flex", alignItems:"center", gap:10 }}>
            <span style={{ fontSize:18, flexShrink:0 }}>{ins.icon}</span>
            <span style={{ fontSize:12, color:C.text, flex:1 }}>{ins.text}</span>
            <span style={{ fontSize:11, color:ins.c, fontWeight:700, cursor:"pointer", whiteSpace:"nowrap" }}>{ins.action} →</span>
          </div>
        ))}
      </div>
    </Card>
  );
}

// ── Recruitment Funnel — spec: gradient light→deep, hover shows % drop
export function RecruitmentFunnelPanel() {
  const funnel = analyticsService.getFunnelData();
  const [hov, setHov] = useState(null);
  return (
    <Card >
      <PanelHdr title="⚡ Recruitment Funnel" sub="Registered → Shortlisted → Interview → Selected → Hired"/>
      <div style={{ display:"flex", alignItems:"flex-end", gap:0, padding:"10px 0" }}>
        {funnel.map((s, i, arr) => {
          const dropPct = i>0 ? Math.round(s.count/arr[i-1].count*100) : 100;
          const width = 100-(i*10); // narrowing
          const isHov = hov===i;
          return (
            <div key={s.label} style={{ display:"flex", alignItems:"center", flex:1, minWidth:80 }}>
              <div className="funnel-step" style={{ flex:1 }}
                onMouseEnter={()=>setHov(i)} onMouseLeave={()=>setHov(null)}>
                <div className="funnel-bar" style={{
                  height:56, margin:"0 auto", width:`${width}%`,
                  /* spec: gradient light #D6EAF8 → deep #2C3E50, mapped to dark theme */
                  background:isHov
                    ? `linear-gradient(180deg,${C.cyan},${C.indigo})`
                    : `linear-gradient(180deg,rgba(0,212,255,.25),rgba(19,33,58,.9))`,
                  border:`1px solid ${s.color}44`,
                  borderColor:isHov?s.color:`${s.color}44`,
                  borderRadius:8, display:"flex", alignItems:"center", justifyContent:"center",
                  transition:"all .2s",
                  boxShadow:isHov?`0 0 18px ${s.color}44`:"none",
                }}>
                  <div style={{ fontSize:18, fontWeight:800, color:isHov?"#001828":s.color, fontFamily:"'Space Mono',monospace" }}>{s.count}</div>
                </div>
                <div style={{ fontSize:10, color:C.text3, marginTop:7 }}>{s.label}</div>
                {/* spec: on hover show % drop */}
                {isHov && i>0 && (
                  <div style={{ fontSize:10, fontWeight:700, color:s.color, marginTop:2, animation:"fadeIn .15s ease" }}>{dropPct}% converted</div>
                )}
              </div>
              {i<arr.length-1 && <div style={{ fontSize:18, color:C.text3, flexShrink:0 }}>›</div>}
            </div>
          );
        })}
      </div>
    </Card>
  );
}

// ── Institutional Analytics ───────────────────────────────────────
export function InstitutionalPanel() {
  const institutions = DB.institutions.map(inst => ({
    name:inst.name, active:inst.active, shortage:inst.shortage,
    eff:Math.round((inst.active/(inst.active+inst.shortage))*100),
  }));
  return (
    <Card>
      <PanelHdr title="🏫 Institutional Analytics"/>
      <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
        {institutions.map((inst, i) => {
          const col = inst.eff>=80?C.green:inst.eff>=50?C.amber:C.red;
          return (
            <div key={i} style={{ padding:"12px 14px", borderRadius:10, background:"var(--bg3)", border:"1px solid var(--border)" }}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
                <span style={{ fontSize:13, fontWeight:600, color:C.text }}>{inst.name}</span>
                <span style={{ fontSize:12, fontWeight:700, color:col, fontFamily:"'Space Mono',monospace" }}>{inst.eff}% eff.</span>
              </div>
              <div style={{ display:"flex", gap:12, fontSize:11, color:C.text3, marginBottom:6 }}>
                <span>Active: {inst.active}</span><span>Shortage: {inst.shortage}</span>
              </div>
              <ProgressBar pct={inst.eff} color={col} h={5}/>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

// ── Forecast Alerts — spec: urgent red, warn amber, info blue ─────
export function ForecastAlertsPanel() {
  const alerts = [
    { type:"urgent", region:"Jharkhand D7", sub:"Physics",   mag:"+12 posts", c:C.red,    icon:"🚨" },
    { type:"warn",   region:"Bihar D4",      sub:"Maths",     mag:"+8 posts",  c:C.amber,  icon:"⚠️" },
    { type:"info",   region:"UP East",        sub:"Chemistry", mag:"+5 posts",  c:C.indigo, icon:"ℹ️" },
  ];
  return (
    <Card>
      <PanelHdr title="🚨 Forecast Alerts" right={<Badge c={C.red} sm>3 Active</Badge>}/>
      <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
        {alerts.map((a, i) => (
          <div key={i} className={`alert-card alert-${a.type==="urgent"?"urgent-c":a.type==="warn"?"warn-c":"info-c"}`}>
            <span style={{ fontSize:20, flexShrink:0 }}>{a.icon}</span>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:13, fontWeight:700, color:C.text }}>{a.region} — {a.sub}</div>
              <div style={{ fontSize:11, color:a.c, fontWeight:600, marginTop:2 }}>Shortage: {a.mag}</div>
            </div>
            <button style={{ fontSize:11, color:a.c, background:`${a.c}18`, border:`1px solid ${a.c}44`, borderRadius:8, padding:"5px 12px", cursor:"pointer", fontWeight:600, fontFamily:"inherit", whiteSpace:"nowrap" }}>
              View options →
            </button>
          </div>
        ))}
      </div>
    </Card>
  );
}
