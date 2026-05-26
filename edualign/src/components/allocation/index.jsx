import { useState } from "react";
import { useApp } from "../../context/AppContext";
import {
  Card,
  Badge,
  Btn,
  Av,
  PanelHdr,
  ProgressBar,
  EmptyState,
} from "../common/index";

import { C, sevColor } from "../../utils/colors";
import { DB } from "../../utils/db";

// ────────────────────────────────────────────────────────────────
// Heatmap Tab
// ────────────────────────────────────────────────────────────────
export function HeatmapTab({ showToast }) {
  const { heatmapData } = useApp();

  const heatmap = heatmapData || DB.heatmap;

  const [activeFilter, setActiveFilter] =
    useState("All Subjects");

  const [viewMode, setViewMode] = useState(
    "Shortage Severity"
  );

  const [modal, setModal] = useState(null);

  const sevBg = (sev) =>
    [
      "rgba(0,212,255,.04)",
      "rgba(0,212,255,.09)",
      "rgba(0,212,255,.16)",
      "rgba(0,212,255,.25)",
      "rgba(0,212,255,.36)",
      "rgba(0,212,255,.5)",
    ][Math.min(sev, 5)];

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 18,
      }}
    >
      {/* Left Panel */}
      <Card>
        <PanelHdr
          title="🗺 Teacher Shortage Zones"
          right={
            <Badge c={C.red} sm>
              6 Critical
            </Badge>
          }
        />

        {/* Filters */}
        <div
          style={{
            display: "flex",
            gap: 6,
            marginBottom: 14,
            flexWrap: "wrap",
          }}
        >
          {[
            "All Subjects",
            "Physics",
            "Maths",
            "Chemistry",
          ].map((f) => (
            <button
              key={f}
              onClick={() =>
                setActiveFilter(f)
              }
              style={{
                padding: "4px 10px",
                borderRadius: 20,
                fontSize: 11,
                fontWeight: 600,
                background:
                  activeFilter === f
                    ? "var(--cyan-dim)"
                    : "var(--bg3)",
                color:
                  activeFilter === f
                    ? C.cyan
                    : C.text2,
                border: `1px solid ${
                  activeFilter === f
                    ? "rgba(0,212,255,.35)"
                    : "var(--border)"
                }`,
                cursor: "pointer",
                fontFamily: "inherit",
                transition: "all .15s",
              }}
            >
              {f}
            </button>
          ))}

          <button
            style={{
              marginLeft: "auto",
              padding: "4px 10px",
              borderRadius: 20,
              fontSize: 11,
              fontWeight: 600,
              background: "var(--amber-dim)",
              color: C.amber,
              border:
                "1px solid rgba(245,166,35,.3)",
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            🌾 Rural Only
          </button>
        </div>

        {/* Heatmap */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 8,
            marginBottom: 14,
          }}
        >
          {heatmap.map((r, i) => (
            <div
              key={r.name}
              className="hm-cell slide-up"
              style={{
                background: sevBg(r.sev),

                border: `1px solid rgba(
                  0,
                  212,
                  255,
                  ${r.sev * 0.1}
                )`,

                animationDelay: `${i * 0.05}s`,
                position: "relative",
              }}
              title={`${r.name}, ${r.state}`}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor =
                  sevColor(r.sev);

                e.currentTarget.style.boxShadow =
                  `0 4px 16px ${sevColor(
                    r.sev
                  )}33`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor =
                  `rgba(0,212,255,${
                    r.sev * 0.1
                  })`;

                e.currentTarget.style.boxShadow =
                  "none";
              }}
              onClick={() => setModal(r)}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent:
                    "space-between",
                }}
              >
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 600,
                    color: C.text,
                  }}
                >
                  {r.name}
                </span>

                <span
                  style={{
                    fontSize: 14,
                    fontWeight: 800,
                    color: sevColor(r.sev),
                    fontFamily:
                      "'Space Mono', monospace",
                  }}
                >
                  +{r.need - r.have}
                </span>
              </div>

              <div
                style={{
                  fontSize: 9,
                  color: C.text3,
                  marginTop: 1,
                }}
              >
                {r.state}
              </div>

              <div style={{ marginTop: 7 }}>
                <ProgressBar
                  pct={(r.have / r.need) * 100}
                  color={sevColor(r.sev)}
                  h={3}
                />
              </div>
            </div>
          ))}
        </div>

        {/* View Mode */}
        <div
          style={{
            display: "flex",
            gap: 6,
          }}
        >
          {[
            "Shortage Severity",
            "Load per School",
            "Teacher Ratio",
          ].map((v) => (
            <button
              key={v}
              onClick={() =>
                setViewMode(v)
              }
              style={{
                flex: 1,
                padding: "6px",
                borderRadius: 8,
                fontSize: 10,
                fontWeight: 600,

                background:
                  viewMode === v
                    ? "var(--cyan-dim)"
                    : "var(--bg3)",

                color:
                  viewMode === v
                    ? C.cyan
                    : C.text3,

                border: `1px solid ${
                  viewMode === v
                    ? "rgba(0,212,255,.3)"
                    : "var(--border)"
                }`,

                cursor: "pointer",
                fontFamily: "inherit",
                transition: "all .15s",
              }}
            >
              {v}
            </button>
          ))}
        </div>
      </Card>

      {/* Right Panel */}
      <Card>
        <PanelHdr title="⚡ Emergency Response System" />

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 10,
            marginBottom: 14,
          }}
        >
          {[
            {
              region: "Jharkhand D7",
              sub: "Physics",
              action: "AI Tutor Active",
              status: "active",
            },

            {
              region: "Bihar D4",
              sub: "Maths",
              action:
                "Substitute Assigned",
              status: "resolved",
            },

            {
              region: "UP East",
              sub: "Chemistry",
              action:
                "Alert Sent to Admin",
              status: "pending",
            },
          ].map((e, i) => (
            <div
              key={i}
              style={{
                padding: "12px 14px",
                borderRadius: 12,
                background: "var(--bg3)",
                border:
                  "1px solid var(--border)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent:
                    "space-between",
                  alignItems: "center",
                  marginBottom: 5,
                }}
              >
                <span
                  style={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: C.text,
                  }}
                >
                  {e.region} — {e.sub}
                </span>

                <Badge
                  c={
                    e.status === "active"
                      ? C.green
                      : e.status ===
                        "pending"
                      ? C.amber
                      : C.text3
                  }
                  sm
                >
                  {e.status}
                </Badge>
              </div>

              <div
                style={{
                  fontSize: 12,
                  color: C.text2,
                }}
              >
                {e.action}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Modal */}
      {modal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background:
              "rgba(0,0,0,.65)",
            zIndex: 9000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
          onClick={() => setModal(null)}
        >
          <div
            style={{
              background:
                "var(--surface)",
              border:
                "1px solid var(--border2)",
              borderRadius: 20,
              padding: 28,
              minWidth: 360,
            }}
            onClick={(e) =>
              e.stopPropagation()
            }
          >
            <div
              style={{
                display: "flex",
                justifyContent:
                  "space-between",
                marginBottom: 16,
              }}
            >
              <div
                style={{
                  fontSize: 16,
                  fontWeight: 700,
                  color: C.text,
                }}
              >
                🌾 Rural Priority Queue —{" "}
                {modal.name}
              </div>

              <button
                onClick={() =>
                  setModal(null)
                }
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: C.text3,
                  fontSize: 18,
                }}
              >
                ✕
              </button>
            </div>

            <div
              style={{
                fontSize: 12,
                color: C.text2,
                marginBottom: 14,
              }}
            >
              Region: {modal.state}
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 8,
              }}
            >
              {[
                "Available Teacher A",
                "Available Teacher B",
                "Available Teacher C",
              ].map((t, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "10px 12px",
                    background: "var(--bg3)",
                    borderRadius: 10,
                    border:
                      "1px solid var(--border)",
                  }}
                >
                  <Av
                    i={t.slice(0, 2)}
                    s={32}
                  />

                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        fontSize: 12,
                        fontWeight: 600,
                        color: C.text,
                      }}
                    >
                      {t}
                    </div>

                    <div
                      style={{
                        fontSize: 11,
                        color: C.text3,
                      }}
                    >
                      Physics · TTS:{" "}
                      {90 - i * 3}/100
                    </div>
                  </div>

                  <Btn
                    sm
                    onClick={() => {
                      showToast?.(
                        `Assigned ${t}`
                      );

                      setModal(null);
                    }}
                  >
                    Assign
                  </Btn>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ────────────────────────────────────────────────────────────────
