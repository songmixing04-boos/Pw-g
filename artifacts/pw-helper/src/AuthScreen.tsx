import { useState, useRef } from "react";
import { login, register } from "./auth";
import type { User } from "./auth";

interface Props {
  onAuth: (user: User) => void;
}

export default function AuthScreen({ onAuth }: Props) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function handlePhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPhoto(reader.result as string);
    reader.readAsDataURL(file);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    setTimeout(() => {
      if (mode === "login") {
        const result = login(username, password);
        if (typeof result === "string") { setError(result); setLoading(false); }
        else onAuth(result);
      } else {
        const result = register(name, username, password, photo);
        if (typeof result === "string") { setError(result); setLoading(false); }
        else onAuth(result);
      }
    }, 400);
  }

  function switchMode() {
    setMode(m => m === "login" ? "register" : "login");
    setError(""); setName(""); setUsername(""); setPassword(""); setPhoto(null);
  }

  return (
    <div className="auth-screen">
      <div className="auth-card">
        <div className="auth-brand">
          <img src="/pw-logo.ico" alt="PW" className="auth-logo-img" />
          <div className="auth-brand-text">
            <div className="auth-brand-title">PW Study Network</div>
            <div className="auth-brand-sub">PW Study Network</div>
          </div>
        </div>

        <h2 className="auth-heading">{mode === "login" ? "Welcome Back 👋" : "Create Account"}</h2>
        <p className="auth-sub">{mode === "login" ? "Login to continue" : "Join PW Study Network"}</p>

        <form className="auth-form" onSubmit={handleSubmit}>
          {mode === "register" && (
            <>
              <div className="photo-picker" onClick={() => fileRef.current?.click()}>
                {photo
                  ? <img src={photo} alt="profile" className="photo-preview" />
                  : <div className="photo-placeholder">📷<span>Add Photo</span></div>
                }
                <input ref={fileRef} type="file" accept="image/*" className="hidden-input" onChange={handlePhoto} />
              </div>

              <div className="auth-field">
                <label>Full Name</label>
                <input
                  type="text" value={name} onChange={e => setName(e.target.value)}
                  placeholder="Apna naam likhein" autoComplete="name" required
                />
              </div>
            </>
          )}

          <div className="auth-field">
            <label>Username</label>
            <input
              type="text" value={username} onChange={e => setUsername(e.target.value)}
              placeholder="e.g. rahul123" autoComplete="username" required
            />
          </div>

          <div className="auth-field">
            <label>Password</label>
            <div className="pass-wrap">
              <input
                type={showPass ? "text" : "password"}
                value={password} onChange={e => setPassword(e.target.value)}
                placeholder="••••••••" autoComplete={mode === "login" ? "current-password" : "new-password"} required
              />
              <button type="button" className="pass-toggle" onClick={() => setShowPass(s => !s)}>
                {showPass ? "🙈" : "👁️"}
              </button>
            </div>
          </div>

          {error && <div className="auth-error">⚠️ {error}</div>}

          <button type="submit" className="auth-submit" disabled={loading}>
            {loading ? <span className="btn-spinner" /> : mode === "login" ? "Login →" : "Create Account →"}
          </button>
        </form>

        <div className="auth-switch">
          {mode === "login" ? "New yahan pe?" : "Already account hai?"}{" "}
          <button className="switch-link" onClick={switchMode}>
            {mode === "login" ? "Register karein" : "Login karein"}
          </button>
        </div>
      </div>
    </div>
  );
}
