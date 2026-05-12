import { useState } from "react";

type Stage = "page1" | "page2" | "site";

export default function App() {
  const [stage, setStage] = useState<Stage>("page1");

  function goToPage2() {
    setStage("page2");
    setTimeout(() => {
      setStage("site");
    }, 3000);
  }

  return (
    <div className="root">
      {/* PAGE 1 */}
      <div className={`page page1 ${stage !== "page1" ? "slide-left" : ""}`}>
        <div className="glow glow1" />
        <h1 className="title">PW Helper By Ankit</h1>
        <h2 className="subtitle">(The Indian Institute)</h2>
        <div className="telegram">
          Telegram Bot:<br />
          @The_indian_institute_support_bot
        </div>
        <p className="desc">
          Premium futuristic animated study dashboard with hacker style UI,
          AI system, Telegram support and modern app design.
        </p>
        <button className="enter-btn" onClick={goToPage2}>
          ENTER WEBSITE
        </button>
      </div>

      {/* PAGE 2 */}
      <div
        className={`page page2 ${
          stage === "page2" ? "slide-in" : stage === "site" ? "slide-left" : "slide-right"
        }`}
      >
        <div className="glow glow2" />
        <div className="loader" />
        <h1 className="loading">Connecting...</h1>
        <p className="loading-sub">Opening Premium Study Dashboard</p>
      </div>

      {/* IFRAME */}
      {stage === "site" && (
        <iframe
          src="https://pwthor.live/study"
          title="PW Thor Study"
          className="main-site"
        />
      )}
    </div>
  );
}
