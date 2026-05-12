import { useEffect, useRef, useState } from "react";

type Stage = "page1" | "page2" | "access" | "site";

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<Stage>("page1");
  const [page2Visible, setPage2Visible] = useState(false);
  const [loaderVisible, setLoaderVisible] = useState(true);

  /* ── Matrix rain ─────────────────────────────────────── */
  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const letters = "01ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
    const fontSize = 14;
    let drops: number[] = [];

    const init = () => {
      const columns = Math.floor(canvas.width / fontSize);
      drops = Array.from({ length: columns }, () => 1);
    };
    init();
    window.addEventListener("resize", init);

    const draw = () => {
      ctx.fillStyle = "rgba(0,0,0,0.05)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#0ff";
      ctx.font = `${fontSize}px monospace`;
      drops.forEach((y, i) => {
        const text = letters[Math.floor(Math.random() * letters.length)];
        ctx.fillText(text, i * fontSize, y * fontSize);
        if (y * fontSize > canvas.height && Math.random() > 0.975) drops[i] = 0;
        drops[i]++;
      });
    };

    const interval = setInterval(draw, 35);
    return () => {
      clearInterval(interval);
      window.removeEventListener("resize", resize);
      window.removeEventListener("resize", init);
    };
  }, []);

  /* ── Custom cursor ───────────────────────────────────── */
  useEffect(() => {
    const move = (e: MouseEvent) => {
      if (cursorRef.current) {
        cursorRef.current.style.left = e.clientX + "px";
        cursorRef.current.style.top = e.clientY + "px";
      }
      if (glowRef.current) {
        glowRef.current.style.left = e.clientX + "px";
        glowRef.current.style.top = e.clientY + "px";
      }
    };
    document.addEventListener("mousemove", move);
    return () => document.removeEventListener("mousemove", move);
  }, []);

  /* ── Loader fade-out ─────────────────────────────────── */
  useEffect(() => {
    const t = setTimeout(() => setLoaderVisible(false), 4000);
    return () => clearTimeout(t);
  }, []);

  /* ── Sounds ──────────────────────────────────────────── */
  function playClick() {
    const audio = new Audio(
      "https://www.soundjay.com/buttons/sounds/button-16.mp3"
    );
    audio.play().catch(() => {});
  }

  /* ── Page 1 → Page 2 ─────────────────────────────────── */
  function nextPage() {
    playClick();
    setStage("page2");
    setTimeout(() => setPage2Visible(true), 600);
  }

  /* ── Math challenge → redirect ───────────────────────── */
  function startStudy() {
    playClick();
    const answer = window.prompt("Solve this math:\n\n12 + 8 × 2 = ?");
    if (answer === "28") {
      setStage("access");
      setTimeout(() => {
        window.location.href = "https://pwthor.live/study";
      }, 2500);
    } else {
      window.alert("Wrong Answer");
    }
  }

  /* ── Access Granted screen ───────────────────────────── */
  if (stage === "access") {
    return (
      <div className="access-screen">
        Access Granted...
        <br /><br />
        Opening Study Portal 🚀
      </div>
    );
  }

  return (
    <div className="root">
      {/* Loader */}
      {loaderVisible && (
        <div className="loader">
          Loading Premium Experience...
        </div>
      )}

      {/* Matrix canvas */}
      <canvas ref={canvasRef} className="matrix-canvas" />

      {/* Custom cursor */}
      <div className="cursor" ref={cursorRef} />
      <div className="glow-cursor" ref={glowRef} />

      {/* PAGE 1 */}
      <div className={`page${stage !== "page1" ? " hidden" : ""}`} id="page1">
        <div className="icon" style={{ top: "10%", left: "10%" }}>⚡</div>
        <div className="icon" style={{ top: "20%", right: "10%" }}>🔥</div>
        <div className="icon" style={{ bottom: "20%", left: "15%" }}>🚀</div>
        <div className="icon" style={{ bottom: "10%", right: "15%" }}>💎</div>

        <h1 className="typing-text">PW Support By Ankit</h1>
        <p>Welcome To The Indian Institute Premium Study Portal</p>
        <button className="neon-btn" onClick={nextPage}>Enter</button>
      </div>

      {/* PAGE 2 */}
      <div className={`page${!page2Visible ? " hidden" : ""}`} id="page2">
        <h1>PW Helper</h1>
        <p>
          Easy &amp; Medium Math Unlock System<br />
          Premium Animated Experience<br />
          Study Portal Access<br />
          Smooth Effects + Matrix Design
        </p>
        <a
          className="telegram-link"
          href="https://t.me/The_indian_institute_support_bot"
          target="_blank"
          rel="noreferrer"
        >
          Telegram Support Bot
        </a>
        <button className="neon-btn" onClick={startStudy}>Start Study</button>
      </div>
    </div>
  );
}
