import { useState } from "react";

const courses = [
  { id: 1, tag: "Class 11-12", title: "Lakshya JEE 2026", subject: "Physics, Chemistry, Maths", lectures: 420, tests: 180, color: "#ff6b2b" },
  { id: 2, tag: "Class 11-12", title: "Lakshya NEET 2026", subject: "Physics, Chemistry, Biology", lectures: 390, tests: 160, color: "#e63946" },
  { id: 3, tag: "Class 10", title: "Vidyapeeth Class 10", subject: "All Subjects", lectures: 310, tests: 140, color: "#2b6cb0" },
  { id: 4, tag: "Class 9", title: "Vidyapeeth Class 9", subject: "All Subjects", lectures: 280, tests: 120, color: "#276749" },
  { id: 5, tag: "Foundation", title: "Arjuna JEE Foundation", subject: "Physics, Chemistry, Maths", lectures: 240, tests: 100, color: "#6b46c1" },
  { id: 6, tag: "Foundation", title: "Arjuna NEET Foundation", subject: "Physics, Chemistry, Biology", lectures: 230, tests: 95, color: "#c05621" },
];

const subjects = [
  { icon: "⚛️", name: "Physics" },
  { icon: "🧪", name: "Chemistry" },
  { icon: "📐", name: "Maths" },
  { icon: "🌿", name: "Biology" },
  { icon: "📖", name: "English" },
  { icon: "🗺️", name: "SST" },
];

export default function App() {
  const [activeTab, setActiveTab] = useState("JEE");
  const [menuOpen, setMenuOpen] = useState(false);

  const filtered = courses.filter(c =>
    activeTab === "All" ? true : c.title.toUpperCase().includes(activeTab)
  );

  function handleStart() {
    window.location.href = "https://pwthor.live/study";
  }

  return (
    <div className="pw-root">
      {/* ── Navbar ─────────────────────────────────── */}
      <nav className="navbar">
        <div className="nav-inner">
          <div className="nav-left">
            <div className="pw-logo">
              <span className="logo-pw">PW</span>
              <span className="logo-helper">Helper</span>
            </div>
          </div>

          <ul className={`nav-links${menuOpen ? " open" : ""}`}>
            <li><a href="#home" onClick={() => setMenuOpen(false)}>Home</a></li>
            <li><a href="#courses" onClick={() => setMenuOpen(false)}>Courses</a></li>
            <li><a href="#subjects" onClick={() => setMenuOpen(false)}>Subjects</a></li>
            <li><a href="#about" onClick={() => setMenuOpen(false)}>About</a></li>
          </ul>

          <div className="nav-right">
            <button className="btn-login" onClick={handleStart}>
              Study Now
            </button>
            <button className="hamburger" onClick={() => setMenuOpen(o => !o)}>
              <span /><span /><span />
            </button>
          </div>
        </div>
      </nav>

      {/* ── Hero ───────────────────────────────────── */}
      <section className="hero" id="home">
        <div className="hero-content">
          <span className="hero-badge">🎓 India's Best Study Portal</span>
          <h1 className="hero-title">
            Study Smart with<br />
            <span className="orange">PW Helper</span>
          </h1>
          <p className="hero-sub">
            by <strong>Ankit</strong> · The Indian Institute &nbsp;·&nbsp;
            Premium courses, live tests, and expert teachers — all in one place.
          </p>
          <div className="hero-btns">
            <button className="btn-primary" onClick={handleStart}>
              Start Learning →
            </button>
            <a
              className="btn-ghost"
              href="https://t.me/The_indian_institute_support_bot"
              target="_blank"
              rel="noreferrer"
            >
              📲 Telegram Support
            </a>
          </div>
          <div className="hero-stats">
            <div className="stat"><strong>10L+</strong><span>Students</span></div>
            <div className="stat-divider" />
            <div className="stat"><strong>500+</strong><span>Lectures</span></div>
            <div className="stat-divider" />
            <div className="stat"><strong>200+</strong><span>Tests</span></div>
          </div>
        </div>
        <div className="hero-img-wrap">
          <div className="hero-blob" />
          <div className="hero-card-float">
            <div className="float-item">📚 Live Classes</div>
            <div className="float-item">✅ Mock Tests</div>
            <div className="float-item">🏆 Top Results</div>
            <div className="float-item">🤖 AI Doubt Clear</div>
          </div>
        </div>
      </section>

      {/* ── Subjects bar ───────────────────────────── */}
      <section className="subjects-bar" id="subjects">
        <div className="section-inner">
          <h2 className="section-title">Explore <span className="orange">Subjects</span></h2>
          <div className="subjects-grid">
            {subjects.map(s => (
              <div className="subject-chip" key={s.name}>
                <span className="sub-icon">{s.icon}</span>
                <span>{s.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Courses ────────────────────────────────── */}
      <section className="courses-section" id="courses">
        <div className="section-inner">
          <h2 className="section-title">Our <span className="orange">Courses</span></h2>
          <div className="tab-row">
            {["JEE", "NEET", "All"].map(t => (
              <button
                key={t}
                className={`tab-btn${activeTab === t ? " active" : ""}`}
                onClick={() => setActiveTab(t)}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="courses-grid">
            {filtered.map(c => (
              <div className="course-card" key={c.id}>
                <div className="course-color-bar" style={{ background: c.color }} />
                <div className="course-body">
                  <span className="course-tag">{c.tag}</span>
                  <h3 className="course-name">{c.title}</h3>
                  <p className="course-sub">{c.subject}</p>
                  <div className="course-meta">
                    <span>🎬 {c.lectures} Lectures</span>
                    <span>📝 {c.tests} Tests</span>
                  </div>
                  <button className="btn-enroll" onClick={handleStart}>
                    Explore →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ─────────────────────────────── */}
      <section className="cta-banner" id="about">
        <div className="cta-inner">
          <h2>Ready to ace your exams? 🚀</h2>
          <p>Join thousands of students already studying on PW Helper by Ankit.</p>
          <button className="btn-primary" onClick={handleStart}>
            Go to Study Portal
          </button>
        </div>
      </section>

      {/* ── Footer ─────────────────────────────────── */}
      <footer className="footer">
        <div className="footer-inner">
          <div className="pw-logo">
            <span className="logo-pw">PW</span>
            <span className="logo-helper">Helper</span>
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
