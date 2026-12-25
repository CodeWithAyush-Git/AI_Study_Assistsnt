import { useEffect, useState } from "react";
import { CheckCircle2, RotateCcw, Trophy, XCircle } from "lucide-react";
import { recordStudyActivity } from "../utils/studyActivity";

const questions = [
  {
    question: "Which hook is used to manage state in a React function component?",
    options: ["useEffect", "useState", "useRef", "useMemo"],
    answer: 1,
    topic: "React"
  },
  {
    question: "What does JSX compile into?",
    options: ["HTML templates", "React elements", "CSS variables", "Server routes"],
    answer: 1,
    topic: "React"
  },
  {
    question: "Which JavaScript keyword declares a block-scoped variable?",
    options: ["var", "const", "let", "Both const and let"],
    answer: 3,
    topic: "JavaScript"
  },
  {
    question: "What is the time complexity of binary search?",
    options: ["O(n)", "O(log n)", "O(n log n)", "O(1)"],
    answer: 1,
    topic: "Algorithms"
  },
  {
    question: "Which method adds an item to the end of an array?",
    options: ["pop()", "shift()", "push()", "unshift()"],
    answer: 2,
    topic: "Data Structures"
  }
];

function Quiz() {
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [wrongTopics, setWrongTopics] = useState([]);

  useEffect(() => {
    if (finished) {
      const percentage = Math.round((score / questions.length) * 100);
      recordStudyActivity();
      localStorage.setItem("latest-quiz-score", String(percentage));
      const history = (() => {
        try {
          return JSON.parse(localStorage.getItem("quiz-history")) || [];
        } catch {
          return [];
        }
      })();
      const entry = {
        date: new Date().toISOString().slice(0, 10),
        score: percentage,
        correct: score,
        total: questions.length,
        weakTopics: wrongTopics
      };
      localStorage.setItem("quiz-history", JSON.stringify([...history, entry].slice(-30)));
    }
  }, [finished, score, wrongTopics]);

  function chooseAnswer(index) {
    if (selected !== null) return;
    setSelected(index);
    if (index === questions[current].answer) {
      setScore((value) => value + 1);
    } else {
      setWrongTopics((topics) => [...topics, questions[current].topic]);
    }
  }

  function nextQuestion() {
    if (current === questions.length - 1) {
      setFinished(true);
      return;
    }
    setCurrent((value) => value + 1);
    setSelected(null);
  }

  function restart() {
    setCurrent(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
    setWrongTopics([]);
  }

  if (finished) {
    const percentage = Math.round((score / questions.length) * 100);
    return (
      <div className="page-content">
        <div className="page-heading">
          <span className="welcome-tag">QUIZ RESULT</span>
          <h1>Practice Complete</h1>
        </div>
        <div className="content-card quiz-result">
          <div className="result-icon"><Trophy size={32} /></div>
          <h2>{percentage}%</h2>
          <p>You answered {score} of {questions.length} questions correctly.</p>
          <button className="primary-btn" onClick={restart}>
            <RotateCcw size={17} /> Try Again
          </button>
        </div>
      </div>
    );
  }

  const question = questions[current];
  return (
    <div className="page-content">
      <div className="page-heading">
        <span className="welcome-tag">KNOWLEDGE CHECK</span>
        <h1>Quiz Practice</h1>
        <p>Test your knowledge and improve your skills.</p>
      </div>

      <div className="quiz-layout">
        <div className="content-card quiz-card">
          <div className="quiz-progress-row">
            <span>Question {current + 1} of {questions.length}</span>
            <strong>{Math.round(((current + 1) / questions.length) * 100)}%</strong>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${((current + 1) / questions.length) * 100}%` }} />
          </div>
          <h2 className="quiz-question">{question.question}</h2>
          <div className="answer-list">
            {question.options.map((option, index) => {
              let state = "";
              if (selected !== null && index === question.answer) state = "correct";
              if (selected === index && index !== question.answer) state = "incorrect";
              return (
                <button
                  type="button"
                  className={`answer-option ${state}`}
                  key={option}
                  onClick={() => chooseAnswer(index)}
                >
                  <span>{String.fromCharCode(65 + index)}</span>
                  {option}
                  {state === "correct" && <CheckCircle2 size={18} />}
                  {state === "incorrect" && <XCircle size={18} />}
                </button>
              );
            })}
          </div>
          <button className="primary-btn quiz-next" type="button" disabled={selected === null} onClick={nextQuestion}>
            {current === questions.length - 1 ? "Finish Quiz" : "Next Question"}
          </button>
        </div>
      </div>
    </div>
  );
}
export default Quiz;