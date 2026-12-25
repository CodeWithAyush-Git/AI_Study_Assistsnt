import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Plus, RotateCcw, Trash2 } from "lucide-react";

const starterCards = [
  { id: 1, front: "What is JSX?", back: "A syntax extension that lets you write UI structures in JavaScript." },
  { id: 2, front: "What is a React prop?", back: "An input passed from a parent component to a child component." },
  { id: 3, front: "What does useEffect handle?", back: "Side effects such as timers, subscriptions, and DOM updates." }
];

function Flashcards() {
  const [cards, setCards] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("study-flashcards")) || starterCards;
    } catch {
      return starterCards;
    }
  });
  const [current, setCurrent] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");

  useEffect(() => {
    localStorage.setItem("study-flashcards", JSON.stringify(cards));
  }, [cards]);

  function addCard(e) {
    e.preventDefault();
    if (!front.trim() || !back.trim()) return;
    setCards((items) => [...items, { id: Date.now(), front: front.trim(), back: back.trim() }]);
    setFront("");
    setBack("");
  }

  function move(direction) {
    setFlipped(false);
    setCurrent((index) => (index + direction + cards.length) % cards.length);
  }

  function deleteCard() {
    if (!cards.length) return;
    const nextCards = cards.filter((_, index) => index !== current);
    setCards(nextCards);
    setFlipped(false);
    setCurrent((index) => Math.max(0, Math.min(index, nextCards.length - 1)));
  }

  return (
    <div className="page-content">
      <div className="page-heading">
        <span className="welcome-tag">ACTIVE RECALL</span>
        <h1>Flashcards</h1>
        <p>Revise important concepts with spaced practice.</p>
      </div>
      <div className="flashcard-layout">
        <div className="flashcard-stage">
          {cards.length ? (
            <>
              <button
                type="button"
                className={`flashcard ${flipped ? "flipped" : ""}`}
                onClick={() => setFlipped((value) => !value)}
                aria-label="Flip flashcard"
              >
                <div className="flashcard-face">
                  <span>{flipped ? "ANSWER" : "QUESTION"}</span>
                  <h2>{flipped ? cards[current].back : cards[current].front}</h2>
                  <small><RotateCcw size={14} /> Click to flip</small>
                </div>
              </button>
              <div className="flashcard-controls">
                <button type="button" onClick={() => move(-1)} aria-label="Previous card"><ChevronLeft size={20} /></button>
                <strong>{current + 1} / {cards.length}</strong>
                <button type="button" onClick={() => move(1)} aria-label="Next card"><ChevronRight size={20} /></button>
              </div>
              <button className="delete-card-btn" type="button" onClick={deleteCard}><Trash2 size={16} /> Delete card</button>
            </>
          ) : <p>No flashcards yet. Create your first card.</p>}
        </div>
        <form className="content-card flashcard-form" onSubmit={addCard}>
          <h2>Create Flashcard</h2>
          <label>Question
            <input value={front} onChange={(e) => setFront(e.target.value)} placeholder="Enter a question" />
          </label>
          <label>Answer
            <textarea value={back} onChange={(e) => setBack(e.target.value)} placeholder="Enter the answer" rows={4} />
          </label>
          <button className="primary-btn" type="submit"><Plus size={17} /> Add Card</button>
        </form>
      </div>
    </div>
  );
}
export default Flashcards;