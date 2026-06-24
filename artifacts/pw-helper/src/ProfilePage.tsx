import { useRef, useState } from "react";
import type { User } from "./auth";
import { updateUser, logout } from "./auth";

interface Props {
  user: User;
  onUpdate: (u: User) => void;
  onLogout: () => void;
}

export default function ProfilePage({ user, onUpdate, onLogout }: Props) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user.name);
  const [photo, setPhoto] = useState<string | null>(user.photo);
  const [saved, setSaved] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function handlePhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPhoto(reader.result as string);
    reader.readAsDataURL(file);
  }

  function handleSave() {
    const updated = updateUser(user.id, { name: name.trim() || user.name, photo });
    if (updated) {
      onUpdate(updated as User);
      setSaved(true);
      setEditing(false);
      setTimeout(() => setSaved(false), 2000);
    }
  }

  function handleLogout() {
    logout();
    onLogout();
  }

  const initials = user.name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);

  return (
    <div className="page-wrap">
      <h2 className="page-title">My Profile</h2>

      <div className="profile-hero">
        <div className="profile-avatar-wrap" onClick={editing ? () => fileRef.current?.click() : undefined}>
          {photo
            ? <img src={photo} alt={user.name} className="profile-avatar-img" />
            : <div className="profile-avatar-init">{initials}</div>
          }
          {editing && <div className="profile-avatar-edit">📷</div>}
          <input ref={fileRef} type="file" accept="image/*" className="hidden-input" onChange={handlePhoto} />
        </div>
        {!editing && (
          <>
            <div className="profile-name">{user.name}</div>
            <div className="profile-username">@{user.username}</div>
            <div className="profile-joined">Joined {user.joinedAt}</div>
          </>
        )}
      </div>

      {saved && <div className="save-toast">✅ Profile updated!</div>}

      {editing ? (
        <div className="card">
          <div className="auth-field">
            <label>Full Name</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Apna naam" />
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
            <button className="dark-btn" style={{ flex: 1 }} onClick={handleSave}>Save Changes</button>
            <button className="outline-btn" style={{ flex: 1 }} onClick={() => { setEditing(false); setName(user.name); setPhoto(user.photo); }}>Cancel</button>
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="profile-field-row">
            <span className="profile-field-icon">👤</span>
            <div>
              <div className="profile-field-label">Full Name</div>
              <div className="profile-field-val">{user.name}</div>
            </div>
          </div>
          <div className="profile-field-row">
            <span className="profile-field-icon">🔖</span>
            <div>
              <div className="profile-field-label">Username</div>
              <div className="profile-field-val">@{user.username}</div>
            </div>
          </div>
          <div className="profile-field-row">
            <span className="profile-field-icon">📅</span>
            <div>
              <div className="profile-field-label">Joined</div>
              <div className="profile-field-val">{user.joinedAt}</div>
            </div>
          </div>
          <button className="dark-btn" style={{ marginTop: 14 }} onClick={() => setEditing(true)}>
            ✏️ Edit Profile
          </button>
        </div>
      )}

      <div className="card" style={{ marginTop: 12 }}>
        <button className="logout-btn" onClick={handleLogout}>
          🚪 Logout
        </button>
      </div>
    </div>
  );
}
