import { useState, useEffect, useRef } from "react";
import { batches, DEFAULT_ENROLLED } from "./batches";
import { getCurrentUser, logout, saveUserEnrolled, addUserXP, getLeaderboard, getXPLevel } from "./auth";
import type { User, LeaderboardEntry } from "./auth";
import AuthScreen from "./AuthScreen";
import ProfilePage from "./ProfilePage";

type Page = "study" | "batches" | "my-batches" | "join-telegram" | "donate" | "test-series" | "contact" | "profile" | "leaderboard";

const NAV_ITEMS: { page: Page; icon: string; label: string }[] = [
  { page: "study",         icon: "📖", label: "Study" },
  { page: "batches",       icon: "🖥️", label: "Batches" },
  { page: "my-batches",    icon: "🎓", label: "My Batches" },
  { page: "leaderboard",   icon: "🏆", label: "Leaderboard" },
  { page: "join-telegram", icon: "✈️", label: "Join Telegram" },
  { page: "donate",        icon: "❤️", label: "Donate Batch" },
  { page: "test-series",   icon: "📋", label: "Test Series" },
  { page: "contact",       icon: "👤", label: "Contact Us" },
  { page: "profile",       icon: "🧑", label: "My Profile" },
];

const TAG_COLORS: Record<string, string> = {
  NEET: "#16a34a", JEE: "#2563eb", Foundation: "#9333ea",
  "Class 9-10": "#d97706", Other: "#6b7280",
};

