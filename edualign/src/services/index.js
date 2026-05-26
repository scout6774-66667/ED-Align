// src/services/index.js

// ======================================================
// EduAlign AI — Central Services Hub
// ======================================================

// ---------------- API Imports ----------------

import {
  authAPI,
  teacherAPI,
  matchingAPI,
  recruitmentAPI,
  allocationAPI,
  analyticsAPI,
  forecastAPI,
  chatAPI,
  notifAPI,
  adminAPI,
  schoolAPI,
} from "./api";

// ---------------- API Exports ----------------

export {
  authAPI,
  teacherAPI,
  matchingAPI,
  recruitmentAPI,
  allocationAPI,
  analyticsAPI,
  forecastAPI,
  chatAPI,
  notifAPI,
  adminAPI,
  schoolAPI,
};

// ======================================================
// Mock Authentication Service
// ======================================================

export const authService = {
  login: async (email, password) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          id: "U01",

          name: "Principal Sharma",

          role: "admin",

          inst: "St. Xavier's, Kolkata",

          email,
        });
      }, 400);
    });
  },

  logout: async () => Promise.resolve(true),
};

// ======================================================
// AI Services
// ======================================================

export const aiService = {
  computeTTS: (teacher = {}) => {
    const score = +(
      0.35 * (teacher.expertise || 0) +
      0.25 * (teacher.clarity || 0) +
      0.2 * ((teacher.feedback || 0) * 20) +
      0.2 * (teacher.reliability || 0)
    ).toFixed(1);

    return {
      score,

      breakdown: {
        expertise: teacher.expertise || 0,

        clarity: teacher.clarity || 0,

        feedback: +(
          (teacher.feedback || 0) * 20
        ).toFixed(0),

        reliability:
          teacher.reliability || 0,
      },
    };
  },

  matchTeachers: (
    query = "",
    teachers = []
  ) => {
    const q = query.toLowerCase();

    return teachers
      .filter(
        (t) =>
          t.sub
            ?.toLowerCase()
            .includes(q) ||
          t.skills?.some((s) =>
            s.toLowerCase().includes(q)
          )
      )
      .sort(
        (a, b) => (b.tts || 0) - (a.tts || 0)
      );
  },

  explainMatch: (teacher = {}) => [
    `${teacher.sub || "Subject"} specialization`,

    `High TTS score (${teacher.tts || 0})`,

    `${teacher.mode || "Flexible"} mode available`,

    teacher.rural
      ? "Rural priority match"
      : "Strong student feedback",

    `${teacher.exp || 0} years experience`,
  ],

  analyzeResume: () => ({
    authenticity: 97,
    skillMatch: 94,
    expValid: 91,
    fraudRisk: 3,
  }),

  analyzeDemo: () => ({
    clarity: 91,
    engagement: 87,
    confidence: 93,
    pacing: 85,
  }),
};

// ======================================================
// Matching Service
// ======================================================

export const matchingService = {
  rankScore: (teacher = {}) =>
    +(
      0.5 * (teacher.tts || 0) +
      0.2 *
        ((teacher.feedback || 0) * 20) +
      0.15 * 80 +
      0.15 * 85
    ).toFixed(1),
};

// ======================================================
// Analytics Service
// ======================================================

export const analyticsService = {
  getFunnelData: () => [
    { label:"Applications", count:284, color:"#7A9CC5" },
    { label:"AI Screened",  count:214, color:"#4F8EF7" },
    { label:"Shortlisted",  count:97,  color:"#9B7FFF" },
    { label:"Interviewed",  count:43,  color:"#F5A623" },
    { label:"Selected",     count:18,  color:"#00E599" },
    { label:"Allocated",    count:12,  color:"#00B87A" },
  ],

  getInsights: () => [
    {
      icon: "⚠️",

      text:
        "Physics shortage expected next semester in 4 districts",

      c: "#F59E0B",

      action: "View Forecast",
    },

    {
      icon: "📈",

      text:
        "Rural hiring delays increased 12% in Bihar this month",

      c: "#EF4444",

      action: "View Heatmap",
    },

    {
      icon: "✅",

      text:
        "AI match accuracy improved to 96.2% (+1.4%)",

      c: "#10B981",

      action: "View Report",
    },

    {
      icon: "🔮",

      text:
        "Maths demand up 18% — recommend pre-recruitment now",

      c: "#8B5CF6",

      action: "Recruit Now",
    },

    {
      icon: "⚡",

      text:
        "Avg hiring time reduced to 1.8 days from 3.2 days",

      c: "#6366F1",

      action: "Share Report",
    },
  ],
};

// ======================================================
// Notification Service
// ======================================================

export const notifService = {
  getAll: () => [
    {
      id: 1,

      text:
        "New application: T178 for Jharkhand Rural HS",

      type: "info",

      read: false,

      time: "5m",
    },

    {
      id: 2,

      text:
        "Interview reminder: Arjun Sharma @ 3PM today",

      type: "warn",

      read: false,

      time: "1h",
    },

    {
      id: 3,

      text:
        "AI Tutor auto-activated in Bihar Dist 4",

      type: "ai",

      read: true,

      time: "2h",
    },

    {
      id: 4,

      text:
        "Priya Mehta contract awaiting approval",

      type: "info",

      read: false,

      time: "3h",
    },
  ],
};

// ======================================================
// Centralized Services Object
// ======================================================

const services = {
  authAPI,
  teacherAPI,
  matchingAPI,
  recruitmentAPI,
  allocationAPI,
  analyticsAPI,
  forecastAPI,
  chatAPI,
  notifAPI,
  adminAPI,
  schoolAPI,

  authService,
  aiService,
  matchingService,
  analyticsService,
  notifService,
};

// ======================================================
// Default Export
// ======================================================

export default services;