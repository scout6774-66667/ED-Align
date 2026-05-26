const teachers = [
  {
    id: "T102",
    name: "Priya Mehta",
    sub: "Mathematics",
    tts: 94,
    match: 97,
    loc: "Mumbai",
    state: "MH",
    mode: "Hybrid",
    av: "PM",
    exp: 5,
    sal: "₹45k–₹60k",
    skills: ["Algebra", "Calculus", "Statistics"],
    cert: ["B.Ed", "M.Sc Maths"],
    status: "verified",
    feedback: 4.8,
    reliability: 92,
    clarity: 91,
    expertise: 96,
    rural: false,
  },

  {
    id: "T091",
    name: "Arjun Sharma",
    sub: "Physics",
    tts: 89,
    match: 91,
    loc: "Delhi",
    state: "DL",
    mode: "Online",
    av: "AS",
    exp: 3,
    sal: "₹38k–₹50k",
    skills: ["Mechanics", "Optics", "Waves"],
    cert: ["B.Ed", "M.Sc Physics"],
    status: "verified",
    feedback: 4.5,
    reliability: 88,
    clarity: 87,
    expertise: 90,
    rural: false,
  },

  {
    id: "T178",
    name: "Sunita Das",
    sub: "Chemistry",
    tts: 87,
    match: 88,
    loc: "Kolkata",
    state: "WB",
    mode: "Offline",
    av: "SD",
    exp: 7,
    sal: "₹50k–₹65k",
    skills: ["Organic", "Inorganic", "Laboratory"],
    cert: ["B.Ed", "PhD Chemistry"],
    status: "verified",
    feedback: 4.3,
    reliability: 90,
    clarity: 84,
    expertise: 88,
    rural: false,
  },

  {
    id: "T203",
    name: "Rajesh Kumar",
    sub: "Biology",
    tts: 85,
    match: 86,
    loc: "Pune",
    state: "MH",
    mode: "Hybrid",
    av: "RK",
    exp: 4,
    sal: "₹40k–₹55k",
    skills: ["Botany", "Zoology", "Genetics"],
    cert: ["B.Ed", "M.Sc Biology"],
    status: "pending",
    feedback: 4.2,
    reliability: 85,
    clarity: 83,
    expertise: 86,
    rural: true,
  },

  {
    id: "T244",
    name: "Meena Joshi",
    sub: "English",
    tts: 82,
    match: 83,
    loc: "Jaipur",
    state: "RJ",
    mode: "Online",
    av: "MJ",
    exp: 6,
    sal: "₹35k–₹48k",
    skills: ["Grammar", "Literature", "ESL"],
    cert: ["B.Ed", "MA English"],
    status: "verified",
    feedback: 4.0,
    reliability: 82,
    clarity: 85,
    expertise: 80,
    rural: true,
  },

  {
    id: "T315",
    name: "Vikram Nair",
    sub: "History",
    tts: 78,
    match: 79,
    loc: "Kochi",
    state: "KL",
    mode: "Hybrid",
    av: "VN",
    exp: 8,
    sal: "₹42k–₹58k",
    skills: ["Ancient", "Medieval", "Modern"],
    cert: ["B.Ed", "MA History"],
    status: "suspended",
    feedback: 3.8,
    reliability: 76,
    clarity: 80,
    expertise: 78,
    rural: false,
  },
];

const institutions = [
  {
    id: "I01",
    name: "St. Xavier's School",
    loc: "Kolkata",
    state: "WB",
    type: "school",
    shortage: 3,
    active: 5,
    rural: false,
  },

  {
    id: "I02",
    name: "Delhi Public School",
    loc: "Delhi",
    state: "DL",
    type: "school",
    shortage: 1,
    active: 8,
    rural: false,
  },

  {
    id: "I03",
    name: "Jharkhand Rural HS",
    loc: "Ranchi",
    state: "JH",
    type: "rural",
    shortage: 7,
    active: 2,
    rural: true,
  },

  {
    id: "I04",
    name: "Bihar Govt College",
    loc: "Patna",
    state: "BR",
    type: "college",
    shortage: 5,
    active: 3,
    rural: true,
  },

  {
    id: "I05",
    name: "Pune International",
    loc: "Pune",
    state: "MH",
    type: "school",
    shortage: 2,
    active: 6,
    rural: false,
  },
];

