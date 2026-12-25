
import { useEffect, useState } from "react";
import { Plus, Trash2, Search } from "lucide-react";

function Notes() {
  const [notes, setNotes] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("study-notes")) || [];
    } catch {
      return [];
    }
  });

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    localStorage.setItem("study-notes", JSON.stringify(notes));
  }, [notes]);

  function addNote(e) {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    setNotes((prev) => [
      { id: Date.now(), title, content },
      ...prev
    ]);

    setTitle("");
    setContent("");
  }

  function deleteNote(id) {
    setNotes((prev) => prev.filter((note) => note.id !== id));
  }

  const filteredNotes = notes.filter((note) =>
    `${note.title} ${note.content}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="page-content">
      <div className="page-heading">
        <span className="welcome-tag">YOUR KNOWLEDGE</span>
        <h1>My Notes</h1>
        <p>Create and manage your study notes.</p>
      </div>

      <form className="note-form" onSubmit={addNote}>
        <input
          placeholder="Note title..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <textarea
          placeholder="Write your notes here..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={4}
        />

        <button className="primary-btn" type="submit">
          <Plus size={18}/> Add Note
        </button>
      </form>

      <div className="notes-toolbar">
        <h2>Your Notes ({notes.length})</h2>
        <div className="search-box">
          <Search size={17}/>
          <input
            placeholder="Search notes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="notes-grid">
        {filteredNotes.map((note) => (
          <div className="note-card" key={note.id}>
            <div className="note-card-top">
              <h3>{note.title}</h3>
              <button onClick={() => deleteNote(note.id)} aria-label="Delete note">
                <Trash2 size={17}/>
              </button>
            </div>
            <p>{note.content}</p>
          </div>
        ))}

        {filteredNotes.length === 0 && (
          <p>No notes found. Create your first note!</p>
        )}
      </div>
    </div>
  );
}

export default Notes;
