import { useState } from "react";
import { useApp } from "../../context/AppContext";
import { Card, Badge, Btn, Av, PanelHdr, ProgressBar, EmptyState } from "../common/index";
import { C, dotColor, modeColor, sevColor } from "../../utils/colors";
import { aiService } from "../../services/index";
import { DB } from "../../utils/db";

export function Hero() {
  return (
    <div className="hero">
      <div className="hero-glow"/>
      <div className="hero-body">
        <h1 className="hero-title">Good Morning, Principal Sharma! 👋</h1>
        <p className="hero-sub">3 teacher shortages detected · 2 interviews today · AI matching active</p>
        <div className="hero-chips">
          {["📅 Monday, May 18 2026","📍 Kolkata, WB","🏫 St. Xavier's"].map(c => (
            <span key={c} className="hero-chip">{c}</span>
          ))}
        </div>
        <div className="hero-badges">
          <span className="hbadge warn">⚠ 3 Shortages</span>
          <span className="hbadge info">📅 2 Interviews</span>
          <span className="hbadge ok">✓ AI Active</span>
        </div>
      </div>
      <div className="hero-icon">🏫</div>
    </div>
  );
}

export function KPIGrid({ applications, teachers }) {
  const ruralPct = teachers.length
    ? Math.round((teachers.filter(t => t.rural).length / teachers.length) * 100) : 68;

  const kpis = [
    { label:"Active Hirings",    value:applications.filter(a=>a.status!=="allocated").length, delta:"+12%", icon:"📋", color:C.cyan,   glow:"rgba(0,212,255,.15)" },
    { label:"Verified Teachers", value:teachers.filter(t=>t.status==="verified").length,      delta:"+5%",  icon:"✅", color:C.green,  glow:"rgba(0,229,153,.15)" },
    { label:"AI Match Rate",     value:"96%",                                                  delta:"+1.4%",icon:"🧠", color:C.purple, glow:"rgba(155,127,255,.15)" },
    { label:"Rural Coverage",    value:`${ruralPct}%`,                                         delta:"+3%",  icon:"🌾", color:C.amber,  glow:"rgba(245,166,35,.15)" },
  ];

  return (
    <div className="kpi-grid">
      {kpis.map((k, i) => (
        <Card key={k.label} className="kpi-card slide-up" style={{ animationDelay:`${i*0.07}s` }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:14 }}>
            <div style={{
              width:42, height:42, borderRadius:12,
              background:`radial-gradient(circle at 30% 30%, ${k.glow.replace(".15","0.4")}, ${k.glow})`,
              border:`1px solid ${k.color}33`,
              display:"flex", alignItems:"center", justifyContent:"center", fontSize:20,
            }}>{k.icon}</div>
            <Badge c={C.green} sm>↑ {k.delta}</Badge>
          </div>
          <div style={{ fontSize:30, fontWeight:800, color:k.color, letterSpacing:-1, fontFamily:"'Space Mono',monospace", lineHeight:1 }}>{k.value}</div>
          <div style={{ fontSize:12, color:C.text3, marginTop:5, marginBottom:12 }}>{k.label}</div>
          <ProgressBar pct={70} color={k.color} h={3}/>
          <div style={{ position:"absolute", bottom:0, left:0, right:0, height:3, borderRadius:"0 0 18px 18px", background:`linear-gradient(90deg,${k.color}55,transparent)` }}/>
        </Card>
      ))}
    </div>
  );
}

