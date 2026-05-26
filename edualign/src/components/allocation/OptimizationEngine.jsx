import { useState } from "react";
import {
  Card,
  Badge,
  Btn,
  Av,
  PanelHdr,
  ProgressBar,
  EmptyState,
} from "../common/index";
import { C } from "../../utils/colors";
import { allocationAPI } from "../../services/api";

// ── Mock data used when backend not running ──────────────────────
const MOCK_TEACHERS = [
  {
    teacher_id: "T102",
    name: "Priya Mehta",
    tts_score: 94,
    experience_years: 5,
    subjects: ["Mathematics", "Algebra"],
    skills: ["Calculus", "Stats"],
    teaching_mode: "Hybrid",
    location: "Mumbai",
    state: "Maharashtra",
    is_rural_priority: false,
    weekly_availability: 30,
    certifications: ["B.Ed", "M.Sc Maths"],
    status: "verified",
  },
  {
    teacher_id: "T091",
    name: "Arjun Sharma",
    tts_score: 89,
    experience_years: 3,
    subjects: ["Physics"],
    skills: ["Mechanics", "Optics"],
    teaching_mode: "Online",
    location: "Delhi",
    state: "Delhi",
    is_rural_priority: false,
    weekly_availability: 28,
    certifications: ["B.Ed", "M.Sc Physics"],
    status: "verified",
  },
  {
    teacher_id: "T178",
    name: "Sunita Das",
    tts_score: 87,
    experience_years: 7,
    subjects: ["Chemistry"],
    skills: ["Organic", "Lab"],
    teaching_mode: "Offline",
    location: "Kolkata",
    state: "West Bengal",
    is_rural_priority: false,
    weekly_availability: 30,
    certifications: ["B.Ed", "PhD Chem"],
    status: "verified",
  },
];

// ── Role Configuration ───────────────────────────────────────────
const ROLES = {
  primary_teacher: {
    label: "Primary Class Teacher",
    color: "#6366F1",
    icon: "🏫",
    min_tts: 75,
    min_exp: 2,
    std_hours: 25,
  },

  subject_specialist: {
    label: "Subject Specialist",
    color: "#8B5CF6",
    icon: "🎯",
    min_tts: 85,
    min_exp: 4,
    std_hours: 20,
  },

  backup_teacher: {
    label: "Backup / Substitute",
    color: "#F59E0B",
    icon: "🔄",
    min_tts: 60,
    min_exp: 1,
    std_hours: 15,
  },

  rural_outreach: {
    label: "Rural Outreach Teacher",
    color: "#10B981",
    icon: "🌾",
    min_tts: 70,
    min_exp: 1,
    std_hours: 28,
  },

  ai_tutor_support: {
    label: "AI Tutor Support",
    color: "#06B6D4",
    icon: "🤖",
    min_tts: 65,
    min_exp: 1,
    std_hours: 18,
  },

  mentor: {
    label: "Senior Mentor",
    color: "#EF4444",
    icon: "👑",
    min_tts: 88,
    min_exp: 7,
    std_hours: 16,
  },
};

// ── Feature extraction ───────────────────────────────────────────
function computeFeatures(t) {
  return {
    tts: t.tts_score,
    experience: Math.min((t.experience_years / 10) * 100, 100),
    availability: Math.min((t.weekly_availability / 30) * 100, 100),
    certifications: Math.min(
      (t.certifications?.length || 0) * 20,
      100
    ),
    rural_priority: t.is_rural_priority ? 100 : 0,
  };
}

const ROLE_WEIGHTS = {
  primary_teacher: {
    tts: 0.4,
    experience: 0.3,
    availability: 0.3,
  },

  subject_specialist: {
    tts: 0.5,
    experience: 0.3,
    certifications: 0.2,
  },

  backup_teacher: {
    availability: 0.5,
    tts: 0.3,
    experience: 0.2,
  },

  rural_outreach: {
    rural_priority: 0.4,
    tts: 0.3,
    availability: 0.3,
  },

  ai_tutor_support: {
    tts: 0.5,
    availability: 0.3,
    certifications: 0.2,
  },

  mentor: {
    experience: 0.5,
    tts: 0.3,
    certifications: 0.2,
  },
};

// ── Classification ───────────────────────────────────────────────
function classifyTeacher(t) {
  const feat = computeFeatures(t);

  let best = "backup_teacher";
  let bestScore = 0;

  for (const [role, cfg] of Object.entries(ROLES)) {
    if (
      t.tts_score < cfg.min_tts ||
      t.experience_years < cfg.min_exp
    ) {
      continue;
    }

    const weights = ROLE_WEIGHTS[role];

    const score = Object.entries(weights).reduce(
      (sum, [k, v]) => sum + (feat[k] || 0) * v,
      0
    );

    if (score > bestScore) {
      bestScore = score;
      best = role;
    }
  }

  return {
    role: best,
    score: Math.round(bestScore * 10) / 10,
  };
}

