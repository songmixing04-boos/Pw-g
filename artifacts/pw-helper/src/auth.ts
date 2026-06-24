export interface User {
  id: string;
  name: string;
  username: string;
  password: string;
  photo: string | null;
  joinedAt: string;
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