const applications = [
  {
    id: "A01",
    tid: "T102",
    iid: "I01",
    subject: "Mathematics",
    status: "shortlisted",
    matchScore: 97,
    appliedAt: "2026-05-10",
  },

  {
    id: "A02",
    tid: "T091",
    iid: "I02",
    subject: "Physics",
    status: "interview_scheduled",
    matchScore: 91,
    appliedAt: "2026-05-11",
  },

  {
    id: "A03",
    tid: "T178",
    iid: "I03",
    subject: "Chemistry",
    status: "registered",
    matchScore: 88,
    appliedAt: "2026-05-12",
  },

  {
    id: "A04",
    tid: "T203",
    iid: "I04",
    subject: "Biology",
    status: "selected",
    matchScore: 86,
    appliedAt: "2026-05-09",
  },

  {
    id: "A05",
    tid: "T244",
    iid: "I05",
    subject: "English",
    status: "allocated",
    matchScore: 83,
    appliedAt: "2026-05-08",
  },

  {
    id: "A06",
    tid: "T102",
    iid: "I05",
    subject: "Mathematics",
    status: "registered",
    matchScore: 95,
    appliedAt: "2026-05-13",
  },
];

const messages = {
  T102: [
    {
      id: "M001",
      from: "I01",
      text: "When can you start, Ms. Mehta?",
      time: "10:24",
      self: false,
    },

    {
      id: "M002",
      from: "T102",
      text: "I can start from Monday, sir.",
      time: "10:26",
      self: true,
    },

    {
      id: "M003",
      from: "I01",
      text: "Great! Please send your documents.",
      time: "10:28",
      self: false,
    },
  ],

  T091: [
    {
      id: "M004",
      from: "I02",
      text: "Interview confirmed for 3PM tomorrow.",
      time: "11:00",
      self: false,
    },

    {
      id: "M005",
      from: "T091",
      text: "Thank you! I'll be ready.",
      time: "11:05",
      self: true,
    },
  ],

  T178: [],
  T203: [],
};

const heatmap = [
  {
    name: "Jharkhand",
    sev: 5,
    have: 12,
    need: 34,
    state: "JH",
  },

  {
    name: "Bihar Rural",
    sev: 4,
    have: 28,
    need: 67,
    state: "BR",
  },

  {
    name: "UP East",
    sev: 4,
    have: 41,
    need: 89,
    state: "UP",
  },

  {
    name: "Odisha",
    sev: 3,
    have: 55,
    need: 78,
    state: "OD",
  },

  {
    name: "Rajasthan",
    sev: 2,
    have: 93,
    need: 110,
    state: "RJ",
  },

  {
    name: "MP Rural",
    sev: 3,
    have: 47,
    need: 71,
    state: "MP",
  },
];

const activities = [
  {
    id: "ACT001",
    time: "2m",
    text: "Priya Mehta shortlisted for St. Xavier's",
    type: "success",
    icon: "✅",
  },

  {
    id: "ACT002",
    time: "8m",
    text: "Interview: Arjun Sharma @ 3PM tomorrow",
    type: "info",
    icon: "📅",
  },

  {
    id: "ACT003",
    time: "15m",
    text: "Rural shortage: Jharkhand District 7",
    type: "warn",
    icon: "⚠️",
  },

  {
    id: "ACT004",
    time: "1h",
    text: "AI Tutor activated: Physics — Naxal D3",
    type: "ai",
    icon: "🤖",
  },

  {
    id: "ACT005",
    time: "2h",
    text: "T091 assigned to 3 institutions (hybrid)",
    type: "success",
    icon: "✅",
  },

  {
    id: "ACT006",
    time: "3h",
    text: "Demand forecast: Science shortage Q2",
    type: "warn",
    icon: "⚠️",
  },
];

const analytics = {
  months: ["Aug", "Sep", "Oct", "Nov", "Dec", "Jan"],

  hires: [28, 45, 38, 62, 71, 84],

  forecasts: [36, 52, 44, 70, 88, 102],
};

const allocations = [
  {
    tid: "T102",
    teacher: "Priya Mehta",
    av: "PM",
    institutions: [
      "St. Xavier's School",
      "Pune International",
    ],
    hours: 24,
    load: 80,
    rural: false,
  },

  {
    tid: "T091",
    teacher: "Arjun Sharma",
    av: "AS",
    institutions: ["Delhi Public School"],
    hours: 18,
    load: 60,
    rural: false,
  },

  {
    tid: "T178",
    teacher: "Sunita Das",
    av: "SD",
    institutions: [
      "Jharkhand Rural HS",
      "Bihar Govt College",
    ],
    hours: 30,
    load: 100,
    rural: true,
  },

  {
    tid: "T203",
    teacher: "Rajesh Kumar",
    av: "RK",
    institutions: ["Bihar Govt College"],
    hours: 12,
    load: 40,
    rural: true,
  },
];

const DB = {
  teachers,
  institutions,
  applications,
  messages,
  heatmap,
  activities,
  analytics,
  allocations,
};

export { DB };

export default DB;