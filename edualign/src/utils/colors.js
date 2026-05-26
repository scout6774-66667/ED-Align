// EduAlign AI — Futuristic Dark Theme Color Tokens
export const C = {
  // Palette
  cyan:        "#00D4FF",
  cyanDark:    "#00A8CC",
  indigo:      "#4F8EF7",
  indigoDark:  "#2C6FD4",
  green:       "#00E599",
  amber:       "#F5A623",
  red:         "#FF5370",
  purple:      "#9B7FFF",
  orange:      "#F97316",

  // Text
  text:        "#E8F0FF",
  text2:       "#7A9CC5",
  text3:       "#4A6B8A",

  // Backward-compat aliases → all CSS vars so they resolve correctly in JSX style props
  border:      "var(--border)",
  border2:     "var(--border2)",
  surface:     "var(--surface2)",
  surface2:    "var(--surface2)",
  bg:          "var(--bg3)",
  bg2:         "var(--bg2)",
  bg3:         "var(--bg3)",
  slate:       "#7A9CC5",
  slateLight:  "#4A6B8A",
};

// Severity 0-5 → color
export const sevColor = s =>
  s >= 5 ? C.red :
  s === 4 ? C.orange :
  s === 3 ? C.amber : C.green;

export const modeColor = {
  Online:  C.green,
  Hybrid:  C.cyan,
  Offline: C.amber,
};

export const statusColor = {
  registered:           "#4A6B8A",
  shortlisted:          C.indigo,
  interview_scheduled:  C.amber,
  interview_completed:  C.orange,
  selected:             C.green,
  allocated:            "#00B87A",
};

export const statusLabel = {
  registered:           "Registered",
  shortlisted:          "Shortlisted",
  interview_scheduled:  "Interview Sched.",
  interview_completed:  "Interview Done",
  selected:             "Selected",
  allocated:            "Allocated",
};

export const dotColor = {
  success: C.green,
  info:    C.cyan,
  warn:    C.amber,
  ai:      C.purple,
};
