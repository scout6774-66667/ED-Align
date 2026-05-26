export const fmt = {
  tts: (score) => score >= 90 ? "Excellent" : score >= 80 ? "Good" : score >= 70 ? "Average" : "Poor",
  pct: (n) => `${n}%`,
  gap: (have, need) => need - have,
  coveragePct: (have, need) => +((have / need) * 100).toFixed(1),
};

export const sort = {
  byTTS:   (arr) => [...arr].sort((a,b) => b.tts - a.tts),
  byMatch: (arr) => [...arr].sort((a,b) => b.match - a.match),
  byExp:   (arr) => [...arr].sort((a,b) => b.exp - a.exp),
};

export const filter = {
  verified: (arr) => arr.filter(t => t.status === "verified"),
  rural:    (arr) => arr.filter(t => t.rural),
  byMode:   (arr, mode) => arr.filter(t => t.mode === mode),
  bySubject:(arr, sub)  => arr.filter(t => t.sub === sub),
  minTTS:   (arr, min)  => arr.filter(t => t.tts >= min),
};

export const ttsFormula = (t) =>
  +(0.35 * t.expertise + 0.25 * t.clarity + 0.20 * (t.feedback * 20) + 0.20 * t.reliability).toFixed(1);
