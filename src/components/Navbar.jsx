import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Bell, Menu, Moon, Sun, LogOut } from "lucide-react";

function Navbar({ menuOpen, onMenuClick, onLogout }) {
  const [query, setQuery] = useState("");
  const [theme, setTheme] = useState(() => localStorage.getItem("study-theme") || "light");
  const navigate = useNavigate();

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  function toggleTheme() {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    localStorage.setItem("study-theme", nextTheme);
  }

  function search(e) {
    e.preventDefault();
    const value = query.toLowerCase();
    if (value.includes("note")) navigate("/notes");
    else if (value.includes("quiz")) navigate("/quiz");
    else if (value.includes("flash")) navigate("/flashcards");
    else if (value.includes("plan") || value.includes("task")) navigate("/planner");
    else if (value.includes("assistant") || value.includes("chat")) navigate("/ai-assistant");
    else if (value.includes("setting")) navigate("/settings");
  }

  return (
    <header className="navbar">
      <button
        type="button"
        className="mobile-menu"
        onClick={onMenuClick}
        aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={menuOpen}
        aria-controls="primary-navigation"
      >
        <Menu size={22} />
      </button>

      <form className="search-box" onSubmit={search}>
        <Search size={19} />
        <input
          type="text"
          placeholder="Search anything..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <span>⌘ K</span>
      </form>

      <div className="navbar-right">
        <button className="notification-btn" onClick={toggleTheme} aria-label="Toggle theme">
          {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        <button className="notification-btn" onClick={onLogout} aria-label="Log out" title="Log out">
          <LogOut size={20} />
        </button>
        <button className="notification-btn" aria-label="Notifications">
          <Bell size={20} />
          <span className="notification-dot"></span>
        </button>

        <div className="navbar-user">
          <div className="avatar">S</div>
          <span>Student</span>
        </div>
      </div>
    </header>
  );
}

export default Navbar;