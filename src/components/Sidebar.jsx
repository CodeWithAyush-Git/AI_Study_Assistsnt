
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Bot,
  NotebookPen,
  ClipboardList,
  Layers,
  CalendarDays,
  Settings,
  GraduationCap
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "AI Assistant", path: "/ai-assistant", icon: Bot },
  { name: "My Notes", path: "/notes", icon: NotebookPen },
  { name: "Quiz Practice", path: "/quiz", icon: ClipboardList },
  { name: "Flashcards", path: "/flashcards", icon: Layers },
  { name: "Study Planner", path: "/planner", icon: CalendarDays },
  { name: "Settings", path: "/settings", icon: Settings }
];

function Sidebar({ onNavigate }) {
  let profile = { name: "Student" };
  try {
    profile = JSON.parse(localStorage.getItem("study-profile")) || profile;
  } catch {}

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">
          <GraduationCap size={25} />
        </div>
        <div>
          <h2>StudySpace</h2>
          <span>AI Learning Platform</span>
        </div>
      </div>

      <p className="menu-label">MAIN MENU</p>

      <nav className="sidebar-nav" id="primary-navigation" aria-label="Main navigation">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              onClick={onNavigate}
              className={({ isActive }) =>
                `nav-item ${isActive ? "active" : ""}`
              }
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <div className="upgrade-card">
          <div className="upgrade-icon">✨</div>
          <h3>Keep Learning!</h3>
          <p>Small steps every day lead to big results.</p>
        </div>

        <div className="profile">
          <div className="avatar">{profile.avatar ? <img src={profile.avatar} alt="" /> : (profile.name || "S").charAt(0).toUpperCase()}</div>
          <div>
            <h4>{profile.name || "Student"}</h4>
            <span>Free Account</span>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;

