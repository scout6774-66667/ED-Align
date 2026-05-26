import { useState } from "react";
import { useApp } from "../../context/AppContext";
import { Av } from "../common/index";
import { C } from "../../utils/colors";

const NAV = [
  { id:"dashboard",   icon:"⊞",  label:"Dashboard" },
  { id:"tts",         icon:"🏅",  label:"TTS Engine" },
  { id:"ai-match",    icon:"🧠",  label:"AI Matching" },
  { id:"recruitment", icon:"⚡",  label:"Recruitment" },
  { id:"allocation",  icon:"🗺",  label:"Allocation" },
  { id:"analytics",   icon:"📊",  label:"Analytics" },
  { id:"chat",        icon:"💬",  label:"Chat" },
];

export function Sidebar() {
  const { page, navigate, sideOpen, setSideOpen, user, logout } = useApp();
  return (
    <>
      {sideOpen && <div className="overlay" onClick={() => setSideOpen(false)}/>}
      <aside className={`sidebar${sideOpen?" sidebar-open":""}`}>
        <div className="sidebar-brand">
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <div style={{ width:32, height:32, borderRadius:8, background:"linear-gradient(135deg,#00D4FF,#4F8EF7)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, boxShadow:"0 0 12px rgba(0,212,255,.4)" }}>🎓</div>
            <span className="brand">EduAlign <em>AI</em></span>
          </div>
          <button className="close-x" onClick={() => setSideOpen(false)}>✕</button>
        </div>

        <nav className="sidebar-nav">
          {NAV.map((n, i) => (
            <button key={n.id} onClick={() => navigate(n.id)}
              className={`nav-btn${page===n.id?" nav-active":""}`}
              style={{ animationDelay:`${i*0.04}s` }}>
              <span className="nav-icon">{n.icon}</span>
              <span className="nav-lbl">{n.label}</span>
              {page===n.id && <span className="nav-dot"/>}
            </button>
          ))}
        </nav>

        <div className="sidebar-foot">
          <Av i={user?.name?.slice(0,2)||"PS"} s={34}/>
          <div style={{ flex:1, minWidth:0 }}>
            <div style={{ fontSize:13, fontWeight:600, color:C.text, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
              {user?.name||"Admin"}
            </div>
            <div style={{ fontSize:11, color:C.text3 }}>{user?.role||"Admin"}</div>
          </div>
          <button onClick={logout} style={{ background:"none", border:"none", cursor:"pointer", fontSize:15, color:C.text3, transition:"color .15s" }}
            onMouseEnter={e=>e.target.style.color=C.red} onMouseLeave={e=>e.target.style.color=C.text3}>⇠</button>
        </div>
      </aside>
    </>
  );
}

export function Topbar() {
  const { page, navigate, unreadNotifs, setSideOpen } = useApp();
  const [q, setQ] = useState("");
  const [focused, setFocused] = useState(false);
  const titles = {
    dashboard:"Dashboard", tts:"TTS Engine", "ai-match":"AI Matching",
    recruitment:"Recruitment", allocation:"Allocation", analytics:"Analytics", chat:"Chat"
  };
  return (
    <header className="topbar">
      <button className="ham" onClick={() => setSideOpen(o => !o)}>☰</button>

      <div style={{ display:"flex", alignItems:"center", gap:8 }}>
        <div style={{ width:2, height:20, borderRadius:2, background:"var(--cyan)", boxShadow:"0 0 6px var(--cyan)" }}/>
        <span className="page-title">{titles[page]||"Dashboard"}</span>
      </div>

      <div className={`search-box${focused?" search-focused":""}`}>
        <span style={{ color:"var(--text3)", fontSize:13 }}>⌕</span>
        <input value={q} onChange={e => setQ(e.target.value)}
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
          placeholder="Search teachers, subjects, regions..."/>
        {q && <span style={{ fontSize:10, background:"var(--cyan)", color:"#001828", padding:"2px 7px", borderRadius:8, fontWeight:800, letterSpacing:.3 }}>AI</span>}
      </div>

      <div className="topbar-right">
        <button className="icon-btn" onClick={() => navigate("chat")} style={{ position:"relative" }}>
          💬{unreadNotifs>0 && <span className="badge">{unreadNotifs}</span>}
        </button>
        <div style={{ width:1, height:24, background:"var(--border)" }}/>
        <Av i="PS" s={32}/>
      </div>
    </header>
  );
}
