import { useState, useMemo } from "react";
import { batches } from "./batches";

const TAGS = ["All", "NEET", "JEE", "Foundation", "Class 9-10", "Other"];

const TAG_COLORS: Record<string, string> = {
  NEET: "#22c55e",
  JEE: "#3b82f6",
  Foundation: "#a855f7",
  "Class 9-10": "#f59e0b",
  Other: "#6b7280",
};

export default function App() {
  const [search, setSearch] = useState("");
  const [activeTag, setActiveTag] = useState("All");

  const filtered = useMemo(() => {
    return batches.filter((b) => {
      const matchTag = activeTag === "All" || b.tag === activeTag;
      const matchSearch = b.name.toLowerCase().includes(search.toLowerCase());
      return matchTag && matchSearch;
    });
  }, [search, activeTag]);

  return (
    <div className="pw-root">
      {/* Navbar */}
      <nav className="navbar">
        <div className="nav-inner">
          <div className="pw-logo">
            <span className="logo-pw">PW</span>
            <span className="logo-name">Study Network</span>
          </div>
          <span className="nav-count">{batches.length.toLocaleString()} Batches</span>
        </div>
      </nav>

      {/* Header */}
      <div className="page-header">
        <h1 className="page-title">All Batches</h1>
        <p className="page-sub">by <strong>Ankit</strong> · The Indian Institute · Click any batch to open</p>

        {/* Search */}
        <div className="search-wrap">
          <span className="search-icon">🔍</span>
          <input
            className="search-input"
            type="text"
            placeholder="Search batch name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button className="search-clear" onClick={() => setSearch("")}>✕</button>
          )}
        </div>

        {/* Tag filters */}
        <div className="tag-row">
          {TAGS.map((t) => (
            <button
              key={t}
              className={`tag-btn${activeTag === t ? " active" : ""}`}
              onClick={() => setActiveTag(t)}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Results count */}
      <div className="results-bar">
        <span>{filtered.length} batch{filtered.length !== 1 ? "es" : ""} found</span>
      </div>

      {/* Grid */}
      <div className="batches-grid">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <p>No batches found for "<strong>{search}</strong>"</p>
          </div>
        ) : (
          filtered.map((b) => (
            <a
              key={b.id}
              href={b.url}
              target="_blank"
              rel="noreferrer"
              className="batch-card"
            >
              <div
                className="batch-tag-dot"
                style={{ background: TAG_COLORS[b.tag] || TAG_COLORS.Other }}
              />
              <div className="batch-info">
                <span
                  className="batch-tag-label"
                  style={{ color: TAG_COLORS[b.tag] || TAG_COLORS.Other }}
                >
                  {b.tag}
                </span>
                <h3 className="batch-name">{b.name}</h3>
              </div>
              <span className="batch-arrow">→</span>
            </a>
          ))
        )}
      </div>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-inner">
          <div className="pw-logo">
            <span className="logo-pw">PW</span>
            <span className="logo-name">Study Network</span>
          </div>
          <p className="footer-copy">Made with ❤️ by Ankit · The Indian Institute</p>
          <a
            className="footer-tg"
            href="https://t.me/The_indian_institute_support_bot"
            target="_blank"
            rel="noreferrer"
          >
            @The_indian_institute_support_bot
          </a>
        </div>
      </footer>
    </div>
  );
}
