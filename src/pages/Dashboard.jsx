
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  Clock3,
  Trophy,
  Target,
  ArrowRight,
  Play,
  Brain,
  Pause,
  TimerReset,
  Award
} from "lucide-react";

import StatCard from "../components/StatCard";
import { recordStudyActivity } from "../utils/studyActivity";

function Dashboard() {
  const readJson = (key, fallback) => {
    try {
      return JSON.parse(localStorage.getItem(key)) || fallback;
    } catch {
      return fallback;
    }
  };

  const [notes, setNotes] = useState(() => readJson("study-notes", []));
  const [cards, setCards] = useState(() => readJson("study-flashcards", []));
  const [tasks, setTasks] = useState(() => readJson("study-tasks", []));
  const [profile, setProfile] = useState(() => readJson("study-profile", { name: "Student", goal: 120 }));
  const [quizScore, setQuizScore] = useState(() => Number(localStorage.getItem("latest-quiz-score") || 0));
  const [studyMinutes, setStudyMinutes] = useState(() => Number(localStorage.getItem("today-study-minutes") || 0));
  const [timerRunning, setTimerRunning] = useState(false);
  const [seconds, setSeconds] = useState(() => Number(localStorage.getItem("today-study-seconds") || 0));
  const [quizHistory, setQuizHistory] = useState(() => readJson("quiz-history", []));
  const [activityDates, setActivityDates] = useState(() => readJson("study-activity-dates", []));

  useEffect(() => {
    function refreshDashboard() {
      setNotes(readJson("study-notes", []));
      setCards(readJson("study-flashcards", []));
      setTasks(readJson("study-tasks", []));
      setProfile(readJson("study-profile", { name: "Student", goal: 120 }));
      setQuizScore(Number(localStorage.getItem("latest-quiz-score") || 0));
      setStudyMinutes(Number(localStorage.getItem("today-study-minutes") || 0));
      setQuizHistory(readJson("quiz-history", []));
      setActivityDates(readJson("study-activity-dates", []));
    }

    refreshDashboard();
    window.addEventListener("storage", refreshDashboard);
    window.addEventListener("focus", refreshDashboard);
    return () => {
      window.removeEventListener("storage", refreshDashboard);
      window.removeEventListener("focus", refreshDashboard);
    };
  }, []);

  useEffect(() => {
    if (!timerRunning) return undefined;
    const interval = window.setInterval(() => {
      setSeconds((value) => {
        const next = value + 1;
        localStorage.setItem("today-study-seconds", String(next));
        if (next % 60 === 0) {
          const activityDate = recordStudyActivity();
          setActivityDates((dates) =>
            dates.includes(activityDate) ? dates : [...dates, activityDate]
          );
          setStudyMinutes((minutes) => {
            const nextMinutes = minutes + 1;
            localStorage.setItem("today-study-minutes", String(nextMinutes));
            return nextMinutes;
          });
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning]);

  const completedTasks = tasks.filter((task) => task.done).length;
  const totalGoal = Math.max(Number(profile.goal) || 120, 1);
  const goalProgress = Math.min(Math.round((studyMinutes / totalGoal) * 100), 100);
  const remainingTasks = tasks.length - completedTasks;
  const cardCount = cards.length;
  const hourValue = (studyMinutes / 60).toFixed(1);
  const averageAccuracy = quizHistory.length
    ? Math.round(quizHistory.reduce((sum, item) => sum + Number(item.score || 0), 0) / quizHistory.length)
    : quizScore;

  const weakTopicCounts = quizHistory.reduce((counts, item) => {
    (item.weakTopics || []).forEach((topic) => {
      counts[topic] = (counts[topic] || 0) + 1;
    });
    return counts;
  }, {});
  const weakTopics = Object.entries(weakTopicCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);

  const today = new Date().toISOString().slice(0, 10);
  const uniqueStudyDates = new Set([
    ...activityDates,
    ...quizHistory.map((item) => item.date),
    ...(studyMinutes > 0 ? [today] : [])
  ]);
  const cursor = new Date(`${today}T00:00:00.000Z`);
  let studyStreak = 0;
  if (!uniqueStudyDates.has(today)) {
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  while (uniqueStudyDates.has(cursor.toISOString().slice(0, 10))) {
    studyStreak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  const bestQuizScore = Math.max(
    quizScore,
    ...quizHistory.map((item) => Number(item.score) || 0)
  );
  const achievements = [
    {
      title: "First Steps",
      description: "Complete a study session or quiz.",
      progress: uniqueStudyDates.size ? 100 : 0,
      unlocked: uniqueStudyDates.size > 0
    },
    {
      title: "3-Day Streak",
      description: "Study three days in a row.",
      progress: Math.min(Math.round((studyStreak / 3) * 100), 100),
      unlocked: studyStreak >= 3
    },
    {
      title: "Week Warrior",
      description: "Keep a seven-day study streak.",
      progress: Math.min(Math.round((studyStreak / 7) * 100), 100),
      unlocked: studyStreak >= 7
    },
    {
      title: "Quiz Star",
      description: "Score 80% or higher on a quiz.",
      progress: Math.min(Math.round((bestQuizScore / 80) * 100), 100),
      unlocked: bestQuizScore >= 80
    }
  ];

  const weeklyData = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    const key = date.toISOString().slice(0, 10);
    const entries = quizHistory.filter((item) => item.date === key);
    const quizAverage = entries.length
      ? Math.round(entries.reduce((sum, item) => sum + Number(item.score || 0), 0) / entries.length)
      : 0;
    return {
      label: date.toLocaleDateString("en", { weekday: "short" }).slice(0, 2),
      score: quizAverage,
      studied: uniqueStudyDates.has(key)
    };
  });

  function resetTimer() {
    setTimerRunning(false);
    setSeconds(0);
    setStudyMinutes(0);
    localStorage.removeItem("today-study-seconds");
    localStorage.removeItem("today-study-minutes");
  }

  return (
    <div className="dashboard">

      <div className="welcome-section">
        <div>
          <span className="welcome-tag">YOUR LEARNING SPACE</span>
          <h1>Welcome back, {profile.name || "Student"}! 👋</h1>
          <p>Ready to make today a productive learning day?</p>
        </div>

        <div className="welcome-session">
          <div>
            <strong>{String(Math.floor(seconds / 3600)).padStart(2, "0")}:{String(Math.floor((seconds % 3600) / 60)).padStart(2, "0")}:{String(seconds % 60).padStart(2, "0")}</strong>
            <span>{timerRunning ? "Study session active" : "Today's study timer"}</span>
          </div>
          <button type="button" className="session-button" onClick={() => setTimerRunning((value) => !value)}>
            {timerRunning ? <Pause size={16} /> : <Play size={16} />}
            {timerRunning ? "Pause" : "Start"}
          </button>
          <button type="button" className="session-reset" onClick={resetTimer} aria-label="Reset study timer">
            <TimerReset size={15} />
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard
          title="Total Study Hours"
          value={hourValue}
          subtitle="Today's learning time"
          icon={<Clock3 />}
          color="purple"
        />

        <StatCard
          title="Completed Topics"
          value={notes.length + cardCount}
          subtitle={`${notes.length} notes · ${cardCount} cards`}
          icon={<BookOpen />}
          color="blue"
        />

        <StatCard
          title="Quiz Score"
          value={quizScore ? `${quizScore}%` : "Not taken"}
          subtitle="Latest quiz score"
          icon={<Trophy />}
          color="orange"
        />

        <StatCard
          title="Daily Goal"
          value={`${goalProgress}%`}
          subtitle={`${studyMinutes} of ${totalGoal} minutes`}
          icon={<Target />}
          color="green"
        />
      </div>

      <div className="analytics-grid">
        <section className="content-card performance-card">
          <div className="section-heading">
            <div>
              <h2>Weekly Performance</h2>
              <p>Quiz accuracy over the last 7 days</p>
            </div>
            <strong className="analytics-value">{averageAccuracy}% avg.</strong>
          </div>
          <div className="weekly-chart" aria-label="Weekly quiz performance chart">
            {weeklyData.map((day) => (
              <div className="chart-column" key={day.label}>
                <div className="chart-bar-track">
                  <div
                    className={`chart-bar ${day.studied ? "active" : ""}`}
                    style={{ height: `${Math.max(day.score, day.studied ? 8 : 3)}%` }}
                    title={`${day.score}%`}
                  />
                </div>
                <span>{day.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="content-card weak-card">
          <div className="section-heading">
            <div>
              <h2>Weak Topics</h2>
              <p>Based on quiz mistakes</p>
            </div>
            <strong className="streak-badge">🔥 {studyStreak} day streak</strong>
          </div>
          {weakTopics.length ? (
            <div className="weak-topic-list">
              {weakTopics.map(([topic, count]) => (
                <div className="weak-topic" key={topic}>
                  <span>{topic}</span>
                  <div><div style={{ width: `${Math.min(count * 25, 100)}%` }} /></div>
                  <strong>{count} mistake{count > 1 ? "s" : ""}</strong>
                </div>
              ))}
            </div>
          ) : (
            <div className="weak-empty">
              <Trophy size={22} />
              <p>No weak topics yet. Complete a quiz to get started.</p>
            </div>
          )}
        </section>
      </div>

      <section className="content-card achievements-card">
        <div className="section-heading">
          <div>
            <h2>Achievements</h2>
            <p>Earn badges as you build consistent study habits.</p>
          </div>
          <strong className="analytics-value">
            {achievements.filter((achievement) => achievement.unlocked).length} / {achievements.length} unlocked
          </strong>
        </div>
        <div className="achievements-grid">
          {achievements.map((achievement) => (
            <div
              className={`achievement-item ${achievement.unlocked ? "unlocked" : ""}`}
              key={achievement.title}
            >
              <div className="achievement-icon"><Award size={18} /></div>
              <div className="achievement-copy">
                <strong>{achievement.title}</strong>
                <span>{achievement.description}</span>
              </div>
              <div
                className="achievement-progress"
                role="progressbar"
                aria-label={`${achievement.title} progress`}
                aria-valuenow={achievement.progress}
                aria-valuemin="0"
                aria-valuemax="100"
              >
                <div style={{ width: `${achievement.progress}%` }} />
              </div>
              <span className="achievement-status">
                {achievement.unlocked ? "Unlocked" : `${achievement.progress}%`}
              </span>
            </div>
          ))}
        </div>
      </section>

      <div className="dashboard-grid">

        <section className="content-card continue-card">
          <div className="section-heading">
            <div>
              <h2>Continue Learning</h2>
              <p>Pick up where you left off</p>
            </div>
            <Link className="text-btn" to="/planner">View all <ArrowRight size={16}/></Link>
          </div>

          <div className="course-item">
            <div className="course-icon purple-bg">
              <BookOpen />
            </div>
            <div className="course-details">
              <h3>React.js Fundamentals</h3>
              <p>{remainingTasks} study tasks remaining</p>
              <div className="progress-track">
                <div className="progress-fill" style={{width: `${tasks.length ? (completedTasks / tasks.length) * 100 : 65}%`}}></div>
              </div>
              <span>{tasks.length ? Math.round((completedTasks / tasks.length) * 100) : 65}% completed</span>
            </div>
            <button className="play-btn" aria-label="Continue course">
              <Play size={18} />
            </button>
          </div>

          <div className="course-item">
            <div className="course-icon blue-bg">
              <Brain />
            </div>
            <div className="course-details">
              <h3>Data Structures</h3>
              <p>{cardCount} active revision cards</p>
              <div className="progress-track">
                <div className="progress-fill blue-fill" style={{width: `${Math.min(cardCount * 10, 100)}%`}}></div>
              </div>
              <span>{Math.min(cardCount * 10, 100)}% completed</span>
            </div>
            <button className="play-btn" aria-label="Continue course">
              <Play size={18} />
            </button>
          </div>
        </section>

        <section className="content-card goal-card">
          <div className="section-heading">
            <div>
              <h2>Daily Study Goal</h2>
              <p>Your daily progress</p>
            </div>
          </div>

          <div className="goal-circle" style={{ background: `conic-gradient(#7255e8 ${goalProgress}%, #eeecf5 ${goalProgress}%)` }}>
            <div className="goal-inner">
              <h2>{goalProgress}%</h2>
              <span>Completed</span>
            </div>
          </div>

          <h3>{goalProgress >= 100 ? "Daily goal reached! 🎉" : "Keep going! 🚀"}</h3>
          <p className="goal-text">{goalProgress >= 100 ? "Excellent work today. You completed your study goal." : `${Math.max(totalGoal - studyMinutes, 0)} minutes left to reach today's target.`}</p>
        </section>

      </div>

      <section className="content-card activity-card">
        <div className="section-heading">
          <div>
            <h2>Recent Activity</h2>
            <p>Your latest learning activities</p>
          </div>
        </div>

        <div className="activity-item">
          <div className="activity-icon purple-bg">
            <BookOpen size={19}/>
          </div>
          <div>
            <h4>{completedTasks} study tasks completed</h4>
            <span>Study planner</span>
          </div>
          <span className="activity-time">Today</span>
        </div>

        <div className="activity-item">
          <div className="activity-icon orange-bg">
            <Trophy size={19}/>
          </div>
          <div>
            <h4>{quizScore ? `Latest quiz score: ${quizScore}%` : "No quiz attempted yet"}</h4>
            <span>Quiz practice</span>
          </div>
          <span className="activity-time">Yesterday</span>
        </div>

      </section>

    </div>
  );
}

export default Dashboard;
