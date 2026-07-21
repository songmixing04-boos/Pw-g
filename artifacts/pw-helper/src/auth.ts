export interface User {
  id: string;
  name: string;
  username: string;
  password: string;
  photo: string | null;
  joinedAt: string;
  xp: number;
  enrolledBatches: string[];
}

const USERS_KEY = "pwsn_users";
const SESSION_KEY = "pwsn_session";

function getUsers(): User[] {
  try { return JSON.parse(localStorage.getItem(USERS_KEY) || "[]"); } catch { return []; }
}
function saveUsers(users: User[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function register(name: string, username: string, password: string, photo: string | null): User | string {
  const users = getUsers();
  if (users.find(u => u.username.toLowerCase() === username.toLowerCase())) {
    return "Username already taken";
  }
  if (username.length < 3) return "Username must be at least 3 characters";
  if (password.length < 4) return "Password must be at least 4 characters";
  if (name.trim().length < 2) return "Enter a valid name";
  const user: User = {
    id: Date.now().toString(),
    name: name.trim(),
    username: username.trim().toLowerCase(),
    password,
    photo,
    joinedAt: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
    xp: 0,
    enrolledBatches: [],
  };
  saveUsers([...users, user]);
  localStorage.setItem(SESSION_KEY, user.id);
  return user;
}

export function login(username: string, password: string): User | string {
  const users = getUsers();
  const user = users.find(u => u.username === username.trim().toLowerCase());
  if (!user) return "Username not found";
  if (user.password !== password) return "Incorrect password";
  localStorage.setItem(SESSION_KEY, user.id);
  return user;
}

export function logout() {
  localStorage.removeItem(SESSION_KEY);
}

export function getCurrentUser(): User | null {
  const id = localStorage.getItem(SESSION_KEY);
  if (!id) return null;
  return getUsers().find(u => u.id === id) ?? null;
}

export function updateUser(id: string, updates: Partial<Pick<User, "name" | "photo">>) {
  const users = getUsers();
  const idx = users.findIndex(u => u.id === id);
  if (idx === -1) return;
  users[idx] = { ...users[idx], ...updates };
  saveUsers(users);
  return users[idx];
}

export function saveUserEnrolled(userId: string, ids: string[]) {
  const users = getUsers();
  const idx = users.findIndex(u => u.id === userId);
  if (idx === -1) return;
  users[idx] = { ...users[idx], enrolledBatches: ids };
  saveUsers(users);
}

export function addUserXP(userId: string, amount: number): number {
  const users = getUsers();
  const idx = users.findIndex(u => u.id === userId);
  if (idx === -1) return 0;
  users[idx] = { ...users[idx], xp: (users[idx].xp || 0) + amount };
  saveUsers(users);
  return users[idx].xp;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  username: string;
  photo: string | null;
  xp: number;
}

export function getLeaderboard(): LeaderboardEntry[] {
  return getUsers()
    .map(u => ({ id: u.id, name: u.name, username: u.username, photo: u.photo, xp: u.xp || 0 }))
    .sort((a, b) => b.xp - a.xp);
}

export function getXPLevel(xp: number): { label: string; color: string; icon: string; next: number } {
  if (xp >= 5000) return { label: "Legend",   color: "#f59e0b", icon: "👑", next: Infinity };
  if (xp >= 1500) return { label: "Master",   color: "#8b5cf6", icon: "💎", next: 5000 };
  if (xp >= 500)  return { label: "Expert",   color: "#3b82f6", icon: "🔵", next: 1500 };
  if (xp >= 100)  return { label: "Scholar",  color: "#10b981", icon: "📗", next: 500 };
  return              { label: "Beginner", color: "#6b7280", icon: "⭐", next: 100 };
}
