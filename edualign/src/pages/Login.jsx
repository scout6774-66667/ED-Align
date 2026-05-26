import { useState } from "react";
import { useApp } from "../context/AppContext";
import { Btn, Badge } from "../components/common/index";
import { C } from "../utils/colors";

export default function LoginPage() {
  const { login, showToast } = useApp();
  const [form, setForm] = useState({ email:"admin@edualign.ai", pass:"demo123" });
  const [loading, setLoading] = useState(false);
  const setField = (k, v) => setForm(p => ({ ...p, [k]:v }));

  const submit = async () => {
    if (!form.email || !form.pass) { showToast?.("Please fill all fields","error"); return; }
    setLoading(true);
    try {
      await login(form.email.trim(), form.pass);
      showToast?.("Login successful","success");
    } catch (e) {
      showToast?.("Login failed","error");
    } finally { setLoading(false); }
  };

  const FEATURES = [
    { icon:"🧠", label:"AI Semantic Matching", desc:"Deep vector similarity" },
    { icon:"🏅", label:"Teacher Trust Scoring", desc:"Multi-dimension TTS" },
    { icon:"⚡", label:"Automated Recruitment", desc:"End-to-end pipeline" },
    { icon:"🗺", label:"Faculty Allocation", desc:"Rural priority AI" },
    { icon:"📊", label:"Predictive Analytics", desc:"ARIMA + LSTM forecasting" },
  ];

  return (
    <div className="login-shell">
      {/* LEFT */}
      <div className="login-left">
        <div className="login-glow-1"/>
        <div className="login-glow-2"/>

        <div className="login-logo" style={{ position:"relative" }}>
          <div style={{ width:40, height:40, borderRadius:10, background:"linear-gradient(135deg,#00D4FF,#4F8EF7)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:20, boxShadow:"0 0 20px rgba(0,212,255,.4)" }}>🎓</div>
          EduAlign <em>AI</em>
        </div>

        <h1 className="login-headline" style={{ position:"relative" }}>
          AI-Powered <span>Teacher</span><br/>
          Recruitment & Allocation
        </h1>

        <p className="login-desc">
          Connect verified teachers with institutions across India using semantic AI matching,
          multi-dimension trust scoring, and intelligent rural deployment.
        </p>

        <div className="login-features">
          {FEATURES.map(f => (
            <div key={f.label} className="login-feat">
              <span style={{ fontSize:18 }}>{f.icon}</span>
              <div>
                <div style={{ fontSize:13, fontWeight:600, color:C.text }}>{f.label}</div>
                <div style={{ fontSize:11, color:C.text3 }}>{f.desc}</div>
              </div>
              <div className="login-feat-dot" style={{ marginLeft:"auto" }}/>
            </div>
          ))}
        </div>

        {/* bottom stat strip */}
        <div style={{ marginTop:32, display:"flex", gap:24, position:"relative" }}>
          {[["12K+","Teachers"],["800+","Schools"],["96%","Match Rate"]].map(([n,l]) => (
            <div key={l}>
              <div style={{ fontSize:22, fontWeight:800, color:C.cyan, fontFamily:"'Space Mono',monospace" }}>{n}</div>
              <div style={{ fontSize:11, color:C.text3 }}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* RIGHT */}
      <div className="login-right">
        <div style={{ width:"100%" }}>
          {/* card */}
          <div style={{
            background:"var(--surface)", border:"1px solid var(--border2)",
            borderRadius:20, padding:36,
            boxShadow:"0 16px 64px rgba(0,0,0,.6), 0 0 40px rgba(0,212,255,.06)",
          }}>
            <div style={{ textAlign:"center", marginBottom:28 }}>
              <div style={{
                width:56, height:56, borderRadius:"50%", margin:"0 auto 12px",
                background:"linear-gradient(135deg,#00D4FF,#4F8EF7)",
                display:"flex", alignItems:"center", justifyContent:"center", fontSize:26,
                boxShadow:"0 0 24px rgba(0,212,255,.4)",
              }}>🎓</div>
              <h2 style={{ fontSize:22, fontWeight:700, color:C.text, marginBottom:4 }}>Welcome Back</h2>
              <p style={{ fontSize:12, color:C.text3 }}>Sign in to your EduAlign dashboard</p>
            </div>

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div style={{ position:"relative" }}>
                <span style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", color:C.text3, fontSize:14 }}>✉</span>
                <input className="form-input" type="email" value={form.email}
                  style={{ paddingLeft:36 }}
                  onChange={e => setField("email",e.target.value)}
                  placeholder="admin@edualign.ai"/>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position:"relative" }}>
                <span style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", color:C.text3, fontSize:14 }}>🔒</span>
                <input className="form-input" type="password" value={form.pass}
                  style={{ paddingLeft:36 }}
                  onChange={e => setField("pass",e.target.value)}
                  onKeyDown={e => e.key==="Enter" && submit()}
                  placeholder="••••••••"/>
              </div>
            </div>

            <div style={{ textAlign:"right", marginBottom:20 }}>
              <span style={{ fontSize:12, color:C.cyan, cursor:"pointer", fontWeight:500 }}>Forgot password?</span>
            </div>

            <Btn full onClick={submit} disabled={loading}>
              {loading ? (
                <span style={{ display:"flex", alignItems:"center", gap:8 }}>
                  <span style={{ width:14, height:14, border:"2px solid rgba(0,24,40,.3)", borderTopColor:"#001828", borderRadius:"50%", animation:"spin 1s linear infinite" }}/>
                  Authenticating...
                </span>
              ) : "Sign In →"}
            </Btn>

            <div style={{ marginTop:20, padding:"14px", background:"var(--bg3)", borderRadius:10, border:"1px solid var(--border)", textAlign:"center" }}>
              <div style={{ fontSize:11, color:C.text3, marginBottom:8, fontWeight:600, letterSpacing:.3, textTransform:"uppercase" }}>Demo Accounts</div>
              <div style={{ display:"flex", gap:8, justifyContent:"center", flexWrap:"wrap" }}>
                {["Admin","Institution","Teacher"].map(role => (
                  <Badge key={role} c={C.cyan} sm>{role}</Badge>
                ))}
              </div>
            </div>
          </div>

          <div style={{ textAlign:"center", marginTop:20, fontSize:11, color:C.text3 }}>
            Secured by Anthropic AI · TLS 1.3 · SOC 2 Compliant
          </div>
        </div>
      </div>
    </div>
  );
}
