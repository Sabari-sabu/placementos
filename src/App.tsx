// @ts-nocheck
// This file intentionally uses loose typing (no strict interfaces) to keep the
// component logic identical to the original build. Tighten types incrementally
// as you extend individual sections.
import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ReferenceLine,
} from "recharts";
import {
  Home, ClipboardList, LayoutGrid, BarChart3, CalendarDays, RotateCcw, Timer as TimerIcon,
  Building2, MessageCircle, FileText, Award, User, Menu, X, Plus, Check, Flame,
  Target, Clock, ChevronRight, Trash2, Pencil, TrendingUp, TrendingDown, Minus,
  Play, Pause, RefreshCw, Download, Printer, Quote, Sparkles,
} from "lucide-react";

/* ----------------------------- constants ----------------------------- */

const QUANT_TOPICS = [
  "Number System", "Divisibility Rules", "Power Cycle", "Prime Numbers", "Factors",
  "Multiples", "HCF", "LCM", "Remainders", "Percentage", "Profit & Loss", "Ratio",
  "Partnership", "Mixture & Alligation", "Simple Interest", "Compound Interest",
  "Average", "Time & Work", "Pipes", "Time Speed Distance",
];
const REASONING_TOPICS = [
  "Blood Relation", "Direction", "Seating Arrangement", "Clock", "Calendar",
  "Probability", "Permutation", "Combination", "Coding Decoding", "Alphabet Series",
  "Number Series", "Syllogism", "Cubes", "Dice", "Venn Diagram", "Logical Reasoning",
  "Analytical Ability",
];
const DI_TOPICS = ["Data Interpretation"];
const ALL_TOPICS = [...QUANT_TOPICS, ...REASONING_TOPICS, ...DI_TOPICS];
const TOPIC_CATEGORY = {};
QUANT_TOPICS.forEach(t => TOPIC_CATEGORY[t] = "Quant");
REASONING_TOPICS.forEach(t => TOPIC_CATEGORY[t] = "Reasoning");
DI_TOPICS.forEach(t => TOPIC_CATEGORY[t] = "Data Interpretation");

const STATUSES = ["Not Started", "Learning", "Needs Practice", "Can Solve", "Placement Ready"];
const STATUS_COLOR = {
  "Not Started": "#6e7681",
  "Learning": "#db6d28",
  "Needs Practice": "#d29922",
  "Can Solve": "#58a6ff",
  "Placement Ready": "#3fb950",
};

const REVISION_INTERVALS = [1, 3, 7, 15, 30];

const COMPANIES = [
  { name: "TCS", eligibility: "60% and above throughout academics, no active backlogs.",
    rounds: ["Online Aptitude (NQT)", "Technical Interview", "HR Interview"],
    aptitude: "Numerical ability, verbal ability, reasoning, and a coding round (2 problems).",
    interview: "Focus on core CS fundamentals, projects, and basic coding on a whiteboard.",
    faqs: ["Tell me about yourself", "Explain a project from your resume", "OOP concepts", "Why TCS?"] },
  { name: "Infosys", eligibility: "65% and above, consistent academic record preferred.",
    rounds: ["InfyTQ / Online Test", "Technical Interview", "HR Interview"],
    aptitude: "Quant, logical reasoning, verbal, and pseudocode-based coding questions.",
    interview: "Puzzles, DBMS/OS basics, and resume-driven discussion.",
    faqs: ["Strengths and weaknesses", "Explain your final year project", "SQL basics", "Relocation flexibility"] },
  { name: "Accenture", eligibility: "60% and above, any stream, no standing arrears.",
    rounds: ["Cognitive + Technical Assessment", "Coding Round", "Interview (Tech + HR combined)"],
    aptitude: "Cognitive ability, technical MCQs, and one coding problem.",
    interview: "Communication skills, adaptability, and technical basics.",
    faqs: ["Why consulting/IT services?", "Team conflict scenario", "Programming fundamentals"] },
  { name: "Capgemini", eligibility: "60% and above, max one standing arrear.",
    rounds: ["Game-based / Pseudo Test", "English Communication Test", "Technical + HR Interview"],
    aptitude: "Pseudocode logic, gamified reasoning tasks, and English proficiency.",
    interview: "Resume deep-dive, basic CS concepts, communication clarity.",
    faqs: ["Describe a challenge you solved", "Explain your role in a group project", "Why Capgemini?"] },
  { name: "Cognizant", eligibility: "60% and above, no active backlog at the time of drive.",
    rounds: ["AMCAT/Online Test", "Technical Interview", "HR Interview"],
    aptitude: "Quant, verbal, logical reasoning, and automata coding round.",
    interview: "Programming basics, project walkthrough, situational questions.",
    faqs: ["Tell me about yourself", "Explain OOP with an example", "Handling deadlines"] },
  { name: "HCL", eligibility: "60% and above throughout, HCL TalentQ pattern varies by drive.",
    rounds: ["TalentQ Assessment", "Technical Interview", "HR Interview"],
    aptitude: "Quant, reasoning, verbal ability, and coding fundamentals.",
    interview: "Core subject questions based on branch, resume projects.",
    faqs: ["Why HCL?", "Explain a technical concept simply", "Career goals"] },
  { name: "Wipro", eligibility: "60% and above, no current backlogs (WILP drives may differ).",
    rounds: ["WILP / NTH Online Test", "Technical Interview", "HR Interview"],
    aptitude: "Quant, verbal, logical reasoning, and essay writing.",
    interview: "Coding basics, communication, willingness to relocate.",
    faqs: ["Tell me about yourself", "Explain your strongest subject", "Why Wipro?"] },
  { name: "Tech Mahindra", eligibility: "60% and above, no standing arrears.",
    rounds: ["Online Aptitude Test", "Technical Interview", "HR Interview"],
    aptitude: "Quant, reasoning, verbal, and basic programming MCQs.",
    interview: "Domain fundamentals, resume-based questions, HR fit.",
    faqs: ["Why telecom/IT services?", "Explain a project challenge", "Flexibility on location"] },
];

const QUOTES = [
  "Small consistent effort beats last-minute cramming.",
  "Every mock test is data, not a verdict.",
  "Weak topics today are strong topics with enough reps.",
  "Discipline is choosing today's practice over today's comfort.",
  "You don't need to feel ready. You need to keep showing up.",
  "Track it, review it, fix it — that's the whole loop.",
  "Speed comes after accuracy, never before.",
  "The goal isn't more hours, it's better feedback loops.",
  "A calm mind solves more problems than a rushed one.",
  "Progress hides inside the topics you keep avoiding.",
  "Interviews reward clarity, not memorized scripts.",
  "Your streak is a habit tracker, not a leaderboard.",
  "Review mistakes twice as carefully as you review wins.",
  "Readiness is built one solved doubt at a time.",
  "Today's ten minutes compounds into next month's confidence.",
];

const ACHIEVEMENT_DEFS = [
  { id: "first_assessment", name: "First Assessment", desc: "Log your first assessment or mock test.",
    check: d => d.assessments.length >= 1 },
  { id: "hundred_questions", name: "100 Questions Solved", desc: "Solve 100 practice questions across all topics.",
    check: d => Object.values(d.topics).reduce((s, t) => s + (Number(t.questionsSolved) || 0), 0) >= 100 },
  { id: "streak_7", name: "7-Day Streak", desc: "Study for 7 days in a row.",
    check: d => d.streak >= 7 },
  { id: "ten_mocks", name: "10 Mock Tests", desc: "Complete 10 mock tests.",
    check: d => d.assessments.filter(a => a.type === "Mock Test").length >= 10 },
  { id: "master_percentage", name: "Master of Percentage", desc: "Reach Placement Ready in Percentage.",
    check: d => d.topics["Percentage"]?.status === "Placement Ready" },
  { id: "master_time_work", name: "Master of Time & Work", desc: "Reach Placement Ready in Time & Work.",
    check: d => d.topics["Time & Work"]?.status === "Placement Ready" },
  { id: "placement_ready", name: "Placement Ready", desc: "Reach an 80+ placement readiness score.",
    check: d => d.readinessScore >= 80 },
];

/* ----------------------------- helpers ----------------------------- */

function toISODate(d) {
  const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, "0"), day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
function addDays(dateStr, n) {
  const d = new Date(dateStr + "T00:00:00");
  d.setDate(d.getDate() + n);
  return toISODate(d);
}
function daysBetween(fromStr, toStr) {
  const a = new Date(fromStr + "T00:00:00"), b = new Date(toStr + "T00:00:00");
  return Math.round((b - a) / 86400000);
}
function uid() { return Math.random().toString(36).slice(2, 10) + Date.now().toString(36); }
function clamp(n, min, max) { return Math.max(min, Math.min(max, n)); }
function avg(arr) { return arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0; }
function linearTrend(points) {
  const n = points.length;
  if (n < 2) return points.map(p => p.y);
  const xs = points.map((_, i) => i), ys = points.map(p => p.y);
  const xm = avg(xs), ym = avg(ys);
  let num = 0, den = 0;
  for (let i = 0; i < n; i++) { num += (xs[i] - xm) * (ys[i] - ym); den += (xs[i] - xm) ** 2; }
  const slope = den === 0 ? 0 : num / den;
  const intercept = ym - slope * xm;
  return xs.map(x => Math.round((slope * x + intercept) * 10) / 10);
}