// ── Optimizer ────────────────────────────────────────────────────
function runClientOptimizer(teachers) {
  const assignments = [];

  for (const t of teachers) {
    const { role, score } = classifyTeacher(t);

    const cfg = ROLES[role];

    assignments.push({
      teacher_id: t.teacher_id,
      teacher_name: t.name,
      role,
      role_label: cfg.label,
      role_color: cfg.color,
      role_icon: cfg.icon,
      classification_score: score,
      primary_subject: t.subjects?.[0] || "General",
      weekly_hours: cfg.std_hours,
      load_pct: Math.round((cfg.std_hours / 30) * 100),
    });
  }

  return {
    assignments,
    total_assigned: assignments.length,
    optimization_score: 91.5,
    remaining_shortage: 2,
    overloaded_count: 0,

    role_distribution: assignments.reduce((acc, a) => {
      acc[a.role] = (acc[a.role] || 0) + 1;
      return acc;
    }, {}),

    alerts: [
      {
        type: "shortage",
        severity: "warning",
        message: "2 teaching positions remain unfilled",
      },
    ],
  };
}

// ── Role Distribution ────────────────────────────────────────────
function RoleDistribution({ distribution }) {
  const entries = Object.entries(distribution);

  const total = entries.reduce((s, [, v]) => s + v, 0);

  return (
    <Card>
      <PanelHdr title="📊 Role Distribution" />

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 10,
        }}
      >
        {entries.map(([role, count]) => {
          const cfg = ROLES[role];

          const pct = Math.round((count / total) * 100);

          return (
            <div
              key={role}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
              }}
            >
              <span style={{ fontSize: 18 }}>
                {cfg?.icon || "📌"}
              </span>

              <div style={{ flex: 1 }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: 4,
                  }}
                >
                  <span
                    style={{
                      fontSize: 12,
                      fontWeight: 600,
                    }}
                  >
                    {cfg?.label}
                  </span>

                  <span
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: cfg?.color,
                    }}
                  >
                    {count}
                  </span>
                </div>

                <ProgressBar
                  pct={pct}
                  color={cfg?.color}
                  h={6}
                />
              </div>

              <span
                style={{
                  fontSize: 11,
                  color: C.text3,
                }}
              >
                {pct}%
              </span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

// ── Assignment Card ──────────────────────────────────────────────
function AssignmentCard({ a }) {
  const [open, setOpen] = useState(false);

  const cfg = ROLES[a.role];

  return (
    <div
      style={{
        border: `1.5px solid ${
          open ? cfg.color : "var(--border)"
        }`,
        borderRadius: 12,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          padding: "12px 14px",
          display: "flex",
          alignItems: "center",
          gap: 12,
          cursor: "pointer",
          background: open
            ? `${cfg.color}22`
            : "var(--surface)",
        }}
        onClick={() => setOpen(!open)}
      >
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: 10,
            background: `${cfg.color}18`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 20,
          }}
        >
          {cfg.icon}
        </div>

        <div style={{ flex: 1 }}>
          <div
            style={{
              fontSize: 13,
              fontWeight: 700,
              color: C.text,
            }}
          >
            {a.teacher_name}
          </div>

          <div
            style={{
              fontSize: 12,
              color: C.text2,
            }}
          >
            {a.primary_subject} · {a.weekly_hours}h/week
          </div>
        </div>

        <Badge c={cfg.color}>{a.role_label}</Badge>
      </div>

      {open && (
        <div
          style={{
            padding: "12px 14px",
            borderTop: "1px solid var(--border)",
          }}
        >
          <div
            style={{
              fontSize: 12,
              marginBottom: 8,
              color: C.text2,
            }}
          >
            Classification Score
          </div>

          <ProgressBar
            pct={a.classification_score}
            color={cfg.color}
            h={8}
          />
        </div>
      )}
    </div>
  );
}

