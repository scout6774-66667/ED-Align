import React, { useState } from "react";
import { Card, Badge, Btn, Av, PanelHdr, ProgressBar } from "../common/index";
import { C, modeColor } from "../../utils/colors";
import { aiService } from "../../services/index";

// ── TTS Circular Meter — spec: green→yellow→orange→red, animated fill
function TTSMeter({ score, size=120 }) {
  const r = 46;
  const circ = 2*Math.PI*r;
  const pct = Math.min(score,100)/100;
  const dash = pct*circ;
  const color = score>=80?C.green:score>=60?C.amber:score>=40?"#F97316":C.red;
  return (
    <div style={{ position:"relative", width:size, height:size, flexShrink:0 }}>
      <svg width={size} height={size} viewBox="0 0 110 110" className="tts-ring">
        <circle className="tts-ring-track" cx={55} cy={55} r={r}/>
        <circle className="tts-ring-fill" cx={55} cy={55} r={r}
          stroke={color}
          strokeDasharray={`${dash} ${circ-dash}`}
          strokeDashoffset={circ*0.25}
          style={{ transition:"stroke-dasharray 1.2s ease", filter:`drop-shadow(0 0 6px ${color}88)` }}
        />
      </svg>
      <div style={{ position:"absolute", inset:0, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center" }}>
        <div style={{ fontSize:22, fontWeight:800, color, fontFamily:"'Space Mono',monospace", lineHeight:1 }}>{score}</div>
        <div style={{ fontSize:9, color:"var(--text3)", fontWeight:600, letterSpacing:.5 }}>TTS</div>
      </div>
    </div>
  );
}

// ── Availability Calendar — spec: green free, gray busy, hover tooltip
function AvailCalendar() {
  const DAYS  = ["Mon","Tue","Wed","Thu","Fri","Sat"];
  const HOURS = ["8AM","9AM","10AM","11AM","1PM","2PM","3PM","4PM","5PM"];
  const FREE  = ["Mon-9AM","Mon-2PM","Tue-10AM","Tue-3PM","Wed-8AM","Wed-1PM","Thu-9AM","Thu-4PM","Fri-10AM","Fri-2PM"];
  const [tooltip, setTooltip] = React.useState(null);
  return (
    <div style={{ overflowX:"auto" }}>
      <div style={{ display:"grid", gridTemplateColumns:`36px repeat(${DAYS.length},1fr)`, gap:3, minWidth:340 }}>
        <div/>
        {DAYS.map(d=><div key={d} style={{ textAlign:"center", fontSize:10, fontWeight:700, color:"var(--text2)", padding:"4px 0" }}>{d}</div>)}
        {HOURS.map(h=>(
          <React.Fragment key={h}>
            <div style={{ fontSize:9, color:"var(--text3)", display:"flex", alignItems:"center", paddingRight:4 }}>{h}</div>
            {DAYS.map(d=>{
              const key=`${d}-${h}`;
              const free=FREE.includes(key);
              return (
                <div key={key}
                  className={`avail-slot ${free?"slot-free":"slot-busy"}`}
                  style={{ height:22, position:"relative" }}
                  onMouseEnter={()=>setTooltip(free?`Available ${d} ${h} — 1:1 interview`:null)}
                  onMouseLeave={()=>setTooltip(null)}
                  title={free?"Available for 1:1 interview":"Unavailable"}>
                  {free?"✓":""}
                </div>
              );
            })}
          </React.Fragment>
        ))}
      </div>
      <div style={{ display:"flex", gap:12, marginTop:10, fontSize:11, color:"var(--text2)" }}>
        <span style={{ display:"flex",alignItems:"center",gap:5 }}><div style={{width:10,height:10,borderRadius:2,background:"rgba(0,229,153,.2)",border:"1px solid rgba(0,229,153,.4)"}}/>Available</span>
        <span style={{ display:"flex",alignItems:"center",gap:5 }}><div style={{width:10,height:10,borderRadius:2,background:"var(--bg3)",border:"1px solid var(--border)"}}/>Unavailable</span>
      </div>
    </div>
  );
}


function TTSTabs({ tab, setTab }) {
  const tabs = ["overview","resume","certificates","feedback","availability"];
  return (
    <div className="tabs">
      {tabs.map(t => (
        <button key={t} onClick={() => setTab(t)} className={`tab-btn${tab===t?" tab-active":""}`} style={{ textTransform:"capitalize" }}>{t}</button>
      ))}
    </div>
  );
}

function OverviewTab({ sel, tts }) {
  return (
    <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
      <Card>
        <PanelHdr title="🏅 TTS Breakdown"/>
        <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
          {[
            { label:"Expertise",       val:tts.breakdown.expertise,   color:C.indigo },
            { label:"Teaching Clarity",val:tts.breakdown.clarity,     color:C.purple },
            { label:"Student Feedback",val:tts.breakdown.feedback,    color:C.green },
            { label:"Reliability",     val:tts.breakdown.reliability, color:C.amber },
          ].map(s => (
            <div key={s.label}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
                <span style={{ fontSize:12, color:"var(--text2)" }}>{s.label}</span>
                <span style={{ fontSize:12, fontWeight:700, color:s.color }}>{s.val}/100</span>
              </div>
              <ProgressBar pct={s.val} color={s.color} h={7}/>
            </div>
          ))}
        </div>
        <div style={{ marginTop:14, padding:"10px 12px", background:"var(--cyan-dim)", borderRadius:10, fontSize:12, color:C.cyan }}>
          TTS = 0.35×Expertise + 0.25×Clarity + 0.20×Feedback + 0.20×Reliability
        </div>
      </Card>

      <Card>
        <PanelHdr title="🎥 Demo Video Analysis"/>
        <div style={{ background:"var(--bg3)", border:"1px dashed var(--border2)", borderRadius:12, padding:"20px", textAlign:"center", marginBottom:14 }}>
          <div style={{ fontSize:32, marginBottom:6 }}>▶️</div>
          <div style={{ fontSize:13, color:"var(--text2)" }}>Demo Video Uploaded</div>
          <div style={{ fontSize:11, color:C.text3 }}>AI Analysis Complete</div>
        </div>
        {[
          { label:"Speech Clarity", val:91, color:C.green },
          { label:"Engagement",     val:87, color:C.indigo },
          { label:"Confidence",     val:93, color:C.purple },
          { label:"Pacing",         val:85, color:C.amber },
        ].map(m => (
          <div key={m.label} style={{ display:"flex", alignItems:"center", gap:10, marginBottom:8 }}>
            <span style={{ fontSize:12, color:C.text2, width:110, flexShrink:0 }}>{m.label}</span>
            <ProgressBar pct={m.val} color={m.color} h={6}/>
            <span style={{ fontSize:11, fontWeight:700, color:m.color, width:32, textAlign:"right" }}>{m.val}%</span>
          </div>
        ))}
      </Card>

      <Card>
        <PanelHdr title="🎯 Extracted Skills"/>
        <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:14 }}>
          {sel.skills.map(s => <span key={s} className="skill-tag">{s}</span>)}
        </div>
        <div style={{ fontSize:12, fontWeight:600, color:C.text, marginBottom:8 }}>Skill Graph</div>
        <div style={{ padding:"10px", background:"var(--bg3)", borderRadius:10, fontFamily:"monospace", fontSize:11, color:C.text2, lineHeight:1.8 }}>
          {sel.sub}<br/>
          {sel.skills.map((s,i) => <span key={s}>{"  "}{i===sel.skills.length-1?"└":"├"}── {s}<br/></span>)}
        </div>
      </Card>

      <Card>
        <PanelHdr title="📋 Experience Timeline"/>
        {[
          { year:"2021–Present", role:`${sel.sub} Teacher`,   org:"St. Xavier's School" },
          { year:"2018–2021",    role:`${sel.sub} Lecturer`,  org:"Delhi University" },
          { year:"2016–2018",    role:"Teaching Assistant",   org:"IIT Mumbai" },
        ].map((e, i) => (
          <div key={i} style={{ display:"flex", gap:12, marginBottom:12 }}>
            <div style={{ display:"flex", flexDirection:"column", alignItems:"center" }}>
              <div style={{ width:10, height:10, borderRadius:"50%", background:C.indigo, marginTop:2, flexShrink:0 }}/>
              {i<2 && <div style={{ width:2, height:30, background:"var(--border)", marginTop:2 }}/>}
            </div>
            <div>
              <div style={{ fontSize:12, fontWeight:600, color:C.text }}>{e.role}</div>
              <div style={{ fontSize:11, color:"var(--text2)" }}>{e.org}</div>
              <div style={{ fontSize:10, color:C.text3 }}>{e.year}</div>
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}

function ResumeTab({ sel }) {
  const analysis = aiService.analyzeResume(sel);
  return (
    <Card>
      <PanelHdr title="📄 Resume Intelligence" right={<Badge c={C.green}>Authenticity: {analysis.authenticity}%</Badge>}/>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
        <div>
          <div style={{ fontSize:13, fontWeight:600, color:C.text, marginBottom:10 }}>Extracted Information</div>
          {[
            { k:"Name", v:sel.name }, { k:"Subject", v:sel.sub },
            { k:"Experience", v:`${sel.exp} years` }, { k:"Location", v:sel.loc },
            { k:"Mode", v:sel.mode }, { k:"Salary Range", v:sel.sal },
          ].map(r => (
            <div key={r.k} style={{ display:"flex", justifyContent:"space-between", padding:"8px 0", borderBottom:'1px solid var(--border)' }}>
              <span style={{ fontSize:12, color:C.text3 }}>{r.k}</span>
              <span style={{ fontSize:12, fontWeight:500, color:C.text }}>{r.v}</span>
            </div>
          ))}
        </div>
        <div>
          <div style={{ fontSize:13, fontWeight:600, color:C.text, marginBottom:10 }}>AI Analysis</div>
          {[
            { label:"Authenticity Score", val:analysis.authenticity, c:C.green },
            { label:"Skill Match",        val:analysis.skillMatch,   c:C.indigo },
            { label:"Experience Valid",   val:analysis.expValid,     c:C.green },
            { label:"Fraud Risk",         val:analysis.fraudRisk,    c:C.red, invert:true },
          ].map(s => (
            <div key={s.label} style={{ marginBottom:10 }}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
                <span style={{ fontSize:12, color:"var(--text2)" }}>{s.label}</span>
                <span style={{ fontSize:12, fontWeight:700, color:s.c }}>{s.val}%</span>
              </div>
              <ProgressBar pct={s.invert?100-s.val:s.val} color={s.c} h={6}/>
            </div>
          ))}
          <div style={{ marginTop:12, padding:"10px", background:"var(--green-dim)", borderRadius:10, fontSize:12, color:"var(--green)" }}>
            ✅ Resume passes all authenticity checks. No suspicious patterns detected.
          </div>
        </div>
      </div>
    </Card>
  );
}

function CertificatesTab({ sel }) {
  return (
    <Card>
      <PanelHdr title="🎓 Certificate Verification"/>
      <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
        {sel.cert.map((c, i) => (
          <div key={c} style={{ border:'1px solid var(--border)', borderRadius:12, padding:'14px', display:'flex', alignItems:'center', gap:14 }}>
            <div style={{ width:48, height:48, borderRadius:10, background:"var(--cyan-dim)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:24, flexShrink:0 }}>🎓</div>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:14, fontWeight:600, color:C.text }}>{c}</div>
              <div style={{ fontSize:12, color:C.text2, marginTop:2 }}>Issued by: National Board of Education · {2020+i}</div>
              <div style={{ fontSize:11, color:C.text3 }}>Reg: NB{2024+i}0{sel.id.slice(-4)}</div>
            </div>
            <div style={{ textAlign:"center" }}>
              <Badge c={C.green}>✓ Verified</Badge>
              <div style={{ fontSize:10, color:C.text3, marginTop:4 }}>OCR + API Check</div>
            </div>
          </div>
        ))}
      </div>
      <div style={{ marginTop:14, padding:"12px", background:"var(--purple-dim)", borderRadius:10, fontSize:12, color:C.purple }}>
        🔗 Blockchain verification available. Hash: 0x3f8c...d924
      </div>
    </Card>
  );
}

function FeedbackTab({ sel }) {
  const reviews = [
    { student:"Riya S.",  rating:5, text:"Excellent explanation of calculus. Very patient.", sentiment:"positive" },
    { student:"Amit K.",  rating:4, text:"Good teaching but sometimes rushes through topics.", sentiment:"neutral" },
    { student:"Pooja M.", rating:5, text:"Best maths teacher I've ever had. Highly recommend.", sentiment:"positive" },
  ];
  return (
    <Card>
      <PanelHdr title="⭐ Student Feedback Intelligence"
        right={<div style={{ display:"flex", gap:8, alignItems:"center" }}>
          <span style={{ fontSize:20, fontWeight:700, color:C.amber }}>{sel.feedback}</span>
          <span style={{ fontSize:12, color:C.text3 }}>/ 5.0</span>
        </div>}/>
      <div style={{ marginBottom:14 }}>
        <div style={{ fontSize:12, fontWeight:600, color:C.text, marginBottom:8 }}>Sentiment Distribution</div>
        <div style={{ display:"flex", gap:8 }}>
          {[{label:"Positive",pct:72,c:C.green},{label:"Neutral",pct:20,c:C.amber},{label:"Negative",pct:8,c:C.red}].map(s=>(
            <div key={s.label} style={{flex:1,textAlign:"center",padding:"10px",background:s.c+"10",borderRadius:10,border:`1px solid ${s.c}22`}}>
              <div style={{fontSize:16,fontWeight:700,color:s.c}}>{s.pct}%</div>
              <div style={{fontSize:11,color:C.text3}}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
        {reviews.map((r, i) => (
          <div key={i} style={{ border:'1px solid var(--border)', borderRadius:12, padding:'14px' }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
              <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                <Av i={r.student.slice(0,2)} s={28} colors={[C.cyan,C.indigo]}/>
                <span style={{ fontSize:13, fontWeight:500, color:C.text }}>{r.student}</span>
              </div>
              <div style={{ display:"flex", gap:2 }}>
                {[1,2,3,4,5].map(s => <span key={s} style={{ fontSize:14, color:s<=r.rating?C.amber:'var(--border2)' }}>★</span>)}
              </div>
            </div>
            <p style={{ fontSize:13, color:C.text2, lineHeight:1.5 }}>{r.text}</p>
            <div style={{ marginTop:8 }}>
              <Badge c={r.sentiment==="positive"?C.green:r.sentiment==="neutral"?C.amber:C.red} sm>
                {r.sentiment==="positive"?"😊 Positive":r.sentiment==="neutral"?"😐 Neutral":"😞 Negative"}
              </Badge>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

export function TTSEngineComponents({ teachers, navigate }) {
  const [sel, setSel] = useState(teachers[0]);
  const [tab, setTab] = useState("overview");
  const tts = aiService.computeTTS(sel);

  return (
    <div style={{ display:"flex", gap:18, alignItems:"flex-start" }}>
      <div style={{ width:240, flexShrink:0, display:"flex", flexDirection:"column", gap:8 }}>
        <div style={{ fontSize:13, fontWeight:600, color:C.text, marginBottom:4 }}>All Teachers</div>
        {teachers.map(t => (
          <div key={t.id} onClick={() => setSel(t)}
            style={{ padding:"10px 12px", borderRadius:12, border:`1.5px solid ${sel.id===t.id?C.cyan:"var(--border)"}`,
              background:sel.id===t.id?"var(--cyan-dim)":"var(--surface)", cursor:"pointer", transition:"all .15s" }}>
            <div style={{ display:"flex", alignItems:"center", gap:10 }}>
              <Av i={t.av} s={34}/>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontSize:12, fontWeight:600, color:C.text, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{t.name}</div>
                <div style={{ fontSize:11, color:C.text3 }}>{t.sub}</div>
              </div>
              <div style={{ fontSize:13, fontWeight:700, color:t.tts>=90?C.green:t.tts>=80?C.amber:C.red }}>{t.tts}</div>
            </div>
            <div style={{ marginTop:8 }}>
              <ProgressBar pct={t.tts} color={t.tts>=90?C.green:t.tts>=80?C.amber:C.red} h={4}/>
            </div>
            <div style={{ marginTop:6 }}>
              <Badge c={t.status==="verified"?C.green:t.status==="pending"?C.amber:C.red} sm>{t.status}</Badge>
            </div>
          </div>
        ))}
      </div>

      <div style={{ flex:1, display:"flex", flexDirection:"column", gap:14 }}>
        <Card>
          <div style={{ display:"flex", alignItems:"center", gap:16, flexWrap:"wrap" }}>
            <Av i={sel.av} s={64}/>
            <div style={{ flex:1 }}>
              <div style={{ display:"flex", alignItems:"center", gap:10, flexWrap:"wrap", marginBottom:6 }}>
                <h2 style={{ fontSize:20, fontWeight:700, color:C.text, margin:0 }}>{sel.name}</h2>
                <Badge c={sel.status==="verified"?C.green:sel.status==="pending"?C.amber:C.red}>
                  {sel.status==="verified"?"✓ Verified":sel.status==="pending"?"⏳ Pending":"⛔ Suspended"}
                </Badge>
              </div>
              <div style={{ fontSize:13, color:C.text2, marginBottom:8 }}>{sel.sub} Specialist · {sel.exp} yrs exp · {sel.loc}, {sel.state}</div>
              <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                <Badge c={modeColor[sel.mode]||C.indigo} sm>{sel.mode}</Badge>
                {sel.cert.map(c => <Badge key={c} c={C.purple} sm>{c}</Badge>)}
                {sel.rural && <Badge c={C.amber} sm>🌾 Rural Priority</Badge>}
              </div>
            </div>
            <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:8 }}>
              <TTSMeter score={tts.score} size={110}/>
              <Btn v="outline" sm>↻ Recalculate TTS</Btn>
            </div>
          </div>
        </Card>

        <TTSTabs tab={tab} setTab={setTab}/>
        {tab==="overview"     && <OverviewTab sel={sel} tts={tts}/>}
        {tab==="resume"       && <ResumeTab sel={sel}/>}
        {tab==="certificates" && <CertificatesTab sel={sel}/>}
        {tab==="feedback"     && <FeedbackTab sel={sel}/>}
        {tab==="availability" && <Card><PanelHdr title="📅 Availability Calendar" sub="Click slot to schedule 1:1 interview"/><AvailCalendar/></Card>}
      </div>
    </div>
  );
}