/* ----------------------------- persistence hook ----------------------------- */

function usePersistentState(key, initialValue) {
  const [state, setState] = useState(() => {
    try {
      const raw = window.localStorage.getItem(key);
      return raw != null ? JSON.parse(raw) : initialValue;
    } catch (e) {
      return initialValue;
    }
  });
  const [loaded] = useState(true);

  const update = useCallback((valueOrFn) => {
    setState(prev => {
      const next = typeof valueOrFn === "function" ? valueOrFn(prev) : valueOrFn;
      try { window.localStorage.setItem(key, JSON.stringify(next)); } catch (e) { /* storage full or unavailable */ }
      return next;
    });
  }, [key]);

  return [state, update, loaded];
}

/* ----------------------------- ui primitives ----------------------------- */

function Card({ title, icon: Icon, right, children, className = "", pad = true }) {
  return (
    <div className={`pos-card ${className}`}>
      {(title || right) && (
        <div className="flex items-center justify-between px-4 pt-3 pb-2">
          <div className="flex items-center gap-2">
            {Icon && <Icon size={15} color="#8b949e" />}
            {title && <span className="text-sm font-medium" style={{ color: "#e6edf3" }}>{title}</span>}
          </div>
          {right}
        </div>
      )}
      <div className={pad ? "px-4 pb-4" : ""}>{children}</div>
    </div>
  );
}

function Btn({ children, onClick, variant = "default", size = "md", disabled, title, type = "button" }) {
  const base = "pos-btn" + (variant === "primary" ? " pos-btn-primary" : variant === "danger" ? " pos-btn-danger" : "");
  const sizeCls = size === "sm" ? "text-xs px-2 py-1" : "text-sm px-3 py-1.5";
  return (
    <button type={type} title={title} disabled={disabled} onClick={onClick} className={`${base} ${sizeCls} inline-flex items-center gap-1.5`}>
      {children}
    </button>
  );
}

function Badge({ color, children }) {
  return (
    <span className="pos-badge" style={{ color, borderColor: color + "55", background: color + "1a" }}>
      {children}
    </span>
  );
}

function ProgressBar({ pct, color = "#58a6ff", h = 8 }) {
  return (
    <div className="pos-track" style={{ height: h }}>
      <div className="pos-fill" style={{ width: `${clamp(pct, 0, 100)}%`, background: `linear-gradient(90deg, ${color}99, ${color})` }} />
    </div>
  );
}

function Modal({ open, onClose, title, children, wide }) {
  if (!open) return null;
  return (
    <div className="pos-modal-backdrop" onClick={onClose}>
      <div className={`pos-modal ${wide ? "pos-modal-wide" : ""}`} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 py-3" style={{ borderBottom: "1px solid #21262d" }}>
          <span className="text-sm font-semibold">{title}</span>
          <button onClick={onClose} className="pos-icon-btn"><X size={16} /></button>
        </div>
        <div className="p-5 pos-scrollbar" style={{ maxHeight: "72vh", overflowY: "auto" }}>{children}</div>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block mb-3">
      <div className="text-xs mb-1" style={{ color: "#8b949e" }}>{label}</div>
      {children}
    </label>
  );
}

