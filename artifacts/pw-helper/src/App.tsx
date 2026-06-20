import { useState } from "react";

export default function App() {
  const [entered, setEntered] = useState(false);

  if (entered) {
    return (
      <div className="viewer-root">
        <div className="viewer-bar">
          <div className="pw-logo" onClick={() => setEntered(false)}>
            <span className="logo-pw">PW</span>
            <span className="logo-name">Study Network</span>
          </div>
          <span className="viewer-label">📚 All Batches — stream.testuk.org</span>
          <button className="back-btn" onClick={() => setEntered(false)}>← Back</button>
        </div>
        <iframe
          src="https://stream.testuk.org/"
          title="PW Study Network Batches"
          className="full-iframe"
          allow="fullscreen"
        />
      </div>
    );
  }

  return (
    <div className="pw-root">
      {/* Navbar */}
      <nav className="navbar">
        <div className="nav-inner">
          <div className="pw-logo">
            <span className="logo-pw">PW</span>
            <span className="logo-name">Study Network</span>
          </div>
          <ul className="nav-links">
            <li><a href="#home">Home</a></li>
            <li><a href="#batches" onClick={() => setEntered(true)}>Batches</a></li>
            <li><a href="https://t.me/The_indian_institute_support_bot" target="_blank" rel="noreferrer">Support</a></li>
          </ul>
          <button className="btn-login" onClick={() => setEntered(true)}>
            Browse Batches
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section className="hero" id="home">
        <div className="hero-content">
          <span className="hero-badge">🎓 India's Largest Study Network</span>
          <h1 className="hero-title">
            Welcome to<br />
            <span className="white-accent">PW Study Network</span>
          </h1>
          <p className="hero-sub">
            by <strong>Ankit</strong> · The Indian Institute &nbsp;·&nbsp;
            85,000+ batches, premium content, and live classes — all in one place.
          </p>
          <div className="hero-btns">
            <button className="btn-primary" onClick={() => setEntered(true)}>
              Browse All Batches →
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
            <div className="stat"><strong>85,000+</strong><span>Batches</span></div>
            <div className="stat-divider" />
            <div className="stat"><strong>10L+</strong><span>Students</span></div>
            <div className="stat-divider" />
            <div className="stat"><strong>Free</strong><span>Access</span></div>
          </div>
        </div>
        <div className="hero-img-wrap">
          <div className="hero-blob" />
          <div className="hero-card-float">
            <div className="float-item" onClick={() => setEntered(true)} style={{cursor:"pointer"}}>📚 Live Classes</div>
            <div className="float-item" onClick={() => setEntered(true)} style={{cursor:"pointer"}}>✅ Mock Tests</div>
            <div className="float-item" onClick={() => setEntered(true)} style={{cursor:"pointer"}}>🏆 85K+ Batches</div>
            <div className="float-item" onClick={() => setEntered(true)} style={{cursor:"pointer"}}>🤖 AI Support</div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-banner">
        <div className="cta-inner">
          <h2>85,000+ Batches — One Click Away 🚀</h2>
          <p>All PW batches, courses, and study material in one place. Free access by Ankit.</p>
          <button className="btn-primary cta-dark-btn" onClick={() => setEntered(true)}>
            Open Batch Portal
          </button>
        </div>
      </section>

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
