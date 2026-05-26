import { useState, useEffect, useCallback } from "react";
import { Card, Badge, Btn, Av, PanelHdr, ProgressBar, EmptyState } from "../common/index";
import { C, modeColor } from "../../utils/colors";
import { aiService } from "../../services/index";
import { matchingAPI } from "../../services/api";

export function AIMatchComponents({ teachers, saved, toggleSave, navigate, showToast }) {
  const [query, setQuery]     = useState("");
  const [filters, setFilters] = useState({ mode:"", subject:"", minTTS:0, rural:false });
  const [results, setResults] = useState(teachers);
  const [sel, setSel]         = useState(null);
  const [searching, setSearching] = useState(false);

  const subjects = [...new Set(teachers.map(t => t.sub))];

  // Normalize a backend teacher record to match DB shape for rendering
  const normalizeTeacher = (t) => ({
    id: t.teacher_id || t.id,
    name: t.name,
    sub: Array.isArray(t.subjects) ? t.subjects[0] : (t.sub || ""),
    tts: t.tts_score || t.tts || 0,
    match: t.tts_score || t.match || 0,
    loc: t.location || t.loc || "",
    state: t.state || "",
    mode: t.teaching_mode || t.mode || "Hybrid",
    av: (t.name || "??").slice(0, 2).toUpperCase(),
    exp: t.experience_years || t.exp || 0,
    sal: t.sal || "",
    skills: t.skills || [],
    cert: t.certifications || t.cert || [],
    status: t.status || "verified",
    rural: t.is_rural_priority || t.rural || false,
    feedback: t.feedback || 0,
  });

  const runSearch = useCallback(async () => {
    if (query.trim()) {
      setSearching(true);
      try {
        const backendResults = await matchingAPI.search(query, {
          mode: filters.mode || undefined,
          subject: filters.subject || undefined,
          min_tts: filters.minTTS || 0,
          rural_only: filters.rural,
        });
        // Backend returns array of teacher objects - normalize and use
        if (Array.isArray(backendResults) && backendResults.length > 0) {
          let res = backendResults.map(normalizeTeacher);
          if (filters.minTTS) res = res.filter(t => t.tts >= filters.minTTS);
          setResults(res);
          setSearching(false);
          return;
        }
      } catch {}
      setSearching(false);
    }
    // Fallback: filter local teachers
    let res = teachers;
    if (query) res = aiService.matchTeachers(query, res);
    if (filters.mode)    res = res.filter(t => t.mode === filters.mode);
    if (filters.subject) res = res.filter(t => t.sub === filters.subject);
    if (filters.minTTS)  res = res.filter(t => t.tts >= filters.minTTS);
    if (filters.rural)   res = res.filter(t => t.rural);
    setResults(res);
  }, [query, filters, teachers]);

  useEffect(() => {
    const t = setTimeout(runSearch, 300); // debounce
    return () => clearTimeout(t);
  }, [runSearch]);

  return (
    <>
      <Card style={{ marginBottom:0 }}>
        <div style={{ display:"flex", gap:12, alignItems:"center", flexWrap:"wrap" }}>
          <div style={{ flex:1, minWidth:200, display:"flex", alignItems:"center", gap:8, background:"var(--bg3)", border:"1.5px solid var(--border2)", borderRadius:10, padding:"0 12px" }}>
            <span style={{ color:"var(--text3)" }}>🔍</span>
            <input value={query} onChange={e => setQuery(e.target.value)}
              placeholder="Search: 'Algebra teacher', 'Physics hybrid'..."
              style={{ flex:1, border:"none", background:"transparent", outline:"none", fontSize:13, padding:"10px 0", fontFamily:"inherit", color:C.text }}/>
            {query && <Badge c={C.indigo} sm>{searching ? "Searching..." : "AI Search"}</Badge>}
          </div>
          <select value={filters.mode} onChange={e => setFilters(f => ({...f,mode:e.target.value}))} className="form-select">
            <option value="">All Modes</option>
            <option>Online</option><option>Offline</option><option>Hybrid</option>
          </select>
          <select value={filters.subject} onChange={e => setFilters(f => ({...f,subject:e.target.value}))} className="form-select">
            <option value="">All Subjects</option>
            {subjects.map(s => <option key={s}>{s}</option>)}
          </select>
          <select value={filters.minTTS} onChange={e => setFilters(f => ({...f,minTTS:+e.target.value}))} className="form-select">
            <option value="0">Any TTS</option>
            <option value="90">TTS ≥ 90</option>
            <option value="85">TTS ≥ 85</option>
            <option value="80">TTS ≥ 80</option>
          </select>
          <label style={{ display:"flex", alignItems:"center", gap:6, fontSize:13, color:"var(--text2)", cursor:"pointer" }}>
            <input type="checkbox" checked={filters.rural} onChange={e => setFilters(f => ({...f,rural:e.target.checked}))}/>
            🌾 Rural Only
          </label>
          <Badge c={C.indigo}>{results.length} Results</Badge>
        </div>
      </Card>

      <div style={{ display:"flex", gap:18 }}>
        <div style={{ flex:1, display:"flex", flexDirection:"column", gap:10 }}>
          {results.length===0
            ? <EmptyState icon="🔍" title="No matches found" sub="Try different search terms or filters"/>
            : results.map((t, i) => (
              <div key={t.id} onClick={() => setSel(t)}
                className={`rec-card slide-up${sel?.id===t.id?" rec-selected":""}`}
                style={{ animationDelay:`${i*0.05}s`, cursor:"pointer" }}>
                <div className="rec-main">
                  <Av i={t.av} s={46}/>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ display:"flex", gap:8, alignItems:"center", flexWrap:"wrap", marginBottom:4 }}>
                      <span style={{ fontSize:14, fontWeight:600, color:C.text }}>{t.name}</span>
                      <Badge c={t.match>=95?C.green:t.match>=90?C.amber:C.indigo}>{t.match}% match</Badge>
                      <Badge c={modeColor[t.mode]} sm>{t.mode}</Badge>
                      {t.rural && <Badge c={C.amber} sm>🌾 Rural</Badge>}
                    </div>
                    <div style={{ fontSize:12, color:"var(--text2)", marginBottom:6 }}>{t.sub} · {t.exp} yrs · 📍{t.loc} · {t.sal}</div>
                    <div style={{ display:"flex", gap:5, flexWrap:"wrap", marginBottom:8 }}>
                      {(t.skills||[]).map(s => <span key={s} className="skill-tag">{s}</span>)}
                    </div>
                    <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                      <span style={{ fontSize:11, color:"var(--text2)", width:24 }}>TTS</span>
                      <ProgressBar pct={t.tts} color={t.tts>=90?C.green:t.tts>=80?C.amber:C.red} h={6}/>
                      <span style={{ fontSize:12, fontWeight:700, color:t.tts>=90?C.green:t.tts>=80?C.amber:C.red }}>{t.tts}</span>
                    </div>
                  </div>
                  <div style={{ display:"flex", flexDirection:"column", gap:6, flexShrink:0 }}>
                    <button onClick={e => { e.stopPropagation(); toggleSave(t.id); }}
                      style={{ background:"none", border:"none", cursor:"pointer", fontSize:20, color:saved.includes(t.id)?C.red:"var(--border2)" }}>♥</button>
                    <Btn sm onClick={e => { e.stopPropagation(); showToast(`Shortlisted ${t.name}`); }}>Shortlist</Btn>
                  </div>
                </div>
              </div>
            ))
          }
        </div>

        {sel && (
          <div style={{ width:280, flexShrink:0, position:"sticky", top:0, height:"fit-content" }}>
            <Card className="fade-in">
              <div style={{ textAlign:"center", marginBottom:16 }}>
                <Av i={sel.av} s={56} colors={[C.indigo,C.purple]}/>
                <div style={{ fontSize:15, fontWeight:700, color:C.text, marginTop:10 }}>{sel.name}</div>
                <div style={{ fontSize:12, color:"var(--text2)", marginTop:4 }}>{sel.sub} · {sel.loc}</div>
                <div style={{ fontSize:28, fontWeight:800, color:C.cyan, marginTop:8 }}>{sel.match}%</div>
                <div style={{ fontSize:11, color:"var(--text3)" }}>AI Match Score</div>
              </div>
              <div style={{ marginBottom:14 }}>
                <div style={{ fontSize:12, fontWeight:600, color:C.text, marginBottom:8 }}>Why this match?</div>
                {aiService.explainMatch(sel).map(r => (
                  <div key={r} style={{ fontSize:12, color:C.cyan, background:"var(--cyan-dim)", padding:"5px 10px", borderRadius:8, marginBottom:4 }}>✔ {r}</div>
                ))}
              </div>
              <div style={{ marginBottom:14 }}>
                <div style={{ fontSize:12, fontWeight:600, color:C.text, marginBottom:8 }}>Skill Graph</div>
                <div style={{ fontFamily:"monospace", fontSize:11, color:"var(--text2)", lineHeight:2, background:"var(--bg3)", padding:"8px 10px", borderRadius:8 }}>
                  {sel.sub}<br/>
                  {(sel.skills||[]).map((s,i) => <span key={s}>{"  "}{i===(sel.skills||[]).length-1?"└":"├"}── {s}<br/></span>)}
                </div>
              </div>
              <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                <Btn full onClick={() => navigate("recruitment")}>Schedule Interview</Btn>
                <Btn v="outline" full onClick={() => navigate("tts")}>View Full TTS</Btn>
              </div>
            </Card>
          </div>
        )}
      </div>
    </>
  );
}
