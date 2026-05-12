import { useState } from "react";

export default function App() {
  const [loading, setLoading] = useState(false);

  function handleContinue() {
    setLoading(true);
    setTimeout(() => {
      window.location.href = "https://pwthor.live/study";
    }, 2000);
  }

  return (
    <div className="root-bg">
      {/* Animated background particles */}
      <div className="particles">
        {Array.from({ length: 20 }).map((_, i) => (
          <div key={i} className="particle" style={{ "--i": i } as React.CSSProperties} />
        ))}
      </div>

      <div className="card">
        {/* Logo / icon area */}
        <div className="logo-ring">
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="24" cy="24" r="20" stroke="url(#grad)" strokeWidth="2.5" fill="none" />
            <text x="50%" y="54%" dominantBaseline="middle" textAnchor="middle" fontSize="22" fill="white" fontWeight="700" fontFamily="Inter, sans-serif">P</text>
            <defs>
              <linearGradient id="grad" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#6366f1" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        <h1 className="headline">
          Welcome To PW Helper By Ankit&nbsp;🚀
        </h1>

        <p className="subline">
          Your all-in-one study companion. Click below to dive into your learning journey.
        </p>

        <button
          className={`btn${loading ? " btn--loading" : ""}`}
          onClick={handleContinue}
          disabled={loading}
        >
          {loading ? (
            <span className="spinner-wrap">
              <span className="spinner" />
              <span>Redirecting…</span>
            </span>
          ) : (
            "Continue →"
          )}
        </button>

        {loading && (
          <div className="progress-bar">
            <div className="progress-fill" />
          </div>
        )}
      </div>
    </div>
  );
}
