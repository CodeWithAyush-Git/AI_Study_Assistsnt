import { useState } from "react";
import { GraduationCap, KeyRound, Mail, UserRound } from "lucide-react";

function readUsers() {
  try {
    return JSON.parse(localStorage.getItem("study-users")) || [];
  } catch {
    return [];
  }
}

function Auth({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  function submit(event) {
    event.preventDefault();
    setMessage("");
    const cleanEmail = email.trim().toLowerCase();

    if (mode === "reset") {
      const users = readUsers();
      if (!users.some((user) => user.email === cleanEmail)) {
        setMessage("No account found with this email.");
        return;
      }
      setMessage("Reset link sent in demo mode. Use your existing password to continue.");
      setMode("login");
      return;
    }

    if (!cleanEmail || !password || (mode === "signup" && !name.trim())) {
      setMessage("Please complete all required fields.");
      return;
    }

    const users = readUsers();
    if (mode === "signup") {
      if (users.some((user) => user.email === cleanEmail)) {
        setMessage("An account already exists for this email.");
        return;
      }
      const user = { name: name.trim(), email: cleanEmail, password };
      localStorage.setItem("study-users", JSON.stringify([...users, user]));
      localStorage.setItem("study-session", JSON.stringify({ name: user.name, email: user.email }));
      localStorage.setItem("study-profile", JSON.stringify({ name: user.name, goal: 120 }));
      onLogin(user);
      return;
    }

    const user = users.find((item) => item.email === cleanEmail && item.password === password);
    if (!user) {
      setMessage("Incorrect email or password.");
      return;
    }
    localStorage.setItem("study-session", JSON.stringify({ name: user.name, email: user.email }));
    onLogin(user);
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-brand">
          <div className="auth-logo"><GraduationCap size={28} /></div>
          <h1>StudySpace</h1>
          <p>Build better study habits.</p>
        </div>

        <form onSubmit={submit}>
          <h2>{mode === "signup" ? "Create account" : mode === "reset" ? "Reset password" : "Welcome back"}</h2>
          {mode === "signup" && (
            <label><span>Full name</span><div className="auth-input"><UserRound size={18} /><input value={name} onChange={(event) => setName(event.target.value)} placeholder="Student name" /></div></label>
          )}
          <label><span>Email address</span><div className="auth-input"><Mail size={18} /><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="student@example.com" /></div></label>
          {mode !== "reset" && (
            <label><span>Password</span><div className="auth-input"><KeyRound size={18} /><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter password" /></div></label>
          )}
          {message && <p className="auth-message">{message}</p>}
          <button className="auth-submit" type="submit">
            {mode === "signup" ? "Create account" : mode === "reset" ? "Send reset link" : "Sign in"}
          </button>
        </form>

        <div className="auth-switch">
          {mode !== "login" && <button type="button" onClick={() => setMode("login")}>Back to login</button>}
          {mode === "login" && (
            <>
              <button type="button" onClick={() => setMode("signup")}>Create account</button>
              <button type="button" onClick={() => setMode("reset")}>Forgot password?</button>
            </>
          )}
        </div>
      </section>
    </main>
  );
}

export default Auth;
