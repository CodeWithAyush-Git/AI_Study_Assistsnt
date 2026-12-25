import { useEffect, useState } from "react";
import { Download, Save, Upload } from "lucide-react";
import { createStudyBackup, restoreStudyBackup } from "../utils/studyBackup";

function Settings() {
  const [profile, setProfile] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("study-profile")) || { name: "Student", goal: 120 };
    } catch {
      return { name: "Student", goal: 120 };
    }
  });
  const [theme, setTheme] = useState(() => localStorage.getItem("study-theme") || "light");
  const [notifications, setNotifications] = useState(() => localStorage.getItem("study-notifications") !== "off");
  const [saved, setSaved] = useState(false);
  const [provider, setProvider] = useState(() => localStorage.getItem("ai-provider") || "demo");
  const [apiKey, setApiKey] = useState(() => localStorage.getItem("ai-api-key") || "");
  const [avatar, setAvatar] = useState(() => profile.avatar || "");
  const [backupStatus, setBackupStatus] = useState(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  function saveSettings(e) {
    e.preventDefault();
    localStorage.setItem("study-profile", JSON.stringify(profile));
    localStorage.setItem("study-theme", theme);
    localStorage.setItem("study-notifications", notifications ? "on" : "off");
    localStorage.setItem("study-profile", JSON.stringify({ ...profile, avatar }));
    localStorage.setItem("ai-provider", provider);
    if (apiKey) localStorage.setItem("ai-api-key", apiKey);
    else localStorage.removeItem("ai-api-key");
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  }

  function chooseAvatar(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 800 * 1024) {
      setSaved(false);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setAvatar(String(reader.result));
    reader.readAsDataURL(file);
  }

  function exportBackup() {
    try {
      const backup = createStudyBackup();
      const blob = new Blob([JSON.stringify(backup, null, 2)], {
        type: "application/json"
      });
      const objectUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = `studyspace-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => window.URL.revokeObjectURL(objectUrl), 1000);
      setBackupStatus({ type: "success", message: "Backup downloaded." });
    } catch (error) {
      if (!(error instanceof Error)) throw error;
      setBackupStatus({ type: "error", message: `Backup export failed: ${error.message}` });
    }
  }

  async function importBackup(event) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      setBackupStatus({ type: "error", message: "Backup file must be smaller than 10 MB." });
      input.value = "";
      return;
    }

    try {
      restoreStudyBackup(await file.text());
      setBackupStatus({
        type: "success",
        message: "Backup restored. Reload the app to apply your saved data.",
        reload: true
      });
    } catch (error) {
      if (!(error instanceof Error)) throw error;
      setBackupStatus({ type: "error", message: error.message });
    } finally {
      input.value = "";
    }
  }

  return (
    <div className="page-content">
      <div className="page-heading">
        <span className="welcome-tag">PREFERENCES</span>
        <h1>Settings</h1>
        <p>Personalize your learning experience.</p>
      </div>
      <form className="settings-grid" onSubmit={saveSettings}>
        <section className="content-card">
          <h2>Profile</h2>
          <div className="avatar-setting">
            <div className="profile-avatar">{avatar ? <img src={avatar} alt="Profile" /> : (profile.name || "S").charAt(0).toUpperCase()}</div>
            <label className="avatar-upload">Change avatar
              <input type="file" accept="image/*" onChange={chooseAvatar} />
            </label>
          </div>
          <label>Display name
            <input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
          </label>
          <label>Daily study goal (minutes)
            <input type="number" min="15" max="720" value={profile.goal} onChange={(e) => setProfile({ ...profile, goal: Number(e.target.value) })} />
          </label>
        </section>
        <section className="content-card">
          <h2>Appearance</h2>
          <div className="theme-options">
            <button type="button" className={theme === "light" ? "selected" : ""} onClick={() => setTheme("light")}><span className="theme-preview light-preview" />Light</button>
            <button type="button" className={theme === "dark" ? "selected" : ""} onClick={() => setTheme("dark")}><span className="theme-preview dark-preview" />Dark</button>
          </div>
        </section>
        <section className="content-card">
          <h2>Notifications</h2>
          <label className="toggle-row">
            <span><strong>Study reminders</strong><small>Show reminders for your planned tasks</small></span>
            <input type="checkbox" checked={notifications} onChange={(e) => setNotifications(e.target.checked)} />
          </label>
        </section>
        <section className="content-card ai-settings">
          <h2>AI Assistant</h2>
          <label>Provider
            <select value={provider} onChange={(event) => setProvider(event.target.value)}>
              <option value="demo">Demo responses</option>
              <option value="gemini">Google Gemini</option>
              <option value="openai">OpenAI</option>
            </select>
          </label>
          {provider !== "demo" && (
            <label>API key
              <input type="password" value={apiKey} onChange={(event) => setApiKey(event.target.value)} placeholder="Paste provider API key" />
            </label>
          )}
          {provider !== "demo" && <p className="api-warning">Demo-only storage: use a backend in production; browser API keys can be exposed.</p>}
        </section>
        <section className="content-card backup-card">
          <h2>Study data backup</h2>
          <p>Save or restore your notes, flashcards, tasks, quiz history, and study progress. Login details and AI API keys are never included.</p>
          <div className="backup-actions">
            <button className="primary-btn" type="button" onClick={exportBackup}>
              <Download size={17} /> Export backup
            </button>
            <label className="primary-btn backup-import-btn">
              <Upload size={17} /> Import backup
              <input
                type="file"
                accept="application/json,.json"
                onChange={importBackup}
                aria-label="Import StudySpace backup file"
              />
            </label>
          </div>
          {backupStatus && (
            <div className={`backup-status ${backupStatus.type}`} role="status" aria-live="polite">
              <p>{backupStatus.message}</p>
              {backupStatus.reload && (
                <button type="button" onClick={() => window.location.reload()}>
                  Reload now
                </button>
              )}
            </div>
          )}
        </section>
        <button className="primary-btn settings-save" type="submit"><Save size={17} /> {saved ? "Saved!" : "Save Settings"}</button>
      </form>
    </div>
  );
}
export default Settings;