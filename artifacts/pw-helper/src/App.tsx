import { useState } from "react";
import { batches, DEFAULT_ENROLLED } from "./batches";

type Page = "study" | "batches" | "my-batches" | "join-telegram" | "donate" | "test-series" | "contact";

const NAV_ITEMS: { page: Page; icon: string; label: string }[] = [
  { page: "study",         icon: "📖", label: "Study" },
  { page: "batches",       icon: "🖥️", label: "Batches" },
  { page: "my-batches",    icon: "🎓", label: "My Batches" },
  { page: "join-telegram", icon: "✈️", label: "Join Telegram" },
  { page: "donate",        icon: "❤️", label: "Donate Batch" },
  { page: "test-series",   icon: "📋", label: "Test Series" },
  { page: "contact",       icon: "👤", label: "Contact Us" },
];

const TAG_COLORS: Record<string, string> = {
  NEET: "#16a34a", JEE: "#2563eb", Foundation: "#9333ea",
  "Class 9-10": "#d97706", Other: "#6b7280",
};

function todayStr() {
  return new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export default function App() {
  const [page, setPage] = useState<Page>("study");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [enrolled, setEnrolled] = useState<string[]>(DEFAULT_ENROLLED);
  const [selectedBatch, setSelectedBatch] = useState(DEFAULT_ENROLLED[0]);
  const [search, setSearch] = useState("");
  const [activeTag, setActiveTag] = useState("All");
  const [viewerUrl, setViewerUrl] = useState<string | null>(null);
  const [viewerName, setViewerName] = useState("");
  const [blocked, setBlocked] = useState(false);

  const enrolledBatches = batches.filter(b => enrolled.includes(b.id));
  const selectedBatchObj = batches.find(b => b.id === selectedBatch) ?? enrolledBatches[0];

  function navigate(p: Page) { setPage(p); setSidebarOpen(false); }

  function toggleEnroll(id: string) {
    setEnrolled(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  }

  function openViewer(url: string, name: string) {
    setBlocked(false);
    setViewerName(name);
    setViewerUrl(url);
  }

  function closeViewer() { setViewerUrl(null); setBlocked(false); }

  const filteredBatches = batches.filter(b =>
    (activeTag === "All" || b.tag === activeTag) &&
    b.name.toLowerCase().includes(search.toLowerCase())
  );

  /* ── Iframe viewer (full screen) ───────────────────── */
  if (viewerUrl) {
    return (
      <div className="viewer-shell">
        <div className="viewer-bar">
          <button className="vbar-back" onClick={closeViewer}>‹ Back</button>
          <span className="vbar-title">{viewerName}</span>
          <a href={viewerUrl} target="_blank" rel="noreferrer" className="vbar-ext">↗ Open</a>
        </div>
        {blocked ? (
          <div className="blocked-screen">
            <div className="blocked-icon">🚫</div>
            <h3>Site blocked iframe loading</h3>
            <p>stream.testuk.org ne apne server se iframe block kar rakha hai.<br/>New tab mein kholein:</p>
            <a href={viewerUrl} target="_blank" rel="noreferrer" className="dark-btn">
              Open in New Tab →
            </a>
            <button className="ghost-btn" onClick={closeViewer}>Go Back</button>
          </div>
        ) : (
          <iframe
            key={viewerUrl}
            src={viewerUrl}
            title={viewerName}
            className="viewer-iframe"
            onError={() => setBlocked(true)}
            onLoad={(e) => {
              try {
                const doc = (e.target as HTMLIFrameElement).contentDocument;
                if (!doc) setBlocked(true);
              } catch { setBlocked(true); }
            }}
          />
        )}
      </div>
    );
  }

  return (
    <div className="app">
      {sidebarOpen && <div className="overlay" onClick={() => setSidebarOpen(false)} />}

      {/* Sidebar */}
      <aside className={`sidebar${sidebarOpen ? " open" : ""}`}>
        <div className="sidebar-header">
          <div className="brand">
            <span className="brand-logo">⚡</span>
            <div>
              <div className="brand-title">PW Study Network</div>
              <div className="brand-sub">The Indian Institute</div>
            </div>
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
          <span className="xp-badge">⭐ 0 XP</span>
          <div className="avatar">PW</div>
        </div>
      </header>

      <main className="main-content">

        {/* STUDY */}
        {page === "study" && (
          <div className="page-wrap">
            <div className="card">
              <label className="field-label">Enrolled Batch</label>
              <select className="batch-select" value={selectedBatch} onChange={e => setSelectedBatch(e.target.value)}>
                {enrolledBatches.length === 0
                  ? <option value="">No batch enrolled</option>
                  : enrolledBatches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)
                }
              </select>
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

            <div className="card">
              <h3 className="section-heading">Weekly Schedule</h3>
              <div className="no-class-box">
                {selectedBatchObj ? "Classes not Scheduled yet" : "Enroll in a batch to see schedule"}
              </div>
              {selectedBatchObj && (
                <button className="dark-btn" onClick={() => openViewer(selectedBatchObj.url, selectedBatchObj.name)}>
                  View All Batches / Classes ▾
                </button>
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
                <div className="contact-label">Community Channel</div>
                <a href="https://t.me/+SvWSdC034SVkN2U1" target="_blank" rel="noreferrer" className="contact-link">PW Study Network Community</a>
              </div>
            </div>
            <div className="card contact-card">
              <div className="contact-icon">📚</div>
              <div>
                <div className="contact-label">Yakeen NEET Hindi Group</div>
                <a href="https://t.me/YAKEEN_NEET_HINDI_D" target="_blank" rel="noreferrer" className="contact-link">@YAKEEN_NEET_HINDI_D</a>
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
