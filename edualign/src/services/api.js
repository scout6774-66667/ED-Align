// ── EduAlign AI — Frontend API Layer ─────────────────────────────
// Connects React frontend to FastAPI backend at http://localhost:8000

// In dev, Vite proxies /api/* → backend, so BASE="" works.
// In production, set VITE_API_URL to your deployed backend URL.
const BASE = import.meta.env.VITE_API_URL || "";

// ── Token management ──────────────────────────────────────────────
const getToken = () => localStorage.getItem("access_token");
const setTokens = (access, refresh) => {
  localStorage.setItem("access_token", access);
  localStorage.setItem("refresh_token", refresh);
};
const clearTokens = () => {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
};

// ── Base fetch wrapper ────────────────────────────────────────────
async function req(path, opts = {}) {
  const token = getToken();
  const headers = { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...opts.headers };
  const res = await fetch(`${BASE}${path}`, { ...opts, headers });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || `HTTP ${res.status}`);
  return json.data ?? json;
}

// ── Auth API ──────────────────────────────────────────────────────
export const authAPI = {
  login: async (email, password) => {
    const data = await req("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
    setTokens(data.access_token, data.refresh_token);
    return data;
  },
  register: async (email, password, name, role = "teacher") => {
    const data = await req("/api/auth/register", { method: "POST", body: JSON.stringify({ email, password, name, role }) });
    setTokens(data.access_token, data.refresh_token);
    return data;
  },
  logout: () => { clearTokens(); },
  refresh: async () => {
    const refresh_token = localStorage.getItem("refresh_token");
    const data = await req("/api/auth/refresh-token", { method: "POST", body: JSON.stringify({ refresh_token }) });
    localStorage.setItem("access_token", data.access_token);
    return data;
  },
};

// ── Teacher API ───────────────────────────────────────────────────
export const teacherAPI = {
  getProfile: (id) => req(`/api/teacher/profile/${id}`),
  updateProfile: (id, data) => req(`/api/teacher/profile/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  listTeachers: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return req(`/api/teacher/list?${q}`);
  },
  addSkills: (id, skills) => req(`/api/teacher/skills/${id}`, { method: "POST", body: JSON.stringify(skills) }),
  getTTS: (id) => req(`/api/teacher/tts/${id}`),
  recalculateTTS: (id) => req(`/api/teacher/tts/${id}/recalculate`, { method: "POST" }),
  getTTSHistory: (id) => req(`/api/teacher/tts/${id}/history`),
  uploadResume: (id, file) => {
    const form = new FormData();
    form.append("file", file);
    const token = getToken();
    return fetch(`${BASE}/api/teacher/resume/upload/${id}`, {
      method: "POST", headers: token ? { Authorization: `Bearer ${token}` } : {}, body: form,
    }).then(r => r.json()).then(j => j.data ?? j);
  },
  verifyTeacher: (id) => req(`/api/teacher/validate/${id}/verify`, { method: "PUT" }),
  suspendTeacher: (id) => req(`/api/teacher/validate/${id}/suspend`, { method: "PUT" }),
  getAvailability: (id) => req(`/api/teacher/availability/${id}`),
};

// ── Matching API ──────────────────────────────────────────────────
export const matchingAPI = {
  search: (query, opts = {}) => req("/api/matching/search", {
    method: "POST", body: JSON.stringify({ query, ...opts }),
  }),
  getRecommendations: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return req(`/api/matching/recommendations?${q}`);
  },
  getRuralPriority: () => req("/api/matching/rural-priority"),
};

// ── Recruitment API ───────────────────────────────────────────────
export const recruitmentAPI = {
  apply: (teacher_id, school_id, subject) =>
    req("/api/recruitment/apply", { method: "POST", body: JSON.stringify({ teacher_id, school_id, subject }) }),
  getStatus: (app_id) => req(`/api/recruitment/status/${app_id}`),
  advance: (app_id) => req(`/api/recruitment/advance/${app_id}`, { method: "POST" }),
  getPipeline: () => req("/api/recruitment/pipeline"),
  shortlist: (subject, top_n = 5) => req(`/api/recruitment/shortlist?subject=${subject}&top_n=${top_n}`, { method: "POST" }),
  scheduleInterview: (data) => req("/api/recruitment/interview/schedule", { method: "POST", body: JSON.stringify(data) }),
  getSlots: () => req("/api/recruitment/interview/slots"),
};

// ── Allocation API ────────────────────────────────────────────────
export const allocationAPI = {
  getStatus: () => req("/api/allocation/status"),
  create: (data) => req("/api/allocation/create", { method: "POST", body: JSON.stringify(data) }),
  optimize: () => req("/api/allocation/optimize", { method: "POST" }),
  getHeatmap: () => req("/api/allocation/heatmap"),
  getRuralPriority: () => req("/api/allocation/rural-priority"),
};

// ── Analytics API ─────────────────────────────────────────────────
export const analyticsAPI = {
  getKPIs: () => req("/api/analytics/kpis"),
  getFunnel: () => req("/api/analytics/funnel"),
  getHiringVelocity: () => req("/api/analytics/hiring-velocity"),
  getHeatmap: () => req("/api/analytics/heatmap"),
  getTeacherStats: () => req("/api/analytics/teachers"),
};

// ── Forecasting API ───────────────────────────────────────────────
export const forecastAPI = {
  getShortage: (region, subject) => req(`/api/forecast/shortage?region=${region}&subject=${subject}`),
  getDemand: () => req("/api/forecast/demand"),
  getTrends: () => req("/api/forecast/trends"),
  getAlerts: () => req("/api/forecast/alerts"),
};

// ── Chat API ──────────────────────────────────────────────────────
export const chatAPI = {
  sendMessage: (receiver_id, text, attachment_url = null) =>
    req("/api/chat/send", { method: "POST", body: JSON.stringify({ receiver_id, text, attachment_url }) }),
  getHistory: (user_a, user_b, limit = 50) => req(`/api/chat/history/${user_a}/${user_b}?limit=${limit}`),
  connectWS: (user_id, onMessage) => {
    const wsBase = (import.meta.env.VITE_API_URL || window.location.origin).replace(/^http/, "ws");
    const ws = new WebSocket(`${wsBase}/api/chat/ws/${user_id}`);
    ws.onmessage = (e) => onMessage(JSON.parse(e.data));
    return ws;
  },
};

// ── Notifications API ─────────────────────────────────────────────
export const notifAPI = {
  send: (data) => req("/api/notifications/send", { method: "POST", body: JSON.stringify(data) }),
  getHistory: (user_id) => req(`/api/notifications/history/${user_id}`),
  markRead: (notif_id) => req(`/api/notifications/read/${notif_id}`, { method: "PUT" }),
};

// ── School API ────────────────────────────────────────────────────
export const schoolAPI = {
  create: (data) => req("/api/school/", { method: "POST", body: JSON.stringify(data) }),
  list: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return req(`/api/school/list?${q}`);
  },
  getById: (school_id) => req(`/api/school/${school_id}`),
};

// ── Admin API ─────────────────────────────────────────────────────
export const adminAPI = {
  getOverview: () => req("/api/admin/overview"),
  listUsers: () => req("/api/admin/users"),
  getHealth: () => req("/api/admin/system-health"),
};


// ── Notification WebSocket ─────────────────────────────────────────
export const notificationWS = {
  /**
   * Connect to the real-time notification stream.
   * @param {string} userId
   * @param {string} token - access token
   * @param {function} onNotification - called with notification data object
   * @returns WebSocket instance
   */
  connect(userId, token, onNotification) {
    const wsBase = (import.meta.env.VITE_API_URL || "http://localhost:8000")
      .replace(/^http/, "ws");
    const url = `${wsBase}/ws/notifications/${userId}?token=${token}`;
    const ws = new WebSocket(url);

    ws.onopen = () => console.log("[NotifWS] Connected");
    ws.onmessage = (e) => {
      try {
        const msg = JSON.parse(e.data);
        if (msg.event === "notification") onNotification(msg.data);
        if (msg.event === "pong") {}                  // heartbeat
      } catch {}
    };
    ws.onerror = (e) => console.warn("[NotifWS] Error", e);
    ws.onclose = () => console.log("[NotifWS] Disconnected");

    // Heartbeat every 25s to keep connection alive
    const hb = setInterval(() => {
      if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ action: "ping" }));
    }, 25000);
    ws._hbInterval = hb;

    return ws;
  },

  disconnect(ws) {
    if (ws) {
      clearInterval(ws._hbInterval);
      ws.close();
    }
  },
};