function todayStr() {
  return new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

interface LiveClass {
  id: string;
  subject: string;
  topic: string;
  teacherName: string;
  teacherInitials: string;
  startIso: string;
  endIso: string;
  thumb: string;
  videoUrl: string;
}

function fmtIST(iso: string) {
  if (!iso) return "";
  try {
    const d = new Date(new Date(iso).getTime() + (5 * 60 + 30) * 60000);
    let h = d.getUTCHours(), m = d.getUTCMinutes();
    const ap = h >= 12 ? "PM" : "AM";
    h = h % 12 || 12;
    return `${h}:${String(m).padStart(2, "0")} ${ap}`;
  } catch { return ""; }
}

function getLiveStatus(startIso: string, endIso: string): "UPCOMING" | "LIVE" | "COMPLETED" {
  const now = Date.now();
  const start = new Date(startIso).getTime();
  const end = endIso ? new Date(endIso).getTime() : start + 90 * 60 * 1000;
  if (now >= start && now < end) return "LIVE";
  if (now >= end) return "COMPLETED";
  return "UPCOMING";
}

function getInitials(name: string) {
  return name.split(" ").filter(Boolean).map(w => w[0]).join("").toUpperCase().slice(0, 2) || "??";
}

interface TeacherInfo { name: string; photo: string; }

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function parseSchedule(data: any[], batchId: string, teacherMap: Record<string, TeacherInfo> = {}): LiveClass[] {
  return data
    .filter(item => item.startTime)
    .map(item => {
      const teacherIds: string[] = item.teachers || [];
      const firstTeacher = teacherMap[teacherIds[0]] ?? null;
      const teacherName = firstTeacher?.name || "PW Faculty";
      const teacherPhoto = firstTeacher?.photo || "";
      const schId = item._id || item.id || "";
      const videoId = item.videoDetails?.id || schId;
      const subjectId = item.subjectId?._id || item.batchSubjectId || "";
      const topicId = item.topicId || schId;
      const title = item.topic || item.videoDetails?.name || item.subjectId?.name || "";
      const videoUrl = videoId
        ? `https://vidcloud.eu.org/play.php?batch_id=${batchId}&subject_id=${subjectId}&topic_id=${topicId}&video_id=${videoId}&video_name=${encodeURIComponent(title)}&video_img=&video_type=live&play_type=Lecture`
        : "";
      return {
        id: schId || Math.random().toString(),
        subject: item.subjectId?.name || item.subject || "",
        topic: title,
        teacherName,
        teacherInitials: getInitials(teacherName),
        startIso: item.startTime || "",
        endIso: item.endTime || "",
        thumb: teacherPhoto || item.videoDetails?.image || item.thumbnail || item.previewImageUrl || "",
        videoUrl,
      };
    })
    .sort((a, b) => new Date(a.startIso).getTime() - new Date(b.startIso).getTime());
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function fetchTeacherMap(ids: string[]): Promise<Record<string, TeacherInfo>> {
  if (!ids.length) return {};
  const unique = [...new Set(ids)].join(",");
  try {
    const res = await fetch(`https://learnbyakp.onrender.com/api/penpencil/v1/users/get-user-details-list?userIds=${unique}`);
    const json = await res.json();
    const map: Record<string, TeacherInfo> = {};
    for (const u of json.data || []) {
      const photo = u.imageId ? (u.imageId.baseUrl + u.imageId.key) : "";
      map[u._id] = { name: u.name || `${u.firstName ?? ""} ${u.lastName ?? ""}`.trim(), photo };
    }
    return map;
  } catch { return {}; }
}

export default function App() {
  const [user, setUser] = useState<User | null>(() => getCurrentUser());
  const [page, setPage] = useState<Page>("study");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [enrolled, setEnrolled] = useState<string[]>(() => {
    const u = getCurrentUser();
    return u?.enrolledBatches?.length ? u.enrolledBatches : DEFAULT_ENROLLED;
  });
  const [selectedBatch, setSelectedBatch] = useState(() => {
    const u = getCurrentUser();
    return u?.enrolledBatches?.[0] ?? DEFAULT_ENROLLED[0];
  });
  const [search, setSearch] = useState("");
  const [activeTag, setActiveTag] = useState("All");
  const [viewer, setViewer] = useState<{ name: string; url: string } | null>(null);
  const [scheduleLoading, setScheduleLoading] = useState(false);
  const [scheduleClasses, setScheduleClasses] = useState<LiveClass[]>([]);
  const [scheduleError, setScheduleError] = useState("");
  const [xp, setXp] = useState<number>(() => getCurrentUser()?.xp ?? 0);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const watchStartRef = useRef<number | null>(null);
  const xpToastRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [xpToast, setXpToast] = useState("");
  const [showWelcome, setShowWelcome] = useState(() => !localStorage.getItem("pwsn_welcome_shown"));

  /* Save enrolled when it changes */
  useEffect(() => {
    const u = getCurrentUser();
    if (u) saveUserEnrolled(u.id, enrolled);
  }, [enrolled]);

  /* Today's schedule fetch + teacher photos */
  useEffect(() => {
    if (!selectedBatch) return;
    let cancelled = false;
    setScheduleLoading(true);
    setScheduleError("");
    setScheduleClasses([]);
    (async () => {
      try {
        const res = await fetch(`https://learnbyakp.onrender.com/api/penpencil/v1/batches/${selectedBatch}/todays-schedule`);
        const d = await res.json();
        if (cancelled) return;
        const rawItems: unknown[] = d?.data || [];
        // collect all unique teacher IDs
        const allIds: string[] = [];
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        for (const item of rawItems as any[]) {
          for (const tid of item.teachers || []) {
            if (typeof tid === "string") allIds.push(tid);
          }
        }
        const teacherMap = await fetchTeacherMap(allIds);
        if (cancelled) return;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const items = parseSchedule(rawItems as any[], selectedBatch, teacherMap);
        setScheduleClasses(items);
        setScheduleLoading(false);
      } catch {
        if (cancelled) return;
        setScheduleError("Schedule load nahi ho saka. Dobara try karein.");
        setScheduleLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [selectedBatch]);

  /* Track watch time — award XP every 30s */
  useEffect(() => {
    if (!viewer) {
      watchStartRef.current = null;
      return;
    }
    watchStartRef.current = Date.now();
    const interval = setInterval(() => {
      const u = getCurrentUser();
      if (!u) return;
      const earned = addUserXP(u.id, 1);
      setXp(earned);
      showXpToast("+1 XP 🎉");
    }, 30_000);
    return () => clearInterval(interval);
  }, [viewer]);

  function showXpToast(msg: string) {
    setXpToast(msg);
    if (xpToastRef.current) clearTimeout(xpToastRef.current);
    xpToastRef.current = setTimeout(() => setXpToast(""), 2500);
  }

  if (!user) {
    return <AuthScreen onAuth={(u) => { setUser(u); setXp(u.xp ?? 0); setEnrolled(u.enrolledBatches?.length ? u.enrolledBatches : DEFAULT_ENROLLED); }} />;
  }

  const userInitials = user.name.split(" ").map((w: string) => w[0]).join("").toUpperCase().slice(0, 2);
  const level = getXPLevel(xp);

  const enrolledBatches = batches.filter(b => enrolled.includes(b.id));
  const selectedBatchObj = batches.find(b => b.id === selectedBatch) ?? enrolledBatches[0];

  function navigate(p: Page) {
    setPage(p);
    setSidebarOpen(false);
    if (p === "leaderboard") setLeaderboard(getLeaderboard());
  }

  function toggleEnroll(id: string) {
    setEnrolled(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  }

  function openViewer(url: string, name: string) {
    setViewer({ name, url });
  }

  const filteredBatches = batches.filter(b =>
    (activeTag === "All" || b.tag === activeTag) &&
    b.name.toLowerCase().includes(search.toLowerCase())
  );

  /* ── Iframe viewer ──────────────────────── */
  if (viewer) {
    return (
      <div className="iframe-shell">
        <div className="iframe-topbar">
          <button className="iframe-back-btn" onClick={() => setViewer(null)}>‹ Back</button>
          <span className="iframe-title">{viewer.name}</span>
        </div>
        <iframe
          className="iframe-content"
          src={viewer.url}
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture; clipboard-read; clipboard-write"
          referrerPolicy="no-referrer-when-downgrade"
          title={viewer.name}
        />
      </div>
    );
  }

  return (
    <div className="app">
      {xpToast && <div className="xp-toast">{xpToast}</div>}

      {/* Welcome Popup */}
      {showWelcome && (
        <div className="popup-overlay">
          <div className="popup-box">
            <img src="/pw-logo.ico" alt="PW" className="popup-logo-img" />
            <h2 className="popup-title">PW Study Network</h2>
            <p className="popup-msg">
              Sabhi PW batches ek jagah, bilkul free! 🎉<br />
              Batch enroll karo, schedule dekho aur XP kamao! 🏆
            </p>

            <div className="popup-socials">
              <a href="https://t.me/+SvWSdC034SVkN2U1" target="_blank" rel="noreferrer" className="popup-social-btn popup-tg">
                <span className="popup-social-icon">✈️</span>
                <span>Telegram</span>
              </a>
              <a href="https://whatsapp.com/channel/0029VbCbDOt0VycLRqoBz82x" target="_blank" rel="noreferrer" className="popup-social-btn popup-wa">
                <span className="popup-social-icon">💬</span>
                <span>WhatsApp</span>
              </a>
              <a href="https://www.instagram.com/pw_study_network_official?igsh=MTkxMjAzOXVzMmtmeA==" target="_blank" rel="noreferrer" className="popup-social-btn popup-ig">
                <span className="popup-social-icon">📸</span>
                <span>Instagram</span>
              </a>
            </div>

            <div className="popup-dev">Development by<br /><span className="popup-dev-name">🌺⃞⃪꯭𝓐𝓷𝓴𝓲𝓽 𝓒𝓱𝓪𝓾𝓭𝓱𝓪𝓻𝔂🦅</span></div>
            <button className="popup-close-btn" onClick={() => { localStorage.setItem("pwsn_welcome_shown","1"); setShowWelcome(false); }}>
              Shuru Karein →
            </button>
          </div>
        </div>
      )}

      {sidebarOpen && <div className="overlay" onClick={() => setSidebarOpen(false)} />}

      {/* Sidebar */}
      <aside className={`sidebar${sidebarOpen ? " open" : ""}`}>
        <div className="sidebar-header">
          <div className="brand">
            <img src="/pw-logo.ico" alt="PW" className="brand-logo-img" />
            <div>
              <div className="brand-title">PW Study Network</div>
              <div className="brand-sub">PW Study Network</div>
            </div>
          </div>
          <div className="sidebar-user" onClick={() => navigate("profile")}>
            <div className="sidebar-user-avatar">
              {user.photo
                ? <img src={user.photo} alt={user.name} className="avatar-img" />
                : <span>{userInitials}</span>
              }
            </div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user.name}</div>
              <div className="sidebar-user-handle">@{user.username} · {level.icon} {xp} XP</div>
            </div>
            <span className="sidebar-user-arrow">›</span>
          </div>
        </div>
        <nav className="sidebar-nav">
          {NAV_ITEMS.map(item => (
            <button
              key={item.page}
              className={`nav-item${page === item.page ? " active" : ""}`}
              onClick={() => navigate(item.page)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <a href="https://t.me/+SvWSdC034SVkN2U1" target="_blank" rel="noreferrer" className="sidebar-tg">
            📲 Join Community
          </a>
          <div className="dev-credit">Development by<br /><span className="dev-name">🌺⃞⃪꯭𝓐𝓷𝓴𝓲𝓽 𝓒𝓱𝓪𝓾𝓭𝓱𝓪𝓻𝔂🦅</span></div>
        </div>
      </aside>

      {/* Top bar */}
      <header className="topbar">
        <div className="topbar-left">
          <button className="icon-btn" onClick={() => setSidebarOpen(o => !o)}>☰</button>
          {page !== "study" && (
            <button className="back-link" onClick={() => setPage("study")}>‹ Back</button>
          )}
        </div>
        <div className="topbar-center">
          <span className="topbar-brand">PW Study Network</span>
        </div>
        <div className="topbar-right">
          <button className="xp-badge" onClick={() => navigate("leaderboard")} style={{ background: level.color }}>
            {level.icon} {xp} XP
          </button>
          <div className="avatar user-avatar" onClick={() => navigate("profile")} title="My Profile">
            {user.photo
              ? <img src={user.photo} alt={user.name} className="avatar-img" />
              : <>
                  <span className="avatar-initials">{userInitials}</span>
                  <div className="avatar-cam-hint">📷</div>
                </>
            }
          </div>
        </div>
      </header>

      <main className="main-content">

        {/* STUDY */}
        {page === "study" && (
          <div className="page-wrap">
            <div className="card">
              <label className="field-label">Enrolled Batch</label>
              <div className="batch-select-row">
                <select className="batch-select" value={selectedBatch} onChange={e => setSelectedBatch(e.target.value)}>
                  {enrolledBatches.length === 0
                    ? <option value="">No batch enrolled</option>
                    : enrolledBatches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)
                  }
                </select>
                {selectedBatchObj && (
                  <button className="go-batch-btn" onClick={() => openViewer(selectedBatchObj.url, selectedBatchObj.name)}>
                    Go Batch →
                  </button>
                )}
              </div>
            </div>

            <div className="card">
              <div className="schedule-date-row">
                <span className="sched-icon">📅</span>
                <div>
                  <div className="sched-label">SCHEDULE DATE</div>
                  <div className="sched-date">{todayStr()}</div>
                </div>
              </div>
            </div>

            <div className="schedule-card">
              <div className="schedule-top">
                <h3 className="section-heading">Today's Class</h3>
                <span className="schedule-date-badge">{todayStr()}</span>
              </div>
              {scheduleLoading && (
                <div className="no-class-box">⏳ Schedule load ho raha hai...</div>
              )}
              {scheduleError && !scheduleLoading && (
                <div className="no-class-box" style={{ color: "#ef4444" }}>{scheduleError}</div>
              )}
              {!scheduleLoading && !scheduleError && scheduleClasses.length === 0 && (
                <div className="no-class-box">Aaj koi class schedule nahi hai</div>
              )}
              {!scheduleLoading && scheduleClasses.length > 0 && (
                <div className="class-scroll">
                  {scheduleClasses.map(c => {
                    const status = getLiveStatus(c.startIso, c.endIso);
                    const timeStr = fmtIST(c.startIso);
                    const thumbColors = ["#1e3a5f","#1a3a2a","#3a1a1a","#2a1a3a","#1a2a3a","#3a2a1a"];
                    const colorIdx = c.teacherName.charCodeAt(0) % thumbColors.length;
                    return (
                      <div
                        key={c.id}
                        className={`class-card${status === "LIVE" ? " class-card-live" : ""} class-card-clickable`}
                        onClick={() => {
                          if (status === "UPCOMING") {
                            showXpToast("⏳ Class abhi upcoming hai!");
                            return;
                          }
                          if (c.videoUrl) openViewer(c.videoUrl, c.topic || c.subject);
                        }}
                      >
                        <div className="class-card-thumb" style={{ background: thumbColors[colorIdx], padding: 0, overflow: "hidden" }}>
                          {c.thumb && (
                            <img
                              src={c.thumb}
                              alt={c.teacherName}
                              className="class-thumb-img"
                              onError={e => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
                            />
                          )}
                          {!c.thumb && (
                            <>
                              {status === "LIVE" && <div className="live-pulse-ring" />}
                              <span className="class-initials">{c.teacherInitials}</span>
                            </>
                          )}
                          <div className="class-lecture-badge">
                            {status === "LIVE" ? "🔴 Live" : status === "COMPLETED" ? "📹 Recorded" : "📖 Lecture"}
                          </div>
                          <div className="class-teacher-bar">{c.teacherName}</div>
                        </div>
                        <div className="class-card-body">
                          <div className="class-meta-row">
                            <span className={`status-badge status-${status.toLowerCase()}`}>
                              {status === "LIVE" && <span className="live-dot" />}{status}
                            </span>
                            <span className="class-time">🕐 {timeStr}</span>
                          </div>
                          {c.subject && <div className="class-subject">{c.subject}</div>}
                          {c.topic && <div className="class-topic">{c.topic}</div>}
                          <div className="class-play-hint">
                            {status === "UPCOMING" ? "⏳ Upcoming" : status === "LIVE" ? "🔴 Join Live" : "▶ Watch Recording"}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="card community-card">
              <div className="community-text">
                <h3>Join Our Community 🚀</h3>
                <p>Join our Telegram channel to receive the latest updates 📣 and batch information 📚</p>
              </div>
              <a href="https://t.me/+SvWSdC034SVkN2U1" target="_blank" rel="noreferrer" className="dark-btn">
                Join Telegram Channel ›
              </a>
            </div>
          </div>
        )}

        {/* BATCHES */}
        {page === "batches" && (
          <div className="page-wrap">
            <h2 className="page-title">All Batches</h2>
            <p className="page-sub">{batches.length} batches · Click Open to view inside app</p>

            <div className="search-wrap">
              <span className="search-icon">🔍</span>
              <input className="search-input" placeholder="Search batch..." value={search} onChange={e => setSearch(e.target.value)} />
              {search && <button className="search-clear" onClick={() => setSearch("")}>✕</button>}
            </div>

            <div className="tag-row">
              {["All","NEET","JEE","Foundation","Class 9-10","Other"].map(t => (
                <button key={t} className={`tag-btn${activeTag === t ? " active" : ""}`} onClick={() => setActiveTag(t)}>{t}</button>
              ))}
            </div>

            <p className="results-count">{filteredBatches.length} results</p>

            <div className="batch-list">
              {filteredBatches.map(b => (
                <div key={b.id} className="batch-row">
                  <span className="batch-dot" style={{ background: TAG_COLORS[b.tag] }} />
                  <div className="batch-row-info">
                    <span className="batch-row-tag" style={{ color: TAG_COLORS[b.tag] }}>{b.tag}</span>
                    <span className="batch-row-name">{b.name}</span>
                  </div>
                  <div className="batch-row-actions">
                    <button className={`enroll-btn${enrolled.includes(b.id) ? " enrolled" : ""}`} onClick={() => toggleEnroll(b.id)}>
                      {enrolled.includes(b.id) ? "✓" : "+"}
                    </button>
                    <button className="open-btn" onClick={() => openViewer(b.url, b.name)}>Open →</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* MY BATCHES */}
        {page === "my-batches" && (
          <div className="page-wrap">
            <h2 className="page-title">My Batches</h2>
            <p className="page-sub">Your enrolled batches</p>
            {enrolledBatches.length === 0 ? (
              <div className="card">
                <div className="no-class-box">No batches enrolled. Go to Batches and enroll.</div>
                <button className="dark-btn" onClick={() => navigate("batches")}>Browse Batches →</button>
              </div>
            ) : (
              <div className="batch-list">
                {enrolledBatches.map(b => (
                  <div key={b.id} className="batch-row">
                    <span className="batch-dot" style={{ background: TAG_COLORS[b.tag] }} />
                    <div className="batch-row-info">
                      <span className="batch-row-tag" style={{ color: TAG_COLORS[b.tag] }}>{b.tag}</span>
                      <span className="batch-row-name">{b.name}</span>
                    </div>
                    <div className="batch-row-actions">
                      <button className="enroll-btn enrolled" onClick={() => toggleEnroll(b.id)}>✓</button>
                      <button className="open-btn" onClick={() => openViewer(b.url, b.name)}>Open →</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* JOIN TELEGRAM */}
        {page === "join-telegram" && (
          <div className="page-wrap">
            <h2 className="page-title">Join Telegram</h2>
            <p className="page-sub">Join our communities</p>
            <div className="card tg-card">
              <div className="tg-icon">🚀</div>
              <h3>PW Study Network Community</h3>
              <p>Latest batch updates, notes, and study materials</p>
              <a href="https://t.me/+SvWSdC034SVkN2U1" target="_blank" rel="noreferrer" className="dark-btn">Join Community ›</a>
            </div>
            <div className="card tg-card">
              <div className="tg-icon">📚</div>
              <h3>Yakeen NEET Hindi</h3>
              <p>Official Yakeen NEET Hindi batch group</p>
              <a href="https://t.me/YAKEEN_NEET_HINDI_D" target="_blank" rel="noreferrer" className="dark-btn">Join Yakeen NEET Hindi ›</a>
            </div>
          </div>
        )}

        {/* DONATE */}
        {page === "donate" && (
          <div className="page-wrap">
            <h2 className="page-title">Donate Batch</h2>
            <p className="page-sub">Share access with deserving students</p>
            <div className="card tg-card">
              <div className="tg-icon">❤️</div>
              <h3>Donate via Telegram</h3>
              <p>Join the group to donate batch access</p>
              <a href="https://t.me/YAKEEN_NEET_HINDI_D" target="_blank" rel="noreferrer" className="dark-btn">Open Telegram Group ›</a>
            </div>
          </div>
        )}

        {/* TEST SERIES */}
        {page === "test-series" && (
          <div className="page-wrap">
            <h2 className="page-title">Test Series</h2>
            <p className="page-sub">Tests from your enrolled batches</p>
            {enrolledBatches.length === 0 ? (
              <div className="card">
                <div className="no-class-box">Enroll in a batch to see test series</div>
                <button className="dark-btn" onClick={() => navigate("batches")}>Browse Batches →</button>
              </div>
            ) : enrolledBatches.map(b => (
              <div key={b.id} className="card">
                <h3 className="section-heading">{b.name}</h3>
                <div className="no-class-box">No tests scheduled yet</div>
                <button className="dark-btn" onClick={() => openViewer(b.url, b.name)}>Open Batch →</button>
              </div>
            ))}
          </div>
        )}

        {/* PROFILE */}
        {page === "profile" && (
          <ProfilePage
            user={user}
            onUpdate={(updated) => setUser(updated)}
            onLogout={() => { logout(); setUser(null); setPage("study"); }}
          />
        )}

        {/* LEADERBOARD */}
        {page === "leaderboard" && (
          <div className="page-wrap">
            <h2 className="page-title">🏆 Leaderboard</h2>
            <p className="page-sub">Watch lectures → earn XP → climb the ranks</p>

            {/* Current user XP card */}
            <div className="card xp-card">
              <div className="xp-card-left">
                <div className="xp-level-icon">{level.icon}</div>
                <div>
                  <div className="xp-level-label" style={{ color: level.color }}>{level.label}</div>
                  <div className="xp-level-name">{user.name}</div>
                </div>
              </div>
              <div className="xp-card-right">
                <div className="xp-big">{xp} XP</div>
                {level.next !== Infinity && (
                  <div className="xp-next">{level.next - xp} XP to next rank</div>
                )}
              </div>
            </div>

            {/* How to earn */}
            <div className="card xp-how-card">
              <div className="xp-how-title">Har 30 second lecture dekhne par +1 XP</div>
              <div className="xp-levels-row">
                {[
                  { icon: "⭐", label: "Beginner", req: "0" },
                  { icon: "📗", label: "Scholar",  req: "100" },
                  { icon: "🔵", label: "Expert",   req: "500" },
                  { icon: "💎", label: "Master",   req: "1500" },
                  { icon: "👑", label: "Legend",   req: "5000" },
                ].map(l => (
                  <div key={l.label} className="xp-level-chip">
                    <span>{l.icon}</span>
                    <span className="xp-chip-label">{l.label}</span>
                    <span className="xp-chip-req">{l.req}+</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Rankings */}
            <div className="lb-list">
              {leaderboard.length === 0
                ? <div className="no-class-box">Abhi koi user nahi hai</div>
                : leaderboard.map((entry, i) => {
                  const entryLevel = getXPLevel(entry.xp);
                  const isMe = entry.id === user.id;
                  const initials = entry.name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);
                  const medal = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `#${i + 1}`;
                  return (
                    <div key={entry.id} className={`lb-row${isMe ? " lb-row-me" : ""}`}>
                      <div className="lb-rank">{medal}</div>
                      <div className="lb-avatar" style={{ background: entryLevel.color }}>
                        {entry.photo
                          ? <img src={entry.photo} alt={entry.name} className="avatar-img" />
                          : <span>{initials}</span>
                        }
                      </div>
                      <div className="lb-info">
                        <div className="lb-name">{entry.name} {isMe && <span className="lb-you">You</span>}</div>
                        <div className="lb-meta">{entryLevel.icon} {entryLevel.label} · @{entry.username}</div>
                      </div>
                      <div className="lb-xp" style={{ color: entryLevel.color }}>{entry.xp} XP</div>
                    </div>
                  );
                })
              }
            </div>
          </div>
        )}

        {/* CONTACT */}
        {page === "contact" && (
          <div className="page-wrap">
            <h2 className="page-title">Contact Us</h2>
            <p className="page-sub">Reach out for support</p>
            <div className="card contact-card">
              <div className="contact-icon">👤</div>
              <div>
                <div className="contact-label">Owner / Admin</div>
                <a href="https://t.me/Chaudharybabu" target="_blank" rel="noreferrer" className="contact-link">@Chaudharybabu</a>
              </div>
            </div>
            <div className="card contact-card">
              <div className="contact-icon">📣</div>
              <div>
                <div className="contact-label">Telegram Community</div>
                <a href="https://t.me/+SvWSdC034SVkN2U1" target="_blank" rel="noreferrer" className="contact-link">PW Study Network Community</a>
              </div>
            </div>
            <div className="card contact-card">
              <div className="contact-icon">💬</div>
              <div>
                <div className="contact-label">WhatsApp Channel</div>
                <a href="https://whatsapp.com/channel/0029VbCbDOt0VycLRqoBz82x" target="_blank" rel="noreferrer" className="contact-link">Join WhatsApp Channel</a>
              </div>
            </div>
            <div className="card contact-card">
              <div className="contact-icon">📸</div>
              <div>
                <div className="contact-label">Instagram</div>
                <a href="https://www.instagram.com/pw_study_network_official?igsh=MTkxMjAzOXVzMmtmeA==" target="_blank" rel="noreferrer" className="contact-link">@pw_study_network_official</a>
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