export function AIRecsPanel({ teachers, saved, toggleSave, navigate, showToast }) {
  const [expandRec, setExpandRec] = useState(null);
  return (
    <Card>
      <PanelHdr
        title="🧠 AI-Powered Teacher Recommendations"
        right={<div style={{ display:"flex", gap:8, alignItems:"center" }}>
          <span style={{ fontSize:11, color:C.green, fontWeight:700, animation:"pulse 2s infinite", letterSpacing:.5 }}>● LIVE</span>
          <Btn v="ghost" sm onClick={() => navigate("ai-match")}>View All</Btn>
        </div>}
      />
      <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
        {teachers.slice(0,4).map((t, i) => (
          <div key={t.id} className={`rec-card slide-up${i<2?" ai-rec":""}`} style={{ animationDelay:`${i*0.06}s` }}>
            <div className="rec-main">
              <Av i={t.av} s={42}/>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap", marginBottom:4 }}>
                  <span style={{ fontSize:14, fontWeight:600, color:C.text }}>{t.name}</span>
                  <Badge c={t.match>=95?C.green:t.match>=90?C.amber:C.cyan}>{t.match}% match</Badge>
                  <Badge c={modeColor[t.mode]||C.cyan} sm>{t.mode}</Badge>
                </div>
                <div style={{ fontSize:12, color:C.text2, marginBottom:6 }}>{t.sub} · {t.exp} yrs · {t.sal}</div>
                <div style={{ display:"flex", gap:12, fontSize:11, color:C.text3, marginBottom:7 }}>
                  <span>📍 {t.loc}</span><span>⏱ 1 day ago</span>
                </div>
                <div style={{ display:"flex", gap:5, flexWrap:"wrap", marginBottom:8 }}>
                  {t.skills.map(s => <span key={s} className="skill-tag">{s}</span>)}
                </div>
                <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                  <span style={{ fontSize:11, color:C.text3, width:26 }}>TTS</span>
                  <ProgressBar pct={t.tts} color={C.cyan} h={4}/>
                  <span style={{ fontSize:11, fontWeight:700, color:C.cyan, width:44, textAlign:"right", fontFamily:"'Space Mono',monospace" }}>{t.tts}/100</span>
                </div>
              </div>
              <div style={{ display:"flex", flexDirection:"column", gap:6, flexShrink:0 }}>
                <button onClick={() => toggleSave(t.id)}
                  style={{ background:"none", border:"none", cursor:"pointer", fontSize:18, color:saved.includes(t.id)?C.red:"var(--border2)", transition:"color .15s, transform .15s" }}
                  onMouseEnter={e=>{e.target.style.transform="scale(1.2)"}} onMouseLeave={e=>{e.target.style.transform="scale(1)"}}>♥</button>
                <Btn sm onClick={() => showToast?.(`Hired ${t.name}!`)}>↗ Hire</Btn>
                <button className="expand-btn" onClick={() => setExpandRec(expandRec===t.id?null:t.id)}>
                  {expandRec===t.id?"▲":"▼"}
                </button>
              </div>
            </div>
            {expandRec===t.id && (
              <div className="rec-detail">
                <div style={{ fontSize:12, fontWeight:600, color:C.cyan, marginBottom:8 }}>Why AI matched {t.name}:</div>
                <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:10 }}>
                  {aiService.explainMatch(t).map(r => (
                    <span key={r} style={{ fontSize:11, background:"var(--cyan-dim)", color:C.cyan, padding:"3px 9px", borderRadius:20, border:"1px solid rgba(0,212,255,.2)" }}>✔ {r}</span>
                  ))}
                </div>
                <div style={{ display:"flex", gap:8 }}>
                  <Btn sm onClick={() => navigate("recruitment")}>Schedule Interview</Btn>
                  <Btn v="outline" sm onClick={() => navigate("tts")}>View TTS Report</Btn>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}

export function HiringChart() {
  const [hovBar, setHovBar] = useState(null);
  const { hiringData } = useApp();
  const months = hiringData?.months || DB.analytics.months;
  const hires  = hiringData?.hires  || DB.analytics.hires;
  const max = Math.max(...hires);

  return (
    <Card>
      <PanelHdr title="📈 Hiring Velocity" right={<Badge c={C.cyan} sm>6 months</Badge>}/>
      <div className="bar-chart">
        {months.map((m, i) => (
          <div key={m} className="chart-col"
            onMouseEnter={() => setHovBar(i)} onMouseLeave={() => setHovBar(null)}>
            {hovBar===i && <div className="chart-tip">{hires[i]} hires</div>}
            <div style={{ flex:1, display:"flex", alignItems:"flex-end", width:"100%" }}>
              <div className="chart-bar" style={{
                height:`${(hires[i]/max)*100}%`,
                background: hovBar===i
                  ? `linear-gradient(180deg,${C.cyan},${C.indigo})`
                  : i===months.length-1
                    ? `linear-gradient(180deg,${C.cyan}AA,${C.cyan}44)`
                    : `linear-gradient(180deg,var(--border2),var(--surface2))`,
                boxShadow: hovBar===i ? `0 0 12px rgba(0,212,255,.4)` : "none",
                animationDelay:`${i*0.08}s`,
              }}/>
            </div>
            <span className="chart-lbl">{m}</span>
          </div>
        ))}
      </div>
      <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
        {[
          { text:"Physics shortage likely next semester", c:C.amber },
          { text:"AI match accuracy improved to 96.2%", c:C.green },
        ].map(ins => (
          <div key={ins.text} style={{ fontSize:12, color:ins.c, background:`${ins.c}12`, padding:"8px 12px", borderRadius:8, borderLeft:`2px solid ${ins.c}` }}>
            {ins.text}
          </div>
        ))}
      </div>
    </Card>
  );
}

export function ShortageHeatmapPanel() {
  const { heatmapData } = useApp();
  const heatmap = heatmapData || DB.heatmap;
  return (
    <Card>
      <PanelHdr title="🗺 Shortage Heatmap" right={<Badge c={C.red} sm>6 zones</Badge>}/>
      <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
        {heatmap.slice(0,5).map((r, i) => (
          <div key={r.name} className="slide-up" style={{ display:"flex", alignItems:"center", gap:10, animationDelay:`${i*0.06}s` }}>
            <div style={{ width:3, height:36, borderRadius:4, background:sevColor(r.sev), boxShadow:`0 0 6px ${sevColor(r.sev)}`, flexShrink:0 }}/>
            <div style={{ flex:1 }}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
                <span style={{ fontSize:12, fontWeight:500, color:C.text }}>{r.name}</span>
                <span style={{ fontSize:11, color:sevColor(r.sev), fontWeight:700, fontFamily:"'Space Mono',monospace" }}>{r.have}/{r.need}</span>
              </div>
              <ProgressBar pct={(r.have/r.need)*100} color={sevColor(r.sev)} h={4}/>
            </div>
            <Badge c={sevColor(r.sev)} sm>Sev {r.sev}</Badge>
          </div>
        ))}
      </div>
      <div style={{ marginTop:14, background:"rgba(155,127,255,.1)", border:"1px solid rgba(155,127,255,.25)", borderRadius:10, padding:"10px 14px", fontSize:12, color:C.purple }}>
        🤖 AI Tutor activated: Physics — Jharkhand Dist 7
      </div>
    </Card>
  );
}

export function RightColumn({ teachers, applications, saved, toggleSave, navigate }) {
  const pipeline = [
    { stage:"Registered",  count:applications.filter(a=>a.status==="registered").length,          color:C.text3 },
    { stage:"Shortlisted", count:applications.filter(a=>a.status==="shortlisted").length,          color:C.indigo },
    { stage:"Interviewed", count:applications.filter(a=>a.status.includes("interview")).length,    color:C.amber },
    { stage:"Selected",    count:applications.filter(a=>a.status==="selected").length,             color:C.green },
    { stage:"Allocated",   count:applications.filter(a=>a.status==="allocated").length,            color:"#00B87A" },
  ];
  const pipeMax = Math.max(...pipeline.map(p=>p.count), 1);
  const profile = { pct:57, done:4, total:7, items:[
    {label:"Basic Information",done:true},{label:"Work Experience",done:true},
    {label:"Education",done:true},{label:"Skill & Cert",done:false},
    {label:"Portfolio",done:false},{label:"Pro Photo",done:true},{label:"Resume Upload",done:false},
  ]};

  return (
    <>
      <Card className="slide-up">
        <PanelHdr title="Profile Completion" right={<span style={{ fontSize:16, fontWeight:800, color:C.cyan, fontFamily:"'Space Mono',monospace" }}>{profile.pct}%</span>}/>
        <div style={{ fontSize:12, color:C.text3, marginBottom:10 }}>{profile.done} of {profile.total} completed</div>
        <ProgressBar pct={profile.pct} h={6}/>
        <div style={{ display:"flex", flexDirection:"column", gap:7, margin:"14px 0 12px" }}>
          {profile.items.map(it => (
            <div key={it.label} style={{ display:"flex", alignItems:"center", gap:8 }}>
              <span style={{ color:it.done?C.green:C.border2, fontSize:13, width:16, flexShrink:0 }}>{it.done?"✓":"○"}</span>
              <span style={{ fontSize:12, flex:1, color:it.done?C.text:C.text3 }}>{it.label}</span>
              {it.done && <Badge c={C.green} sm>Done</Badge>}
            </div>
          ))}
        </div>
        <Btn v="outline" sm full>Complete Profile</Btn>
      </Card>

      <Card className="slide-up" style={{ animationDelay:"0.1s" }}>
        <PanelHdr title="🔖 Saved Profiles" right={<Badge c={C.cyan} sm>{saved.length} Saved</Badge>}/>
        {saved.length===0
          ? <EmptyState icon="🔖" title="No saved profiles" sub="Heart teachers to save them"/>
          : <div style={{ display:"flex", flexDirection:"column", gap:9 }}>
              {teachers.filter(t => saved.includes(t.id)).map(t => (
                <div key={t.id} style={{ display:"flex", alignItems:"center", gap:10, padding:"6px 8px", borderRadius:8, background:"var(--bg3)" }}>
                  <Av i={t.av} s={30}/>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontSize:12, fontWeight:500, color:C.text, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{t.name}</div>
                    <div style={{ fontSize:11, color:C.text3 }}>{t.sub}</div>
                  </div>
                  <span style={{ fontSize:11, fontWeight:700, color:C.cyan, fontFamily:"'Space Mono',monospace" }}>{t.match}%</span>
                </div>
              ))}
            </div>
        }
      </Card>

      <Card className="slide-up" style={{ animationDelay:"0.15s" }}>
        <PanelHdr title="⚡ Pipeline Status" right={<Btn v="ghost" sm onClick={() => navigate("recruitment")}>Manage</Btn>}/>
        {pipeline.map(s => (
          <div key={s.stage} style={{ marginBottom:12 }}>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
              <span style={{ fontSize:12, color:C.text2 }}>{s.stage}</span>
              <span style={{ fontSize:12, fontWeight:700, color:s.color, fontFamily:"'Space Mono',monospace" }}>{s.count}</span>
            </div>
            <ProgressBar pct={(s.count/pipeMax)*100} color={s.color} h={5}/>
          </div>
        ))}
      </Card>

      <Card className="slide-up" style={{ animationDelay:"0.2s" }}>
        <PanelHdr title="🔔 Recent Activity"/>
        <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
          {DB.activities.map((a, i) => (
            <div key={i} style={{ display:"flex", gap:10, alignItems:"flex-start" }}>
              <div style={{ width:7, height:7, borderRadius:"50%", background:dotColor[a.type], boxShadow:`0 0 5px ${dotColor[a.type]}`, marginTop:5, flexShrink:0 }}/>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontSize:12, color:C.text2, lineHeight:1.45 }}>{a.text}</div>
                <div style={{ fontSize:10, color:C.text3, marginTop:2 }}>{a.time} ago</div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </>
  );
}
