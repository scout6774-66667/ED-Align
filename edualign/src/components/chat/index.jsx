import { useState, useRef, useEffect, useMemo } from "react";
import { Av, Btn } from "../common/index";
import { C } from "../../utils/colors";
import { chatAPI } from "../../services/api";

export function ChatComponents({ teachers=[], msgs={}, sendMsg, showToast }) {
  const [selConv, setSelConv] = useState("T102");
  const [input, setInput]     = useState("");
  const [aiMode, setAiMode]   = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [search, setSearch]   = useState("");
  const [ripple, setRipple]   = useState(false);
  const bottomRef = useRef(null);
  const wsRef     = useRef(null);

  const selectedTeacher = useMemo(() => teachers.find(t => t.id===selConv), [teachers, selConv]);
  const convMsgs        = useMemo(() => msgs[selConv] || [], [msgs, selConv]);

  useEffect(() => {
    try {
      const ws = chatAPI.connectWS("U01", data => {
        if (data?.text) sendMsg(data.sender_id||selConv, data.text);
      });
      wsRef.current = ws;
    } catch {}
    return () => { try { wsRef.current?.close(); } catch {} };
  }, [sendMsg, selConv]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior:"smooth" });
    if (convMsgs.length > 0) {
      setRipple(true);
      setTimeout(() => setRipple(false), 600);
    }
  }, [convMsgs]);

  const contacts = useMemo(() => teachers
    .filter(t => t.name?.toLowerCase().includes(search.toLowerCase()))
    .slice(0,10)
    .map(t => ({
      id:t.id, name:t.name, sub:t.sub, av:t.av,
      last:(msgs[t.id]||[]).slice(-1)[0]?.text||"No messages yet",
      unread:(msgs[t.id]||[]).filter(m=>!m.self).length,
    })), [teachers, msgs, search]);

  const send = async () => {
    if (!input.trim()) return;
    const text = input.trim();
    sendMsg(selConv, text);
    setInput("");
    if (selConv!=="ai") {
      try { await chatAPI.sendMessage(selConv, text); } catch {}
    }
    if (aiMode || selConv==="ai") {
      setAiLoading(true);
      setTimeout(() => {
        const replies = [
          "I'll forward this to the relevant institution.",
          "Noted! Interview scheduling updated.",
          "Recruitment status is being processed.",
          "Teacher allocation updated successfully.",
          "Rural placement optimization completed.",
        ];
        sendMsg(selConv, `🤖 AI: ${replies[Math.floor(Math.random()*replies.length)]}`);
        setAiLoading(false);
      }, 1200);
    }
  };

  return (
    <div style={{ display:"flex", height:"100%", border:"1px solid var(--border)", borderRadius:16, overflow:"hidden", background:"var(--bg2)" }}>

      {/* ── SIDEBAR ── */}
      <div style={{ width:264, borderRight:"1px solid var(--border)", display:"flex", flexDirection:"column", flexShrink:0, background:"var(--bg3)" }}>
        <div style={{ padding:"14px 16px", borderBottom:"1px solid var(--border)" }}>
          <div style={{ fontSize:13, fontWeight:700, color:C.text, marginBottom:10, display:"flex", alignItems:"center", gap:8 }}>
            💬 Conversations
            <span style={{ fontSize:10, background:"var(--cyan-dim)", color:C.cyan, borderRadius:10, padding:"1px 7px", fontWeight:700, border:"1px solid rgba(0,212,255,.2)" }}>
              {contacts.filter(c=>c.unread>0).length} unread
            </span>
          </div>
          <input value={search} onChange={e=>setSearch(e.target.value)}
            placeholder="Search..."
            className="form-input" style={{ padding:"7px 12px", fontSize:12 }}/>
        </div>

        <div style={{ flex:1, overflowY:"auto" }}>
          {contacts.map(c => (
            <div key={c.id}
              className={`contact-row${selConv===c.id?" contact-active":""}`}
              onClick={() => setSelConv(c.id)}>
              <div style={{ display:"flex", gap:10, alignItems:"center" }}>
                <div style={{ position:"relative" }}>
                  <Av i={c.av} s={38}/>
                  <div style={{ position:"absolute", bottom:0, right:0, width:9, height:9, borderRadius:"50%", background:C.green, border:"2px solid var(--bg3)", boxShadow:`0 0 5px ${C.green}` }}/>
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontSize:13, fontWeight:600, color:C.text, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{c.name}</div>
                  <div style={{ fontSize:11, color:C.text3, overflow:"hidden", whiteSpace:"nowrap", textOverflow:"ellipsis" }}>{c.last}</div>
                </div>
                {c.unread>0 && (
                  <div style={{ background:C.red, color:"#fff", borderRadius:12, padding:"2px 7px", fontSize:10, fontWeight:700, flexShrink:0 }}>
                    {c.unread}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── CHAT WINDOW ── */}
      <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden" }}
        className={ripple?"msg-ripple":""}>

        {/* Header */}
        <div style={{ padding:"12px 18px", borderBottom:"1px solid var(--border)", display:"flex", alignItems:"center", gap:12, background:"var(--surface)", flexShrink:0 }}>
          <div style={{ position:"relative" }}>
            <Av i={selectedTeacher?.av||"🤖"} s={40}/>
            <div style={{ position:"absolute", bottom:0, right:0, width:10, height:10, borderRadius:"50%", background:C.green, border:"2px solid var(--surface)", boxShadow:`0 0 6px ${C.green}` }}/>
          </div>
          <div style={{ flex:1 }}>
            <div style={{ fontWeight:700, color:C.text, fontSize:14 }}>{selectedTeacher?.name||"AI Assistant"}</div>
            <div style={{ fontSize:11, color:C.green, display:"flex", alignItems:"center", gap:5 }}>
              <span style={{ width:6, height:6, borderRadius:"50%", background:C.green, display:"inline-block", boxShadow:`0 0 5px ${C.green}` }}/>
              Online
            </div>
          </div>
          <div style={{ display:"flex", gap:8 }}>
            <Btn sm onClick={()=>setAiMode(a=>!a)}>
              {aiMode?"🤖 AI On":"🤖 AI Off"}
            </Btn>
            <Btn v="ghost" sm>📞 Call</Btn>
          </div>
        </div>

        {/* Messages */}
        <div style={{ flex:1, overflowY:"auto", padding:"16px 18px", display:"flex", flexDirection:"column", gap:10, background:"var(--bg2)" }}>
          {convMsgs.length===0 && (
            <div className="bubble-system" style={{ alignSelf:"center", marginTop:20 }}>
              No messages yet — say hello!
            </div>
          )}
          {convMsgs.map((m, i) => (
            <div key={i} style={{ display:"flex", flexDirection:"column", alignItems:m.self?"flex-end":"flex-start", gap:3 }}>
              {m.system
                ? <div className="bubble-system">{m.text}</div>
                : <div className={m.self?"bubble-me":"bubble-them"}>{m.text}</div>
              }
              <div style={{ fontSize:10, color:C.text3, padding:"0 4px" }}>
                {m.self?"You":selectedTeacher?.name||"AI"} · just now
              </div>
            </div>
          ))}

          {aiLoading && (
            <div style={{ display:"flex", flexDirection:"column", alignItems:"flex-start", gap:3 }}>
              <div className="typing-indicator">
                <span style={{ fontSize:11, color:C.text3, marginRight:4 }}>🤖 Typing</span>
                {[0,1,2].map(n => (
                  <div key={n} className="typing-dot" style={{ animationDelay:`${n*0.2}s` }}/>
                ))}
              </div>
            </div>
          )}
          <div ref={bottomRef}/>
        </div>

        {/* Input */}
        <div style={{ padding:"12px 16px", borderTop:"1px solid var(--border)", background:"var(--surface)", display:"flex", gap:8, flexShrink:0 }}>
          <input value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key==="Enter" && !e.shiftKey && (e.preventDefault(), send())}
            placeholder="Type a message…"
            className="form-input" style={{ flex:1, padding:"10px 14px" }}/>
          <Btn sm onClick={send}>Send ↗</Btn>
        </div>
      </div>
    </div>
  );
}
