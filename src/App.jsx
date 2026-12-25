
import { useEffect, useState } from "react";
import { Routes, Route } from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";

import Dashboard from "./pages/Dashboard";
import AIAssistant from "./pages/AIAssistant";
import Notes from "./pages/Notes";
import Quiz from "./pages/Quiz";
import Flashcards from "./pages/Flashcards";
import StudyPlanner from "./pages/StudyPlanner";
import Settings from "./pages/Settings";
import Auth from "./pages/Auth";

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [session, setSession] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("study-session")) || null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const theme = localStorage.getItem("study-theme") || "light";
    document.documentElement.dataset.theme = theme;
  }, []);

  function logout() {
    localStorage.removeItem("study-session");
    setSession(null);
  }

  if (!session) {
    return <Auth onLogin={setSession} />;
  }

  return (
    <div className="app-layout">
      {menuOpen && (
        <div
          className="mobile-overlay"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <div className={menuOpen ? "sidebar-wrapper open" : "sidebar-wrapper"}>
        <Sidebar onNavigate={() => setMenuOpen(false)} />
      </div>

      <main className="main-content">
        <Navbar
          menuOpen={menuOpen}
          onMenuClick={() => setMenuOpen(!menuOpen)}
          onLogout={logout}
        />

        <div className="page-container" onClick={() => menuOpen && setMenuOpen(false)}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/ai-assistant" element={<AIAssistant />} />
            <Route path="/notes" element={<Notes />} />
            <Route path="/quiz" element={<Quiz />} />
            <Route path="/flashcards" element={<Flashcards />} />
            <Route path="/planner" element={<StudyPlanner />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </div>

        <footer className="footer">
          © 2026 StudySpace. Made for better learning.
        </footer>
      </main>
    </div>
  );
}

export default App;
