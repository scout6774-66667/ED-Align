import { useState } from "react";
import { Card, Badge, Btn, Av, PanelHdr } from "../common/index";
import { C, statusColor, statusLabel } from "../../utils/colors";
import { recruitmentAPI } from "../../services/api";

// Spec: darkens with progress light-gray → green
const STAGE_COLORS = [
  { bg:"rgba(122,156,197,.08)", border:"rgba(122,156,197,.25)" },
  { bg:"rgba(79,142,247,.12)",  border:"rgba(79,142,247,.3)"  },
  { bg:"rgba(245,166,35,.12)",  border:"rgba(245,166,35,.3)"  },
  { bg:"rgba(249,115,22,.12)",  border:"rgba(249,115,22,.3)"  },
  { bg:"rgba(0,229,153,.15)",   border:"rgba(0,229,153,.35)"  },
  { bg:"rgba(0,184,122,.2)",    border:"rgba(0,184,122,.4)"   },
];

export function PipelineTab({ applications, teachers, advanceApp }) {
  const [tooltip, setTooltip] = useState(null);
  const stages = ["registered","shortlisted","interview_scheduled","interview_completed","selected","allocated"];
  const getTeacher = tid => teachers?.find(t=>t.id===tid) || { name:"Unknown", sub:"—", av:"??" };

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:20 }}>
      {/* ── Spec: horizontal pill diagram ── */}
      <div style={{ overflowX:"auto" }}>
        <div style={{ display:"flex", alignItems:"center", gap:0, minWidth:760, padding:"4px 0" }}>
          {stages.map((stage, si) => {
            const cnt = applications?.filter(a=>a.status===stage).length || 0;
            const sc = statusColor[stage];
            return (
              <div key={stage} style={{ flex:1, display:"flex", alignItems:"center" }}>
                {/* pill */}
                <div className="pipe-pill" style={{
                  flex:1, background:STAGE_COLORS[si].bg,
                  border:`1px solid ${STAGE_COLORS[si].border}`,
                }}
                  onMouseEnter={e=>{e.currentTarget.style.borderColor=sc;e.currentTarget.style.boxShadow=`0 6px 20px ${sc}22`; setTooltip(si);}}
                  onMouseLeave={e=>{e.currentTarget.style.borderColor=STAGE_COLORS[si].border;e.currentTarget.style.boxShadow="none"; setTooltip(null);}}>
                  <div style={{ fontSize:22, fontWeight:800, color:sc, fontFamily:"'Space Mono',monospace" }}>{cnt}</div>
                  <div style={{ fontSize:10, color:sc, fontWeight:700, marginTop:2, letterSpacing:.3 }}>{statusLabel[stage]}</div>
                  {tooltip===si && (
                    <div style={{ fontSize:10, color:C.text3, marginTop:4, fontStyle:"italic" }}>{cnt} application{cnt!==1?"s":""} in stage</div>
                  )}
                </div>
                {si<stages.length-1 && (
                  <div style={{ color:C.text3, fontSize:18, flexShrink:0, margin:"0 2px" }}>›</div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Kanban columns ── */}
      <div style={{ display:"flex", gap:12, overflowX:"auto", minWidth:900 }}>
        {stages.map((stage, si) => {
          const apps = applications?.filter(a=>a.status===stage) || [];
          const sc = statusColor[stage];
          return (
            <div key={stage} style={{ flex:1, minWidth:140 }}>
              <div style={{ padding:"10px 12px", borderRadius:10, marginBottom:10, background:STAGE_COLORS[si].bg, borderTop:`2px solid ${sc}` }}>
                <div style={{ fontSize:10, fontWeight:700, color:sc, letterSpacing:.4, textTransform:"uppercase" }}>{statusLabel[stage]}</div>
                <div style={{ fontSize:22, fontWeight:800, color:sc, fontFamily:"'Space Mono',monospace" }}>{apps.length}</div>
              </div>
              <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                {apps.map(a => {
                  const t = getTeacher(a.tid);
                  return (
                    <div key={a.id} style={{ background:"var(--surface)", border:"1px solid var(--border)", borderRadius:10, padding:10, transition:"border-color .18s" }}
                      onMouseEnter={e=>e.currentTarget.style.borderColor=sc}
                      onMouseLeave={e=>e.currentTarget.style.borderColor="var(--border)"}>
                      <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:6 }}>
                        <Av i={t.av} s={28}/>
                        <div style={{ minWidth:0 }}>
                          <div style={{ fontSize:12, fontWeight:600, color:C.text, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{t.name}</div>
                          <div style={{ fontSize:10, color:C.text3 }}>{a.subject}</div>
                        </div>
                      </div>
                      <div style={{ fontSize:11, color:C.cyan, fontWeight:600, marginBottom:8, fontFamily:"'Space Mono',monospace" }}>Match: {a.matchScore}%</div>
                      {stage!=="allocated" && (
                        <button onClick={() => advanceApp?.(a.id)} style={{
                          width:"100%", padding:"5px", border:`1px solid ${C.cyan}55`,
                          borderRadius:7, background:"var(--cyan-dim)", color:C.cyan,
                          fontSize:11, cursor:"pointer", fontFamily:"inherit", fontWeight:600, transition:"all .15s",
                        }}
                          onMouseEnter={e=>{e.currentTarget.style.background=C.cyan;e.currentTarget.style.color="#001828";}}
                          onMouseLeave={e=>{e.currentTarget.style.background="var(--cyan-dim)";e.currentTarget.style.color=C.cyan;}}>
                          Advance →
                        </button>
                      )}
                    </div>
                  );
                })}
                {apps.length===0 && (
                  <div style={{ padding:20, textAlign:"center", color:C.text3, fontSize:11, border:"1px dashed var(--border2)", borderRadius:10 }}>Empty</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function InterviewsTab({ showToast, applications, teachers }) {
  const getTeacher = tid => teachers?.find(t=>t.id===tid) || { name:"Unknown", av:"??" };
  const scheduled = (applications||[]).filter(a=>a.status.includes("interview")).map(a => {
    const t = getTeacher(a.tid);
    return { id:a.id, teacher:t.name, av:t.av, inst:a.iid, subject:a.subject,
      time:a.status==="interview_completed"?"Completed":"Upcoming — check calendar",
      link:`meet.google.com/edu-${a.id.toLowerCase()}`, status:a.status==="interview_completed"?"completed":"confirmed" };
  });
  const interviews = scheduled.length>0 ? scheduled : [
    { id:"IV01", teacher:"Priya Mehta",  av:"PM", inst:"St. Xavier's", subject:"Mathematics", time:"Tomorrow 3:00 PM", link:"meet.google.com/abc-xyz", status:"confirmed" },
    { id:"IV02", teacher:"Arjun Sharma", av:"AS", inst:"Delhi PS",     subject:"Physics",     time:"Wed 11:00 AM",    link:"meet.google.com/def-uvw", status:"pending"   },
    { id:"IV03", teacher:"Sunita Das",   av:"SD", inst:"Jharkhand RHS",subject:"Chemistry",   time:"Thu 2:30 PM",     link:"meet.google.com/ghi-rst", status:"confirmed" },
  ];

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
      {interviews.map(iv => (
        <Card key={iv.id}>
          <div style={{ display:"flex", alignItems:"center", gap:16, flexWrap:"wrap" }}>
            <Av i={iv.av||iv.teacher.slice(0,2)} s={44}/>
            <div style={{ flex:1 }}>
              <div style={{ display:"flex", gap:10, alignItems:"center", flexWrap:"wrap", marginBottom:4 }}>
                <span style={{ fontSize:14, fontWeight:700, color:C.text }}>{iv.teacher}</span>
                <span style={{ color:C.text3 }}>↔</span>
                <span style={{ fontSize:13, fontWeight:600, color:C.text2 }}>{iv.inst}</span>
                <Badge c={iv.status==="confirmed"?C.green:C.amber}>{iv.status}</Badge>
              </div>
              <div style={{ fontSize:12, color:C.text2 }}>📚 {iv.subject} · 🕐 {iv.time}</div>
              <div style={{ fontSize:11, color:C.text3, marginTop:2 }}>🔗 {iv.link}</div>
            </div>
            <div style={{ display:"flex", gap:8, flexShrink:0 }}>
              <Btn sm onClick={()=>showToast?.("Joining meeting...")}>Join Meeting</Btn>
              <Btn v="outline" sm onClick={()=>showToast?.("Rescheduled")}>Reschedule</Btn>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}

export function SchedulerTab({ showToast }) {
  const [form, setForm] = useState({ teacher:"", institution:"", subject:"", datetime:"", mode:"Online" });
  const [submitting, setSubmitting] = useState(false);
  const set = (k,v) => setForm(f=>({...f,[k]:v}));

  const handleSchedule = async () => {
    if (!form.teacher||!form.institution||!form.datetime) { showToast?.("Fill all fields","error"); return; }
    setSubmitting(true);
    try { await recruitmentAPI.scheduleInterview(form); } catch {}
    showToast?.("Interview scheduled!");
    setForm({ teacher:"", institution:"", subject:"", datetime:"", mode:"Online" });
    setSubmitting(false);
  };

  // Spec: light-blue suggested, green confirmed, gray past
  const SLOTS = [
    { day:"Tuesday, May 20",   time:"10:00 AM", quality:"Best — both free", type:"confirmed" },
    { day:"Wednesday, May 21", time:"2:00 PM",  quality:"Good — minor conflict", type:"suggested" },
    { day:"Monday, May 19",    time:"9:00 AM",  quality:"Past slot",        type:"past" },
  ];
  const slotStyle = t => ({
    confirmed:{ bg:"rgba(0,229,153,.12)", border:"rgba(0,229,153,.4)", label:C.green,  badge:"Confirmed" },
    suggested:{ bg:"rgba(0,212,255,.08)", border:"rgba(0,212,255,.3)", label:C.cyan,   badge:"Suggested" },
    past:     { bg:"var(--bg3)",           border:"var(--border2)",    label:C.text3,  badge:"Past" },
  })[t];

  // Spec: availability calendar grid
  const DAYS = ["Mon","Tue","Wed","Thu","Fri"];
  const HOURS = ["9AM","10AM","11AM","2PM","3PM","4PM"];
  const FREE  = ["Mon-9AM","Tue-10AM","Tue-2PM","Wed-11AM","Thu-3PM","Fri-4PM"];

  return (
    <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:18 }}>
      {/* LEFT: scheduler + availability calendar */}
      <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
        <Card>
          <PanelHdr title="🗓 Schedule Interview"/>
          <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
            {[{label:"Teacher",key:"teacher",type:"text"},{label:"Institution",key:"institution",type:"text"},{label:"Subject",key:"subject",type:"text"},{label:"Date & Time",key:"datetime",type:"datetime-local"}].map(f => (
              <div key={f.key} className="form-group" style={{ marginBottom:0 }}>
                <label className="form-label">{f.label}</label>
                <input className="form-input" type={f.type} value={form[f.key]}
                  onChange={e=>set(f.key,e.target.value)} placeholder={`Enter ${f.label.toLowerCase()}`}/>
              </div>
            ))}
            <div className="form-group" style={{ marginBottom:0 }}>
              <label className="form-label">Mode</label>
              <select className="form-select" value={form.mode} onChange={e=>set("mode",e.target.value)}>
                <option>Online</option><option>Offline</option><option>Hybrid</option>
              </select>
            </div>
            <Btn full onClick={handleSchedule} disabled={submitting}>
              {submitting?"Scheduling…":"📅 Schedule Interview"}
            </Btn>
          </div>
        </Card>

        {/* Spec: availability calendar grid */}
        <Card>
          <PanelHdr title="📅 Teacher Availability" sub="Hover slot for details"/>
          <div style={{ overflowX:"auto" }}>
            <div style={{ display:"grid", gridTemplateColumns:`40px repeat(${DAYS.length},1fr)`, gap:3, minWidth:280 }}>
              {/* header */}
              <div/>
              {DAYS.map(d => <div key={d} style={{ textAlign:"center", fontSize:10, fontWeight:700, color:C.text2, padding:"4px 0" }}>{d}</div>)}
              {/* rows */}
              {HOURS.map(h => (
                <>
                  <div key={h} style={{ fontSize:9, color:C.text3, display:"flex", alignItems:"center", paddingRight:4 }}>{h}</div>
                  {DAYS.map(d => {
                    const key = `${d}-${h}`;
                    const free = FREE.includes(key);
                    return (
                      <div key={key} className={`avail-slot ${free?"slot-free":"slot-busy"}`}
                        title={free?"Available for 1:1 interview":"Unavailable"}
                        style={{ height:24 }}>
                        {free?"✓":""}
                      </div>
                    );
                  })}
                </>
              ))}
            </div>
          </div>
          <div style={{ display:"flex", gap:12, marginTop:12, fontSize:11, color:C.text2 }}>
            <span style={{ display:"flex", alignItems:"center", gap:5 }}>
              <div style={{ width:10, height:10, borderRadius:2, background:"rgba(0,229,153,.2)", border:"1px solid rgba(0,229,153,.4)" }}/>Free
            </span>
            <span style={{ display:"flex", alignItems:"center", gap:5 }}>
              <div style={{ width:10, height:10, borderRadius:2, background:"var(--bg3)", border:"1px solid var(--border)" }}/>Busy
            </span>
          </div>
        </Card>
      </div>

      {/* RIGHT: AI slots + shortlist */}
      <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
        <Card>
          <PanelHdr title="🤖 AI Slot Recommendations"/>
          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            {SLOTS.map((s,i) => {
              const st = slotStyle(s.type);
              return (
                <div key={i} style={{ borderRadius:10, padding:12, cursor:"pointer", transition:"all .15s", background:st.bg, border:`1px solid ${st.border}` }}
                  onMouseEnter={e=>{e.currentTarget.style.borderColor=C.cyan;e.currentTarget.style.boxShadow=`0 0 10px var(--cyan-dim)`;}}
                  onMouseLeave={e=>{e.currentTarget.style.borderColor=st.border;e.currentTarget.style.boxShadow="none";}}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                    <div>
                      <div style={{ fontSize:12, fontWeight:600, color:C.text }}>{s.day} · {s.time}</div>
                      <div style={{ fontSize:11, color:C.text2, marginTop:2 }}>{s.quality}</div>
                    </div>
                    <Badge c={st.label} sm>{st.badge}</Badge>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card>
          <PanelHdr title="📋 AI Shortlist Ranking"/>
          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            {[
              { name:"Priya Mehta",  score:97, reason:"Highest TTS + subject match" },
              { name:"Arjun Sharma", score:91, reason:"Strong physics background"   },
              { name:"Sunita Das",   score:88, reason:"Rural priority + chemistry"  },
            ].map((r,i) => (
              <div key={i} style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 12px", background:"var(--bg3)", borderRadius:10, border:"1px solid var(--border)" }}>
                <div style={{ width:26, height:26, borderRadius:"50%", background:`linear-gradient(135deg,${C.cyan},${C.indigo})`, color:"#001828", display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:800, flexShrink:0 }}>#{i+1}</div>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:12, fontWeight:600, color:C.text }}>{r.name}</div>
                  <div style={{ fontSize:11, color:C.text3 }}>{r.reason}</div>
                </div>
                <Badge c={C.green} sm>{r.score}%</Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

export function StatusTrackerTab({ applications, teachers }) {
  const getTeacher = tid => teachers?.find(t=>t.id===tid) || { name:"Unknown", av:"??" };
  const stages = ["registered","shortlisted","interview_scheduled","interview_completed","selected","allocated"];

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
      {(applications||[]).map(a => {
        const t = getTeacher(a.tid);
        const idx = stages.indexOf(a.status);
        return (
          <Card key={a.id}>
            <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:18, flexWrap:"wrap" }}>
              <Av i={t.av} s={40}/>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:14, fontWeight:700, color:C.text }}>{t.name}</div>
                <div style={{ fontSize:12, color:C.text2 }}>{a.subject} · Applied {a.appliedAt}</div>
              </div>
              <Badge c={statusColor[a.status]}>{statusLabel[a.status]}</Badge>
            </div>

            {/* Spec: vertical timeline — dashed pending, solid done, glow active */}
            <div style={{ position:"relative", overflowX:"auto" }}>
              <div style={{ display:"flex", gap:0, minWidth:480 }}>
                {stages.map((s, i) => {
                  const done = i<idx, active = i===idx, pending = i>idx;
                  const sc = statusColor[s];
                  return (
                    <div key={s} style={{ flex:1, textAlign:"center", position:"relative" }}>
                      {/* connecting line */}
                      {i<stages.length-1 && (
                        <div style={{
                          position:"absolute", left:"50%", top:11, right:"-50%", height:2, zIndex:0,
                          ...(done
                            ? { background:sc }
                            : { background:"repeating-linear-gradient(90deg,var(--border2) 0,var(--border2) 6px,transparent 6px,transparent 12px)" }),
                        }}/>
                      )}
                      {/* node */}
                      <div className={`tl-node-${done?"done":active?"active":"pending"}`} style={{
                        width:22, height:22, borderRadius:"50%", margin:"0 auto 8px",
                        display:"flex", alignItems:"center", justifyContent:"center",
                        color:done||active?"#001828":C.text3, fontSize:9, fontWeight:800,
                        position:"relative", zIndex:1, transition:"all .3s",
                      }}>
                        {done?"✓":active?"●":i+1}
                      </div>
                      <div style={{ fontSize:9, color:active?sc:done?sc:C.text3, fontWeight:active?700:400, lineHeight:1.3, padding:"0 2px" }}>
                        {statusLabel[s]}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
