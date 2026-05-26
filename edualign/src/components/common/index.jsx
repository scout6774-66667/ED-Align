import { useApp } from "../../context/AppContext";
import { C } from "../../utils/colors";

export const Av = ({ i, s=36, colors=[C.cyan, C.indigo] }) => (
  <div style={{
    width:s, height:s, borderRadius:"50%", flexShrink:0,
    background:`linear-gradient(135deg,${colors[0]},${colors[1]})`,
    display:"flex", alignItems:"center", justifyContent:"center",
    color:"#001828", fontWeight:800, fontSize:s*.32, letterSpacing:-.5,
    boxShadow:`0 2px 12px rgba(0,212,255,.2)`,
  }}>{i}</div>
);

export const Badge = ({ c=C.cyan, bg, children, sm }) => (
  <span style={{
    fontSize:sm?10:11, padding:sm?"1px 7px":"2px 10px", borderRadius:20,
    background:bg||(c+"1F"), color:c, border:`1px solid ${c}33`,
    fontWeight:700, whiteSpace:"nowrap", display:"inline-flex", alignItems:"center", gap:4,
    letterSpacing:.2,
  }}>{children}</span>
);

export const Btn = ({ children, v="primary", onClick, sm, full, disabled }) => (
  <button disabled={disabled} onClick={onClick}
    className={`btn btn-${v}${sm?" btn-sm":""}${full?" btn-full":""}`}>
    {children}
  </button>
);

export const Card = ({ children, style, className="", onClick, glow }) => (
  <div className={`card${glow?" card-glow":""} ${className}`} style={style} onClick={onClick}>
    {children}
  </div>
);

export const PanelHdr = ({ title, right, sub }) => (
  <div style={{ marginBottom:16 }}>
    <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:8 }}>
      <span style={{ fontSize:13, fontWeight:700, color:C.text, letterSpacing:.2 }}>{title}</span>
      {right}
    </div>
    {sub && <div style={{ fontSize:11, color:C.text3, marginTop:3 }}>{sub}</div>}
  </div>
);

export const ProgressBar = ({ pct, color=C.cyan, h=5 }) => (
  <div style={{ background:"var(--border)", borderRadius:8, height:h, overflow:"hidden" }}>
    <div style={{
      height:h, borderRadius:8,
      background:`linear-gradient(90deg,${color},${color}bb)`,
      boxShadow:`0 0 6px ${color}55`,
      width:`${Math.min(pct,100)}%`, transition:"width .9s ease",
    }}/>
  </div>
);

export const Toast = () => {
  const { toast } = useApp();
  if (!toast) return null;
  const colors = { success:C.green, error:C.red, info:C.cyan, warn:C.amber };
  const c = colors[toast.type] || C.cyan;
  return (
    <div style={{
      position:"fixed", bottom:24, right:24, zIndex:9999,
      background:"var(--surface2)", border:"1px solid var(--border2)", borderRadius:12,
      padding:"12px 18px", boxShadow:`0 8px 32px rgba(0,0,0,.6), 0 0 16px ${c}22`,
      display:"flex", alignItems:"center", gap:10,
      borderLeft:`3px solid ${c}`,
      animation:"slideUp .3s ease",
    }}>
      <div style={{ width:8, height:8, borderRadius:"50%", background:c, boxShadow:`0 0 6px ${c}`, flexShrink:0 }}/>
      <span style={{ fontSize:13, color:C.text }}>{toast.msg}</span>
    </div>
  );
};

export const EmptyState = ({ icon, title, sub }) => (
  <div style={{ textAlign:"center", padding:"48px 20px", color:C.text3 }}>
    <div style={{ fontSize:40, marginBottom:10, opacity:.6 }}>{icon}</div>
    <div style={{ fontSize:14, fontWeight:600, color:C.text2, marginBottom:4 }}>{title}</div>
    <div style={{ fontSize:12 }}>{sub}</div>
  </div>
);