function TagListEditor({ items, onChange, placeholder }) {
  const [val, setVal] = useState("");
  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-2">
        {items.map((it, i) => (
          <span key={i} className="pos-tag">
            {it}
            <button onClick={() => onChange(items.filter((_, idx) => idx !== i))} className="ml-1.5" style={{ color: "#8b949e" }}>×</button>
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <input className="pos-input" placeholder={placeholder} value={val} onChange={e => setVal(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter" && val.trim()) { onChange([...items, val.trim()]); setVal(""); } }} />
        <Btn onClick={() => { if (val.trim()) { onChange([...items, val.trim()]); setVal(""); } }}><Plus size={13} /></Btn>
      </div>
    </div>
  );
}

function EntryListEditor({ items, onChange, fields, addLabel }) {
  const emptyEntry = () => Object.fromEntries(fields.map(f => [f.key, ""]));
  const update = (idx, key, value) => {
    const next = items.map((it, i) => i === idx ? { ...it, [key]: value } : it);
    onChange(next);
  };
  return (
    <div className="space-y-3">
      {items.map((it, idx) => (
        <div key={idx} className="pos-subcard p-3">
          <div className="flex justify-end mb-1">
            <button onClick={() => onChange(items.filter((_, i) => i !== idx))} style={{ color: "#f85149" }}><Trash2 size={13} /></button>
          </div>
          <div className="grid gap-2" style={{ gridTemplateColumns: fields.length > 1 ? "1fr 1fr" : "1fr" }}>
            {fields.map(f => f.type === "textarea" ? (
              <textarea key={f.key} className="pos-input col-span-2" rows={2} placeholder={f.label}
                style={{ gridColumn: "1 / -1" }} value={it[f.key] || ""} onChange={e => update(idx, f.key, e.target.value)} />
            ) : (
              <input key={f.key} className="pos-input" type={f.type || "text"} placeholder={f.label}
                value={it[f.key] || ""} onChange={e => update(idx, f.key, e.target.value)} />
            ))}
          </div>
        </div>
      ))}
      <Btn onClick={() => onChange([...items, emptyEntry()])}><Plus size={13} />{addLabel || "Add"}</Btn>
    </div>
  );
}

function RatingSelect({ value, onChange, max = 5 }) {
  return (
    <div className="flex gap-1">
      {Array.from({ length: max }, (_, i) => i + 1).map(n => (
        <button key={n} onClick={() => onChange(n)} className="pos-rating-dot" style={{ background: n <= value ? "#58a6ff" : "#21262d" }} />
      ))}
    </div>
  );
}

/* ----------------------------- heatmap ----------------------------- */

function Heatmap({ counts }) {
  // counts: { 'YYYY-MM-DD': number }
  const weeks = 26;
  const today = new Date();
  const days = [];
  for (let i = weeks * 7 - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    days.push(toISODate(d));
  }
  const cols = [];
  for (let w = 0; w < weeks; w++) cols.push(days.slice(w * 7, w * 7 + 7));
  const max = Math.max(1, ...Object.values(counts));
  const colorFor = n => {
    if (!n) return "#161b22";
    const ratio = n / max;
    if (ratio > 0.75) return "#39d353";
    if (ratio > 0.5) return "#26a641";
    if (ratio > 0.25) return "#006d32";
    return "#0e4429";
  };
  return (
    <div className="flex gap-[3px] overflow-x-auto pos-scrollbar pb-1">
      {cols.map((col, i) => (
        <div key={i} className="flex flex-col gap-[3px]">
          {col.map(day => (
            <div key={day} title={`${day}: ${counts[day] || 0} activities`}
              style={{ width: 10, height: 10, borderRadius: 2, background: colorFor(counts[day] || 0) }} />
          ))}
        </div>
      ))}
    </div>
  );
}

/* ============================================================ MAIN APP ============================================================ */

export default function PlacementOS() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const todayStr = toISODate(new Date());

  const [profile, setProfile, l1] = usePersistentState("pos-profile", {
    name: "", college: "", branch: "", gradYear: "", targetCompanies: [], targetPackage: "", targetRole: "", placementDate: "",
  });
  const [assessments, setAssessments, l2] = usePersistentState("pos-assessments", []);
  const [topics, setTopics, l3] = usePersistentState("pos-topics", {});
  const [planner, setPlanner, l4] = usePersistentState("pos-planner", {});
  const [revisions, setRevisions, l5] = usePersistentState("pos-revisions", []);
  const [timerLog, setTimerLog, l6] = usePersistentState("pos-timer", { sessions: [] });
  const [companyPrep, setCompanyPrep, l7] = usePersistentState("pos-companies", {});
  const [hrPrep, setHrPrep, l8] = usePersistentState("pos-hr", {
    aboutMe: "", strengths: "", weaknesses: "", projects: "", questionsPracticed: 0,
    confidence: 3, communication: 3, eyeContact: 3, speaking: 3,
  });
  const [resume, setResume, l9] = usePersistentState("pos-resume", {
    versions: [], skills: [], projects: [], internships: [], certifications: [], achievements: [],
  });
  const [achievementsUnlocked, setAchievementsUnlocked, l10] = usePersistentState("pos-achievements", []);
  const [streakMeta, setStreakMeta, l11] = usePersistentState("pos-streak", { lastActiveDate: "", currentStreak: 0 });

  const loaded = l1 && l2 && l3 && l4 && l5 && l6 && l7 && l8 && l9 && l10 && l11;

  // mark today active + update streak once per day
  useEffect(() => {
    if (!loaded) return;
    if (streakMeta.lastActiveDate === todayStr) return;
    const yesterday = addDays(todayStr, -1);
    const next = streakMeta.lastActiveDate === yesterday
      ? { lastActiveDate: todayStr, currentStreak: streakMeta.currentStreak + 1 }
      : { lastActiveDate: todayStr, currentStreak: 1 };
    setStreakMeta(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);

  /* ---------- derived data ---------- */

  const totalStudyHours = useMemo(() => {
    const secs = timerLog.sessions.reduce((s, x) => s + (x.duration || 0), 0);
    return Math.round((secs / 3600) * 10) / 10;
  }, [timerLog]);

  const overallPercentage = useMemo(() => {
    if (!assessments.length) return 0;
    return Math.round(avg(assessments.map(a => Number(a.percentage) || 0)) * 10) / 10;
  }, [assessments]);

  const topicsReadyRatio = useMemo(() => {
    const readyCount = ALL_TOPICS.filter(t => topics[t]?.status === "Placement Ready").length;
    return readyCount / ALL_TOPICS.length;
  }, [topics]);

  const readinessScore = useMemo(() => {
    const streakScore = Math.min((streakMeta.currentStreak / 30) * 100, 100);
    const hoursScore = Math.min((totalStudyHours / 100) * 100, 100);
    const score = 0.4 * (topicsReadyRatio * 100) + 0.35 * overallPercentage + 0.15 * streakScore + 0.10 * hoursScore;
    return Math.round(clamp(score, 0, 100));
  }, [topicsReadyRatio, overallPercentage, streakMeta, totalStudyHours]);

  const daysUntilPlacement = profile.placementDate ? daysBetween(todayStr, profile.placementDate) : null;

  const attemptedTopics = useMemo(
    () => ALL_TOPICS.filter(t => topics[t]?.accuracy !== undefined && topics[t]?.accuracy !== ""),
    [topics]
  );
  const weakestTopic = useMemo(() => {
    if (!attemptedTopics.length) return null;
    return attemptedTopics.reduce((min, t) => (Number(topics[t].accuracy) < Number(topics[min].accuracy) ? t : min), attemptedTopics[0]);
  }, [attemptedTopics, topics]);
  const strongestTopic = useMemo(() => {
    if (!attemptedTopics.length) return null;
    return attemptedTopics.reduce((max, t) => (Number(topics[t].accuracy) > Number(topics[max].accuracy) ? t : max), attemptedTopics[0]);
  }, [attemptedTopics, topics]);
  const upcomingTopic = useMemo(() => {
    return ALL_TOPICS.find(t => !topics[t] || topics[t].status === "Not Started")
      || ALL_TOPICS.find(t => topics[t]?.status === "Learning")
      || ALL_TOPICS[0];
  }, [topics]);

  const todaysTasks = planner[todayStr] || [];
  const todaysDone = todaysTasks.filter(t => t.done).length;
  const todaysGoal = todaysTasks.find(t => !t.done);

  const quoteOfDay = useMemo(() => {
    const dayIdx = Math.floor(new Date().setHours(0, 0, 0, 0) / 86400000);
    return QUOTES[dayIdx % QUOTES.length];
  }, []);

  const heatmapCounts = useMemo(() => {
    const counts = {};
    Object.entries(planner).forEach(([date, tasks]) => {
      counts[date] = (counts[date] || 0) + tasks.filter(t => t.done).length;
    });
    timerLog.sessions.forEach(s => { counts[s.date] = (counts[s.date] || 0) + 1; });
    assessments.forEach(a => { counts[a.date] = (counts[a.date] || 0) + 2; });
    return counts;
  }, [planner, timerLog, assessments]);

  // achievement unlock check
  useEffect(() => {
    if (!loaded) return;
    const bundle = { assessments, topics, streak: streakMeta.currentStreak, readinessScore };
    const newlyUnlocked = ACHIEVEMENT_DEFS.filter(a => a.check(bundle)).map(a => a.id);
    const isDifferent = newlyUnlocked.some(id => !achievementsUnlocked.includes(id));
    if (isDifferent) {
      const merged = Array.from(new Set([...achievementsUnlocked, ...newlyUnlocked]));
      setAchievementsUnlocked(merged);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, assessments, topics, streakMeta, readinessScore]);

  const NAV = [
    { id: "dashboard", label: "Dashboard", icon: Home },
    { id: "assessments", label: "Assessments", icon: ClipboardList },
    { id: "topics", label: "Topic Mastery", icon: LayoutGrid },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    { id: "planner", label: "Study Planner", icon: CalendarDays },
    { id: "timer", label: "Study Timer", icon: TimerIcon },
    { id: "revision", label: "Revision", icon: RotateCcw },
    { id: "companies", label: "Company Prep", icon: Building2 },
    { id: "hr", label: "HR Interview", icon: MessageCircle },
    { id: "resume", label: "Resume", icon: FileText },
    { id: "achievements", label: "Achievements", icon: Award },
    { id: "profile", label: "Profile", icon: User },
  ];

  const dataBundle = {
    profile, setProfile, assessments, setAssessments, topics, setTopics, planner, setPlanner,
    revisions, setRevisions, timerLog, setTimerLog, companyPrep, setCompanyPrep, hrPrep, setHrPrep,
    resume, setResume, achievementsUnlocked, todayStr, streakMeta,
    derived: {
      totalStudyHours, overallPercentage, readinessScore, daysUntilPlacement, weakestTopic, strongestTopic,
      weakestAccuracy: weakestTopic ? topics[weakestTopic]?.accuracy : null,
      strongestAccuracy: strongestTopic ? topics[strongestTopic]?.accuracy : null,
      upcomingTopic, todaysTasks, todaysDone, todaysGoal, quoteOfDay, heatmapCounts, attemptedTopics,
    },
  };

  return (
    <div className="pos-root pos-scrollbar" style={{ minHeight: "100%" }}>
      <style>{CSS}</style>

      {!loaded ? (
        <div className="flex items-center justify-center" style={{ height: 400 }}>
          <div className="pos-skeleton-pulse text-sm" style={{ color: "#8b949e" }}>Loading Placement OS…</div>
        </div>
      ) : (
        <div className="flex" style={{ minHeight: "100%" }}>
          {/* Sidebar - desktop */}
          <div className="hidden md:flex flex-col pos-sidebar" style={{ width: 220, flexShrink: 0 }}>
            <SidebarContent NAV={NAV} activeTab={activeTab} setActiveTab={setActiveTab} profile={profile} />
          </div>

          {/* Mobile top bar */}
          <div className="md:hidden fixed top-0 left-0 right-0 flex items-center justify-between px-4 py-3 z-30" style={{ background: "#0d1117", borderBottom: "1px solid #21262d" }}>
            <div className="flex items-center gap-2">
              <Sparkles size={16} color="#58a6ff" />
              <span className="text-sm font-semibold">Placement OS</span>
            </div>
            <button onClick={() => setMobileNavOpen(true)} className="pos-icon-btn"><Menu size={18} /></button>
          </div>
          {mobileNavOpen && (
            <div className="md:hidden fixed inset-0 z-40 flex">
              <div className="pos-sidebar flex flex-col" style={{ width: 240 }}>
                <div className="flex justify-end p-3"><button onClick={() => setMobileNavOpen(false)}><X size={18} /></button></div>
                <SidebarContent NAV={NAV} activeTab={activeTab} setActiveTab={(id) => { setActiveTab(id); setMobileNavOpen(false); }} profile={profile} />
              </div>
              <div className="flex-1" style={{ background: "#000000aa" }} onClick={() => setMobileNavOpen(false)} />
            </div>
          )}

          {/* Main content */}
          <div className="flex-1 pos-scrollbar" style={{ overflowY: "auto", paddingTop: 56 }}>
            <div className="max-w-6xl mx-auto p-4 md:p-6 md:pt-6">
              {activeTab === "dashboard" && <Dashboard {...dataBundle} streakMeta={streakMeta} />}
              {activeTab === "assessments" && <Assessments {...dataBundle} />}
              {activeTab === "topics" && <TopicMastery {...dataBundle} />}
              {activeTab === "analytics" && <Analytics {...dataBundle} />}
              {activeTab === "planner" && <Planner {...dataBundle} />}
              {activeTab === "timer" && <StudyTimer {...dataBundle} />}
              {activeTab === "revision" && <Revision {...dataBundle} />}
              {activeTab === "companies" && <Companies {...dataBundle} />}
              {activeTab === "hr" && <HrInterview {...dataBundle} />}
              {activeTab === "resume" && <Resume {...dataBundle} />}
              {activeTab === "achievements" && <Achievements {...dataBundle} />}
              {activeTab === "profile" && <Profile {...dataBundle} />}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SidebarContent({ NAV, activeTab, setActiveTab, profile }) {
  return (
    <>
      <div className="hidden md:flex items-center gap-2 px-4 py-4">
        <Sparkles size={18} color="#58a6ff" />
        <span className="text-sm font-semibold">Placement OS</span>
      </div>
      <div className="px-3 py-2" style={{ borderTop: "1px solid #21262d", borderBottom: "1px solid #21262d" }}>
        <div className="text-xs" style={{ color: "#8b949e" }}>Signed in as</div>
        <div className="text-sm font-medium truncate">{profile.name || "Student"}</div>
      </div>
      <div className="flex-1 px-2 py-3 space-y-0.5 pos-scrollbar" style={{ overflowY: "auto" }}>
        {NAV.map(item => (
          <div key={item.id} className={`pos-nav-item ${activeTab === item.id ? "active" : ""}`} onClick={() => setActiveTab(item.id)}>
            <item.icon size={15} />
            <span>{item.label}</span>
          </div>
        ))}
      </div>
    </>
  );
}

/* ============================================================ DASHBOARD ============================================================ */

function Dashboard({ derived, profile, streakMeta }) {
  const { totalStudyHours, overallPercentage, readinessScore, daysUntilPlacement, weakestTopic, strongestTopic,
    upcomingTopic, todaysTasks, todaysDone, todaysGoal, quoteOfDay, heatmapCounts } = derived;

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-semibold">Welcome back{profile.name ? `, ${profile.name}` : ""}.</h1>
          <p className="text-sm mt-1" style={{ color: "#8b949e" }}><Quote size={12} className="inline mr-1" />{quoteOfDay}</p>
        </div>
        <Btn onClick={() => window.print()}><Printer size={13} />Print</Btn>
      </div>

      <div className="pos-card p-4 flex items-center gap-3" style={{ maxWidth: 260 }}>
        <div className="pos-icon-tile" style={{ color: "#db6d28", background: "#db6d281a" }}><Flame size={18} /></div>
        <div>
          <div className="text-xs" style={{ color: "#8b949e" }}>Current Streak</div>
          <div className="text-lg font-semibold pos-mono">{streakMeta.currentStreak} {streakMeta.currentStreak === 1 ? "day" : "days"}</div>
        </div>
      </div>

      <StatGrid derived={derived} />

      <div className="pos-card p-4">
        <div className="flex items-center gap-2 mb-1"><Target size={14} color="#58a6ff" /><span className="text-sm font-medium">Placement Readiness</span></div>
        <div className="flex items-end gap-3 mb-2">
          <span className="text-3xl font-semibold pos-mono">{readinessScore}%</span>
          <span className="text-xs mb-1" style={{ color: "#8b949e" }}>weighted from topic mastery, scores, streak &amp; study hours</span>
        </div>
        <ProgressBar pct={readinessScore} color="#3fb950" h={10} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <Card title="Today's Goal" icon={Target}>
          <p className="text-sm">{todaysGoal ? todaysGoal.text : "No pending tasks — add one in the Planner."}</p>
        </Card>
        <Card title="Today's Completed Tasks" icon={Check}>
          <p className="text-sm pos-mono">{todaysDone} / {todaysTasks.length || 0}</p>
          <div className="mt-2"><ProgressBar pct={todaysTasks.length ? (todaysDone / todaysTasks.length) * 100 : 0} color="#3fb950" /></div>
        </Card>
        <Card title="Days Until Placement" icon={Clock}>
          <p className="text-2xl font-semibold pos-mono">{daysUntilPlacement != null ? daysUntilPlacement : "—"}</p>
          {daysUntilPlacement == null && <p className="text-xs mt-1" style={{ color: "#8b949e" }}>Set a target date in Profile</p>}
        </Card>
        <Card title="Weakest Topic" icon={TrendingDown}>
          <p className="text-sm">{weakestTopic || "Not enough data yet"}</p>
          {weakestTopic && <p className="text-xs mt-1" style={{ color: "#8b949e" }}>Accuracy: {derived.weakestAccuracy}%</p>}
        </Card>
        <Card title="Strongest Topic" icon={TrendingUp}>
          <p className="text-sm">{strongestTopic || "Not enough data yet"}</p>
          {strongestTopic && <p className="text-xs mt-1" style={{ color: "#8b949e" }}>Accuracy: {derived.strongestAccuracy}%</p>}
        </Card>
        <Card title="Upcoming Topic" icon={ChevronRight}>
          <p className="text-sm">{upcomingTopic}</p>
        </Card>
      </div>

      <Card title="Activity" icon={CalendarDays}>
        <Heatmap counts={heatmapCounts} />
        <p className="text-xs mt-2" style={{ color: "#8b949e" }}>Last 26 weeks — tasks completed, timer sessions and assessments logged.</p>
      </Card>
    </div>
  );
}

function StatGrid({ derived }) {
  const items = [
    { label: "Total Study Hours", value: `${derived.totalStudyHours}h`, icon: Clock, color: "#58a6ff" },
    { label: "Overall %", value: `${derived.overallPercentage}%`, icon: BarChart3, color: "#3fb950" },
    { label: "Readiness Score", value: `${derived.readinessScore}%`, icon: Target, color: "#bc8cff" },
  ];
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
      {items.map(it => (
        <div key={it.label} className="pos-card p-4 flex items-center gap-3">
          <div className="pos-icon-tile" style={{ color: it.color, background: it.color + "1a" }}><it.icon size={18} /></div>
          <div>
            <div className="text-xs" style={{ color: "#8b949e" }}>{it.label}</div>
            <div className="text-lg font-semibold pos-mono">{it.value}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ============================================================ ASSESSMENTS ============================================================ */

function Assessments({ assessments, setAssessments }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [filterType, setFilterType] = useState("All");

  const blank = () => ({
    id: uid(), type: "Assessment", name: "", date: toISODate(new Date()), score: "", totalMarks: "",
    percentage: "", timeTaken: "", difficulty: "Medium", topicsCovered: [], mistakes: "", lessonsLearned: "",
  });

  const openNew = () => { setEditing(blank()); setModalOpen(true); };
  const openEdit = (a) => { setEditing({ ...a }); setModalOpen(true); };

  const save = () => {
    if (!editing.name.trim()) return;
    const pct = editing.totalMarks ? Math.round((Number(editing.score) / Number(editing.totalMarks)) * 1000) / 10 : Number(editing.percentage) || 0;
    const record = { ...editing, percentage: editing.percentage || pct };
    setAssessments(prev => {
      const exists = prev.some(a => a.id === record.id);
      return exists ? prev.map(a => a.id === record.id ? record : a) : [...prev, record];
    });
    setModalOpen(false);
  };

  const remove = (id) => setAssessments(prev => prev.filter(a => a.id !== id));

  const filtered = filterType === "All" ? assessments : assessments.filter(a => a.type === filterType);

  const exportCsv = () => {
    const header = ["Name", "Type", "Date", "Score", "Total Marks", "Percentage", "Time Taken", "Difficulty", "Topics", "Mistakes", "Lessons Learned"];
    const rows = assessments.map(a => [a.name, a.type, a.date, a.score, a.totalMarks, a.percentage, a.timeTaken, a.difficulty, (a.topicsCovered || []).join("|"), a.mistakes, a.lessonsLearned]);
    const csv = [header, ...rows].map(r => r.map(v => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "assessments.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h1 className="text-lg font-semibold">Assessments &amp; Mock Tests</h1>
        <div className="flex gap-2">
          <Btn onClick={exportCsv}><Download size={13} />Export CSV</Btn>
          <Btn variant="primary" onClick={openNew}><Plus size={13} />Add Assessment</Btn>
        </div>
      </div>

      <ProgressGraph assessments={assessments} />

      <div className="flex gap-2">
        {["All", "Assessment", "Mock Test"].map(t => (
          <button key={t} onClick={() => setFilterType(t)} className={`pos-chip ${filterType === t ? "pos-chip-active" : ""}`}>{t}</button>
        ))}
      </div>

      <Card title={`${filtered.length} entries`} icon={ClipboardList}>
        {filtered.length === 0 ? (
          <EmptyState text="No assessments logged yet. Add your first one to start tracking progress." />
        ) : (
          <div className="space-y-2">
            {[...filtered].reverse().map(a => (
              <div key={a.id} className="pos-subcard p-3 flex items-center justify-between gap-3 flex-wrap">
                <div className="min-w-0">
                  <div className="text-sm font-medium truncate">{a.name} <span className="pos-mono text-xs" style={{ color: "#8b949e" }}>· {a.type}</span></div>
                  <div className="text-xs" style={{ color: "#8b949e" }}>{a.date} · {a.score}/{a.totalMarks} · {a.percentage}% · {a.timeTaken}</div>
                </div>
                <div className="flex gap-2 items-center flex-shrink-0">
                  <span className="pos-mono text-sm" style={{ color: Number(a.percentage) >= 70 ? "#3fb950" : Number(a.percentage) >= 40 ? "#d29922" : "#f85149" }}>{a.percentage}%</span>
                  <button onClick={() => openEdit(a)} className="pos-icon-btn"><Pencil size={13} /></button>
                  <button onClick={() => remove(a.id)} className="pos-icon-btn" style={{ color: "#f85149" }}><Trash2 size={13} /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing?.name ? "Edit Assessment" : "Add Assessment"}>
        {editing && (
          <div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Name">
                <input className="pos-input" value={editing.name} onChange={e => setEditing({ ...editing, name: e.target.value })} />
              </Field>
              <Field label="Type">
                <select className="pos-input" value={editing.type} onChange={e => setEditing({ ...editing, type: e.target.value })}>
                  <option>Assessment</option><option>Mock Test</option>
                </select>
              </Field>
              <Field label="Date">
                <input type="date" className="pos-input" value={editing.date} onChange={e => setEditing({ ...editing, date: e.target.value })} />
              </Field>
              <Field label="Difficulty">
                <select className="pos-input" value={editing.difficulty} onChange={e => setEditing({ ...editing, difficulty: e.target.value })}>
                  <option>Easy</option><option>Medium</option><option>Hard</option>
                </select>
              </Field>
              <Field label="Score">
                <input type="number" className="pos-input" value={editing.score} onChange={e => setEditing({ ...editing, score: e.target.value })} />
              </Field>
              <Field label="Total Marks">
                <input type="number" className="pos-input" value={editing.totalMarks} onChange={e => setEditing({ ...editing, totalMarks: e.target.value })} />
              </Field>
              <Field label="Time Taken">
                <input className="pos-input" placeholder="e.g. 42 min" value={editing.timeTaken} onChange={e => setEditing({ ...editing, timeTaken: e.target.value })} />
              </Field>
              <Field label="Percentage (auto if blank)">
                <input type="number" className="pos-input" value={editing.percentage} onChange={e => setEditing({ ...editing, percentage: e.target.value })} />
              </Field>
            </div>
            <Field label="Topics Covered">
              <TagListEditor items={editing.topicsCovered} onChange={v => setEditing({ ...editing, topicsCovered: v })} placeholder="Type a topic, press Enter" />
            </Field>
            <Field label="Mistakes"><textarea className="pos-input" rows={2} value={editing.mistakes} onChange={e => setEditing({ ...editing, mistakes: e.target.value })} /></Field>
            <Field label="Lessons Learned (coach notes)"><textarea className="pos-input" rows={2} value={editing.lessonsLearned} onChange={e => setEditing({ ...editing, lessonsLearned: e.target.value })} /></Field>
            <div className="flex justify-end gap-2 mt-2">
              <Btn onClick={() => setModalOpen(false)}>Cancel</Btn>
              <Btn variant="primary" onClick={save}><Check size={13} />Save</Btn>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function ProgressGraph({ assessments }) {
  const [range, setRange] = useState("All");
  const sorted = [...assessments].sort((a, b) => a.date.localeCompare(b.date));
  const sliced = range === "7" ? sorted.slice(-7) : range === "30" ? sorted.slice(-30) : sorted;

  const scores = sliced.map(a => Number(a.percentage) || 0);
  const highest = scores.length ? Math.max(...scores) : 0;
  const lowest = scores.length ? Math.min(...scores) : 0;
  const average = scores.length ? Math.round(avg(scores) * 10) / 10 : 0;
  const trend = linearTrend(sliced.map((a, i) => ({ y: Number(a.percentage) || 0 })));

  const chartData = sliced.map((a, i) => ({
    idx: i + 1, percentage: Number(a.percentage) || 0, trend: trend[i], date: a.date,
    topics: (a.topicsCovered || []).join(", "), notes: a.lessonsLearned,
  }));

  return (
    <Card title="Progress Graph" icon={TrendingUp} right={
      <div className="flex gap-1">
        {["7", "30", "All"].map(r => (
          <button key={r} onClick={() => setRange(r)} className={`pos-chip ${range === r ? "pos-chip-active" : ""}`}>{r === "All" ? "All time" : `Last ${r}`}</button>
        ))}
      </div>
    }>
      {chartData.length === 0 ? (
        <EmptyState text="Log assessments to see your progress graph." />
      ) : (
        <>
          <div className="flex gap-4 mb-3 text-xs" style={{ color: "#8b949e" }}>
            <span>Average: <b className="pos-mono" style={{ color: "#e6edf3" }}>{average}%</b></span>
            <span>Highest: <b className="pos-mono" style={{ color: "#3fb950" }}>{highest}%</b></span>
            <span>Lowest: <b className="pos-mono" style={{ color: "#f85149" }}>{lowest}%</b></span>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid stroke="#21262d" strokeDasharray="3 3" />
              <XAxis dataKey="idx" stroke="#8b949e" fontSize={12} label={{ value: "Assessment #", position: "insideBottom", offset: -2, fill: "#8b949e", fontSize: 11 }} />
              <YAxis stroke="#8b949e" fontSize={12} domain={[0, 100]} />
              <Tooltip content={<GraphTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <ReferenceLine y={average} stroke="#d29922" strokeDasharray="4 4" label={{ value: "Avg", fill: "#d29922", fontSize: 10 }} />
              <ReferenceLine y={highest} stroke="#3fb950" strokeDasharray="2 2" />
              <ReferenceLine y={lowest} stroke="#f85149" strokeDasharray="2 2" />
              <Line type="monotone" dataKey="percentage" name="Score %" stroke="#58a6ff" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="trend" name="Trend" stroke="#bc8cff" strokeWidth={1.5} dot={false} strokeDasharray="5 3" />
            </LineChart>
          </ResponsiveContainer>
        </>
      )}
    </Card>
  );
}

function GraphTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="pos-tooltip">
      <div className="text-xs" style={{ color: "#8b949e" }}>{d.date}</div>
      <div className="text-sm font-medium">Score: {d.percentage}%</div>
      {d.topics && <div className="text-xs mt-1">Topics: {d.topics}</div>}
      {d.notes && <div className="text-xs mt-1" style={{ color: "#8b949e" }}>Coach notes: {d.notes}</div>}
    </div>
  );
}

/* ============================================================ TOPIC MASTERY ============================================================ */

function TopicMastery({ topics, setTopics }) {
  const [openTopic, setOpenTopic] = useState(null);
  const [filter, setFilter] = useState("All");

  const cats = ["All", "Quant", "Reasoning", "Data Interpretation"];
  const list = filter === "All" ? ALL_TOPICS : ALL_TOPICS.filter(t => TOPIC_CATEGORY[t] === filter);

  const getTopic = (t) => topics[t] || { status: "Not Started", conceptProgress: 0, questionsSolved: 0, accuracy: "", revisionDates: [], notes: "", coachRemarks: "", difficulty: "Medium" };
  const updateTopic = (t, patch) => setTopics(prev => ({ ...prev, [t]: { ...getTopic(t), ...patch } }));

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Topic Mastery</h1>
      <div className="flex gap-2 flex-wrap">
        {cats.map(c => <button key={c} onClick={() => setFilter(c)} className={`pos-chip ${filter === c ? "pos-chip-active" : ""}`}>{c}</button>)}
      </div>
      <div className="flex gap-3 flex-wrap text-xs" style={{ color: "#8b949e" }}>
        {STATUSES.map(s => <span key={s} className="flex items-center gap-1.5"><span style={{ width: 8, height: 8, borderRadius: 99, background: STATUS_COLOR[s], display: "inline-block" }} />{s}</span>)}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
        {list.map(t => {
          const info = getTopic(t);
          return (
            <button key={t} onClick={() => setOpenTopic(t)} className="pos-topic-tile text-left" style={{ borderLeft: `3px solid ${STATUS_COLOR[info.status]}` }}>
              <div className="text-sm font-medium truncate">{t}</div>
              <div className="text-xs mt-1" style={{ color: STATUS_COLOR[info.status] }}>{info.status}</div>
              <div className="mt-2"><ProgressBar pct={info.conceptProgress || 0} color={STATUS_COLOR[info.status]} h={5} /></div>
            </button>
          );
        })}
      </div>

      <Modal open={!!openTopic} onClose={() => setOpenTopic(null)} title={openTopic}>
        {openTopic && (() => {
          const info = getTopic(openTopic);
          return (
            <div>
              <Field label="Status">
                <select className="pos-input" value={info.status} onChange={e => updateTopic(openTopic, { status: e.target.value })}>
                  {STATUSES.map(s => <option key={s}>{s}</option>)}
                </select>
              </Field>
              <Field label={`Concept Progress: ${info.conceptProgress || 0}%`}>
                <input type="range" min="0" max="100" value={info.conceptProgress || 0} onChange={e => updateTopic(openTopic, { conceptProgress: Number(e.target.value) })} className="w-full" />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Practice Questions Solved">
                  <input type="number" className="pos-input" value={info.questionsSolved} onChange={e => updateTopic(openTopic, { questionsSolved: e.target.value })} />
                </Field>
                <Field label="Accuracy %">
                  <input type="number" className="pos-input" value={info.accuracy} onChange={e => updateTopic(openTopic, { accuracy: e.target.value })} />
                </Field>
              </div>
              <Field label="Difficulty Rating">
                <select className="pos-input" value={info.difficulty} onChange={e => updateTopic(openTopic, { difficulty: e.target.value })}>
                  <option>Easy</option><option>Medium</option><option>Hard</option>
                </select>
              </Field>
              <Field label="Revision Dates">
                <TagListEditor items={info.revisionDates || []} onChange={v => updateTopic(openTopic, { revisionDates: v })} placeholder="YYYY-MM-DD, press Enter" />
              </Field>
              <Field label="Notes"><textarea className="pos-input" rows={2} value={info.notes} onChange={e => updateTopic(openTopic, { notes: e.target.value })} /></Field>
              <Field label="Coach Remarks"><textarea className="pos-input" rows={2} value={info.coachRemarks} onChange={e => updateTopic(openTopic, { coachRemarks: e.target.value })} /></Field>
            </div>
          );
        })()}
      </Modal>
    </div>
  );
}

/* ============================================================ ANALYTICS ============================================================ */

function Analytics({ assessments, topics, timerLog, derived }) {
  const totalSolved = ALL_TOPICS.reduce((s, t) => s + (Number(topics[t]?.questionsSolved) || 0), 0);
  const totalWrong = assessments.reduce((s, a) => {
    const wrong = a.totalMarks && a.score ? Math.max(0, Number(a.totalMarks) - Number(a.score)) : 0;
    return s + wrong;
  }, 0);
  const avgAccuracy = derived.attemptedTopics.length
    ? Math.round(avg(derived.attemptedTopics.map(t => Number(topics[t].accuracy))) * 10) / 10 : 0;
  const topicCompletion = Math.round((ALL_TOPICS.filter(t => topics[t]?.status === "Placement Ready").length / ALL_TOPICS.length) * 100);

  const weak = [...derived.attemptedTopics].sort((a, b) => topics[a].accuracy - topics[b].accuracy).slice(0, 5);
  const strong = [...derived.attemptedTopics].sort((a, b) => topics[b].accuracy - topics[a].accuracy).slice(0, 5);

  const weekly = groupByPeriod(assessments, "week");
  const monthly = groupByPeriod(assessments, "month");

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Analytics</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MiniStat label="Accuracy" value={`${avgAccuracy}%`} />
        <MiniStat label="Questions Solved" value={totalSolved} />
        <MiniStat label="Questions Wrong" value={totalWrong} />
        <MiniStat label="Study Hours" value={`${derived.totalStudyHours}h`} />
        <MiniStat label="Topic Completion" value={`${topicCompletion}%`} />
        <MiniStat label="Assessments Logged" value={assessments.length} />
        <MiniStat label="Mock Tests" value={assessments.filter(a => a.type === "Mock Test").length} />
        <MiniStat label="Timer Sessions" value={timerLog.sessions.length} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <Card title="Weak Topics" icon={TrendingDown}>
          {weak.length ? weak.map(t => <TopicRow key={t} name={t} val={topics[t].accuracy} color="#f85149" />) : <EmptyState text="Add accuracy data on the Topic Mastery page." />}
        </Card>
        <Card title="Strong Topics" icon={TrendingUp}>
          {strong.length ? strong.map(t => <TopicRow key={t} name={t} val={topics[t].accuracy} color="#3fb950" />) : <EmptyState text="Add accuracy data on the Topic Mastery page." />}
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <Card title="Weekly Progress" icon={CalendarDays}>
          {weekly.length ? weekly.map(w => <PeriodRow key={w.key} label={w.key} value={w.avg} />) : <EmptyState text="No data yet." />}
        </Card>
        <Card title="Monthly Progress" icon={CalendarDays}>
          {monthly.length ? monthly.map(m => <PeriodRow key={m.key} label={m.key} value={m.avg} />) : <EmptyState text="No data yet." />}
        </Card>
      </div>

      <Card title="Activity Heatmap" icon={LayoutGrid}>
        <Heatmap counts={derived.heatmapCounts} />
      </Card>
    </div>
  );
}

function groupByPeriod(assessments, period) {
  const groups = {};
  assessments.forEach(a => {
    const d = new Date(a.date + "T00:00:00");
    let key;
    if (period === "week") {
      const first = new Date(d); first.setDate(d.getDate() - d.getDay());
      key = "Week of " + toISODate(first);
    } else {
      key = d.toLocaleString("default", { month: "short", year: "numeric" });
    }
    groups[key] = groups[key] || [];
    groups[key].push(Number(a.percentage) || 0);
  });
  return Object.entries(groups).map(([key, vals]) => ({ key, avg: Math.round(avg(vals) * 10) / 10 })).slice(-8);
}

function TopicRow({ name, val, color }) {
  return (
    <div className="flex items-center justify-between py-1.5 text-sm">
      <span className="truncate">{name}</span>
      <span className="pos-mono" style={{ color }}>{val}%</span>
    </div>
  );
}
function PeriodRow({ label, value }) {
  return (
    <div className="mb-2">
      <div className="flex justify-between text-xs mb-1"><span style={{ color: "#8b949e" }}>{label}</span><span className="pos-mono">{value}%</span></div>
      <ProgressBar pct={value} color="#58a6ff" h={5} />
    </div>
  );
}
function MiniStat({ label, value }) {
  return (
    <div className="pos-card p-3">
      <div className="text-xs" style={{ color: "#8b949e" }}>{label}</div>
      <div className="text-lg font-semibold pos-mono">{value}</div>
    </div>
  );
}

/* ============================================================ PLANNER ============================================================ */

function Planner({ planner, setPlanner, todayStr }) {
  const [date, setDate] = useState(todayStr);
  const [text, setText] = useState("");
  const tasks = planner[date] || [];
  const doneCount = tasks.filter(t => t.done).length;
  const pct = tasks.length ? (doneCount / tasks.length) * 100 : 0;

  const addTask = () => {
    if (!text.trim()) return;
    setPlanner(prev => ({ ...prev, [date]: [...(prev[date] || []), { id: uid(), text: text.trim(), done: false }] }));
    setText("");
  };
  const toggle = (id) => setPlanner(prev => ({ ...prev, [date]: prev[date].map(t => t.id === id ? { ...t, done: !t.done } : t) }));
  const removeTask = (id) => setPlanner(prev => ({ ...prev, [date]: prev[date].filter(t => t.id !== id) }));

  const suggestions = ["Practice 20 Percentage Questions", "Revise Number System", "Mock Test", "Resume Building", "Interview Practice"];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h1 className="text-lg font-semibold">Study Planner</h1>
        <input type="date" className="pos-input" style={{ width: 160 }} value={date} onChange={e => setDate(e.target.value)} />
      </div>
      <Card>
        <div className="flex justify-between text-xs mb-1" style={{ color: "#8b949e" }}>
          <span>Completion</span><span className="pos-mono">{doneCount}/{tasks.length} ({Math.round(pct)}%)</span>
        </div>
        <ProgressBar pct={pct} color="#3fb950" />
      </Card>
      <Card>
        <div className="flex gap-2 mb-2">
          <input className="pos-input" placeholder="Add a task…" value={text} onChange={e => setText(e.target.value)} onKeyDown={e => e.key === "Enter" && addTask()} />
          <Btn variant="primary" onClick={addTask}><Plus size={13} /></Btn>
        </div>
        <div className="flex flex-wrap gap-1.5 mb-3">
          {suggestions.map(s => <button key={s} className="pos-chip" onClick={() => setText(s)}>{s}</button>)}
        </div>
        {tasks.length === 0 ? <EmptyState text="No tasks for this date yet." /> : (
          <div className="space-y-1.5">
            {tasks.map(t => (
              <div key={t.id} className="pos-subcard p-2.5 flex items-center justify-between">
                <label className="flex items-center gap-2.5 cursor-pointer flex-1">
                  <input type="checkbox" checked={t.done} onChange={() => toggle(t.id)} />
                  <span className={`text-sm ${t.done ? "line-through" : ""}`} style={{ color: t.done ? "#6e7681" : "#e6edf3" }}>{t.text}</span>
                </label>
                <button onClick={() => removeTask(t.id)} className="pos-icon-btn" style={{ color: "#f85149" }}><Trash2 size={13} /></button>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

/* ============================================================ STUDY TIMER ============================================================ */

function StudyTimer({ timerLog, setTimerLog, todayStr, derived }) {
  const [duration, setDuration] = useState(25);
  const [remaining, setRemaining] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setRemaining(r => {
          if (r <= 1) {
            clearInterval(intervalRef.current);
            setRunning(false);
            setTimerLog(prev => ({ sessions: [...prev.sessions, { date: todayStr, duration: duration * 60 }] }));
            return 0;
          }
          return r - 1;
        });
      }, 1000);
    }
    return () => clearInterval(intervalRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  const changeDuration = (m) => { setDuration(m); setRemaining(m * 60); setRunning(false); };
  const reset = () => { setRemaining(duration * 60); setRunning(false); };
  const stopEarly = () => {
    setRunning(false);
    const elapsed = duration * 60 - remaining;
    if (elapsed > 30) setTimerLog(prev => ({ sessions: [...prev.sessions, { date: todayStr, duration: elapsed }] }));
    setRemaining(duration * 60);
  };

  const mm = String(Math.floor(remaining / 60)).padStart(2, "0");
  const ss = String(remaining % 60).padStart(2, "0");
  const pct = ((duration * 60 - remaining) / (duration * 60)) * 100;

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Study Timer</h1>
      <Card>
        <div className="flex gap-2 mb-5">
          {[25, 45, 60].map(m => (
            <button key={m} onClick={() => changeDuration(m)} className={`pos-chip ${duration === m ? "pos-chip-active" : ""}`}>{m} min</button>
          ))}
        </div>
        <div className="flex flex-col items-center py-6">
          <div className="pos-timer-ring" style={{ background: `conic-gradient(#58a6ff ${pct * 3.6}deg, #21262d 0deg)` }}>
            <div className="pos-timer-inner">
              <span className="text-3xl font-semibold pos-mono">{mm}:{ss}</span>
            </div>
          </div>
          <div className="flex gap-2 mt-5">
            <Btn variant="primary" onClick={() => setRunning(r => !r)}>{running ? <Pause size={14} /> : <Play size={14} />}{running ? "Pause" : "Start"}</Btn>
            <Btn onClick={stopEarly}><Check size={14} />Log &amp; Stop</Btn>
            <Btn onClick={reset}><RefreshCw size={14} />Reset</Btn>
          </div>
        </div>
      </Card>
      <Card title="Total Focus Hours" icon={TimerIcon}>
        <p className="text-2xl font-semibold pos-mono">{derived.totalStudyHours}h</p>
        <p className="text-xs mt-1" style={{ color: "#8b949e" }}>{timerLog.sessions.length} sessions logged</p>
      </Card>
    </div>
  );
}

/* ============================================================ REVISION ============================================================ */

function Revision({ revisions, setRevisions, topics, todayStr }) {
  const [topic, setTopic] = useState(ALL_TOPICS[0]);
  const [interval, setInterval_] = useState(7);

  const schedule = () => {
    setRevisions(prev => [...prev, { id: uid(), topic, interval, scheduledDate: addDays(todayStr, interval), done: false }]);
  };
  const markDone = (id) => setRevisions(prev => prev.map(r => r.id === id ? { ...r, done: true } : r));
  const remove = (id) => setRevisions(prev => prev.filter(r => r.id !== id));

  const today = revisions.filter(r => r.scheduledDate === todayStr && !r.done);
  const upcoming = revisions.filter(r => r.scheduledDate > todayStr && !r.done).sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate));
  const past = revisions.filter(r => r.done);

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Revision System</h1>
      <Card title="Schedule a Revision" icon={RotateCcw}>
        <div className="flex gap-2 flex-wrap items-end">
          <div className="flex-1 min-w-[160px]">
            <div className="text-xs mb-1" style={{ color: "#8b949e" }}>Topic</div>
            <select className="pos-input" value={topic} onChange={e => setTopic(e.target.value)}>
              {ALL_TOPICS.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <div className="text-xs mb-1" style={{ color: "#8b949e" }}>Interval</div>
            <div className="flex gap-1">
              {REVISION_INTERVALS.map(n => (
                <button key={n} onClick={() => setInterval_(n)} className={`pos-chip ${interval === n ? "pos-chip-active" : ""}`}>{n}d</button>
              ))}
            </div>
          </div>
          <Btn variant="primary" onClick={schedule}><Plus size={13} />Schedule</Btn>
        </div>
      </Card>

      <Card title={`Today's Revisions (${today.length})`} icon={Flame}>
        {today.length === 0 ? <EmptyState text="Nothing scheduled for today." /> : today.map(r => (
          <RevisionRow key={r.id} r={r} onDone={markDone} onRemove={remove} highlight />
        ))}
      </Card>
      <Card title="Upcoming" icon={CalendarDays}>
        {upcoming.length === 0 ? <EmptyState text="No upcoming revisions scheduled." /> : upcoming.map(r => (
          <RevisionRow key={r.id} r={r} onDone={markDone} onRemove={remove} />
        ))}
      </Card>
      {past.length > 0 && (
        <Card title="Completed" icon={Check}>
          {past.map(r => <RevisionRow key={r.id} r={r} onRemove={remove} done />)}
        </Card>
      )}
    </div>
  );
}

function RevisionRow({ r, onDone, onRemove, highlight, done }) {
  return (
    <div className="pos-subcard p-2.5 flex items-center justify-between mb-1.5" style={highlight ? { borderColor: "#d2992255" } : {}}>
      <div>
        <div className="text-sm font-medium">{r.topic}</div>
        <div className="text-xs" style={{ color: "#8b949e" }}>{r.scheduledDate} · every {r.interval}d</div>
      </div>
      <div className="flex gap-2">
        {!done && <button onClick={() => onDone(r.id)} className="pos-icon-btn" style={{ color: "#3fb950" }}><Check size={14} /></button>}
        <button onClick={() => onRemove(r.id)} className="pos-icon-btn" style={{ color: "#f85149" }}><Trash2 size={13} /></button>
      </div>
    </div>
  );
}

/* ============================================================ COMPANIES ============================================================ */

function Companies({ companyPrep, setCompanyPrep }) {
  const [openCo, setOpenCo] = useState(null);
  const getState = (name) => companyPrep[name] || { status: "Not Started", checklist: defaultChecklist(), notes: "" };
  const updateState = (name, patch) => setCompanyPrep(prev => ({ ...prev, [name]: { ...getState(name), ...patch } }));

  function defaultChecklist() {
    return ["Revise aptitude pattern", "Attempt a company-specific mock test", "Prepare HR answers", "Update resume for this company"].map(item => ({ item, done: false }));
  }

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Company Preparation</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {COMPANIES.map(c => {
          const s = getState(c.name);
          return (
            <button key={c.name} onClick={() => setOpenCo(c.name)} className="pos-card p-4 text-left">
              <div className="flex items-center gap-2 mb-2"><Building2 size={16} color="#58a6ff" /><span className="text-sm font-semibold">{c.name}</span></div>
              <Badge color={s.status === "Placement Ready" ? "#3fb950" : s.status === "Learning" ? "#db6d28" : "#6e7681"}>{s.status}</Badge>
            </button>
          );
        })}
      </div>

      <Modal open={!!openCo} onClose={() => setOpenCo(null)} title={openCo} wide>
        {openCo && (() => {
          const c = COMPANIES.find(x => x.name === openCo);
          const s = getState(openCo);
          const doneCount = s.checklist.filter(i => i.done).length;
          return (
            <div className="space-y-4">
              <Field label="Status">
                <select className="pos-input" value={s.status} onChange={e => updateState(openCo, { status: e.target.value })}>
                  {STATUSES.map(st => <option key={st}>{st}</option>)}
                </select>
              </Field>
              <div><div className="text-xs mb-1" style={{ color: "#8b949e" }}>Eligibility</div><p className="text-sm">{c.eligibility}</p></div>
              <div><div className="text-xs mb-1" style={{ color: "#8b949e" }}>Interview Rounds</div>
                <div className="flex gap-2 flex-wrap">{c.rounds.map(r => <Badge key={r} color="#58a6ff">{r}</Badge>)}</div>
              </div>
              <div><div className="text-xs mb-1" style={{ color: "#8b949e" }}>Aptitude Pattern</div><p className="text-sm">{c.aptitude}</p></div>
              <div><div className="text-xs mb-1" style={{ color: "#8b949e" }}>Interview Pattern</div><p className="text-sm">{c.interview}</p></div>
              <div><div className="text-xs mb-1" style={{ color: "#8b949e" }}>Frequently Asked Questions</div>
                <ul className="text-sm list-disc pl-5 space-y-1">{c.faqs.map(f => <li key={f}>{f}</li>)}</ul>
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1" style={{ color: "#8b949e" }}>
                  <span>Preparation Checklist</span><span className="pos-mono">{doneCount}/{s.checklist.length}</span>
                </div>
                <ProgressBar pct={(doneCount / s.checklist.length) * 100} />
                <div className="mt-2 space-y-1.5">
                  {s.checklist.map((item, idx) => (
                    <label key={idx} className="flex items-center gap-2.5 text-sm">
                      <input type="checkbox" checked={item.done} onChange={() => {
                        const next = s.checklist.map((it, i) => i === idx ? { ...it, done: !it.done } : it);
                        updateState(openCo, { checklist: next });
                      }} />
                      <span style={{ color: item.done ? "#6e7681" : "#e6edf3", textDecoration: item.done ? "line-through" : "none" }}>{item.item}</span>
                    </label>
                  ))}
                </div>
              </div>
              <Field label="Notes"><textarea className="pos-input" rows={2} value={s.notes} onChange={e => updateState(openCo, { notes: e.target.value })} /></Field>
            </div>
          );
        })()}
      </Modal>
    </div>
  );
}

/* ============================================================ HR INTERVIEW ============================================================ */

function HrInterview({ hrPrep, setHrPrep }) {
  const set = (patch) => setHrPrep(prev => ({ ...prev, ...patch }));
  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">HR Interview Prep</h1>
      <Card>
        <Field label="Tell me about yourself"><textarea className="pos-input" rows={3} value={hrPrep.aboutMe} onChange={e => set({ aboutMe: e.target.value })} /></Field>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Field label="Strengths"><textarea className="pos-input" rows={2} value={hrPrep.strengths} onChange={e => set({ strengths: e.target.value })} /></Field>
          <Field label="Weaknesses"><textarea className="pos-input" rows={2} value={hrPrep.weaknesses} onChange={e => set({ weaknesses: e.target.value })} /></Field>
        </div>
        <Field label="Projects"><textarea className="pos-input" rows={2} value={hrPrep.projects} onChange={e => set({ projects: e.target.value })} /></Field>
      </Card>
      <Card title="Practice Tracker" icon={MessageCircle}>
        <Field label="HR Questions Practiced">
          <div className="flex items-center gap-2">
            <Btn onClick={() => set({ questionsPracticed: Math.max(0, hrPrep.questionsPracticed - 1) })}>-</Btn>
            <span className="pos-mono text-lg w-10 text-center">{hrPrep.questionsPracticed}</span>
            <Btn onClick={() => set({ questionsPracticed: hrPrep.questionsPracticed + 1 })}>+</Btn>
          </div>
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Confidence Level"><RatingSelect value={hrPrep.confidence} onChange={v => set({ confidence: v })} /></Field>
          <Field label="Communication Rating"><RatingSelect value={hrPrep.communication} onChange={v => set({ communication: v })} /></Field>
          <Field label="Eye Contact Rating"><RatingSelect value={hrPrep.eyeContact} onChange={v => set({ eyeContact: v })} /></Field>
          <Field label="Speaking Score"><RatingSelect value={hrPrep.speaking} onChange={v => set({ speaking: v })} /></Field>
        </div>
      </Card>
    </div>
  );
}

/* ============================================================ RESUME ============================================================ */

function Resume({ resume, setResume }) {
  const set = (patch) => setResume(prev => ({ ...prev, ...patch }));
  const [fileNote, setFileNote] = useState("");

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Resume</h1>
      <Card title="Resume Versions" icon={FileText} right={
        <label className="pos-btn text-xs cursor-pointer">
          Attach file
          <input type="file" accept=".pdf" className="hidden" onChange={e => {
            const f = e.target.files?.[0];
            if (f) setFileNote(`Selected: ${f.name} (${Math.round(f.size / 1024)} KB) — add it as a version below.`);
          }} />
        </label>
      }>
        {fileNote && <p className="text-xs mb-2" style={{ color: "#d29922" }}>{fileNote} Note: file contents aren't stored, only the version details you fill in.</p>}
        <EntryListEditor
          items={resume.versions} onChange={v => set({ versions: v })} addLabel="Add Version"
          fields={[{ key: "name", label: "Version name (e.g. Resume v2)" }, { key: "date", label: "Date", type: "date" }, { key: "notes", label: "Notes", type: "textarea" }]}
        />
      </Card>
      <Card title="Skills" icon={Sparkles}><TagListEditor items={resume.skills} onChange={v => set({ skills: v })} placeholder="Add a skill, press Enter" /></Card>
      <Card title="Projects" icon={LayoutGrid}>
        <EntryListEditor items={resume.projects} onChange={v => set({ projects: v })} addLabel="Add Project"
          fields={[{ key: "title", label: "Project title" }, { key: "description", label: "Description", type: "textarea" }]} />
      </Card>
      <Card title="Internships" icon={Building2}>
        <EntryListEditor items={resume.internships} onChange={v => set({ internships: v })} addLabel="Add Internship"
          fields={[{ key: "company", label: "Company" }, { key: "role", label: "Role" }, { key: "description", label: "Description", type: "textarea" }]} />
      </Card>
      <Card title="Certifications" icon={Award}><TagListEditor items={resume.certifications} onChange={v => set({ certifications: v })} placeholder="Add a certification, press Enter" /></Card>
      <Card title="Achievements" icon={Award}><TagListEditor items={resume.achievements} onChange={v => set({ achievements: v })} placeholder="Add an achievement, press Enter" /></Card>
    </div>
  );
}

/* ============================================================ ACHIEVEMENTS ============================================================ */

function Achievements({ achievementsUnlocked }) {
  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Achievements</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {ACHIEVEMENT_DEFS.map(a => {
          const unlocked = achievementsUnlocked.includes(a.id);
          return (
            <div key={a.id} className="pos-card p-4 flex items-center gap-3" style={{ opacity: unlocked ? 1 : 0.5 }}>
              <div className="pos-icon-tile" style={{ color: unlocked ? "#d29922" : "#6e7681", background: (unlocked ? "#d29922" : "#6e7681") + "1a" }}>
                <Award size={18} />
              </div>
              <div>
                <div className="text-sm font-medium">{a.name}</div>
                <div className="text-xs" style={{ color: "#8b949e" }}>{a.desc}</div>
              </div>
              {unlocked && <Check size={16} color="#3fb950" className="ml-auto" />}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ============================================================ PROFILE ============================================================ */

function Profile({ profile, setProfile }) {
  const set = (patch) => setProfile(prev => ({ ...prev, ...patch }));
  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Profile</h1>
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Field label="Student Name"><input className="pos-input" value={profile.name} onChange={e => set({ name: e.target.value })} /></Field>
          <Field label="College"><input className="pos-input" value={profile.college} onChange={e => set({ college: e.target.value })} /></Field>
          <Field label="Branch"><input className="pos-input" value={profile.branch} onChange={e => set({ branch: e.target.value })} /></Field>
          <Field label="Expected Graduation"><input className="pos-input" value={profile.gradYear} onChange={e => set({ gradYear: e.target.value })} placeholder="e.g. 2027" /></Field>
          <Field label="Target Package (LPA)"><input className="pos-input" value={profile.targetPackage} onChange={e => set({ targetPackage: e.target.value })} /></Field>
          <Field label="Target Role"><input className="pos-input" value={profile.targetRole} onChange={e => set({ targetRole: e.target.value })} /></Field>
          <Field label="Placement Drive Date"><input type="date" className="pos-input" value={profile.placementDate} onChange={e => set({ placementDate: e.target.value })} /></Field>
        </div>
        <Field label="Target Companies">
          <div className="flex flex-wrap gap-1.5">
            {COMPANIES.map(c => {
              const active = profile.targetCompanies.includes(c.name);
              return (
                <button key={c.name} onClick={() => set({ targetCompanies: active ? profile.targetCompanies.filter(n => n !== c.name) : [...profile.targetCompanies, c.name] })}
                  className={`pos-chip ${active ? "pos-chip-active" : ""}`}>{c.name}</button>
              );
            })}
          </div>
        </Field>
      </Card>
    </div>
  );
}

/* ----------------------------- shared ----------------------------- */

function EmptyState({ text }) {
  return <p className="text-sm py-4 text-center" style={{ color: "#6e7681" }}>{text}</p>;
}

const CSS = `
  :root{
    --bg:#0d1117; --bg2:#161b22; --bg3:#1c2128; --border:#30363d; --border-muted:#21262d;
    --text:#e6edf3; --text2:#8b949e; --text3:#6e7681;
  }
  .pos-root{ background:#0d1117; color:#e6edf3; font-family:-apple-system,"Segoe UI",Helvetica,Arial,sans-serif; }
  .pos-mono{ font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
  .pos-card{ background:#161b22; border:1px solid #30363d; border-radius:6px; }
  .pos-subcard{ background:#1c2128; border:1px solid #21262d; border-radius:6px; }
  .pos-topic-tile{ background:#161b22; border:1px solid #30363d; border-radius:6px; padding:10px 12px; transition: border-color .15s ease, transform .1s ease; }
  .pos-topic-tile:hover{ border-color:#58a6ff55; transform: translateY(-1px); }
  .pos-sidebar{ background:#0d1117; border-right:1px solid #21262d; height:100vh; position:sticky; top:0; }
  .pos-nav-item{ display:flex; align-items:center; gap:10px; padding:7px 10px; border-radius:6px; color:#8b949e; font-size:13px; cursor:pointer; transition:all .15s ease; }
  .pos-nav-item:hover{ background:#1c2128; color:#e6edf3; }
  .pos-nav-item.active{ background:#1c2331; color:#e6edf3; box-shadow: inset 3px 0 0 #58a6ff; }
  .pos-btn{ background:#21262d; border:1px solid #30363d; color:#e6edf3; border-radius:6px; padding:6px 12px; font-size:13px; cursor:pointer; transition:all .15s ease; }
  .pos-btn:hover{ border-color:#58a6ff77; background:#1c2331; }
  .pos-btn-primary{ background:linear-gradient(180deg,#2ea043,#238636); border-color:#2ea04340; color:#fff; }
  .pos-btn-primary:hover{ background:linear-gradient(180deg,#3fb950,#2ea043); }
  .pos-icon-btn{ padding:4px; border-radius:6px; color:#8b949e; }
  .pos-icon-btn:hover{ background:#21262d; color:#e6edf3; }
  .pos-icon-tile{ width:38px; height:38px; border-radius:8px; display:flex; align-items:center; justify-content:center; flex-shrink:0; }
  .pos-input{ background:#0d1117; border:1px solid #30363d; color:#e6edf3; border-radius:6px; padding:7px 10px; font-size:13px; width:100%; }
  .pos-input:focus{ outline:none; border-color:#58a6ff; box-shadow: 0 0 0 3px #58a6ff33; }
  .pos-track{ background:#21262d; border-radius:99px; overflow:hidden; }
  .pos-fill{ height:100%; border-radius:99px; }
  .pos-chip{ background:#161b22; border:1px solid #30363d; color:#8b949e; border-radius:99px; padding:4px 11px; font-size:12px; cursor:pointer; transition: all .15s ease; }
  .pos-chip:hover{ color:#e6edf3; border-color:#58a6ff55; }
  .pos-chip-active{ background:#1c2331; color:#58a6ff; border-color:#58a6ff77; }
  .pos-badge{ display:inline-flex; align-items:center; border:1px solid; border-radius:99px; padding:2px 9px; font-size:11px; font-weight:500; }
  .pos-tag{ background:#1c2128; border:1px solid #30363d; border-radius:99px; padding:3px 10px; font-size:12px; display:inline-flex; align-items:center; }
  .pos-rating-dot{ width:16px; height:16px; border-radius:99px; border:1px solid #30363d; cursor:pointer; }
  .pos-modal-backdrop{ position:fixed; inset:0; background:#010409cc; z-index:50; display:flex; align-items:center; justify-content:center; padding:16px; }
  .pos-modal{ background:#161b22; border:1px solid #30363d; border-radius:10px; width:100%; max-width:520px; max-height:88vh; display:flex; flex-direction:column; }
  .pos-modal-wide{ max-width:720px; }
  .pos-tooltip{ background:#1c2128; border:1px solid #30363d; border-radius:6px; padding:10px 12px; font-size:12px; max-width:220px; }
  .pos-timer-ring{ width:180px; height:180px; border-radius:99px; display:flex; align-items:center; justify-content:center; transition: background 1s linear; }
  .pos-timer-inner{ width:150px; height:150px; border-radius:99px; background:#161b22; display:flex; align-items:center; justify-content:center; }
  .pos-skeleton-pulse{ animation: pos-pulse 1.4s ease-in-out infinite; }
  @keyframes pos-pulse{ 0%,100%{opacity:.5;} 50%{opacity:1;} }
  .pos-scrollbar::-webkit-scrollbar{ width:8px; height:8px; }
  .pos-scrollbar::-webkit-scrollbar-thumb{ background:#30363d; border-radius:4px; }
`;