// Load Balancer Tab
// ────────────────────────────────────────────────────────────────
export function LoadBalancerTab({
  showToast,
}) {
  const allocations = DB.allocations;

  const [dragging, setDragging] =
    useState(null);

  const [dropTarget, setDropTarget] =
    useState(null);

  const SCHOOLS = [
    {
      name: "St. Xavier's",
      slots: 8,
      filled: 5,
    },

    {
      name: "Delhi Public",
      slots: 6,
      filled: 6,
    },

    {
      name: "Jharkhand RHS",
      slots: 5,
      filled: 2,
    },
  ];

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 16,
      }}
    >
      <Card>
        <PanelHdr
          title="⚖ Teacher Load Balancer"
          right={
            <Badge c={C.amber}>
              1 Overloaded
            </Badge>
          }
        />

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "1fr 1fr",
            gap: 16,
          }}
        >
          {/* Left */}
          <div>
            <div
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: C.text2,
                marginBottom: 10,
                textTransform:
                  "uppercase",
                letterSpacing: 0.4,
              }}
            >
              Unassigned / Overloaded
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 8,
              }}
            >
              {allocations
                .slice(0, 3)
                .map((a, i) => {
                  const col =
                    a.load >= 100
                      ? C.red
                      : a.load >= 80
                      ? C.amber
                      : C.green;

                  return (
                    <div
                      key={i}
                      draggable
                      onDragStart={() =>
                        setDragging(a)
                      }
                      onDragEnd={() => {
                        setDragging(
                          null
                        );

                        setDropTarget(
                          null
                        );
                      }}
                      style={{
                        padding:
                          "12px 14px",

                        borderRadius: 12,

                        border: `1px solid ${
                          a.load >= 100
                            ? `${C.red}55`
                            : a.load >= 80
                            ? `${C.amber}55`
                            : "var(--border)"
                        }`,

                        background:
                          "var(--bg3)",

                        cursor: "grab",

                        transition:
                          "all .2s",

                        transform:
                          dragging?.teacher ===
                          a.teacher
                            ? "scale(1.02)"
                            : "scale(1)",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems:
                            "center",
                          gap: 10,
                        }}
                      >
                        <Av
                          i={a.av}
                          s={34}
                        />

                        <div
                          style={{
                            flex: 1,
                          }}
                        >
                          <div
                            style={{
                              fontSize: 12,
                              fontWeight: 600,
                              color:
                                C.text,
                            }}
                          >
                            {a.teacher}
                          </div>

                          <div
                            style={{
                              fontSize: 11,
                              color:
                                C.text2,
                            }}
                          >
                            {a.hours}
                            h/week
                          </div>
                        </div>

                        <Badge
                          c={col}
                          sm
                        >
                          {a.load}%
                        </Badge>
                      </div>

                      <div
                        style={{
                          marginTop: 8,
                        }}
                      >
                        <ProgressBar
                          pct={a.load}
                          color={col}
                          h={5}
                        />
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>

          {/* Right */}
          <div>
            <div
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: C.text2,
                marginBottom: 10,
                textTransform:
                  "uppercase",
                letterSpacing: 0.4,
              }}
            >
              Schools
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 8,
              }}
            >
              {SCHOOLS.map((s, i) => {
                const isTarget =
                  dropTarget === i;

                const col =
                  s.filled >= s.slots
                    ? C.red
                    : s.filled >=
                      s.slots * 0.8
                    ? C.amber
                    : C.green;

                return (
                  <div
                    key={i}
                    onDragOver={(e) => {
                      e.preventDefault();

                      setDropTarget(
                        i
                      );
                    }}
                    onDragLeave={() =>
                      setDropTarget(
                        null
                      )
                    }
                    onDrop={() => {
                      showToast?.(
                        `${
                          dragging?.teacher ||
                          "Teacher"
                        } assigned to ${
                          s.name
                        }`
                      );

                      setDropTarget(
                        null
                      );
                    }}
                    style={{
                      padding:
                        "12px 14px",

                      borderRadius: 12,

                      border: `1.5px solid ${
                        isTarget
                          ? C.cyan
                          : "var(--border)"
                      }`,

                      background:
                        isTarget
                          ? "var(--cyan-dim)"
                          : "var(--bg3)",

                      transition:
                        "all .18s",

                      boxShadow:
                        isTarget
                          ? `0 0 14px var(--cyan-glow)`
                          : "none",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent:
                          "space-between",
                        marginBottom: 7,
                      }}
                    >
                      <div
                        style={{
                          fontSize: 12,
                          fontWeight: 600,
                          color:
                            C.text,
                        }}
                      >
                        🏫 {s.name}
                      </div>

                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 700,
                          color: col,
                          fontFamily:
                            "'Space Mono', monospace",
                        }}
                      >
                        {s.filled}/
                        {s.slots}
                      </span>
                    </div>

                    <ProgressBar
                      pct={
                        (s.filled /
                          s.slots) *
                        100
                      }
                      color={col}
                      h={6}
                    />

                    {isTarget && (
                      <div
                        style={{
                          fontSize: 11,
                          color: C.cyan,
                          marginTop: 6,
                          textAlign:
                            "center",
                        }}
                      >
                        Drop to assign ↓
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
// ────────────────────────────────────────────────────────────────
// Multi-School Tab
// ────────────────────────────────────────────────────────────────
export function MultiSchoolTab() {
  const { teachers = [] } = useApp();
  const schools = DB.institutions || [];
  const [selected, setSelected] = useState(null);

  const assignedTeachers = selected
    ? teachers.filter((t) => t.institution === selected)
    : [];

  return (
    <div style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
      <Card style={{ flex: "1 1 320px" }}>
        <PanelHdr icon="🏫" title="Schools" />
        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 12 }}>
          {schools.length === 0 && <EmptyState msg="No schools found." />}
          {schools.map((s) => (
            <div
              key={s.id}
              onClick={() => setSelected(s.id)}
              style={{
                padding: "12px 14px",
                borderRadius: 10,
                border: `1.5px solid ${selected === s.id ? C.cyan : "var(--border)"}`,
                background: selected === s.id ? "var(--cyan-dim)" : "var(--bg3)",
                cursor: "pointer",
                transition: "all .18s",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontWeight: 600, fontSize: 13, color: C.text }}>{s.name}</span>
                <Badge color={s.shortage > 3 ? C.red : C.yellow}>{s.shortage} short</Badge>
              </div>
              <div style={{ fontSize: 11, color: C.muted, marginTop: 4 }}>
                {s.loc}, {s.state} · {s.active} active teachers
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card style={{ flex: "1 1 320px" }}>
        <PanelHdr icon="👩‍🏫" title={selected ? `Teachers — ${schools.find((s) => s.id === selected)?.name || ""}` : "Select a school"} />
        {!selected && <EmptyState msg="Click a school to view assigned teachers." />}
        {selected && assignedTeachers.length === 0 && (
          <EmptyState msg="No teachers currently assigned to this school." />
        )}
        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 12 }}>
          {assignedTeachers.map((t) => (
            <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", background: "var(--bg3)", borderRadius: 10 }}>
              <Av name={t.name} size={34} />
              <div>
                <div style={{ fontWeight: 600, fontSize: 13, color: C.text }}>{t.name}</div>
                <div style={{ fontSize: 11, color: C.muted }}>{t.subject} · {t.experience} yrs exp</div>
              </div>
              <Badge color={C.green} style={{ marginLeft: "auto" }}>Assigned</Badge>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────
// Rural Priority Tab
// ────────────────────────────────────────────────────────────────
export function RuralPriorityTab({ teachers = [], showToast }) {
  const ruralSchools = (DB.institutions || []).filter((i) => i.rural || i.type === "rural");
  const ruralTeachers = teachers.filter((t) => t.rural);
  const [assigned, setAssigned] = useState({});

  const assign = (teacherId, schoolId) => {
    setAssigned((prev) => ({ ...prev, [teacherId]: schoolId }));
    const teacher = teachers.find((t) => t.id === teacherId);
    const school = ruralSchools.find((s) => s.id === schoolId);
    if (teacher && school && showToast) {
      showToast(`${teacher.name} assigned to ${school.name}`);
    }
  };

  return (
    <div style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
      <Card style={{ flex: "1 1 300px" }}>
        <PanelHdr icon="🌾" title="Rural Schools" />
        <div style={{ fontSize: 12, color: C.muted, marginBottom: 12 }}>
          {ruralSchools.length} rural institutions with vacancies
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {ruralSchools.length === 0 && <EmptyState msg="No rural schools in database." />}
          {ruralSchools.map((s) => (
            <div key={s.id} style={{ padding: "12px 14px", borderRadius: 10, background: "var(--bg3)", border: "1.5px solid var(--border)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontWeight: 600, fontSize: 13, color: C.text }}>{s.name}</span>
                <Badge color={sevColor(s.shortage)}>{s.shortage} vacancies</Badge>
              </div>
              <div style={{ fontSize: 11, color: C.muted, marginTop: 4 }}>{s.loc}, {s.state}</div>
              <ProgressBar pct={s.active ? Math.min(100, (s.active / (s.active + s.shortage)) * 100) : 0} color={sevColor(s.shortage)} h={5} />
            </div>
          ))}
        </div>
      </Card>

      <Card style={{ flex: "1 1 300px" }}>
        <PanelHdr icon="👩‍🏫" title="Rural-Willing Teachers" />
        <div style={{ fontSize: 12, color: C.muted, marginBottom: 12 }}>
          {ruralTeachers.length} teachers willing to work in rural areas
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {ruralTeachers.length === 0 && <EmptyState msg="No rural-willing teachers found." />}
          {ruralTeachers.map((t) => {
            const assignedSchool = assigned[t.id]
              ? ruralSchools.find((s) => s.id === assigned[t.id])
              : null;
            return (
              <div key={t.id} style={{ padding: "12px 14px", borderRadius: 10, background: "var(--bg3)", border: "1.5px solid var(--border)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <Av name={t.name} size={32} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 13, color: C.text }}>{t.name}</div>
                    <div style={{ fontSize: 11, color: C.muted }}>{t.subject} · {t.experience} yrs</div>
                  </div>
                  {assignedSchool
                    ? <Badge color={C.green}>{assignedSchool.name}</Badge>
                    : (
                      <select
                        onChange={(e) => e.target.value && assign(t.id, e.target.value)}
                        defaultValue=""
                        style={{ fontSize: 11, padding: "4px 8px", borderRadius: 6, background: "var(--bg2)", color: C.text, border: "1px solid var(--border)", cursor: "pointer" }}
                      >
                        <option value="">Assign…</option>
                        {ruralSchools.map((s) => (
                          <option key={s.id} value={s.id}>{s.name}</option>
                        ))}
                      </select>
                    )
                  }
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}