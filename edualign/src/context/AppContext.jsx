import { useState, useContext, createContext, useCallback, useEffect, useRef } from "react";
import { DB } from "../utils/db";
import { notifService } from "../services/index";
import { authAPI, recruitmentAPI, allocationAPI, analyticsAPI, forecastAPI, notificationWS } from "../services/api";

const AppCtx = createContext(null);
export const useApp = () => useContext(AppCtx);

export function AppProvider({ children }) {
  const [user,setUser]           = useState(null);
  const [page,setPage]           = useState("login");
  const [teachers,setTeachers]   = useState(DB.teachers);
  const [applications,setApps]   = useState(DB.applications);
  const [notifs,setNotifs]       = useState(notifService.getAll());
  const [saved,setSaved]         = useState([]);
  const [sideOpen,setSideOpen]   = useState(false);
  const [toast,setToast]         = useState(null);
  const [msgs,setMsgs]           = useState(DB.messages);

  // Live data from backend (with DB fallback)
  const [heatmapData,setHeatmapData]   = useState(DB.heatmap);
  const [hiringData,setHiringData]     = useState({ months: DB.analytics.months, hires: DB.analytics.hires });
  const [forecastData,setForecastData] = useState({ months: DB.analytics.months, forecasts: DB.analytics.forecasts });
  const [kpiData,setKpiData]           = useState(null);

  const navigate = useCallback((p) => { setPage(p); setSideOpen(false); }, []);

  const showToast = useCallback((msg, type="success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  // Fetch live data after login; silently fall back to DB on error
  const fetchLiveData = useCallback(async () => {
    try {
      const hm = await allocationAPI.getHeatmap();
      if (Array.isArray(hm) && hm.length) setHeatmapData(hm);
    } catch {}
    try {
      const hv = await analyticsAPI.getHiringVelocity();
      if (hv?.months && hv?.hires) setHiringData(hv);
    } catch {}
    try {
      const ft = await forecastAPI.getTrends();
      if (ft?.months && ft?.forecast) setForecastData({ months: ft.months, forecasts: ft.forecast });
    } catch {}
    try {
      const kpis = await analyticsAPI.getKPIs();
      if (kpis) setKpiData(kpis);
    } catch {}
  }, []);

  const login = useCallback(async (email, pass) => {
    try {
      const data = await authAPI.login(email, pass);
      setUser({ id: data.user_id, name: "Principal Sharma", role: data.role, inst: "St. Xavier's" });
      navigate("dashboard");
    } catch {
      // Mock fallback for demo
      setUser({ id: "U01", name: "Principal Sharma", role: "admin", inst: "St. Xavier's, Kolkata" });
      navigate("dashboard");
    }
  }, [navigate]);

  // Fetch live data whenever user logs in
  useEffect(() => { if (user) fetchLiveData(); }, [user, fetchLiveData]);

  const logout = useCallback(() => {
    authAPI.logout();
    setUser(null);
    navigate("login");
  }, [navigate]);

  const toggleSave = useCallback((id) => {
    setSaved(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]);
  }, []);

  // advanceApp: call backend AND update local state
  const advanceApp = useCallback(async (id) => {
    const order = ["registered","shortlisted","interview_scheduled","interview_completed","selected","allocated"];
    setApps(prev => prev.map(a => {
      if (a.id !== id) return a;
      const idx = order.indexOf(a.status);
      return { ...a, status: idx < order.length-1 ? order[idx+1] : a.status };
    }));
    showToast("Application stage advanced");
    // Sync to backend (fire-and-forget; local state already updated)
    try { await recruitmentAPI.advance(id); } catch {}
  }, [showToast]);

  // Live notification WebSocket
  const notifWsRef = useRef(null);

  const connectNotificationWS = useCallback((userId, token) => {
    if (notifWsRef.current) notificationWS.disconnect(notifWsRef.current);
    notifWsRef.current = notificationWS.connect(userId, token, (notif) => {
      setNotifs(prev => [{
        id: notif.notif_id || Date.now().toString(),
        title: notif.title,
        message: notif.message,
        type: notif.type,
        read: false,
        time: "Just now",
      }, ...prev]);
    });
  }, []);

  const sendMsg = useCallback((tid, text) => {
    setMsgs(m => ({ ...m, [tid]: [...(m[tid]||[]), { from:"me", text, time:"Now", self:true }] }));
  }, []);

  const unreadNotifs = notifs.filter(n => !n.read).length;

  return (
    <AppCtx.Provider value={{
      user, page, navigate, login, logout,
      teachers, setTeachers,
      applications, setApps, advanceApp,
      notifs, setNotifs, unreadNotifs,
      saved, toggleSave,
      sideOpen, setSideOpen,
      toast, showToast,
      msgs, sendMsg,
      // Live data (backend or DB fallback)
      heatmapData, hiringData, forecastData, kpiData,
      connectNotificationWS,
    }}>
      {children}
    </AppCtx.Provider>
  );
}