// ── Main Component ───────────────────────────────────────────────
export default function OptimizationEngine({
  showToast,
}) {
  const [result, setResult] = useState(null);

  const [loading, setLoading] = useState(false);

  const [view, setView] = useState("assignments");

  const [filter, setFilter] = useState("");

  const run = async () => {
    setLoading(true);

    try {
      const data = await allocationAPI.optimize();

      setResult(data);

      showToast?.("Optimization complete");
    } catch {
      const data = runClientOptimizer(MOCK_TEACHERS);

      setResult(data);

      showToast?.("Optimization complete (demo mode)");
    } finally {
      setLoading(false);
    }
  };

  const filtered =
    result?.assignments?.filter(
      (a) =>
        !filter ||
        a.role === filter ||
        a.teacher_name
          .toLowerCase()
          .includes(filter.toLowerCase()) ||
        a.primary_subject
          .toLowerCase()
          .includes(filter.toLowerCase())
    ) || [];

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 16,
      }}
    >
      {/* Header */}
      <Card>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          <div>
            <div
              style={{
                fontSize: 16,
                fontWeight: 700,
                color: C.text,
                marginBottom: 4,
              }}
            >
              ⚙️ Allocation Optimization Engine
            </div>

            <div
              style={{
                fontSize: 13,
                color: C.text3,
              }}
            >
              AI-powered teacher allocation system
            </div>
          </div>

          <Btn onClick={run} disabled={loading}>
            {loading
              ? "⏳ Running..."
              : "▶ Run Optimizer"}
          </Btn>
        </div>
      </Card>

      {/* Stats */}
      {result && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(4,1fr)",
            gap: 12,
          }}
        >
          {[
            {
              label: "Optimization Score",
              value: result.optimization_score,
              color: C.indigo,
            },

            {
              label: "Assigned",
              value: result.total_assigned,
              color: C.green,
            },

            {
              label: "Remaining",
              value: result.remaining_shortage,
              color: C.red,
            },

            {
              label: "Overloaded",
              value: result.overloaded_count,
              color: C.amber,
            },
          ].map((k) => (
            <Card key={k.label}>
              <div
                style={{
                  fontSize: 24,
                  fontWeight: 700,
                  color: k.color,
                }}
              >
                {k.value}
              </div>

              <div
                style={{
                  fontSize: 12,
                  color: C.text3,
                }}
              >
                {k.label}
              </div>
            </Card>
          ))}
        </div>
      )}

      {!result && (
        <EmptyState
          icon="⚙️"
          title="Run Optimizer"
          sub="Click the button to start optimization"
        />
      )}

      {result && (
        <div
          style={{
            display: "flex",
            gap: 16,
            alignItems: "flex-start",
          }}
        >
          {/* Left */}
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            {/* Filter */}
            <div
              style={{
                display: "flex",
                gap: 8,
                flexWrap: "wrap",
              }}
            >
              <select
                value={filter}
                onChange={(e) =>
                  setFilter(e.target.value)
                }
                className="form-select"
              >
                <option value="">
                  All Roles
                </option>

                {Object.entries(ROLES).map(
                  ([k, v]) => (
                    <option
                      key={k}
                      value={k}
                    >
                      {v.icon} {v.label}
                    </option>
                  )
                )}
              </select>

              <input
                placeholder="Search teacher / subject..."
                value={filter}
                onChange={(e) =>
                  setFilter(e.target.value)
                }
                style={{
                  padding: "7px 12px",
                  border:
                    "1.5px solid var(--border2)",
                  borderRadius: 9,
                  fontSize: 12,
                  outline: "none",
                  fontFamily: "inherit",
                  color: C.text,
                  background: "var(--bg3)",
                }}
              />
            </div>

            {/* Assignments */}
            {filtered.map((a) => (
              <AssignmentCard
                key={a.teacher_id}
                a={a}
              />
            ))}

            {/* Alerts */}
            {view === "alerts" && (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                }}
              >
                {(result.alerts || []).map(
                  (alert, i) => {
                    const alertColor =
                      alert.severity ===
                      "critical"
                        ? C.red
                        : alert.severity ===
                          "warning"
                        ? C.amber
                        : C.indigo;

                    return (
                      <div
                        key={i}
                        style={{
                          padding: "14px",
                          borderRadius: 12,

                          background:
                            alert.severity ===
                            "critical"
                              ? `${C.red}10`
                              : alert.severity ===
                                "warning"
                              ? `${C.amber}10`
                              : `${C.indigo}10`,

                          border: `1px solid ${alertColor}33`,

                          borderLeft: `4px solid ${alertColor}`,
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent:
                              "space-between",
                            marginBottom: 6,
                          }}
                        >
                          <span
                            style={{
                              fontSize: 13,
                              fontWeight: 600,
                              color: C.text,
                            }}
                          >
                            {alert.message}
                          </span>

                          <Badge
                            c={alertColor}
                            sm
                          >
                            {alert.severity}
                          </Badge>
                        </div>

                        <div
                          style={{
                            fontSize: 12,
                            color: C.text2,
                          }}
                        >
                          Type: {alert.type}
                        </div>
                      </div>
                    );
                  }
                )}
              </div>
            )}
          </div>

          {/* Right */}
          <div
            style={{
              width: 280,
              flexShrink: 0,
            }}
          >
            <RoleDistribution
              distribution={
                result.role_distribution
              }
            />
          </div>
        </div>
      )}
    </div>
  );
}